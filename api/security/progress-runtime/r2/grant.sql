-- B11 direct permissions only. No role memberships, schema changes or functional data.
SET NOCOUNT ON;
SET XACT_ABORT ON;
IF DB_NAME()<>N'pai_poc_dev' OR CONVERT(nvarchar(128),SERVERPROPERTY('InstanceName'))<>N'PAIPOC'
 OR CONVERT(nvarchar(40),CONNECTIONPROPERTY('net_transport'))<>N'Shared memory'
 OR @@TRANCOUNT<>0 OR ISNULL(IS_MEMBER(N'db_owner'),0)<>1
 OR ISNULL(CONVERT(nvarchar(128),SESSION_CONTEXT(N'pai.authorization.approval')),N'')<>N'B11_DIRECT_EIGHT'
 THROW 52600, 'Preflight y autorizacion directa requeridos.',1;
DECLARE @Runtime int=TRY_CONVERT(int,SESSION_CONTEXT(N'pai.authorization.runtimePrincipalId'));
DECLARE @Target sysname=USER_NAME(@Runtime);
DECLARE @Login nvarchar(256)=TRY_CONVERT(nvarchar(256),SESSION_CONTEXT(N'pai.authorization.runtimeLogin'));
IF @Runtime IS NULL OR @Target IS NULL OR @Login IS NULL OR NOT EXISTS(SELECT 1 FROM sys.database_principals WHERE principal_id=@Runtime AND sid=SUSER_SID(@Login) AND type='U')
 THROW 52601, 'Principal restringido no confirmado.',1;
