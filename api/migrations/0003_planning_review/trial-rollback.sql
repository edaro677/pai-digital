-- PREPARED ONLY, NOT EXECUTED. Additional authorization required for a disposable database.
-- Apply/review 0001+0002+0003 there first. Never runs on pai_poc_dev.
SET NOCOUNT ON; SET XACT_ABORT ON;
IF DB_NAME() COLLATE Latin1_General_100_BIN2<>N'pai_poc_migration_test'
 OR ISNULL(CONVERT(nvarchar(128),SERVERPROPERTY('InstanceName')),N'')<>N'PAIPOC'
 OR ISNULL(CONVERT(nvarchar(40),CONNECTIONPROPERTY('net_transport')),N'')<>N'Shared memory'
 OR ISNULL(CONVERT(nvarchar(128),SESSION_CONTEXT(N'pai.planning.trial.approval')),N'')<>N'ISOLATED_0003_APPROVED'
 OR ISNULL(IS_MEMBER('db_owner'),0)<>1 OR @@TRANCOUNT<>0
 THROW 52720,'Ensayo aislado no autorizado.',1;
IF NOT EXISTS(SELECT 1 FROM pai_meta.SchemaMigrations WHERE MigrationId='0003_planning_review')
 OR EXISTS(SELECT 1 FROM pai.InstitutionalUsers)
 OR EXISTS(SELECT 1 FROM pai.Dependencies)
 OR EXISTS(SELECT 1 FROM pai.Fichas)
 OR EXISTS(SELECT 1 FROM pai.AccessAssignments)
 OR EXISTS(SELECT 1 FROM pai.Activities)
 OR EXISTS(SELECT 1 FROM pai.Reports)
 OR EXISTS(SELECT 1 FROM pai.AuditEvents)
 OR EXISTS(SELECT 1 FROM pai.IdempotencyRecords)
 OR EXISTS(SELECT 1 FROM pai.ActivityGoals)
 OR EXISTS(SELECT 1 FROM pai.ReportEvidence)
 OR EXISTS(SELECT 1 FROM pai.EvidenceVerifications)
 OR EXISTS(SELECT 1 FROM pai.ReportSubmissions)
 OR EXISTS(SELECT 1 FROM pai.PlanningCatalogs)
 OR EXISTS(SELECT 1 FROM pai.PlanningReviews)
 OR EXISTS(SELECT 1 FROM pai.PlanningCommands)
 OR EXISTS(SELECT 1 FROM pai.PlanningPortfolios)
 OR EXISTS(SELECT 1 FROM pai.PlanningReportDetails)
 THROW 52721,'Migracion, inventario o prefijo incompatibles.',1;
