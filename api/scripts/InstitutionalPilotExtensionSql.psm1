# Approved extension; no action on import. No original row is changed or removed.
Import-Module (Join-Path $PSScriptRoot 'DocumentSqlTrial.psm1') -Force -DisableNameChecking
$script:ExtensionApproval='8cede038951490795d797018619aaffcdf95611440495b17d65a924ad24184e9'
$script:OriginalPilotDigest='5397d9122857812e8dbc1276ce56106c3a1788d0be60b22dd1653404cf1c3437'
function Assert-ExtensionPreservesPilot($Connection,$Before,$After,$Transaction=$null){
 if($After.total -ne 30){throw 'EXTENSION_COUNT_CHANGED'}
 foreach($name in $Before.counts.Keys){$extra=if($name -eq 'AccessAssignments'){3}else{0};if($After.counts[$name] -ne $Before.counts[$name]+$extra){throw 'EXTENSION_TABLE_CHANGED'};if($name -ne 'AccessAssignments' -and $After.tableDigests[$name] -cne $Before.tableDigests[$name]){throw 'ORIGINAL_TABLE_CHANGED'}}
 $row=(Invoke-DocumentSql $Connection @'
SELECT COUNT_BIG(*) n,CONVERT(varchar(64),HASHBYTES('SHA2_256',(SELECT * FROM pai.AccessAssignments WHERE Id NOT IN('pilot-2027-t1-ext17-planeacion-read','pilot-2027-t1-ext17-gestor-read','pilot-2027-t1-ext17-gestor-edit') ORDER BY Id FOR JSON PATH,INCLUDE_NULL_VALUES)),2) h FROM pai.AccessAssignments WHERE Id NOT IN('pilot-2027-t1-ext17-planeacion-read','pilot-2027-t1-ext17-gestor-read','pilot-2027-t1-ext17-gestor-edit');
'@ @{} $Transaction)[0]
 if($row.n -ne $Before.counts.AccessAssignments -or $row.h -cne $Before.tableDigests.AccessAssignments){throw 'ORIGINAL_ASSIGNMENTS_CHANGED'}
 $owned=(Invoke-DocumentSql $Connection @'
SELECT COUNT_BIG(*) n FROM pai.AccessAssignments WHERE FichaId='pilot-2027-t1-ficha' AND Enabled=1 AND ValidFrom=CONVERT(datetime2(3),'2026-12-16T20:00:00.000Z',127) AND ValidUntil=CONVERT(datetime2(3),'2026-12-17T23:00:00.000Z',127) AND ((Id='pilot-2027-t1-ext17-planeacion-read' AND UserId='pilot-2027-t1-planeacion' AND Capability='poc:read') OR (Id='pilot-2027-t1-ext17-gestor-read' AND UserId='pilot-2027-t1-gestor' AND Capability='poc:read') OR (Id='pilot-2027-t1-ext17-gestor-edit' AND UserId='pilot-2027-t1-gestor' AND Capability='poc:edit-report'));
'@ @{} $Transaction)[0]
 if($owned.n -ne 3){throw 'EXTENSION_OWNERSHIP_CHANGED'}
}
function Extend-InstitutionalPilotSql {
 param([Parameter(Mandatory)][string]$OldConfigurationJson,[Parameter(Mandatory)][string]$ApprovedDigest)
 $ErrorActionPreference='Stop';$connection=$null;$tx=$null;$dispatched=$false;$commitAttempted=$false;$committed=$false
 try{
  if($ApprovedDigest -cne $script:ExtensionApproval){throw 'EXACT_EXTENSION_APPROVAL_REQUIRED'}
  if(Get-NetTCPConnection -State Listen -LocalPort 7071 -ErrorAction SilentlyContinue){throw 'STOP_API_BEFORE_EXTENSION'}
  $connection=Open-DocumentSql;Assert-DocumentSchema $connection
  $before=Get-DocumentInventory $connection
  if($before.total -ne 27 -or $before.digest -cne $script:OriginalPilotDigest){throw 'ORIGINAL_PILOT_INVENTORY_CHANGED'}
  $tx=$connection.BeginTransaction([Data.IsolationLevel]::Serializable)
  $locked=Get-DocumentInventory $connection $tx
  if($locked.total -ne 27 -or $locked.digest -cne $before.digest){throw 'LOCKED_PILOT_INVENTORY_CHANGED'}
  $command=$connection.CreateCommand();$command.Transaction=$tx;$command.CommandTimeout=10
  try{
   $command.CommandText=Get-Content (Join-Path $PSScriptRoot 'sql/institutional-pilot/extend.approved.sql') -Raw -Encoding UTF8
   foreach($pair in @(@('@Configuration',$OldConfigurationJson),@('@Approval',$ApprovedDigest),@('@From','2026-12-16T20:00:00.000Z'),@('@Until','2026-12-17T23:00:00.000Z'))){$p=$command.Parameters.Add($pair[0],[Data.SqlDbType]::NVarChar,-1);$p.Value=$pair[1]}
   $dispatched=$true;$inserted=$command.ExecuteScalar();if($inserted -ne 3){throw 'EXTENSION_ROW_COUNT_CHANGED'}
  }finally{$command.Dispose()}
  $after=Get-DocumentInventory $connection $tx;Assert-ExtensionPreservesPilot $connection $before $after $tx
  $commitAttempted=$true;$tx.Commit();$committed=$true;$tx.Dispose();$tx=$null;$connection.Dispose();$connection=$null
  $connection=Open-DocumentSql;$independent=Get-DocumentInventory $connection
  Assert-ExtensionPreservesPilot $connection $before $independent
  if($independent.digest -cne $after.digest){throw 'EXTENSION_INDEPENDENT_HASH_CHANGED'}
  return [pscustomobject]@{status='OK';stage='PILOT_EXTENSION_APPLIED';rows=30;addedAssignments=3;digest=$independent.digest;preservedRows=27;preservedDigest=$before.digest;proposalDigest=$ApprovedDigest;independentlyVerified=$true;validFrom='2026-12-16T20:00:00.000Z';validUntil='2026-12-17T23:00:00.000Z';automaticCleanup=$false;personalIdentifiersDisplayed=$false}
 }catch{
  $rolledBack=$false;if($tx -and -not $committed){try{$tx.Rollback();$rolledBack=$true}catch{}}
  $result=[pscustomobject]@{status='FAILED';stage='PILOT_EXTENSION_SQL';category='EXTENSION_NOT_CONFIRMED';dispatched=$dispatched;commitAttempted=$commitAttempted;ambiguous=($commitAttempted -or ($dispatched -and -not $rolledBack));automaticRetry=$false;personalIdentifiersDisplayed=$false}
  $result|ConvertTo-Json -Compress|Write-Output
  throw 'EXTENSION_STOPPED_NO_AUTOMATIC_RETRY'
 }finally{if($tx){$tx.Dispose()};if($connection){$connection.Dispose()};$OldConfigurationJson=$null}
}
Export-ModuleMember -Function Extend-InstitutionalPilotSql
