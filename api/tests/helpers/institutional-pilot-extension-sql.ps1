$ErrorActionPreference='Stop'
$module=Import-Module (Join-Path $PSScriptRoot '../../scripts/InstitutionalPilotExtensionSql.psm1') -PassThru -Force -DisableNameChecking
& $module {
 function Get-NetTCPConnection {if($script:Case -eq 'listener'){return [pscustomobject]@{LocalPort=7071}}}
 function Assert-DocumentSchema($connection){}
 function Open-DocumentSql {
  $script:Opened++
  $tx=[pscustomobject]@{};$tx|Add-Member ScriptMethod Commit {$script:Committed=$true};$tx|Add-Member ScriptMethod Rollback {$script:RolledBack=$true};$tx|Add-Member ScriptMethod Dispose {}
  $parameters=[pscustomobject]@{};$parameters|Add-Member ScriptMethod Add {param($name,$type,$size) if($name -notin @('@Configuration','@Approval','@From','@Until') -or $size -ne -1){throw 'PARAMETER_CHANGED'};return [pscustomobject]@{Value=$null}}
  $command=[pscustomobject]@{Parameters=$parameters;Transaction=$null;CommandTimeout=0;CommandText=''}
  $command|Add-Member ScriptMethod ExecuteScalar {$script:Executed++;if($this.CommandTimeout -ne 10 -or $this.CommandText -match '(?im)^\s*(GRANT|ALTER|CREATE|DROP|DELETE|UPDATE)\b' -or ([regex]::Matches($this.CommandText,'(?im)^INSERT ')).Count -ne 1){throw 'WRITE_BOUNDARY_CHANGED'};return 3}
  $command|Add-Member ScriptMethod Dispose {}
  $connection=[pscustomobject]@{Transaction=$tx;Command=$command};$connection|Add-Member ScriptMethod BeginTransaction {param($isolation) if($isolation -ne [Data.IsolationLevel]::Serializable){throw 'ISOLATION_CHANGED'};return $this.Transaction};$connection|Add-Member ScriptMethod CreateCommand {return $this.Command};$connection|Add-Member ScriptMethod Dispose {};return $connection
 }
 function Get-DocumentInventory($connection,$transaction=$null){
  $script:Reads++;$counts=[ordered]@{InstitutionalUsers=2;Dependencies=1;Fichas=1;AccessAssignments=3;Activities=2;Reports=1;AuditEvents=3;IdempotencyRecords=3;ActivityGoals=2;ReportEvidence=1;ReportSubmissions=0;EvidenceVerifications=0;PlanningCatalogs=1;PlanningReviews=0;PlanningCommands=5;PlanningPortfolios=1;PlanningReportDetails=1}
  $digests=[ordered]@{};foreach($name in $counts.Keys){$digests[$name]='A'*64};$total=27;$digest=$script:OriginalPilotDigest
  if($script:Reads -ge 3){$counts.AccessAssignments=6;$total=30;$digest='b'*64;$digests.AccessAssignments='B'*64}
  if($script:Case -eq 'foreign' -and $script:Reads -eq 1){$digest='c'*64}
  if($script:Case -eq 'changed' -and $script:Reads -eq 3){$digests.Reports='C'*64}
  if($script:Case -eq 'independent' -and $script:Reads -eq 4){$digest='d'*64}
  return @{counts=$counts;total=$total;digest=$digest;tableDigests=$digests}
 }
 function Invoke-DocumentSql($connection,$sql,$parameters,$transaction){
  if($sql -match 'HASHBYTES'){return ,@(@{n=3;h=$(if($script:Case -eq 'assignments'){'C'*64}else{'A'*64})})}
  return ,@(@{n=3})
 }
 foreach($case in @('ok','approval','listener','foreign','changed','assignments','independent')){
  $script:Case=$case;$script:Opened=0;$script:Executed=0;$script:Reads=0;$script:Committed=$false;$script:RolledBack=$false
  $result=@();try{Extend-InstitutionalPilotSql -OldConfigurationJson '{}' -ApprovedDigest $(if($case -eq 'approval'){'c'*64}else{$script:ExtensionApproval})|ForEach-Object {$result+=,$_}}catch{}
  if($case -eq 'ok'){if(-not $script:Committed -or $script:RolledBack -or $script:Executed -ne 1 -or $script:Opened -ne 2 -or $result[-1].independentlyVerified -ne $true){throw 'EXTENSION_NOT_ATOMIC'}}
  elseif($case -eq 'independent'){if(-not $script:Committed -or ($result[-1]|ConvertFrom-Json).ambiguous -ne $true){throw 'COMMITTED_OUTCOME_NOT_FLAGGED'}}
  else{if($script:Committed){throw 'UNEXPECTED_COMMIT'};if($case -in @('approval','listener') -and $script:Opened){throw 'SQL_OPENED_BEFORE_GUARD'};if($case -eq 'foreign' -and $script:Executed){throw 'FOREIGN_DATA_CHANGED'};if($case -in @('changed','assignments') -and -not $script:RolledBack){throw 'PRESERVATION_FAILURE_NOT_ROLLED_BACK'}}
 }
 [pscustomobject]@{status='OK';stage='PILOT_EXTENSION_TRANSACTION_DOUBLES';cases=7;realSqlConnections=0;realWrites=0;version=$PSVersionTable.PSVersion.ToString()}|ConvertTo-Json -Compress
}
