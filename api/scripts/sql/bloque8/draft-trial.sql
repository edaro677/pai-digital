-- B8 PREPARADO, NO EJECUTADO. No esta invocado por ningun host ni coordinador.
-- Ejecutar solo tras autorizacion posterior, captura Entra privada y verificacion 0001 r1.
SET NOCOUNT ON; SET XACT_ABORT ON;
IF @@TRANCOUNT<>0 THROW 52800,'Se requiere sesion independiente sin transaccion previa.',1;
DECLARE @Isolated bit=0;
IF DB_NAME() COLLATE Latin1_General_100_BIN2=N'pai_poc_b9_draft_test'
 AND CONVERT(varbinary(max),COALESCE(TRY_CONVERT(nvarchar(4000),SESSION_CONTEXT(N'pai.b9.isolated_approval')),N''))=CONVERT(varbinary(max),N'B9_DISPOSABLE_ONLY')
 AND EXISTS(SELECT 1 FROM sys.extended_properties WHERE class=0 AND name=N'pai.b9.owner'
  AND CONVERT(varbinary(max),CONVERT(nvarchar(128),value))=CONVERT(varbinary(max),TRY_CONVERT(nvarchar(128),SESSION_CONTEXT(N'pai.b9.owner'))))
 SET @Isolated=1;
IF (DB_NAME() COLLATE Latin1_General_100_BIN2<>N'pai_poc_dev' AND @Isolated<>1)
 OR COALESCE(CONVERT(nvarchar(128),SERVERPROPERTY('InstanceName')),N'') COLLATE Latin1_General_100_BIN2<>N'PAIPOC'
 OR COALESCE(CONVERT(varchar(30),CONNECTIONPROPERTY('net_transport')),'')<>'Shared memory'
 OR CONVERT(varchar(20),DATABASEPROPERTYEX(DB_NAME(),'Status'))<>'ONLINE'
 OR COALESCE(IS_SRVROLEMEMBER('sysadmin'),0)<>1 OR ORIGINAL_LOGIN() LIKE N'%\PAIPOC[_]Test'
 THROW 52801,'Destino o identidad administrativa separados no confirmados.',1;
DECLARE @Action nvarchar(20)=TRY_CONVERT(nvarchar(20),SESSION_CONTEXT(N'pai.b8.action'));
DECLARE @Stage nvarchar(20)=TRY_CONVERT(nvarchar(20),SESSION_CONTEXT(N'pai.b8.stage'));
IF @Action IS NULL OR @Action COLLATE Latin1_General_100_BIN2 NOT IN(N'PREPARE',N'INSPECT',N'CLEANUP')
 OR DATALENGTH(@Action)<>14
 OR @Stage IS NULL OR @Stage COLLATE Latin1_General_100_BIN2 NOT IN(N'PARENTS',N'CREATED',N'UPDATED') OR DATALENGTH(@Stage)<>14
 THROW 52802,'Accion o etapa no confirmada.',1;
DECLARE @ExpectedApproval nvarchar(80)=CASE @Action WHEN N'PREPARE' THEN N'PREPARE_B8_SYNTHETIC_ONLY' WHEN N'INSPECT' THEN N'INSPECT_B8_ONLY' ELSE N'CLEAN_B8_SYNTHETIC_AUDIT_ONLY' END;
DECLARE @Approval nvarchar(4000)=TRY_CONVERT(nvarchar(4000),SESSION_CONTEXT(N'pai.b8.approval'));
IF @Approval IS NULL OR CONVERT(varbinary(max),@Approval)<>CONVERT(varbinary(max),@ExpectedApproval)
 OR (@Action<>N'INSPECT' AND COALESCE(TRY_CONVERT(int,SESSION_CONTEXT(N'pai.b8.host_stopped')),0)<>1)
 THROW 52803,'Falta aprobacion exacta o cierre del host.',1;
