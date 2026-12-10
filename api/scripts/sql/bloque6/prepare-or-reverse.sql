-- PREPARADO, NO EJECUTADO. Requiere autorizacion posterior para PREPARE o REVERSE.
-- Parametros privados tipados mediante SESSION_CONTEXT; nunca pegar OID en este archivo.
SET NOCOUNT ON;
SET XACT_ABORT ON;
IF @@TRANCOUNT<>0 THROW 52600, 'Se requiere sesion sin transaccion previa.', 1;
IF DB_NAME() COLLATE Latin1_General_100_BIN2<>N'pai_poc_dev'
 OR COALESCE(CONVERT(nvarchar(128),SERVERPROPERTY('InstanceName')),N'') COLLATE Latin1_General_100_BIN2<>N'PAIPOC'
 OR COALESCE(CONVERT(nvarchar(40),CONNECTIONPROPERTY('net_transport')),N'')<>N'Shared memory'
 OR CONVERT(varchar(20),DATABASEPROPERTYEX(DB_NAME(),'Status'))<>'ONLINE'
 THROW 52601, 'Destino no confirmado.', 1;
IF COALESCE(IS_SRVROLEMEMBER(N'sysadmin'),0)<>1
 OR ORIGINAL_LOGIN() LIKE N'%\PAIPOC[_]Test'
 THROW 52602, 'Se requiere observador administrativo separado ya autorizado.', 1;
DECLARE @Action nvarchar(20)=TRY_CONVERT(nvarchar(20),SESSION_CONTEXT(N'pai.b6.action'));
DECLARE @Approval nvarchar(100)=TRY_CONVERT(nvarchar(100),SESSION_CONTEXT(N'pai.b6.approval'));
IF @Approval IS NULL OR @Approval COLLATE Latin1_General_100_BIN2<>N'B6_SINGLE_IDENTITY_READ_ONLY'
 OR DATALENGTH(@Approval)<>56
 OR @Action IS NULL OR @Action COLLATE Latin1_General_100_BIN2 NOT IN(N'PREPARE',N'REVERSE')
 OR DATALENGTH(@Action)<>14
 THROW 52603, 'Falta autorizacion de la accion exacta.', 1;
DECLARE @Tenant uniqueidentifier='9c6cb0e9-1c0e-4137-ac54-6ba138984ef2';
DECLARE @RawActor nvarchar(4000)=TRY_CONVERT(nvarchar(4000),SESSION_CONTEXT(N'pai.b6.validated_object_id'));
DECLARE @Actor uniqueidentifier=TRY_CONVERT(uniqueidentifier,@RawActor);
DECLARE @RawFrom nvarchar(4000)=TRY_CONVERT(nvarchar(4000),SESSION_CONTEXT(N'pai.b6.valid_from'));
DECLARE @RawUntil nvarchar(4000)=TRY_CONVERT(nvarchar(4000),SESSION_CONTEXT(N'pai.b6.valid_until'));
DECLARE @From datetime2(3)=TRY_CONVERT(datetime2(3),@RawFrom,126);
DECLARE @Until datetime2(3)=TRY_CONVERT(datetime2(3),@RawUntil,126);
IF @Actor IS NULL OR @Actor='00000000-0000-0000-0000-000000000000'
 OR @RawActor IS NULL OR DATALENGTH(@RawActor)<>72
 OR @RawActor COLLATE Latin1_General_100_BIN2<>LOWER(CONVERT(nvarchar(36),@Actor)) COLLATE Latin1_General_100_BIN2
 OR @From IS NULL OR @Until IS NULL OR NOT (@From<@Until)
 OR DATALENGTH(@RawFrom)<>48 OR DATALENGTH(@RawUntil)<>48
 OR @RawFrom COLLATE Latin1_General_100_BIN2<>(CONVERT(nvarchar(23),@From,126)+N'Z') COLLATE Latin1_General_100_BIN2
 OR @RawUntil COLLATE Latin1_General_100_BIN2<>(CONVERT(nvarchar(23),@Until,126)+N'Z') COLLATE Latin1_General_100_BIN2
 OR DATEDIFF_BIG(millisecond,@From,@Until)>3600000
 THROW 52604, 'Identidad validada o ventana no confirmadas.', 1;
