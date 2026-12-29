# Scope C release: review/import has no SQL or identity capture side effects.
Import-Module (Join-Path $PSScriptRoot 'AutonomyDatabaseRelease.psm1') -Force -DisableNameChecking
Import-Module (Join-Path $PSScriptRoot 'DocumentSqlTrial.psm1') -Force -DisableNameChecking
$script:ScopeFile=Join-Path (Split-Path $PSScriptRoot -Parent) '.test-tmp/autonomy-release/proposed-scope-public.json'
$script:ScopeDigest='694427532fe1527b4d14ef6cf9e670edb5a504153115a1b7e605efd3adacfee1'
function Get-AutonomyApprovedProposal([string]$ApprovedDigest){
 if($ApprovedDigest -cne $script:ScopeDigest -or (Get-FileHash $script:ScopeFile -Algorithm SHA256).Hash.ToLowerInvariant() -cne $ApprovedDigest){throw 'EXACT_SCOPE_C_APPROVAL_REQUIRED'}
 $p=Get-Content $script:ScopeFile -Raw -Encoding UTF8|ConvertFrom-Json
 foreach($key in @('validFrom','validUntil')){if($p.$key -is [DateTime]){$p.$key=$p.$key.ToUniversalTime().ToString('yyyy-MM-ddTHH:mm:ss.fffZ')}}
 if($p.revision -cne 'AUTONOMY_SCOPE_20261221_R2' -or $p.validUntil -cne '2026-12-30T23:00:00.000Z' -or $p.dependency.id -cne 'autonomia-2027-dep'){throw 'SCOPE_C_CHANGED'}
 return $p
}
function Get-AutonomyScopePreview {
 $p=Get-AutonomyApprovedProposal $script:ScopeDigest
 return [pscustomobject]@{status='PREVIEW_ONLY';digest=$script:ScopeDigest;periods=$p.periods;dependency=$p.dependency;validUntil=$p.validUntil;newStructuralRows=1;functionalPreload=0;activation=$false;sqlConnections=0}
}
function Assert-AutonomyScopeData($Connection,$Before,$Transaction=$null){
 $after=Get-DocumentInventory $Connection $Transaction
 if($after.total -ne 31 -or $after.counts.Dependencies -ne 2){throw 'SCOPE_C_INVENTORY_DIFFERS'}
 foreach($table in $Before.tableDigests.Keys){if($table -ne 'Dependencies' -and $Before.tableDigests[$table] -cne $after.tableDigests[$table]){throw 'ORIGINAL_PILOT_CHANGED'}}
 $old=(Invoke-DocumentSql $Connection "SELECT CONVERT(varchar(64),HASHBYTES('SHA2_256',(SELECT * FROM pai.Dependencies WHERE Id<>@id ORDER BY Id FOR JSON PATH,INCLUDE_NULL_VALUES)),2) h;" @{id='autonomia-2027-dep'} $Transaction)[0]
 if($old.h -cne $Before.tableDigests.Dependencies){throw 'ORIGINAL_DEPENDENCY_CHANGED'}
 $new=Invoke-DocumentSql $Connection 'SELECT Id,Label FROM pai.Dependencies WHERE Id=@id;' @{id='autonomia-2027-dep'} $Transaction
 if($new.Count -ne 1 -or $new[0].Label -cne 'Dependencia sintética de autonomía 2027'){throw 'NEW_DEPENDENCY_DIFFERS'}
 $empty=(Invoke-DocumentSql $Connection 'SELECT (SELECT COUNT_BIG(*) FROM pai.PlanningFichaScopes)+(SELECT COUNT_BIG(*) FROM pai.PlanningFichaPortfolios) n;' @{} $Transaction)[0]
 if($empty.n -ne 0){throw 'FUNCTIONAL_PRELOAD_DETECTED'}
 return $after
}
function Initialize-ApprovedAutonomyScope {
 param([Parameter(Mandatory)][string]$ApprovedDigest,[switch]$ExecutionAuthorized)
 $proposal=Get-AutonomyApprovedProposal $ApprovedDigest
 if(-not $ExecutionAuthorized){return Get-AutonomyScopePreview}
 $connection=$null;$transaction=$null;$dispatched=$false;$stage='SCOPE_C_PREFLIGHT'
 $result=[ordered]@{status='RUNNING';stage=$stage;digest=$ApprovedDigest;automaticRetry=$false;functionalPreload=0;personalIdentifiersDisplayed=$false}
 try {
  $proof=Get-Content (Join-Path (Split-Path $PSScriptRoot -Parent) '.test-tmp/autonomy-release/permissions-verified.json') -Raw|ConvertFrom-Json
  if($proof.status -cne 'OK' -or $proof.independentlyVerified -ne $true -or $proof.grantedCount -ne 5){throw 'FIVE_PERMISSIONS_VERIFIED_REQUIRED'}
  $now=[DateTimeOffset]::UtcNow;if($now -lt [DateTimeOffset]::Parse($proposal.validFrom) -or $now -ge [DateTimeOffset]::Parse($proposal.validUntil)){throw 'SCOPE_C_WINDOW_INACTIVE'}
  $connection=Open-AutonomySql 'pai_poc_dev';Assert-AutonomyAdmission $connection
  $before=Assert-AutonomyPreserved $connection
  $users=Invoke-AutonomySql $connection "SELECT Id,TenantId,DirectoryObjectId,Enabled FROM pai.InstitutionalUsers WHERE Id IN('pilot-2027-t1-planeacion','pilot-2027-t1-gestor') ORDER BY Id;"
  if($users.Count -ne 2 -or @($users|Where-Object {-not $_.Enabled}).Count -or @($users|ForEach-Object {[string]$_.DirectoryObjectId}|Select-Object -Unique).Count -ne 2 -or @($users|ForEach-Object {[string]$_.TenantId}|Select-Object -Unique).Count -ne 1){throw 'PRESERVED_IDENTITIES_REQUIRED'}
  $admin=@($users|Where-Object {$_.Id -ceq 'pilot-2027-t1-planeacion'})[0];$manager=@($users|Where-Object {$_.Id -ceq 'pilot-2027-t1-gestor'})[0]
  if(-not $admin -or -not $manager){throw 'PRESERVED_IDENTITIES_REQUIRED'}
  $identityText=& 'D:/PAI/tools/pai-local-24.22.0-4.16.0/node.exe' 'D:/PAI/pai-digital-react/api/scripts/institutional-readiness.mjs' --session-configuration
  if($LASTEXITCODE -ne 0){throw 'APPROVED_IDENTITY_CONFIGURATION_REQUIRED'}
  $identity=$identityText|ConvertFrom-Json
  if($identity.tenantId -ine [string]$admin.TenantId){throw 'APPROVED_TENANT_DIFFERS'}
  $configuration=[ordered]@{approvalReference=$ApprovedDigest;tenantId=[string]$admin.TenantId;namespace=$proposal.namespace;years=@(2027);validFrom=$proposal.validFrom;validUntil=$proposal.validUntil;administrators=@(@{userId=$admin.Id;objectId=[string]$admin.DirectoryObjectId;dependencyIds=@($proposal.dependency.id)});managers=@(@{userId=$manager.Id;objectId=[string]$manager.DirectoryObjectId});earlyReporting=@{approvalReference=$ApprovedDigest;periods=$proposal.periods}}
  $stage='SCOPE_C_STRUCTURAL_INSERT'
  Assert-AutonomyAdmission $connection
  $transaction=$connection.BeginTransaction([Data.IsolationLevel]::Serializable)
  $locked=Get-DocumentInventory $connection $transaction
  if($locked.digest -cne $before.digest){throw 'PILOT_CHANGED_BEFORE_INSERT'}
  $existing=Invoke-DocumentSql $connection 'SELECT COUNT_BIG(*) n FROM pai.Dependencies WITH(UPDLOCK,HOLDLOCK) WHERE Id=@id;' @{id=$proposal.dependency.id} $transaction
  if($existing[0].n -ne 0){throw 'SCOPE_C_ALREADY_PRESENT_NO_RETRY'}
  $dispatched=$true
  Invoke-DocumentSql $connection 'INSERT pai.Dependencies(Id,Label) VALUES(@id,@label);' @{id=$proposal.dependency.id;label=$proposal.dependency.label} $transaction|Out-Null
  Assert-AutonomyScopeData $connection $before $transaction|Out-Null
  $transaction.Commit();$transaction.Dispose();$transaction=$null
  $stage='SCOPE_C_INDEPENDENT_VERIFY';$connection.Dispose();$connection=Open-AutonomySql 'pai_poc_dev'
  $after=Assert-AutonomyScopeData $connection $before
  $result.status='OK';$result.stage='AUTONOMY_SCOPE_PROVISIONED';$result.totalRows=$after.total;$result.insertedDependencies=1;$result.originalRowsPreserved=30;$result.validUntil=$proposal.validUntil;$result.automaticCleanup=$false
  $receipt=Join-Path (Split-Path $PSScriptRoot -Parent) '.test-tmp/autonomy-release/scope-verified.json'
  [IO.File]::WriteAllText($receipt,($result|ConvertTo-Json -Depth 8 -Compress),[Text.UTF8Encoding]::new($false))
  # PRIVATE return value: coordinator must never format this envelope or write it to disk.
  return @{result=[pscustomobject]$result;configuration=$configuration;identityConfiguration=$identity}
 } catch {
  if($transaction){try{$transaction.Rollback()}catch{};$transaction.Dispose();$transaction=$null}
  $e=$_.Exception;while($e.InnerException){$e=$e.InnerException}
  $result.status='FAILED';$result.stage=$stage;$result.outcomeRequiresInspection=$dispatched;$result.errorClass=$e.GetType().Name;$result.sqlNumber=$e.Number
  if($e.Message -cmatch '^[A-Z_0-9]+$'){$result.category=$e.Message}
  return @{result=[pscustomobject]$result}
 } finally {if($connection){$connection.Dispose()};$users=$null;$admin=$null;$manager=$null;$identityText=$null;$configuration=$null;$identity=$null}
}
Export-ModuleMember -Function Get-AutonomyScopePreview,Initialize-ApprovedAutonomyScope