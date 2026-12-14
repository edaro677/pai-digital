param([ValidateSet('Files','Read','Authorized')][string]$Mode='Files',[Alias('Revision')][ValidateSet('r1','r2')][string]$VerifierRevision='r1')
# B11: read-only operator inspection. Never grants, changes membership or writes data.
$ErrorActionPreference='Stop'
$requestedMode=$Mode
Import-Module (Join-Path $PSHOME 'Modules/Microsoft.PowerShell.Utility/Microsoft.PowerShell.Utility.psd1') -ErrorAction Stop
$api=Split-Path $PSScriptRoot -Parent
$selectedRevision=$VerifierRevision
$revisionRoot=Join-Path $api ('security/progress-runtime/'+$selectedRevision)
$connection=$null;$stage='FILES'
try{
 $revision=Get-Content (Join-Path $revisionRoot 'manifest.json') -Raw|ConvertFrom-Json
 $migration=Get-Content (Join-Path $api 'migrations/0002_report_progress/sha256.json') -Raw|ConvertFrom-Json
 $initial=Get-Content (Join-Path $api 'migrations/manifest.json') -Raw|ConvertFrom-Json
 $expectedRevision=if($selectedRevision -ceq 'r2'){'B11_PROGRESS_RUNTIME_R2'}else{'B11_PROGRESS_RUNTIME_R1'}
 $expectedGrantee=if($selectedRevision -ceq 'r2'){'PAIPOC_Test'}else{'pai_api_runtime'}
 if($revision.revision -cne $expectedRevision -or $revision.grantee -cne $expectedGrantee -or $revision.grants -ne 8){throw 'AUTHORIZATION_MANIFEST_CHANGED'}
 if((Get-FileHash (Join-Path $revisionRoot 'verify.sql') -Algorithm SHA256).Hash.ToLowerInvariant() -cne $revision.verifySha256){throw 'VERIFIER_CHANGED'}
 foreach($name in @('up.sql','verify.sql','down.sql')){if((Get-FileHash (Join-Path $api ('migrations/0002_report_progress/'+$name))).Hash.ToLowerInvariant() -cne $migration.$name){throw 'HISTORICAL_ARTIFACT_CHANGED'}}
 foreach($file in $initial.files.PSObject.Properties){if((Get-FileHash (Join-Path $api ('migrations/'+$file.Value.path))).Hash.ToLowerInvariant() -cne $file.Value.sha256){throw 'INITIAL_ARTIFACT_CHANGED'}}
 if($migration.'verify.sql' -cne $revision.historicalVerifierSha256){throw 'HISTORICAL_VERIFIER_CHANGED'}
 if($Mode -ceq 'Files'){[pscustomobject]@{status='FILES_VERIFIED';revision=$revision.revision;sqlConnections=0;grantsExecuted=0}|ConvertTo-Json -Compress;return}
 . (Join-Path $PSScriptRoot 'b7-read-session.ps1') -Mode Check
 . (Join-Path $PSScriptRoot 'sql/r1-catalog-execution.ps1')
 $stage='CONNECT';$connection=Open-B7Sql;Assert-B7Target $connection
 $history=Invoke-B7Sql $connection 'SELECT MigrationId,UpSha256,VerifySha256,DownSha256 FROM pai_meta.SchemaMigrations ORDER BY MigrationId;'
 if($history.Count -ne 2 -or $history[0].MigrationId -cne '0001_initial' -or $history[1].MigrationId -cne '0002_report_progress' -or
   $history[0].UpSha256 -cne $initial.files.'up.sql'.sha256 -or $history[0].VerifySha256 -cne $initial.files.'verify.sql'.sha256 -or $history[0].DownSha256 -cne $initial.files.'down.development.sql'.sha256){throw 'HISTORICAL_RECORD_CHANGED'}
 $stage='READ_ADMISSION';Assert-B7NoInterference $connection
 $memory=(Invoke-B7Sql $connection 'SELECT process_virtual_memory_low AS virtualLow FROM sys.dm_os_process_memory;')[0]
 if($memory.virtualLow -ne $false){throw 'VIRTUAL_MEMORY_NOT_READY'}
 $budget=Read-R1QueryMemoryBudget {param($name,$sql) Invoke-B7Sql $connection $sql}
 if(-not(Test-R1QueryMemoryBudget $budget)){throw 'QUERY_MEMORY_NOT_READY'}
 $stage='IDENTITY';$login=[Environment]::MachineName+'\PAIPOC_Test'
 $user=Invoke-B7Sql $connection 'SELECT principal_id FROM sys.database_principals WHERE sid=SUSER_SID(@login);' @{login=$login}
 if($user.Count -ne 1){throw 'RUNTIME_PRINCIPAL_NOT_UNIQUE'}
 $phase=if($requestedMode -ceq 'Authorized'){'authorized'}else{'inspect'}
 foreach($pair in @(@('pai.migration.database','pai_poc_dev'),@('pai.migration.upSha256',$migration.'up.sql'),@('pai.migration.verifySha256',$migration.'verify.sql'),@('pai.migration.downSha256',$migration.'down.sql'),@('pai.authorization.revision',$revision.revision),@('pai.authorization.phase',$phase),@('pai.authorization.baselineSecuritySha256',$revision.observedBaselineAuthorizationSha256),@('pai.authorization.runtimePrincipalId',[string]$user[0].principal_id))){
  [void](Invoke-B7Sql $connection 'EXEC sys.sp_set_session_context @key=@k,@value=@v;' @{k=$pair[0];v=$pair[1]})
 }
 if($selectedRevision -ceq 'r2'){[void](Invoke-B7Sql $connection 'EXEC sys.sp_set_session_context @key=@k,@value=@v;' @{k='pai.authorization.runtimeLogin';v=$login})}
 $stage='VERSIONED_VERIFIER'
 $result=(Invoke-B7Sql $connection (Get-Content (Join-Path $revisionRoot 'verify.sql') -Raw))[0]
 $stage='EFFECTIVE_PERMISSIONS'
 $safeLogin=$login.Replace("'","''")
 $permissions=Invoke-B7Sql $connection ("EXECUTE AS LOGIN=N'"+$safeLogin+"'; BEGIN TRY SELECT p.objectName,p.permissionName,HAS_PERMS_BY_NAME(p.objectName,'OBJECT',p.permissionName) AS allowed FROM (VALUES ('pai.ActivityGoals','SELECT'),('pai.ReportEvidence','SELECT'),('pai.ReportSubmissions','SELECT'),('pai.EvidenceVerifications','SELECT'),('pai.ReportEvidence','INSERT'),('pai.ReportSubmissions','INSERT'),('pai.EvidenceVerifications','INSERT')) p(objectName,permissionName); SELECT 'pai.IdempotencyRecords.OutcomeProgressJson' AS objectName,'UPDATE' AS permissionName,HAS_PERMS_BY_NAME('pai.IdempotencyRecords','OBJECT','UPDATE','OutcomeProgressJson','COLUMN') AS allowed; REVERT; END TRY BEGIN CATCH REVERT; THROW; END CATCH;")
 $stage='FINAL_INVENTORY';$counts=[ordered]@{}
 foreach($table in @('InstitutionalUsers','Dependencies','Fichas','AccessAssignments','Activities','Reports','AuditEvents','IdempotencyRecords','ActivityGoals','ReportEvidence','ReportSubmissions','EvidenceVerifications')){$counts[$table]=[long](Invoke-B7Sql $connection ('SELECT COUNT_BIG(*) AS total FROM pai.['+$table+'];'))[0].total}
 Assert-B7NoInterference $connection
 [pscustomobject]@{status=$(if($result.BindingCompatible -eq 1){'INSPECTED'}else{'BLOCKED_GRANTEE_BINDING'});revision=$result.AuthorizationRevision;historicalCatalogSha256=$result.HistoricalCatalogSha256;actualCatalogSha256=$result.ActualCatalogSha256;authorizationSha256=$result.AuthorizationSha256;bindingCompatible=[bool]$result.BindingCompatible;approvedGrants=$result.ApprovedGrants;effective=$permissions;inventory=$counts;grantsExecuted=0}|ConvertTo-Json -Depth 4 -Compress
}catch{
 $number=$null;$failure=$_.Exception;while($failure){if($failure -is [Data.SqlClient.SqlException]){$number=$failure.Number;break};$failure=$failure.InnerException}
 [pscustomobject]@{status='FAILED';stage=$stage;sqlNumber=$number;grantsExecuted=0;automaticRetry=$false}|ConvertTo-Json -Compress;exit 1
}finally{if($connection){$connection.Dispose()};$user=$null;$login=$null;$safeLogin=$null}
