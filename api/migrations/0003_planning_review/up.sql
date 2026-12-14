-- PROPOSAL ONLY. Not applied. No permissions granted.
SET NOCOUNT ON; SET XACT_ABORT ON;
IF DB_NAME() COLLATE Latin1_General_100_BIN2 NOT IN(N'pai_poc_dev',N'pai_poc_migration_test')
 OR ISNULL(CONVERT(nvarchar(4000),SESSION_CONTEXT(N'pai.migration.database')),N'') COLLATE Latin1_General_100_BIN2<>DB_NAME() COLLATE Latin1_General_100_BIN2
 OR ISNULL(CONVERT(nvarchar(128),SERVERPROPERTY('InstanceName')),N'') COLLATE Latin1_General_100_BIN2<>N'PAIPOC'
 OR ISNULL(CONVERT(nvarchar(40),CONNECTIONPROPERTY('net_transport')),N'')<>N'Shared memory'
 OR ISNULL(CONVERT(int,SERVERPROPERTY('ProductMajorVersion')),0)<16
 OR ISNULL(CONVERT(int,SERVERPROPERTY('EngineEdition')),0) NOT IN(2,3,4)
 OR ISNULL(IS_MEMBER('db_owner'),0)<>1 OR @@TRANCOUNT<>0
 OR ISNULL(CONVERT(nvarchar(128),SESSION_CONTEXT(N'pai.migration.approval')),N'')<>N'LOCAL_PLANNING_0003'
 THROW 52700,'Autorizacion y destino exactos requeridos.',1;
DECLARE @Up varchar(max)=TRY_CONVERT(varchar(max),SESSION_CONTEXT(N'pai.migration.upSha256')),
 @Verify varchar(max)=TRY_CONVERT(varchar(max),SESSION_CONTEXT(N'pai.migration.verifySha256')),
 @Down varchar(max)=TRY_CONVERT(varchar(max),SESSION_CONTEXT(N'pai.migration.downSha256'));
IF @Up IS NULL OR DATALENGTH(@Up)<>64 OR @Verify IS NULL OR DATALENGTH(@Verify)<>64 OR @Down IS NULL OR DATALENGTH(@Down)<>64 OR @Up COLLATE Latin1_General_100_BIN2 LIKE '%[^0-9a-f]%' OR @Verify COLLATE Latin1_General_100_BIN2 LIKE '%[^0-9a-f]%' OR @Down COLLATE Latin1_General_100_BIN2 LIKE '%[^0-9a-f]%'
 THROW 52701,'Manifiesto revisado requerido.',1;
DECLARE @Catalog nvarchar(max),@CatalogHash varchar(64);
BEGIN TRY
 BEGIN TRANSACTION;
 IF (SELECT COUNT_BIG(*) FROM pai_meta.SchemaMigrations)<>2 OR NOT EXISTS(SELECT 1 FROM pai_meta.SchemaMigrations WHERE MigrationId='0001_initial') OR NOT EXISTS(SELECT 1 FROM pai_meta.SchemaMigrations WHERE MigrationId='0002_report_progress') OR OBJECT_ID('pai.PlanningCatalogs') IS NOT NULL OR OBJECT_ID('pai.PlanningReviews') IS NOT NULL OR OBJECT_ID('pai.PlanningCommands') IS NOT NULL OR OBJECT_ID('pai.PlanningPortfolios') IS NOT NULL OR OBJECT_ID('pai.PlanningReportDetails') IS NOT NULL THROW 52702,'Base o artefactos parciales incompatibles.',1;