DECLARE @ExpectedFailure int=NULL;
BEGIN TRY
 BEGIN TRANSACTION;
 INSERT pai.Dependencies(Id,Label) VALUES('trial-0003-dep',N'Dependencia sintetica 0003');
 INSERT pai.Fichas(Id,DependencyId,CycleLabel) VALUES('trial-0003-ficha','trial-0003-dep',N'Ensayo sintetico 2027');
 INSERT pai.InstitutionalUsers(Id,TenantId,DirectoryObjectId,Alias,Enabled) VALUES('trial-0003-user','11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222222',N'Usuario sintetico 0003',1);
 INSERT pai.Activities(Id,FichaId,Description) VALUES('trial-0003-activity','trial-0003-ficha',N'Actividad sintetica 0003');
 INSERT pai.PlanningCatalogs(FichaId,PlanYear,DocumentJson) VALUES('trial-0003-ficha',2027,N'{"fichaId":"trial-0003-ficha","year":2027,"line":"Linea sintetica","initiative":"Iniciativa","commitment":"Compromiso","responsibleIds":["trial-0003-user"],"goals":[{"id":"trial-0003-goal","code":"META-01","title":"Meta","indicator":"Indicador","unit":"cantidad"}],"activities":[{"activityId":"trial-0003-activity","goalId":"trial-0003-goal","weight":"100","quarters":["1",null,null,null],"expectedProduct":"Acta"}],"closes":[null,null,null,null],"history":[]}');
 INSERT pai.PlanningPortfolios(PlanYear,ConfigurationJson) VALUES(2027,N'{"year":2027,"lines":[{"id":"trial-line","title":"Linea sintetica","visualIdentity":"azul"}],"initiatives":[{"id":"trial-program","lineId":"trial-line","kind":"programa","title":"Programa sintetico"}],"goals":[{"id":"trial-shared-goal","code":"GLOBAL-1","title":"Meta sintetica","indicator":"Indicador","lineId":"trial-line","initiativeId":"trial-program","sources":[{"fichaId":"trial-0003-ficha","goalId":"trial-0003-goal"}],"mode":"source-only","measurementSource":{"fichaId":"trial-0003-ficha","goalId":"trial-0003-goal"}}],"semaphoreConvention":"upper-provisional","history":[]}');
 INSERT pai.Reports(Id,ActivityId,PeriodKey,QuantityText,Narrative,State,CreatedBy,CreatedAt,UpdatedBy,UpdatedAt) VALUES('trial-0003-report','trial-0003-activity',N'2027-Q1','1.000',N'Logro sintetico: á 😀 漢字','poc-draft','trial-0003-user','2027-03-15T13:00:00.000','trial-0003-user','2027-03-15T13:00:00.000');
 INSERT pai.PlanningReportDetails(ReportId,ReportVersion,Difficulties,HistoryJson) SELECT Id,RV,N'Dificultades sinteticas separadas',N'[]' FROM pai.Reports WHERE Id='trial-0003-report';
 DECLARE @Old binary(8)=(SELECT RV FROM pai.PlanningCatalogs WHERE FichaId='trial-0003-ficha' AND PlanYear=2027);
 UPDATE pai.PlanningCatalogs SET DocumentJson=JSON_MODIFY(DocumentJson,'$.line',N'Linea modificada: á 😀 漢字') WHERE FichaId='trial-0003-ficha' AND PlanYear=2027 AND RV=@Old;
 IF @@ROWCOUNT<>1 THROW 52722,'CAS inicial no confirmado.',1;
 UPDATE pai.PlanningCatalogs SET DocumentJson=JSON_MODIFY(DocumentJson,'$.line',N'No debe sobrescribir') WHERE FichaId='trial-0003-ficha' AND PlanYear=2027 AND RV=@Old;
 IF @@ROWCOUNT<>0 THROW 52723,'Version obsoleta aceptada.',1;
 DECLARE @Scope nvarchar(512)=N'["trial-0003-user","trial-0003-operation","trial-0003-key"]';
 DECLARE @Hash char(64)=LOWER(CONVERT(char(64),HASHBYTES('SHA2_256',@Scope),2));
 INSERT pai.PlanningCommands(ScopeSha256,ScopeJson,RequestFingerprint,ResultJson) VALUES(@Hash,@Scope,REPLICATE('a',64),N'{"event":{"action":"synthetic-rollback"}}');
 -- Expected unique-key error: proves the entire transaction rolls back, not just the last command.
 INSERT pai.PlanningCommands(ScopeSha256,ScopeJson,RequestFingerprint,ResultJson) VALUES(@Hash,@Scope,REPLICATE('a',64),N'{"event":{"action":"duplicate"}}');
 THROW 52724,'Clave duplicada aceptada.',1;
END TRY
BEGIN CATCH
 SET @ExpectedFailure=ERROR_NUMBER();
 IF XACT_STATE()<>0 ROLLBACK;
 IF @ExpectedFailure NOT IN(2601,2627) THROW;
END CATCH;
IF EXISTS(SELECT 1 FROM pai.InstitutionalUsers)
 OR EXISTS(SELECT 1 FROM pai.Dependencies)
 OR EXISTS(SELECT 1 FROM pai.Fichas)
 OR EXISTS(SELECT 1 FROM pai.AccessAssignments)
 OR EXISTS(SELECT 1 FROM pai.Activities)
 OR EXISTS(SELECT 1 FROM pai.Reports)
 OR EXISTS(SELECT 1 FROM pai.AuditEvents)
 OR EXISTS(SELECT 1 FROM pai.IdempotencyRecords)
 OR EXISTS(SELECT 1 FROM pai.ActivityGoals)
 OR EXISTS(SELECT 1 FROM pai.ReportEvidence)
 OR EXISTS(SELECT 1 FROM pai.EvidenceVerifications)
 OR EXISTS(SELECT 1 FROM pai.ReportSubmissions)
 OR EXISTS(SELECT 1 FROM pai.PlanningCatalogs)
 OR EXISTS(SELECT 1 FROM pai.PlanningReviews)
 OR EXISTS(SELECT 1 FROM pai.PlanningCommands)
 OR EXISTS(SELECT 1 FROM pai.PlanningPortfolios)
 OR EXISTS(SELECT 1 FROM pai.PlanningReportDetails)
 THROW 52725,'Rollback incompleto: conservar para revision.',1;
SELECT 'ROLLBACK_AND_CAS_CONFIRMED' AS Result,0 AS ResidualRows;
