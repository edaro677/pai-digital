# Authorized operational release. Import and file review have no database side effects.
Import-Module (Join-Path $PSScriptRoot 'DocumentSqlTrial.psm1') -Force -DisableNameChecking
$script:ReleaseRoot=Split-Path $PSScriptRoot -Parent
$script:ExpectedPilot='dad3dfaa0050b52cbd68882d92704f6e22e5b7a5345e5e2945a5ce6ed70033e1'
function Assert-AutonomyCondition($Value,[string]$Code){if(-not $Value){throw $Code}}
function Assert-AutonomyFiles {
 $root=Join-Path $script:ReleaseRoot 'migrations/0004_formulation_autonomy'
 $manifest=Get-Content (Join-Path $root 'sha256.json') -Raw -Encoding UTF8|ConvertFrom-Json
 foreach($name in @('up.sql','verify.sql','down.sql')){Assert-AutonomyCondition ((Get-FileHash (Join-Path $root $name) -Algorithm SHA256).Hash.ToLowerInvariant() -ceq $manifest.$name) 'AUTONOMY_MANIFEST_CHANGED'}
 $permissionRoot=Join-Path $script:ReleaseRoot 'security/formulation-autonomy/r1';$permissions=Get-Content (Join-Path $permissionRoot 'authorization.proposed.json') -Raw -Encoding UTF8|ConvertFrom-Json
 Assert-AutonomyCondition ((Get-FileHash (Join-Path $permissionRoot 'grant.proposed.sql') -Algorithm SHA256).Hash.ToLowerInvariant() -ceq $permissions.grantSqlSha256) 'AUTONOMY_PERMISSION_PROPOSAL_CHANGED'
 return $manifest
}
function Invoke-AutonomySql($Connection,[string]$Sql,[hashtable]$Parameters=@{},[int]$OperationSeconds=10){
 Assert-AutonomyCondition ($OperationSeconds -in @(10,120)) 'UNREVIEWED_OPERATION_BUDGET'
 $cmd=$Connection.CreateCommand();$cmd.CommandText=$Sql;$cmd.CommandTimeout=$OperationSeconds;$reader=$null
 try{foreach($key in $Parameters.Keys){$text=[string]$Parameters[$key];$size=if($text.Length -le 4000){4000}else{-1};$p=$cmd.Parameters.Add('@'+$key,[Data.SqlDbType]::NVarChar,$size);$p.Value=$text};$reader=$cmd.ExecuteReader();$rows=@();do{while($reader.Read()){$row=@{};for($i=0;$i -lt $reader.FieldCount;$i++){$row[$reader.GetName($i)]=$reader.GetValue($i)};$rows+=,$row}}while($reader.NextResult());return ,$rows}finally{if($reader){$reader.Dispose()};$cmd.Dispose()}
}
function Open-AutonomySql([string]$Database){
 Assert-AutonomyCondition ($Database -cin @('master','pai_poc_dev','pai_poc_migration_test')) 'AUTONOMY_TARGET_REJECTED'
 $c=[Data.SqlClient.SqlConnection]::new('Data Source=lpc:.\PAIPOC;Initial Catalog='+$Database+';Integrated Security=True;Encrypt=True;TrustServerCertificate=True;Connect Timeout=5;Application Name=PAI-Autonomy-Release;Pooling=False')
 try{$c.Open();$r=(Invoke-AutonomySql $c "SELECT CASE WHEN SERVERPROPERTY('InstanceName')='PAIPOC' AND CONNECTIONPROPERTY('net_transport')='Shared memory' AND IS_SRVROLEMEMBER('sysadmin')=1 AND ORIGINAL_LOGIN() NOT LIKE N'%\PAIPOC[_]Test' AND @@TRANCOUNT=0 THEN 1 ELSE 0 END ok;")[0];Assert-AutonomyCondition ($r.ok -eq 1) 'SEPARATE_ADMINISTRATIVE_TARGET_REQUIRED';return $c}catch{$c.Dispose();throw}
}
function Assert-AutonomyAdmission($Connection){
 $r=(Invoke-AutonomySql $Connection 'SELECT process_physical_memory_low p,process_virtual_memory_low v FROM sys.dm_os_process_memory;')[0]
 Assert-AutonomyCondition (-not $r.p -and -not $r.v) 'SQL_MEMORY_PRESSURE'
 . (Join-Path $PSScriptRoot 'sql/r1-catalog-execution.ps1')
 $budget=Read-R1QueryMemoryBudget {param($name,$sql) Invoke-AutonomySql $Connection $sql}
 Assert-AutonomyCondition (Test-R1QueryMemoryBudget $budget) 'SQL_QUERY_MEMORY_NOT_READY'
 $busy=(Invoke-AutonomySql $Connection "SELECT (SELECT COUNT(*) FROM sys.dm_exec_requests r JOIN sys.dm_exec_sessions s ON s.session_id=r.session_id WHERE s.is_user_process=1 AND r.session_id<>@@SPID AND r.database_id=DB_ID('pai_poc_dev')) requests,(SELECT COUNT(*) FROM sys.dm_tran_session_transactions t JOIN sys.dm_tran_database_transactions d ON d.transaction_id=t.transaction_id WHERE d.database_id=DB_ID('pai_poc_dev') AND t.session_id<>@@SPID AND t.is_user_transaction=1) transactions;")[0]
 Assert-AutonomyCondition ($busy.requests -eq 0 -and $busy.transactions -eq 0) 'SOURCE_OPERATIONS_IN_PROGRESS'
}
function Get-AutonomyHistory($Connection){
 $rows=Invoke-AutonomySql $Connection "SELECT MigrationId,UpSha256,VerifySha256,DownSha256,CatalogSha256,CONVERT(varchar(33),AppliedAtUtc,126) applied FROM pai_meta.SchemaMigrations ORDER BY MigrationId;"
 return ,@($rows|ForEach-Object {[pscustomobject][ordered]@{id=$_.MigrationId;up=$_.UpSha256;verify=$_.VerifySha256;down=$_.DownSha256;catalog=$_.CatalogSha256;applied=$_.applied}})
}
function Assert-AutonomyPreserved($Connection,[string]$Expected=$script:ExpectedPilot){
 $i=Get-DocumentInventory $Connection
 Assert-AutonomyCondition ($i.total -eq 30 -and $i.digest -ceq $Expected) 'ORIGINAL_PILOT_INVENTORY_CHANGED'
 return $i
}
function Set-AutonomyMigrationContext($Connection,[string]$Database,$Manifest){
 foreach($pair in @(@('pai.migration.database',$Database),@('pai.migration.approval','FORMULATION_AUTONOMY_0004'),@('pai.migration.upSha256',$Manifest.'up.sql'),@('pai.migration.verifySha256',$Manifest.'verify.sql'),@('pai.migration.downSha256',$Manifest.'down.sql'))){Invoke-AutonomySql $Connection 'EXEC sys.sp_set_session_context @key=@k,@value=@v;' @{k=$pair[0];v=$pair[1]}|Out-Null}
}
function Test-AutonomyHistoryChain($History,[int]$Count){
 Assert-AutonomyCondition ($History.Count -eq $Count) 'UNEXPECTED_MIGRATION_COUNT'
 $names=@('0001_initial','0002_report_progress','0003_planning_review','0004_formulation_autonomy')
 for($i=0;$i -lt $Count;$i++){Assert-AutonomyCondition ($History[$i].id -ceq $names[$i]) 'MIGRATION_ORDER_CHANGED'}
 $initial=Get-Content (Join-Path $script:ReleaseRoot 'migrations/manifest.json') -Raw -Encoding UTF8|ConvertFrom-Json
 Assert-AutonomyCondition ($History[0].up -ceq $initial.files.'up.sql'.sha256 -and $History[0].verify -ceq $initial.files.'verify.sql'.sha256 -and $History[0].down -ceq $initial.files.'down.development.sql'.sha256) 'INITIAL_MIGRATION_HASH_CHANGED'
 foreach($name in @('0002_report_progress','0003_planning_review')){$m=Get-Content (Join-Path $script:ReleaseRoot ('migrations/'+$name+'/sha256.json')) -Raw -Encoding UTF8|ConvertFrom-Json;$row=@($History|Where-Object {$_.id -ceq $name})[0];Assert-AutonomyCondition ($row.up -ceq $m.'up.sql' -and $row.verify -ceq $m.'verify.sql' -and $row.down -ceq $m.'down.sql') 'HISTORICAL_MIGRATION_HASH_CHANGED'}
}
function Invoke-AutonomyApply {
 param([switch]$ExecutionAuthorized)
 $manifest=Assert-AutonomyFiles
 if(-not $ExecutionAuthorized){return [pscustomobject]@{status='FILES_VERIFIED';stage='AUTONOMY_APPLY';sqlConnections=0;writes=0}}
 $connection=$null;$stage='VERIFIED_BACKUP_AND_TRIAL';$dispatched=$false
 $result=[ordered]@{status='RUNNING';migration='0004_formulation_autonomy';dispatched=$false;independentlyVerified=$false;originalPilotPreserved=$false;functionalWrites=0;grants=0;automaticRetry=$false}
 try{
  $proof=Get-Content (Join-Path $script:ReleaseRoot '.test-tmp/autonomy-release/backup-trial-verified.json') -Raw -Encoding UTF8|ConvertFrom-Json
  Assert-AutonomyCondition ($proof.status -ceq 'OK' -and $proof.backupRecoverable -eq $true -and $proof.trialApplied -eq $true -and $proof.trialRemoved -eq $true -and $proof.originalPilotPreserved -eq $true -and $proof.originalDigest -ceq $script:ExpectedPilot -and $proof.backupPath -cmatch '^D:\\PAI\\SQLData\\Backup\\pai_poc_dev_pre0004_[0-9]{8}T[0-9]{6}_[a-f0-9]{12}\.bak$') 'VERIFIED_BACKUP_TRIAL_REQUIRED'
  foreach($name in @('up.sql','verify.sql','down.sql')){Assert-AutonomyCondition ($proof.manifest.$name -ceq $manifest.$name) 'REHEARSED_MANIFEST_CHANGED'}
  $stage='SOURCE_ADMISSION';$connection=Open-AutonomySql 'pai_poc_dev';Assert-AutonomyAdmission $connection;$before=Assert-AutonomyPreserved $connection;$history=Get-AutonomyHistory $connection;Test-AutonomyHistoryChain $history 3
  $header=Invoke-AutonomySql $connection 'RESTORE HEADERONLY FROM DISK=@path;' @{path=$proof.backupPath}
  Assert-AutonomyCondition ($header.Count -eq 1 -and [string]$header[0].BackupSetGUID -ceq $proof.backupSetGuid -and $header[0].DatabaseName -ceq 'pai_poc_dev' -and $header[0].HasBackupChecksums -eq $true -and $header[0].IsCopyOnly -eq $true -and $header[0].IsDamaged -eq $false) 'VERIFIED_BACKUP_IDENTITY_CHANGED'
  $stage='APPLY_0004';Set-AutonomyMigrationContext $connection 'pai_poc_dev' $manifest;Assert-AutonomyFiles|Out-Null;$dispatched=$true;$result.dispatched=$true
  Invoke-AutonomySql $connection (Get-Content (Join-Path $script:ReleaseRoot 'migrations/0004_formulation_autonomy/up.sql') -Raw -Encoding UTF8)|Out-Null
  $connection.Dispose();$connection=Open-AutonomySql 'pai_poc_dev';$stage='INDEPENDENT_VERIFY_0004'
  Invoke-AutonomySql $connection (Get-Content (Join-Path $script:ReleaseRoot 'migrations/0004_formulation_autonomy/verify.sql') -Raw -Encoding UTF8)|Out-Null
  $final=Assert-AutonomyPreserved $connection;$after=Get-AutonomyHistory $connection;Test-AutonomyHistoryChain $after 4
  Assert-AutonomyCondition (($after[0..2]|ConvertTo-Json -Compress) -ceq ($history|ConvertTo-Json -Compress)) 'ORIGINAL_MIGRATION_HISTORY_CHANGED'
  Assert-AutonomyCondition ($after[3].up -ceq $manifest.'up.sql' -and $after[3].verify -ceq $manifest.'verify.sql' -and $after[3].down -ceq $manifest.'down.sql') 'APPLIED_HISTORY_MANIFEST_DIFFERS'
  $rows=(Invoke-AutonomySql $connection 'SELECT (SELECT COUNT_BIG(*) FROM pai.PlanningFichaScopes)+(SELECT COUNT_BIG(*) FROM pai.PlanningFichaPortfolios) n;')[0].n;Assert-AutonomyCondition ($rows -eq 0) 'UNEXPECTED_AUTONOMY_FUNCTIONAL_ROWS'
  $result.status='OK';$result.independentlyVerified=$true;$result.originalPilotPreserved=$true;$result.rows=30;$result.originalDigest=$final.digest;$result.catalogSha256=$after[3].catalog;$result.backupPath=$proof.backupPath;$stage='AUTONOMY_MIGRATION_VERIFIED'
 }catch{$e=$_.Exception;while($e.InnerException){$e=$e.InnerException};$result.status='FAILED';$result.errorClass=$e.GetType().Name;$result.sqlNumber=$e.Number;$result.outcomeRequiresInspection=$dispatched;if($e.Message -cmatch '^[A-Z_0-9]+$'){$result.category=$e.Message}}
 finally{if($connection){$connection.Dispose()};$result.stage=$stage;$folder=Join-Path $script:ReleaseRoot '.test-tmp/autonomy-release';[IO.Directory]::CreateDirectory($folder)|Out-Null;$json=$result|ConvertTo-Json -Depth 10 -Compress;[IO.File]::WriteAllText((Join-Path $folder 'migration-last-result.json'),$json,[Text.UTF8Encoding]::new($false));if($result.status -ceq 'OK'){[IO.File]::WriteAllText((Join-Path $folder 'migration-verified.json'),$json,[Text.UTF8Encoding]::new($false))}}
 return [pscustomobject]$result
}
function Resume-AutonomyTrial {
 param([Parameter(Mandatory)][string]$ReceiptName,[switch]$ExecutionAuthorized)
 if(-not $ExecutionAuthorized){throw 'EXPLICIT_EXECUTION_REQUIRED'}
 if($ReceiptName -cnotmatch '^backup-trial-[0-9]{8}T[0-9]{6}_[a-f0-9]{12}\.json$'){throw 'EXACT_LOCAL_RECEIPT_REQUIRED'}
 $manifest=Assert-AutonomyFiles;$folder=Join-Path $script:ReleaseRoot '.test-tmp/autonomy-release';$proof=Get-Content (Join-Path $folder $ReceiptName) -Raw -Encoding UTF8|ConvertFrom-Json
 Assert-AutonomyCondition ($proof.status -ceq 'FAILED' -and $proof.stage -ceq 'ISOLATED_APPLY_0004' -and $proof.backupRecoverable -eq $true -and $proof.ownedIsolatedCopyRetained -eq $true -and $proof.productionMigrationApplied -eq $false) 'RECEIPT_NOT_RESUMABLE'
 $tag=$ReceiptName.Substring(13).Replace('.json','');$backup='D:\PAI\SQLData\Backup\pai_poc_dev_pre0004_'+$tag+'.bak';$data='D:\PAI\SQLData\Data\pai_poc_migration_test_'+$tag+'.mdf';$log='D:\PAI\SQLData\Logs\pai_poc_migration_test_'+$tag+'.ldf'
 Assert-AutonomyCondition ($proof.backupPath -ceq $backup) 'RECEIPT_BACKUP_PATH_CHANGED'
 foreach($name in @('verify.sql','down.sql')){Assert-AutonomyCondition ($proof.manifest.$name -ceq $manifest.$name) 'RESUME_MANIFEST_CHANGED'}
 if($proof.manifest.'up.sql' -cne $manifest.'up.sql'){
  $failure=Get-Content (Join-Path $folder 'resume-fk-collation-1757.json') -Raw -Encoding UTF8|ConvertFrom-Json
  Assert-AutonomyCondition ($failure.status -ceq 'FAILED' -and $failure.sqlNumber -eq 1757 -and $failure.stage -ceq 'RESUME_ISOLATED_APPLY_0004' -and $failure.resumedReceipt -ceq $ReceiptName) 'COMPATIBILITY_FIX_EVIDENCE_REQUIRED'
  $current=Get-Content (Join-Path $script:ReleaseRoot 'migrations/0004_formulation_autonomy/up.sql') -Raw -Encoding UTF8
  $original=$current.Replace('FichaId varchar(64) COLLATE Latin1_General_100_BIN2 NOT NULL','FichaId varchar(64) NOT NULL').Replace('CreatedBy varchar(64) COLLATE Latin1_General_100_BIN2 NOT NULL','CreatedBy varchar(64) NOT NULL')
  $sha=[Security.Cryptography.SHA256]::Create();try{$originalHash=[BitConverter]::ToString($sha.ComputeHash([Text.Encoding]::UTF8.GetBytes($original))).Replace('-','').ToLowerInvariant()}finally{$sha.Dispose()}
  Assert-AutonomyCondition ($originalHash -ceq $proof.manifest.'up.sql') 'UNREVIEWED_SCHEMA_CHANGE'
 }
 $source=$null;$master=$null;$copy=$null;$stage='RESUME_ADMISSION';$result=[ordered]@{status='RUNNING';backupPath=$backup;backupSetGuid=$proof.backupSetGuid;backupRecoverable=$true;trialApplied=$false;trialRemoved=$false;productionMigrationApplied=$false;originalPilotPreserved=$false;functionalWrites=0;automaticRetry=$false;manifest=$manifest;resumedReceipt=$ReceiptName}
 try{
  $source=Open-AutonomySql 'pai_poc_dev';Assert-AutonomyAdmission $source;$before=Assert-AutonomyPreserved $source;$history=Get-AutonomyHistory $source;Test-AutonomyHistoryChain $history 3
  $master=Open-AutonomySql 'master';$header=Invoke-AutonomySql $master 'RESTORE HEADERONLY FROM DISK=@path;' @{path=$backup}
  Assert-AutonomyCondition ($header.Count -eq 1 -and [string]$header[0].BackupSetGUID -ceq $proof.backupSetGuid -and $header[0].IsCopyOnly -eq $true -and $header[0].HasBackupChecksums -eq $true -and $header[0].IsDamaged -eq $false) 'RESUME_BACKUP_IDENTITY_CHANGED'
  $owned=(Invoke-AutonomySql $master "SELECT database_id,create_date FROM sys.databases WHERE name='pai_poc_migration_test';")[0]
  $copy=Open-AutonomySql 'pai_poc_migration_test';$paths=Invoke-AutonomySql $copy 'SELECT physical_name FROM sys.database_files;';Assert-AutonomyCondition ($paths.Count -eq 2 -and @($paths|Where-Object {$_.physical_name -cin @($data,$log)}).Count -eq 2) 'RESUME_OWNED_PATHS_CHANGED'
  $restored=Assert-AutonomyPreserved $copy;$h=Get-AutonomyHistory $copy;Test-AutonomyHistoryChain $h 3
  Assert-AutonomyCondition (($h|ConvertTo-Json -Compress) -ceq ($history|ConvertTo-Json -Compress)) 'RESUME_HISTORY_CHANGED'
  Assert-AutonomyCondition ((Invoke-AutonomySql $copy "SELECT CASE WHEN OBJECT_ID('pai.PlanningFichaScopes') IS NULL AND OBJECT_ID('pai.PlanningFichaPortfolios') IS NULL THEN 1 ELSE 0 END ok;")[0].ok -eq 1) 'RESUME_PARTIAL_SCHEMA_PRESENT'
  $stage='RESUME_ISOLATED_APPLY_0004';Set-AutonomyMigrationContext $copy 'pai_poc_migration_test' $manifest
  Invoke-AutonomySql $copy (Get-Content (Join-Path $script:ReleaseRoot 'migrations/0004_formulation_autonomy/up.sql') -Raw -Encoding UTF8)|Out-Null
  $copy.Dispose();$copy=Open-AutonomySql 'pai_poc_migration_test';$stage='RESUME_INDEPENDENT_VERIFY'
  Invoke-AutonomySql $copy (Get-Content (Join-Path $script:ReleaseRoot 'migrations/0004_formulation_autonomy/verify.sql') -Raw -Encoding UTF8)|Out-Null
  $after=Assert-AutonomyPreserved $copy;$afterHistory=Get-AutonomyHistory $copy;Test-AutonomyHistoryChain $afterHistory 4
  Assert-AutonomyCondition (($afterHistory[0..2]|ConvertTo-Json -Compress) -ceq ($history|ConvertTo-Json -Compress)) 'RESUME_ORIGINAL_HISTORY_CHANGED'
  Assert-AutonomyCondition ((Invoke-AutonomySql $copy 'SELECT (SELECT COUNT_BIG(*) FROM pai.PlanningFichaScopes)+(SELECT COUNT_BIG(*) FROM pai.PlanningFichaPortfolios) n;')[0].n -eq 0) 'RESUME_NEW_TABLES_NOT_EMPTY'
  $result.trialApplied=$true;$result.trialCatalog=$afterHistory[3].catalog;$copy.Dispose();$copy=$null
  $stage='RESUME_REMOVE_OWN_COPY';$now=(Invoke-AutonomySql $master "SELECT database_id,create_date FROM sys.databases WHERE name='pai_poc_migration_test';")[0]
  Assert-AutonomyCondition ($now.database_id -eq $owned.database_id -and $now.create_date -eq $owned.create_date) 'RESUME_DATABASE_OWNERSHIP_CHANGED'
  $paths=Invoke-AutonomySql $master "SELECT physical_name FROM sys.master_files WHERE database_id=DB_ID('pai_poc_migration_test');";Assert-AutonomyCondition ($paths.Count -eq 2 -and @($paths|Where-Object {$_.physical_name -cin @($data,$log)}).Count -eq 2) 'RESUME_DROP_PATHS_CHANGED'
  Invoke-AutonomySql $master 'DROP DATABASE [pai_poc_migration_test];'|Out-Null;$result.trialRemoved=$true
  $stage='RESUME_SOURCE_FINAL';$final=Assert-AutonomyPreserved $source;Assert-AutonomyCondition (((Get-AutonomyHistory $source)|ConvertTo-Json -Compress) -ceq ($history|ConvertTo-Json -Compress)) 'RESUME_SOURCE_HISTORY_CHANGED'
  $result.originalPilotPreserved=$true;$result.originalDigest=$final.digest;$result.status='OK';$stage='AUTONOMY_BACKUP_TRIAL_VERIFIED'
 }catch{$e=$_.Exception;while($e.InnerException){$e=$e.InnerException};$result.status='FAILED';$result.errorClass=$e.GetType().Name;$result.sqlNumber=$e.Number;if($e.Message -cmatch '^[A-Z_0-9]+$'){$result.category=$e.Message}}
 finally{foreach($c in @($copy,$source,$master)){if($c){$c.Dispose()}};$result.stage=$stage;$json=$result|ConvertTo-Json -Depth 12 -Compress;[IO.File]::WriteAllText((Join-Path $folder 'resume-last-result.json'),$json,[Text.UTF8Encoding]::new($false));if($result.status -ceq 'OK'){[IO.File]::WriteAllText((Join-Path $folder 'backup-trial-verified.json'),$json,[Text.UTF8Encoding]::new($false))}}
 return [pscustomobject]$result
}
function Invoke-AutonomyBackupTrial {
 param([switch]$ExecutionAuthorized)
 $manifest=Assert-AutonomyFiles
 if(-not $ExecutionAuthorized){return [pscustomobject]@{status='FILES_VERIFIED';stage='AUTONOMY_BACKUP_TRIAL';sqlConnections=0;writes=0}}
 $source=$null;$master=$null;$copy=$null;$stage='CONNECT';$restored=$false;$owned=$null
 $nonce=[DateTime]::UtcNow.ToString('yyyyMMddTHHmmss')+'_'+[Guid]::NewGuid().ToString('N').Substring(0,12)
 $backup='D:\PAI\SQLData\Backup\pai_poc_dev_pre0004_'+$nonce+'.bak';$data='D:\PAI\SQLData\Data\pai_poc_migration_test_'+$nonce+'.mdf';$log='D:\PAI\SQLData\Logs\pai_poc_migration_test_'+$nonce+'.ldf'
 $result=[ordered]@{status='RUNNING';stage=$stage;backupPath=$backup;backupRecoverable=$false;trialApplied=$false;trialRemoved=$false;productionMigrationApplied=$false;originalPilotPreserved=$false;functionalWrites=0;automaticRetry=$false;manifest=$manifest}
 try{
  $source=Open-AutonomySql 'pai_poc_dev';$stage='ADMISSION';Assert-AutonomyAdmission $source
  $before=Assert-AutonomyPreserved $source;$history=Get-AutonomyHistory $source;Test-AutonomyHistoryChain $history 3
  $master=Open-AutonomySql 'master';$stage='TARGET_AND_STORAGE'
  Assert-AutonomyCondition ((Invoke-AutonomySql $master "SELECT DB_ID('pai_poc_migration_test') id;")[0].id -is [DBNull]) 'ISOLATED_DATABASE_ALREADY_EXISTS'
  foreach($path in @($backup,$data,$log)){$exists=(Invoke-AutonomySql $master 'SELECT file_exists,file_is_a_directory,parent_directory_exists FROM sys.dm_os_file_exists(@path);' @{path=$path})[0];Assert-AutonomyCondition ($exists.file_exists -eq 0 -and $exists.file_is_a_directory -eq 0 -and $exists.parent_directory_exists -eq 1) 'BACKUP_PATH_COLLISION_OR_PARENT_MISSING'}
  $size=(Invoke-AutonomySql $source 'SELECT SUM(CONVERT(bigint,size))*8192 bytes FROM sys.database_files;')[0].bytes
  Assert-AutonomyCondition ((Get-PSDrive D).Free -gt 3*[long]$size+1GB) 'BACKUP_STORAGE_INSUFFICIENT'
  $stage='BACKUP_COPY_ONLY';Invoke-AutonomySql $master 'BACKUP DATABASE [pai_poc_dev] TO DISK=@path WITH COPY_ONLY,CHECKSUM,NOFORMAT,NOINIT,STOP_ON_ERROR;' @{path=$backup} 120|Out-Null
  $stage='BACKUP_VERIFY';Invoke-AutonomySql $master 'RESTORE VERIFYONLY FROM DISK=@path WITH CHECKSUM,STOP_ON_ERROR;' @{path=$backup} 120|Out-Null
  $header=Invoke-AutonomySql $master 'RESTORE HEADERONLY FROM DISK=@path;' @{path=$backup};Assert-AutonomyCondition ($header.Count -eq 1 -and $header[0].DatabaseName -ceq 'pai_poc_dev' -and $header[0].IsCopyOnly -eq $true -and $header[0].HasBackupChecksums -eq $true -and $header[0].IsDamaged -eq $false) 'BACKUP_HEADER_INCOMPATIBLE'
  $files=Invoke-AutonomySql $master 'RESTORE FILELISTONLY FROM DISK=@path;' @{path=$backup};Assert-AutonomyCondition ($files.Count -eq 2 -and @($files|Where-Object {$_.Type -ceq 'D'}).Count -eq 1 -and @($files|Where-Object {$_.Type -ceq 'L'}).Count -eq 1) 'BACKUP_FILELIST_INCOMPATIBLE'
  Assert-AutonomyAdmission $source;$stage='RESTORE_NEW_ISOLATED_COPY'
  Invoke-AutonomySql $master "IF DB_ID('pai_poc_migration_test') IS NOT NULL THROW 53140,'Restore target exists.',1; RESTORE DATABASE [pai_poc_migration_test] FROM DISK=@backup WITH FILE=1,CHECKSUM,STOP_ON_ERROR,RECOVERY,MOVE @logicalData TO @data,MOVE @logicalLog TO @log;" @{backup=$backup;logicalData=($files|Where-Object {$_.Type -ceq 'D'}).LogicalName;logicalLog=($files|Where-Object {$_.Type -ceq 'L'}).LogicalName;data=$data;log=$log} 120|Out-Null
  $owned=(Invoke-AutonomySql $master "SELECT database_id,create_date FROM sys.databases WHERE name='pai_poc_migration_test';")[0];$restored=$true;$copy=Open-AutonomySql 'pai_poc_migration_test'
  $physical=Invoke-AutonomySql $copy 'SELECT physical_name FROM sys.database_files;';Assert-AutonomyCondition ($physical.Count -eq 2 -and @($physical|Where-Object {$_.physical_name -cin @($data,$log)}).Count -eq 2) 'ISOLATED_FILE_OWNERSHIP_CHANGED'
  $stage='RESTORED_CHECKDB';$check=Invoke-AutonomySql $copy 'DBCC CHECKDB ([pai_poc_migration_test]) WITH NO_INFOMSGS,ALL_ERRORMSGS,TABLERESULTS;' @{} 120;Assert-AutonomyCondition ($check.Count -eq 0) 'RESTORED_CHECKDB_FAILED'
  $restoredInventory=Assert-AutonomyPreserved $copy;$restoredHistory=Get-AutonomyHistory $copy;Assert-AutonomyCondition (($restoredHistory|ConvertTo-Json -Compress) -ceq ($history|ConvertTo-Json -Compress)) 'RESTORED_HISTORY_DIFFERS'
  $result.backupRecoverable=$true;$result.backupSetGuid=[string]$header[0].BackupSetGUID;$stage='ISOLATED_APPLY_0004';Set-AutonomyMigrationContext $copy 'pai_poc_migration_test' $manifest
  Invoke-AutonomySql $copy (Get-Content (Join-Path $script:ReleaseRoot 'migrations/0004_formulation_autonomy/up.sql') -Raw -Encoding UTF8)|Out-Null
  $copy.Dispose();$copy=Open-AutonomySql 'pai_poc_migration_test';$stage='ISOLATED_INDEPENDENT_VERIFY'
  Invoke-AutonomySql $copy (Get-Content (Join-Path $script:ReleaseRoot 'migrations/0004_formulation_autonomy/verify.sql') -Raw -Encoding UTF8)|Out-Null
  $after=Assert-AutonomyPreserved $copy;$afterHistory=Get-AutonomyHistory $copy;Test-AutonomyHistoryChain $afterHistory 4
  Assert-AutonomyCondition (($afterHistory[0..2]|ConvertTo-Json -Compress) -ceq ($history|ConvertTo-Json -Compress)) 'ISOLATED_OLD_HISTORY_CHANGED'
  $empty=(Invoke-AutonomySql $copy 'SELECT (SELECT COUNT_BIG(*) FROM pai.PlanningFichaScopes)+(SELECT COUNT_BIG(*) FROM pai.PlanningFichaPortfolios) n;')[0].n;Assert-AutonomyCondition ($empty -eq 0) 'ISOLATED_FUNCTIONAL_ROWS_CREATED'
  $result.trialApplied=$true;$result.trialCatalog=$afterHistory[3].catalog;$copy.Dispose();$copy=$null;$stage='REMOVE_EXACT_OWN_ISOLATED_COPY'
  $current=(Invoke-AutonomySql $master "SELECT database_id,create_date FROM sys.databases WHERE name='pai_poc_migration_test';")[0];Assert-AutonomyCondition ($current.database_id -eq $owned.database_id -and $current.create_date -eq $owned.create_date) 'ISOLATED_DATABASE_OWNERSHIP_CHANGED'
  $paths=Invoke-AutonomySql $master "SELECT physical_name FROM sys.master_files WHERE database_id=DB_ID('pai_poc_migration_test');";Assert-AutonomyCondition ($paths.Count -eq 2 -and @($paths|Where-Object {$_.physical_name -cin @($data,$log)}).Count -eq 2) 'ISOLATED_PATHS_CHANGED'
  Invoke-AutonomySql $master 'DROP DATABASE [pai_poc_migration_test];'|Out-Null;$restored=$false;$result.trialRemoved=$true
  $stage='SOURCE_FINAL_PRESERVATION';$final=Assert-AutonomyPreserved $source;Assert-AutonomyCondition (((Get-AutonomyHistory $source)|ConvertTo-Json -Compress) -ceq ($history|ConvertTo-Json -Compress)) 'SOURCE_HISTORY_CHANGED'
  $result.originalPilotPreserved=$true;$result.originalDigest=$final.digest;$result.status='OK';$stage='AUTONOMY_BACKUP_TRIAL_VERIFIED'
 }catch{$e=$_.Exception;while($e.InnerException){$e=$e.InnerException};$result.status='FAILED';$result.errorClass=$e.GetType().Name;$result.sqlNumber=$e.Number;if($e.Message -cmatch '^[A-Z_0-9]+$'){$result.category=$e.Message};$result.ownedIsolatedCopyRetained=$restored}
 finally{foreach($c in @($copy,$source,$master)){if($c){$c.Dispose()}};$result.stage=$stage;$folder=Join-Path $script:ReleaseRoot '.test-tmp/autonomy-release';[IO.Directory]::CreateDirectory($folder)|Out-Null;$json=$result|ConvertTo-Json -Depth 12 -Compress;[IO.File]::WriteAllText((Join-Path $folder ('backup-trial-'+$nonce+'.json')),$json,[Text.UTF8Encoding]::new($false));if($result.status -ceq 'OK'){[IO.File]::WriteAllText((Join-Path $folder 'backup-trial-verified.json'),$json,[Text.UTF8Encoding]::new($false))}}
 return [pscustomobject]$result
}
Export-ModuleMember -Function Assert-AutonomyFiles,Invoke-AutonomySql,Open-AutonomySql,Assert-AutonomyAdmission,Get-AutonomyHistory,Assert-AutonomyPreserved,Set-AutonomyMigrationContext,Test-AutonomyHistoryChain,Invoke-AutonomyBackupTrial,Invoke-AutonomyApply,Resume-AutonomyTrial