IF @Action=N'PREPARE' AND @Stage<>N'PARENTS' THROW 52804,'PREPARE no reconstruye resultados HTTP.',1;
DECLARE @Tenant uniqueidentifier='9c6cb0e9-1c0e-4137-ac54-6ba138984ef2';
DECLARE @RawActor nvarchar(4000)=TRY_CONVERT(nvarchar(4000),SESSION_CONTEXT(N'pai.b8.validated_object_id'));
DECLARE @Actor uniqueidentifier=TRY_CONVERT(uniqueidentifier,@RawActor);
DECLARE @RawFrom nvarchar(4000)=TRY_CONVERT(nvarchar(4000),SESSION_CONTEXT(N'pai.b8.valid_from'));
DECLARE @RawUntil nvarchar(4000)=TRY_CONVERT(nvarchar(4000),SESSION_CONTEXT(N'pai.b8.valid_until'));
DECLARE @From datetime2(3)=TRY_CONVERT(datetime2(3),@RawFrom,126),@Until datetime2(3)=TRY_CONVERT(datetime2(3),@RawUntil,126);
IF @Actor IS NULL OR @Actor='00000000-0000-0000-0000-000000000000' OR @RawActor IS NULL OR DATALENGTH(@RawActor)<>72
 OR CONVERT(varbinary(max),@RawActor)<>CONVERT(varbinary(max),LOWER(CONVERT(nvarchar(36),@Actor)))
 OR @From IS NULL OR @Until IS NULL OR NOT(@From<@Until) OR DATEDIFF_BIG(millisecond,@From,@Until)>3600000
 OR CONVERT(varbinary(max),@RawFrom)<>CONVERT(varbinary(max),CONVERT(nvarchar(23),@From,126)+N'Z')
 OR CONVERT(varbinary(max),@RawUntil)<>CONVERT(varbinary(max),CONVERT(nvarchar(23),@Until,126)+N'Z')
 THROW 52805,'Identidad privada o ventana originales no confirmadas.',1;
IF @Action=N'PREPARE' AND NOT(@From<SYSUTCDATETIME() AND SYSUTCDATETIME()<@Until) THROW 52806,'Ventana no vigente.',1;
DECLARE @RawReportId nvarchar(4000)=TRY_CONVERT(nvarchar(4000),SESSION_CONTEXT(N'pai.b8.report_id'));
DECLARE @ReportId varchar(64)=TRY_CONVERT(varchar(64),@RawReportId);
DECLARE @V1 nvarchar(4000)=TRY_CONVERT(nvarchar(4000),SESSION_CONTEXT(N'pai.b8.created_version'));
DECLARE @V2 nvarchar(4000)=TRY_CONVERT(nvarchar(4000),SESSION_CONTEXT(N'pai.b8.updated_version'));
DECLARE @N int=CASE @Stage WHEN N'PARENTS' THEN 0 WHEN N'CREATED' THEN 1 ELSE 2 END;
IF @N>0 AND (@ReportId IS NULL OR DATALENGTH(@RawReportId) NOT BETWEEN 2 AND 128 OR CONVERT(varbinary(max),@RawReportId)<>CONVERT(varbinary(max),CONVERT(nvarchar(64),@ReportId)) OR DATALENGTH(@ReportId) NOT BETWEEN 1 AND 64 OR @ReportId COLLATE Latin1_General_100_BIN2 LIKE '%[^A-Za-z0-9._-]%'
 OR LEFT(@ReportId,1) COLLATE Latin1_General_100_BIN2 NOT LIKE '[A-Za-z0-9]'
 OR @V1 IS NULL OR DATALENGTH(@V1)<>40 OR LEFT(@V1,4) COLLATE Latin1_General_100_BIN2<>N'rv1:'
 OR SUBSTRING(@V1,5,16) COLLATE Latin1_General_100_BIN2 LIKE '%[^0-9a-f]%')
 THROW 52807,'Falta recibo original de creacion SQL.',1;
IF @N=2 AND (@V2 IS NULL OR DATALENGTH(@V2)<>40 OR LEFT(@V2,4) COLLATE Latin1_General_100_BIN2<>N'rv1:'
 OR SUBSTRING(@V2,5,16) COLLATE Latin1_General_100_BIN2 LIKE '%[^0-9a-f]%' OR @V1=@V2)
 THROW 52808,'Falta version actualizada SQL distinta.',1;
DECLARE @ExpectedDigest nvarchar(4000)=TRY_CONVERT(nvarchar(4000),SESSION_CONTEXT(N'pai.b8.independent_sql_digest'));
IF @Action=N'CLEANUP' AND (@ExpectedDigest IS NULL OR DATALENGTH(@ExpectedDigest)<>128
 OR @ExpectedDigest COLLATE Latin1_General_100_BIN2 LIKE '%[^0-9a-f]%')
 THROW 52809,'Falta evidencia SQL independiente previa a eliminar auditoria sintetica.',1;
