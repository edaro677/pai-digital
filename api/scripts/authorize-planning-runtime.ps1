param([switch]$Grant)
# Only the exact seventeen permissions explicitly authorized on14 December. No optional grants.
$ErrorActionPreference='Stop'
$api=Split-Path $PSScriptRoot -Parent;$revisionRoot=Join-Path $api 'security/planning-runtime/r1'
$revision=Get-Content (Join-Path $revisionRoot 'manifest.json') -Raw -Encoding UTF8|ConvertFrom-Json
$migration=Get-Content (Join-Path $api 'migrations/0003_planning_review/sha256.json') -Raw -Encoding UTF8|ConvertFrom-Json
function Assert-Authorization($Value,[string]$Code){if(-not $Value){throw $Code}}
function Verify-AuthorizationFiles {
 Assert-Authorization ($revision.revision -ceq 'PLANNING_RUNTIME_R1' -and $revision.principal -ceq 'PAIPOC_Test' -and $revision.directGrants -eq 17 -and $revision.migrationUpSha256 -ceq $migration.'up.sql') 'AUTHORIZATION_MANIFEST_CHANGED'
 Assert-Authorization ((Get-FileHash (Join-Path $revisionRoot 'grant.proposed.sql') -Algorithm SHA256).Hash.ToLowerInvariant() -ceq $revision.grantSha256) 'GRANT_HASH_CHANGED'
 Assert-Authorization ((Get-FileHash (Join-Path $revisionRoot 'verify.sql') -Algorithm SHA256).Hash.ToLowerInvariant() -ceq $revision.verifySha256) 'AUTHORIZATION_VERIFIER_CHANGED'
 foreach($file in @('up.sql','verify.sql','down.sql')){Assert-Authorization ((Get-FileHash (Join-Path $api ('migrations/0003_planning_review/'+$file)) -Algorithm SHA256).Hash.ToLowerInvariant() -ceq $migration.$file) 'MIGRATION_HASH_CHANGED'}
}
Verify-AuthorizationFiles
if(-not $Grant){[pscustomobject]@{status='FILES_VERIFIED';directGrants=17;sqlConnections=0;grantsExecuted=0}|ConvertTo-Json -Compress;return}
. (Join-Path $PSScriptRoot 'b7-read-session.ps1') -Mode Check
. (Join-Path $PSScriptRoot 'sql/r1-catalog-execution.ps1')
$connection=$null;$stage='MIGRATION_EVIDENCE';$dispatched=$false
$result=[ordered]@{status='RUNNING';revision='PLANNING_RUNTIME_R1';principal='PAIPOC_Test';dispatched=$false;grantsExecuted=0;independentVerify=$false;functionalWrites=0;connectionsClosed=$false;automaticRetry=$false}
function Set-AuthorizationContext($Connection){
 foreach($pair in @(@('pai.migration.database','pai_poc_dev'),@('pai.migration.approval','LOCAL_PLANNING_0003'),@('pai.migration.upSha256',$migration.'up.sql'),@('pai.migration.verifySha256',$migration.'verify.sql'),@('pai.migration.downSha256',$migration.'down.sql'),@('pai.planning.catalogSha256',$evidence.catalogSha256),@('pai.planning.runtimeLogin',([Environment]::MachineName+'\PAIPOC_Test')))){
  Invoke-B7Sql $Connection 'EXEC sys.sp_set_session_context @key=@key,@value=@value;' @{key=$pair[0];value=$pair[1]}|Out-Null
 }
}
try{
 $evidence=Get-Content (Join-Path $api '.test-tmp/planning-release/migration-evidence.json') -Raw -Encoding UTF8|ConvertFrom-Json
 Assert-Authorization ($evidence.status -ceq 'OK' -and $evidence.independentVerify -eq $true -and $evidence.emptyFunctionalTables -eq 17) 'MIGRATION_NOT_INDEPENDENTLY_VERIFIED'
 $stage='ADMISSION';$connection=Open-B7Sql;Assert-B7Target $connection;Assert-B7NoInterference $connection
 $memory=(Invoke-B7Sql $connection 'SELECT process_physical_memory_low AS physicalLow,process_virtual_memory_low AS virtualLow FROM sys.dm_os_process_memory;')[0]
 Assert-Authorization ($memory.physicalLow -eq $false -and $memory.virtualLow -eq $false) 'SQL_MEMORY_PRESSURE'
 $budget=Read-R1QueryMemoryBudget {param($name,$sql) Invoke-B7Sql $connection $sql};Assert-Authorization (Test-R1QueryMemoryBudget $budget) 'QUERY_MEMORY_NOT_READY'
 Set-AuthorizationContext $connection
 $verified=Invoke-B7Sql $connection (Get-Content (Join-Path $api 'migrations/0003_planning_review/verify.sql') -Raw -Encoding UTF8)
 Assert-Authorization ($verified.Count -eq 1 -and $verified[0].CatalogSha256 -ceq $evidence.catalogSha256) 'CATALOG_CHANGED_AFTER_MIGRATION'
 Invoke-B7Sql $connection 'EXEC sys.sp_set_session_context @key=@key,@value=@value;' @{key='pai.planning.permissionApproval';value='PLANNING17_EXPLICITLY_APPROVED'}|Out-Null
 Verify-AuthorizationFiles;Assert-B7NoInterference $connection
 $stage='GRANT_EXACT_17';$dispatched=$true;$result.dispatched=$true
 $granted=Invoke-B7Sql $connection (Get-Content (Join-Path $revisionRoot 'grant.proposed.sql') -Raw -Encoding UTF8)
 Assert-Authorization ($granted.Count -eq 1 -and $granted[0].DirectGrants -eq 17 -and $granted[0].BeforeAuthorizationSha256 -ceq $granted[0].UnrelatedSecuritySha256) 'GRANT_RESULT_NOT_CONFIRMED'
 $result.grantsExecuted=17;$result.beforeAuthorizationSha256=$granted[0].BeforeAuthorizationSha256;$result.authorizationSha256=$granted[0].AuthorizationSha256
 $connection.Dispose();$connection=$null
 $stage='INDEPENDENT_AUTHORIZATION_VERIFY';$connection=Open-B7Sql;Assert-B7Target $connection;Set-AuthorizationContext $connection
 Invoke-B7Sql $connection 'EXEC sys.sp_set_session_context @key=@key,@value=@value;' @{key='pai.planning.expectedAuthorizationSha256';value=$granted[0].AuthorizationSha256}|Out-Null
 $checked=Invoke-B7Sql $connection (Get-Content (Join-Path $revisionRoot 'verify.sql') -Raw -Encoding UTF8)
 Assert-Authorization ($checked.Count -eq 1 -and $checked[0].AuthorizationSha256 -ceq $granted[0].AuthorizationSha256 -and $checked[0].MissingEffective -eq 0) 'INDEPENDENT_AUTHORIZATION_FAILED'
 $result.status='OK';$result.stage='PLANNING_AUTHORIZATION_VERIFIED';$result.independentVerify=$true
}catch{
 $failure=$_.Exception;while($failure.InnerException){$failure=$failure.InnerException}
 $result.status='FAILED';$result.stage=$stage;$result.errorClass=$failure.GetType().Name;$result.sqlNumber=$failure.Number;$result.outcomeRequiresInspection=$dispatched
 if($failure.Message -cmatch '^[A-Z][A-Z0-9_]{1,100}$'){$result.category=$failure.Message}
}finally{
 if($connection){$connection.Dispose()};$result.connectionsClosed=$true
 $folder=Join-Path $api '.test-tmp/planning-release';[IO.Directory]::CreateDirectory($folder)|Out-Null
 $json=$result|ConvertTo-Json -Depth 12 -Compress;[IO.File]::WriteAllText((Join-Path $folder 'authorization-evidence.json'),$json,[Text.UTF8Encoding]::new($false));$json
}
if($result.status -cne 'OK'){exit 1}
