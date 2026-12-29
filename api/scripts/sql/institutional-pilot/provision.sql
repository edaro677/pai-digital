-- Prepared only. Administrative transaction, approved private plan and empty initial inventory required.
-- Never run from the runtime principal; no GRANT, migration, UPDATE or DELETE.
SET NOCOUNT ON; SET XACT_ABORT ON;
IF @@TRANCOUNT<>1 OR DB_NAME()<>'pai_poc_dev'
 OR CONVERT(nvarchar(128),SERVERPROPERTY('InstanceName'))<>'PAIPOC'
 OR CONVERT(nvarchar(40),CONNECTIONPROPERTY('net_transport'))<>'Shared memory'
 OR ISNULL(IS_SRVROLEMEMBER('sysadmin'),0)<>1
 OR ORIGINAL_LOGIN() LIKE N'%\PAIPOC[_]Test'
 OR ISJSON(@Plan,OBJECT)<>1 OR JSON_VALUE(@Plan,'$.activation')<>'false'
 OR JSON_VALUE(@Plan,'$.totalRows')<>'13'
 OR JSON_VALUE(@Plan,'$.configuration.period')<>'2027-Q1'
 OR JSON_VALUE(@Plan,'$.configuration.fichaId')<>'pilot-2027-t1-ficha'
 OR JSON_VALUE(@Plan,'$.configuration.goalId')<>'pilot-2027-t1-meta'
 THROW 52900,'Piloto aprobado y destino exacto requeridos.',1;
IF (SELECT COUNT(*) FROM OPENJSON(@Plan,'$.users'))<>2
 OR (SELECT COUNT(DISTINCT JSON_VALUE(value,'$.objectId')) FROM OPENJSON(@Plan,'$.users'))<>2
 OR (SELECT COUNT(*) FROM OPENJSON(@Plan,'$.configuration.activityIds'))<>2
 THROW 52901,'Inventario privado incompatible.',1;
INSERT pai.InstitutionalUsers(Id,TenantId,DirectoryObjectId,Alias,Enabled)
 SELECT JSON_VALUE(value,'$.id'),CONVERT(uniqueidentifier,JSON_VALUE(value,'$.tenantId')),
 CONVERT(uniqueidentifier,JSON_VALUE(value,'$.objectId')),JSON_VALUE(value,'$.alias'),1 FROM OPENJSON(@Plan,'$.users');
INSERT pai.Dependencies(Id,Label) VALUES(JSON_VALUE(@Plan,'$.dependency.id'),JSON_VALUE(@Plan,'$.dependency.label'));
INSERT pai.Fichas(Id,DependencyId,CycleLabel) VALUES(JSON_VALUE(@Plan,'$.configuration.fichaId'),JSON_VALUE(@Plan,'$.dependency.id'),JSON_VALUE(@Plan,'$.cycleLabel'));
INSERT pai.Activities(Id,FichaId,Description)
 SELECT value,JSON_VALUE(@Plan,'$.configuration.fichaId'),N'Actividad estratégica sintética '+CONVERT(nvarchar(8),CONVERT(int,[key])+1)+N' del piloto' FROM OPENJSON(@Plan,'$.configuration.activityIds');
INSERT pai.AccessAssignments(Id,UserId,FichaId,Capability,Enabled,ValidFrom,ValidUntil)
 SELECT JSON_VALUE(value,'$.id')+'-read',JSON_VALUE(value,'$.id'),JSON_VALUE(@Plan,'$.configuration.fichaId'),'poc:read',1,
 CONVERT(datetime2(3),JSON_VALUE(@Plan,'$.configuration.validFrom'),127),CONVERT(datetime2(3),JSON_VALUE(@Plan,'$.configuration.validUntil'),127) FROM OPENJSON(@Plan,'$.users');
INSERT pai.AccessAssignments(Id,UserId,FichaId,Capability,Enabled,ValidFrom,ValidUntil)
 SELECT JSON_VALUE(value,'$.id')+'-edit',JSON_VALUE(value,'$.id'),JSON_VALUE(@Plan,'$.configuration.fichaId'),'poc:edit-report',1,
 CONVERT(datetime2(3),JSON_VALUE(@Plan,'$.configuration.validFrom'),127),CONVERT(datetime2(3),JSON_VALUE(@Plan,'$.configuration.validUntil'),127) FROM OPENJSON(@Plan,'$.users') WHERE JSON_VALUE(value,'$.role')='gestor';
IF @@ROWCOUNT<>1 THROW 52902,'Gestor único requerido.',1;
INSERT pai.ActivityGoals(ActivityId,GoalId) SELECT value,JSON_VALUE(@Plan,'$.configuration.goalId') FROM OPENJSON(@Plan,'$.configuration.activityIds');
INSERT pai.PlanningCatalogs(FichaId,PlanYear,DocumentJson) VALUES(JSON_VALUE(@Plan,'$.configuration.fichaId'),2027,JSON_QUERY(@Plan,'$.catalog'));
INSERT pai.PlanningPortfolios(PlanYear,ConfigurationJson) VALUES(2027,JSON_QUERY(@Plan,'$.portfolio'));
SELECT 13 PreparedRows;