SET TRANSACTION ISOLATION LEVEL SERIALIZABLE;
BEGIN TRY
 BEGIN TRANSACTION;
 IF (SELECT COUNT(*) FROM pai_meta.SchemaMigrations)<>1 OR (SELECT COUNT(*) FROM pai_meta.SchemaMigrations WHERE MigrationId='0001_initial')<>1 OR OBJECT_ID(N'pai.ActivityGoals',N'U') IS NOT NULL
  THROW 52810,'Solo 0001 revisada; 0002 no autorizada.',1;
 DECLARE @Total bigint=0,@Ignored bigint;
 IF @Action=N'INSPECT' SELECT @Ignored=COUNT_BIG(*) FROM pai.InstitutionalUsers WITH(TABLOCK,HOLDLOCK);
 ELSE SELECT @Ignored=COUNT_BIG(*) FROM pai.InstitutionalUsers WITH(TABLOCKX,HOLDLOCK);
 SET @Total=@Total+@Ignored;
 IF @Action=N'INSPECT' SELECT @Ignored=COUNT_BIG(*) FROM pai.Dependencies WITH(TABLOCK,HOLDLOCK);
 ELSE SELECT @Ignored=COUNT_BIG(*) FROM pai.Dependencies WITH(TABLOCKX,HOLDLOCK);
 SET @Total=@Total+@Ignored;
 IF @Action=N'INSPECT' SELECT @Ignored=COUNT_BIG(*) FROM pai.Fichas WITH(TABLOCK,HOLDLOCK);
 ELSE SELECT @Ignored=COUNT_BIG(*) FROM pai.Fichas WITH(TABLOCKX,HOLDLOCK);
 SET @Total=@Total+@Ignored;
 IF @Action=N'INSPECT' SELECT @Ignored=COUNT_BIG(*) FROM pai.Activities WITH(TABLOCK,HOLDLOCK);
 ELSE SELECT @Ignored=COUNT_BIG(*) FROM pai.Activities WITH(TABLOCKX,HOLDLOCK);
 SET @Total=@Total+@Ignored;
 IF @Action=N'INSPECT' SELECT @Ignored=COUNT_BIG(*) FROM pai.AccessAssignments WITH(TABLOCK,HOLDLOCK);
 ELSE SELECT @Ignored=COUNT_BIG(*) FROM pai.AccessAssignments WITH(TABLOCKX,HOLDLOCK);
 SET @Total=@Total+@Ignored;
 IF @Action=N'INSPECT' SELECT @Ignored=COUNT_BIG(*) FROM pai.Reports WITH(TABLOCK,HOLDLOCK);
 ELSE SELECT @Ignored=COUNT_BIG(*) FROM pai.Reports WITH(TABLOCKX,HOLDLOCK);
 SET @Total=@Total+@Ignored;
 IF @Action=N'INSPECT' SELECT @Ignored=COUNT_BIG(*) FROM pai.AuditEvents WITH(TABLOCK,HOLDLOCK);
 ELSE SELECT @Ignored=COUNT_BIG(*) FROM pai.AuditEvents WITH(TABLOCKX,HOLDLOCK);
 SET @Total=@Total+@Ignored;
 IF @Action=N'INSPECT' SELECT @Ignored=COUNT_BIG(*) FROM pai.IdempotencyRecords WITH(TABLOCK,HOLDLOCK);
 ELSE SELECT @Ignored=COUNT_BIG(*) FROM pai.IdempotencyRecords WITH(TABLOCKX,HOLDLOCK);
 SET @Total=@Total+@Ignored;
 IF @Total=0 AND @Action=N'CLEANUP'
 BEGIN COMMIT TRANSACTION; SELECT 'ALREADY_EMPTY' AS Status,0 AS TotalRows; RETURN; END;
 IF @Total=0 AND @Action=N'PREPARE'
 BEGIN
  INSERT pai.InstitutionalUsers(Id,TenantId,DirectoryObjectId,Alias,Enabled) VALUES ('b8-20261028-r01-user',@Tenant,@Actor,N'Usuario de ensayo B8',CAST(1 AS bit));
  INSERT pai.Dependencies(Id,Label) VALUES ('b8-20261028-r01-dep',N'Dependencia sintetica B8');
  INSERT pai.Fichas(Id,DependencyId,CycleLabel) VALUES ('b8-20261028-r01-ficha','b8-20261028-r01-dep',N'Ciclo sintetico B8'),('b8-20261028-r01-denied','b8-20261028-r01-dep',N'Ciclo sintetico B8 negativo');
  INSERT pai.Activities(Id,FichaId,Description) VALUES ('b8-20261028-r01-activity','b8-20261028-r01-ficha',N'Actividad sintetica B8: á 😀');
  INSERT pai.AccessAssignments(Id,UserId,FichaId,Capability,Enabled,ValidFrom,ValidUntil) VALUES ('b8-20261028-r01-read','b8-20261028-r01-user','b8-20261028-r01-ficha','poc:read',CAST(1 AS bit),@From,@Until),('b8-20261028-r01-edit','b8-20261028-r01-user','b8-20261028-r01-ficha','poc:edit-report',CAST(1 AS bit),@From,@Until);
 END;
 IF (SELECT COUNT_BIG(*) FROM pai.InstitutionalUsers)<>1 OR EXISTS(SELECT CONVERT(varbinary(max),Id),TenantId,DirectoryObjectId,CONVERT(varbinary(max),Alias),Enabled FROM pai.InstitutionalUsers
  EXCEPT SELECT CONVERT(varbinary(max),Id),TenantId,DirectoryObjectId,CONVERT(varbinary(max),Alias),Enabled FROM (VALUES ('b8-20261028-r01-user',@Tenant,@Actor,N'Usuario de ensayo B8',CAST(1 AS bit))) AS expected(Id,TenantId,DirectoryObjectId,Alias,Enabled))
  THROW 52811,'Padres o asignaciones inesperados; no adoptar ni reparar.',1;
 IF (SELECT COUNT_BIG(*) FROM pai.Dependencies)<>1 OR EXISTS(SELECT CONVERT(varbinary(max),Id),CONVERT(varbinary(max),Label) FROM pai.Dependencies
  EXCEPT SELECT CONVERT(varbinary(max),Id),CONVERT(varbinary(max),Label) FROM (VALUES ('b8-20261028-r01-dep',N'Dependencia sintetica B8')) AS expected(Id,Label))
  THROW 52811,'Padres o asignaciones inesperados; no adoptar ni reparar.',1;
 IF (SELECT COUNT_BIG(*) FROM pai.Fichas)<>2 OR EXISTS(SELECT CONVERT(varbinary(max),Id),CONVERT(varbinary(max),DependencyId),CONVERT(varbinary(max),CycleLabel) FROM pai.Fichas
  EXCEPT SELECT CONVERT(varbinary(max),Id),CONVERT(varbinary(max),DependencyId),CONVERT(varbinary(max),CycleLabel) FROM (VALUES ('b8-20261028-r01-ficha','b8-20261028-r01-dep',N'Ciclo sintetico B8'),('b8-20261028-r01-denied','b8-20261028-r01-dep',N'Ciclo sintetico B8 negativo')) AS expected(Id,DependencyId,CycleLabel))
  THROW 52811,'Padres o asignaciones inesperados; no adoptar ni reparar.',1;
 IF (SELECT COUNT_BIG(*) FROM pai.Activities)<>1 OR EXISTS(SELECT CONVERT(varbinary(max),Id),CONVERT(varbinary(max),FichaId),CONVERT(varbinary(max),Description) FROM pai.Activities
  EXCEPT SELECT CONVERT(varbinary(max),Id),CONVERT(varbinary(max),FichaId),CONVERT(varbinary(max),Description) FROM (VALUES ('b8-20261028-r01-activity','b8-20261028-r01-ficha',N'Actividad sintetica B8: á 😀')) AS expected(Id,FichaId,Description))
  THROW 52811,'Padres o asignaciones inesperados; no adoptar ni reparar.',1;
 IF (SELECT COUNT_BIG(*) FROM pai.AccessAssignments)<>2 OR EXISTS(SELECT CONVERT(varbinary(max),Id),CONVERT(varbinary(max),UserId),CONVERT(varbinary(max),FichaId),CONVERT(varbinary(max),Capability),Enabled,ValidFrom,ValidUntil FROM pai.AccessAssignments
  EXCEPT SELECT CONVERT(varbinary(max),Id),CONVERT(varbinary(max),UserId),CONVERT(varbinary(max),FichaId),CONVERT(varbinary(max),Capability),Enabled,ValidFrom,ValidUntil FROM (VALUES ('b8-20261028-r01-read','b8-20261028-r01-user','b8-20261028-r01-ficha','poc:read',CAST(1 AS bit),@From,@Until),('b8-20261028-r01-edit','b8-20261028-r01-user','b8-20261028-r01-ficha','poc:edit-report',CAST(1 AS bit),@From,@Until)) AS expected(Id,UserId,FichaId,Capability,Enabled,ValidFrom,ValidUntil))
  THROW 52811,'Padres o asignaciones inesperados; no adoptar ni reparar.',1;
 IF (SELECT COUNT(*) FROM pai.Reports)<>CASE WHEN @N=0 THEN 0 ELSE 1 END
 OR (SELECT COUNT(*) FROM pai.AuditEvents)<>@N OR (SELECT COUNT(*) FROM pai.IdempotencyRecords)<>@N
 THROW 52812,'Resultados parciales o filas adicionales: conservar para revision.',1;
 DECLARE @CreateAudit varchar(64),@UpdateAudit varchar(64),@First nvarchar(max),@Last nvarchar(max);
 IF @N>0
 BEGIN
  DECLARE @CurrentVersion nvarchar(20)=CASE WHEN @N=1 THEN @V1 ELSE @V2 END;
  IF NOT EXISTS(SELECT 1 FROM pai.Reports WHERE Id=@ReportId AND ActivityId='b8-20261028-r01-activity'
   AND CONVERT(varbinary(max),PeriodKey)=CONVERT(varbinary(max),N'b8-periodo-sintetico') AND State='poc-draft'
   AND CreatedBy='b8-20261028-r01-user' AND UpdatedBy=CreatedBy AND RV=CONVERT(binary(8),SUBSTRING(@CurrentVersion,5,16),2)
   AND CreatedAt>@From AND CreatedAt<@Until AND UpdatedAt>=CreatedAt AND UpdatedAt<@Until
   AND CONVERT(varbinary(max),QuantityText)=CONVERT(varbinary(max),CASE WHEN @N=1 THEN '9007199254740993.000100' ELSE '9007199254740993.000200' END)
   AND CONVERT(varbinary(max),Narrative)=CONVERT(varbinary(max),CASE WHEN @N=1 THEN N'Borrador sintético B8: á 😀 漢字' ELSE N'Borrador sintético B8 modificado: á 😀 漢字' END))
   THROW 52813,'Reporte no corresponde al recibo/contenido/version del ensayo.',1;
  IF (SELECT COUNT(*) FROM pai.AuditEvents WHERE Action='poc:report-created' AND ActorId='b8-20261028-r01-user' AND BeforeJson IS NULL)<>1
   THROW 52814,'Auditoria de creacion no unica.',1;
  SELECT @CreateAudit=Id,@First=AfterJson FROM pai.AuditEvents WHERE Action='poc:report-created';
  SET @Last=@First;
  IF @N=2
  BEGIN
   IF (SELECT COUNT(*) FROM pai.AuditEvents WHERE Action='poc:report-updated' AND ActorId='b8-20261028-r01-user'
     AND CONVERT(varbinary(max),BeforeJson)=CONVERT(varbinary(max),@First))<>1
    THROW 52815,'Historia de modificacion no encadena el snapshot original.',1;
   SELECT @UpdateAudit=Id,@Last=AfterJson FROM pai.AuditEvents WHERE Action='poc:report-updated';
  END;
  DECLARE @Snapshots TABLE(Body nvarchar(max),ExpectedVersion nvarchar(20),Qty varchar(128),Narrative nvarchar(4000),ExpectedAt datetime2(3));
  INSERT @Snapshots SELECT @First,@V1,'9007199254740993.000100',N'Borrador sintético B8: á 😀 漢字',CreatedAt FROM pai.Reports;
  IF @N=2 INSERT @Snapshots SELECT @Last,@V2,'9007199254740993.000200',N'Borrador sintético B8 modificado: á 😀 漢字',UpdatedAt FROM pai.Reports;
  IF EXISTS(SELECT 1 FROM @Snapshots s CROSS JOIN pai.Reports r WHERE
   ISJSON(s.Body,OBJECT)<>1 OR (SELECT COUNT(*) FROM OPENJSON(s.Body))<>11
   OR EXISTS(SELECT 1 FROM OPENJSON(s.Body) j WHERE j.[type]<>1)
   OR (SELECT COUNT(DISTINCT j.[key] COLLATE Latin1_General_100_BIN2) FROM OPENJSON(s.Body) j)<>11
   OR EXISTS(SELECT 1 FROM OPENJSON(s.Body) j WHERE j.[key] COLLATE Latin1_General_100_BIN2 NOT IN(N'id',N'activityId',N'period',N'quantity',N'narrative',N'state',N'createdBy',N'createdAt',N'updatedBy',N'updatedAt',N'version'))
   OR NOT EXISTS(SELECT 1 WHERE JSON_VALUE(s.Body,'$.id') COLLATE Latin1_General_100_BIN2=@ReportId COLLATE Latin1_General_100_BIN2
    AND JSON_VALUE(s.Body,'$.activityId')=N'b8-20261028-r01-activity' AND JSON_VALUE(s.Body,'$.period')=N'b8-periodo-sintetico'
    AND JSON_VALUE(s.Body,'$.state')=N'poc-draft' AND JSON_VALUE(s.Body,'$.createdBy')=N'b8-20261028-r01-user'
    AND JSON_VALUE(s.Body,'$.updatedBy')=N'b8-20261028-r01-user'
    AND CONVERT(varbinary(max),JSON_VALUE(s.Body,'$.quantity'))=CONVERT(varbinary(max),CONVERT(nvarchar(128),s.Qty))
    AND CONVERT(varbinary(max),JSON_VALUE(s.Body,'$.narrative'))=CONVERT(varbinary(max),s.Narrative)
    AND JSON_VALUE(s.Body,'$.version') COLLATE Latin1_General_100_BIN2=s.ExpectedVersion COLLATE Latin1_General_100_BIN2
    AND CONVERT(varbinary(max),JSON_VALUE(s.Body,'$.createdAt'))=CONVERT(varbinary(max),CONVERT(nvarchar(23),r.CreatedAt,126)+N'Z')
    AND CONVERT(varbinary(max),JSON_VALUE(s.Body,'$.updatedAt'))=CONVERT(varbinary(max),CONVERT(nvarchar(23),s.ExpectedAt,126)+N'Z')))
   THROW 52816,'Snapshot historico incompleto o inconsistente.',1;
  IF NOT EXISTS(SELECT 1 FROM pai.AuditEvents a CROSS JOIN pai.Reports r WHERE a.Id=@CreateAudit AND a.OccurredAt=r.CreatedAt)
   OR (@N=2 AND NOT EXISTS(SELECT 1 FROM pai.AuditEvents a CROSS JOIN pai.Reports r WHERE a.Id=@UpdateAudit AND a.OccurredAt=r.UpdatedAt))
   THROW 52817,'Fechas de auditoria diferentes.',1;
  IF NOT EXISTS(SELECT 1 FROM pai.IdempotencyRecords i JOIN pai.AuditEvents a ON a.Id=i.OutcomeAuditEventId
   WHERE i.ActorId='b8-20261028-r01-user' AND i.Operation='poc:create-report' AND i.IdempotencyKey='b8:20261028:r01:create'
    AND i.State='poc:completed' AND i.OutcomeReportId=@ReportId AND a.Id=@CreateAudit
    AND i.CreatedAt=a.OccurredAt AND i.CompletedAt=a.OccurredAt AND CONVERT(varbinary(max),i.OutcomeReportJson)=CONVERT(varbinary(max),a.AfterJson))
   OR (@N=2 AND NOT EXISTS(SELECT 1 FROM pai.IdempotencyRecords i JOIN pai.AuditEvents a ON a.Id=i.OutcomeAuditEventId
    WHERE i.ActorId='b8-20261028-r01-user' AND i.Operation='poc:update-report' AND i.IdempotencyKey='b8:20261028:r01:update'
     AND i.State='poc:completed' AND i.OutcomeReportId=@ReportId AND a.Id=@UpdateAudit
     AND i.CreatedAt=a.OccurredAt AND i.CompletedAt=a.OccurredAt AND CONVERT(varbinary(max),i.OutcomeReportJson)=CONVERT(varbinary(max),a.AfterJson)))
   THROW 52818,'Idempotencia no conserva resultado y auditoria originales.',1;
 END;
 -- Digest SQL UTF-16LE: sin DirectoryObjectId/TenantId; no es el digest canonico UTF-8 del verificador JS.
 DECLARE @Evidence nvarchar(max),@Digest varchar(64);
 SELECT @Evidence=(SELECT
  (SELECT Id,Alias,Enabled,RV FROM pai.InstitutionalUsers ORDER BY Id FOR JSON PATH) AS users,
  (SELECT Id,Label,RV FROM pai.Dependencies ORDER BY Id FOR JSON PATH) AS dependencies,
  (SELECT Id,DependencyId,CycleLabel,RV FROM pai.Fichas ORDER BY Id FOR JSON PATH) AS fichas,
  (SELECT Id,FichaId,Description,RV,InsertionOrder FROM pai.Activities ORDER BY Id FOR JSON PATH) AS activities,
  (SELECT Id,UserId,FichaId,Capability,Enabled,ValidFrom,ValidUntil,RV,InsertionOrder FROM pai.AccessAssignments ORDER BY Id FOR JSON PATH) AS assignments,
  (SELECT Id,ActivityId,PeriodKey,QuantityText,Narrative,State,CreatedBy,CreatedAt,UpdatedBy,UpdatedAt,RV FROM pai.Reports ORDER BY Id FOR JSON PATH) AS reports,
  (SELECT Id,ActorId,OccurredAt,CorrelationId,Action,BeforeJson,AfterJson FROM pai.AuditEvents ORDER BY Id FOR JSON PATH) AS audit,
  (SELECT Id,ActorId,Operation,IdempotencyKey,RequestFingerprint,State,CreatedAt,CompletedAt,OutcomeReportId,OutcomeAuditEventId,OutcomeReportJson,RV FROM pai.IdempotencyRecords ORDER BY Id FOR JSON PATH) AS idempotency
  FOR JSON PATH,WITHOUT_ARRAY_WRAPPER);
 SET @Digest=LOWER(CONVERT(varchar(64),HASHBYTES('SHA2_256',@Evidence),2));
 IF @Action=N'CLEANUP'
 BEGIN
  IF CONVERT(varbinary(max),@ExpectedDigest)<>CONVERT(varbinary(max),CONVERT(nvarchar(64),@Digest)) THROW 52819,'Inventario cambio desde observacion independiente; no eliminar.',1;
  DELETE FROM pai.IdempotencyRecords WHERE ActorId='b8-20261028-r01-user' AND Operation IN('poc:create-report','poc:update-report') AND IdempotencyKey IN('b8:20261028:r01:create','b8:20261028:r01:update');
  DELETE FROM pai.AuditEvents WHERE Id IN(@CreateAudit,@UpdateAudit) AND ActorId='b8-20261028-r01-user';
  DELETE FROM pai.Reports WHERE Id=@ReportId AND ActivityId='b8-20261028-r01-activity';
  DELETE FROM pai.AccessAssignments WHERE Id IN('b8-20261028-r01-read','b8-20261028-r01-edit');
  DELETE FROM pai.Activities WHERE Id='b8-20261028-r01-activity';
  DELETE FROM pai.Fichas WHERE Id IN('b8-20261028-r01-ficha','b8-20261028-r01-denied');
  DELETE FROM pai.Dependencies WHERE Id='b8-20261028-r01-dep';
  DELETE FROM pai.InstitutionalUsers WHERE Id='b8-20261028-r01-user';
 END;
 COMMIT TRANSACTION;
 SELECT 'B8_INVENTORY_VERIFIED' AS Status,@Action AS Action,@Stage AS Stage,7+CASE WHEN @N=0 THEN 0 ELSE 1+2*@N END AS VerifiedRows,@Digest AS SqlInventorySha256;
END TRY
BEGIN CATCH
 IF XACT_STATE()<>0 ROLLBACK TRANSACTION;
 THROW;
END CATCH;
