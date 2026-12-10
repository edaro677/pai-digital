param([switch]$AllowLowPhysicalMemory)
# Bloque 7: solo lecturas y verificador 0001 r1 existente (sin cambios persistentes).
$ErrorActionPreference='Stop'
. (Join-Path $PSScriptRoot '../r1-catalog-execution.ps1')
$connection=$null
$stage='MANIFESTS'
$evidence=[ordered]@{status='FAILED';writes=0;closed=$false;operations=@()}
$migrationRoot=[IO.Path]::GetFullPath((Join-Path $PSScriptRoot '../../../migrations'))
function Assert-Read($Condition) { if(-not $Condition){throw 'PRECONDITION_NOT_CONFIRMED'} }
function Read-Step([string]$Name,[string]$Sql) {
 $script:stage=$Name
 $command=$connection.CreateCommand();$command.CommandTimeout=10
 $command.CommandText=if($Name -ceq 'CATALOG_VERIFIER_R1'){
  $evidence.catalogExecution='sequential-equivalent-r1';(Get-R1CatalogExecution $Sql).sql
 }else{$Sql}
 $reader=$null;$watch=[Diagnostics.Stopwatch]::StartNew()
 try{
  $reader=$command.ExecuteReader();$rows=@()
  do {while($reader.Read()){$row=@{};for($i=0;$i -lt $reader.FieldCount;$i++){$row[$reader.GetName($i)]=$reader.GetValue($i)};$rows+=,$row}} while($reader.NextResult())
  return ,$rows
 } finally {
  if($reader){$reader.Dispose()};$command.Dispose();$watch.Stop()
  $evidence.operations+=@{stage=$Name;durationMs=[math]::Round($watch.Elapsed.TotalMilliseconds,2)}
 }
}
function Set-ReadContext([string]$Key,[string]$Value) {
 $command=$connection.CreateCommand();$command.CommandTimeout=10
 try{
  $command.CommandText='EXEC sys.sp_set_session_context @key=@contextKey,@value=@contextValue;'
  [void]$command.Parameters.Add('@contextKey',[Data.SqlDbType]::NVarChar,128);$command.Parameters['@contextKey'].Value=$Key
  [void]$command.Parameters.Add('@contextValue',[Data.SqlDbType]::NVarChar,4000);$command.Parameters['@contextValue'].Value=$Value
  [void]$command.ExecuteNonQuery()
 }finally{$command.Dispose()}
}
try {
 $manifest=Get-Content (Join-Path $migrationRoot 'manifest.json') -Raw -Encoding UTF8|ConvertFrom-Json
 $r1Root=Join-Path $migrationRoot 'verifiers/0001_initial/r1'
 $r1=Get-Content (Join-Path $r1Root 'manifest.json') -Raw -Encoding UTF8|ConvertFrom-Json
 foreach($file in $manifest.files.PSObject.Properties){Assert-Read ((Get-FileHash (Join-Path $migrationRoot $file.Value.path) -Algorithm SHA256).Hash.ToLowerInvariant() -ceq $file.Value.sha256)}
 foreach($file in $r1.files.PSObject.Properties){Assert-Read ((Get-FileHash (Join-Path $r1Root $file.Value.path) -Algorithm SHA256).Hash.ToLowerInvariant() -ceq $file.Value.sha256)}
 Assert-Read ((Get-FileHash (Join-Path $migrationRoot 'manifest.json') -Algorithm SHA256).Hash.ToLowerInvariant() -ceq $r1.originalManifest.sha256)
 $evidence.manifestsVerified=$true
 $stage='CONCURRENT_HOST'
 Assert-Read (@(Get-NetTCPConnection -State Listen -LocalPort 7071 -ErrorAction SilentlyContinue).Count -eq 0)
 $evidence.hostPortFree=$true
 $stage='CONNECT'
 $connection=[Data.SqlClient.SqlConnection]::new('Data Source=lpc:.\PAIPOC;Initial Catalog=pai_poc_dev;Integrated Security=True;Encrypt=True;TrustServerCertificate=True;Connect Timeout=5;Application Name=PAI-B7-Preflight-ReadOnly;Pooling=False')
 $watch=[Diagnostics.Stopwatch]::StartNew();$connection.Open();$watch.Stop()
 $evidence.connectionOpened=$true;$evidence.connectDurationMs=[math]::Round($watch.Elapsed.TotalMilliseconds,2)
 $target=(Read-Step 'TARGET' "SELECT DB_NAME() AS db,CONVERT(nvarchar(128),SERVERPROPERTY('InstanceName')) AS instance,CONVERT(varchar(20),DATABASEPROPERTYEX(DB_NAME(),'Status')) AS state,CONVERT(varchar(30),CONNECTIONPROPERTY('net_transport')) AS transport,@@TRANCOUNT AS ownTransactions,IS_SRVROLEMEMBER('sysadmin') AS existingAdmin,CASE WHEN ORIGINAL_LOGIN() LIKE N'%\PAIPOC[_]Test' THEN 1 ELSE 0 END AS restrictedIdentity;")[0]
 Assert-Read ($target.db -ceq 'pai_poc_dev' -and $target.instance -ceq 'PAIPOC' -and $target.state -ceq 'ONLINE' -and $target.transport -ceq 'Shared memory' -and $target.ownTransactions -eq 0 -and $target.existingAdmin -eq 1 -and $target.restrictedIdentity -eq 0)
 $evidence.targetConfirmed=$true;$evidence.separateExistingAdministrator=$true
 $memory=(Read-Step 'MEMORY_FLAGS' 'SELECT process_physical_memory_low AS physicalLow,process_virtual_memory_low AS virtualLow FROM sys.dm_os_process_memory;')[0]
 $evidence.memoryFlags=$memory
 if($AllowLowPhysicalMemory -and $memory.physicalLow -eq $true -and $memory.virtualLow -eq $false){
  # Excepcion explicita del operador: solo la señal fisica es advertencia.
  $evidence.warning='SQL_PHYSICAL_MEMORY_LOW_OPERATOR_ACKNOWLEDGED'
 }else{
 Assert-Read ($memory.physicalLow -eq $false -and $memory.virtualLow -eq $false)
 }
 $budget=Read-R1QueryMemoryBudget {param($name,$sql) Read-Step $name $sql}
 $evidence.queryMemoryBudget=$budget
 $stage='QUERY_MEMORY_BUDGET_VALIDATE'
 Assert-Read (Test-R1QueryMemoryBudget $budget)
 $activity=(Read-Step 'INTERFERENCE' (Get-Content (Join-Path $PSScriptRoot 'concurrency.sql') -Raw -Encoding UTF8))[0]
 $evidence.interference=$activity
 Assert-Read ($activity.otherRequests -eq 0 -and $activity.otherUserTransactions -eq 0)
 $counts=[ordered]@{}
 foreach($table in $manifest.functionalTables){
  Assert-Read ($table -cmatch '^[A-Za-z]+$')
  $row=(Read-Step ('COUNT_'+$table) ('SELECT COUNT_BIG(*) AS total FROM pai.['+$table+'];'))[0]
  $counts[$table]=[long]$row.total
  Assert-Read ($row.total -eq 0)
 }
 $evidence.inventory=$counts
 $history=Read-Step 'HISTORY' 'SELECT MigrationId FROM pai_meta.SchemaMigrations;'
 Assert-Read ($history.Count -eq 1 -and $history[0].MigrationId -ceq '0001_initial')
 $evidence.initialOnly=$true
 $stage='VERIFIER_CONTEXT'
 Set-ReadContext 'pai.migration.database' 'pai_poc_dev'
 Set-ReadContext 'pai.migration.approval' 'LOCAL_SYNTHETIC_ONLY'
 Set-ReadContext 'pai.migration.upSha256' $manifest.files.'up.sql'.sha256
 Set-ReadContext 'pai.migration.verifySha256' $manifest.files.'verify.sql'.sha256
 Set-ReadContext 'pai.migration.downSha256' $manifest.files.'down.development.sql'.sha256
 Set-ReadContext 'pai.verifier.revision' 'r1'
 Set-ReadContext 'pai.verifier.verifySha256' $r1.files.'verify.sql'.sha256
 Set-ReadContext 'pai.verifier.downSha256' $r1.files.'down.development.sql'.sha256
 $verified=(Read-Step 'CATALOG_VERIFIER_R1' (Get-Content (Join-Path $r1Root 'verify.sql') -Raw -Encoding UTF8))[0]
 Assert-Read ($verified.Status -ceq 'verified' -and $verified.MigrationId -ceq '0001_initial')
 $evidence.catalogVerified=$true;$evidence.status='OK'
}catch{
 $evidence.stage=$stage;$evidence.category='B7_PRECONDITION_FAILED';$evidence.sqlNumber=$null
 $failure=$_.Exception
 while($failure){if($failure -is [Data.SqlClient.SqlException]){$evidence.sqlNumber=$failure.Number;break};if(-not $failure.InnerException){break};$failure=$failure.InnerException}
 $evidence.errorClass=$failure.GetType().Name
}finally{
 if($connection){$connection.Dispose();$evidence.closed=$true}
 $evidence|ConvertTo-Json -Depth 6 -Compress
}
