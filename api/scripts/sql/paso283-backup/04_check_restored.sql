-- PASOS 283/284: ejecutar solo con autorizacion especifica; resultados en README.
USE [master];
SET NOCOUNT ON;
SET XACT_ABORT ON;
IF @@TRANCOUNT<>0 THROW 52300, 'Se requiere una conexion sin transaccion previa.', 1;
IF ISNULL(CONVERT(nvarchar(128),SERVERPROPERTY('InstanceName')),N'') COLLATE Latin1_General_100_BIN2<>N'PAIPOC'
 OR ISNULL(CONVERT(int,SERVERPROPERTY('ProductMajorVersion')),0)<>16
 OR ISNULL(CONVERT(nvarchar(128),SERVERPROPERTY('Edition')),N'') NOT LIKE N'%Developer%'
 OR ISNULL(CONVERT(nvarchar(40),CONNECTIONPROPERTY('net_transport')),N'')<>N'Shared memory'
 OR ISNULL(CONVERT(nvarchar(40),CONNECTIONPROPERTY('auth_scheme')),N'') NOT IN (N'NTLM',N'KERBEROS')
 OR ORIGINAL_LOGIN()<>SUSER_SNAME()
 THROW 52301, 'Instancia, transporte o identidad incompatibles.', 1;
IF ISNULL(CONVERT(nvarchar(128),SESSION_CONTEXT(N'pai.p283.approval')),N'') COLLATE Latin1_General_100_BIN2<>N'P283_CHECK_RESTORED_ONLY'
 OR ISNULL(DATALENGTH(CONVERT(nvarchar(4000),SESSION_CONTEXT(N'pai.p283.approval'))),0)<>48
 THROW 52302, 'Falta autorizacion especifica de esta fase.', 1;
IF EXISTS(SELECT 1 FROM sys.dm_os_process_memory WHERE process_physical_memory_low=1 OR process_virtual_memory_low=1)
 THROW 52303, 'SQL Server senala presion de memoria: detener.', 1;
IF DB_ID(N'pai_poc_restore_test') IS NULL OR CONVERT(nvarchar(40),DATABASEPROPERTYEX(N'pai_poc_restore_test','Status'))<>N'ONLINE'
 THROW 52313, 'Base restaurada no disponible.', 1;
DECLARE @ExpectedId int=TRY_CONVERT(int,SESSION_CONTEXT(N'pai.p283.restore_db_id'));
DECLARE @ExpectedCreated datetime=TRY_CONVERT(datetime,SESSION_CONTEXT(N'pai.p283.restore_created'));
IF @ExpectedId IS NULL OR @ExpectedCreated IS NULL OR @ExpectedId<=4
 OR DB_ID(N'pai_poc_restore_test')<>@ExpectedId
 OR NOT EXISTS(SELECT 1 FROM sys.databases WHERE name=N'pai_poc_restore_test' AND database_id=@ExpectedId AND create_date=@ExpectedCreated)
 THROW 52315, 'No se conserva la identidad exacta de la restauracion propia.', 1;
USE [pai_poc_restore_test];
IF DB_NAME() COLLATE Latin1_General_100_BIN2<>N'pai_poc_restore_test' THROW 52314, 'Destino de CHECKDB incompatible.', 1;
DBCC CHECKDB(N'pai_poc_restore_test') WITH TABLERESULTS, NO_INFOMSGS, ALL_ERRORMSGS;
-- Ademas ejecutar el verificador R1 aprobado con hashes originales y revision R1
-- en esta base, desde una conexion independiente; no ejecutar up ni 0002.
SELECT MigrationId,UpSha256,VerifySha256,DownSha256,CatalogSha256 FROM pai_meta.SchemaMigrations;
SELECT 'InstitutionalUsers' AS tableName,COUNT_BIG(*) AS total FROM pai.InstitutionalUsers
 UNION ALL SELECT 'Dependencies',COUNT_BIG(*) FROM pai.Dependencies
 UNION ALL SELECT 'Fichas',COUNT_BIG(*) FROM pai.Fichas
 UNION ALL SELECT 'AccessAssignments',COUNT_BIG(*) FROM pai.AccessAssignments
 UNION ALL SELECT 'Activities',COUNT_BIG(*) FROM pai.Activities
 UNION ALL SELECT 'Reports',COUNT_BIG(*) FROM pai.Reports
 UNION ALL SELECT 'AuditEvents',COUNT_BIG(*) FROM pai.AuditEvents
 UNION ALL SELECT 'IdempotencyRecords',COUNT_BIG(*) FROM pai.IdempotencyRecords;
SELECT @@TRANCOUNT AS ownTransactions;
