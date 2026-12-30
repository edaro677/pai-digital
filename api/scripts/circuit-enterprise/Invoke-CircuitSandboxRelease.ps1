[CmdletBinding()]
param(
 [ValidateSet('Plan','Verify','Apply')][string]$Mode='Plan',
 [string]$ServerInstance,
 [string]$Database,
 [switch]$RunApprovedSandbox,
 [string]$ApprovalReference,
 [string]$VerifiedRestoreReceipt
)
$ErrorActionPreference='Stop'
$proposalRoot=[IO.Path]::GetFullPath((Join-Path $PSScriptRoot '../../migration-proposals/0005_quarterly_circuit'))
$manifest=Get-Content -LiteralPath (Join-Path $proposalRoot 'model.json') -Raw | ConvertFrom-Json
if($Mode -eq 'Plan'){
 [ordered]@{status='PREPARED_ONLY';schema=$manifest.version;proposedTables=$manifest.tables.Count;sqlConnections=0;writes=0;activationExecuted=$false}|ConvertTo-Json -Compress
 return
}
if(-not $RunApprovedSandbox -or [string]::IsNullOrWhiteSpace($ApprovalReference)){throw 'EXPLICIT_INDEPENDENT_SANDBOX_APPROVAL_REQUIRED'}
if($ServerInstance -notmatch '^[A-Za-z0-9_.()\\,-]{1,128}$' -or $ServerInstance -match '(?i)(^|\\)PAIPOC($|,)') {throw 'INSTITUTIONAL_INSTANCE_FORBIDDEN'}
if($Database -notmatch '^pai_circuit_sandbox_[A-Za-z0-9_]{1,64}$'){throw 'DISPOSABLE_DATABASE_REQUIRED'}
if($Mode -eq 'Apply'){
 if(-not (Test-Path -LiteralPath $VerifiedRestoreReceipt -PathType Leaf)){throw 'VERIFIED_RESTORE_RECEIPT_REQUIRED'}
 $receipt=Get-Content -LiteralPath $VerifiedRestoreReceipt -Raw | ConvertFrom-Json
 if($receipt.serverInstance -ne $ServerInstance -or $receipt.database -ne $Database -or $receipt.backupChecksumVerified -ne $true -or $receipt.restoreChecked -ne $true -or $receipt.checkdbPassed -ne $true -or $receipt.syntheticOnly -ne $true){throw 'RESTORE_RECEIPT_NOT_CONFIRMED'}
}
# This branch is never executed by Plan or by regression tests. No SQL credentials are accepted.
$builder=New-Object System.Data.SqlClient.SqlConnectionStringBuilder
$builder.DataSource=$ServerInstance;$builder.InitialCatalog=$Database;$builder.IntegratedSecurity=$true;$builder.ConnectTimeout=10
$connection=New-Object System.Data.SqlClient.SqlConnection $builder.ConnectionString
try{
 $connection.Open()
 $command=$connection.CreateCommand();$command.CommandTimeout=10
 $command.CommandText="SELECT DB_NAME() AS DatabaseName,CONVERT(nvarchar(128),SERVERPROPERTY('InstanceName')) AS InstanceName;"
 $reader=$command.ExecuteReader();try{if(-not $reader.Read() -or $reader['DatabaseName'] -ne $Database -or $reader['InstanceName'] -eq 'PAIPOC'){throw 'SANDBOX_TARGET_NOT_CONFIRMED'}}finally{$reader.Close()}
 if($Mode -eq 'Apply'){
  $command.CommandText="EXEC sys.sp_set_session_context @key=N'pai.circuit.proposal.approval',@value=N'DISPOSABLE_CIRCUIT_SCHEMA_REVIEW';";[void]$command.ExecuteNonQuery()
  $command.CommandText=Get-Content -LiteralPath (Join-Path $proposalRoot 'up.proposed.sql') -Raw;[void]$command.ExecuteNonQuery()
 }
 $command.CommandText=Get-Content -LiteralPath (Join-Path $proposalRoot 'verify.proposed.sql') -Raw
 $reader=$command.ExecuteReader();try{if(-not $reader.Read() -or $reader['DefinitionHash'] -ne $manifest.definitionHash){throw 'SCHEMA_VERIFICATION_FAILED'}}finally{$reader.Close()}
 [ordered]@{status='SANDBOX_SCHEMA_VERIFIED';mode=$Mode;institutionalTarget=$false;activationExecuted=$false;permissionsGranted=0;functionalWrites=0}|ConvertTo-Json -Compress
}finally{if($connection){$connection.Dispose()}}
