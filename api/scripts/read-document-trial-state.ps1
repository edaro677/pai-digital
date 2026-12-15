param([Parameter(Mandatory=$true)][ValidateSet(7,10,14)][int]$ExpectedRows,
 [Parameter(Mandatory=$true)][ValidatePattern('^pai-document-trial-[a-f0-9-]{36}\.json$')][string]$Receipt)
$ErrorActionPreference='Stop'
Import-Module (Join-Path $PSScriptRoot 'DocumentSqlTrial.psm1') -Force -DisableNameChecking
$c=$null
try{
 $c=Open-DocumentSql;$inventory=Get-DocumentInventory $c
 if($inventory.total -ne $ExpectedRows){throw 'DOCUMENT_UNEXPECTED_INVENTORY'}
 $count=@{InstitutionalUsers=1;Dependencies=1;Fichas=1;Activities=1;AccessAssignments=2;ActivityGoals=1;Reports=0;AuditEvents=0;IdempotencyRecords=0;ReportEvidence=0;PlanningCommands=0}
 if($ExpectedRows -ge 10){$count.Reports=1;$count.AuditEvents=1;$count.IdempotencyRecords=1}
 if($ExpectedRows -eq 14){$count.ReportEvidence=1;$count.PlanningCommands=1;$count.AuditEvents=2;$count.IdempotencyRecords=2}
 foreach($table in $inventory.counts.Keys){$n=if($count.ContainsKey($table)){$count[$table]}else{0};if($inventory.counts[$table] -ne $n){throw 'DOCUMENT_UNEXPECTED_TABLE_COUNTS'}}
 $reportVersion=$null
 if($ExpectedRows -ge 10){
  $r=Invoke-DocumentSql $c "SELECT CONVERT(varchar(16),CONVERT(varbinary(8),RV),2) VersionHex FROM pai.Reports WHERE Id='synthetic-document-trial-report' AND ActivityId='synthetic-document-trial-activity' AND PeriodKey=N'2027-Q1' AND Narrative=N'Synthetic document trial' AND QuantityText IS NULL AND State='poc-draft' AND CreatedBy='synthetic-document-trial-actor' AND UpdatedBy=CreatedBy;"
  if($r.Count -ne 1){throw 'DOCUMENT_REPORT_CHANGED'}
  if($r[0].VersionHex -cnotmatch '^[0-9A-F]{16}$'){throw 'DOCUMENT_VERSION_ENCODING_NOT_CONFIRMED'}
  $reportVersion='rv1:'+$r[0].VersionHex.ToLowerInvariant()
 }
 if($ExpectedRows -eq 14){
  $reference='trial:'+$Receipt.Substring(19,36)
  $r=Invoke-DocumentSql $c "SELECT COUNT_BIG(*) n FROM pai.PlanningCommands WHERE JSON_VALUE(ResultJson,'$.documentReceipt.reference')=@reference AND JSON_VALUE(ResultJson,'$.documentReceipt.format')='document-receipt-v1' AND JSON_VALUE(ResultJson,'$.documentReceipt.reportId')='synthetic-document-trial-report' AND JSON_VALUE(ResultJson,'$.documentReceipt.actorId')='synthetic-document-trial-actor' AND JSON_VALUE(ResultJson,'$.documentReceipt.period')='2027-Q1' AND JSON_VALUE(ResultJson,'$.documentReceipt.proof.sha256')='fdbf3b7770f511e45c9b3d0becfd50b1ac9c46f09f65220ae4c4c7c397c23c48';" @{reference=$reference}
  if($r[0].n -ne 1){throw 'DOCUMENT_RECEIPT_CHANGED'}
  $r=Invoke-DocumentSql $c "SELECT COUNT_BIG(*) n FROM pai.ReportEvidence WHERE Id='synthetic-document-trial-evidence' AND ReportId='synthetic-document-trial-report' AND StorageReference=@reference AND ActivityId='synthetic-document-trial-activity' AND TargetKind='activity' AND GoalId IS NULL AND SizeBytes=83 AND MediaType='text/plain';" @{reference=$reference}
  if($r[0].n -ne 1){throw 'DOCUMENT_EVIDENCE_CHANGED'}
 }
 [pscustomobject]@{status='OK';stage='INDEPENDENT_DOCUMENT_SQL';rows=$inventory.total;counts=$inventory.counts;digest=$inventory.digest;reportVersion=$reportVersion;durableReceiptConfirmed=($ExpectedRows -eq 14);writes=0}|ConvertTo-Json -Depth 5 -Compress
}catch{
 $failure=$_.Exception;$sqlNumber=$null;$native=$null;$operation='INDEPENDENT_DOCUMENT_READ'
 while($failure){if($failure.Data['documentStage']){$operation=$failure.Data['documentStage']};if($null -ne $failure.Number){$sqlNumber=$failure.Number};if($null -ne $failure.NativeErrorCode){$native=$failure.NativeErrorCode};$failure=$failure.InnerException}
 $available=$null;try{$available=[long](Get-CimInstance Win32_OperatingSystem -ErrorAction Stop).FreePhysicalMemory}catch{}
 [pscustomobject]@{status='FAILED';stage='INDEPENDENT_DOCUMENT_SQL';observedUtc=[DateTime]::UtcNow.ToString('o');operation=$operation;sqlNumber=$sqlNumber;nativeCode=$native;availablePhysicalKb=$available;automaticRetry=$false;writes=0}|ConvertTo-Json -Compress
 exit 1
}finally{if($c){$c.Dispose()}}