IF @Action=N'PREPARE' AND NOT (@From<SYSUTCDATETIME() AND SYSUTCDATETIME()<@Until)
 THROW 52605, 'Ventana de preparacion no vigente.', 1;
SET TRANSACTION ISOLATION LEVEL SERIALIZABLE;
BEGIN TRY
 BEGIN TRANSACTION;
 IF (SELECT COUNT(*) FROM pai_meta.SchemaMigrations WHERE MigrationId='0001_initial')<>1
  OR (SELECT COUNT(*) FROM pai_meta.SchemaMigrations)<>1
  OR OBJECT_ID(N'pai.ActivityGoals',N'U') IS NOT NULL
  THROW 52606, 'Se exige 0001 verificada y 0002 ausente.', 1;
 -- Inventario completo bloqueado solo durante la futura accion autorizada.
 DECLARE @Rows bigint=0;
 SELECT @Rows=@Rows+COUNT_BIG(*) FROM pai.InstitutionalUsers WITH(TABLOCKX,HOLDLOCK);
 SELECT @Rows=@Rows+COUNT_BIG(*) FROM pai.Dependencies WITH(TABLOCKX,HOLDLOCK);
 SELECT @Rows=@Rows+COUNT_BIG(*) FROM pai.Fichas WITH(TABLOCKX,HOLDLOCK);
 SELECT @Rows=@Rows+COUNT_BIG(*) FROM pai.Activities WITH(TABLOCKX,HOLDLOCK);
 SELECT @Rows=@Rows+COUNT_BIG(*) FROM pai.AccessAssignments WITH(TABLOCKX,HOLDLOCK);
 SELECT @Rows=@Rows+COUNT_BIG(*) FROM pai.Reports WITH(TABLOCKX,HOLDLOCK);
 SELECT @Rows=@Rows+COUNT_BIG(*) FROM pai.AuditEvents WITH(TABLOCKX,HOLDLOCK);
 SELECT @Rows=@Rows+COUNT_BIG(*) FROM pai.IdempotencyRecords WITH(TABLOCKX,HOLDLOCK);
 IF EXISTS(SELECT 1 FROM pai.Reports) OR EXISTS(SELECT 1 FROM pai.AuditEvents)
  OR EXISTS(SELECT 1 FROM pai.IdempotencyRecords)
  THROW 52607, 'Hay resultados ajenos al ensayo de lectura; no continuar.', 1;
 IF @Rows=0
 BEGIN
  IF @Action=N'PREPARE'
  BEGIN
   INSERT pai.InstitutionalUsers(Id,TenantId,DirectoryObjectId,Alias,Enabled) VALUES ('b6-20261027-r01-user',@Tenant,@Actor,N'Usuario de ensayo B6',CAST(1 AS bit));
   INSERT pai.Dependencies(Id,Label) VALUES ('b6-20261027-r01-dep',N'Dependencia sintetica B6');
   INSERT pai.Fichas(Id,DependencyId,CycleLabel) VALUES ('b6-20261027-r01-ficha','b6-20261027-r01-dep',N'Ciclo sintetico B6'),('b6-20261027-r01-denied','b6-20261027-r01-dep',N'Ciclo sintetico B6 negativo');
   INSERT pai.Activities(Id,FichaId,Description) VALUES ('b6-20261027-r01-activity','b6-20261027-r01-ficha',N'Actividad sintetica B6: á 😀');
   INSERT pai.AccessAssignments(Id,UserId,FichaId,Capability,Enabled,ValidFrom,ValidUntil) VALUES ('b6-20261027-r01-read','b6-20261027-r01-user','b6-20261027-r01-ficha','poc:read',CAST(1 AS bit),@From,@Until);
  END;
 END
 ELSE
 BEGIN
  IF @Rows<>6 THROW 52608, 'Inventario inesperado; no reparar ni limpiar.', 1;
  IF (SELECT COUNT_BIG(*) FROM pai.InstitutionalUsers)<>1
   OR EXISTS(SELECT CONVERT(varbinary(max),Id),TenantId,DirectoryObjectId,CONVERT(varbinary(max),Alias),Enabled FROM pai.InstitutionalUsers
    EXCEPT SELECT CONVERT(varbinary(max),Id),TenantId,DirectoryObjectId,CONVERT(varbinary(max),Alias),Enabled FROM (VALUES ('b6-20261027-r01-user',@Tenant,@Actor,N'Usuario de ensayo B6',CAST(1 AS bit))) AS expected(Id,TenantId,DirectoryObjectId,Alias,Enabled))
   THROW 52609, 'Colision o cambio de datos; no sobrescribir ni eliminar.', 1;
  IF (SELECT COUNT_BIG(*) FROM pai.Dependencies)<>1
   OR EXISTS(SELECT CONVERT(varbinary(max),Id),CONVERT(varbinary(max),Label) FROM pai.Dependencies
    EXCEPT SELECT CONVERT(varbinary(max),Id),CONVERT(varbinary(max),Label) FROM (VALUES ('b6-20261027-r01-dep',N'Dependencia sintetica B6')) AS expected(Id,Label))
   THROW 52609, 'Colision o cambio de datos; no sobrescribir ni eliminar.', 1;
  IF (SELECT COUNT_BIG(*) FROM pai.Fichas)<>2
   OR EXISTS(SELECT CONVERT(varbinary(max),Id),CONVERT(varbinary(max),DependencyId),CONVERT(varbinary(max),CycleLabel) FROM pai.Fichas
    EXCEPT SELECT CONVERT(varbinary(max),Id),CONVERT(varbinary(max),DependencyId),CONVERT(varbinary(max),CycleLabel) FROM (VALUES ('b6-20261027-r01-ficha','b6-20261027-r01-dep',N'Ciclo sintetico B6'),('b6-20261027-r01-denied','b6-20261027-r01-dep',N'Ciclo sintetico B6 negativo')) AS expected(Id,DependencyId,CycleLabel))
   THROW 52609, 'Colision o cambio de datos; no sobrescribir ni eliminar.', 1;
  IF (SELECT COUNT_BIG(*) FROM pai.Activities)<>1
   OR EXISTS(SELECT CONVERT(varbinary(max),Id),CONVERT(varbinary(max),FichaId),CONVERT(varbinary(max),Description) FROM pai.Activities
    EXCEPT SELECT CONVERT(varbinary(max),Id),CONVERT(varbinary(max),FichaId),CONVERT(varbinary(max),Description) FROM (VALUES ('b6-20261027-r01-activity','b6-20261027-r01-ficha',N'Actividad sintetica B6: á 😀')) AS expected(Id,FichaId,Description))
   THROW 52609, 'Colision o cambio de datos; no sobrescribir ni eliminar.', 1;
  IF (SELECT COUNT_BIG(*) FROM pai.AccessAssignments)<>1
   OR EXISTS(SELECT CONVERT(varbinary(max),Id),CONVERT(varbinary(max),UserId),CONVERT(varbinary(max),FichaId),CONVERT(varbinary(max),Capability),Enabled,ValidFrom,ValidUntil FROM pai.AccessAssignments
    EXCEPT SELECT CONVERT(varbinary(max),Id),CONVERT(varbinary(max),UserId),CONVERT(varbinary(max),FichaId),CONVERT(varbinary(max),Capability),Enabled,ValidFrom,ValidUntil FROM (VALUES ('b6-20261027-r01-read','b6-20261027-r01-user','b6-20261027-r01-ficha','poc:read',CAST(1 AS bit),@From,@Until)) AS expected(Id,UserId,FichaId,Capability,Enabled,ValidFrom,ValidUntil))
   THROW 52609, 'Colision o cambio de datos; no sobrescribir ni eliminar.', 1;
  IF @Action=N'REVERSE'
  BEGIN
   DELETE FROM pai.AccessAssignments WHERE Id='b6-20261027-r01-read';
   DELETE FROM pai.Activities WHERE Id='b6-20261027-r01-activity';
   DELETE FROM pai.Fichas WHERE Id IN('b6-20261027-r01-ficha','b6-20261027-r01-denied');
   DELETE FROM pai.Dependencies WHERE Id='b6-20261027-r01-dep';
   DELETE FROM pai.InstitutionalUsers WHERE Id='b6-20261027-r01-user';
  END;
 END;
 COMMIT TRANSACTION;
 SELECT N'B6_ACTION_VERIFIED' AS status, @Action AS action;
END TRY
BEGIN CATCH
 IF XACT_STATE()<>0 ROLLBACK TRANSACTION;
 THROW;
END CATCH;
