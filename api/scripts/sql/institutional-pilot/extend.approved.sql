-- Exactly three approved application assignments. Separate administrative identity only.
-- No GRANT, migration, UPDATE, DELETE or functional report/document mutation.
SET NOCOUNT ON; SET XACT_ABORT ON;
IF @@TRANCOUNT<>1 OR DB_NAME()<>'pai_poc_dev'
 OR CONVERT(nvarchar(128),SERVERPROPERTY('InstanceName'))<>'PAIPOC'
 OR CONVERT(nvarchar(40),CONNECTIONPROPERTY('net_transport'))<>'Shared memory'
 OR ISNULL(IS_SRVROLEMEMBER('sysadmin'),0)<>1 OR ORIGINAL_LOGIN() LIKE N'%\PAIPOC[_]Test'
 OR @Approval<>'8cede038951490795d797018619aaffcdf95611440495b17d65a924ad24184e9'
 OR @From<>'2026-12-16T20:00:00.000Z' OR @Until<>'2026-12-17T23:00:00.000Z'
 OR ISJSON(@Configuration,OBJECT)<>1
 OR JSON_VALUE(@Configuration,'$.approvalReference')<>'6bdb330c2fb7faf273e084e5ab5673517db41acd7f769e26a97a1a194ef9d3cc'
 OR JSON_VALUE(@Configuration,'$.fichaId')<>'pilot-2027-t1-ficha'
 OR JSON_VALUE(@Configuration,'$.period')<>'2027-Q1'
 THROW 53010,'Exact approved extension and administrative target required.',1;
IF (SELECT COUNT(*) FROM OPENJSON(@Configuration,'$.bindings'))<>2
 OR (SELECT COUNT(*) FROM OPENJSON(@Configuration,'$.bindings') b JOIN pai.InstitutionalUsers u
 ON u.Id=JSON_VALUE(b.value,'$.userId') AND u.Enabled=1
 AND u.TenantId=TRY_CONVERT(uniqueidentifier,JSON_VALUE(b.value,'$.tenantId'))
 AND u.DirectoryObjectId=TRY_CONVERT(uniqueidentifier,JSON_VALUE(b.value,'$.objectId'))
 WHERE (u.Id='pilot-2027-t1-planeacion' AND JSON_VALUE(b.value,'$.role')='planeacion')
 OR (u.Id='pilot-2027-t1-gestor' AND JSON_VALUE(b.value,'$.role')='gestor'))<>2
 THROW 53011,'Existing validated identities do not match.',1;
IF EXISTS(SELECT 1 FROM pai.AccessAssignments WHERE Id IN('pilot-2027-t1-ext17-planeacion-read','pilot-2027-t1-ext17-gestor-read','pilot-2027-t1-ext17-gestor-edit'))
 THROW 53012,'Extension already present or inventory changed; do not repeat.',1;
INSERT pai.AccessAssignments(Id,UserId,FichaId,Capability,Enabled,ValidFrom,ValidUntil) VALUES
 ('pilot-2027-t1-ext17-planeacion-read','pilot-2027-t1-planeacion','pilot-2027-t1-ficha','poc:read',1,CONVERT(datetime2(3),@From,127),CONVERT(datetime2(3),@Until,127)),
 ('pilot-2027-t1-ext17-gestor-read','pilot-2027-t1-gestor','pilot-2027-t1-ficha','poc:read',1,CONVERT(datetime2(3),@From,127),CONVERT(datetime2(3),@Until,127)),
 ('pilot-2027-t1-ext17-gestor-edit','pilot-2027-t1-gestor','pilot-2027-t1-ficha','poc:edit-report',1,CONVERT(datetime2(3),@From,127),CONVERT(datetime2(3),@Until,127));
DECLARE @Inserted int=@@ROWCOUNT;
IF @Inserted<>3 THROW 53013,'Unexpected extension row count.',1;
SELECT @Inserted;
