$ErrorActionPreference='Stop'
$root=Join-Path $PSScriptRoot '../../scripts'
$module=Import-Module (Join-Path $root 'AutonomyDatabaseRelease.psm1') -PassThru -Force -DisableNameChecking
& $module {
 $script:Opened=0;$script:Statements=0
 function Open-AutonomySql([string]$Database){$script:Opened++;$c=[pscustomobject]@{};$c|Add-Member ScriptMethod Dispose {};return $c}
 function Invoke-AutonomySql { $script:Statements++;throw 'UNEXPECTED_SQL_IN_GUARD_TEST' }
 function Assert-AutonomyAdmission {throw 'SQL_MEMORY_PRESSURE'}
 $review=Invoke-AutonomyBackupTrial
 if($review.status -cne 'FILES_VERIFIED' -or $script:Opened -ne 0 -or $script:Statements -ne 0){throw 'FILE_REVIEW_CONNECTED_TO_SQL'}
 $apply=Invoke-AutonomyApply
 if($apply.status -cne 'FILES_VERIFIED' -or $script:Opened -ne 0){throw 'UNAUTHORIZED_APPLY_CONNECTED'}
 $pressure=Invoke-AutonomyBackupTrial -ExecutionAuthorized
 if($pressure.status -cne 'FAILED' -or $pressure.category -cne 'SQL_MEMORY_PRESSURE' -or $pressure.backupRecoverable -ne $false -or $pressure.trialApplied -ne $false -or $script:Opened -ne 1 -or $script:Statements -ne 0){throw 'MEMORY_PRESSURE_DID_NOT_BLOCK_BACKUP'}
 [pscustomobject]@{status='OK';stage='AUTONOMY_RELEASE_GUARDS';cases=3;realSqlConnections=0;realSqlWrites=0;version=$PSVersionTable.PSVersion.ToString()}|ConvertTo-Json -Compress
}
Import-Module (Join-Path $root 'AutonomyPermissionsRelease.psm1') -Force -DisableNameChecking
$review=Invoke-AutonomyPermissions
if($review.status -cne 'PROPOSAL_VERIFIED' -or $review.sqlConnections -ne 0 -or $review.grants -ne 0){throw 'UNAUTHORIZED_PERMISSION_REVIEW_CHANGED_DATA'}
[pscustomobject]@{status='OK';stage='AUTONOMY_PERMISSION_REVIEW';realSqlConnections=0;realSqlWrites=0}|ConvertTo-Json -Compress
