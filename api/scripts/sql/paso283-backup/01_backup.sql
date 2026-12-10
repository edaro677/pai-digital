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
IF ISNULL(CONVERT(nvarchar(128),SESSION_CONTEXT(N'pai.p283.approval')),N'') COLLATE Latin1_General_100_BIN2<>N'P283_BACKUP_ONLY'
 OR ISNULL(DATALENGTH(CONVERT(nvarchar(4000),SESSION_CONTEXT(N'pai.p283.approval'))),0)<>32
 THROW 52302, 'Falta autorizacion especifica de esta fase.', 1;
DECLARE @BackupFile nvarchar(4000)=N'D:\PAI\SQLData\Backup\pai_poc_dev_pre0002_p283_20261026_01.bak';
IF EXISTS(SELECT 1 FROM sys.dm_os_process_memory WHERE process_physical_memory_low=1 OR process_virtual_memory_low=1)
 THROW 52303, 'SQL Server senala presion de memoria: detener.', 1;
IF DB_ID(N'pai_poc_dev') IS NULL OR CONVERT(nvarchar(40),DATABASEPROPERTYEX(N'pai_poc_dev','Status'))<>N'ONLINE'
 THROW 52305, 'Base fuente no disponible.', 1;
IF EXISTS(SELECT 1 FROM sys.databases WHERE name=N'pai_poc_dev' AND is_encrypted=1)
 THROW 52320, 'TDE no contemplado: revisar claves antes de continuar.', 1;
IF ISNULL(HAS_PERMS_BY_NAME(N'pai_poc_dev','DATABASE','BACKUP DATABASE'),0)<>1
 THROW 52306, 'No se acredita BACKUP DATABASE; no conceder permisos automaticamente.', 1;
IF ISNULL(TRY_CONVERT(int,SESSION_CONTEXT(N'pai.p283.preflight_0001_verified')),0)<>1
 OR (ISNULL(TRY_CONVERT(int,SESSION_CONTEXT(N'pai.p283.ntfs_access_verified')),0)<>1
     AND ISNULL(TRY_CONVERT(int,SESSION_CONTEXT(N'pai.p284.backup_access_probe_authorized')),0)<>1)
 THROW 52307, 'Falta R1 o acceso acreditado/intento COPY_ONLY expresamente autorizado.', 1;
IF NOT EXISTS(SELECT 1 FROM sys.dm_os_file_exists(N'D:\PAI\SQLData\Backup') WHERE file_is_a_directory=1)
 OR EXISTS(SELECT 1 FROM sys.dm_os_file_exists(@BackupFile) WHERE file_exists<>0 OR file_is_a_directory<>0 OR parent_directory_exists<>1)
 THROW 52308, 'Carpeta no visible o archivo ya existente/no verificable.', 1;
-- Paso 284: el modo alternativo no afirma permisos antes de BACKUP; su exito es la prueba.
-- Archivo nuevo y unico: nunca INIT, FORMAT o sobrescritura de respaldo existente.
BACKUP DATABASE [pai_poc_dev] TO DISK=@BackupFile
 WITH COPY_ONLY, CHECKSUM, NOINIT, NOFORMAT, STOP_ON_ERROR,
 NAME=N'PAI Paso283 pre0002 20261026 01', STATS=10;
