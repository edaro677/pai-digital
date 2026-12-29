Import-Module (Join-Path $PSScriptRoot 'AutonomyDatabaseRelease.psm1') -Force -DisableNameChecking
$script:PermissionsApi=Split-Path $PSScriptRoot -Parent
function Get-AutonomyRuntimePrincipal($Connection){
 $rows=Invoke-AutonomySql $Connection "SELECT d.name databaseName,s.name loginName,d.principal_id databaseId,s.principal_id serverId FROM sys.database_principals d JOIN sys.server_principals s ON s.sid=d.sid WHERE d.type='U' AND s.type='U' AND s.sid=SUSER_SID(CONVERT(nvarchar(128),SERVERPROPERTY('MachineName'))+N'\PAIPOC_Test');"
 if($rows.Count -ne 1){throw 'EXACT_RESTRICTED_PRINCIPAL_REQUIRED'};return $rows[0]
}
function Invoke-AutonomyRestrictedRead($Connection,[string]$Principal,[string]$ReadSql){
 $sql=@'
DECLARE @statement nvarchar(max)=N'EXECUTE AS USER='+QUOTENAME(@principal,'''')+N'; BEGIN TRY '+@readSql+N'; REVERT; END TRY BEGIN CATCH REVERT; THROW; END CATCH;';
EXEC sys.sp_executesql @statement;
'@
 return ,(Invoke-AutonomySql $Connection $sql @{principal=$Principal;readSql=$ReadSql})
}
function Get-AutonomyDirectPermissions($Connection,[int]$PrincipalId){
 $rows=Invoke-AutonomySql $Connection 'SELECT class,major_id,minor_id,permission_name,state,grantor_principal_id FROM sys.database_permissions WHERE grantee_principal_id=CONVERT(int,@id) ORDER BY class,major_id,minor_id,permission_name,state,grantor_principal_id;' @{id=[string]$PrincipalId}
 return ,@($rows|ForEach-Object {('{0}:{1}:{2}:{3}:{4}:{5}' -f $_.class,$_.major_id,$_.minor_id,$_.permission_name,$_.state,$_.grantor_principal_id)})
}
function Get-AutonomyEffectivePermissions($Connection,[string]$Principal,$Candidates){
 $rows=@();foreach($p in $Candidates){
  if($p.object -cnotmatch '^pai\.[A-Za-z]+$' -or $p.permission -cnotin @('SELECT','INSERT','UPDATE') -or $p.column -and $p.column -cne 'ConfigurationJson'){throw 'PERMISSION_CANDIDATE_CHANGED'}
  $sql="SELECT HAS_PERMS_BY_NAME(N'"+$p.object+"',N'OBJECT',N'"+$p.permission+"'"+$(if($p.column){",N'ConfigurationJson',N'COLUMN'"}else{''})+') permitted;'
  $value=Invoke-AutonomyRestrictedRead $Connection $Principal $sql
  if($value.Count -ne 1 -or $value[0].permitted -is [DBNull]){throw 'EFFECTIVE_PERMISSION_UNVERIFIED'}
  $rows+=,[pscustomobject]@{object=$p.object;permission=$p.permission;column=$p.column;permitted=($value[0].permitted -eq 1)}
 };return ,$rows
}
function Assert-AutonomyPrivilegeBoundary($Connection,$Principal){
 $db=Invoke-AutonomyRestrictedRead $Connection $Principal.databaseName "SELECT IS_MEMBER('db_owner') ownerRole,IS_MEMBER('db_securityadmin') securityRole,HAS_PERMS_BY_NAME(DB_NAME(),'DATABASE','CONTROL') controlDatabase,HAS_PERMS_BY_NAME(DB_NAME(),'DATABASE','CREATE TABLE') createTable,HAS_PERMS_BY_NAME(DB_NAME(),'DATABASE','ALTER ANY ROLE') alterRole,HAS_PERMS_BY_NAME('pai','SCHEMA','ALTER') alterSchema;"
 if($db.Count -ne 1){throw 'DATABASE_PRIVILEGES_UNVERIFIED'};foreach($key in @('ownerRole','securityRole','controlDatabase','createTable','alterRole','alterSchema')){if($db[0][$key] -is [DBNull] -or $db[0][$key] -ne 0){throw 'EXCESSIVE_DATABASE_PRIVILEGE'}}
 $server=(Invoke-AutonomySql $Connection "SELECT IS_SRVROLEMEMBER('sysadmin',@login) sysadminRole,(SELECT COUNT(*) FROM sys.server_role_members WHERE member_principal_id=CONVERT(int,@serverId)) memberships,(SELECT COUNT(*) FROM sys.server_permissions WHERE grantee_principal_id=CONVERT(int,@serverId) AND state IN('G','W') AND permission_name<>'CONNECT SQL') explicitElevated;" @{login=$Principal.loginName;serverId=[string]$Principal.serverId})[0]
 if($server.sysadminRole -is [DBNull] -or $server.sysadminRole -ne 0 -or $server.memberships -ne 0 -or $server.explicitElevated -ne 0){throw 'EXCESSIVE_SERVER_PRIVILEGE'}
 $deletes=Invoke-AutonomyRestrictedRead $Connection $Principal.databaseName "SELECT COUNT(*) n FROM sys.tables t JOIN sys.schemas s ON s.schema_id=t.schema_id WHERE s.name='pai' AND HAS_PERMS_BY_NAME(QUOTENAME(s.name)+'.'+QUOTENAME(t.name),'OBJECT','DELETE')=1;"
 if($deletes.Count -ne 1 -or $deletes[0].n -ne 0){throw 'DELETE_PRIVILEGE_PRESENT'}
}
function Invoke-AutonomyPermissions {
 param([switch]$ExecutionAuthorized)
 Assert-AutonomyFiles|Out-Null
 if(-not $ExecutionAuthorized){return [pscustomobject]@{status='PROPOSAL_VERIFIED';stage='AUTONOMY_PERMISSIONS';sqlConnections=0;grants=0}}
 $c=$null;$stage='MIGRATION_EVIDENCE';$dispatched=$false;$result=[ordered]@{status='RUNNING';stage=$stage;grants=@();functionalWrites=0;automaticRetry=$false;administrativePrivilegesGranted=$false}
 try{
  $proof=Get-Content (Join-Path $script:PermissionsApi '.test-tmp/autonomy-release/migration-verified.json') -Raw -Encoding UTF8|ConvertFrom-Json
  if($proof.status -cne 'OK' -or $proof.independentlyVerified -ne $true -or $proof.originalPilotPreserved -ne $true){throw 'VERIFIED_0004_REQUIRED'}
  $proposal=Get-Content (Join-Path $script:PermissionsApi 'security/formulation-autonomy/r1/authorization.proposed.json') -Raw -Encoding UTF8|ConvertFrom-Json
  $stage='PERMISSION_PREFLIGHT';$c=Open-AutonomySql 'pai_poc_dev';Assert-AutonomyAdmission $c;$inventory=Assert-AutonomyPreserved $c;$principal=Get-AutonomyRuntimePrincipal $c
  Assert-AutonomyPrivilegeBoundary $c $principal
  $before=Get-AutonomyDirectPermissions $c $principal.databaseId;$effective=Get-AutonomyEffectivePermissions $c $principal.databaseName $proposal.permissions
  $missing=@($effective|Where-Object {-not $_.permitted});$allowed=@()
  foreach($p in $missing){$ids=(Invoke-AutonomySql $c "SELECT OBJECT_ID(@object) objectId,CASE WHEN @column='' THEN 0 ELSE COLUMNPROPERTY(OBJECT_ID(@object),@column,'ColumnId') END columnId;" @{object=$p.object;column=[string]$p.column})[0];if($ids.objectId -is [DBNull] -or $ids.columnId -is [DBNull]){throw 'PERMISSION_OBJECT_UNVERIFIED'};$allowed+=('1:{0}:{1}:{2}:G:' -f $ids.objectId,$ids.columnId,$p.permission)}
  $stage='GRANT_ONLY_MISSING';foreach($pair in @(@('pai.autonomy.runtimePrincipal',$principal.databaseName),@('pai.autonomy.grantApproval','FORMULATION_AUTONOMY_R1'))){Invoke-AutonomySql $c 'EXEC sys.sp_set_session_context @key=@k,@value=@v;' @{k=$pair[0];v=$pair[1]}|Out-Null}
  if($missing.Count){$dispatched=$true;Invoke-AutonomySql $c (Get-Content (Join-Path $script:PermissionsApi 'security/formulation-autonomy/r1/grant.proposed.sql') -Raw -Encoding UTF8)|Out-Null}
  $c.Dispose();$c=Open-AutonomySql 'pai_poc_dev';$stage='INDEPENDENT_PERMISSION_VERIFY';$principal=Get-AutonomyRuntimePrincipal $c;$after=Get-AutonomyDirectPermissions $c $principal.databaseId
  foreach($line in $before){if($line -cnotin $after){throw 'ORIGINAL_PERMISSION_CHANGED'}}
  $added=@($after|Where-Object {$_ -cnotin $before});if($added.Count -ne $missing.Count){throw 'PERMISSION_DELTA_DIFFERS'}
  foreach($line in $added){if(@($allowed|Where-Object {$line.StartsWith($_,[StringComparison]::Ordinal)}).Count -ne 1){throw 'UNAPPROVED_PERMISSION_ADDED'}}
  $verified=Get-AutonomyEffectivePermissions $c $principal.databaseName $proposal.permissions;if(@($verified|Where-Object {-not $_.permitted}).Count){throw 'EFFECTIVE_PERMISSION_MISSING'}
  Assert-AutonomyPrivilegeBoundary $c $principal;$final=Assert-AutonomyPreserved $c
  $result.status='OK';$result.grants=$missing;$result.grantedCount=$missing.Count;$result.effectivePermissions=$verified;$result.originalPilotPreserved=$true;$result.originalDigest=$final.digest;$result.independentlyVerified=$true;$stage='AUTONOMY_PERMISSIONS_VERIFIED'
 }catch{$e=$_.Exception;while($e.InnerException){$e=$e.InnerException};$result.status='FAILED';$result.errorClass=$e.GetType().Name;$result.sqlNumber=$e.Number;$result.outcomeRequiresInspection=$dispatched;if($e.Message -cmatch '^[A-Z_0-9]+$'){$result.category=$e.Message}}
 finally{if($c){$c.Dispose()};$result.stage=$stage;$folder=Join-Path $script:PermissionsApi '.test-tmp/autonomy-release';[IO.Directory]::CreateDirectory($folder)|Out-Null;$json=$result|ConvertTo-Json -Depth 12 -Compress;[IO.File]::WriteAllText((Join-Path $folder 'permissions-last-result.json'),$json,[Text.UTF8Encoding]::new($false));if($result.status -ceq 'OK'){[IO.File]::WriteAllText((Join-Path $folder 'permissions-verified.json'),$json,[Text.UTF8Encoding]::new($false))}}
 return [pscustomobject]$result
}
Export-ModuleMember -Function Invoke-AutonomyPermissions
