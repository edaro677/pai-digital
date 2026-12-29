# Prepared administrative provisioning. Nothing runs on import; no automatic cleanup.
Import-Module (Join-Path $PSScriptRoot 'DocumentSqlTrial.psm1') -Force -DisableNameChecking
function Initialize-InstitutionalPilotSql {
 param([Parameter(Mandatory)][string]$PrivatePlanJson,[Parameter(Mandatory)][string]$ApprovedDigest)
 $ErrorActionPreference='Stop';$connection=$null;$tx=$null;$dispatched=$false
 $priorEncoding=$OutputEncoding;$priorConsole=[Console]::OutputEncoding
 try{
  $OutputEncoding=[Text.UTF8Encoding]::new($false);[Console]::OutputEncoding=$OutputEncoding
  if($ApprovedDigest -cnotmatch '^[a-f0-9]{64}$'){throw 'EXACT_PILOT_APPROVAL_REQUIRED'}
  # The approved digest is verified against the canonical plan by the private Node preparer.
  $validated=@($PrivatePlanJson | & 'D:/PAI/tools/pai-local-24.22.0-4.16.0/node.exe' (Join-Path $PSScriptRoot 'institutional-pilot-plan.mjs') --verify-private)
  if($LASTEXITCODE -ne 0){throw 'PRIVATE_PLAN_NOT_VERIFIED'}
  $validation=($validated -join '')|ConvertFrom-Json
  if($validation.digest -cne $ApprovedDigest){throw 'PILOT_APPROVAL_DIGEST_CHANGED'}
  if(Get-NetTCPConnection -State Listen -LocalPort 7071 -ErrorAction SilentlyContinue){throw 'STOP_PILOT_BEFORE_PROVISIONING'}
  $connection=Open-DocumentSql;Assert-DocumentSchema $connection
  $baseline=Get-DocumentInventory $connection;if($baseline.total -ne 0){throw 'PILOT_INITIAL_INVENTORY_NOT_EMPTY'}
  $tx=$connection.BeginTransaction([Data.IsolationLevel]::Serializable)
  $locked=Get-DocumentInventory $connection $tx;if($locked.total -ne 0 -or $locked.digest -cne $baseline.digest){throw 'PILOT_INITIAL_INVENTORY_CHANGED'}
  $cmd=$connection.CreateCommand();$cmd.Transaction=$tx;$cmd.CommandTimeout=10
  try{$cmd.CommandText=Get-Content -LiteralPath (Join-Path $PSScriptRoot 'sql/institutional-pilot/provision.sql') -Raw -Encoding UTF8
   $parameter=$cmd.Parameters.Add('@Plan',[Data.SqlDbType]::NVarChar,-1);$parameter.Value=$PrivatePlanJson
   $dispatched=$true;$rows=$cmd.ExecuteScalar();if($rows -ne 13){throw 'PILOT_PREPARED_COUNT_CHANGED'}
  }finally{$cmd.Dispose()}
  $after=Get-DocumentInventory $connection $tx
  $expected=@{InstitutionalUsers=2;Dependencies=1;Fichas=1;Activities=2;AccessAssignments=3;ActivityGoals=2;PlanningCatalogs=1;PlanningPortfolios=1}
  foreach($name in $after.counts.Keys){$n=if($expected.ContainsKey($name)){$expected[$name]}else{0};if($after.counts[$name] -ne $n){throw 'PILOT_PREPARED_INVENTORY_CHANGED'}}
  $tx.Commit();$tx.Dispose();$tx=$null;$connection.Dispose();$connection=$null
  $connection=Open-DocumentSql;$independent=Get-DocumentInventory $connection
  if($independent.total -ne 13 -or $independent.digest -cne $after.digest){throw 'PILOT_INDEPENDENT_VERIFICATION_FAILED'}
  [pscustomobject]@{status='OK';stage='PILOT_PROVISIONED';rows=13;digest=$independent.digest;independentlyVerified=$true;retainedForPresentation=$true;automaticCleanup=$false;personalIdentifiersDisplayed=$false}|ConvertTo-Json -Compress
 }catch{
  if($tx){try{$tx.Rollback()}catch{}}
  [pscustomobject]@{status='FAILED';stage='PILOT_PROVISIONING';category='PILOT_NOT_CONFIRMED';dispatched=$dispatched;automaticRetry=$false;personalIdentifiersDisplayed=$false}|ConvertTo-Json -Compress
  throw 'PILOT_PROVISIONING_STOPPED_NO_AUTOMATIC_RETRY'
 }finally{if($tx){$tx.Dispose()};if($connection){$connection.Dispose()};$PrivatePlanJson=$null;$validated=$null;$validation=$null;$OutputEncoding=$priorEncoding;[Console]::OutputEncoding=$priorConsole}
}
Export-ModuleMember -Function Initialize-InstitutionalPilotSql