SELECT @Catalog=(SELECT
 (SELECT s.name AS [schema],t.name AS [table],c.column_id,c.name,ty.name AS [type],c.max_length,c.precision,c.scale,c.is_nullable,c.is_identity,c.collation_name,c.is_computed
  FROM sys.tables t JOIN sys.schemas s ON s.schema_id=t.schema_id JOIN sys.columns c ON c.object_id=t.object_id JOIN sys.types ty ON ty.user_type_id=c.user_type_id
  WHERE s.name IN (N'pai',N'pai_meta') ORDER BY s.name,t.name,c.column_id FOR JSON PATH) AS [columns],
 (SELECT s.name AS [schema],t.name AS [table],cc.name,cc.definition,cc.is_disabled,cc.is_not_trusted
  FROM sys.check_constraints cc JOIN sys.tables t ON t.object_id=cc.parent_object_id JOIN sys.schemas s ON s.schema_id=t.schema_id
  WHERE s.name IN (N'pai',N'pai_meta') ORDER BY s.name,t.name,cc.name FOR JSON PATH) AS [checks],
 (SELECT s.name AS [schema],t.name AS [table],i.name,i.type,i.is_unique,i.is_primary_key,i.is_unique_constraint,i.is_disabled,i.has_filter,i.filter_definition,ic.key_ordinal,ic.index_column_id,ic.is_descending_key,ic.is_included_column,c.name AS [column]
  FROM sys.tables t JOIN sys.schemas s ON s.schema_id=t.schema_id JOIN sys.indexes i ON i.object_id=t.object_id JOIN sys.index_columns ic ON ic.object_id=i.object_id AND ic.index_id=i.index_id JOIN sys.columns c ON c.object_id=ic.object_id AND c.column_id=ic.column_id
  WHERE s.name IN (N'pai',N'pai_meta') ORDER BY s.name,t.name,i.name,ic.index_column_id FOR JSON PATH) AS [indexes],
 (SELECT s.name AS [schema],t.name AS [table],f.name,pc.name AS [column],rs.name AS [referenceSchema],rt.name AS [referenceTable],rc.name AS [referenceColumn],f.delete_referential_action,f.update_referential_action,f.is_disabled,f.is_not_trusted
  FROM sys.foreign_keys f JOIN sys.tables t ON t.object_id=f.parent_object_id JOIN sys.schemas s ON s.schema_id=t.schema_id JOIN sys.foreign_key_columns fc ON fc.constraint_object_id=f.object_id JOIN sys.columns pc ON pc.object_id=t.object_id AND pc.column_id=fc.parent_column_id JOIN sys.tables rt ON rt.object_id=f.referenced_object_id JOIN sys.schemas rs ON rs.schema_id=rt.schema_id JOIN sys.columns rc ON rc.object_id=rt.object_id AND rc.column_id=fc.referenced_column_id
  WHERE s.name IN (N'pai',N'pai_meta') ORDER BY s.name,t.name,f.name,fc.constraint_column_id FOR JSON PATH) AS [foreignKeys],
 (SELECT p.class,p.major_id,p.minor_id,p.permission_name,p.state FROM sys.database_permissions p JOIN sys.database_principals r ON r.principal_id=p.grantee_principal_id
  WHERE r.name=N'pai_api_runtime' ORDER BY p.class,p.major_id,p.minor_id,p.permission_name FOR JSON PATH) AS [permissions],
 (SELECT r.name,r.type,r.is_fixed_role,USER_NAME(r.owning_principal_id) AS [owner] FROM sys.database_principals r WHERE r.name=N'pai_api_runtime' FOR JSON PATH) AS [role],
 (SELECT s.name,USER_NAME(s.principal_id) AS [owner] FROM sys.schemas s WHERE s.name IN (N'pai',N'pai_meta') ORDER BY s.name FOR JSON PATH) AS [owners],
 (SELECT s.name AS [schema],t.name AS [table],tr.name,tr.is_disabled,OBJECT_DEFINITION(tr.object_id) AS [definition] FROM sys.triggers tr JOIN sys.tables t ON t.object_id=tr.parent_id JOIN sys.schemas s ON s.schema_id=t.schema_id WHERE s.name IN (N'pai',N'pai_meta') ORDER BY s.name,t.name,tr.name FOR JSON PATH) AS [triggers]
 FOR JSON PATH, WITHOUT_ARRAY_WRAPPER);
