param([ValidateSet('Observer','Host','Check')][string]$Mode='Check')
# Personal identifiers only in private pipes/process memory; never command arguments/files/output.
$ErrorActionPreference='Stop'
$api=Split-Path $PSScriptRoot -Parent
$node='D:/PAI/tools/pai-local-24.22.0-4.16.0/node.exe'
$pipeName='pai-b7-private-read-r01'
$control=Join-Path $api '.test-tmp/block7/finish.request'
$sqlFile=Join-Path $PSScriptRoot 'sql/bloque6/prepare-or-reverse.sql'
$stage='START';$prepared=$false;$ambiguous=$false;$private=$null;$server=$null
function Emit-B7([string]$Stage,[string]$Status='OK') {
 [pscustomobject]@{stage=$Stage;status=$Status;writes=if($prepared){6}else{0}}|ConvertTo-Json -Compress
}
function Read-B7PrivateJson([string]$Json) {
 if($PSVersionTable.PSVersion -ge [version]'7.5'){return ConvertFrom-Json -InputObject $Json -DateKind String}
 return ConvertFrom-Json -InputObject $Json
}
function Open-B7Sql {
 $c=[Data.SqlClient.SqlConnection]::new('Data Source=lpc:.\PAIPOC;Initial Catalog=pai_poc_dev;Integrated Security=True;Encrypt=True;TrustServerCertificate=True;Connect Timeout=5;Application Name=PAI-B7-Controlled;Pooling=False')
 try{$c.Open();return $c}catch{$c.Dispose();throw}
}
function Invoke-B7Sql([Data.SqlClient.SqlConnection]$Connection,[string]$Text,[hashtable]$Parameters=@{}) {
 $command=$Connection.CreateCommand();$command.CommandText=$Text;$command.CommandTimeout=10;$reader=$null
 try {
  foreach($key in $Parameters.Keys){
   $p=$command.Parameters.Add('@'+$key,[Data.SqlDbType]::NVarChar,4000);$p.Value=[string]$Parameters[$key]
  }
  $reader=$command.ExecuteReader();$rows=@()
  do{while($reader.Read()){$r=@{};for($i=0;$i -lt $reader.FieldCount;$i++){$r[$reader.GetName($i)]=$reader.GetValue($i)};$rows+=,$r}}while($reader.NextResult())
  return ,$rows
 }finally{if($reader){$reader.Dispose()};$command.Dispose()}
}
function Assert-B7Target([Data.SqlClient.SqlConnection]$Connection){
 $r=(Invoke-B7Sql $Connection "SELECT CASE WHEN DB_NAME()='pai_poc_dev' AND CONVERT(nvarchar(128),SERVERPROPERTY('InstanceName'))='PAIPOC' AND CONVERT(varchar(20),DATABASEPROPERTYEX(DB_NAME(),'Status'))='ONLINE' AND CONVERT(varchar(30),CONNECTIONPROPERTY('net_transport'))='Shared memory' AND IS_SRVROLEMEMBER('sysadmin')=1 AND ORIGINAL_LOGIN() NOT LIKE N'%\PAIPOC[_]Test' AND @@TRANCOUNT=0 THEN 1 ELSE 0 END AS confirmed;")[0]
 if($r.confirmed -ne 1){throw 'TARGET_NOT_CONFIRMED'}
}
function Assert-B7NoInterference([Data.SqlClient.SqlConnection]$Connection){
 $query=Get-Content (Join-Path $PSScriptRoot 'sql/bloque6/concurrency.sql') -Raw -Encoding UTF8
 $state=(Invoke-B7Sql $Connection $query)[0]
 if($null -eq $state.otherRequests -or $null -eq $state.otherUserTransactions){throw 'CONCURRENCY_NOT_VERIFIED'}
 if($state.ignoredIdleBrokerRequests -gt 0){
  [pscustomobject]@{stage='IDLE_INTERNAL_BROKER_CLASSIFIED';ignoredIdleBrokerRequests=$state.ignoredIdleBrokerRequests;otherRequests=$state.otherRequests;otherUserTransactions=$state.otherUserTransactions}|ConvertTo-Json -Compress|Write-Host
 }
 if($state.otherRequests -ne 0 -or $state.otherUserTransactions -ne 0){
  [pscustomobject]@{stage='INCOMPATIBLE_ACTIVITY';otherRequests=$state.otherRequests;otherUserTransactions=$state.otherUserTransactions;ignoredIdleBrokerRequests=$state.ignoredIdleBrokerRequests}|ConvertTo-Json -Compress|Write-Host
  if($state.otherRequests -ne 0){throw 'CONCURRENT_REQUEST'}
  throw 'CONCURRENT_TRANSACTION'
 }
}
function Invoke-B7Action([ValidateSet('PREPARE','REVERSE')][string]$Action){
 if((Get-FileHash $sqlFile -Algorithm SHA256).Hash -cne $script:sqlHash){throw 'SCRIPT_CHANGED'}
 $connection=Open-B7Sql
 try{
  Assert-B7Target $connection
  # Recheck the approved catalog in this administrative connection before any DML.
  $migrationRoot=Join-Path $api 'migrations'
  $manifest=Get-Content (Join-Path $migrationRoot 'manifest.json') -Raw -Encoding UTF8|ConvertFrom-Json
  $r1Root=Join-Path $migrationRoot 'verifiers/0001_initial/r1'
  $r1=Get-Content (Join-Path $r1Root 'manifest.json') -Raw -Encoding UTF8|ConvertFrom-Json
  foreach($entry in $manifest.files.PSObject.Properties){if((Get-FileHash (Join-Path $migrationRoot $entry.Value.path) -Algorithm SHA256).Hash.ToLowerInvariant() -cne $entry.Value.sha256){throw 'MANIFEST_CHANGED'}}
  foreach($entry in $r1.files.PSObject.Properties){if((Get-FileHash (Join-Path $r1Root $entry.Value.path) -Algorithm SHA256).Hash.ToLowerInvariant() -cne $entry.Value.sha256){throw 'VERIFIER_CHANGED'}}
  $contexts=@{'pai.migration.database'='pai_poc_dev';'pai.migration.approval'='LOCAL_SYNTHETIC_ONLY';'pai.migration.upSha256'=$manifest.files.'up.sql'.sha256;'pai.migration.verifySha256'=$manifest.files.'verify.sql'.sha256;'pai.migration.downSha256'=$manifest.files.'down.development.sql'.sha256;'pai.verifier.revision'='r1';'pai.verifier.verifySha256'=$r1.files.'verify.sql'.sha256;'pai.verifier.downSha256'=$r1.files.'down.development.sql'.sha256}
  foreach($key in $contexts.Keys){[void](Invoke-B7Sql $connection 'EXEC sys.sp_set_session_context @key=@contextKey,@value=@contextValue;' @{contextKey=$key;contextValue=$contexts[$key]})}
  $verified=Invoke-B7Sql $connection (Get-Content (Join-Path $r1Root 'verify.sql') -Raw -Encoding UTF8)
  if($verified.Count -ne 1 -or $verified[0].Status -cne 'verified'){throw 'CATALOG_NOT_VERIFIED'}
  Assert-B7NoInterference $connection
  $values=@{'pai.b6.action'=$Action;'pai.b6.approval'='B6_SINGLE_IDENTITY_READ_ONLY';'pai.b6.validated_object_id'=$private.objectId;'pai.b6.valid_from'=$private.validFrom;'pai.b6.valid_until'=$private.validUntil}
  foreach($key in $values.Keys){[void](Invoke-B7Sql $connection 'EXEC sys.sp_set_session_context @key=@contextKey,@value=@contextValue;' @{contextKey=$key;contextValue=$values[$key]})}
  $script:ambiguous=$true
  $result=Invoke-B7Sql $connection (Get-Content $sqlFile -Raw -Encoding UTF8)
  if($result.Count -ne 1 -or $result[0].status -cne 'B6_ACTION_VERIFIED' -or $result[0].action -cne $Action){throw 'ACTION_NOT_CONFIRMED'}
  $script:ambiguous=$false
 }finally{$values=$null;$contexts=$null;$connection.Dispose()}
}
function Assert-B7Six {
 if((Get-FileHash $sqlFile -Algorithm SHA256).Hash -cne $script:sqlHash){throw 'SCRIPT_CHANGED'}
 # Reuse exact, reviewed EXCEPT/count validation without invoking PREPARE or any DML.
 $source=Get-Content $sqlFile -Raw -Encoding UTF8
 $match=[regex]::Match($source,'(?s)(  IF @Rows<>6 THROW.*?)(?=  IF @Action=N''REVERSE'')')
 if(-not $match.Success){throw 'VALIDATOR_NOT_FOUND'}
 $sql="DECLARE @Actor uniqueidentifier=CONVERT(uniqueidentifier,@oid),@Tenant uniqueidentifier='9c6cb0e9-1c0e-4137-ac54-6ba138984ef2',@From datetime2(3)=CONVERT(datetime2(3),@start,126),@Until datetime2(3)=CONVERT(datetime2(3),@finish,126); DECLARE @Rows bigint=0;"
 foreach($table in @('InstitutionalUsers','Dependencies','Fichas','Activities','AccessAssignments','Reports','AuditEvents','IdempotencyRecords')){$sql+=' SELECT @Rows=@Rows+COUNT_BIG(*) FROM pai.['+$table+'];'}
 $sql+=" IF EXISTS(SELECT 1 FROM pai.Reports) OR EXISTS(SELECT 1 FROM pai.AuditEvents) OR EXISTS(SELECT 1 FROM pai.IdempotencyRecords) THROW 52607,'Unexpected results',1; "
 $sql+=$match.Groups[1].Value+" SELECT 6 AS verifiedRows;"
 if($sql -match '\b(INSERT|UPDATE|DELETE|MERGE|ALTER|DROP)\b'){throw 'READ_ONLY_VALIDATOR_REQUIRED'}
 $connection=Open-B7Sql
 try{Assert-B7Target $connection;$rows=Invoke-B7Sql $connection $sql @{oid=$private.objectId;start=$private.validFrom;finish=$private.validUntil};if($rows.Count -ne 1 -or $rows[0].verifiedRows -ne 6){throw 'INVENTORY_NOT_CONFIRMED'}}finally{$connection.Dispose();$sql=$null;$source=$null}
}
function Test-B7HostReady {
 $listeners=@(Get-NetTCPConnection -State Listen -LocalPort 7071 -ErrorAction SilentlyContinue)
 if($listeners.Count -eq 0){return $false}
 if($listeners.Count -ne 1 -or $listeners[0].LocalAddress -cne '127.0.0.1'){throw 'LISTENER_NOT_ISOLATED'}
 $record=Get-CimInstance Win32_Process -Filter ('ProcessId='+$listeners[0].OwningProcess)
 $owner=Invoke-CimMethod -InputObject $record -MethodName GetOwnerSid
 $sid=([Security.Principal.NTAccount]::new([Environment]::MachineName,'PAIPOC_Test')).Translate([Security.Principal.SecurityIdentifier]).Value
 $expected='D:\PAI\tools\pai-local-24.22.0-4.16.0\node_modules\azure-functions-core-tools\bin\func.exe'
 if($owner.ReturnValue -ne 0 -or $owner.Sid -cne $sid -or $record.ExecutablePath -ine $expected -or (Get-FileHash $expected -Algorithm SHA256).Hash -cne 'D0DC30421F3E82AB91213E4D3340735A3DCF656A0A036EB39C6A3E608DF98CE3'){throw 'HOST_NOT_CONFIRMED'}
 return $true
}
try {
 if($Mode -eq 'Check'){
  $tokens=$null;$errors=$null;[void][Management.Automation.Language.Parser]::ParseFile($PSCommandPath,[ref]$tokens,[ref]$errors)
  if($errors.Count){throw 'INVALID_SCRIPT'};Emit-B7 'LOCAL_CHECK';return
 }
 $identity=[Security.Principal.WindowsIdentity]::GetCurrent()
 $restricted=([Security.Principal.NTAccount]::new([Environment]::MachineName,'PAIPOC_Test')).Translate([Security.Principal.SecurityIdentifier])
 if($Mode -eq 'Host'){
  $stage='RESTRICTED_IDENTITY'
  if($identity.User.Value -cne $restricted.Value -or ([Security.Principal.WindowsPrincipal]::new($identity)).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)){throw 'RESTRICTED_IDENTITY_REQUIRED'}
  if($env:PAI_L8E4_TRIAL -or $env:PAI_B6_READ_TRIAL -or $env:NODE_OPTIONS){throw 'PREVIOUS_TRIAL_PRESENT'}
  $stage='PRIVATE_PIPE'
  $client=[IO.Pipes.NamedPipeClientStream]::new('.', $pipeName,[IO.Pipes.PipeDirection]::InOut,[IO.Pipes.PipeOptions]::None,[Security.Principal.TokenImpersonationLevel]::Identification)
  $saved=@{}
  foreach($key in @('PAI_API_IDENTITY_CONFIG','PAI_B6_READ_TRIAL')){$saved[$key]=[Environment]::GetEnvironmentVariable($key,'Process')}
  try{
   $client.Connect(10000)
   $reader=[IO.StreamReader]::new($client);$writer=[IO.StreamWriter]::new($client);$writer.AutoFlush=$true
   $line=$reader.ReadLine();if(-not $line -or $line.Length -gt 20000){throw 'PRIVATE_PIPE_INVALID'}
   $payload=Read-B7PrivateJson $line;$line=$null
   if($payload.trial.enabled -cne 'B6_READ_R01' -or $payload.trial.tenantId -cne '9c6cb0e9-1c0e-4137-ac54-6ba138984ef2'){throw 'PRIVATE_PIPE_INVALID'}
   $env:PAI_API_IDENTITY_CONFIG=$payload.identity|ConvertTo-Json -Depth 5 -Compress
   $env:PAI_B6_READ_TRIAL=$payload.trial|ConvertTo-Json -Compress
   $writer.WriteLine('CONFIGURATION_RECEIVED');$writer.Flush()
   $payload=$null;$client.Dispose()
   Emit-B7 'PRIVATE_CONFIGURATION_RECEIVED'
   & (Join-Path $PSScriptRoot 'start-http-sql-local.ps1') -ToolsDirectory 'D:/PAI/tools/pai-local-24.22.0-4.16.0'
   [pscustomobject]@{stage='B7_HOST_EXIT';nativeExitCode=$LASTEXITCODE;privateConfigurationRemovedOnReturn=$true}|ConvertTo-Json -Compress
  }finally{foreach($key in $saved.Keys){[Environment]::SetEnvironmentVariable($key,$saved[$key],'Process')};$payload=$null;$client.Dispose()}
  return
 }
 $stage='OBSERVER_IDENTITY'
 if($identity.User.Value -ceq $restricted.Value){throw 'SEPARATE_OBSERVER_REQUIRED'}
 $stage='INITIAL_PREFLIGHT'
 $preflight=& (Join-Path $PSScriptRoot 'sql/bloque6/preflight-block7.ps1') -AllowLowPhysicalMemory
 $check=Read-B7PrivateJson ($preflight -join '')
 if($check.status -cne 'OK'){throw 'PRECONDITION_NOT_CONFIRMED'}
 $script:sqlHash=(Get-FileHash $sqlFile -Algorithm SHA256).Hash
 if(Test-Path -LiteralPath $control){throw 'STALE_CONTROL_REQUEST'}
 $stage='ENTRA_CAPTURE';Emit-B7 $stage 'WAITING_FOR_MICROSOFT'
 $start=[Diagnostics.ProcessStartInfo]::new();$start.FileName=$node;$start.UseShellExecute=$false;$start.CreateNoWindow=$true;$start.WindowStyle=[Diagnostics.ProcessWindowStyle]::Hidden
 $start.Arguments='"'+(Join-Path $PSScriptRoot 'l8e4-http-trial.mjs')+'" --capture-private-pipe';$start.RedirectStandardOutput=$true;$start.RedirectStandardError=$true
 $capture=[Diagnostics.Process]::Start($start)
 try{
  $out=$capture.StandardOutput.ReadToEndAsync();$err=$capture.StandardError.ReadToEndAsync()
  if(-not $capture.WaitForExit(610000)){$capture.Kill();throw 'CAPTURE_TIMEOUT'}
  $raw=$out.GetAwaiter().GetResult();$errors=$err.GetAwaiter().GetResult()
  if($capture.ExitCode -ne 0 -or $errors.Length -ne 0 -or $raw.Length -gt 2048){throw 'CAPTURE_FAILED'}
  $captured=Read-B7PrivateJson $raw
 }finally{$capture.Dispose();$raw=$null;$errors=$null;$out=$null;$err=$null}
 if($captured.enabled -cne 'L8E4_R01' -or $captured.tenantId -cne '9c6cb0e9-1c0e-4137-ac54-6ba138984ef2' -or $captured.mode -cne 'write'){throw 'VALIDATED_IDENTITY_REQUIRED'}
 $private=@{enabled='B6_READ_R01';tenantId=$captured.tenantId;objectId=$captured.objectId;validFrom=$captured.validFrom;validUntil=$captured.validUntil};$captured=$null
 $publicOutput=@(& $node (Join-Path $PSScriptRoot 'institutional-readiness.mjs') --session-configuration)
 if($LASTEXITCODE -ne 0){throw 'PUBLIC_CONFIGURATION_INVALID'}
 $public=Read-B7PrivateJson ($publicOutput -join '');$publicOutput=$null
 $stage='PRIVATE_PIPE'
 $security=[IO.Pipes.PipeSecurity]::new();$security.SetAccessRuleProtection($true,$false);$security.SetOwner($identity.User)
 $security.AddAccessRule([IO.Pipes.PipeAccessRule]::new($identity.User,[IO.Pipes.PipeAccessRights]::FullControl,[Security.AccessControl.AccessControlType]::Allow))
 $security.AddAccessRule([IO.Pipes.PipeAccessRule]::new($restricted,[IO.Pipes.PipeAccessRights]::ReadWrite,[Security.AccessControl.AccessControlType]::Allow))
 $server=[IO.Pipes.NamedPipeServerStream]::new($pipeName,[IO.Pipes.PipeDirection]::InOut,1,[IO.Pipes.PipeTransmissionMode]::Message,[IO.Pipes.PipeOptions]::Asynchronous,32768,32768,$security)
 Emit-B7 'VALIDATED_IDENTITY_CAPTURED';Emit-B7 'RESTRICTED_HOST_COMMAND_READY'
 $wait=$server.WaitForConnectionAsync();if(-not $wait.Wait(300000)){throw 'RESTRICTED_CONSOLE_TIMEOUT'}
 $clientIdentity=[Security.Principal.NTAccount]::new($server.GetImpersonationUserName())
 if($clientIdentity.Translate([Security.Principal.SecurityIdentifier]).Value -cne $restricted.Value){throw 'PIPE_CLIENT_NOT_RESTRICTED'}
 $writer=[IO.StreamWriter]::new($server);$writer.AutoFlush=$true;$reader=[IO.StreamReader]::new($server)
 $writer.WriteLine((@{trial=$private;identity=$public}|ConvertTo-Json -Depth 6 -Compress));$writer.Flush();$public=$null
 $ack=$reader.ReadLineAsync();if(-not $ack.Wait(10000) -or $ack.Result -cne 'CONFIGURATION_RECEIVED'){throw 'PRIVATE_HANDOFF_NOT_CONFIRMED'}
 $server.Dispose();$server=$null
 $stage='HOST_READY';$deadline=[DateTime]::UtcNow.AddSeconds(120)
 while(-not (Test-B7HostReady)){if([DateTime]::UtcNow -gt $deadline){throw 'HOST_NOT_READY'};Start-Sleep -Seconds 1}
 Emit-B7 $stage
 $stage='PREPARE';Invoke-B7Action 'PREPARE';$prepared=$true
 $stage='INDEPENDENT_SIX_ROWS';Assert-B7Six;Emit-B7 $stage
 $stage='REAL_REACT_READS';Emit-B7 $stage 'WAITING_FOR_INSTITUTIONAL_READS'
 while(-not (Test-Path -LiteralPath $control)){Start-Sleep -Seconds 1}
 $stage='HOST_STOPPED';if(Test-B7HostReady){throw 'HOST_STILL_RUNNING'}
 $stage='PRE_REVERSE_INDEPENDENT_INVENTORY';Assert-B7Six;Emit-B7 $stage
 $stage='REVERSE';Invoke-B7Action 'REVERSE';$prepared=$false;Emit-B7 $stage
 $stage='FINAL_PREFLIGHT'
 $final=& (Join-Path $PSScriptRoot 'sql/bloque6/preflight-block7.ps1') -AllowLowPhysicalMemory
 $checked=Read-B7PrivateJson ($final -join '');if($checked.status -cne 'OK'){throw 'FINAL_INTEGRITY_NOT_CONFIRMED'}
 Emit-B7 'FINAL_INTEGRITY_CONFIRMED'
}catch{
 $reason=if($_.FullyQualifiedErrorId -cin @('CONCURRENT_REQUEST','CONCURRENT_TRANSACTION','CONCURRENCY_NOT_VERIFIED','CATALOG_NOT_VERIFIED','TARGET_NOT_CONFIRMED','SCRIPT_CHANGED','MANIFEST_CHANGED','VERIFIER_CHANGED','HOST_NOT_CONFIRMED','HOST_NOT_READY','HOST_STILL_RUNNING','CAPTURE_FAILED','RESTRICTED_CONSOLE_TIMEOUT','PIPE_CLIENT_NOT_RESTRICTED','PRIVATE_HANDOFF_NOT_CONFIRMED','INVENTORY_NOT_CONFIRMED','FINAL_INTEGRITY_NOT_CONFIRMED')){$_.FullyQualifiedErrorId}else{'UNCLASSIFIED_TECHNICAL_FAILURE'}
 $failure=$_.Exception;$sqlNumber=$null
 while($failure){if($failure -is [Data.SqlClient.SqlException]){$sqlNumber=$failure.Number;break};if(-not $failure.InnerException){break};$failure=$failure.InnerException}
 [pscustomobject]@{status='FAILED';stage=$stage;category='B7_SESSION_STOPPED';reason=$reason;errorClass=$failure.GetType().Name;sqlNumber=$sqlNumber;prepared=$prepared;ambiguous=$ambiguous;personalIdentifiersDisplayed=$false}|ConvertTo-Json -Compress
 exit 1
}finally{if($server){$server.Dispose()};$private=$null;$captured=$null;$public=$null;$identity=$null}
