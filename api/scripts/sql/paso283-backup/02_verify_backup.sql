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
IF ISNULL(CONVERT(nvarchar(128),SESSION_CONTEXT(N'pai.p283.approval')),N'') COLLATE Latin1_General_100_BIN2<>N'P283_VERIFY_BACKUP_ONLY'
 OR ISNULL(DATALENGTH(CONVERT(nvarchar(4000),SESSION_CONTEXT(N'pai.p283.approval'))),0)<>46
 THROW 52302, 'Falta autorizacion especifica de esta fase.', 1;
DECLARE @BackupFile nvarchar(4000)=N'D:\PAI\SQLData\Backup\pai_poc_dev_pre0002_p283_20261026_01.bak';
IF EXISTS(SELECT 1 FROM sys.dm_os_process_memory WHERE process_physical_memory_low=1 OR process_virtual_memory_low=1)
 THROW 52303, 'SQL Server senala presion de memoria: detener.', 1;
IF ISNULL(HAS_PERMS_BY_NAME(NULL,NULL,'CREATE ANY DATABASE'),0)<>1
 AND ISNULL(IS_SRVROLEMEMBER('dbcreator'),0)<>1 AND ISNULL(IS_SRVROLEMEMBER('sysadmin'),0)<>1
 THROW 52304, 'No se acreditan permisos existentes para restaurar.', 1;
IF NOT EXISTS(SELECT 1 FROM sys.dm_os_file_exists(@BackupFile) WHERE file_exists=1 AND file_is_a_directory=0)
 THROW 52309, 'El archivo de respaldo esperado no existe.', 1;
RESTORE VERIFYONLY FROM DISK=@BackupFile WITH FILE=1, CHECKSUM, STOP_ON_ERROR;
RESTORE HEADERONLY FROM DISK=@BackupFile;
RESTORE FILELISTONLY FROM DISK=@BackupFile WITH FILE=1;
-- Detener aqui y revisar HEADERONLY/FILELISTONLY: un unico FULL COPY_ONLY de pai_poc_dev,
-- checksums presentes, posicion 1, exactamente dos archivos y nombres logicos esperados.
