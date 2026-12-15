param([switch]$Apply)
# Schema-only operator entry. Never grants, performs functional DML, calls down, or restores development.
$ErrorActionPreference='Stop'
$api=Split-Path $PSScriptRoot -Parent;$root=Join-Path $api 'migrations'
$planning=Get-Content (Join-Path $root '0003_planning_review/sha256.json') -Raw -Encoding UTF8|ConvertFrom-Json
$progress=Get-Content (Join-Path $root '0002_report_progress/sha256.json') -Raw -Encoding UTF8|ConvertFrom-Json
$original=Get-Content (Join-Path $root 'manifest.json') -Raw -Encoding UTF8|ConvertFrom-Json
function Assert-Planning($Value,[string]$Code){if(-not $Value){throw $Code}}
function Verify-PlanningFiles {
 foreach($entry in $original.files.PSObject.Properties){Assert-Planning ((Get-FileHash (Join-Path $root $entry.Value.path) -Algorithm SHA256).Hash.ToLowerInvariant() -ceq $entry.Value.sha256) 'ORIGINAL_HASH_CHANGED'}
 foreach($file in @('up.sql','verify.sql','down.sql')){Assert-Planning ((Get-FileHash (Join-Path $root ('0002_report_progress/'+$file)) -Algorithm SHA256).Hash.ToLowerInvariant() -ceq $progress.$file) 'PROGRESS_HASH_CHANGED'}
 foreach($entry in $planning.PSObject.Properties){Assert-Planning ((Get-FileHash (Join-Path $root ('0003_planning_review/'+$entry.Name)) -Algorithm SHA256).Hash.ToLowerInvariant() -ceq $entry.Value) 'PLANNING_HASH_CHANGED'}
}
Verify-PlanningFiles
if(-not $Apply){[pscustomobject]@{status='FILES_VERIFIED';sqlConnections=0;applied=$false}|ConvertTo-Json -Compress;return}
. (Join-Path $PSScriptRoot 'b7-read-session.ps1') -Mode Check
. (Join-Path $PSScriptRoot 'sql/r1-catalog-execution.ps1')
$stage='EVIDENCE';$connection=$null;$dispatched=$false
$result=[ordered]@{status='RUNNING';migration='0003_planning_review';dispatched=$false;independentVerify=$false;grantsExecuted=0;functionalWrites=0;automaticRetry=$false;connectionsClosed=$false}
function Set-PlanningMigrationContext($Connection){foreach($pair in @(@('pai.migration.database','pai_poc_dev'),@('pai.migration.approval','LOCAL_PLANNING_0003'),@('pai.migration.upSha256',$planning.'up.sql'),@('pai.migration.verifySha256',$planning.'verify.sql'),@('pai.migration.downSha256',$planning.'down.sql'))){Invoke-B7Sql $Connection 'EXEC sys.sp_set_session_context @key=@key,@value=@value;' @{key=$pair[0];value=$pair[1]}|Out-Null}}
try{
 $proof=Get-Content (Join-Path $api '.test-tmp/planning-release/isolated-proof.json') -Raw -Encoding UTF8|ConvertFrom-Json
 $trialPath=Join-Path $api '.test-tmp/paso279/sqlclient-evidence.json'
 Assert-Planning ((Get-FileHash $trialPath -Algorithm SHA256).Hash.ToLowerInvariant() -ceq $proof.evidenceSha256) 'ISOLATED_EVIDENCE_CHANGED'
 $trial=Get-Content $trialPath -Raw -Encoding UTF8|ConvertFrom-Json
 Assert-Planning ($proof.status -ceq 'OK' -and $trial.status -ceq 'OK' -and $trial.databaseRemoved -eq $true -and $trial.productionDatabaseAccessed -eq $false -and $trial.planning0003.verified -eq $true -and $trial.planning0003.rollback -eq $true -and $trial.planning0003.downRejectedPopulated -eq $true -and $trial.planning0003.emptyDown -eq $true) 'ISOLATED_VALIDATION_INCOMPLETE'
 foreach($entry in $planning.PSObject.Properties){Assert-Planning ($proof.manifest.($entry.Name) -ceq $entry.Value) 'ISOLATED_MANIFEST_DIFFERS'}
 $backup=Get-Content (Join-Path $api '.test-tmp/planning-release/backup-evidence.json') -Raw -Encoding UTF8|ConvertFrom-Json
 Assert-Planning ($backup.status -ceq 'OK' -and $backup.backupRecoverable -eq $true -and $backup.restoreRemoved -eq $true -and $backup.checkdb -eq $true -and $backup.sourceUnchanged -eq $true -and $backup.connectionsClosed -eq $true -and $backup.backupPath -cmatch '^D:\\+PAI\\+SQLData\\+Backup\\+pai_poc_dev_0001_0002_20261214_[a-f0-9]{12}\.bak$') 'CURRENT_BACKUP_NOT_RECOVERABLE'
 $stage='TARGET_AND_ADMISSION';$connection=Open-B7Sql;Assert-B7Target $connection;Assert-B7NoInterference $connection
 $memory=(Invoke-B7Sql $connection 'SELECT process_physical_memory_low AS physicalLow,process_virtual_memory_low AS virtualLow FROM sys.dm_os_process_memory;')[0]
 Assert-Planning ($memory.physicalLow -eq $false -and $memory.virtualLow -eq $false) 'SQL_MEMORY_PRESSURE'
 $budget=Read-R1QueryMemoryBudget {param($name,$sql) Invoke-B7Sql $connection $sql};Assert-Planning (Test-R1QueryMemoryBudget $budget) 'QUERY_MEMORY_NOT_READY'
 $stage='CURRENT_SCHEMA'
 $before=Invoke-B7Sql $connection 'SELECT MigrationId,UpSha256,VerifySha256,DownSha256,CatalogSha256 FROM pai_meta.SchemaMigrations ORDER BY MigrationId;'
 Assert-Planning ($before.Count -eq 2 -and $before[0].MigrationId -ceq '0001_initial' -and $before[1].MigrationId -ceq '0002_report_progress' -and $before[0].UpSha256 -ceq $original.files.'up.sql'.sha256 -and $before[0].VerifySha256 -ceq $original.files.'verify.sql'.sha256 -and $before[0].DownSha256 -ceq $original.files.'down.development.sql'.sha256) 'ORIGINAL_HISTORY_MISMATCH'
 foreach($pair in @(@('pai.migration.database','pai_poc_dev'),@('pai.migration.upSha256',$progress.'up.sql'),@('pai.migration.verifySha256',$progress.'verify.sql'),@('pai.migration.downSha256',$progress.'down.sql'))){Invoke-B7Sql $connection 'EXEC sys.sp_set_session_context @key=@key,@value=@value;' @{key=$pair[0];value=$pair[1]}|Out-Null}
 $verified=Invoke-B7Sql $connection (Get-Content (Join-Path $root '0002_report_progress/verify.sql') -Raw -Encoding UTF8)
 Assert-Planning ($verified.Count -eq 1 -and $verified[0].CatalogSha256 -ceq $backup.sourceCatalog) 'CURRENT_CATALOG_DIFFERS_FROM_BACKUP'
 $partial=(Invoke-B7Sql $connection "SELECT CASE WHEN OBJECT_ID('pai.PlanningCatalogs') IS NULL AND OBJECT_ID('pai.PlanningReviews') IS NULL AND OBJECT_ID('pai.PlanningCommands') IS NULL AND OBJECT_ID('pai.PlanningPortfolios') IS NULL AND OBJECT_ID('pai.PlanningReportDetails') IS NULL THEN 0 ELSE 1 END AS partial;")[0]
 Assert-Planning ($partial.partial -eq 0) 'PARTIAL_OR_PREVIOUS_0003'
 $originalTables=@('InstitutionalUsers','Dependencies','Fichas','AccessAssignments','Activities','Reports','AuditEvents','IdempotencyRecords','ActivityGoals','ReportEvidence','ReportSubmissions','EvidenceVerifications')
 foreach($table in $originalTables){Assert-Planning ((Invoke-B7Sql $connection ('SELECT COUNT_BIG(*) AS n FROM pai.['+$table+'];'))[0].n -eq 0) 'UNEXPECTED_FUNCTIONAL_ROWS'}
 $stage='BACKUP_IDENTITY'
 $header=Invoke-B7Sql $connection 'RESTORE HEADERONLY FROM DISK=@backup;' @{backup=$backup.backupPath}
 Assert-Planning ($header.Count -eq 1 -and [string]$header[0].BackupSetGUID -ceq $backup.backupSetGuid -and $header[0].DatabaseName -ceq 'pai_poc_dev' -and $header[0].IsCopyOnly -eq $true -and $header[0].HasBackupChecksums -eq $true -and $header[0].IsDamaged -eq $false) 'BACKUP_IDENTITY_CHANGED'
 Set-PlanningMigrationContext $connection;Verify-PlanningFiles;Assert-B7NoInterference $connection
 $stage='APPLY_0003';$dispatched=$true;$result.dispatched=$true
 Invoke-B7Sql $connection (Get-Content (Join-Path $root '0003_planning_review/up.sql') -Raw -Encoding UTF8)|Out-Null
 $connection.Dispose();$connection=$null
 $stage='INDEPENDENT_VERIFY';$connection=Open-B7Sql;Assert-B7Target $connection;Set-PlanningMigrationContext $connection
 $verified=Invoke-B7Sql $connection (Get-Content (Join-Path $root '0003_planning_review/verify.sql') -Raw -Encoding UTF8)
 Assert-Planning ($verified.Count -eq 1 -and $verified[0].MigrationId -ceq '0003_planning_review') 'INDEPENDENT_VERIFY_FAILED'
 $after=Invoke-B7Sql $connection 'SELECT MigrationId,UpSha256,VerifySha256,DownSha256,CatalogSha256 FROM pai_meta.SchemaMigrations ORDER BY MigrationId;'
 Assert-Planning ($after.Count -eq 3 -and ($after[0..1]|ConvertTo-Json -Depth 8 -Compress) -ceq ($before|ConvertTo-Json -Depth 8 -Compress)) 'PREVIOUS_HISTORY_CHANGED'
 foreach($table in @($originalTables)+@('PlanningCatalogs','PlanningReviews','PlanningCommands','PlanningPortfolios','PlanningReportDetails')){Assert-Planning ((Invoke-B7Sql $connection ('SELECT COUNT_BIG(*) AS n FROM pai.['+$table+'];'))[0].n -eq 0) 'FINAL_INVENTORY_CHANGED'}
 Assert-B7NoInterference $connection
 $result.status='OK';$result.stage='PLANNING_MIGRATION_VERIFIED';$result.independentVerify=$true;$result.catalogSha256=$verified[0].CatalogSha256;$result.emptyFunctionalTables=17;$result.history=@($after|ForEach-Object {$_.MigrationId});$result.backupPath=$backup.backupPath
}catch{
 $failure=$_.Exception;while($failure.InnerException){$failure=$failure.InnerException}
 $result.status='FAILED';$result.stage=$stage;$result.errorClass=$failure.GetType().Name;$result.sqlNumber=$failure.Number;$result.outcomeRequiresInspection=$dispatched
 if($failure.Message -cmatch '^[A-Z][A-Z0-9_]{1,100}$'){$result.category=$failure.Message}
}finally{
 if($connection){$connection.Dispose()};$result.connectionsClosed=$true
 $folder=Join-Path $api '.test-tmp/planning-release';[IO.Directory]::CreateDirectory($folder)|Out-Null
 $json=$result|ConvertTo-Json -Depth 12 -Compress;[IO.File]::WriteAllText((Join-Path $folder 'migration-evidence.json'),$json,[Text.UTF8Encoding]::new($false));$json
}
if($result.status -cne 'OK'){exit 1}
