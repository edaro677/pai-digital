param([switch]$Run)
# Current 0001+0002 protection, separate from the immutable pre-0002 backup procedure.
$ErrorActionPreference='Stop'
$api=Split-Path $PSScriptRoot -Parent
$migrationRoot=Join-Path $api 'migrations'
$manifest=Get-Content (Join-Path $migrationRoot '0002_report_progress/sha256.json') -Raw -Encoding UTF8|ConvertFrom-Json
foreach($file in @('up.sql','verify.sql','down.sql')){if((Get-FileHash (Join-Path $migrationRoot ('0002_report_progress/'+$file)) -Algorithm SHA256).Hash.ToLowerInvariant() -cne $manifest.$file){throw 'HISTORICAL_MANIFEST_CHANGED'}}
if(-not $Run){[pscustomobject]@{status='PREPARED';source='pai_poc_dev';restore='pai_poc_restore_test';sqlConnections=0;backupExecuted=$false}|ConvertTo-Json -Compress;return}
. (Join-Path $PSScriptRoot 'b7-read-session.ps1') -Mode Check
. (Join-Path $PSScriptRoot 'sql/r1-catalog-execution.ps1')
$nonce='20261214_'+[Guid]::NewGuid().ToString('N').Substring(0,12)
$backup='D:\PAI\SQLData\Backup\pai_poc_dev_0001_0002_'+$nonce+'.bak'
$data='D:\PAI\SQLData\Data\pai_poc_restore_test_'+$nonce+'.mdf'
$log='D:\PAI\SQLData\Logs\pai_poc_restore_test_'+$nonce+'.ldf'
$stage='CONNECT';$source=$null;$master=$null;$copy=$null;$owned=$null
$result=[ordered]@{status='RUNNING';backupPath=$backup;backupRecoverable=$false;backupRetained=$true;restoreCreated=$false;restoreRemoved=$false;sameVolumeRisk=$true;sourceUnchanged=$false;connectionsClosed=$false}
function Assert-Current($Value,[string]$Code){if(-not $Value){throw $Code}}
function Open-Current([string]$Database){
 Assert-Current ($Database -cin @('master','pai_poc_dev','pai_poc_restore_test')) 'UNEXPECTED_BACKUP_DATABASE'
 $c=[Data.SqlClient.SqlConnection]::new('Data Source=lpc:.\PAIPOC;Initial Catalog='+$Database+';Integrated Security=True;Encrypt=True;TrustServerCertificate=True;Connect Timeout=5;Application Name=PAI-Current-Backup;Pooling=False')
 try{$c.Open();return $c}catch{$c.Dispose();throw}
}
function Current-Contexts($Connection){foreach($pair in @(@('pai.migration.database','pai_poc_dev'),@('pai.migration.upSha256',$manifest.'up.sql'),@('pai.migration.verifySha256',$manifest.'verify.sql'),@('pai.migration.downSha256',$manifest.'down.sql'))){Invoke-B7Sql $Connection 'EXEC sys.sp_set_session_context @key=@key,@value=@value;' @{key=$pair[0];value=$pair[1]}|Out-Null}}
function Current-Snapshot($Connection,[switch]$Restored){
 if(-not $Restored){Current-Contexts $Connection;$verify=Invoke-B7Sql $Connection (Get-Content (Join-Path $migrationRoot '0002_report_progress/verify.sql') -Raw -Encoding UTF8);$hash=$verify[0].CatalogSha256}
 else{
  # Exact catalog expression from the pinned historical verifier, only SELECT/SET.
  # Its destination guard is not rewritten or executed against a different target.
  $body=Get-Content (Join-Path $migrationRoot '0002_report_progress/verify.sql') -Raw -Encoding UTF8
  $part=[regex]::Match($body,'(?s)DECLARE @Catalog nvarchar\(max\), @CatalogHash varchar\(64\);.*?SET @CatalogHash=LOWER\(CONVERT\(varchar\(64\),HASHBYTES\(''SHA2_256'',@Catalog\),2\)\);')
  Assert-Current ($part.Success -and $part.Value -cnotmatch '\b(INSERT|UPDATE|DELETE|EXEC|CREATE|DROP|ALTER)\b') 'CATALOG_EXPRESSION_CHANGED'
  $hash=(Invoke-B7Sql $Connection ($part.Value+' SELECT @CatalogHash AS hash;'))[0].hash
 }
 $history=Invoke-B7Sql $Connection 'SELECT MigrationId,UpSha256,VerifySha256,DownSha256,CatalogSha256 FROM pai_meta.SchemaMigrations ORDER BY MigrationId;'
 Assert-Current ($history.Count -eq 2 -and $history[0].MigrationId -ceq '0001_initial' -and $history[1].MigrationId -ceq '0002_report_progress' -and $history[1].UpSha256 -ceq $manifest.'up.sql' -and $history[1].VerifySha256 -ceq $manifest.'verify.sql' -and $history[1].DownSha256 -ceq $manifest.'down.sql' -and $history[1].CatalogSha256 -ceq $hash) 'SOURCE_OR_RESTORED_HISTORY_CHANGED'
 $counts=[ordered]@{}
 foreach($table in @('InstitutionalUsers','Dependencies','Fichas','AccessAssignments','Activities','Reports','AuditEvents','IdempotencyRecords','ActivityGoals','ReportEvidence','ReportSubmissions','EvidenceVerifications')){$counts[$table]=[long](Invoke-B7Sql $Connection ('SELECT COUNT_BIG(*) AS n FROM pai.['+$table+'];'))[0].n}
 Assert-Current (@($counts.Values|Where-Object {$_ -ne 0}).Count -eq 0) 'UNEXPECTED_FUNCTIONAL_ROWS'
 return [ordered]@{catalog=$hash;history=$history;counts=$counts}
}
try{
 $source=Open-Current 'pai_poc_dev';Assert-B7Target $source;Assert-B7NoInterference $source
 $stage='MEMORY_AND_STORAGE'
 $memory=(Invoke-B7Sql $source 'SELECT process_physical_memory_low AS physicalLow,process_virtual_memory_low AS virtualLow FROM sys.dm_os_process_memory;')[0]
 Assert-Current ($memory.physicalLow -eq $false -and $memory.virtualLow -eq $false) 'SQL_MEMORY_PRESSURE'
 $budget=Read-R1QueryMemoryBudget {param($name,$sql) Invoke-B7Sql $source $sql};Assert-Current (Test-R1QueryMemoryBudget $budget) 'QUERY_MEMORY_NOT_READY'
 $files=Invoke-B7Sql $source 'SELECT SUM(CONVERT(bigint,size))*8192 AS bytes FROM sys.database_files;'
 Assert-Current ((Get-PSDrive -Name D).Free -gt (3*[long]$files[0].bytes+1GB)) 'INSUFFICIENT_STORAGE'
 $stage='PATHS_AND_COLLISIONS';$master=Open-Current 'master';Assert-Current ((Invoke-B7Sql $master "SELECT CASE WHEN DB_ID('pai_poc_restore_test') IS NULL THEN 0 ELSE 1 END AS existing;")[0].existing -eq 0) 'RESTORE_DATABASE_ALREADY_EXISTS'
 foreach($path in @($backup,$data,$log)){$r=(Invoke-B7Sql $master 'SELECT file_exists,file_is_a_directory,parent_directory_exists FROM sys.dm_os_file_exists(@path);' @{path=$path})[0];Assert-Current ($r.file_exists -eq 0 -and $r.file_is_a_directory -eq 0 -and $r.parent_directory_exists -eq 1) 'PATH_COLLISION_OR_UNVERIFIED'}
 $stage='SOURCE_CATALOG';$initial=Current-Snapshot $source;$result.sourceCatalog=$initial.catalog
 $stage='BACKUP_COPY_ONLY';Invoke-B7Sql $master 'BACKUP DATABASE [pai_poc_dev] TO DISK=@path WITH COPY_ONLY,CHECKSUM,NOFORMAT,NOINIT,STOP_ON_ERROR;' @{path=$backup}|Out-Null
 $stage='VERIFY_BACKUP';Invoke-B7Sql $master 'RESTORE VERIFYONLY FROM DISK=@path WITH CHECKSUM,STOP_ON_ERROR;' @{path=$backup}|Out-Null
 $header=Invoke-B7Sql $master 'RESTORE HEADERONLY FROM DISK=@path;' @{path=$backup}
 Assert-Current ($header.Count -eq 1 -and $header[0].DatabaseName -ceq 'pai_poc_dev' -and $header[0].BackupType -eq 1 -and $header[0].Position -eq 1 -and $header[0].IsCopyOnly -eq $true -and $header[0].HasBackupChecksums -eq $true -and $header[0].IsDamaged -eq $false) 'BACKUP_HEADER_MISMATCH'
 $filelist=Invoke-B7Sql $master 'RESTORE FILELISTONLY FROM DISK=@path;' @{path=$backup}
 Assert-Current ($filelist.Count -eq 2 -and @($filelist|Where-Object {$_.Type -ceq 'D'}).Count -eq 1 -and @($filelist|Where-Object {$_.Type -ceq 'L'}).Count -eq 1) 'BACKUP_FILELIST_MISMATCH'
 $result.backupSetGuid=[string]$header[0].BackupSetGUID
 $stage='RESTORE_ISOLATED';$logicalData=($filelist|Where-Object {$_.Type -ceq 'D'}).LogicalName;$logicalLog=($filelist|Where-Object {$_.Type -ceq 'L'}).LogicalName
 Invoke-B7Sql $master "IF DB_ID('pai_poc_restore_test') IS NOT NULL THROW 52310,'Restore target already exists.',1; RESTORE DATABASE [pai_poc_restore_test] FROM DISK=@backup WITH FILE=1,CHECKSUM,STOP_ON_ERROR,RECOVERY,MOVE @logicalData TO @data,MOVE @logicalLog TO @log;" @{backup=$backup;logicalData=$logicalData;logicalLog=$logicalLog;data=$data;log=$log}|Out-Null
 $owned=(Invoke-B7Sql $master "SELECT database_id,create_date FROM sys.databases WHERE name='pai_poc_restore_test';")[0];$result.restoreCreated=$true
 $copy=Open-Current 'pai_poc_restore_test'
 $physical=Invoke-B7Sql $copy 'SELECT physical_name FROM sys.database_files;'
 Assert-Current ($physical.Count -eq 2 -and @($physical|Where-Object {$_.physical_name -cin @($data,$log)}).Count -eq 2) 'RESTORED_FILE_IDENTITY_MISMATCH'
 $stage='CHECKDB';$check=Invoke-B7Sql $copy 'DBCC CHECKDB ([pai_poc_restore_test]) WITH NO_INFOMSGS,ALL_ERRORMSGS,TABLERESULTS;';Assert-Current ($check.Count -eq 0) 'CHECKDB_REPORTED_ERRORS';$result.checkdb=$true
 $stage='RESTORED_CATALOG';$restored=Current-Snapshot $copy -Restored;Assert-Current (($restored|ConvertTo-Json -Depth 10 -Compress) -ceq ($initial|ConvertTo-Json -Depth 10 -Compress)) 'RESTORED_SCHEMA_OR_INVENTORY_MISMATCH'
 $result.backupRecoverable=$true;$copy.Dispose();$copy=$null
 $stage='REMOVE_OWN_RESTORE'
 $now=(Invoke-B7Sql $master "SELECT database_id,create_date FROM sys.databases WHERE name='pai_poc_restore_test';")[0]
 Assert-Current ($now.database_id -eq $owned.database_id -and $now.create_date -eq $owned.create_date) 'RESTORE_OWNERSHIP_CHANGED'
 Invoke-B7Sql $master 'DROP DATABASE [pai_poc_restore_test];'|Out-Null
 Assert-Current ((Invoke-B7Sql $master "SELECT CASE WHEN DB_ID('pai_poc_restore_test') IS NULL THEN 0 ELSE 1 END AS remaining;")[0].remaining -eq 0) 'RESTORE_DROP_NOT_CONFIRMED';$result.restoreRemoved=$true
 $stage='SOURCE_FINAL';$final=Current-Snapshot $source;Assert-Current (($final|ConvertTo-Json -Depth 10 -Compress) -ceq ($initial|ConvertTo-Json -Depth 10 -Compress)) 'SOURCE_CHANGED';Assert-B7NoInterference $source;$result.sourceUnchanged=$true
 try{$result.backupBytes=(Get-Item -LiteralPath $backup).Length}catch{$result.backupBytes=$null}
 $result.status='OK';$result.stage='CURRENT_BACKUP_RECOVERABLE'
}catch{
 $failure=$_.Exception;while($failure.InnerException){$failure=$failure.InnerException}
 $result.status='FAILED';$result.stage=$stage;$result.errorClass=$failure.GetType().Name;$result.sqlNumber=$failure.Number;if($failure.Message -cmatch '^[A-Z][A-Z0-9_]{1,100}$'){$result.category=$failure.Message}
}finally{
 foreach($connection in @($copy,$source,$master)){if($connection){$connection.Dispose()}};$result.connectionsClosed=$true
 $folder=Join-Path $api '.test-tmp/planning-release';[IO.Directory]::CreateDirectory($folder)|Out-Null
 $json=$result|ConvertTo-Json -Depth 12 -Compress
 [IO.File]::WriteAllText((Join-Path $folder 'backup-evidence.json'),$json,[Text.UTF8Encoding]::new($false));[IO.File]::WriteAllText((Join-Path $folder ('backup-'+$nonce+'.json')),$json,[Text.UTF8Encoding]::new($false))
 $json
}
if($result.status -cne 'OK'){exit 1}
