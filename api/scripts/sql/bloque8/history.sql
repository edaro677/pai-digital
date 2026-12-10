-- PREPARADO, NO EJECUTADO. Historial observador; no publica un endpoint /audit.
SET NOCOUNT ON;
DECLARE @Isolated bit=0;
IF DB_NAME() COLLATE Latin1_General_100_BIN2=N'pai_poc_b9_draft_test'
 AND CONVERT(varbinary(max),COALESCE(TRY_CONVERT(nvarchar(4000),SESSION_CONTEXT(N'pai.b9.isolated_approval')),N''))=CONVERT(varbinary(max),N'B9_DISPOSABLE_ONLY')
 AND EXISTS(SELECT 1 FROM sys.extended_properties WHERE class=0 AND name=N'pai.b9.owner'
  AND CONVERT(varbinary(max),CONVERT(nvarchar(128),value))=CONVERT(varbinary(max),TRY_CONVERT(nvarchar(128),SESSION_CONTEXT(N'pai.b9.owner'))))
 SET @Isolated=1;
IF (DB_NAME() COLLATE Latin1_General_100_BIN2<>N'pai_poc_dev' AND @Isolated<>1) OR COALESCE(CONVERT(nvarchar(128),SERVERPROPERTY('InstanceName')),N'')<>N'PAIPOC'
 OR COALESCE(CONVERT(varchar(30),CONNECTIONPROPERTY('net_transport')),'')<>'Shared memory'
 OR COALESCE(IS_SRVROLEMEMBER('sysadmin'),0)<>1 OR ORIGINAL_LOGIN() LIKE N'%\PAIPOC[_]Test'
 THROW 52820,'Observador local separado no confirmado.',1;
IF CONVERT(varbinary(max),COALESCE(CONVERT(nvarchar(4000),SESSION_CONTEXT(N'pai.b8.approval')),N''))<>CONVERT(varbinary(max),N'READ_B8_HISTORY_ONLY')
 THROW 52821,'Falta aprobacion de consulta historica.',1;
DECLARE @ReportId nvarchar(4000)=TRY_CONVERT(nvarchar(4000),SESSION_CONTEXT(N'pai.b8.report_id'));
IF @ReportId IS NULL OR DATALENGTH(@ReportId) NOT BETWEEN 2 AND 128
 OR CONVERT(varbinary(max),@ReportId)<>CONVERT(varbinary(max),CONVERT(nvarchar(64),CONVERT(varchar(64),@ReportId)))
 OR CONVERT(varchar(64),@ReportId) COLLATE Latin1_General_100_BIN2 LIKE '%[^A-Za-z0-9._-]%'
 OR LEFT(CONVERT(varchar(64),@ReportId),1) COLLATE Latin1_General_100_BIN2 NOT LIKE '[A-Za-z0-9]'
 THROW 52822,'Falta recibo verificado.',1;
IF NOT EXISTS(SELECT 1 FROM pai.Reports WHERE Id=@ReportId AND ActivityId='b8-20261028-r01-activity'
 AND PeriodKey=N'b8-periodo-sintetico' AND CreatedBy='b8-20261028-r01-user')
 THROW 52823,'Reporte ajeno al ensayo.',1;
SELECT a.Action,CONVERT(nvarchar(23),a.OccurredAt,126)+N'Z' AS OccurredAtUtc,
 JSON_VALUE(a.BeforeJson,'$.version') AS BeforeVersion,
 JSON_VALUE(a.AfterJson,'$.version') AS AfterVersion,
 LOWER(CONVERT(varchar(64),HASHBYTES('SHA2_256',a.AfterJson),2)) AS AfterSqlSha256
FROM pai.AuditEvents a JOIN pai.IdempotencyRecords i ON i.OutcomeAuditEventId=a.Id
WHERE i.ActorId='b8-20261028-r01-user' AND i.OutcomeReportId=@ReportId AND i.State='poc:completed'
 AND ((i.Operation='poc:create-report' AND i.IdempotencyKey='b8:20261028:r01:create' AND a.Action='poc:report-created')
 OR (i.Operation='poc:update-report' AND i.IdempotencyKey='b8:20261028:r01:update' AND a.Action='poc:report-updated'))
 AND a.ActorId=i.ActorId AND JSON_VALUE(a.AfterJson,'$.id')=@ReportId
ORDER BY CASE a.Action WHEN 'poc:report-created' THEN 0 ELSE 1 END,a.Id;
