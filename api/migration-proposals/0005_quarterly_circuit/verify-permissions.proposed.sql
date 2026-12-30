SET NOCOUNT ON; SET XACT_ABORT ON;
IF DB_NAME()=N'pai_poc_dev' OR DB_NAME() NOT LIKE N'pai[_]circuit[_]sandbox[_]%' OR CONVERT(nvarchar(128),SERVERPROPERTY('InstanceName'))=N'PAIPOC' OR ISNULL(CONVERT(nvarchar(128),SESSION_CONTEXT(N'pai.circuit.permission.approval')),N'')<>N'SANDBOX_MISSING_ONLY_V2'
 THROW 54200,'Reviewed sandbox permission procedure only.',1;
DECLARE @runtime sysname=TRY_CONVERT(sysname,SESSION_CONTEXT(N'pai.circuit.runtime-user'));
IF @runtime IS NULL OR @runtime IN(N'dbo',N'guest',N'public') OR DATABASE_PRINCIPAL_ID(@runtime) IS NULL OR IS_ROLEMEMBER('db_owner',@runtime)=1 OR IS_ROLEMEMBER('db_securityadmin',@runtime)=1
 THROW 54201,'Existing restricted runtime database user required.',1;
DECLARE @sql nvarchar(max)=N'EXECUTE AS USER='+QUOTENAME(@runtime,'''')+N'; '+N'BEGIN TRY
SELECT N''SchemaMetadata'' AS ObjectName,N''SELECT'' AS Operation,CAST(NULL AS nvarchar(128)) AS ColumnName,HAS_PERMS_BY_NAME(N''pai_circuit.SchemaMetadata'',N''OBJECT'',N''SELECT'') AS Allowed;
SELECT N''FunctionalAssignments'' AS ObjectName,N''SELECT'' AS Operation,CAST(NULL AS nvarchar(128)) AS ColumnName,HAS_PERMS_BY_NAME(N''pai_circuit.FunctionalAssignments'',N''OBJECT'',N''SELECT'') AS Allowed;
SELECT N''PolicyVersions'' AS ObjectName,N''SELECT'' AS Operation,CAST(NULL AS nvarchar(128)) AS ColumnName,HAS_PERMS_BY_NAME(N''pai_circuit.PolicyVersions'',N''OBJECT'',N''SELECT'') AS Allowed;
SELECT N''Reports'' AS ObjectName,N''SELECT'' AS Operation,CAST(NULL AS nvarchar(128)) AS ColumnName,HAS_PERMS_BY_NAME(N''pai_circuit.Reports'',N''OBJECT'',N''SELECT'') AS Allowed;
SELECT N''DeliveryVersions'' AS ObjectName,N''SELECT'' AS Operation,CAST(NULL AS nvarchar(128)) AS ColumnName,HAS_PERMS_BY_NAME(N''pai_circuit.DeliveryVersions'',N''OBJECT'',N''SELECT'') AS Allowed;
SELECT N''Transitions'' AS ObjectName,N''SELECT'' AS Operation,CAST(NULL AS nvarchar(128)) AS ColumnName,HAS_PERMS_BY_NAME(N''pai_circuit.Transitions'',N''OBJECT'',N''SELECT'') AS Allowed;
SELECT N''Commands'' AS ObjectName,N''SELECT'' AS Operation,CAST(NULL AS nvarchar(128)) AS ColumnName,HAS_PERMS_BY_NAME(N''pai_circuit.Commands'',N''OBJECT'',N''SELECT'') AS Allowed;
SELECT N''ActivationApprovals'' AS ObjectName,N''SELECT'' AS Operation,CAST(NULL AS nvarchar(128)) AS ColumnName,HAS_PERMS_BY_NAME(N''pai_circuit.ActivationApprovals'',N''OBJECT'',N''SELECT'') AS Allowed;
SELECT N''Reports'' AS ObjectName,N''INSERT'' AS Operation,CAST(NULL AS nvarchar(128)) AS ColumnName,HAS_PERMS_BY_NAME(N''pai_circuit.Reports'',N''OBJECT'',N''INSERT'') AS Allowed;
SELECT N''PolicyVersions'' AS ObjectName,N''INSERT'' AS Operation,CAST(NULL AS nvarchar(128)) AS ColumnName,HAS_PERMS_BY_NAME(N''pai_circuit.PolicyVersions'',N''OBJECT'',N''INSERT'') AS Allowed;
SELECT N''DeliveryVersions'' AS ObjectName,N''INSERT'' AS Operation,CAST(NULL AS nvarchar(128)) AS ColumnName,HAS_PERMS_BY_NAME(N''pai_circuit.DeliveryVersions'',N''OBJECT'',N''INSERT'') AS Allowed;
SELECT N''Transitions'' AS ObjectName,N''INSERT'' AS Operation,CAST(NULL AS nvarchar(128)) AS ColumnName,HAS_PERMS_BY_NAME(N''pai_circuit.Transitions'',N''OBJECT'',N''INSERT'') AS Allowed;
SELECT N''Commands'' AS ObjectName,N''INSERT'' AS Operation,CAST(NULL AS nvarchar(128)) AS ColumnName,HAS_PERMS_BY_NAME(N''pai_circuit.Commands'',N''OBJECT'',N''INSERT'') AS Allowed;
SELECT N''Reports'' AS ObjectName,N''UPDATE'' AS Operation,N''State'' AS ColumnName,HAS_PERMS_BY_NAME(N''pai_circuit.Reports'',N''OBJECT'',N''UPDATE'',N''State'',N''COLUMN'') AS Allowed;
SELECT N''Reports'' AS ObjectName,N''UPDATE'' AS Operation,N''Revision'' AS ColumnName,HAS_PERMS_BY_NAME(N''pai_circuit.Reports'',N''OBJECT'',N''UPDATE'',N''Revision'',N''COLUMN'') AS Allowed;
SELECT N''Reports'' AS ObjectName,N''UPDATE'' AS Operation,N''WorkingJson'' AS ColumnName,HAS_PERMS_BY_NAME(N''pai_circuit.Reports'',N''OBJECT'',N''UPDATE'',N''WorkingJson'',N''COLUMN'') AS Allowed;
SELECT CASE WHEN IS_MEMBER(N''db_owner'')=0 AND IS_MEMBER(N''db_securityadmin'')=0 AND ISNULL(HAS_PERMS_BY_NAME(DB_NAME(),N''DATABASE'',N''CONTROL''),0)=0 AND ISNULL(HAS_PERMS_BY_NAME(DB_NAME(),N''DATABASE'',N''ALTER''),0)=0 AND ISNULL(HAS_PERMS_BY_NAME(DB_NAME(),N''DATABASE'',N''CREATE TABLE''),0)=0 AND ISNULL(HAS_PERMS_BY_NAME(N''pai_circuit.SchemaMetadata'',N''OBJECT'',N''DELETE''),0)=0 AND ISNULL(HAS_PERMS_BY_NAME(N''pai_circuit.FunctionalAssignments'',N''OBJECT'',N''DELETE''),0)=0 AND ISNULL(HAS_PERMS_BY_NAME(N''pai_circuit.PolicyVersions'',N''OBJECT'',N''DELETE''),0)=0 AND ISNULL(HAS_PERMS_BY_NAME(N''pai_circuit.Reports'',N''OBJECT'',N''DELETE''),0)=0 AND ISNULL(HAS_PERMS_BY_NAME(N''pai_circuit.DeliveryVersions'',N''OBJECT'',N''DELETE''),0)=0 AND ISNULL(HAS_PERMS_BY_NAME(N''pai_circuit.Transitions'',N''OBJECT'',N''DELETE''),0)=0 AND ISNULL(HAS_PERMS_BY_NAME(N''pai_circuit.Commands'',N''OBJECT'',N''DELETE''),0)=0 AND ISNULL(HAS_PERMS_BY_NAME(N''pai_circuit.ActivationApprovals'',N''OBJECT'',N''DELETE''),0)=0 THEN 1 ELSE 0 END AS RestrictedPrivilegesVerified;
REVERT; END TRY BEGIN CATCH REVERT; THROW; END CATCH;';
EXEC sys.sp_executesql @sql;
