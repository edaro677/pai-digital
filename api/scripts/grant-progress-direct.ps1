param([switch]$Apply)
$ErrorActionPreference='Stop'
Import-Module (Join-Path $PSHOME 'Modules/Microsoft.PowerShell.Utility/Microsoft.PowerShell.Utility.psd1') -ErrorAction Stop
$api=Split-Path $PSScriptRoot -Parent;$dir=Join-Path $api 'security/progress-runtime/r2'
$manifest=Get-Content (Join-Path $dir 'manifest.json') -Raw|ConvertFrom-Json
$connection=$null;$stage='FILES';$dispatched=$false
try{
 if((Get-FileHash (Join-Path $dir 'grant.sql')).Hash.ToLowerInvariant() -cne $manifest.grantSha256 -or (Get-FileHash (Join-Path $dir 'verify.sql')).Hash.ToLowerInvariant() -cne $manifest.verifySha256){throw 'AUTHORIZATION_FILES_CHANGED'}
 if(-not $Apply){[pscustomobject]@{status='FILES_VERIFIED';sqlConnections=0;grantsDispatched=$false}|ConvertTo-Json -Compress;return}
 $stage='READ_PREFLIGHT'
 $readOutput=@(& (Join-Path $PSScriptRoot 'inspect-progress-authorization.ps1') -Mode Read -Revision r2)
 $preflight=$readOutput[-1]|ConvertFrom-Json
 if($preflight.status -cne 'INSPECTED' -or -not $preflight.bindingCompatible){throw 'PREFLIGHT_FAILED'}
 . (Join-Path $PSScriptRoot 'b7-read-session.ps1') -Mode Check
 $connection=Open-B7Sql;Assert-B7Target $connection;Assert-B7NoInterference $connection
 $login=[Environment]::MachineName+'\PAIPOC_Test'
 $user=Invoke-B7Sql $connection 'SELECT principal_id FROM sys.database_principals WHERE sid=SUSER_SID(@login);' @{login=$login}
 if($user.Count -ne 1){throw 'RUNTIME_PRINCIPAL_NOT_UNIQUE'}
 $migration=Get-Content (Join-Path $api 'migrations/0002_report_progress/sha256.json') -Raw|ConvertFrom-Json
 foreach($pair in @(@('pai.migration.database','pai_poc_dev'),@('pai.migration.upSha256',$migration.'up.sql'),@('pai.migration.verifySha256',$migration.'verify.sql'),@('pai.migration.downSha256',$migration.'down.sql'),@('pai.authorization.revision',$manifest.revision),@('pai.authorization.phase','inspect'),@('pai.authorization.baselineSecuritySha256',$manifest.observedBaselineAuthorizationSha256),@('pai.authorization.runtimePrincipalId',[string]$user[0].principal_id),@('pai.authorization.runtimeLogin',$login),@('pai.authorization.approval','B11_DIRECT_EIGHT'))){[void](Invoke-B7Sql $connection 'EXEC sys.sp_set_session_context @key=@k,@value=@v;' @{k=$pair[0];v=$pair[1]})}
 $stage='DIRECT_GRANTS';$command=$connection.CreateCommand();$command.CommandTimeout=10;$command.CommandText=Get-Content (Join-Path $dir 'grant.sql') -Raw
 [void]$command.Parameters.Add('@Verifier',[Data.SqlDbType]::NVarChar,-1);$command.Parameters['@Verifier'].Value=Get-Content (Join-Path $dir 'verify.sql') -Raw
 $reader=$null;$grantedNow=$null
 try{$dispatched=$true;$reader=$command.ExecuteReader();do{while($reader.Read()){if($reader.GetName(0) -ceq 'GrantedNow'){$grantedNow=$reader.GetInt32(0)}}}while($reader.NextResult())}finally{if($reader){$reader.Dispose()};$command.Dispose()}
 $connection.Dispose();$connection=$null
 $stage='INDEPENDENT_VERIFICATION'
 $finalOutput=@(& (Join-Path $PSScriptRoot 'inspect-progress-authorization.ps1') -Mode Authorized -Revision r2)
 $final=$finalOutput[-1]|ConvertFrom-Json
 if($final.status -cne 'INSPECTED' -or $final.approvedGrants -ne 8 -or @($final.effective|Where-Object {$_.allowed -ne 1}).Count -ne 0){throw 'INDEPENDENT_VERIFICATION_FAILED'}
 [pscustomobject]@{status='AUTHORIZED';grantedNow=$grantedNow;effectiveRequiredPermissions=8;historicalCatalogSha256=$final.historicalCatalogSha256;authorizationSha256=$final.authorizationSha256;roleMembershipChanged=$false;functionalWrites=0}|ConvertTo-Json -Compress
}catch{
 $number=$null;$failure=$_.Exception;while($failure){if($failure -is [Data.SqlClient.SqlException]){$number=$failure.Number;break};$failure=$failure.InnerException}
 [pscustomobject]@{status='FAILED';stage=$stage;sqlNumber=$number;grantsDispatched=$dispatched;outcomeRequiresInspection=$dispatched;automaticRetry=$false}|ConvertTo-Json -Compress;exit 1
}finally{if($connection){$connection.Dispose()};$login=$null;$user=$null}
