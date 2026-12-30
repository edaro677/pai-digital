SET NOCOUNT ON; SET XACT_ABORT ON;
IF DB_NAME()=N'pai_poc_dev' OR DB_NAME() NOT LIKE N'pai[_]circuit[_]sandbox[_]%' OR CONVERT(nvarchar(128),SERVERPROPERTY('InstanceName'))=N'PAIPOC' OR ISNULL(CONVERT(nvarchar(128),SESSION_CONTEXT(N'pai.circuit.permission.approval')),N'')<>N'SANDBOX_MISSING_ONLY_V2'
 THROW 54200,'Reviewed sandbox permission procedure only.',1;
DECLARE @runtime sysname=TRY_CONVERT(sysname,SESSION_CONTEXT(N'pai.circuit.runtime-user'));
IF @runtime IS NULL OR @runtime IN(N'dbo',N'guest',N'public') OR DATABASE_PRINCIPAL_ID(@runtime) IS NULL OR IS_ROLEMEMBER('db_owner',@runtime)=1 OR IS_ROLEMEMBER('db_securityadmin',@runtime)=1
 THROW 54201,'Existing restricted runtime database user required.',1;
DECLARE @receipt nvarchar(4000)=TRY_CONVERT(nvarchar(4000),SESSION_CONTEXT(N'pai.circuit.grant-receipt'));
IF ISNULL(ISJSON(@receipt),0)<>1 THROW 54205,'Approved missing-only grant receipt required.',1;
DECLARE @allowed table(ObjectName sysname,PermissionName sysname,ColumnName sysname); INSERT @allowed VALUES (N'SchemaMetadata',N'SELECT',NULL),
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
IF EXISTS(SELECT 1 FROM OPENJSON(@receipt) WITH(ObjectName sysname,PermissionName sysname,ColumnName sysname) r WHERE NOT EXISTS(SELECT 1 FROM @allowed a WHERE a.ObjectName=r.ObjectName AND a.PermissionName=r.PermissionName AND ISNULL(a.ColumnName,N'')=ISNULL(r.ColumnName,N''))) THROW 54206,'Receipt outside minimum permissions.',1;
BEGIN TRANSACTION;
DECLARE @o sysname,@p sysname,@c sysname,@statement nvarchar(max);
DECLARE revocations CURSOR LOCAL FAST_FORWARD FOR SELECT ObjectName,PermissionName,ColumnName FROM OPENJSON(@receipt) WITH(ObjectName sysname,PermissionName sysname,ColumnName sysname);
OPEN revocations; FETCH NEXT FROM revocations INTO @o,@p,@c;
WHILE @@FETCH_STATUS=0 BEGIN
 SET @statement=N'REVOKE '+@p+CASE WHEN @c IS NULL THEN N'' ELSE N' ('+QUOTENAME(@c)+N')' END+N' ON OBJECT::pai_circuit.'+QUOTENAME(@o)+N' FROM '+QUOTENAME(@runtime)+N';';
 EXEC sys.sp_executesql @statement; FETCH NEXT FROM revocations INTO @o,@p,@c;
END;
CLOSE revocations; DEALLOCATE revocations; COMMIT;
-- Execute only against the reviewed receipt of permissions newly added by this release.
