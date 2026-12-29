-- PROPOSAL ONLY. No automatic execution. Administrative connection and separate approval required.
SET NOCOUNT ON; SET XACT_ABORT ON;
IF DB_NAME() NOT IN(N'pai_poc_dev',N'pai_poc_migration_test')
 OR CONVERT(nvarchar(128),SERVERPROPERTY('InstanceName'))<>N'PAIPOC'
 OR CONVERT(nvarchar(40),CONNECTIONPROPERTY('net_transport'))<>N'Shared memory'
 OR ISNULL(IS_MEMBER('db_owner'),0)<>1 OR @@TRANCOUNT<>0
 OR ISNULL(CONVERT(nvarchar(128),SESSION_CONTEXT(N'pai.migration.approval')),N'')<>N'FORMULATION_AUTONOMY_0004'
 OR ISNULL(CONVERT(nvarchar(128),SESSION_CONTEXT(N'pai.migration.database')),N'')<>DB_NAME()
 THROW 53100,'Separate approval and exact target required for 0004.',1;
DECLARE @Up varchar(64)=TRY_CONVERT(varchar(64),SESSION_CONTEXT(N'pai.migration.upSha256')),
 @Verify varchar(64)=TRY_CONVERT(varchar(64),SESSION_CONTEXT(N'pai.migration.verifySha256')),
 @Down varchar(64)=TRY_CONVERT(varchar(64),SESSION_CONTEXT(N'pai.migration.downSha256'));
IF @Up IS NULL OR LEN(@Up)<>64 OR @Verify IS NULL OR LEN(@Verify)<>64 OR @Down IS NULL OR LEN(@Down)<>64
 THROW 53101,'Reviewed manifest required.',1;
BEGIN TRY
 BEGIN TRANSACTION;
 IF (SELECT COUNT_BIG(*) FROM pai_meta.SchemaMigrations)<>3
 OR NOT EXISTS(SELECT 1 FROM pai_meta.SchemaMigrations WHERE MigrationId='0003_planning_review')
 OR OBJECT_ID(N'pai.PlanningFichaScopes') IS NOT NULL OR OBJECT_ID(N'pai.PlanningFichaPortfolios') IS NOT NULL
 THROW 53102,'Migration chain or partial artifacts incompatible.',1;
 CREATE TABLE pai.PlanningFichaScopes(
  FichaId varchar(64) COLLATE Latin1_General_100_BIN2 NOT NULL,
  PlanYear smallint NOT NULL,
  CreatedBy varchar(64) COLLATE Latin1_General_100_BIN2 NOT NULL,
  ApprovalReference varchar(64) NOT NULL,
  ValidFrom datetime2(3) NOT NULL,
  ValidUntil datetime2(3) NOT NULL,
  RV rowversion NOT NULL,
  CONSTRAINT PK_PlanningFichaScopes PRIMARY KEY(FichaId),
  CONSTRAINT UQ_PlanningFichaScopes_Year UNIQUE(FichaId,PlanYear),
  CONSTRAINT FK_PlanningFichaScopes_Ficha FOREIGN KEY(FichaId) REFERENCES pai.Fichas(Id),
  CONSTRAINT FK_PlanningFichaScopes_User FOREIGN KEY(CreatedBy) REFERENCES pai.InstitutionalUsers(Id),
  CONSTRAINT CK_PlanningFichaScopes_Year CHECK(PlanYear BETWEEN 2027 AND 2036),
  CONSTRAINT CK_PlanningFichaScopes_Window CHECK(ValidUntil>ValidFrom),
  CONSTRAINT CK_PlanningFichaScopes_Approval CHECK(LEN(ApprovalReference)=64 AND ApprovalReference COLLATE Latin1_General_100_BIN2 NOT LIKE '%[^0-9a-f]%')
 );
 CREATE TABLE pai.PlanningFichaPortfolios(
  FichaId varchar(64) COLLATE Latin1_General_100_BIN2 NOT NULL,
  PlanYear smallint NOT NULL,
  ConfigurationJson nvarchar(max) NOT NULL,
  RV rowversion NOT NULL,
  CONSTRAINT PK_PlanningFichaPortfolios PRIMARY KEY(FichaId,PlanYear),
  CONSTRAINT FK_PlanningFichaPortfolios_Scope FOREIGN KEY(FichaId,PlanYear) REFERENCES pai.PlanningFichaScopes(FichaId,PlanYear),
  CONSTRAINT CK_PlanningFichaPortfolios_Json CHECK(ISJSON(ConfigurationJson,OBJECT)=1),
  CONSTRAINT CK_PlanningFichaPortfolios_Year CHECK(TRY_CONVERT(smallint,JSON_VALUE(ConfigurationJson,'$.year')) IS NOT NULL AND TRY_CONVERT(smallint,JSON_VALUE(ConfigurationJson,'$.year'))=PlanYear)
 );
 -- Metadata registration uses the same catalog algorithm as 0003; populated below.
 DECLARE @Catalog nvarchar(max),@CatalogHash varchar(64);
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

 INSERT pai_meta.SchemaMigrations(MigrationId,UpSha256,VerifySha256,DownSha256,CatalogSha256,AppliedAtUtc)
 VALUES('0004_formulation_autonomy',@Up,@Verify,@Down,@CatalogHash,CONVERT(datetime2(3),SYSUTCDATETIME()));
 COMMIT;
END TRY BEGIN CATCH IF XACT_STATE()<>0 ROLLBACK; THROW; END CATCH;
