-- PROPOSAL ONLY. No grants until separately authorized and effective permissions reviewed.
SET NOCOUNT ON;SET XACT_ABORT ON;
DECLARE @Principal sysname=TRY_CONVERT(sysname,SESSION_CONTEXT(N'pai.autonomy.runtimePrincipal'));
IF DB_NAME()<>N'pai_poc_dev' OR CONVERT(nvarchar(128),SERVERPROPERTY('InstanceName'))<>N'PAIPOC'
 OR ISNULL(IS_MEMBER('db_owner'),0)<>1 OR @@TRANCOUNT<>0 OR @Principal IS NULL
 OR ISNULL(CONVERT(nvarchar(128),SESSION_CONTEXT(N'pai.autonomy.grantApproval')),N'')<>N'FORMULATION_AUTONOMY_R1'
 OR NOT EXISTS(SELECT 1 FROM sys.database_principals WHERE name=@Principal AND type='U' AND sid=SUSER_SID(CONVERT(nvarchar(128),SERVERPROPERTY('MachineName'))+N'\PAIPOC_Test'))
 OR NOT EXISTS(SELECT 1 FROM pai_meta.SchemaMigrations WHERE MigrationId='0004_formulation_autonomy')
 THROW 53130,'Separate permission approval and restricted principal required.',1;
-- Execute ONLY the missing entries established by a prior effective-permission preflight.
-- The exact nine candidate permissions below are an upper bound, not a request for broader rights.
DECLARE @Candidates TABLE(ObjectName sysname,PermissionName sysname,ColumnName sysname NULL);
INSERT @Candidates VALUES('Dependencies','SELECT',NULL),('Fichas','INSERT',NULL),('Activities','INSERT',NULL),('AccessAssignments','INSERT',NULL),('PlanningFichaScopes','SELECT',NULL),('PlanningFichaScopes','INSERT',NULL),('PlanningFichaPortfolios','SELECT',NULL),('PlanningFichaPortfolios','INSERT',NULL),('PlanningFichaPortfolios','UPDATE','ConfigurationJson');
IF EXISTS(SELECT 1 FROM sys.database_permissions p JOIN sys.database_principals u ON u.principal_id=p.grantee_principal_id WHERE p.state='D' AND (u.name=@Principal OR IS_ROLEMEMBER(u.name,@Principal)=1) AND (p.class=0 OR EXISTS(SELECT 1 FROM @Candidates c WHERE OBJECT_ID(N'pai.'+c.ObjectName)=p.major_id)))
 THROW 53131,'An existing denial requires review; do not override it.',1;
DECLARE @Qualified nvarchar(128),@Object sysname,@Permission sysname,@Column sysname,@Sql nvarchar(max),@Has int;
BEGIN TRY
 BEGIN TRANSACTION;
 DECLARE approvals CURSOR LOCAL FAST_FORWARD FOR SELECT ObjectName,PermissionName,ColumnName FROM @Candidates;
 OPEN approvals;FETCH NEXT FROM approvals INTO @Object,@Permission,@Column;
 WHILE @@FETCH_STATUS=0 BEGIN
  SET @Sql=N'EXECUTE AS USER='+QUOTENAME(@Principal,'''')+N'; SELECT @p=HAS_PERMS_BY_NAME(@o,N''OBJECT'',@r'+CASE WHEN @Column IS NULL THEN N'' ELSE N',@c,N''COLUMN''' END+N'); REVERT;';
  SET @Qualified=N'pai.'+@Object;SET @Has=NULL;EXEC sys.sp_executesql @Sql,N'@o nvarchar(128),@r nvarchar(128),@c nvarchar(128),@p int OUTPUT',@o=@Qualified,@r=@Permission,@c=@Column,@p=@Has OUTPUT;
  IF ISNULL(@Has,0)<>1 BEGIN
   SET @Sql=N'GRANT '+@Permission+N' ON OBJECT::pai.'+QUOTENAME(@Object)+CASE WHEN @Column IS NULL THEN N'' ELSE N'('+QUOTENAME(@Column)+N')' END+N' TO '+QUOTENAME(@Principal)+N';';
   EXEC sys.sp_executesql @Sql;
  END;
  FETCH NEXT FROM approvals INTO @Object,@Permission,@Column;
 END;
 CLOSE approvals;DEALLOCATE approvals;COMMIT;
END TRY BEGIN CATCH IF XACT_STATE()<>0 ROLLBACK;THROW;END CATCH;
-- No role membership, DDL, DELETE, global database permissions, Entra or Graph changes.
