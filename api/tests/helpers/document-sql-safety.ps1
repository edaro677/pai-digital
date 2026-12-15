$ErrorActionPreference='Stop'
$module=Import-Module (Join-Path $PSScriptRoot '../../scripts/DocumentSqlTrial.psm1') -Force -PassThru -DisableNameChecking
& $module {
 $script:FakeCounts=[ordered]@{};foreach($t in $script:Tables.Keys){$script:FakeCounts[$t]=0}
 foreach($entry in @{InstitutionalUsers=1;Dependencies=1;Fichas=1;AccessAssignments=2;Activities=1;Reports=1;AuditEvents=2;IdempotencyRecords=2;ActivityGoals=1;ReportEvidence=1;PlanningCommands=1}.GetEnumerator()){$script:FakeCounts[$entry.Key]=$entry.Value}
 $private=@{tenantId='11111111-1111-4111-8111-111111111111';objectId='33333333-3333-4333-8333-333333333333';validFrom='2000-01-01T00:00:00.000Z';validUntil='2000-01-01T00:10:00.000Z';reference='trial:11111111-1111-4111-8111-111111111111';itemId='synthetic-item';versionId='1.0'}
 $script:Removed=0;$script:Deletes=@();$script:Tainted=$null;$script:Committed=$false;$script:RolledBack=$false
 function Assert-DocumentSchema($c){}
 function Open-DocumentSql {
  $transaction=[pscustomobject]@{};$transaction|Add-Member ScriptMethod Commit {$script:Committed=$true};$transaction|Add-Member ScriptMethod Rollback {$script:RolledBack=$true};$transaction|Add-Member ScriptMethod Dispose {}
  $connection=[pscustomobject]@{Transaction=$transaction};$connection|Add-Member ScriptMethod BeginTransaction {param($isolation) $this.Transaction};$connection|Add-Member ScriptMethod Dispose {};return $connection
 }
 function Get-DocumentInventory($c,$tx=$null){
  $counts=[ordered]@{};foreach($k in $script:FakeCounts.Keys){$counts[$k]=if($script:Removed -eq 14){0}else{$script:FakeCounts[$k]}}
  return @{total=if($script:Removed -eq 14){0}else{14};counts=$counts;digest='a'*64}
 }
 function Invoke-DocumentSql($c,[string]$sql,[hashtable]$parameters=@{},$tx=$null){
  if($sql -notmatch 'pai\.\[(?<table>[A-Za-z]+)\]'){throw 'UNEXPECTED_FAKE_QUERY'};$t=$Matches.table
  $n=$script:FakeCounts[$t];if($script:Tainted -eq $t){$n=0}
  if($sql.StartsWith('DELETE')){
   if(-not $sql.Contains(' WHERE ') -or $sql.Contains(' LIKE ')){throw 'UNSCOPED_DELETE'}
   $script:Deletes+=,$t;$script:Removed+=$n
  }
  return ,@(@{n=$n})
 }
 $blocked=0
 foreach($kind in @('hash','foreign')){
  $script:Removed=0;$script:Deletes=@();$script:RolledBack=$false;$script:Tainted=if($kind -eq 'foreign'){'PlanningCommands'}else{$null}
  $digest=if($kind -eq 'hash'){'b'*64}else{'a'*64}
  try{Reverse-DocumentSql $private $digest|Out-Null;throw 'GUARD_DID_NOT_BLOCK'}catch{if($_.Exception.Message -eq 'GUARD_DID_NOT_BLOCK'){throw}}
  if($script:Deletes.Count -ne 0 -or -not $script:RolledBack){throw 'GUARD_ALLOWED_PARTIAL_DELETE'};$blocked++
 }
 $script:Removed=0;$script:Deletes=@();$script:Tainted=$null;$script:Committed=$false
 $result=Reverse-DocumentSql $private ('a'*64)
 if($result.total -ne 0 -or -not $script:Committed -or $script:Removed -ne 14 -or $script:Deletes[0] -cne 'IdempotencyRecords' -or $script:Deletes[-1] -cne 'InstitutionalUsers'){throw 'SELECTIVE_REVERSE_FAILED'}
 [pscustomobject]@{status='OK';guardCases=$blocked;rowsSelectivelyReversed=14;foreignRowsDeleted=0;nativeSqlConnections=0;functionalWrites=0}|ConvertTo-Json -Compress
}
