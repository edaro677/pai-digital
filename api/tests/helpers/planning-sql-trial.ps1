# Extension of the native disposable trial, never an HTTP entry or development database executor.
function Invoke-PlanningSqlTrial {
 Assert-Trial ($trialDatabase -ceq 'pai_poc_migration_test' -and $createdHere -and $null -ne $ownership) 'PLANNING_TARGET_NOT_OWNED'
 $planningRoot=Join-Path $migrationRoot '0003_planning_review'
 $planningHashes=Get-Content (Join-Path $planningRoot 'sha256.json') -Raw -Encoding UTF8|ConvertFrom-Json
 foreach($entry in $planningHashes.PSObject.Properties){Assert-Trial ((Get-TrialSha256 (Join-Path $planningRoot $entry.Name)) -ceq $entry.Value) 'PLANNING_HASH_CHANGED'}
 function Set-PlanningContext($Connection){
  foreach($pair in @(@('pai.migration.database',$trialDatabase),@('pai.migration.approval','LOCAL_PLANNING_0003'),@('pai.migration.upSha256',$planningHashes.'up.sql'),@('pai.migration.verifySha256',$planningHashes.'verify.sql'),@('pai.migration.downSha256',$planningHashes.'down.sql'))){
   Read-TrialSql $Connection 'EXEC sys.sp_set_session_context @key=@key,@value=@value;' $null @{key=$pair[0];value=$pair[1]}|Out-Null
  }
 }
 function Invoke-PlanningFile($Connection,[string]$File){
  Assert-Trial ($File -cin @('up.sql','verify.sql','down.sql','trial-rollback.sql')) 'UNEXPECTED_PLANNING_FILE'
  Assert-Trial ((Get-TrialSha256 (Join-Path $planningRoot $File)) -ceq $planningHashes.$File) 'PLANNING_HASH_CHANGED'
  Set-PlanningContext $Connection
  Read-TrialSql $Connection (Get-Content (Join-Path $planningRoot $File) -Raw -Encoding UTF8)
 }
 function Planning-Inventory($Connection,$Transaction=$null){
  $result=[ordered]@{}
  foreach($table in $expected.Keys){$r=Read-TrialSql $Connection ('SELECT COUNT_BIG(*) AS n,CONVERT(varchar(64),HASHBYTES(''SHA2_256'',(SELECT * FROM pai.['+$table+'] FOR JSON PATH)),2) AS h FROM pai.['+$table+'];') $Transaction;$result[$table]=@{count=[long]$r.n;hash=$r.h}}
  return $result
 }
 Set-TrialStage 'UP_0003';Invoke-PlanningFile $trialConnection 'up.sql'|Out-Null;Pass-TrialStage 'UP_0003'
 Set-TrialStage 'VERIFY_0003_INDEPENDENT';$observer=New-TrialConnection $trialDatabase
 try{$verified=Invoke-PlanningFile $observer 'verify.sql';Assert-Trial ($verified.MigrationId -ceq '0003_planning_review') 'PLANNING_VERIFY_FAILED'}finally{$observer.Dispose()}
 Pass-TrialStage 'VERIFY_0003_INDEPENDENT'
 Set-TrialStage 'PLANNING_ROLLBACK';Read-TrialSql $trialConnection "EXEC sys.sp_set_session_context @key=N'pai.planning.trial.approval',@value=N'ISOLATED_0003_APPROVED';"|Out-Null
 Invoke-PlanningFile $trialConnection 'trial-rollback.sql'|Out-Null;Pass-TrialStage 'PLANNING_ROLLBACK'
 Set-TrialStage 'PLANNING_SYNTHETIC_COMMIT'
 # Reuse reviewed JSON fixtures; add only the metadata introduced on14 December.
 $fixture=Get-Content (Join-Path $planningRoot 'trial-rollback.sql') -Raw -Encoding UTF8
 $catalogMatch=[regex]::Match($fixture,"INSERT pai.PlanningCatalogs.*?N'(?<json>\{[^']+\})'\);")
 $portfolioMatch=[regex]::Match($fixture,"INSERT pai.PlanningPortfolios.*?N'(?<json>\{[^']+\})'\);")
 Assert-Trial ($catalogMatch.Success -and $portfolioMatch.Success) 'PLANNING_FIXTURE_CHANGED'
 $catalog=$catalogMatch.Groups['json'].Value|ConvertFrom-Json -AsHashtable
 $catalog.activities[0].budget='9007199254740993.000100';$catalog.activities[0].source='synthetic-source';$catalog.activities[0].quarters[1]='1'
 $catalogJson=$catalog|ConvertTo-Json -Depth 30 -Compress;$portfolioJson=$portfolioMatch.Groups['json'].Value
 $sql=@'
SET XACT_ABORT ON;
BEGIN TRY BEGIN TRANSACTION;
INSERT pai.Dependencies(Id,Label) VALUES('trial-0003-dep',N'Synthetic planning trial');
INSERT pai.Fichas(Id,DependencyId,CycleLabel) VALUES('trial-0003-ficha','trial-0003-dep',N'2027 synthetic');
INSERT pai.InstitutionalUsers(Id,TenantId,DirectoryObjectId,Alias,Enabled) VALUES
('trial-0003-user','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222222',N'Synthetic outgoing',1),
('trial-0003-next','11111111-1111-4111-8111-111111111111','33333333-3333-4333-8333-333333333333',N'Synthetic incoming',1);
INSERT pai.AccessAssignments(Id,UserId,FichaId,Capability,Enabled,ValidFrom,ValidUntil) VALUES
('trial-0003-old-read','trial-0003-user','trial-0003-ficha','poc:read',1,'2027-01-01',NULL),
('trial-0003-old-edit','trial-0003-user','trial-0003-ficha','poc:edit-report',1,'2027-01-01',NULL),
('trial-0003-new-read','trial-0003-next','trial-0003-ficha','poc:read',1,'2027-01-01',NULL),
('trial-0003-new-edit','trial-0003-next','trial-0003-ficha','poc:edit-report',1,'2027-01-01',NULL);
INSERT pai.Activities(Id,FichaId,Description) VALUES('trial-0003-activity','trial-0003-ficha',N'Synthetic activity');
INSERT pai.ActivityGoals(ActivityId,GoalId) VALUES('trial-0003-activity','trial-0003-goal');
INSERT pai.PlanningCatalogs(FichaId,PlanYear,DocumentJson) VALUES('trial-0003-ficha',2027,@catalog);
INSERT pai.PlanningPortfolios(PlanYear,ConfigurationJson) VALUES(2027,@portfolio);
INSERT pai.Reports(Id,ActivityId,PeriodKey,QuantityText,Narrative,State,CreatedBy,CreatedAt,UpdatedBy,UpdatedAt)
VALUES('trial-0003-report','trial-0003-activity',N'2027-Q1','9007199254740993.000100',N'Logro sintético: á 😀 漢字','poc-draft','trial-0003-user','2027-03-15T13:00:00','trial-0003-user','2027-03-15T13:00:00');
INSERT pai.Reports(Id,ActivityId,PeriodKey,QuantityText,Narrative,State,CreatedBy,CreatedAt,UpdatedBy,UpdatedAt) VALUES('trial-0003-report-q2','trial-0003-activity',N'2027-Q2','0',N'Synthetic destination','poc-draft','trial-0003-user','2027-04-15T13:00:00','trial-0003-user','2027-04-15T13:00:00');
DECLARE @rv binary(8)=(SELECT RV FROM pai.Reports WHERE Id='trial-0003-report');
UPDATE pai.Reports SET QuantityText='9007199254740993.000200',Narrative=N'Logro modificado: á 😀 漢字' WHERE Id='trial-0003-report' AND RV=@rv;
IF @@ROWCOUNT<>1 THROW 52730,'Planning report update failed.',1;
UPDATE pai.Reports SET Narrative=N'Must not overwrite' WHERE Id='trial-0003-report' AND RV=@rv;
IF @@ROWCOUNT<>0 THROW 52731,'Stale report version accepted.',1;
INSERT pai.PlanningReportDetails(ReportId,ReportVersion,Difficulties,HistoryJson) SELECT Id,RV,N'Dificultades: á 😀 漢字',N'[]' FROM pai.Reports WHERE Id='trial-0003-report';
-- Structural SQL fixture only: this is not an institutional submission or file verification.
INSERT pai.ReportSubmissions(ReportId,FromState,InstitutionalState,SubmittedBy,SubmittedAt,PolicyVersion,ReportVersion,SnapshotJson)
SELECT Id,N'Abierto',N'Enviado','trial-0003-user','2027-03-15T13:00:00','synthetic-planning-fixture',RV,N'{"synthetic":true,"institutionalFileVerification":false}' FROM pai.Reports WHERE Id='trial-0003-report';
COMMIT; END TRY BEGIN CATCH IF XACT_STATE()<>0 ROLLBACK; THROW; END CATCH;
'@
 Read-TrialSql $trialConnection $sql $null @{catalog=$catalogJson;portfolio=$portfolioJson}|Out-Null
 $versions=Read-TrialSql $trialConnection "SELECT CONVERT(varchar(16),r.RV,2) AS reportVersion,CONVERT(varchar(16),p.RV,2) AS catalogVersion FROM pai.Reports r CROSS JOIN pai.PlanningCatalogs p WHERE r.Id='trial-0003-report' AND p.FichaId='trial-0003-ficha' AND p.PlanYear=2027;"
 $catalog.version='rv1:'+([string]$versions.catalogVersion).ToLowerInvariant()
 $snapshot=[ordered]@{id='trial-0003-snapshot';report=@{id='trial-0003-report';activityId='trial-0003-activity';period='2027-Q1';quantity='9007199254740993.000200';narrative='Logro modificado: á 😀 漢字';state='poc-draft';createdBy='trial-0003-user';updatedBy='trial-0003-user';createdAt='2027-03-15T13:00:00.000Z';updatedAt='2027-03-15T13:00:00.000Z';version=('rv1:'+([string]$versions.reportVersion).ToLowerInvariant())};catalog=$catalog;catalogVersion=$catalog.version;difficulties='Dificultades: á 😀 漢字';evidenceIds=@();stage='Socializado';capturedBy='trial-0003-user';capturedAt='2027-03-15T13:00:00.000Z';fingerprint=('a'*64)}
 # Typed append-only semantics are tested in the repository suite; this fixture proves SQL JSON persistence.
 $snapshot.Remove('fingerprint');$hash=[Security.Cryptography.SHA256]::Create()
 try{$snapshot.fingerprint=[Convert]::ToHexString($hash.ComputeHash([Text.Encoding]::UTF8.GetBytes(($snapshot|ConvertTo-Json -Depth 40 -Compress)))).ToLowerInvariant()}finally{$hash.Dispose()}
 $adjustment=@{id='trial-0003-adjustment';snapshotId='trial-0003-snapshot';destinationReportId='trial-0003-report-q2';destinationPeriod='2027-Q2';quantity='0.25';reason='Synthetic pending recovery';requestedBy='trial-0003-user';requestedAt='2027-04-15T13:00:00.000Z';status='pending-functional-confirmation'}
 $reopening=@{id='trial-0003-reopening';requestReference='synthetic-request';requestedBy='trial-0003-user';preparedBy='trial-0003-user';from='2027-03-15T13:00:00.000Z';until='2027-03-15T14:00:00.000Z';reason='Synthetic proposed window';status='pending-functional-confirmation'}
 $review=@{reportId='trial-0003-report';fichaId='trial-0003-ficha';goalId='trial-0003-goal';origin='verified-submission';state='Socializado';validations=@('trial-0003-activity','trial-0003-goal');returnedVersion=$null;history=@();quarterHistory=@{snapshots=@($snapshot);adjustments=@($adjustment);reopenings=@($reopening)}}|ConvertTo-Json -Depth 40 -Compress
 Read-TrialSql $trialConnection @'
INSERT pai.PlanningReviews(ReportId,DocumentJson) VALUES('trial-0003-report',@review);
DECLARE @scope nvarchar(512)=N'["trial-0003-user","planning-native","one"]';
INSERT pai.PlanningCommands(ScopeSha256,ScopeJson,RequestFingerprint,ResultJson) VALUES(LOWER(CONVERT(varchar(64),HASHBYTES('SHA2_256',@scope),2)),@scope,REPLICATE('a',64),N'{"synthetic":true}');
'@ $null @{review=$review}|Out-Null
 Pass-TrialStage 'PLANNING_SYNTHETIC_COMMIT'
 Set-TrialStage 'PLANNING_INDEPENDENT_READ';$observer=New-TrialConnection $trialDatabase
 try{
  $r=Read-TrialSql $observer "SELECT r.QuantityText,r.Narrative,d.Difficulties,JSON_VALUE(c.DocumentJson,'$.activities[0].budget') AS budget,JSON_VALUE(c.DocumentJson,'$.activities[0].source') AS source,JSON_VALUE(v.DocumentJson,'$.quarterHistory.snapshots[0].report.quantity') AS snapshotQuantity FROM pai.Reports r JOIN pai.PlanningReportDetails d ON d.ReportId=r.Id JOIN pai.PlanningReviews v ON v.ReportId=r.Id CROSS JOIN pai.PlanningCatalogs c WHERE r.Id='trial-0003-report' AND c.FichaId='trial-0003-ficha';"
  Assert-Trial ($r.QuantityText -ceq '9007199254740993.000200' -and $r.Narrative -ceq 'Logro modificado: á 😀 漢字' -and $r.Difficulties -ceq 'Dificultades: á 😀 漢字' -and $r.budget -ceq '9007199254740993.000100' -and $r.source -ceq 'synthetic-source' -and $r.snapshotQuantity -ceq $r.QuantityText) 'PLANNING_VALUES_NOT_PERSISTED'
 }finally{$observer.Dispose()}
 Pass-TrialStage 'PLANNING_INDEPENDENT_READ'
 Set-TrialStage 'PLANNING_REASSIGNMENT_AND_HISTORY'
 Read-TrialSql $trialConnection "SET XACT_ABORT ON;BEGIN TRANSACTION;UPDATE pai.AccessAssignments SET Enabled=0 WHERE Id IN('trial-0003-old-read','trial-0003-old-edit') AND UserId='trial-0003-user' AND FichaId='trial-0003-ficha';IF @@ROWCOUNT<>2 THROW 52732,'Unexpected revoked assignments.',1;UPDATE pai.PlanningCatalogs SET DocumentJson=JSON_MODIFY(JSON_MODIFY(DocumentJson,'$.responsibleIds[0]','trial-0003-next'),'$.activities[0].quarters[0]','2') WHERE FichaId='trial-0003-ficha' AND PlanYear=2027;COMMIT;"|Out-Null
 $r=Read-TrialSql $trialConnection "SELECT (SELECT COUNT(*) FROM pai.AccessAssignments WHERE Enabled=0 AND UserId='trial-0003-user') AS revoked,(SELECT CreatedBy FROM pai.Reports WHERE Id='trial-0003-report') AS originalActor,(SELECT JSON_VALUE(DocumentJson,'$.quarterHistory.snapshots[0].catalog.activities[0].quarters[0]') FROM pai.PlanningReviews WHERE ReportId='trial-0003-report') AS originalProgramming;"
 Assert-Trial ($r.revoked -eq 2 -and $r.originalActor -ceq 'trial-0003-user' -and $r.originalProgramming -ceq '1') 'PLANNING_HISTORY_CHANGED'
 Pass-TrialStage 'PLANNING_REASSIGNMENT_AND_HISTORY'
 Set-TrialStage 'DOWN_0003_REJECTS_DATA'
 try{Invoke-PlanningFile $trialConnection 'down.sql'|Out-Null;throw 'DOWN_ACCEPTED_PLANNING_DATA'}catch{$failure=Get-TrialException $_;Assert-Trial ($failure -is [Data.SqlClient.SqlException] -and $failure.Number -eq 52706) 'EXPECTED_PLANNING_DOWN_REJECTION'}
 Pass-TrialStage 'DOWN_0003_REJECTS_DATA'
 $expected=[ordered]@{InstitutionalUsers=2;Dependencies=1;Fichas=1;AccessAssignments=4;Activities=1;Reports=2;AuditEvents=0;IdempotencyRecords=0;ActivityGoals=1;ReportEvidence=0;ReportSubmissions=1;EvidenceVerifications=0;PlanningCatalogs=1;PlanningReviews=1;PlanningCommands=1;PlanningPortfolios=1;PlanningReportDetails=1}
 $inventory=Planning-Inventory $trialConnection
 foreach($table in $expected.Keys){Assert-Trial ($inventory[$table].count -eq $expected[$table]) 'PLANNING_UNEXPECTED_INVENTORY'}
 Set-TrialStage 'PLANNING_SELECTIVE_CLEANUP';$transaction=$trialConnection.BeginTransaction([Data.IsolationLevel]::Serializable)
 try{
  $again=Planning-Inventory $trialConnection $transaction
  foreach($table in $expected.Keys){Assert-Trial ($again[$table].count -eq $inventory[$table].count -and $again[$table].hash -ceq $inventory[$table].hash) 'PLANNING_INVENTORY_HASH_CHANGED'}
  Read-TrialSql $trialConnection @'
DELETE pai.PlanningReviews WHERE ReportId='trial-0003-report';DELETE pai.PlanningReportDetails WHERE ReportId='trial-0003-report';
DELETE pai.PlanningCommands WHERE ScopeJson=N'["trial-0003-user","planning-native","one"]';
DELETE pai.PlanningPortfolios WHERE PlanYear=2027;DELETE pai.PlanningCatalogs WHERE FichaId='trial-0003-ficha' AND PlanYear=2027;
DELETE pai.ReportSubmissions WHERE ReportId='trial-0003-report';DELETE pai.Reports WHERE Id IN('trial-0003-report','trial-0003-report-q2');
DELETE pai.ActivityGoals WHERE ActivityId='trial-0003-activity' AND GoalId='trial-0003-goal';
DELETE pai.AccessAssignments WHERE Id IN('trial-0003-old-read','trial-0003-old-edit','trial-0003-new-read','trial-0003-new-edit') AND FichaId='trial-0003-ficha';
DELETE pai.Activities WHERE Id='trial-0003-activity';DELETE pai.Fichas WHERE Id='trial-0003-ficha';DELETE pai.Dependencies WHERE Id='trial-0003-dep';
DELETE pai.InstitutionalUsers WHERE Id IN('trial-0003-user','trial-0003-next');
'@ $transaction|Out-Null
  $remaining=Planning-Inventory $trialConnection $transaction;foreach($table in $expected.Keys){Assert-Trial ($remaining[$table].count -eq 0) 'PLANNING_CLEANUP_NONZERO'}
  $transaction.Commit()
 }catch{try{$transaction.Rollback()}catch{};throw}finally{$transaction.Dispose()}
 Pass-TrialStage 'PLANNING_SELECTIVE_CLEANUP'
 Set-TrialStage 'DOWN_0003';Invoke-PlanningFile $trialConnection 'down.sql'|Out-Null;Pass-TrialStage 'DOWN_0003'
 $script:trialEvidence.planning0003=@{verified=$true;independentRead=$true;syntheticRows=18;rollback=$true;downRejectedPopulated=$true;emptyDown=$true;institutionalSubmissionEnabled=$false}
}