DECLARE @GrantedNow int=0; DECLARE @GrantCommand nvarchar(max);
BEGIN TRY
 BEGIN TRANSACTION;
 EXEC sys.sp_executesql @Verifier;
 IF NOT EXISTS(SELECT 1 FROM sys.database_permissions WHERE grantee_principal_id=@Runtime AND class=1 AND major_id=OBJECT_ID(N'pai.ActivityGoals') AND minor_id=0 AND permission_name=N'SELECT' AND state='G')
 BEGIN
  SET @GrantCommand=N'GRANT SELECT ON OBJECT::pai.ActivityGoals TO '+QUOTENAME(@Target); EXEC sys.sp_executesql @GrantCommand;
  SET @GrantedNow+=1;
 END;
 IF NOT EXISTS(SELECT 1 FROM sys.database_permissions WHERE grantee_principal_id=@Runtime AND class=1 AND major_id=OBJECT_ID(N'pai.ReportEvidence') AND minor_id=0 AND permission_name=N'SELECT' AND state='G')
 BEGIN
  SET @GrantCommand=N'GRANT SELECT ON OBJECT::pai.ReportEvidence TO '+QUOTENAME(@Target); EXEC sys.sp_executesql @GrantCommand;
  SET @GrantedNow+=1;
 END;
 IF NOT EXISTS(SELECT 1 FROM sys.database_permissions WHERE grantee_principal_id=@Runtime AND class=1 AND major_id=OBJECT_ID(N'pai.ReportSubmissions') AND minor_id=0 AND permission_name=N'SELECT' AND state='G')
 BEGIN
  SET @GrantCommand=N'GRANT SELECT ON OBJECT::pai.ReportSubmissions TO '+QUOTENAME(@Target); EXEC sys.sp_executesql @GrantCommand;
  SET @GrantedNow+=1;
 END;
 IF NOT EXISTS(SELECT 1 FROM sys.database_permissions WHERE grantee_principal_id=@Runtime AND class=1 AND major_id=OBJECT_ID(N'pai.EvidenceVerifications') AND minor_id=0 AND permission_name=N'SELECT' AND state='G')
 BEGIN
  SET @GrantCommand=N'GRANT SELECT ON OBJECT::pai.EvidenceVerifications TO '+QUOTENAME(@Target); EXEC sys.sp_executesql @GrantCommand;
  SET @GrantedNow+=1;
 END;
 IF NOT EXISTS(SELECT 1 FROM sys.database_permissions WHERE grantee_principal_id=@Runtime AND class=1 AND major_id=OBJECT_ID(N'pai.ReportEvidence') AND minor_id=0 AND permission_name=N'INSERT' AND state='G')
 BEGIN
  SET @GrantCommand=N'GRANT INSERT ON OBJECT::pai.ReportEvidence TO '+QUOTENAME(@Target); EXEC sys.sp_executesql @GrantCommand;
  SET @GrantedNow+=1;
 END;
 IF NOT EXISTS(SELECT 1 FROM sys.database_permissions WHERE grantee_principal_id=@Runtime AND class=1 AND major_id=OBJECT_ID(N'pai.ReportSubmissions') AND minor_id=0 AND permission_name=N'INSERT' AND state='G')
 BEGIN
  SET @GrantCommand=N'GRANT INSERT ON OBJECT::pai.ReportSubmissions TO '+QUOTENAME(@Target); EXEC sys.sp_executesql @GrantCommand;
  SET @GrantedNow+=1;
 END;
 IF NOT EXISTS(SELECT 1 FROM sys.database_permissions WHERE grantee_principal_id=@Runtime AND class=1 AND major_id=OBJECT_ID(N'pai.EvidenceVerifications') AND minor_id=0 AND permission_name=N'INSERT' AND state='G')
 BEGIN
  SET @GrantCommand=N'GRANT INSERT ON OBJECT::pai.EvidenceVerifications TO '+QUOTENAME(@Target); EXEC sys.sp_executesql @GrantCommand;
  SET @GrantedNow+=1;
 END;
 IF NOT EXISTS(SELECT 1 FROM sys.database_permissions WHERE grantee_principal_id=@Runtime AND class=1 AND major_id=OBJECT_ID(N'pai.IdempotencyRecords') AND minor_id=COLUMNPROPERTY(OBJECT_ID(N'pai.IdempotencyRecords'),N'OutcomeProgressJson','ColumnId') AND permission_name=N'UPDATE' AND state='G')
 BEGIN
  SET @GrantCommand=N'GRANT UPDATE (OutcomeProgressJson) ON OBJECT::pai.IdempotencyRecords TO '+QUOTENAME(@Target); EXEC sys.sp_executesql @GrantCommand;
  SET @GrantedNow+=1;
 END;
 EXEC sys.sp_set_session_context @key=N'pai.authorization.phase',@value=N'authorized';
 EXEC sys.sp_executesql @Verifier;
 DECLARE @Effective nvarchar(max)=N'EXECUTE AS LOGIN='+QUOTENAME(@Login,'''')+N';
 BEGIN TRY
 IF ISNULL(IS_SRVROLEMEMBER(''sysadmin''),1)<>0 OR ISNULL(IS_MEMBER(''db_owner''),1)<>0
  OR ISNULL(IS_MEMBER(''db_ddladmin''),1)<>0 OR ISNULL(HAS_PERMS_BY_NAME(DB_NAME(),''DATABASE'',''CONTROL''),1)<>0
  OR ISNULL(HAS_PERMS_BY_NAME(DB_NAME(),''DATABASE'',''ALTER ANY ROLE''),1)<>0
  OR ISNULL(HAS_PERMS_BY_NAME(''pai.Reports'',''OBJECT'',''DELETE''),1)<>0
  OR ISNULL(HAS_PERMS_BY_NAME(''pai.ReportEvidence'',''OBJECT'',''DELETE''),1)<>0
  OR ISNULL(HAS_PERMS_BY_NAME(''pai.AuditEvents'',''OBJECT'',''UPDATE''),1)<>0
  OR ISNULL(HAS_PERMS_BY_NAME(''pai.AuditEvents'',''OBJECT'',''DELETE''),1)<>0
  OR ISNULL(HAS_PERMS_BY_NAME(''pai_meta.SchemaMigrations'',''OBJECT'',''UPDATE''),1)<>0
  OR ISNULL(HAS_PERMS_BY_NAME(''pai.ActivityGoals'',''OBJECT'',''SELECT''),0)<>1
  OR ISNULL(HAS_PERMS_BY_NAME(''pai.ReportEvidence'',''OBJECT'',''SELECT''),0)<>1
  OR ISNULL(HAS_PERMS_BY_NAME(''pai.ReportSubmissions'',''OBJECT'',''SELECT''),0)<>1
  OR ISNULL(HAS_PERMS_BY_NAME(''pai.EvidenceVerifications'',''OBJECT'',''SELECT''),0)<>1
  OR ISNULL(HAS_PERMS_BY_NAME(''pai.ReportEvidence'',''OBJECT'',''INSERT''),0)<>1
  OR ISNULL(HAS_PERMS_BY_NAME(''pai.ReportSubmissions'',''OBJECT'',''INSERT''),0)<>1
  OR ISNULL(HAS_PERMS_BY_NAME(''pai.EvidenceVerifications'',''OBJECT'',''INSERT''),0)<>1
  OR ISNULL(HAS_PERMS_BY_NAME(''pai.IdempotencyRecords'',''OBJECT'',''UPDATE'',''OutcomeProgressJson'',''COLUMN''),0)<>1
 THROW 52602, ''Permisos efectivos fuera del alcance.'',1;
 REVERT;
 END TRY BEGIN CATCH REVERT; THROW; END CATCH;';
 EXEC sys.sp_executesql @Effective;
 COMMIT TRANSACTION;
 SELECT @GrantedNow AS GrantedNow,8 AS EffectiveRequiredPermissions;
END TRY
BEGIN CATCH
 IF XACT_STATE()<>0 ROLLBACK TRANSACTION;
 THROW;
END CATCH;