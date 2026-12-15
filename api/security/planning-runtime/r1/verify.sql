-- Read-only independent verification of the seventeen explicitly authorized planning permissions.
SET NOCOUNT ON; SET XACT_ABORT ON;
DECLARE @Login nvarchar(256)=TRY_CONVERT(nvarchar(256),SESSION_CONTEXT(N'pai.planning.runtimeLogin')),
 @Approval nvarchar(128)=TRY_CONVERT(nvarchar(128),SESSION_CONTEXT(N'pai.planning.permissionApproval')),
 @Catalog varchar(64)=TRY_CONVERT(varchar(64),SESSION_CONTEXT(N'pai.planning.catalogSha256'));
IF DB_NAME() COLLATE Latin1_General_100_BIN2<>N'pai_poc_dev'
 OR ISNULL(CONVERT(nvarchar(128),SERVERPROPERTY('InstanceName')),N'')<>N'PAIPOC'
 OR ISNULL(CONVERT(nvarchar(40),CONNECTIONPROPERTY('net_transport')),N'')<>N'Shared memory'
 OR ISNULL(IS_SRVROLEMEMBER('sysadmin'),0)<>1 OR ORIGINAL_LOGIN() LIKE N'%\PAIPOC[_]Test'
 OR @@TRANCOUNT<>0
 OR @Catalog IS NULL OR NOT EXISTS(SELECT 1 FROM pai_meta.SchemaMigrations WHERE MigrationId='0003_planning_review' AND CatalogSha256=@Catalog)
 THROW 52800,'Planning permission admission not satisfied.',1;
DECLARE @Runtime int,@Target sysname;
SELECT @Runtime=principal_id,@Target=name FROM sys.database_principals WHERE sid=SUSER_SID(@Login) AND type='U';
IF @Login IS NULL OR @Login COLLATE Latin1_General_100_BIN2<>(CONVERT(nvarchar(128),SERVERPROPERTY('MachineName'))+N'\PAIPOC_Test') COLLATE Latin1_General_100_BIN2
 OR @Runtime IS NULL OR ISNULL(IS_ROLEMEMBER(N'db_owner',@Target),1)<>0 OR ISNULL(IS_SRVROLEMEMBER(N'sysadmin',@Login),1)<>0
 THROW 52801,'Restricted Windows principal not verified.',1;
DECLARE @Approved TABLE(objectName sysname NOT NULL,columnName sysname NULL,permissionName varchar(10) NOT NULL,majorId int NULL,minorId int NULL);
INSERT @Approved(objectName,columnName,permissionName) VALUES
('pai.PlanningCatalogs',NULL,'SELECT'),('pai.PlanningCatalogs',NULL,'INSERT'),('pai.PlanningCatalogs','DocumentJson','UPDATE'),
('pai.PlanningReviews',NULL,'SELECT'),('pai.PlanningReviews',NULL,'INSERT'),('pai.PlanningReviews','DocumentJson','UPDATE'),
('pai.PlanningCommands',NULL,'SELECT'),('pai.PlanningCommands',NULL,'INSERT'),('pai.ActivityGoals',NULL,'INSERT'),
('pai.PlanningPortfolios',NULL,'SELECT'),('pai.PlanningPortfolios',NULL,'INSERT'),('pai.PlanningPortfolios','ConfigurationJson','UPDATE'),
('pai.PlanningReportDetails',NULL,'SELECT'),('pai.PlanningReportDetails',NULL,'INSERT'),
('pai.PlanningReportDetails','ReportVersion','UPDATE'),('pai.PlanningReportDetails','Difficulties','UPDATE'),('pai.PlanningReportDetails','HistoryJson','UPDATE');
UPDATE @Approved SET majorId=OBJECT_ID(objectName,'U'),minorId=CASE WHEN columnName IS NULL THEN 0 ELSE COLUMNPROPERTY(OBJECT_ID(objectName,'U'),columnName,'ColumnId') END;
IF (SELECT COUNT(*) FROM @Approved)<>17 OR EXISTS(SELECT 1 FROM @Approved WHERE majorId IS NULL OR minorId IS NULL)
 THROW 52802,'Permission objects incompatible with0003.',1;

DECLARE @MissingDirect int=(SELECT COUNT(*) FROM @Approved a WHERE NOT EXISTS(SELECT 1 FROM sys.database_permissions p WHERE p.grantee_principal_id=@Runtime AND p.class=1 AND p.major_id=a.majorId AND p.minor_id=a.minorId AND p.permission_name COLLATE Latin1_General_100_BIN2=a.permissionName COLLATE Latin1_General_100_BIN2 AND p.state='G'));
DECLARE @MissingEffective int=0;
EXECUTE AS USER=@Target;
BEGIN TRY
 SELECT @MissingEffective=COUNT(*) FROM @Approved WHERE ISNULL(CASE WHEN columnName IS NULL THEN HAS_PERMS_BY_NAME(objectName,'OBJECT',permissionName) ELSE HAS_PERMS_BY_NAME(objectName,'OBJECT',permissionName,columnName,'COLUMN') END,0)<>1;
 REVERT;
END TRY BEGIN CATCH REVERT; THROW; END CATCH;
IF @MissingDirect<>0 OR @MissingEffective<>0 THROW 52804,'Direct/effective planning grants incomplete.',1;
 DECLARE @After nvarchar(max)=(SELECT 'PLANNING_RUNTIME_R1' AS revision,@Catalog AS catalog,
  JSON_QUERY((SELECT class,major_id,minor_id,grantee_principal_id,grantor_principal_id,permission_name,state FROM sys.database_permissions ORDER BY class,major_id,minor_id,grantee_principal_id,grantor_principal_id,permission_name FOR JSON PATH)) AS databasePermissions,
  JSON_QUERY((SELECT role_principal_id,member_principal_id FROM sys.database_role_members ORDER BY role_principal_id,member_principal_id FOR JSON PATH)) AS databaseMemberships,
  JSON_QUERY((SELECT role_principal_id,member_principal_id FROM sys.server_role_members ORDER BY role_principal_id,member_principal_id FOR JSON PATH)) AS serverMemberships,
  JSON_QUERY((SELECT class,major_id,grantee_principal_id,grantor_principal_id,permission_name,state FROM sys.server_permissions ORDER BY class,major_id,grantee_principal_id,grantor_principal_id,permission_name FOR JSON PATH)) AS serverPermissions
  FOR JSON PATH,WITHOUT_ARRAY_WRAPPER);

DECLARE @Expected varchar(64)=TRY_CONVERT(varchar(64),SESSION_CONTEXT(N'pai.planning.expectedAuthorizationSha256'));
DECLARE @Actual varchar(64)=LOWER(CONVERT(varchar(64),HASHBYTES('SHA2_256',@After),2));
IF @Expected IS NULL OR DATALENGTH(@Expected)<>64 OR @Expected<>@Actual THROW 52806,'Independent authorization fingerprint mismatch.',1;
SELECT 'PLANNING_RUNTIME_R1' AS AuthorizationRevision,@Actual AS AuthorizationSha256,17 AS DirectGrants,0 AS MissingEffective;
