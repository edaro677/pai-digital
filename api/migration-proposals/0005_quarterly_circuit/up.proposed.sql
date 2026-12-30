-- PROPOSAL 0005 ONLY. NOT APPLIED, NOT REGISTERED IN THE EXISTING MIGRATION CHAIN.
-- This draft refuses pai_poc_dev. Ratification, SQL adapter and controlled sandbox rehearsal are prerequisites.
SET NOCOUNT ON; SET XACT_ABORT ON;
IF DB_NAME()=N'pai_poc_dev' OR DB_NAME() NOT LIKE N'pai[_]circuit[_]sandbox[_]%'
 OR @@TRANCOUNT<>0 OR ISNULL(IS_MEMBER('db_owner'),0)<>1
 OR ISNULL(CONVERT(nvarchar(128),SESSION_CONTEXT(N'pai.circuit.proposal.approval')),N'')<>N'DISPOSABLE_CIRCUIT_SCHEMA_REVIEW'
 THROW 54100,'Disposable-only proposal; institutional database is prohibited.',1;
IF OBJECT_ID(N'pai.Reports') IS NULL OR OBJECT_ID(N'pai.ReportEvidence') IS NULL OR OBJECT_ID(N'pai.PlanningFichaScopes') IS NULL OR SCHEMA_ID(N'pai_circuit') IS NOT NULL
 THROW 54101,'Reviewed 0001-0004 baseline and empty new schema required.',1;
