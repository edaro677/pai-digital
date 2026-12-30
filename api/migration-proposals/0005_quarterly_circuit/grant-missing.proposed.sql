SET NOCOUNT ON; SET XACT_ABORT ON;
IF DB_NAME()=N'pai_poc_dev' OR DB_NAME() NOT LIKE N'pai[_]circuit[_]sandbox[_]%' OR CONVERT(nvarchar(128),SERVERPROPERTY('InstanceName'))=N'PAIPOC' OR ISNULL(CONVERT(nvarchar(128),SESSION_CONTEXT(N'pai.circuit.permission.approval')),N'')<>N'SANDBOX_MISSING_ONLY_V2'
 THROW 54200,'Reviewed sandbox permission procedure only.',1;
DECLARE @runtime sysname=TRY_CONVERT(sysname,SESSION_CONTEXT(N'pai.circuit.runtime-user'));
IF @runtime IS NULL OR @runtime IN(N'dbo',N'guest',N'public') OR DATABASE_PRINCIPAL_ID(@runtime) IS NULL OR IS_ROLEMEMBER('db_owner',@runtime)=1 OR IS_ROLEMEMBER('db_securityadmin',@runtime)=1
 THROW 54201,'Existing restricted runtime database user required.',1;
DECLARE @requests table(ObjectName sysname,PermissionName sysname,ColumnName sysname);
INSERT @requests VALUES (N'SchemaMetadata',N'SELECT',NULL),
(N'FunctionalAssignments',N'SELECT',NULL),
(N'PolicyVersions',N'SELECT',NULL),
(N'Reports',N'SELECT',NULL),
(N'DeliveryVersions',N'SELECT',NULL),
(N'Transitions',N'SELECT',NULL),
(N'Commands',N'SELECT',NULL),
(N'ActivationApprovals',N'SELECT',NULL),
(N'Reports',N'INSERT',NULL),
(N'PolicyVersions',N'INSERT',NULL),
(N'DeliveryVersions',N'INSERT',NULL),
(N'Transitions',N'INSERT',NULL),
(N'Commands',N'INSERT',NULL),
(N'Reports',N'UPDATE',N'State'),
(N'Reports',N'UPDATE',N'Revision'),
(N'Reports',N'UPDATE',N'WorkingJson');
DECLARE @receipt table(ObjectName sysname,PermissionName sysname,ColumnName sysname,UndoStatement nvarchar(max));
BEGIN TRY
 BEGIN TRANSACTION;
 DECLARE @object sysname,@permission sysname,@column sysname,@sql nvarchar(max),@had int;
 DECLARE changes CURSOR LOCAL FAST_FORWARD FOR SELECT ObjectName,PermissionName,ColumnName FROM @requests;
 OPEN changes; FETCH NEXT FROM changes INTO @object,@permission,@column;
 WHILE @@FETCH_STATUS=0
 BEGIN
  SET @sql=N'EXECUTE AS USER='+QUOTENAME(@runtime,'''')+N'; SELECT @result=HAS_PERMS_BY_NAME(@object,N''OBJECT'',@permission'+N',@column,N''COLUMN''); REVERT;';
  IF @column IS NULL SET @sql=N'EXECUTE AS USER='+QUOTENAME(@runtime,'''')+N'; SELECT @result=HAS_PERMS_BY_NAME(@object,N''OBJECT'',@permission); REVERT;';
  DECLARE @full nvarchar(256)=N'pai_circuit.'+@object;
  EXEC sys.sp_executesql @sql,N'@result int OUTPUT,@object nvarchar(256),@permission sysname,@column sysname',@had OUTPUT,@full,@permission,@column;
  IF ISNULL(@had,0)<>1
  BEGIN
   SET @sql=N'GRANT '+@permission+CASE WHEN @column IS NULL THEN N'' ELSE N' ('+QUOTENAME(@column)+N')' END+N' ON OBJECT::pai_circuit.'+QUOTENAME(@object)+N' TO '+QUOTENAME(@runtime)+N';';
   EXEC sys.sp_executesql @sql;
   INSERT @receipt VALUES(@object,@permission,@column,N'REVOKE '+@permission+CASE WHEN @column IS NULL THEN N'' ELSE N' ('+QUOTENAME(@column)+N')' END+N' ON OBJECT::pai_circuit.'+QUOTENAME(@object)+N' FROM '+QUOTENAME(@runtime)+N';');
  END;
  FETCH NEXT FROM changes INTO @object,@permission,@column;
 END;
 CLOSE changes; DEALLOCATE changes;
 COMMIT;
 SELECT ObjectName,PermissionName,ColumnName,UndoStatement FROM @receipt;
END TRY
BEGIN CATCH
 IF XACT_STATE()<>0 ROLLBACK; THROW;
END CATCH;
-- Preserve the returned missing-only receipt privately; no existing grant is revoked automatically.
