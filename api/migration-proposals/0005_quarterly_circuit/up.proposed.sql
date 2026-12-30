-- PROPOSED 0005 v2. NOT APPLIED. No runtime activation or permissions.
SET NOCOUNT ON; SET XACT_ABORT ON; SET ANSI_NULLS ON; SET QUOTED_IDENTIFIER ON;
IF DB_NAME()=N'pai_poc_dev' OR DB_NAME() NOT LIKE N'pai[_]circuit[_]sandbox[_]%' OR CONVERT(nvarchar(128),SERVERPROPERTY('InstanceName'))=N'PAIPOC' OR @@TRANCOUNT<>0
 OR ISNULL(CONVERT(nvarchar(128),SESSION_CONTEXT(N'pai.circuit.proposal.approval')),N'')<>N'DISPOSABLE_CIRCUIT_SCHEMA_REVIEW'
 THROW 54100,'Disposable-only reviewed sandbox required.',1;
IF NOT EXISTS(SELECT 1 FROM pai_meta.SchemaMigrations WHERE MigrationId='0004_formulation_autonomy')
 THROW 54101,'Reviewed 0001-0004 baseline required.',1;
IF SCHEMA_ID(N'pai_circuit') IS NOT NULL
BEGIN
 IF (SELECT COUNT(*) FROM sys.tables WHERE schema_id=SCHEMA_ID(N'pai_circuit'))<>8 OR OBJECT_ID(N'pai_circuit.SchemaMetadata') IS NULL
  THROW 54102,'Partial or incompatible circuit schema; preserve and recover.',1;
 IF NOT EXISTS(SELECT 1 FROM pai_circuit.SchemaMetadata WHERE Id=1 AND SchemaVersion='0005-circuit-v2' AND DefinitionHash='66910d8656a4e69a8bef3ebd26ca54e913dee3f446476795f9deba07d4afb690')
  THROW 54103,'Circuit definition differs.',1;
 IF (SELECT COUNT(*) FROM sys.triggers t JOIN sys.objects o ON o.object_id=t.object_id WHERE o.schema_id=SCHEMA_ID(N'pai_circuit') AND t.is_disabled=0)<>9
  THROW 54104,'Missing circuit immutability or scope guards.',1;
 IF (SELECT COUNT(*) FROM sys.foreign_keys WHERE schema_id=SCHEMA_ID(N'pai_circuit') AND is_disabled=0 AND is_not_trusted=0)<>12 OR (SELECT COUNT(*) FROM sys.check_constraints WHERE schema_id=SCHEMA_ID(N'pai_circuit') AND is_disabled=0 AND is_not_trusted=0)<>26 OR (SELECT COUNT(*) FROM sys.indexes i JOIN sys.tables t ON t.object_id=i.object_id WHERE t.schema_id=SCHEMA_ID(N'pai_circuit') AND i.index_id>0 AND i.is_disabled=0)<>14
  THROW 54105,'Circuit constraints or indexes differ.',1;
 SELECT 'ALREADY_APPLIED' AS Status; RETURN;
