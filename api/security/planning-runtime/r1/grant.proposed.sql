-- PROPOSAL: exactly seventeen missing direct permissions. Separate explicit authorization required.
SET NOCOUNT ON; SET XACT_ABORT ON;
DECLARE @Login nvarchar(256)=TRY_CONVERT(nvarchar(256),SESSION_CONTEXT(N'pai.planning.runtimeLogin')),
 @Approval nvarchar(128)=TRY_CONVERT(nvarchar(128),SESSION_CONTEXT(N'pai.planning.permissionApproval')),
 @Catalog varchar(64)=TRY_CONVERT(varchar(64),SESSION_CONTEXT(N'pai.planning.catalogSha256'));
IF DB_NAME() COLLATE Latin1_General_100_BIN2<>N'pai_poc_dev'
 OR ISNULL(CONVERT(nvarchar(128),SERVERPROPERTY('InstanceName')),N'')<>N'PAIPOC'
 OR ISNULL(CONVERT(nvarchar(40),CONNECTIONPROPERTY('net_transport')),N'')<>N'Shared memory'
 OR ISNULL(IS_SRVROLEMEMBER('sysadmin'),0)<>1 OR ORIGINAL_LOGIN() LIKE N'%\PAIPOC[_]Test'
 OR ISNULL(@Approval,N'')<>N'PLANNING17_EXPLICITLY_APPROVED' OR @@TRANCOUNT<>0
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
BEGIN TRY
 BEGIN TRANSACTION;
 DECLARE @Before nvarchar(max)=(SELECT 'PLANNING_RUNTIME_R1' AS revision,@Catalog AS catalog,
  JSON_QUERY((SELECT class,major_id,minor_id,grantee_principal_id,grantor_principal_id,permission_name,state FROM sys.database_permissions ORDER BY class,major_id,minor_id,grantee_principal_id,grantor_principal_id,permission_name FOR JSON PATH)) AS databasePermissions,
  JSON_QUERY((SELECT role_principal_id,member_principal_id FROM sys.database_role_members ORDER BY role_principal_id,member_principal_id FOR JSON PATH)) AS databaseMemberships,
  JSON_QUERY((SELECT role_principal_id,member_principal_id FROM sys.server_role_members ORDER BY role_principal_id,member_principal_id FOR JSON PATH)) AS serverMemberships,
  JSON_QUERY((SELECT class,major_id,grantee_principal_id,grantor_principal_id,permission_name,state FROM sys.server_permissions ORDER BY class,major_id,grantee_principal_id,grantor_principal_id,permission_name FOR JSON PATH)) AS serverPermissions
  FOR JSON PATH,WITHOUT_ARRAY_WRAPPER);
 -- No automatic second grant against a changed or partially granted inventory.
 IF EXISTS(SELECT 1 FROM sys.database_permissions p JOIN @Approved a ON p.class=1 AND p.major_id=a.majorId AND p.minor_id=a.minorId AND p.permission_name COLLATE Latin1_General_100_BIN2=a.permissionName COLLATE Latin1_General_100_BIN2 WHERE p.grantee_principal_id=@Runtime)
  THROW 52803,'Permission inventory changed; review instead of repeating.',1;
 DECLARE @AlreadyEffective bit=0;
 EXECUTE AS USER=@Target;
 IF EXISTS(SELECT 1 FROM @Approved WHERE CASE WHEN columnName IS NULL THEN HAS_PERMS_BY_NAME(objectName,'OBJECT',permissionName) ELSE HAS_PERMS_BY_NAME(objectName,'OBJECT',permissionName,columnName,'COLUMN') END=1) SET @AlreadyEffective=1;
 REVERT;
 IF @AlreadyEffective=1 THROW 52803,'Effective permission inventory changed; review instead of repeating.',1;
 DECLARE @Object sysname,@Column sysname,@Permission varchar(10),@Command nvarchar(max);
 DECLARE permissionsToGrant CURSOR LOCAL FAST_FORWARD FOR SELECT objectName,columnName,permissionName FROM @Approved;
 OPEN permissionsToGrant;FETCH NEXT FROM permissionsToGrant INTO @Object,@Column,@Permission;
 WHILE @@FETCH_STATUS=0 BEGIN
  SET @Command=N'GRANT '+@Permission+CASE WHEN @Column IS NULL THEN N'' ELSE N' ('+QUOTENAME(@Column)+N')' END+N' ON OBJECT::'+QUOTENAME(PARSENAME(@Object,2))+N'.'+QUOTENAME(PARSENAME(@Object,1))+N' TO '+QUOTENAME(@Target)+N';';
  EXEC sys.sp_executesql @Command;
  FETCH NEXT FROM permissionsToGrant INTO @Object,@Column,@Permission;
 END;
 CLOSE permissionsToGrant;DEALLOCATE permissionsToGrant;
 IF EXISTS(SELECT 1 FROM @Approved a WHERE NOT EXISTS(SELECT 1 FROM sys.database_permissions p WHERE p.grantee_principal_id=@Runtime AND p.class=1 AND p.major_id=a.majorId AND p.minor_id=a.minorId AND p.permission_name COLLATE Latin1_General_100_BIN2=a.permissionName COLLATE Latin1_General_100_BIN2 AND p.state='G'))
  THROW 52804,'Exact direct grants not verified.',1;
 DECLARE @Effective bit=1;
 EXECUTE AS USER=@Target;
 IF EXISTS(SELECT 1 FROM @Approved WHERE ISNULL(CASE WHEN columnName IS NULL THEN HAS_PERMS_BY_NAME(objectName,'OBJECT',permissionName) ELSE HAS_PERMS_BY_NAME(objectName,'OBJECT',permissionName,columnName,'COLUMN') END,0)<>1) SET @Effective=0;
 REVERT;
 IF @Effective<>1 THROW 52804,'Restricted effective permissions not verified.',1;
 DECLARE @Unchanged nvarchar(max)=(SELECT 'PLANNING_RUNTIME_R1' AS revision,@Catalog AS catalog,
  JSON_QUERY((SELECT class,major_id,minor_id,grantee_principal_id,grantor_principal_id,permission_name,state FROM sys.database_permissions p WHERE NOT(p.grantee_principal_id=@Runtime AND p.class=1 AND p.state='G' AND EXISTS(SELECT 1 FROM @Approved a WHERE a.majorId=p.major_id AND a.minorId=p.minor_id AND a.permissionName COLLATE Latin1_General_100_BIN2=p.permission_name COLLATE Latin1_General_100_BIN2)) ORDER BY class,major_id,minor_id,grantee_principal_id,grantor_principal_id,permission_name FOR JSON PATH)) AS databasePermissions,
  JSON_QUERY((SELECT role_principal_id,member_principal_id FROM sys.database_role_members ORDER BY role_principal_id,member_principal_id FOR JSON PATH)) AS databaseMemberships,
  JSON_QUERY((SELECT role_principal_id,member_principal_id FROM sys.server_role_members ORDER BY role_principal_id,member_principal_id FOR JSON PATH)) AS serverMemberships,
  JSON_QUERY((SELECT class,major_id,grantee_principal_id,grantor_principal_id,permission_name,state FROM sys.server_permissions ORDER BY class,major_id,grantee_principal_id,grantor_principal_id,permission_name FOR JSON PATH)) AS serverPermissions
  FOR JSON PATH,WITHOUT_ARRAY_WRAPPER);
 IF @Unchanged COLLATE Latin1_General_100_BIN2<>@Before COLLATE Latin1_General_100_BIN2 THROW 52805,'Security changed outside the seventeen approved grants.',1;
 DECLARE @After nvarchar(max)=(SELECT 'PLANNING_RUNTIME_R1' AS revision,@Catalog AS catalog,
  JSON_QUERY((SELECT class,major_id,minor_id,grantee_principal_id,grantor_principal_id,permission_name,state FROM sys.database_permissions ORDER BY class,major_id,minor_id,grantee_principal_id,grantor_principal_id,permission_name FOR JSON PATH)) AS databasePermissions,
  JSON_QUERY((SELECT role_principal_id,member_principal_id FROM sys.database_role_members ORDER BY role_principal_id,member_principal_id FOR JSON PATH)) AS databaseMemberships,
  JSON_QUERY((SELECT role_principal_id,member_principal_id FROM sys.server_role_members ORDER BY role_principal_id,member_principal_id FOR JSON PATH)) AS serverMemberships,
  JSON_QUERY((SELECT class,major_id,grantee_principal_id,grantor_principal_id,permission_name,state FROM sys.server_permissions ORDER BY class,major_id,grantee_principal_id,grantor_principal_id,permission_name FOR JSON PATH)) AS serverPermissions
  FOR JSON PATH,WITHOUT_ARRAY_WRAPPER);
 COMMIT;
 SELECT 'PLANNING_RUNTIME_R1' AS AuthorizationRevision,17 AS DirectGrants,
  LOWER(CONVERT(varchar(64),HASHBYTES('SHA2_256',@Before),2)) AS BeforeAuthorizationSha256,
  LOWER(CONVERT(varchar(64),HASHBYTES('SHA2_256',@After),2)) AS AuthorizationSha256,
  LOWER(CONVERT(varchar(64),HASHBYTES('SHA2_256',@Unchanged),2)) AS UnrelatedSecuritySha256;
END TRY BEGIN CATCH IF XACT_STATE()<>0 ROLLBACK; THROW; END CATCH;