SET @CatalogHash=LOWER(CONVERT(varchar(64),HASHBYTES('SHA2_256',@Catalog),2));
IF NOT EXISTS(SELECT 1 FROM pai_meta.SchemaMigrations WHERE MigrationId='0002_report_progress' AND CatalogSha256=@CatalogHash) THROW 52703,'Catalogo base incompatible.',1;
CREATE TABLE pai.PlanningCatalogs(
 FichaId varchar(64) COLLATE Latin1_General_100_BIN2 NOT NULL,
 PlanYear smallint NOT NULL,
 DocumentJson nvarchar(max) COLLATE Latin1_General_100_BIN2 NOT NULL,
 RV rowversion NOT NULL,
 CONSTRAINT PK_PlanningCatalogs PRIMARY KEY(FichaId,PlanYear),
 CONSTRAINT FK_PlanningCatalogs_Ficha FOREIGN KEY(FichaId) REFERENCES pai.Fichas(Id),
 CONSTRAINT CK_PlanningCatalogs_Year CHECK(PlanYear BETWEEN 2027 AND 2036),
 CONSTRAINT CK_PlanningCatalogs_Json CHECK(ISJSON(DocumentJson,OBJECT)=1 AND JSON_VALUE(DocumentJson,'$.fichaId') IS NOT NULL AND JSON_VALUE(DocumentJson,'$.fichaId')=FichaId AND TRY_CONVERT(smallint,JSON_VALUE(DocumentJson,'$.year')) IS NOT NULL AND TRY_CONVERT(smallint,JSON_VALUE(DocumentJson,'$.year'))=PlanYear)
);
CREATE TABLE pai.PlanningReviews(
 ReportId varchar(64) COLLATE Latin1_General_100_BIN2 NOT NULL,
 DocumentJson nvarchar(max) COLLATE Latin1_General_100_BIN2 NOT NULL,
 RV rowversion NOT NULL,
 CONSTRAINT PK_PlanningReviews PRIMARY KEY(ReportId),
 CONSTRAINT FK_PlanningReviews_Report FOREIGN KEY(ReportId) REFERENCES pai.ReportSubmissions(ReportId),
 CONSTRAINT CK_PlanningReviews_Json CHECK(ISJSON(DocumentJson,OBJECT)=1 AND JSON_VALUE(DocumentJson,'$.reportId') IS NOT NULL AND JSON_VALUE(DocumentJson,'$.reportId')=ReportId AND JSON_VALUE(DocumentJson,'$.origin') IS NOT NULL AND JSON_VALUE(DocumentJson,'$.origin')='verified-submission'
  AND (JSON_PATH_EXISTS(DocumentJson,'$.quarterHistory')=0 OR (
    ISNULL(ISJSON(JSON_QUERY(DocumentJson,'$.quarterHistory'),OBJECT),0)=1
    AND ISNULL(ISJSON(JSON_QUERY(DocumentJson,'$.quarterHistory.snapshots'),ARRAY),0)=1
    AND ISNULL(ISJSON(JSON_QUERY(DocumentJson,'$.quarterHistory.adjustments'),ARRAY),0)=1
    AND ISNULL(ISJSON(JSON_QUERY(DocumentJson,'$.quarterHistory.reopenings'),ARRAY),0)=1)))
);
CREATE TABLE pai.PlanningCommands(
 ScopeSha256 char(64) COLLATE Latin1_General_100_BIN2 NOT NULL,
 ScopeJson nvarchar(512) COLLATE Latin1_General_100_BIN2 NOT NULL,
 RequestFingerprint char(64) COLLATE Latin1_General_100_BIN2 NOT NULL,
 ResultJson nvarchar(max) COLLATE Latin1_General_100_BIN2 NOT NULL,
 RV rowversion NOT NULL,
 CONSTRAINT PK_PlanningCommands PRIMARY KEY(ScopeSha256),
 CONSTRAINT CK_PlanningCommands_Json CHECK(ISJSON(ScopeJson,ARRAY)=1 AND ISJSON(ResultJson,OBJECT)=1),
 CONSTRAINT CK_PlanningCommands_Hashes CHECK(ScopeSha256 NOT LIKE '%[^0-9a-f]%' AND RequestFingerprint NOT LIKE '%[^0-9a-f]%')
);
CREATE TABLE pai.PlanningPortfolios(
 PlanYear smallint NOT NULL,
 ConfigurationJson nvarchar(max) COLLATE Latin1_General_100_BIN2 NOT NULL,
 RV rowversion NOT NULL,
 CONSTRAINT PK_PlanningPortfolios PRIMARY KEY(PlanYear),
 CONSTRAINT CK_PlanningPortfolios_Year CHECK(PlanYear BETWEEN 2027 AND 2036),
 CONSTRAINT CK_PlanningPortfolios_Json CHECK(ISJSON(ConfigurationJson,OBJECT)=1 AND TRY_CONVERT(smallint,JSON_VALUE(ConfigurationJson,'$.year')) IS NOT NULL AND TRY_CONVERT(smallint,JSON_VALUE(ConfigurationJson,'$.year'))=PlanYear)
);
CREATE TABLE pai.PlanningReportDetails(
 ReportId varchar(64) COLLATE Latin1_General_100_BIN2 NOT NULL,
 ReportVersion binary(8) NOT NULL,
 Difficulties nvarchar(4000) COLLATE Latin1_General_100_BIN2 NOT NULL,
 HistoryJson nvarchar(max) COLLATE Latin1_General_100_BIN2 NOT NULL,
 RV rowversion NOT NULL,
 CONSTRAINT PK_PlanningReportDetails PRIMARY KEY(ReportId),
 CONSTRAINT FK_PlanningReportDetails_Report FOREIGN KEY(ReportId) REFERENCES pai.Reports(Id),
 CONSTRAINT CK_PlanningReportDetails_Json CHECK(ISJSON(HistoryJson,ARRAY)=1)
);
SELECT @Catalog=(SELECT
 (SELECT s.name AS [schema],t.name AS [table],c.column_id,c.name,ty.name AS [type],c.max_length,c.precision,c.scale,c.is_nullable,c.is_identity,c.collation_name,c.is_computed
  FROM sys.tables t JOIN sys.schemas s ON s.schema_id=t.schema_id JOIN sys.columns c ON c.object_id=t.object_id JOIN sys.types ty ON ty.user_type_id=c.user_type_id
  WHERE s.name IN (N'pai',N'pai_meta') ORDER BY s.name,t.name,c.column_id FOR JSON PATH) AS [columns],
 (SELECT s.name AS [schema],t.name AS [table],cc.name,cc.definition,cc.is_disabled,cc.is_not_trusted
  FROM sys.check_constraints cc JOIN sys.tables t ON t.object_id=cc.parent_object_id JOIN sys.schemas s ON s.schema_id=t.schema_id
  WHERE s.name IN (N'pai',N'pai_meta') ORDER BY s.name,t.name,cc.name FOR JSON PATH) AS [checks],
 (SELECT s.name AS [schema],t.name AS [table],i.name,i.type,i.is_unique,i.is_primary_key,i.is_unique_constraint,i.is_disabled,i.has_filter,i.filter_definition,ic.key_ordinal,ic.index_column_id,ic.is_descending_key,ic.is_included_column,c.name AS [column]
  FROM sys.tables t JOIN sys.schemas s ON s.schema_id=t.schema_id JOIN sys.indexes i ON i.object_id=t.object_id JOIN sys.index_columns ic ON ic.object_id=i.object_id AND ic.index_id=i.index_id JOIN sys.columns c ON c.object_id=ic.object_id AND c.column_id=ic.column_id
  WHERE s.name IN (N'pai',N'pai_meta') ORDER BY s.name,t.name,i.name,ic.index_column_id FOR JSON PATH) AS [indexes],
 (SELECT s.name AS [schema],t.name AS [table],f.name,pc.name AS [column],rs.name AS [referenceSchema],rt.name AS [referenceTable],rc.name AS [referenceColumn],f.delete_referential_action,f.update_referential_action,f.is_disabled,f.is_not_trusted
  FROM sys.foreign_keys f JOIN sys.tables t ON t.object_id=f.parent_object_id JOIN sys.schemas s ON s.schema_id=t.schema_id JOIN sys.foreign_key_columns fc ON fc.constraint_object_id=f.object_id JOIN sys.columns pc ON pc.object_id=t.object_id AND pc.column_id=fc.parent_column_id JOIN sys.tables rt ON rt.object_id=f.referenced_object_id JOIN sys.schemas rs ON rs.schema_id=rt.schema_id JOIN sys.columns rc ON rc.object_id=rt.object_id AND rc.column_id=fc.referenced_column_id
  WHERE s.name IN (N'pai',N'pai_meta') ORDER BY s.name,t.name,f.name,fc.constraint_column_id FOR JSON PATH) AS [foreignKeys],
 (SELECT p.class,p.major_id,p.minor_id,p.permission_name,p.state FROM sys.database_permissions p JOIN sys.database_principals r ON r.principal_id=p.grantee_principal_id
  WHERE r.name=N'pai_api_runtime' ORDER BY p.class,p.major_id,p.minor_id,p.permission_name FOR JSON PATH) AS [permissions],
 (SELECT r.name,r.type,r.is_fixed_role,USER_NAME(r.owning_principal_id) AS [owner] FROM sys.database_principals r WHERE r.name=N'pai_api_runtime' FOR JSON PATH) AS [role],
 (SELECT s.name,USER_NAME(s.principal_id) AS [owner] FROM sys.schemas s WHERE s.name IN (N'pai',N'pai_meta') ORDER BY s.name FOR JSON PATH) AS [owners],
 (SELECT s.name AS [schema],t.name AS [table],tr.name,tr.is_disabled,OBJECT_DEFINITION(tr.object_id) AS [definition] FROM sys.triggers tr JOIN sys.tables t ON t.object_id=tr.parent_id JOIN sys.schemas s ON s.schema_id=t.schema_id WHERE s.name IN (N'pai',N'pai_meta') ORDER BY s.name,t.name,tr.name FOR JSON PATH) AS [triggers]
 FOR JSON PATH, WITHOUT_ARRAY_WRAPPER);
SET @CatalogHash=LOWER(CONVERT(varchar(64),HASHBYTES('SHA2_256',@Catalog),2));
INSERT pai_meta.SchemaMigrations(MigrationId,UpSha256,VerifySha256,DownSha256,CatalogSha256,AppliedAtUtc) VALUES('0003_planning_review',@Up,@Verify,@Down,@CatalogHash,CONVERT(datetime2(3),SYSUTCDATETIME()));
 COMMIT;
END TRY BEGIN CATCH IF XACT_STATE()<>0 ROLLBACK; THROW; END CATCH;