END;
BEGIN TRY
 BEGIN TRANSACTION;
 EXEC(N'CREATE SCHEMA pai_circuit AUTHORIZATION dbo;');
 CREATE TABLE pai_circuit.SchemaMetadata (
  Id tinyint NOT NULL PRIMARY KEY CHECK(Id=1),
  SchemaVersion varchar(40) NOT NULL,
  DefinitionHash char(64) NOT NULL,
  InstalledAt datetime2(3) NOT NULL DEFAULT SYSUTCDATETIME()
 );
 CREATE TABLE pai_circuit.FunctionalAssignments (
  Id varchar(64) COLLATE Latin1_General_100_BIN2 NOT NULL PRIMARY KEY,
  UserId varchar(64) COLLATE Latin1_General_100_BIN2 NOT NULL REFERENCES pai.InstitutionalUsers(Id),
  FichaId varchar(64) COLLATE Latin1_General_100_BIN2 NOT NULL REFERENCES pai.Fichas(Id),
  PlanYear smallint NOT NULL CHECK(PlanYear BETWEEN 2027 AND 2036),
  BindingJson nvarchar(max) NOT NULL CHECK(ISJSON(BindingJson)=1),
  Enabled bit NOT NULL,
  SequenceNumber bigint IDENTITY NOT NULL,
  ValidFrom datetime2(3) NOT NULL,
  ValidUntil datetime2(3) NOT NULL,
  CHECK(ValidFrom<ValidUntil)
 );
 CREATE TABLE pai_circuit.PolicyVersions (
  FichaId varchar(64) COLLATE Latin1_General_100_BIN2 NOT NULL REFERENCES pai.Fichas(Id),
  PlanYear smallint NOT NULL CHECK(PlanYear BETWEEN 2027 AND 2036),
  PolicyVersion int NOT NULL CHECK(PolicyVersion>0),
  PolicyJson nvarchar(max) NOT NULL CHECK(ISJSON(PolicyJson)=1),
  PRIMARY KEY(FichaId,
  PlanYear,
  PolicyVersion),
  CHECK(COALESCE(TRY_CONVERT(int,
  JSON_VALUE(PolicyJson,
  '$.version')),
  -1)=PolicyVersion)
 );
 CREATE TABLE pai_circuit.Reports (
  Id varchar(64) COLLATE Latin1_General_100_BIN2 NOT NULL PRIMARY KEY,
  FichaId varchar(64) COLLATE Latin1_General_100_BIN2 NOT NULL REFERENCES pai.Fichas(Id),
  PeriodKey nvarchar(128) COLLATE Latin1_General_100_BIN2 NOT NULL,
  State nvarchar(40) NOT NULL CHECK(State IN(N'Abierto',
  N'Enviado',
  N'En revisión',
  N'Devuelto con observación',
  N'Validado',
  N'Socializado',
  N'Cierre del informe')),
  Revision bigint NOT NULL CHECK(Revision>0),
  WorkingJson nvarchar(max) NOT NULL CHECK(ISJSON(WorkingJson)=1 AND DATALENGTH(WorkingJson)<=8388608),
  RV rowversion NOT NULL,
  UNIQUE(FichaId,
  PeriodKey),
  CHECK(PeriodKey LIKE N'20[2-3][0-9]-Q[1-4]' AND TRY_CONVERT(int,
  LEFT(PeriodKey,
  4)) BETWEEN 2027 AND 2036),
  CHECK(COALESCE(JSON_VALUE(WorkingJson,
  '$.report.id'),
  N'')=Id AND COALESCE(JSON_VALUE(WorkingJson,
  '$.report.fichaId'),
  N'')=FichaId AND COALESCE(JSON_VALUE(WorkingJson,
  '$.report.period'),
  N'')=PeriodKey AND COALESCE(JSON_VALUE(WorkingJson,
  '$.report.state'),
  N'')=State AND COALESCE(TRY_CONVERT(bigint,
  JSON_VALUE(WorkingJson,
  '$.report.version')),
  -1)=Revision)
 );
 CREATE TABLE pai_circuit.DeliveryVersions (
  ReportId varchar(64) COLLATE Latin1_General_100_BIN2 NOT NULL REFERENCES pai_circuit.Reports(Id),
  FichaId varchar(64) COLLATE Latin1_General_100_BIN2 NOT NULL,
 PlanYear smallint NOT NULL,
 PolicyVersion int NOT NULL,
 DeliveryNumber int NOT NULL CHECK(DeliveryNumber>0),
  Fingerprint char(64) COLLATE Latin1_General_100_BIN2 NOT NULL CHECK(Fingerprint NOT LIKE '%[^0-9a-f]%'),
  SnapshotJson nvarchar(max) NOT NULL CHECK(ISJSON(SnapshotJson)=1 AND DATALENGTH(SnapshotJson)<=8388608),
  SubmittedBy varchar(64) COLLATE Latin1_General_100_BIN2 NOT NULL REFERENCES pai.InstitutionalUsers(Id),
  SubmittedAt datetime2(3) NOT NULL,
  FOREIGN KEY(FichaId,PlanYear,PolicyVersion) REFERENCES pai_circuit.PolicyVersions(FichaId,PlanYear,PolicyVersion),
 PRIMARY KEY(ReportId,
  DeliveryNumber),
  CHECK(COALESCE(TRY_CONVERT(int,
  JSON_VALUE(SnapshotJson,
  '$.number')),
  -1)=DeliveryNumber AND COALESCE(JSON_VALUE(SnapshotJson,
  '$.fingerprint'),
  '')=Fingerprint)
 );
 CREATE TABLE pai_circuit.Transitions (
  Id varchar(64) COLLATE Latin1_General_100_BIN2 NOT NULL PRIMARY KEY,
  ReportId varchar(64) COLLATE Latin1_General_100_BIN2 NOT NULL REFERENCES pai_circuit.Reports(Id),
  AfterRevision bigint NOT NULL CHECK(AfterRevision>0),
  ActorId varchar(64) COLLATE Latin1_General_100_BIN2 NOT NULL REFERENCES pai.InstitutionalUsers(Id),
  At datetime2(3) NOT NULL,
  EventJson nvarchar(max) NOT NULL CHECK(ISJSON(EventJson)=1),
  UNIQUE(ReportId,
  AfterRevision),
  UNIQUE(ReportId,
  Id),
  CHECK(COALESCE(JSON_VALUE(EventJson,
  '$.reportId'),
  '')=ReportId AND COALESCE(TRY_CONVERT(bigint,
  JSON_VALUE(EventJson,
  '$.afterVersion')),
  -1)=AfterRevision AND COALESCE(JSON_VALUE(EventJson,
  '$.actor'),
  '')=ActorId)
 );
 CREATE TABLE pai_circuit.Commands (
  CommandKey nvarchar(384) COLLATE Latin1_General_100_BIN2 NOT NULL PRIMARY KEY,
  ReportId varchar(64) COLLATE Latin1_General_100_BIN2 NOT NULL,
  EventId varchar(64) COLLATE Latin1_General_100_BIN2 NOT NULL,
  Fingerprint char(64) COLLATE Latin1_General_100_BIN2 NOT NULL CHECK(Fingerprint NOT LIKE '%[^0-9a-f]%'),
  ReceiptJson nvarchar(max) NOT NULL CHECK(ISJSON(ReceiptJson)=1),
  SequenceNumber bigint IDENTITY NOT NULL,
  FOREIGN KEY(ReportId,
  EventId) REFERENCES pai_circuit.Transitions(ReportId,
  Id),
  CHECK(COALESCE(JSON_VALUE(ReceiptJson,
  '$.reportId'),
  '')=ReportId AND COALESCE(JSON_VALUE(ReceiptJson,
  '$.eventId'),
  '')=EventId)
 );
 CREATE TABLE pai_circuit.ActivationApprovals (
  Id varchar(64) COLLATE Latin1_General_100_BIN2 NOT NULL PRIMARY KEY,
  FichaId varchar(64) COLLATE Latin1_General_100_BIN2 NOT NULL REFERENCES pai.Fichas(Id),
  PlanYear smallint NOT NULL CHECK(PlanYear BETWEEN 2027 AND 2036),
  ApprovedBy varchar(64) COLLATE Latin1_General_100_BIN2 NOT NULL REFERENCES pai.InstitutionalUsers(Id),
 ApprovedAt datetime2(3) NOT NULL DEFAULT SYSUTCDATETIME(),
 Reference nvarchar(256) NOT NULL,
  ScopeFingerprint char(64) NOT NULL,
  PolicyFingerprint char(64) NOT NULL,
  ScopeJson nvarchar(max) NOT NULL CHECK(ISJSON(ScopeJson)=1),
  Enabled bit NOT NULL,
  ValidFrom datetime2(3) NOT NULL,
  ValidUntil datetime2(3) NOT NULL,
  SequenceNumber bigint IDENTITY NOT NULL,
  CHECK(ValidFrom<ValidUntil)
 );
 EXEC(N'CREATE TRIGGER pai_circuit.NoRewrite_SchemaMetadata ON pai_circuit.SchemaMetadata AFTER UPDATE, DELETE AS BEGIN SET NOCOUNT ON; THROW 54110,''Append-only circuit history.'',1; END;');
 EXEC(N'CREATE TRIGGER pai_circuit.NoRewrite_FunctionalAssignments ON pai_circuit.FunctionalAssignments AFTER UPDATE, DELETE AS BEGIN SET NOCOUNT ON; THROW 54110,''Append-only circuit history.'',1; END;');
 EXEC(N'CREATE TRIGGER pai_circuit.NoRewrite_PolicyVersions ON pai_circuit.PolicyVersions AFTER UPDATE, DELETE AS BEGIN SET NOCOUNT ON; THROW 54110,''Append-only circuit history.'',1; END;');
 EXEC(N'CREATE TRIGGER pai_circuit.NoRewrite_DeliveryVersions ON pai_circuit.DeliveryVersions AFTER UPDATE, DELETE AS BEGIN SET NOCOUNT ON; THROW 54110,''Append-only circuit history.'',1; END;');
 EXEC(N'CREATE TRIGGER pai_circuit.NoRewrite_Transitions ON pai_circuit.Transitions AFTER UPDATE, DELETE AS BEGIN SET NOCOUNT ON; THROW 54110,''Append-only circuit history.'',1; END;');
 EXEC(N'CREATE TRIGGER pai_circuit.NoRewrite_Commands ON pai_circuit.Commands AFTER UPDATE, DELETE AS BEGIN SET NOCOUNT ON; THROW 54110,''Append-only circuit history.'',1; END;');
 EXEC(N'CREATE TRIGGER pai_circuit.NoRewrite_ActivationApprovals ON pai_circuit.ActivationApprovals AFTER UPDATE, DELETE AS BEGIN SET NOCOUNT ON; THROW 54110,''Append-only circuit history.'',1; END;');
 EXEC(N'CREATE TRIGGER pai_circuit.ReportRevision ON pai_circuit.Reports AFTER UPDATE AS BEGIN SET NOCOUNT ON; IF EXISTS(SELECT 1 FROM inserted i JOIN deleted d ON i.Id=d.Id WHERE i.FichaId<>d.FichaId OR i.PeriodKey<>d.PeriodKey OR i.Revision<>d.Revision+1) THROW 54111,''Invalid aggregate revision or identity.'',1; END;');
 EXEC(N'CREATE TRIGGER pai_circuit.DeliveryScope ON pai_circuit.DeliveryVersions AFTER INSERT AS BEGIN SET NOCOUNT ON; IF EXISTS(SELECT 1 FROM inserted i JOIN pai_circuit.Reports h ON h.Id=i.ReportId WHERE i.FichaId<>h.FichaId OR i.PlanYear<>TRY_CONVERT(smallint,LEFT(h.PeriodKey,4)) OR i.PolicyVersion<>ISNULL(TRY_CONVERT(int,JSON_VALUE(i.SnapshotJson,''$.policy.version'')),-1) OR COALESCE(JSON_VALUE(i.SnapshotJson,''$.source.fichaId''),'''')<>h.FichaId OR COALESCE(JSON_VALUE(i.SnapshotJson,''$.source.period''),'''')<>h.PeriodKey) THROW 54112,''Delivery outside scope.'',1; IF EXISTS(SELECT 1 FROM inserted i JOIN pai_circuit.Reports h ON h.Id=i.ReportId CROSS APPLY OPENJSON(i.SnapshotJson,''$.source.advances'') WITH(reportId varchar(64),activityId varchar(64)) v LEFT JOIN pai.Reports r ON r.Id=v.reportId AND r.ActivityId=v.activityId AND r.PeriodKey=h.PeriodKey LEFT JOIN pai.Activities a ON a.Id=r.ActivityId AND a.FichaId=h.FichaId WHERE r.Id IS NULL OR a.Id IS NULL) THROW 54113,''Historical source relation missing.'',1; END;');
 CREATE INDEX IX_CircuitInbox ON pai_circuit.Reports(FichaId,PeriodKey,State) INCLUDE(Revision);
 CREATE INDEX IX_CircuitCommands_Report ON pai_circuit.Commands(ReportId,SequenceNumber) INCLUDE(Fingerprint,EventId);
 CREATE INDEX IX_CircuitApproval ON pai_circuit.ActivationApprovals(FichaId,PlanYear,SequenceNumber DESC);
 INSERT pai_circuit.SchemaMetadata(Id,SchemaVersion,DefinitionHash) VALUES(1,'0005-circuit-v2','66910d8656a4e69a8bef3ebd26ca54e913dee3f446476795f9deba07d4afb690');
 COMMIT;
END TRY
BEGIN CATCH
 IF XACT_STATE()<>0 ROLLBACK; THROW;
END CATCH;
-- No old-table changes, permissions, history registration or activation rows.
