-- Proposal only. Execute only in the independently approved disposable SQL instance.
SET NOCOUNT ON;
IF DB_NAME()=N'pai_poc_dev' OR DB_NAME() NOT LIKE N'pai[_]circuit[_]sandbox[_]%' OR CONVERT(nvarchar(128),SERVERPROPERTY('InstanceName'))=N'PAIPOC'
 THROW 54300,'Independent disposable instance required.',1;
IF ISNULL(CONVERT(nvarchar(128),SESSION_CONTEXT(N'pai.circuit.backup.approval')),N'')<>N'DISPOSABLE_BACKUP_REHEARSAL'
 THROW 54301,'Specific disposable backup rehearsal approval required.',1;
DECLARE @file nvarchar(4000)=TRY_CONVERT(nvarchar(4000),SESSION_CONTEXT(N'pai.circuit.backup.file'));
IF @file IS NULL OR @file NOT LIKE N'%circuit-sandbox%.bak' THROW 54302,'Reviewed sandbox backup path required.',1;
DECLARE @statement nvarchar(max)=N'BACKUP DATABASE '+QUOTENAME(DB_NAME())+N' TO DISK=@path WITH COPY_ONLY,CHECKSUM;';
EXEC sys.sp_executesql @statement,N'@path nvarchar(4000)',@file;
RESTORE VERIFYONLY FROM DISK=@file WITH CHECKSUM;
-- A real restore into another approved disposable database and DBCC CHECKDB must follow
-- using reviewed logical file names/paths. VERIFYONLY does not prove successful restoration.
