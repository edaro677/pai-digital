$ErrorActionPreference='Stop'
$OutputEncoding=[Text.UTF8Encoding]::new($false);[Console]::OutputEncoding=$OutputEncoding
$node='D:/PAI/tools/pai-local-24.22.0-4.16.0/node.exe'
$now=[DateTime]::UtcNow;$captures=@()
foreach($id in @('11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222222')){
 $captures+=,@{enabled='L8E4_R01';mode='write';tenantId='9c6cb0e9-1c0e-4137-ac54-6ba138984ef2';objectId=$id;validFrom=$now.AddMinutes(-1).ToString('o');validUntil=$now.AddMinutes(10).ToString('o')}
}
$raw=($captures|ConvertTo-Json -Depth 8 -Compress)|& $node (Join-Path $PSScriptRoot '../../scripts/institutional-pilot-plan.mjs') --private-preview
if($LASTEXITCODE -ne 0){throw 'PREVIEW_DOUBLE_FAILED'}
$approved=($raw|ConvertFrom-Json).digest
$module=Import-Module (Join-Path $PSScriptRoot '../../scripts/InstitutionalPilotSql.psm1') -PassThru -Force -DisableNameChecking
& $module {
 param($plan,$digest)
 function Get-NetTCPConnection {return @()}
 function Assert-DocumentSchema($connection){}
 function Open-DocumentSql {
  $script:Opened++
  $tx=[pscustomobject]@{};$tx|Add-Member ScriptMethod Commit {$script:Committed=$true};$tx|Add-Member ScriptMethod Rollback {$script:RolledBack=$true};$tx|Add-Member ScriptMethod Dispose {}
  $parameters=[pscustomobject]@{};$parameters|Add-Member ScriptMethod Add {param($name,$type,$size) if($name -ne '@Plan' -or $size -ne -1){throw 'PRIVATE_PARAMETER_NOT_MAX'};return [pscustomobject]@{Value=$null}}
  $command=[pscustomobject]@{Parameters=$parameters;Transaction=$null;CommandTimeout=0;CommandText=''}
  $command|Add-Member ScriptMethod ExecuteScalar {$script:Executed++;if($this.CommandTimeout -ne 10 -or $this.CommandText -match '(?im)^\s*(GRANT|ALTER|CREATE|DROP|DELETE|UPDATE)\b'){throw 'PROVISIONING_BOUNDARY_CHANGED'};return 13}
  $command|Add-Member ScriptMethod Dispose {}
  $connection=[pscustomobject]@{Transaction=$tx;Command=$command};$connection|Add-Member ScriptMethod BeginTransaction {param($isolation) if($isolation -ne [Data.IsolationLevel]::Serializable){throw 'ISOLATION_CHANGED'};return $this.Transaction};$connection|Add-Member ScriptMethod CreateCommand {return $this.Command};$connection|Add-Member ScriptMethod Dispose {};return $connection
 }
 function Get-DocumentInventory($connection,$transaction=$null){
  $script:Reads++;$counts=[ordered]@{};foreach($table in @('InstitutionalUsers','Dependencies','Fichas','Activities','AccessAssignments','Reports','AuditEvents','IdempotencyRecords','ActivityGoals','ReportEvidence','ReportSubmissions','EvidenceVerifications','PlanningCatalogs','PlanningReviews','PlanningCommands','PlanningPortfolios','PlanningReportDetails')){$counts[$table]=0}
  $total=0;if($script:Reads -ge 3){foreach($e in @{InstitutionalUsers=2;Dependencies=1;Fichas=1;Activities=2;AccessAssignments=3;ActivityGoals=2;PlanningCatalogs=1;PlanningPortfolios=1}.GetEnumerator()){$counts[$e.Key]=$e.Value};$total=13}
  if($script:Case -eq 'foreign' -and $script:Reads -eq 1){$counts.Reports=1;$total=1}
  if($script:Case -eq 'mismatch' -and $script:Reads -eq 3){$counts.Reports=1;$total=14}
  return @{counts=$counts;total=$total;digest=if($total -eq 0){'a'*64}else{'b'*64}}
 }
 foreach($case in @('ok','approval','foreign','mismatch')){
  $script:Case=$case;$script:Opened=0;$script:Executed=0;$script:Reads=0;$script:Committed=$false;$script:RolledBack=$false
  $result=$null;try{$result=@(Initialize-InstitutionalPilotSql -PrivatePlanJson $plan -ApprovedDigest $(if($case -eq 'approval'){'c'*64}else{$digest}))}catch{}
  if($case -eq 'ok'){if(-not $script:Committed -or $script:RolledBack -or $script:Executed -ne 1 -or (($result[-1]|ConvertFrom-Json).independentlyVerified -ne $true)){throw 'PREPARE_DOUBLE_NOT_ATOMIC'}}
  else{if($script:Committed){throw 'UNEXPECTED_COMMIT'};if($case -eq 'approval' -and $script:Opened){throw 'UNAPPROVED_SQL_OPENED'};if($case -eq 'foreign' -and $script:Executed){throw 'FOREIGN_DATA_CHANGED'};if($case -eq 'mismatch' -and -not $script:RolledBack){throw 'MISMATCH_NOT_ROLLED_BACK'}}
 }
 [pscustomobject]@{status='OK';stage='PILOT_SQL_TRANSACTION_DOUBLES';cases=4;realSqlConnections=0;realWrites=0;version=$PSVersionTable.PSVersion.ToString()}|ConvertTo-Json -Compress
} $raw $approved
