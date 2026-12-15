$ErrorActionPreference='Stop'
$module=Import-Module (Join-Path $PSScriptRoot '../../scripts/DocumentSqlTrial.psm1') -PassThru -Force -DisableNameChecking
& $module {
 $script:Counts=[ordered]@{};foreach($name in $script:Tables.Keys){$script:Counts[$name]=0}
 foreach($e in @{InstitutionalUsers=1;Dependencies=1;Fichas=1;AccessAssignments=2;Activities=1;Reports=1;AuditEvents=2;IdempotencyRecords=2;ActivityGoals=1;ReportEvidence=1;PlanningCommands=1}.GetEnumerator()){$script:Counts[$e.Key]=$e.Value}
 $fresh=@{tenantId='9c6cb0e9-1c0e-4137-ac54-6ba138984ef2';objectId='33333333-3333-4333-8333-333333333333';validFrom=[DateTime]::UtcNow.AddMinutes(-1).ToString('yyyy-MM-ddTHH:mm:ss.fffZ');validUntil=[DateTime]::UtcNow.AddMinutes(10).ToString('yyyy-MM-ddTHH:mm:ss.fffZ')}
 $descriptor=@{reference='trial:11111111-1111-4111-8111-111111111111';itemId='synthetic-item';versionId='1.0'}
 function Get-NetTCPConnection {return @()}
 function Assert-DocumentSchema($c){}
 function Open-DocumentSql {
  $t=[pscustomobject]@{};$t|Add-Member ScriptMethod Commit {$script:Committed=$true};$t|Add-Member ScriptMethod Rollback {$script:RolledBack=$true};$t|Add-Member ScriptMethod Dispose {}
  $c=[pscustomobject]@{Transaction=$t};$c|Add-Member ScriptMethod BeginTransaction {param($i) $this.Transaction};$c|Add-Member ScriptMethod Dispose {};return $c
 }
 function Get-DocumentInventory($c,$tx=$null){
  $hashes=[ordered]@{};foreach($name in $script:Tables.Keys){$hashes[$name]='unchanged-'+$name}
  if($script:Updates){$hashes.AccessAssignments='own-read-window';if($script:Case -eq 'tamper'){$hashes.Reports='unexpected'}}
  return @{total=14;counts=$script:Counts;digest=if($script:Updates){'b'*64}else{'a'*64};tableDigests=$hashes}
 }
 function Invoke-DocumentSql($c,[string]$sql,[hashtable]$p=@{},$tx=$null){
  if($sql.StartsWith('SELECT CONVERT(varchar(36),TenantId)')){return ,@(@{tenant=$fresh.tenantId;oid=if($script:Case -eq 'identity'){'44444444-4444-4444-8444-444444444444'}else{$fresh.objectId}})}
  if($sql.StartsWith('SELECT Id,ValidFrom,ValidUntil')){return ,@(@{Id='synthetic-document-trial-read';ValidFrom=[DateTime]'2000-01-01T00:00:00';ValidUntil=[DateTime]'2000-01-01T00:10:00'},@{Id='synthetic-document-trial-edit';ValidFrom=[DateTime]'2000-01-01T00:00:00';ValidUntil=[DateTime]'2000-01-01T00:10:00'})}
  if($sql.StartsWith('UPDATE')){
   if($sql -notmatch "^UPDATE pai.AccessAssignments SET ValidFrom=CONVERT\(datetime2\(3\),@newFrom,127\),ValidUntil=" -or $sql -notmatch "AND Id='synthetic-document-trial-read'; SELECT @@ROWCOUNT n;$" -or $sql -match 'SET Enabled|SET Capability|UPDATE pai.Reports'){throw 'RECOVERY_BROADENED'}
   $script:Updates++;return ,@(@{n=if($script:Case -eq 'count'){0}else{1}})
  }
  if($sql -match 'FROM pai\.\[(?<name>[A-Za-z]+)\] WHERE '){
   if($Matches.name -eq 'AccessAssignments' -and ($p.editFrom -cne '2000-01-01T00:00:00.000Z' -or $p.editUntil -cne '2000-01-01T00:10:00.000Z')){throw 'EDIT_WINDOW_RENEWED'}
   return ,@(@{n=$script:Counts[$Matches.name]})
  }
  throw 'UNEXPECTED_RECOVERY_QUERY'
 }
 foreach($case in @('hash','identity','tamper','count','success')){
  $script:Case=$case;$script:Updates=0;$script:Committed=$false;$script:RolledBack=$false
  $digest=if($case -eq 'hash'){'c'*64}else{'a'*64};$failed=$false
  try{$result=Resume-DocumentReadOnly $fresh $descriptor $digest}catch{$failed=$true}
  if($case -ne 'success'){if(-not $failed -or $script:Committed -or -not $script:RolledBack){throw 'RECOVERY_GUARD_FAILED'};if($case -in @('hash','identity') -and $script:Updates -ne 0){throw 'RECOVERY_UPDATED_BEFORE_VERIFICATION'}}
  else{if($failed -or -not $script:Committed -or $script:Updates -ne 1 -or $result.private.recoveryReadOnly -ne $true -or $result.private.editValidUntil -cne '2000-01-01T00:10:00.000Z'){throw 'READ_RECOVERY_FAILED'}}
 }
 [pscustomobject]@{status='OK';guardCases=4;readRowsRenewed=1;editRowsRenewed=0;functionalRowsChanged=0;nativeSqlConnections=0}|ConvertTo-Json -Compress
}
