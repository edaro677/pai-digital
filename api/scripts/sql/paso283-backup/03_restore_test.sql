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
IF ISNULL(CONVERT(nvarchar(128),SESSION_CONTEXT(N'pai.p283.approval')),N'') COLLATE Latin1_General_100_BIN2<>N'P283_RESTORE_TEST_ONLY'
 OR ISNULL(DATALENGTH(CONVERT(nvarchar(4000),SESSION_CONTEXT(N'pai.p283.approval'))),0)<>44
 THROW 52302, 'Falta autorizacion especifica de esta fase.', 1;
DECLARE @BackupFile nvarchar(4000)=N'D:\PAI\SQLData\Backup\pai_poc_dev_pre0002_p283_20261026_01.bak';
DECLARE @DataFile nvarchar(4000)=N'D:\PAI\SQLData\Data\pai_poc_restore_test_p283_20261026_01.mdf';
DECLARE @LogFile nvarchar(4000)=N'D:\PAI\SQLData\Logs\pai_poc_restore_test_p283_20261026_01.ldf';
IF EXISTS(SELECT 1 FROM sys.dm_os_process_memory WHERE process_physical_memory_low=1 OR process_virtual_memory_low=1)
 THROW 52303, 'SQL Server senala presion de memoria: detener.', 1;
IF ISNULL(HAS_PERMS_BY_NAME(NULL,NULL,'CREATE ANY DATABASE'),0)<>1
 AND ISNULL(IS_SRVROLEMEMBER('dbcreator'),0)<>1 AND ISNULL(IS_SRVROLEMEMBER('sysadmin'),0)<>1
 THROW 52304, 'No se acreditan permisos existentes para restaurar.', 1;
IF DB_ID(N'pai_poc_restore_test') IS NOT NULL THROW 52310, 'La base de prueba ya existe: no reutilizar.', 1;
IF ISNULL(TRY_CONVERT(int,SESSION_CONTEXT(N'pai.p283.backup_verified')),0)<>1
 OR ISNULL(TRY_CONVERT(int,SESSION_CONTEXT(N'pai.p283.filelist_verified')),0)<>1
 OR (ISNULL(TRY_CONVERT(int,SESSION_CONTEXT(N'pai.p283.ntfs_access_verified')),0)<>1
     AND ISNULL(TRY_CONVERT(int,SESSION_CONTEXT(N'pai.p284.restore_access_probe_authorized')),0)<>1)
 THROW 52311, 'Falta respaldo/inventario o acceso acreditado/intento de restauracion autorizado.', 1;
IF NOT EXISTS(SELECT 1 FROM sys.dm_os_file_exists(@BackupFile) WHERE file_exists=1 AND file_is_a_directory=0)
 OR EXISTS(SELECT 1 FROM sys.dm_os_file_exists(@DataFile) WHERE file_exists<>0 OR file_is_a_directory<>0 OR parent_directory_exists<>1)
 OR EXISTS(SELECT 1 FROM sys.dm_os_file_exists(@LogFile) WHERE file_exists<>0 OR file_is_a_directory<>0 OR parent_directory_exists<>1)
 OR EXISTS(SELECT 1 FROM sys.master_files WHERE LOWER(physical_name) COLLATE Latin1_General_100_BIN2 IN (LOWER(@DataFile) COLLATE Latin1_General_100_BIN2,LOWER(@LogFile) COLLATE Latin1_General_100_BIN2))
 THROW 52312, 'Archivo de destino existente, registrado o ruta no verificable.', 1;
-- MOVE de los dos archivos confirmados por FILELISTONLY. Nunca WITH REPLACE.
RESTORE DATABASE [pai_poc_restore_test] FROM DISK=@BackupFile
 WITH FILE=1, CHECKSUM, STOP_ON_ERROR, RECOVERY,
 MOVE N'pai_poc_dev' TO @DataFile,
 MOVE N'pai_poc_dev_log' TO @LogFile, STATS=10;
DECLARE @RestoredId int=DB_ID(N'pai_poc_restore_test');
DECLARE @Created datetime=(SELECT create_date FROM sys.databases WHERE database_id=@RestoredId);
EXEC sys.sp_set_session_context @key=N'pai.p283.restore_db_id',@value=@RestoredId;
EXEC sys.sp_set_session_context @key=N'pai.p283.restore_created',@value=@Created;
SELECT @RestoredId AS restoredDatabaseId,CONVERT(varchar(23),@Created,126) AS restoredCreateDate;
SELECT name AS logicalName,physical_name AS physicalName FROM sys.master_files WHERE database_id=@RestoredId;
-- Conservar estos valores como prueba de la restauracion propia antes de cerrar.
