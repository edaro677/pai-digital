# Approved administrative observation only. No personal identifiers or narrative values in output.
param([switch]$Check)
$ErrorActionPreference='Stop';if(-not $Check){throw 'EXPLICIT_READ_CHECK_REQUIRED'}
Import-Module (Join-Path $PSScriptRoot 'DocumentSqlTrial.psm1') -Force -DisableNameChecking
$connection=$null;$readStage='CONNECT'
try{
 $connection=Open-DocumentSql;$readStage='INVENTORY';$inventory=Get-DocumentInventory $connection
 $readStage='REPORTS'
 $reports=Invoke-DocumentSql $connection @'
SELECT r.Id reportId,r.ActivityId activityId,r.PeriodKey period,r.QuantityText quantity,r.State state,
 'rv1:'+LOWER(CONVERT(varchar(16),CONVERT(varbinary(8),r.RV),2)) version,
 (SELECT COUNT_BIG(*) FROM pai.AuditEvents a WHERE JSON_VALUE(a.AfterJson,'$.id')=r.Id) auditEvents,
 (SELECT COUNT_BIG(*) FROM pai.IdempotencyRecords i WHERE i.OutcomeReportId=r.Id) idempotencyRecords,
 (SELECT COUNT_BIG(*) FROM pai.ReportEvidence e WHERE e.ReportId=r.Id) evidenceRows,
 CASE WHEN r.CreatedBy='pilot-2027-t1-gestor' AND r.UpdatedBy='pilot-2027-t1-gestor' THEN 1 ELSE 0 END expectedActor,
 CASE WHEN r.Narrative=(N'Avance sint'+NCHAR(233)+N'tico actualizado del piloto 2027-T1') THEN 1 ELSE 0 END expectedUpdatedNarrative
FROM pai.Reports r WHERE r.ActivityId IN('pilot-2027-t1-actividad-1','pilot-2027-t1-actividad-2') AND r.PeriodKey='2027-Q1' ORDER BY r.Id;
'@
 $readStage='CATALOG';$catalog=Invoke-DocumentSql $connection @'
SELECT CASE WHEN JSON_VALUE(DocumentJson,'$.commitment')=(N'Compromiso sint'+NCHAR(233)+N'tico de presentaci'+NCHAR(243)+N'n validado') THEN 1 ELSE 0 END commitmentMatches,
 (SELECT COUNT(*) FROM OPENJSON(JSON_QUERY(DocumentJson,'$.history'))) historyEvents,
 'rv1:'+LOWER(CONVERT(varchar(16),CONVERT(varbinary(8),RV),2)) version
FROM pai.PlanningCatalogs WHERE FichaId='pilot-2027-t1-ficha' AND PlanYear=2027;
'@
 $readStage='DOCUMENTS';$documents=Invoke-DocumentSql $connection @'
SELECT JSON_VALUE(ResultJson,'$.documentReceipt.reportId') reportId,
 JSON_VALUE(ResultJson,'$.documentReceipt.name') fileName,
 JSON_VALUE(ResultJson,'$.documentReceipt.sizeBytes') sizeBytes,
 JSON_VALUE(ResultJson,'$.documentReceipt.versionId') storageVersion,
 JSON_VALUE(ResultJson,'$.documentReceipt.proof.sha256') sha256,
 CASE WHEN JSON_VALUE(ResultJson,'$.documentReceipt.actorId')='pilot-2027-t1-gestor' THEN 1 ELSE 0 END expectedActor
FROM pai.PlanningCommands WHERE JSON_VALUE(ResultJson,'$.documentReceipt.period')='2027-Q1'
 AND JSON_VALUE(ResultJson,'$.documentReceipt.target.activityId') IN('pilot-2027-t1-actividad-1','pilot-2027-t1-actividad-2');
'@
 $readStage='SCOPE';$scope=(Invoke-DocumentSql $connection @'
SELECT (SELECT COUNT_BIG(*) FROM pai.Reports WHERE ActivityId NOT IN('pilot-2027-t1-actividad-1','pilot-2027-t1-actividad-2') OR PeriodKey<>'2027-Q1') foreignReports,
 (SELECT COUNT_BIG(*) FROM pai.ReportSubmissions) submissions,(SELECT COUNT_BIG(*) FROM pai.EvidenceVerifications) submissionVerifications,(SELECT COUNT_BIG(*) FROM pai.PlanningReviews) reviews;
'@)[0]
 [pscustomobject]@{stage='INDEPENDENT_PILOT_SQL';status='OK';observedUtc=[DateTime]::UtcNow.ToString('o');totalRows=$inventory.total;counts=$inventory.counts;digest=$inventory.digest;reports=$reports;catalog=$catalog;documents=$documents;scope=$scope;personalIdentifiersDisplayed=$false;writes=0}|ConvertTo-Json -Depth 7 -Compress
}catch{
 $errorItem=$_.Exception;$number=$null;while($errorItem){if($errorItem -is [Data.SqlClient.SqlException]){$number=$errorItem.Number};$detail=[string]$errorItem.Data['documentStage'];if($detail -match '^INVENTORY_(InstitutionalUsers|Dependencies|Fichas|AccessAssignments|Activities|Reports|AuditEvents|IdempotencyRecords|ActivityGoals|ReportEvidence|ReportSubmissions|EvidenceVerifications|PlanningCatalogs|PlanningReviews|PlanningCommands|PlanningPortfolios|PlanningReportDetails)$'){$readStage=$detail};$errorItem=$errorItem.InnerException}
 [pscustomobject]@{stage='INDEPENDENT_PILOT_SQL';status='FAILED';operation=$readStage;sqlNumber=$number;personalIdentifiersDisplayed=$false;writes=0}|ConvertTo-Json -Compress;exit 1
}finally{if($connection){$connection.Dispose()}}
