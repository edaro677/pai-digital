param([switch]$Apply,[switch]$AllowLowPhysicalMemory)
# Operator-only. Default checks files, never connects. No down/restore/grants.
$ErrorActionPreference='Stop'
Import-Module (Join-Path $PSHOME 'Modules/Microsoft.PowerShell.Utility/Microsoft.PowerShell.Utility.psd1') -ErrorAction Stop
$root=Join-Path $PSScriptRoot '../migrations'
$manifest=Get-Content (Join-Path $root '0002_report_progress/sha256.json') -Raw|ConvertFrom-Json
$stage='MANIFESTS';$connection=$null;$dispatched=$false
function Assert-Progress($condition,[string]$code){if(-not $condition){throw $code}}
try{
 foreach($file in @('up.sql','verify.sql','down.sql')){
  Assert-Progress ((Get-FileHash (Join-Path $root ('0002_report_progress/'+$file)) -Algorithm SHA256).Hash.ToLowerInvariant() -ceq $manifest.$file) 'MANIFEST_CHANGED'
 }
 Assert-Progress ((Get-FileHash (Join-Path $root '0001_initial/up.sql') -Algorithm SHA256).Hash.ToLowerInvariant() -ceq $manifest.'0001_initial/up.sql') 'INITIAL_CHANGED'
 if(-not $Apply){[pscustomobject]@{status='READY_FOR_PREFLIGHT';manifestsVerified=$true;sqlConnections=0;migrationDispatched=$false}|ConvertTo-Json -Compress;return}
 $stage='INITIAL_PREFLIGHT'
 $initial=(& (Join-Path $PSScriptRoot 'sql/bloque6/preflight-block7.ps1') -AllowLowPhysicalMemory:$AllowLowPhysicalMemory)|ConvertFrom-Json
 Assert-Progress ($initial.status -ceq 'OK' -and $initial.closed) 'INITIAL_PREFLIGHT_FAILED'
 . (Join-Path $PSScriptRoot 'b7-read-session.ps1') -Mode Check
 . (Join-Path $PSScriptRoot 'sql/r1-catalog-execution.ps1')
 $connection=Open-B7Sql;Assert-B7Target $connection
 $stage='BACKUP_AVAILABLE'
 $backup='D:\PAI\SQLData\Backup\pai_poc_dev_pre0002_p283_20261026_01.bak'
 $exists=(Invoke-B7Sql $connection 'SELECT file_exists AS present,file_is_a_directory AS directory FROM sys.dm_os_file_exists(@path);' @{path=$backup})[0]
 Assert-Progress ($exists.present -eq 1 -and $exists.directory -eq 0) 'BACKUP_NOT_AVAILABLE'
 $headers=Invoke-B7Sql $connection 'RESTORE HEADERONLY FROM DISK=@path;' @{path=$backup}
 Assert-Progress ($headers.Count -eq 1 -and $headers[0].DatabaseName -ceq 'pai_poc_dev' -and $headers[0].BackupType -eq 1 -and $headers[0].Position -eq 1 -and $headers[0].IsCopyOnly -eq $true -and $headers[0].HasBackupChecksums -eq $true -and $headers[0].IsDamaged -eq $false) 'BACKUP_HEADER_NOT_CONFIRMED'
 $stage='FINAL_ADMISSION'
 $owner=(Invoke-B7Sql $connection "SELECT IS_MEMBER('db_owner') AS permitted;")[0]
 Assert-Progress ($owner.permitted -eq 1) 'ADMINISTRATIVE_PERMISSION_MISSING'
 Assert-B7NoInterference $connection
 $flags=(Invoke-B7Sql $connection 'SELECT process_physical_memory_low AS physicalLow,process_virtual_memory_low AS virtualLow FROM sys.dm_os_process_memory;')[0]
 Assert-Progress ($flags.virtualLow -eq $false -and ($flags.physicalLow -eq $false -or $AllowLowPhysicalMemory)) 'MEMORY_NOT_READY'
 $budget=Read-R1QueryMemoryBudget {param($name,$sql) Invoke-B7Sql $connection $sql}
 Assert-Progress (Test-R1QueryMemoryBudget $budget) 'QUERY_MEMORY_NOT_READY'
 foreach($pair in @(
  @('pai.migration.database','pai_poc_dev'),@('pai.migration.approval','LOCAL_PROGRESS_0002'),
  @('pai.migration.upSha256',$manifest.'up.sql'),@('pai.migration.verifySha256',$manifest.'verify.sql'),@('pai.migration.downSha256',$manifest.'down.sql')
 )){[void](Invoke-B7Sql $connection 'EXEC sys.sp_set_session_context @key=@k,@value=@v;' @{k=$pair[0];v=$pair[1]})}
 # Verify bytes once more immediately before dispatch. Never retry this call.
 Assert-Progress ((Get-FileHash (Join-Path $root '0002_report_progress/up.sql') -Algorithm SHA256).Hash.ToLowerInvariant() -ceq $manifest.'up.sql') 'MANIFEST_CHANGED'
 $stage='APPLY_0002';$dispatched=$true
 [void](Invoke-B7Sql $connection (Get-Content (Join-Path $root '0002_report_progress/up.sql') -Raw))
 $connection.Dispose();$connection=$null
 $stage='INDEPENDENT_VERIFY';$connection=Open-B7Sql;Assert-B7Target $connection
 foreach($pair in @(@('pai.migration.database','pai_poc_dev'),@('pai.migration.upSha256',$manifest.'up.sql'),@('pai.migration.verifySha256',$manifest.'verify.sql'),@('pai.migration.downSha256',$manifest.'down.sql'))){
  [void](Invoke-B7Sql $connection 'EXEC sys.sp_set_session_context @key=@k,@value=@v;' @{k=$pair[0];v=$pair[1]})
 }
 $verified=Invoke-B7Sql $connection (Get-Content (Join-Path $root '0002_report_progress/verify.sql') -Raw)
 Assert-Progress ($verified.Count -eq 1 -and $verified[0].MigrationId -ceq '0002_report_progress') 'VERIFY_FAILED'
 $stage='FINAL_INVENTORY'
 foreach($table in @('InstitutionalUsers','Dependencies','Fichas','AccessAssignments','Activities','Reports','AuditEvents','IdempotencyRecords','ActivityGoals','ReportEvidence','ReportSubmissions','EvidenceVerifications')){
  $row=(Invoke-B7Sql $connection ('SELECT COUNT_BIG(*) AS total FROM pai.['+$table+'];'))[0];Assert-Progress ($row.total -eq 0) 'UNEXPECTED_FUNCTIONAL_ROWS'
 }
 Assert-B7NoInterference $connection
 [pscustomobject]@{status='OK';stage='MIGRATION_VERIFIED';database='pai_poc_dev';backupAvailable=$true;independentVerify=$true;emptyTables=12;catalogSha256=$verified[0].CatalogSha256;migrationDispatched=$true}|ConvertTo-Json -Compress
}catch{
 $failure=$_.Exception;$number=$null
 while($failure){if($failure -is [Data.SqlClient.SqlException]){$number=$failure.Number;break};$failure=$failure.InnerException}
 [pscustomobject]@{status='FAILED';stage=$stage;errorClass=$_.Exception.GetType().Name;sqlNumber=$number;migrationDispatched=$dispatched;outcomeRequiresInspection=$dispatched;automaticRetry=$false}|ConvertTo-Json -Compress
 exit 1
}finally{if($connection){$connection.Dispose()}}
