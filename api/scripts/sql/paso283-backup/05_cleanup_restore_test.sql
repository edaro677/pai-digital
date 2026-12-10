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
IF ISNULL(CONVERT(nvarchar(128),SESSION_CONTEXT(N'pai.p283.approval')),N'') COLLATE Latin1_General_100_BIN2<>N'P283_DROP_RESTORE_TEST_ONLY'
 OR ISNULL(DATALENGTH(CONVERT(nvarchar(4000),SESSION_CONTEXT(N'pai.p283.approval'))),0)<>54
 THROW 52302, 'Falta autorizacion especifica de esta fase.', 1;
DECLARE @DataFile nvarchar(4000)=N'D:\PAI\SQLData\Data\pai_poc_restore_test_p283_20261026_01.mdf';
DECLARE @LogFile nvarchar(4000)=N'D:\PAI\SQLData\Logs\pai_poc_restore_test_p283_20261026_01.ldf';
DECLARE @ExpectedId int=TRY_CONVERT(int,SESSION_CONTEXT(N'pai.p283.restore_db_id'));
DECLARE @ExpectedCreated datetime=TRY_CONVERT(datetime,SESSION_CONTEXT(N'pai.p283.restore_created'));
IF @ExpectedId IS NULL OR @ExpectedCreated IS NULL OR @ExpectedId<=4
 OR DB_ID(N'pai_poc_restore_test') IS NULL OR DB_ID(N'pai_poc_restore_test')<>@ExpectedId
 OR NOT EXISTS(SELECT 1 FROM sys.databases WHERE name=N'pai_poc_restore_test' AND database_id=@ExpectedId AND create_date=@ExpectedCreated AND state_desc=N'ONLINE')
 THROW 52315, 'No se conserva la identidad exacta de la restauracion propia.', 1;
IF ISNULL(TRY_CONVERT(int,SESSION_CONTEXT(N'pai.p283.restored_validation_passed')),0)<>1
 THROW 52316, 'Falta conservar evidencia de validacion y CHECKDB.', 1;
IF (SELECT COUNT(*) FROM sys.master_files WHERE database_id=@ExpectedId)<>2
 OR NOT EXISTS(SELECT 1 FROM sys.master_files WHERE database_id=@ExpectedId AND type=0 AND LOWER(physical_name) COLLATE Latin1_General_100_BIN2=LOWER(@DataFile) COLLATE Latin1_General_100_BIN2)
 OR NOT EXISTS(SELECT 1 FROM sys.master_files WHERE database_id=@ExpectedId AND type=1 AND LOWER(physical_name) COLLATE Latin1_General_100_BIN2=LOWER(@LogFile) COLLATE Latin1_General_100_BIN2)
 THROW 52317, 'Archivos fisicos de prueba distintos a los aprobados.', 1;
IF EXISTS(SELECT 1 FROM sys.dm_exec_sessions WHERE is_user_process=1 AND database_id=@ExpectedId AND session_id<>@@SPID)
 THROW 52318, 'Quedan conexiones: cerrarlas normalmente; no forzar.', 1;
DROP DATABASE [pai_poc_restore_test];
IF DB_ID(N'pai_poc_restore_test') IS NOT NULL THROW 52319, 'Eliminacion no confirmada.', 1;
SELECT N'restore-test-removed' AS status;
-- Conservar el .bak. No borrar archivos manualmente ni tocar pai_poc_dev.
