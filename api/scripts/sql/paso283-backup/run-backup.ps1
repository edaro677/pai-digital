# Operator-only Paso 284. Fixed targets; no migrations and no automatic retries.
param([switch]$Run)
$ErrorActionPreference='Stop'
if(-not $Run){[pscustomobject]@{status='FAILED';category='EXPLICIT_BACKUP_AUTHORIZATION_REQUIRED';sqlConnections=0}|ConvertTo-Json -Compress;exit 1}
if($PSVersionTable.PSVersion.Major -lt 7){[pscustomobject]@{status='FAILED';category='POWERSHELL7_REQUIRED';sqlConnections=0}|ConvertTo-Json -Compress;exit 1}
. (Join-Path $PSScriptRoot '../../../tests/helpers/migration-sqlclient.ps1')
$migrationRoot=[IO.Path]::GetFullPath((Join-Path $PSScriptRoot '../../../migrations'))
$evidenceDirectory=[IO.Path]::GetFullPath((Join-Path $PSScriptRoot '../../../.test-tmp/paso284'))
[IO.Directory]::CreateDirectory($evidenceDirectory)|Out-Null
$backupPath='D:\PAI\SQLData\Backup\pai_poc_dev_pre0002_p283_20261026_01.bak'
$dataPath='D:\PAI\SQLData\Data\pai_poc_restore_test_p283_20261026_01.mdf'
$logPath='D:\PAI\SQLData\Logs\pai_poc_restore_test_p283_20261026_01.ldf'
$source='pai_poc_dev';$copy='pai_poc_restore_test';$stage='MANIFESTS'
$started=[DateTime]::UtcNow;$runTag=$started.ToString('yyyyMMddTHHmmssfffZ')
$evidence=[ordered]@{status='RUNNING';startedAtUtc=$started.ToString('o');stages=@();backupPath=$backupPath;backupRecoverable=$false;restoreCreated=$false;restoreRemoved=$false;migration0002Executed=$false;preparation0002='blocked';connectionsClosed=$false}
$connection=$null;$manifests=$null
function Save-BackupEvidence {
 $json=$script:evidence|ConvertTo-Json -Depth 16
 [IO.File]::WriteAllText((Join-Path $script:evidenceDirectory ('evidence.'+$script:runTag+'.json')),$json,[Text.UTF8Encoding]::new($false))
 [IO.File]::WriteAllText((Join-Path $script:evidenceDirectory 'evidence.json'),$json,[Text.UTF8Encoding]::new($false))
}
function Assert-Backup($Condition,[string]$Code){if(-not $Condition){throw $Code}}
function Get-BackupFailure($Failure){$value=$Failure.Exception;$sqlFailure=$null;while($value){if($value -is [Data.SqlClient.SqlException]){$sqlFailure=$value};$last=$value;$value=$value.InnerException};if($sqlFailure){return $sqlFailure};return $last}
function Open-BackupConnection([string]$Database){
 Assert-Backup ($Database -cin @('master','pai_poc_dev','pai_poc_restore_test')) 'FORBIDDEN_DATABASE'
 $value=[Data.SqlClient.SqlConnection]::new('Data Source=lpc:.\PAIPOC;Initial Catalog='+$Database+';Integrated Security=True;Encrypt=True;TrustServerCertificate=True;Connect Timeout=5;Application Name=PAI-Paso284;Pooling=False')
 try{$value.Open();return $value}catch{$value.Dispose();throw}
}
function Read-BackupSql($Connection,[string]$Sql,[hashtable]$Parameters=@{},[int]$Timeout=10){
 $command=$Connection.CreateCommand();$command.CommandText=$Sql;$command.CommandTimeout=$Timeout
 foreach($name in $Parameters.Keys){$command.Parameters.Add((New-TrialSqlParameter $name $Parameters[$name]))|Out-Null}
 $reader=$null;$rows=[Collections.Generic.List[object]]::new()
 try{
  $reader=$command.ExecuteReader()
  do{while($reader.Read()){$row=[ordered]@{};for($i=0;$i -lt $reader.FieldCount;$i++){if($reader.IsDBNull($i)){$row[$reader.GetName($i)]=$null}else{$row[$reader.GetName($i)]=$reader.GetValue($i)}};$rows.Add([pscustomobject]$row)}}while($reader.NextResult())
 }finally{if($reader){$reader.Dispose()};$command.Dispose()}
 return $rows.ToArray()
}
function Set-BackupContext($Connection,[string]$Key,$Value){Read-BackupSql $Connection 'EXEC sys.sp_set_session_context @key=@key,@value=@value;' @{key=$Key;value=$Value}|Out-Null}
function Complete-BackupStage([string]$Name,[double]$Duration=0){$script:evidence.stages+=@{stage=$Name;status='OK';durationMs=[Math]::Round($Duration,2)};Save-BackupEvidence}
function Verify-BackupManifests {
 $original=Get-Content (Join-Path $migrationRoot 'manifest.json') -Raw -Encoding UTF8|ConvertFrom-Json
 foreach($file in $original.files.PSObject.Properties){Assert-Backup ((Get-TrialSha256 (Join-Path $migrationRoot $file.Value.path)) -ceq $file.Value.sha256) 'ORIGINAL_HASH_MISMATCH'}
 $r1=Get-Content (Join-Path $migrationRoot 'verifiers/0001_initial/r1/manifest.json') -Raw -Encoding UTF8|ConvertFrom-Json
 foreach($file in $r1.files.PSObject.Properties){Assert-Backup ((Get-TrialSha256 (Join-Path $migrationRoot ('verifiers/0001_initial/r1/'+$file.Value.path))) -ceq $file.Value.sha256) 'R1_HASH_MISMATCH'}
 $plan=Get-Content (Join-Path $PSScriptRoot 'sha256.json') -Raw -Encoding UTF8|ConvertFrom-Json
 Assert-Backup (@($plan.PSObject.Properties).Count -eq 5) 'UNEXPECTED_PLAN_FILES'
 foreach($file in $plan.PSObject.Properties){Assert-Backup ($file.Name -cin @('01_backup.sql','02_verify_backup.sql','03_restore_test.sql','04_check_restored.sql','05_cleanup_restore_test.sql')) 'UNEXPECTED_SQL_FILE';Assert-Backup ((Get-TrialSha256 (Join-Path $PSScriptRoot $file.Name)) -ceq $file.Value) 'BACKUP_PLAN_HASH_MISMATCH'}
 # Read bytes only. There is deliberately no invocation of migration 0002.
 $incremental=Get-Content (Join-Path $migrationRoot '0002_report_progress/sha256.json') -Raw -Encoding UTF8|ConvertFrom-Json
 foreach($name in @('up.sql','verify.sql','down.sql')){Assert-Backup ((Get-TrialSha256 (Join-Path $migrationRoot ('0002_report_progress/'+$name))) -ceq $incremental.$name) '0002_HASH_MISMATCH'}
 Assert-Backup ($incremental.'0001_initial/up.sql' -ceq $original.files.'up.sql'.sha256) '0002_DEPENDENCY_MISMATCH'
 return @{original=$original;r1=$r1;plan=$plan;incremental=$incremental}
}
function Get-SourceSnapshot([string]$Database){
 $observer=Open-BackupConnection $Database
 try{
  Set-BackupContext $observer 'pai.migration.database' $Database
  Set-BackupContext $observer 'pai.migration.approval' 'LOCAL_SYNTHETIC_ONLY'
  Set-BackupContext $observer 'pai.migration.upSha256' $manifests.original.files.'up.sql'.sha256
  Set-BackupContext $observer 'pai.migration.verifySha256' $manifests.original.files.'verify.sql'.sha256
  Set-BackupContext $observer 'pai.migration.downSha256' $manifests.original.files.'down.development.sql'.sha256
  Set-BackupContext $observer 'pai.verifier.revision' 'r1'
  Set-BackupContext $observer 'pai.verifier.verifySha256' $manifests.r1.files.'verify.sql'.sha256
  Set-BackupContext $observer 'pai.verifier.downSha256' $manifests.r1.files.'down.development.sql'.sha256
  $r1=Read-BackupSql $observer (Get-Content (Join-Path $migrationRoot 'verifiers/0001_initial/r1/verify.sql') -Raw -Encoding UTF8)
  Assert-Backup ($r1.Status -ceq 'verified' -and $r1.MigrationId -ceq '0001_initial') 'R1_FAILED'
  $history=@(Read-BackupSql $observer 'SELECT MigrationId,UpSha256,VerifySha256,DownSha256,CatalogSha256 FROM pai_meta.SchemaMigrations ORDER BY MigrationId;')
  Assert-Backup ($history.Count -eq 1 -and $history[0].MigrationId -ceq '0001_initial') 'UNEXPECTED_HISTORY'
  $counts=[ordered]@{}
  foreach($table in @('InstitutionalUsers','Dependencies','Fichas','AccessAssignments','Activities','Reports','AuditEvents','IdempotencyRecords')){$row=Read-BackupSql $observer ('SELECT COUNT_BIG(*) AS total FROM pai.'+$table+';');$counts[$table]=[long]$row.total}
  Assert-Backup (@($counts.Values|Where-Object {$_ -ne 0}).Count -eq 0) 'UNEXPECTED_FUNCTIONAL_DATA'
  $state=Read-BackupSql $observer "SELECT DB_NAME() AS name,CONVERT(nvarchar(40),DATABASEPROPERTYEX(DB_NAME(),'Status')) AS state,@@TRANCOUNT AS ownTransactions,(SELECT COUNT(DISTINCT t.session_id) FROM sys.dm_tran_database_transactions d JOIN sys.dm_tran_session_transactions t ON t.transaction_id=d.transaction_id WHERE d.database_id=DB_ID() AND t.is_user_transaction=1) AS userTransactions;"
  Assert-Backup ($state.name -ceq $Database -and $state.state -ceq 'ONLINE' -and $state.ownTransactions -eq 0 -and $state.userTransactions -eq 0) 'DATABASE_STATE_OR_TRANSACTIONS'
  return [ordered]@{state=$state.state;counts=$counts;history=$history[0];ownTransactions=0;userTransactions=0;r1='verified'}
 }finally{$observer.Dispose()}
}
function Invoke-BackupPhase([string]$Name,[string]$File,[string]$Approval){
 $script:stage=$Name
 Assert-Backup ($File -cin @('01_backup.sql','02_verify_backup.sql','03_restore_test.sql','04_check_restored.sql','05_cleanup_restore_test.sql')) 'UNEXPECTED_PHASE'
 Assert-Backup ((Get-TrialSha256 (Join-Path $PSScriptRoot $File)) -ceq $manifests.plan.$File) 'PLAN_CHANGED_AFTER_REVIEW'
 Set-BackupContext $connection 'pai.p283.approval' $Approval
 $clock=[Diagnostics.Stopwatch]::StartNew()
 $rows=Read-BackupSql $connection (Get-Content (Join-Path $PSScriptRoot $File) -Raw -Encoding UTF8) @{} 120
 $clock.Stop();Complete-BackupStage $Name $clock.Elapsed.TotalMilliseconds
 return $rows
}
try{
 $manifests=Verify-BackupManifests
 $evidence.manifest0002=@{verified=$true;up=$manifests.incremental.'up.sql';verify=$manifests.incremental.'verify.sql';down=$manifests.incremental.'down.sql'}
 Complete-BackupStage 'MANIFESTS'
 $stage='INSTANCE_AND_PERMISSIONS';$connection=Open-BackupConnection 'master'
 $expected=[Security.Principal.WindowsIdentity]::GetCurrent().Name
 $checks=Read-BackupSql $connection "SELECT CONVERT(nvarchar(128),SERVERPROPERTY('InstanceName')) AS instanceName,CONVERT(int,SERVERPROPERTY('ProductMajorVersion')) AS major,CASE WHEN CONVERT(nvarchar(128),SERVERPROPERTY('Edition')) LIKE N'%Developer%' THEN 1 ELSE 0 END AS developer,CONVERT(nvarchar(40),CONNECTIONPROPERTY('net_transport')) AS transport,CASE WHEN LOWER(ORIGINAL_LOGIN()) COLLATE Latin1_General_100_BIN2=LOWER(@expected) COLLATE Latin1_General_100_BIN2 AND ORIGINAL_LOGIN()=SUSER_SNAME() THEN 1 ELSE 0 END AS expectedIdentity,HAS_PERMS_BY_NAME(N'pai_poc_dev','DATABASE','BACKUP DATABASE') AS canBackup,HAS_PERMS_BY_NAME(NULL,NULL,'CREATE ANY DATABASE') AS canRestore,IS_MEMBER('db_owner') AS dbOwnerInMaster,DB_ID(N'pai_poc_restore_test') AS restoreExists;" @{expected=$expected}
 Assert-Backup ($checks.instanceName -ceq 'PAIPOC' -and $checks.major -eq 16 -and $checks.developer -eq 1 -and $checks.transport -ceq 'Shared memory' -and $checks.expectedIdentity -eq 1 -and $checks.canBackup -eq 1 -and $checks.canRestore -eq 1 -and $null -eq $checks.restoreExists) 'INSTANCE_IDENTITY_PERMISSIONS_OR_COLLISION'
 $evidence.identity=@{instance='PAIPOC';source=$source;expectedWindowsIdentity=$true;integrated=$true;transport='Shared memory';backupAndRestorePermissions=$true}
 Complete-BackupStage 'INSTANCE_AND_PERMISSIONS'
 $stage='MEMORY_AND_STORAGE'
 $memory=Read-BackupSql $connection 'SELECT p.process_physical_memory_low,p.process_virtual_memory_low,m.available_physical_memory_kb FROM sys.dm_os_process_memory p CROSS JOIN sys.dm_os_sys_memory m;'
 Assert-Backup ($null -eq (Get-TrialMemoryFailure $memory.process_physical_memory_low $memory.process_virtual_memory_low)) 'SQL_MEMORY_PRESSURE_OR_UNVERIFIED'
 $paths=Read-BackupSql $connection "SELECT CONVERT(nvarchar(4000),SERVERPROPERTY('InstanceDefaultBackupPath')) AS backupDirectory,CONVERT(nvarchar(4000),SERVERPROPERTY('InstanceDefaultDataPath')) AS dataDirectory,CONVERT(nvarchar(4000),SERVERPROPERTY('InstanceDefaultLogPath')) AS logDirectory;"
 Assert-Backup ($paths.backupDirectory.TrimEnd('\') -ieq 'D:\PAI\SQLData\Backup' -and $paths.dataDirectory.TrimEnd('\') -ieq 'D:\PAI\SQLData\Data' -and $paths.logDirectory.TrimEnd('\') -ieq 'D:\PAI\SQLData\Logs') 'UNEXPECTED_PATH_CONFIGURATION'
 $service=Read-BackupSql $connection "SELECT service_account FROM sys.dm_server_services WHERE servicename=N'SQL Server (PAIPOC)';"
 Assert-Backup ($service.service_account -ieq 'NT Service\MSSQL$PAIPOC') 'SERVICE_ACCOUNT_CHANGED'
 $fileRows=@(Read-BackupSql $connection "SELECT f.name,f.physical_name,f.type,CONVERT(bigint,f.size)*8192 AS allocatedBytes,v.volume_mount_point,v.available_bytes FROM sys.master_files f CROSS APPLY sys.dm_os_volume_stats(f.database_id,f.file_id) v WHERE f.database_id=DB_ID(N'pai_poc_dev') ORDER BY f.file_id;")
 Assert-Backup ($fileRows.Count -eq 2 -and $fileRows[0].name -ceq 'pai_poc_dev' -and $fileRows[1].name -ceq 'pai_poc_dev_log' -and $fileRows[0].physical_name -ine $dataPath -and $fileRows[1].physical_name -ine $logPath) 'UNEXPECTED_SOURCE_FILES'
 $allocated=($fileRows|Measure-Object allocatedBytes -Sum).Sum
 foreach($file in $fileRows){Assert-Backup ($file.volume_mount_point -ieq 'D:\' -and $file.available_bytes -gt (3*$allocated+1GB)) 'INSUFFICIENT_STORAGE'}
 $pathRows=@(Read-BackupSql $connection "SELECT 'backupDir' AS component,file_exists,file_is_a_directory,parent_directory_exists FROM sys.dm_os_file_exists(N'D:\PAI\SQLData\Backup') UNION ALL SELECT 'dataDir',file_exists,file_is_a_directory,parent_directory_exists FROM sys.dm_os_file_exists(N'D:\PAI\SQLData\Data') UNION ALL SELECT 'logDir',file_exists,file_is_a_directory,parent_directory_exists FROM sys.dm_os_file_exists(N'D:\PAI\SQLData\Logs') UNION ALL SELECT 'backup',file_exists,file_is_a_directory,parent_directory_exists FROM sys.dm_os_file_exists(@backup) UNION ALL SELECT 'data',file_exists,file_is_a_directory,parent_directory_exists FROM sys.dm_os_file_exists(@data) UNION ALL SELECT 'log',file_exists,file_is_a_directory,parent_directory_exists FROM sys.dm_os_file_exists(@log);" @{backup=$backupPath;data=$dataPath;log=$logPath})
 Assert-Backup ($pathRows.Count -eq 6) 'PATH_VISIBILITY_UNVERIFIED'
 foreach($row in $pathRows){if($row.component -like '*Dir'){Assert-Backup ($row.file_is_a_directory -eq 1) 'DIRECTORY_NOT_VISIBLE'}else{Assert-Backup ($row.file_exists -eq 0 -and $row.file_is_a_directory -eq 0 -and $row.parent_directory_exists -eq 1) 'FILE_COLLISION_OR_VISIBILITY'}}
 $evidence.resources=@{physicalMemoryAvailableKB=$memory.available_physical_memory_kb;memoryPressure=$false;drive='D:';freeBytes=$fileRows[0].available_bytes;sourceAllocatedBytes=$allocated}
 Complete-BackupStage 'MEMORY_AND_STORAGE'
 $stage='SOURCE_INITIAL_R1';$initial=Get-SourceSnapshot $source;$evidence.sourceInitial=$initial;Complete-BackupStage 'SOURCE_INITIAL_R1'
 $stage='NTFS_ASSESSMENT';$aclReadable=$true
 try{Import-Module (Join-Path $PSHOME 'Modules/Microsoft.PowerShell.Security/Microsoft.PowerShell.Security.psd1') -ErrorAction Stop;foreach($dir in @($paths.backupDirectory,$paths.dataDirectory,$paths.logDirectory)){Get-Acl -LiteralPath $dir -ErrorAction Stop|Out-Null}}catch{$aclReadable=$false}
 $evidence.serviceAccess=@{account='NT Service\MSSQL$PAIPOC';aclReadable=$aclReadable;method='Paso 284 authorized COPY_ONLY and isolated RESTORE, no pre-claim of effective writes';backupWriteDemonstrated=$false;restoreWriteDemonstrated=$false;backupReadDemonstrated=$false}
 Set-BackupContext $connection 'pai.p283.preflight_0001_verified' '1'
 # Explicitly authorized fallback, NOT a fictitious ntfs_access_verified result.
 Set-BackupContext $connection 'pai.p284.backup_access_probe_authorized' '1'
 Complete-BackupStage 'NTFS_ASSESSMENT'
 Invoke-BackupPhase 'BACKUP_COPY_ONLY' '01_backup.sql' 'P283_BACKUP_ONLY'|Out-Null
 $evidence.serviceAccess.backupWriteDemonstrated=$true
 $verified=@(Invoke-BackupPhase 'VERIFY_HEADER_FILELIST' '02_verify_backup.sql' 'P283_VERIFY_BACKUP_ONLY')
 $header=@($verified|Where-Object {$_.PSObject.Properties.Name -contains 'BackupType'})
 $files=@($verified|Where-Object {$_.PSObject.Properties.Name -contains 'LogicalName'})
 $stage='BACKUP_METADATA_VALIDATION'
 Assert-Backup ($header.Count -eq 1 -and $header[0].DatabaseName -ceq $source -and $header[0].BackupType -eq 1 -and $header[0].Position -eq 1 -and $header[0].IsCopyOnly -eq $true -and $header[0].HasBackupChecksums -eq $true -and $header[0].IsDamaged -eq $false) 'UNEXPECTED_BACKUP_HEADER'
 Assert-Backup ($files.Count -eq 2 -and @($files|Where-Object {$_.LogicalName -ceq 'pai_poc_dev' -and $_.Type -ceq 'D'}).Count -eq 1 -and @($files|Where-Object {$_.LogicalName -ceq 'pai_poc_dev_log' -and $_.Type -ceq 'L'}).Count -eq 1) 'UNEXPECTED_BACKUP_FILELIST'
 $evidence.backup=@{type='FULL COPY_ONLY';checksumVerified=$true;headerValidated=$true;fileListValidated=$true;logicalBytes=[long]$header[0].BackupSize;physicalBytes=$null;sha256=$null}
 try{$evidence.backup.physicalBytes=[IO.FileInfo]::new($backupPath).Length;$stream=[IO.File]::OpenRead($backupPath);$algorithm=[Security.Cryptography.SHA256]::Create();try{$evidence.backup.sha256=[BitConverter]::ToString($algorithm.ComputeHash($stream)).Replace('-','').ToLowerInvariant()}finally{$stream.Dispose();$algorithm.Dispose()}}catch{$evidence.backup.windowsReadAccess='not available; SQL checksum/read proof retained'}
 $evidence.serviceAccess.backupReadDemonstrated=$true
 Set-BackupContext $connection 'pai.p283.backup_verified' '1';Set-BackupContext $connection 'pai.p283.filelist_verified' '1'
 Set-BackupContext $connection 'pai.p284.restore_access_probe_authorized' '1'
 Complete-BackupStage 'BACKUP_METADATA_VALIDATION'
 $restored=@(Invoke-BackupPhase 'RESTORE_ISOLATED' '03_restore_test.sql' 'P283_RESTORE_TEST_ONLY')
 $proof=@($restored|Where-Object {$_.PSObject.Properties.Name -contains 'restoredDatabaseId'})
 Assert-Backup ($proof.Count -eq 1 -and $proof[0].restoredDatabaseId -gt 4) 'RESTORE_IDENTITY_NOT_CAPTURED'
 $evidence.restoreCreated=$true;$evidence.serviceAccess.restoreWriteDemonstrated=$true
 $evidence.restoreIdentity=@{database=$copy;id=$proof[0].restoredDatabaseId;created=$proof[0].restoredCreateDate;dataPath=$dataPath;logPath=$logPath}
 Save-BackupEvidence
 $checked=@(Invoke-BackupPhase 'CHECKDB_AND_RESTORED_COUNTS' '04_check_restored.sql' 'P283_CHECK_RESTORED_ONLY')
 $dbccErrors=@($checked|Where-Object {($_.PSObject.Properties.Name -contains 'Level' -and $_.Level -gt 10) -or ($_.PSObject.Properties.Name -contains 'Error' -and $_.Error -ne 0)})
 Assert-Backup ($dbccErrors.Count -eq 0) 'CHECKDB_ERRORS'
 $counts=@($checked|Where-Object {$_.PSObject.Properties.Name -contains 'tableName'})
 Assert-Backup ($counts.Count -eq 8 -and @($counts|Where-Object {$_.total -ne 0}).Count -eq 0) 'RESTORED_DATA_MISMATCH'
 $stage='RESTORED_INDEPENDENT_R1';$copyState=Get-SourceSnapshot $copy
 Assert-Backup (($copyState|ConvertTo-Json -Depth 10 -Compress) -ceq ($initial|ConvertTo-Json -Depth 10 -Compress)) 'RESTORED_CATALOG_OR_DATA_MISMATCH'
 $evidence.restored=@{checkdb='no errors';r1='verified';sourceCatalogAndDataMatch=$true;independentConnection=$true}
 Complete-BackupStage 'RESTORED_INDEPENDENT_R1'
 Set-BackupContext $connection 'pai.p283.restored_validation_passed' '1'
 Invoke-BackupPhase 'DROP_OWN_RESTORED_DATABASE' '05_cleanup_restore_test.sql' 'P283_DROP_RESTORE_TEST_ONLY'|Out-Null
 $evidence.restoreRemoved=$true
 $stage='SOURCE_FINAL_R1';$final=Get-SourceSnapshot $source
 Assert-Backup (($final|ConvertTo-Json -Depth 10 -Compress) -ceq ($initial|ConvertTo-Json -Depth 10 -Compress)) 'SOURCE_CHANGED'
 $presence=Read-BackupSql $connection "SELECT DB_ID(N'pai_poc_restore_test') AS remaining; SELECT file_exists FROM sys.dm_os_file_exists(@backup);" @{backup=$backupPath}
 Assert-Backup ($presence.Count -eq 2 -and $null -eq $presence[0].remaining -and $presence[1].file_exists -eq 1) 'CLEANUP_OR_BACKUP_RETENTION_UNVERIFIED'
 $evidence.sourceFinal=$final;$evidence.backupRecoverable=$true;$evidence.preparation0002='ready for separate authorization';$evidence.status='OK'
 Complete-BackupStage 'SOURCE_FINAL_R1'
}catch{
 $exception=Get-BackupFailure $_;$evidence.status='FAILED';$evidence.failure=@{stage=$stage;errorClass=$exception.GetType().Name;scriptLine=$_.InvocationInfo.ScriptLineNumber;sqlNumber=if($exception -is [Data.SqlClient.SqlException]){$exception.Number}else{$null};sqlLine=if($exception -is [Data.SqlClient.SqlException]){$exception.LineNumber}else{$null}}
 # Preserve .bak and any unvalidated/partial restore. Never improvise DROP or retry.
}finally{
 try{if($connection){$connection.Dispose()};$evidence.connectionsClosed=$true}catch{$evidence.connectionsClosed=$false;$evidence.status='FAILED'}
 $evidence.durationMs=[Math]::Round(([DateTime]::UtcNow-$started).TotalMilliseconds,2)
 Save-BackupEvidence
 $evidence|ConvertTo-Json -Depth 16 -Compress
}
if($evidence.status -ne 'OK'){exit 1};exit 0