BEGIN TRY
 BEGIN TRANSACTION;
 EXEC(N'CREATE SCHEMA pai_circuit AUTHORIZATION dbo;');
 CREATE TABLE pai_circuit.PolicyVersions (
  Id varchar(64) COLLATE Latin1_General_100_BIN2 NOT NULL PRIMARY KEY,
  FichaId varchar(64) COLLATE Latin1_General_100_BIN2 NOT NULL REFERENCES pai.Fichas(Id),
  PlanYear smallint NOT NULL CHECK(PlanYear BETWEEN 2027 AND 2036),
  PolicyVersion int NOT NULL CHECK(PolicyVersion>0),
  PolicyJson nvarchar(max) COLLATE Latin1_General_100_BIN2 NOT NULL CHECK(ISJSON(PolicyJson,OBJECT)=1),
  CreatedBy varchar(64) COLLATE Latin1_General_100_BIN2 NOT NULL REFERENCES pai.InstitutionalUsers(Id),
  CreatedAt datetime2(3) NOT NULL,
  UNIQUE(FichaId,PlanYear,PolicyVersion)
 );
 CREATE TABLE pai_circuit.FunctionalAssignments (
  Id varchar(64) COLLATE Latin1_General_100_BIN2 NOT NULL PRIMARY KEY,
  UserId varchar(64) COLLATE Latin1_General_100_BIN2 NOT NULL REFERENCES pai.InstitutionalUsers(Id),
  FichaId varchar(64) COLLATE Latin1_General_100_BIN2 NOT NULL REFERENCES pai.Fichas(Id),
  PlanYear smallint NOT NULL CHECK(PlanYear BETWEEN 2027 AND 2036),
  Quarter tinyint NOT NULL CHECK(Quarter BETWEEN 1 AND 4),
  Profile varchar(32) NOT NULL CHECK(Profile IN('gestor','planeacion','lider-linea','vicerrectoria','rectoria','consulta-abierta','consulta-restringida','sistemas')),
  Capability varchar(40) NOT NULL CHECK(Capability IN('read','edit','submit','review','observe','return','validate-item','validate','socialize','close','policy','request-exception','approve-exception','authorize-reopening','reopen')),
  ActivityScopeJson nvarchar(max) COLLATE Latin1_General_100_BIN2 NULL CHECK(ActivityScopeJson IS NULL OR ISJSON(ActivityScopeJson,ARRAY)=1),
  ValidFrom datetime2(3) NOT NULL,
  ValidUntil datetime2(3) NOT NULL,
  ApprovedBy varchar(64) COLLATE Latin1_General_100_BIN2 NOT NULL REFERENCES pai.InstitutionalUsers(Id),
  ApprovalReference nvarchar(256) NOT NULL,
  CHECK(ValidFrom<ValidUntil),
  UNIQUE(UserId,FichaId,PlanYear,Quarter,Capability)
 );
 CREATE TABLE pai_circuit.Reports (
  Id varchar(64) COLLATE Latin1_General_100_BIN2 NOT NULL PRIMARY KEY,
  FichaId varchar(64) COLLATE Latin1_General_100_BIN2 NOT NULL REFERENCES pai.Fichas(Id),
  PlanYear smallint NOT NULL CHECK(PlanYear BETWEEN 2027 AND 2036),
  Quarter tinyint NOT NULL CHECK(Quarter BETWEEN 1 AND 4),
  State nvarchar(40) NOT NULL CHECK(State IN(N'Abierto',N'Enviado',N'En revisión',N'Devuelto con observación',N'Validado',N'Socializado',N'Cierre del informe')),
  Revision bigint NOT NULL CHECK(Revision BETWEEN 1 AND 9007199254740991),
  CreatedBy varchar(64) COLLATE Latin1_General_100_BIN2 NOT NULL REFERENCES pai.InstitutionalUsers(Id),
  CreatedAt datetime2(3) NOT NULL,
  RV rowversion NOT NULL,
  UNIQUE(FichaId,PlanYear,Quarter)
 );
 CREATE TABLE pai_circuit.DeliveryVersions (
  ReportId varchar(64) COLLATE Latin1_General_100_BIN2 NOT NULL REFERENCES pai_circuit.Reports(Id),
  DeliveryNumber int NOT NULL CHECK(DeliveryNumber>0),
  PolicyId varchar(64) COLLATE Latin1_General_100_BIN2 NOT NULL REFERENCES pai_circuit.PolicyVersions(Id),
  CatalogVersion varchar(128) NOT NULL,
  SnapshotJson nvarchar(max) COLLATE Latin1_General_100_BIN2 NOT NULL CHECK(ISJSON(SnapshotJson,OBJECT)=1),
  Fingerprint char(64) COLLATE Latin1_General_100_BIN2 NOT NULL CHECK(Fingerprint NOT LIKE '%[^0-9a-f]%'),
  SubmittedBy varchar(64) COLLATE Latin1_General_100_BIN2 NOT NULL REFERENCES pai.InstitutionalUsers(Id),
  SubmittedAt datetime2(3) NOT NULL,
  PRIMARY KEY(ReportId,DeliveryNumber)
 );
 CREATE TABLE pai_circuit.DeliveryActivities (
  ReportId varchar(64) COLLATE Latin1_General_100_BIN2 NOT NULL,
  DeliveryNumber int NOT NULL,
  ActivityId varchar(64) COLLATE Latin1_General_100_BIN2 NOT NULL REFERENCES pai.Activities(Id),
  GoalId varchar(64) COLLATE Latin1_General_100_BIN2 NOT NULL,
  SourceReportId varchar(64) COLLATE Latin1_General_100_BIN2 NOT NULL,
  SourceVersion varchar(128) NOT NULL,
  SnapshotJson nvarchar(max) COLLATE Latin1_General_100_BIN2 NOT NULL CHECK(ISJSON(SnapshotJson,OBJECT)=1),
  PRIMARY KEY(ReportId,DeliveryNumber,ActivityId),
  UNIQUE(ReportId,DeliveryNumber,ActivityId,SourceReportId),
  FOREIGN KEY(ReportId,DeliveryNumber) REFERENCES pai_circuit.DeliveryVersions(ReportId,DeliveryNumber),
  FOREIGN KEY(SourceReportId,ActivityId) REFERENCES pai.Reports(Id,ActivityId),
  FOREIGN KEY(ActivityId,GoalId) REFERENCES pai.ActivityGoals(ActivityId,GoalId)
 );
 CREATE TABLE pai_circuit.DeliveryEvidenceProofs (
  ReportId varchar(64) COLLATE Latin1_General_100_BIN2 NOT NULL,
  DeliveryNumber int NOT NULL,
  ActivityId varchar(64) COLLATE Latin1_General_100_BIN2 NOT NULL,
  SourceReportId varchar(64) COLLATE Latin1_General_100_BIN2 NOT NULL,
  EvidenceId varchar(64) COLLATE Latin1_General_100_BIN2 NOT NULL,
  StorageVersion varchar(128) NOT NULL,
  Sha256 char(64) COLLATE Latin1_General_100_BIN2 NOT NULL CHECK(Sha256 NOT LIKE '%[^0-9a-f]%'),
  SizeBytes bigint NOT NULL CHECK(SizeBytes>=0),
  MediaType varchar(128) NOT NULL,
  VerifiedAt datetime2(3) NOT NULL,
  PRIMARY KEY(ReportId,DeliveryNumber,ActivityId,EvidenceId),
  FOREIGN KEY(ReportId,DeliveryNumber,ActivityId,SourceReportId) REFERENCES pai_circuit.DeliveryActivities(ReportId,DeliveryNumber,ActivityId,SourceReportId),
  FOREIGN KEY(SourceReportId,EvidenceId) REFERENCES pai.ReportEvidence(ReportId,Id)
 );
 CREATE TABLE pai_circuit.ReviewEntries (
  Id varchar(64) COLLATE Latin1_General_100_BIN2 NOT NULL PRIMARY KEY,
  ReportId varchar(64) COLLATE Latin1_General_100_BIN2 NOT NULL REFERENCES pai_circuit.Reports(Id),
  DeliveryNumber int NULL CHECK(DeliveryNumber IS NULL OR DeliveryNumber>0),
  ActivityId varchar(64) COLLATE Latin1_General_100_BIN2 NULL REFERENCES pai.Activities(Id),
  Kind varchar(32) NOT NULL CHECK(Kind IN('observation','response','resolution','item-validation','exception-request','exception-approval')),
  RelatedEntryId varchar(64) COLLATE Latin1_General_100_BIN2 NULL,
  PayloadJson nvarchar(max) COLLATE Latin1_General_100_BIN2 NOT NULL CHECK(ISJSON(PayloadJson,OBJECT)=1),
  ActorId varchar(64) COLLATE Latin1_General_100_BIN2 NOT NULL REFERENCES pai.InstitutionalUsers(Id),
  At datetime2(3) NOT NULL,
  UNIQUE(Id,ReportId),
  FOREIGN KEY(RelatedEntryId,ReportId) REFERENCES pai_circuit.ReviewEntries(Id,ReportId),
  FOREIGN KEY(ReportId,DeliveryNumber) REFERENCES pai_circuit.DeliveryVersions(ReportId,DeliveryNumber)
 );
 CREATE TABLE pai_circuit.CorrectionAuthorizations (
  Id varchar(64) COLLATE Latin1_General_100_BIN2 NOT NULL PRIMARY KEY,
  ReportId varchar(64) COLLATE Latin1_General_100_BIN2 NOT NULL REFERENCES pai_circuit.Reports(Id),
  DeliveryNumber int NOT NULL,
  Reason nvarchar(2000) NOT NULL CHECK(LEN(Reason)>0),
  AuthorizedBy varchar(64) COLLATE Latin1_General_100_BIN2 NOT NULL REFERENCES pai.InstitutionalUsers(Id),
  FromAt datetime2(3) NOT NULL,
  UntilAt datetime2(3) NOT NULL,
  CHECK(FromAt<UntilAt),
  FOREIGN KEY(ReportId,DeliveryNumber) REFERENCES pai_circuit.DeliveryVersions(ReportId,DeliveryNumber)
 );
 CREATE TABLE pai_circuit.CorrectionFields (
  AuthorizationId varchar(64) COLLATE Latin1_General_100_BIN2 NOT NULL REFERENCES pai_circuit.CorrectionAuthorizations(Id),
  ActivityId varchar(64) COLLATE Latin1_General_100_BIN2 NOT NULL REFERENCES pai.Activities(Id),
  FieldName varchar(32) NOT NULL CHECK(FieldName IN('quantity','narrative','difficulties','evidence')),
  PRIMARY KEY(AuthorizationId,ActivityId,FieldName)
 );
 CREATE TABLE pai_circuit.WorkingChanges (
  Id varchar(64) COLLATE Latin1_General_100_BIN2 NOT NULL PRIMARY KEY,
  ReportId varchar(64) COLLATE Latin1_General_100_BIN2 NOT NULL REFERENCES pai_circuit.Reports(Id),
  SourceReportId varchar(64) COLLATE Latin1_General_100_BIN2 NOT NULL REFERENCES pai.Reports(Id),
  AuthorizationId varchar(64) COLLATE Latin1_General_100_BIN2 NULL REFERENCES pai_circuit.CorrectionAuthorizations(Id),
  BeforeJson nvarchar(max) COLLATE Latin1_General_100_BIN2 NULL CHECK(BeforeJson IS NULL OR ISJSON(BeforeJson,OBJECT)=1),
  AfterJson nvarchar(max) COLLATE Latin1_General_100_BIN2 NOT NULL CHECK(ISJSON(AfterJson,OBJECT)=1),
  ActorId varchar(64) COLLATE Latin1_General_100_BIN2 NOT NULL REFERENCES pai.InstitutionalUsers(Id),
  At datetime2(3) NOT NULL
 );
 CREATE TABLE pai_circuit.Socializations (
  ReportId varchar(64) COLLATE Latin1_General_100_BIN2 NOT NULL,
  DeliveryNumber int NOT NULL,
  OccurredAt datetime2(3) NOT NULL,
  RecordedAt datetime2(3) NOT NULL,
  RecordedBy varchar(64) COLLATE Latin1_General_100_BIN2 NOT NULL REFERENCES pai.InstitutionalUsers(Id),
  Responsible nvarchar(256) NOT NULL,
  Note nvarchar(2000) NOT NULL,
  SupportProofJson nvarchar(max) COLLATE Latin1_General_100_BIN2 NULL CHECK(SupportProofJson IS NULL OR ISJSON(SupportProofJson,OBJECT)=1),
  PRIMARY KEY(ReportId,DeliveryNumber),
  FOREIGN KEY(ReportId,DeliveryNumber) REFERENCES pai_circuit.DeliveryVersions(ReportId,DeliveryNumber)
 );
 CREATE TABLE pai_circuit.ReopeningAuthorizations (
  Id varchar(64) COLLATE Latin1_General_100_BIN2 NOT NULL PRIMARY KEY,
  ReportId varchar(64) COLLATE Latin1_General_100_BIN2 NOT NULL REFERENCES pai_circuit.Reports(Id),
  Reference nvarchar(256) NOT NULL,
  Reason nvarchar(2000) NOT NULL,
  FromAt datetime2(3) NOT NULL,
  UntilAt datetime2(3) NOT NULL,
  AuthorizedBy varchar(64) COLLATE Latin1_General_100_BIN2 NOT NULL REFERENCES pai.InstitutionalUsers(Id),
  AuthorizedAt datetime2(3) NOT NULL,
  ScopeJson nvarchar(max) COLLATE Latin1_General_100_BIN2 NOT NULL CHECK(ISJSON(ScopeJson,ARRAY)=1),
  CHECK(FromAt<UntilAt)
 );
 CREATE TABLE pai_circuit.ReopeningUses (
  AuthorizationId varchar(64) COLLATE Latin1_General_100_BIN2 NOT NULL PRIMARY KEY REFERENCES pai_circuit.ReopeningAuthorizations(Id),
  UsedBy varchar(64) COLLATE Latin1_General_100_BIN2 NOT NULL REFERENCES pai.InstitutionalUsers(Id),
  UsedAt datetime2(3) NOT NULL
 );
 CREATE TABLE pai_circuit.Transitions (
  Id varchar(64) COLLATE Latin1_General_100_BIN2 NOT NULL PRIMARY KEY,
  ReportId varchar(64) COLLATE Latin1_General_100_BIN2 NOT NULL REFERENCES pai_circuit.Reports(Id),
  Operation varchar(40) NOT NULL,
  FromState nvarchar(40) NOT NULL,
  ToState nvarchar(40) NOT NULL,
  BeforeRevision bigint NOT NULL,
  AfterRevision bigint NOT NULL,
  DeliveryNumber int NOT NULL CHECK(DeliveryNumber>=0),
  ActorId varchar(64) COLLATE Latin1_General_100_BIN2 NOT NULL REFERENCES pai.InstitutionalUsers(Id),
  Profile varchar(32) NOT NULL,
  At datetime2(3) NOT NULL,
  Note nvarchar(2000) NOT NULL,
  CHECK(AfterRevision=BeforeRevision+1)
 );
 CREATE TABLE pai_circuit.Commands (
  ActorId varchar(64) COLLATE Latin1_General_100_BIN2 NOT NULL REFERENCES pai.InstitutionalUsers(Id),
  ReportId varchar(64) COLLATE Latin1_General_100_BIN2 NOT NULL REFERENCES pai_circuit.Reports(Id),
  OperationKey varchar(128) COLLATE Latin1_General_100_BIN2 NOT NULL,
  Fingerprint char(64) COLLATE Latin1_General_100_BIN2 NOT NULL CHECK(Fingerprint NOT LIKE '%[^0-9a-f]%'),
  TransitionId varchar(64) COLLATE Latin1_General_100_BIN2 NOT NULL REFERENCES pai_circuit.Transitions(Id),
  ReceiptJson nvarchar(max) COLLATE Latin1_General_100_BIN2 NOT NULL CHECK(ISJSON(ReceiptJson,OBJECT)=1),
  PRIMARY KEY(ActorId,ReportId,OperationKey)
 );
 EXEC(N'CREATE TRIGGER pai_circuit.NoRewrite_PolicyVersions ON pai_circuit.PolicyVersions AFTER UPDATE,DELETE AS BEGIN SET NOCOUNT ON; THROW 54110,''Append-only circuit history.'',1; END;');
 EXEC(N'CREATE TRIGGER pai_circuit.NoRewrite_DeliveryVersions ON pai_circuit.DeliveryVersions AFTER UPDATE,DELETE AS BEGIN SET NOCOUNT ON; THROW 54110,''Append-only circuit history.'',1; END;');
 EXEC(N'CREATE TRIGGER pai_circuit.NoRewrite_DeliveryActivities ON pai_circuit.DeliveryActivities AFTER UPDATE,DELETE AS BEGIN SET NOCOUNT ON; THROW 54110,''Append-only circuit history.'',1; END;');
 EXEC(N'CREATE TRIGGER pai_circuit.NoRewrite_DeliveryEvidenceProofs ON pai_circuit.DeliveryEvidenceProofs AFTER UPDATE,DELETE AS BEGIN SET NOCOUNT ON; THROW 54110,''Append-only circuit history.'',1; END;');
 EXEC(N'CREATE TRIGGER pai_circuit.NoRewrite_ReviewEntries ON pai_circuit.ReviewEntries AFTER UPDATE,DELETE AS BEGIN SET NOCOUNT ON; THROW 54110,''Append-only circuit history.'',1; END;');
 EXEC(N'CREATE TRIGGER pai_circuit.NoRewrite_CorrectionAuthorizations ON pai_circuit.CorrectionAuthorizations AFTER UPDATE,DELETE AS BEGIN SET NOCOUNT ON; THROW 54110,''Append-only circuit history.'',1; END;');
 EXEC(N'CREATE TRIGGER pai_circuit.NoRewrite_CorrectionFields ON pai_circuit.CorrectionFields AFTER UPDATE,DELETE AS BEGIN SET NOCOUNT ON; THROW 54110,''Append-only circuit history.'',1; END;');
 EXEC(N'CREATE TRIGGER pai_circuit.NoRewrite_WorkingChanges ON pai_circuit.WorkingChanges AFTER UPDATE,DELETE AS BEGIN SET NOCOUNT ON; THROW 54110,''Append-only circuit history.'',1; END;');
 EXEC(N'CREATE TRIGGER pai_circuit.NoRewrite_Socializations ON pai_circuit.Socializations AFTER UPDATE,DELETE AS BEGIN SET NOCOUNT ON; THROW 54110,''Append-only circuit history.'',1; END;');
 EXEC(N'CREATE TRIGGER pai_circuit.NoRewrite_ReopeningAuthorizations ON pai_circuit.ReopeningAuthorizations AFTER UPDATE,DELETE AS BEGIN SET NOCOUNT ON; THROW 54110,''Append-only circuit history.'',1; END;');
 EXEC(N'CREATE TRIGGER pai_circuit.NoRewrite_ReopeningUses ON pai_circuit.ReopeningUses AFTER UPDATE,DELETE AS BEGIN SET NOCOUNT ON; THROW 54110,''Append-only circuit history.'',1; END;');
 EXEC(N'CREATE TRIGGER pai_circuit.NoRewrite_Transitions ON pai_circuit.Transitions AFTER UPDATE,DELETE AS BEGIN SET NOCOUNT ON; THROW 54110,''Append-only circuit history.'',1; END;');
 EXEC(N'CREATE TRIGGER pai_circuit.NoRewrite_Commands ON pai_circuit.Commands AFTER UPDATE,DELETE AS BEGIN SET NOCOUNT ON; THROW 54110,''Append-only circuit history.'',1; END;');
 EXEC(N'CREATE TRIGGER pai_circuit.DeliveryPolicyScope ON pai_circuit.DeliveryVersions AFTER INSERT AS BEGIN SET NOCOUNT ON; IF EXISTS(SELECT 1 FROM inserted i JOIN pai_circuit.Reports h ON h.Id=i.ReportId JOIN pai_circuit.PolicyVersions p ON p.Id=i.PolicyId WHERE p.FichaId<>h.FichaId OR p.PlanYear<>h.PlanYear) THROW 54111,''Policy outside report scope.'',1; END;');
 EXEC(N'CREATE TRIGGER pai_circuit.DeliveryActivityScope ON pai_circuit.DeliveryActivities AFTER INSERT AS BEGIN SET NOCOUNT ON; IF EXISTS(SELECT 1 FROM inserted i JOIN pai_circuit.Reports h ON h.Id=i.ReportId JOIN pai.Activities a ON a.Id=i.ActivityId JOIN pai.Reports r ON r.Id=i.SourceReportId WHERE a.FichaId<>h.FichaId OR r.PeriodKey<>CONCAT(h.PlanYear,''-Q'',h.Quarter)) THROW 54112,''Activity or report outside quarterly scope.'',1; END;');
 CREATE INDEX IX_CircuitInbox ON pai_circuit.Reports(FichaId,PlanYear,Quarter,State);
 CREATE INDEX IX_CircuitTransitions ON pai_circuit.Transitions(ReportId,At,AfterRevision);
 COMMIT;
END TRY
BEGIN CATCH
 IF XACT_STATE()<>0 ROLLBACK; THROW;
END CATCH;
-- No GRANT, no old-table changes, no SchemaMigrations registration.
