param([switch]$Read)
# Read-only readiness inventory. No grants, role membership, DDL, DML or resource activation.
$ErrorActionPreference='Stop'
$api=Split-Path $PSScriptRoot -Parent
$proposal=Get-Content (Join-Path $api 'migrations/0003_planning_review/permissions.proposed.json') -Raw -Encoding UTF8|ConvertFrom-Json
if($proposal.grantee -cne 'PAIPOC_Test' -or @($proposal.core).Count -ne 18 -or @($proposal.optionalActivityAdministration).Count -ne 2){throw 'UNEXPECTED_PERMISSION_PROPOSAL'}
if(-not $Read){[pscustomobject]@{status='FILES_VERIFIED_PERMISSION_STATE_NOT_QUERIED';principal='PAIPOC_Test';core=18;optional=2;sqlConnections=0;grantsExecuted=0}|ConvertTo-Json -Compress;return}
. (Join-Path $PSScriptRoot 'b7-read-session.ps1') -Mode Check
$connection=$null;$stage='CONNECT'
try{
 $connection=Open-B7Sql;Assert-B7Target $connection
 $stage='MIGRATION_HISTORY'
 $history=Invoke-B7Sql $connection 'SELECT MigrationId,CatalogSha256 FROM pai_meta.SchemaMigrations ORDER BY MigrationId;'
 $stage='FUNCTIONAL_INVENTORY'
 $inventory=@{}
 $tables=@('InstitutionalUsers','Dependencies','Fichas','AccessAssignments','Activities','Reports','AuditEvents','IdempotencyRecords','ActivityGoals','ReportEvidence','ReportSubmissions','EvidenceVerifications')
 if(@($history|Where-Object {$_.MigrationId -ceq '0003_planning_review'}).Count -eq 1){$tables+=@('PlanningCatalogs','PlanningReviews','PlanningCommands','PlanningPortfolios','PlanningReportDetails')}
 foreach($table in $tables){
  $inventory[$table]=[long](Invoke-B7Sql $connection ('SELECT COUNT_BIG(*) AS total FROM pai.['+$table+'];'))[0].total
 }
 $stage='PRINCIPAL_RESOLUTION'
 $login=[Environment]::MachineName+'\PAIPOC_Test'
 $principal=Invoke-B7Sql $connection 'SELECT name,principal_id FROM sys.database_principals WHERE sid=SUSER_SID(@login);' @{login=$login}
 if($principal.Count -ne 1){throw 'RUNTIME_PRINCIPAL_NOT_UNIQUE'}
 $rows=@();$stage='EFFECTIVE_PERMISSIONS'
 foreach($section in @('core','optionalActivityAdministration')){
  foreach($item in $proposal.$section){
   if($item.permission -cnotin @('SELECT','INSERT','UPDATE')){throw 'FORBIDDEN_PERMISSION'}
   $object=[string]$item.object;$column=if($item.column){[string]$item.column}else{''}
   if($object -cnotmatch '^(pai\.(PlanningCatalogs|PlanningReviews|PlanningCommands|ActivityGoals|PlanningPortfolios|PlanningReportDetails|Activities)|pai_meta\.SchemaMigrations)$' -or $column -cnotmatch '^(|DocumentJson|MigrationId|ConfigurationJson|ReportVersion|Difficulties|HistoryJson|Description)$'){throw 'UNEXPECTED_PERMISSION_TARGET'}
   $sql=@'
DECLARE @exists bit=CASE WHEN OBJECT_ID(@object,'U') IS NOT NULL THEN 1 ELSE 0 END;
EXECUTE AS USER=@principal;
BEGIN TRY
 SELECT @exists AS objectExists,CASE WHEN @column=N'' THEN HAS_PERMS_BY_NAME(@object,N'OBJECT',@permission) ELSE HAS_PERMS_BY_NAME(@object,N'OBJECT',@permission,@column,N'COLUMN') END AS effective;
 REVERT;
END TRY BEGIN CATCH REVERT; THROW; END CATCH;
'@
   $row=(Invoke-B7Sql $connection $sql @{principal=$principal[0].name;object=$object;column=$column;permission=$item.permission})[0]
   $rows+=@{object=$object;column=if($column){$column}else{$null};permission=$item.permission;indispensable=($section -ceq 'core');objectExists=($row.objectExists -eq $true);effective=if($row.effective -is [DBNull]){$null}else{$row.effective}}
  }
 }
 $stage='NEGATIVE_PRIVILEGES'
 $negativeSql=@'
EXECUTE AS USER=@principal;
BEGIN TRY
 SELECT IS_MEMBER('db_owner') AS dbOwner,
 HAS_PERMS_BY_NAME(DB_NAME(),'DATABASE','CONTROL') AS controlDatabase,
 HAS_PERMS_BY_NAME(DB_NAME(),'DATABASE','CREATE TABLE') AS createTable,
 HAS_PERMS_BY_NAME(DB_NAME(),'DATABASE','ALTER') AS alterDatabase,
 HAS_PERMS_BY_NAME('pai.PlanningCatalogs','OBJECT','DELETE') AS deleteCatalogs,
 HAS_PERMS_BY_NAME('pai.PlanningReviews','OBJECT','DELETE') AS deleteReviews,
 HAS_PERMS_BY_NAME('pai.PlanningCommands','OBJECT','DELETE') AS deleteCommands,
 HAS_PERMS_BY_NAME('pai.PlanningPortfolios','OBJECT','DELETE') AS deletePortfolios,
 HAS_PERMS_BY_NAME('pai.PlanningReportDetails','OBJECT','DELETE') AS deleteDetails;
 REVERT;
END TRY BEGIN CATCH REVERT; THROW; END CATCH;
'@
 $negative=(Invoke-B7Sql $connection $negativeSql @{principal=$principal[0].name})[0]
 $connection.Dispose();$connection=$null
 [pscustomobject]@{status='OK';stage='PLANNING_AUTHORIZATION_READ_ONLY';principal='PAIPOC_Test';principalResolvedExactly=$true;history=@($history|ForEach-Object {$_.MigrationId});functionalInventory=$inventory;permissions=$rows;negativePrivileges=$negative;grantsExecuted=0;writes=0;closed=$true}|ConvertTo-Json -Depth 8 -Compress
}catch{
 $value=$_.Exception;while($value.InnerException){$value=$value.InnerException}
 [pscustomobject]@{status='FAILED';stage=$stage;errorClass=$value.GetType().Name;sqlNumber=$value.Number;grantsExecuted=0;writes=0}|ConvertTo-Json -Compress
 exit 1
}finally{if($connection){$connection.Dispose()}}
