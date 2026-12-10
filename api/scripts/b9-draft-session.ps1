param([ValidateSet('Observer','Host','Check')][string]$Mode='Check',[switch]$ResumeCreated,[switch]$RecoverCreatedAndRestart)
# B9 reuses B7 private pipes, restricted launcher, native observer and concurrency policy.
$ErrorActionPreference='Stop'
$b9Mode=$Mode
. (Join-Path $PSScriptRoot 'b7-read-session.ps1') -Mode Check
. (Join-Path $PSScriptRoot 'sql/r1-catalog-execution.ps1')
$Mode=$b9Mode
if($RecoverCreatedAndRestart){$ResumeCreated=$true}
$pipeName='pai-b9-private-draft-r01'
$control=Join-Path $api '.test-tmp/block9/action.request'
$planRoot=Join-Path $PSScriptRoot 'sql/bloque8'
$stage='START';$prepared=$false;$ambiguous=$false;$private=$null;$server=$null;$inventoryStage='PARENTS';$ctx=@{};$updatedSqlDigest=$null
function Emit-B9([string]$name,[string]$status='OK',[int]$rows=0){[pscustomobject]@{stage=$name;status=$status;verifiedRows=$rows;personalIdentifiersDisplayed=$false}|ConvertTo-Json -Compress}
function Test-B9ReadCheckCanPause([bool]$Prepared,[bool]$Ambiguous,[string]$Action){return ($Prepared -and -not $Ambiguous -and $Action -cin @('Created','Updated','Restart','Finish'))}
function Assert-B9StableUpdatedInventory([string]$State,[string]$Digest){
 if($State -ceq 'UPDATED' -and ($script:updatedSqlDigest -cnotmatch '^[0-9a-f]{64}$' -or $Digest -cne $script:updatedSqlDigest)){throw 'UPDATED_INVENTORY_CHANGED'}
}
function Wait-B9ReadAdmission([scriptblock]$Probe,[scriptblock]$Pause={param($seconds) Start-Sleep -Seconds $seconds}){
 # Only a successful DMV read with insufficient budget is retried. Native SQL
 # errors and timeouts remain failures; no mutation belongs in this probe.
 if($script:ambiguous){throw 'AMBIGUOUS_SQL_OUTCOME'}
 for($attempt=0;$attempt -lt 3;$attempt++){
  try{& $Probe|Out-Null;return}
  catch{
   if($_.FullyQualifiedErrorId -cne 'QUERY_MEMORY_NOT_READY' -or $attempt -eq 2){throw}
   Emit-B9 'WAITING_FOR_SQL_READ_ADMISSION' 'WAITING'|Write-Host
   & $Pause 20
  }
 }
}
function Set-B9Context($connection,[hashtable]$values){foreach($key in $values.Keys){$parentStage=$script:stage;$script:stage='SESSION_CONTEXT:'+ $key;[void](Invoke-B7Sql $connection 'EXEC sys.sp_set_session_context @key=@k,@value=@v;' @{k=$key;v=$values[$key]});$script:stage=$parentStage}}
function Invoke-B9CatalogObserved($connection,[string]$sql){
 $id=(Invoke-B7Sql $connection 'SELECT @@SPID AS id;')[0].id
 $directory=Join-Path $api '.test-tmp/block9';[void][IO.Directory]::CreateDirectory($directory)
 $tag=[Guid]::NewGuid().ToString('N');$ready=Join-Path $directory ($tag+'.ready');$stop=Join-Path $directory ($tag+'.stop')
 $source=Join-Path $directory ($tag+'.source.sql');[IO.File]::WriteAllText($source,$sql,[Text.UTF8Encoding]::new($false))
 $start=[Diagnostics.ProcessStartInfo]::new();$start.FileName=Join-Path $env:SystemRoot 'System32/WindowsPowerShell/v1.0/powershell.exe';$start.UseShellExecute=$false;$start.CreateNoWindow=$true;$start.WindowStyle=[Diagnostics.ProcessWindowStyle]::Hidden
 $start.Arguments='-NoProfile -File "'+(Join-Path $PSScriptRoot 'sql/b9-catalog-watch.ps1')+'" -SessionId '+$id+' -ReadyFile "'+$ready+'" -StopFile "'+$stop+'" -SourceFile "'+$source+'"';$start.RedirectStandardOutput=$true;$start.RedirectStandardError=$true
 $watch=[Diagnostics.Process]::Start($start);$out=$watch.StandardOutput.ReadToEndAsync();$err=$watch.StandardError.ReadToEndAsync()
 try{
  $limit=[DateTime]::UtcNow.AddSeconds(5)
  while(-not [IO.File]::Exists($ready)){if($watch.HasExited -or [DateTime]::UtcNow -gt $limit){throw 'CATALOG_WATCH_NOT_READY'};Start-Sleep -Milliseconds 20}
  # Exactly the original synchronous execution, including its existing timeout.
  return ,(Invoke-B7Sql $connection $sql)
 }finally{
  [IO.File]::WriteAllText($stop,'STOP',[Text.UTF8Encoding]::new($false))
  if(-not $watch.WaitForExit(5000)){$watch.Kill();$watch.WaitForExit()}
  $raw=$out.GetAwaiter().GetResult();$errors=$err.GetAwaiter().GetResult()
  if($watch.ExitCode -eq 0 -and $errors.Length -eq 0 -and $raw.Length -le 64000){try{$diagnostic=Read-B7PrivateJson $raw;$diagnostic|ConvertTo-Json -Depth 6 -Compress|Write-Host}catch{}}
  $watch.Dispose();$raw=$null;$errors=$null
  foreach($file in @($ready,$stop,$source)){if([IO.File]::Exists($file)){[IO.File]::Delete($file)}}
 }
}
function Assert-B9Files {
 $plan=Get-Content (Join-Path $planRoot 'sha256.json') -Raw -Encoding UTF8|ConvertFrom-Json
 foreach($file in $plan.PSObject.Properties){if((Get-FileHash (Join-Path $planRoot $file.Name) -Algorithm SHA256).Hash.ToLowerInvariant() -cne $file.Value){throw 'B9_MANIFEST_CHANGED'}}
}
function Assert-B9Catalog($connection){
 $parentStage=$script:stage;$script:stage='B9_TARGET'
 Assert-B7Target $connection
 $script:stage='B9_MANIFESTS'
 $migrationRoot=Join-Path $api 'migrations';$manifest=Get-Content (Join-Path $migrationRoot 'manifest.json') -Raw|ConvertFrom-Json
 $r1Root=Join-Path $migrationRoot 'verifiers/0001_initial/r1';$r1=Get-Content (Join-Path $r1Root 'manifest.json') -Raw|ConvertFrom-Json
 foreach($file in $manifest.files.PSObject.Properties){if((Get-FileHash (Join-Path $migrationRoot $file.Value.path) -Algorithm SHA256).Hash.ToLowerInvariant() -cne $file.Value.sha256){throw 'B9_MANIFEST_CHANGED'}}
 foreach($file in $r1.files.PSObject.Properties){if((Get-FileHash (Join-Path $r1Root $file.Value.path) -Algorithm SHA256).Hash.ToLowerInvariant() -cne $file.Value.sha256){throw 'B9_MANIFEST_CHANGED'}}
 Set-B9Context $connection @{'pai.migration.database'='pai_poc_dev';'pai.migration.approval'='LOCAL_SYNTHETIC_ONLY';'pai.migration.upSha256'=$manifest.files.'up.sql'.sha256;'pai.migration.verifySha256'=$manifest.files.'verify.sql'.sha256;'pai.migration.downSha256'=$manifest.files.'down.development.sql'.sha256;'pai.verifier.revision'='r1';'pai.verifier.verifySha256'=$r1.files.'verify.sql'.sha256;'pai.verifier.downSha256'=$r1.files.'down.development.sql'.sha256}
 $script:stage='QUERY_MEMORY_BUDGET'
 $budget=Read-R1QueryMemoryBudget {param($name,$sql) $script:stage=$name;Invoke-B7Sql $connection $sql}
 $script:stage='QUERY_MEMORY_BUDGET_VALIDATE'
 if(-not (Test-R1QueryMemoryBudget $budget)){
  [pscustomobject]@{stage='QUERY_MEMORY_BUDGET_VALIDATE';status='FAILED';queryMemoryBudget=$budget;writes=0;personalIdentifiersDisplayed=$false}|ConvertTo-Json -Depth 4 -Compress|Write-Host
  throw 'QUERY_MEMORY_NOT_READY'
 }
 $script:stage='CATALOG_VERIFIER_R1';$execution=Get-R1CatalogExecution (Get-Content (Join-Path $r1Root 'verify.sql') -Raw -Encoding UTF8)
 $v=Invoke-B7Sql $connection $execution.sql
 if($v.Count -ne 1 -or $v[0].Status -cne 'verified'){throw 'CATALOG_NOT_VERIFIED'}
 $script:stage=$parentStage
}
function Invoke-B9Action([string]$action,[string]$state,[string]$digest=''){
 Assert-B9Files
 if($action -ne 'INSPECT' -and (Test-B7HostReady)){throw 'HOST_STILL_RUNNING'}
 $connection=Open-B7Sql
 try{
  if($action -ceq 'PREPARE'){
   Wait-B9ReadAdmission {
    Assert-B9Catalog $connection;Assert-B7NoInterference $connection
    $script:stage='PREPARE_MEMORY_FLAGS'
    $memory=(Invoke-B7Sql $connection 'SELECT process_virtual_memory_low AS virtualLow FROM sys.dm_os_process_memory;')[0]
    if($memory.virtualLow -ne $false){throw 'PRECONDITION_NOT_CONFIRMED'}
   }
  }else{Assert-B9Catalog $connection;Assert-B7NoInterference $connection}
  Set-B9Context $connection $ctx
  Set-B9Context $connection @{'pai.b8.action'=$action;'pai.b8.stage'=$state;'pai.b8.approval'=@{PREPARE='PREPARE_B8_SYNTHETIC_ONLY';INSPECT='INSPECT_B8_ONLY';CLEANUP='CLEAN_B8_SYNTHETIC_AUDIT_ONLY'}[$action];'pai.b8.host_stopped'=$(if($action -eq 'INSPECT'){'0'}else{'1'});'pai.b8.independent_sql_digest'=$digest}
  if($action -ne 'INSPECT'){$script:ambiguous=$true}
  $result=Invoke-B7Sql $connection (Get-Content (Join-Path $planRoot 'draft-trial.sql') -Raw -Encoding UTF8)
  if($result.Count -ne 1 -or $result[0].Status -cne 'B8_INVENTORY_VERIFIED' -or $result[0].Action -cne $action -or $result[0].Stage -cne $state){throw 'INVENTORY_NOT_CONFIRMED'}
  $script:ambiguous=$false;return $result[0]
 }finally{$connection.Dispose()}
}
function Read-B9Versions([string]$state){
 $connection=Open-B7Sql
 try{
  Assert-B7Target $connection
  # Read private technical receipts only, never disclose actor identifiers or report content.
  $r=Invoke-B7Sql $connection "SELECT r.Id AS id,r.RV AS currentRowversion,JSON_VALUE(a.AfterJson,'$.version') AS firstVersion FROM pai.Reports r JOIN pai.AuditEvents a ON a.ActorId=r.CreatedBy AND a.Action='poc:report-created' AND JSON_VALUE(a.AfterJson,'$.id')=r.Id WHERE r.ActivityId='b8-20261028-r01-activity' AND r.PeriodKey='b8-periodo-sintetico' AND r.CreatedBy='b8-20261028-r01-user';"
  if($r.Count -ne 1){throw 'RECEIPTS_NOT_CONFIRMED'}
  $r[0].currentVersion=Convert-B9Rowversion $r[0].currentRowversion
  if($r[0].id -cnotmatch '^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$' -or $r[0].firstVersion -cnotmatch '^rv1:[0-9a-f]{16}$' -or $r[0].currentVersion -cnotmatch '^rv1:[0-9a-f]{16}$'){throw 'RECEIPTS_NOT_CONFIRMED'}
  if($ctx.ContainsKey('pai.b8.report_id') -and ($ctx['pai.b8.report_id'] -cne $r[0].id -or $ctx['pai.b8.created_version'] -cne $r[0].firstVersion)){throw 'RECEIPTS_CHANGED'}
  $ctx['pai.b8.report_id']=$r[0].id;$ctx['pai.b8.created_version']=$r[0].firstVersion
  if($state -eq 'UPDATED'){$ctx['pai.b8.updated_version']=$r[0].currentVersion}
 }finally{$connection.Dispose()}
}
function Convert-B9Rowversion($bytes){
 if($bytes -isnot [byte[]] -or $bytes.Length -ne 8){throw 'RECEIPTS_NOT_CONFIRMED'}
 return 'rv1:'+([BitConverter]::ToString($bytes).Replace('-','').ToLowerInvariant())
}
function Assert-B9History([string]$state){
 Assert-B9Files
 $connection=Open-B7Sql
 try{
  Assert-B7Target $connection
  Set-B9Context $connection @{'pai.b8.approval'='READ_B8_HISTORY_ONLY';'pai.b8.report_id'=$ctx['pai.b8.report_id']}
  $history=Invoke-B7Sql $connection (Get-Content (Join-Path $planRoot 'history.sql') -Raw -Encoding UTF8)
  $expected=if($state -ceq 'UPDATED'){2}else{1}
  if($history.Count -ne $expected -or $history[0].Action -cne 'poc:report-created' -or $history[0].AfterVersion -cne $ctx['pai.b8.created_version']){throw 'HISTORY_NOT_CONFIRMED'}
  if($expected -eq 2 -and ($history[1].Action -cne 'poc:report-updated' -or $history[1].BeforeVersion -cne $ctx['pai.b8.created_version'] -or $history[1].AfterVersion -cne $ctx['pai.b8.updated_version'])){throw 'HISTORY_NOT_CONFIRMED'}
  Emit-B9 'INDEPENDENT_AUDIT_IDEMPOTENCY_HISTORY' 'OK' $expected
 }finally{$connection.Dispose();$history=$null}
}
function Read-B9ExistingBinding([switch]$ForCleanup){
 # Recovery only: revalidate Entra identity against unchanged original SQL window.
 # Never recreate parents, extend assignments or infer identity from a client parameter.
 $connection=Open-B7Sql
 try{
  Assert-B9Catalog $connection;Assert-B7NoInterference $connection
  $rows=Invoke-B7Sql $connection "SELECT u.TenantId,u.DirectoryObjectId,a.Id,CONVERT(nvarchar(23),a.ValidFrom,126)+N'Z' AS validFrom,CONVERT(nvarchar(23),a.ValidUntil,126)+N'Z' AS validUntil FROM pai.InstitutionalUsers u JOIN pai.AccessAssignments a ON a.UserId=u.Id WHERE u.Id='b8-20261028-r01-user' AND u.Enabled=1 AND a.Enabled=1 AND a.FichaId='b8-20261028-r01-ficha' AND ((a.Id='b8-20261028-r01-read' AND a.Capability='poc:read') OR (a.Id='b8-20261028-r01-edit' AND a.Capability='poc:edit-report'));"
  if($rows.Count -ne 2){throw 'EXISTING_BINDING_NOT_CONFIRMED'}
  foreach($row in $rows){if($row.TenantId.ToString('D') -cne $private.tenantId -or $row.DirectoryObjectId.ToString('D') -cne $private.objectId -or $row.validFrom -cne $rows[0].validFrom -or $row.validUntil -cne $rows[0].validUntil){throw 'EXISTING_BINDING_NOT_CONFIRMED'}}
  if(([DateTime]::Parse($rows[0].validUntil)-[DateTime]::Parse($rows[0].validFrom)).TotalSeconds -gt 3600){throw 'EXISTING_BINDING_NOT_CONFIRMED'}
  if(-not $ForCleanup -and -not ([DateTime]::Parse($rows[0].validFrom).ToUniversalTime() -lt [DateTime]::UtcNow -and [DateTime]::UtcNow -lt [DateTime]::Parse($rows[0].validUntil).ToUniversalTime())){throw 'EXISTING_WINDOW_EXPIRED'}
  $private.validFrom=$rows[0].validFrom;$private.validUntil=$rows[0].validUntil
 }finally{$connection.Dispose();$rows=$null}
}
function Receive-B9Identity {
 $script:stage='ENTRA_CAPTURE';Emit-B9 $script:stage 'WAITING_FOR_MICROSOFT'|Write-Host
 $start=[Diagnostics.ProcessStartInfo]::new();$start.FileName=$node;$start.UseShellExecute=$false;$start.CreateNoWindow=$true;$start.WindowStyle=[Diagnostics.ProcessWindowStyle]::Hidden;$start.Arguments='"'+(Join-Path $PSScriptRoot 'l8e4-http-trial.mjs')+'" --capture-private-pipe';$start.RedirectStandardOutput=$true;$start.RedirectStandardError=$true
 $capture=[Diagnostics.Process]::Start($start)
 try{$out=$capture.StandardOutput.ReadToEndAsync();$err=$capture.StandardError.ReadToEndAsync();if(-not $capture.WaitForExit(610000)){$capture.Kill();throw 'CAPTURE_TIMEOUT'};$raw=$out.GetAwaiter().GetResult();$errors=$err.GetAwaiter().GetResult();if($capture.ExitCode -ne 0 -or $errors.Length -ne 0 -or $raw.Length -gt 2048){throw 'CAPTURE_FAILED'};$captured=Read-B7PrivateJson $raw}finally{$capture.Dispose();$raw=$null;$errors=$null;$out=$null;$err=$null}
 if($captured.enabled -cne 'L8E4_R01' -or $captured.tenantId -cne '9c6cb0e9-1c0e-4137-ac54-6ba138984ef2' -or $captured.mode -cne 'write'){throw 'VALIDATED_IDENTITY_REQUIRED'}
 return @{enabled='B8_DRAFT_PREPARED';tenantId=$captured.tenantId;objectId=$captured.objectId;validFrom=$captured.validFrom;validUntil=$captured.validUntil};$captured=$null
}
function Send-B9Host {
 if(Test-B7HostReady){throw 'HOST_STILL_RUNNING'}
 $security=[IO.Pipes.PipeSecurity]::new();$security.SetAccessRuleProtection($true,$false);$security.SetOwner($identity.User)
 $security.AddAccessRule([IO.Pipes.PipeAccessRule]::new($identity.User,[IO.Pipes.PipeAccessRights]::FullControl,[Security.AccessControl.AccessControlType]::Allow))
 $security.AddAccessRule([IO.Pipes.PipeAccessRule]::new($restricted,[IO.Pipes.PipeAccessRights]::ReadWrite,[Security.AccessControl.AccessControlType]::Allow))
 $script:server=[IO.Pipes.NamedPipeServerStream]::new($pipeName,[IO.Pipes.PipeDirection]::InOut,1,[IO.Pipes.PipeTransmissionMode]::Message,[IO.Pipes.PipeOptions]::Asynchronous,32768,32768,$security)
 try{
  Emit-B9 'RESTRICTED_HOST_COMMAND_READY'
  if(-not $server.WaitForConnectionAsync().Wait(300000)){throw 'RESTRICTED_CONSOLE_TIMEOUT'}
  $clientIdentity=[Security.Principal.NTAccount]::new($server.GetImpersonationUserName())
  if($clientIdentity.Translate([Security.Principal.SecurityIdentifier]).Value -cne $restricted.Value){throw 'PIPE_CLIENT_NOT_RESTRICTED'}
  $writer=[IO.StreamWriter]::new($server);$writer.AutoFlush=$true;$reader=[IO.StreamReader]::new($server)
  $writer.WriteLine('B9_READONLY_PREFLIGHT');$writer.Flush()
  $ack=$reader.ReadLineAsync();if(-not $ack.Wait(60000) -or $ack.Result -cne 'RESTRICTED_PREFLIGHT_VERIFIED'){throw 'PRIVATE_HANDOFF_NOT_CONFIRMED'}
  Emit-B9 'RESTRICTED_PREFLIGHT_VERIFIED'
  $script:stage='POST_RESTRICTED_PREFLIGHT';$connection=Open-B7Sql
  try{Wait-B9ReadAdmission {Assert-B9Catalog $connection;Assert-B7NoInterference $connection}}finally{$connection.Dispose()}
  if(-not $script:private){
   $script:private=Receive-B9Identity
   $publicOutput=@(& $node (Join-Path $PSScriptRoot 'institutional-readiness.mjs') --session-configuration);if($LASTEXITCODE -ne 0){throw 'PUBLIC_CONFIGURATION_INVALID'}
   $script:public=Read-B7PrivateJson ($publicOutput -join '');$publicOutput=$null
   $script:ctx=@{'pai.b8.validated_object_id'=$private.objectId;'pai.b8.valid_from'=$private.validFrom;'pai.b8.valid_until'=$private.validUntil}
  }
  if(-not $script:prepared){
   $script:stage='PREPARE';$r=Invoke-B9Action 'PREPARE' 'PARENTS';$script:prepared=$true;Emit-B9 'PREPARE' 'OK' $r.VerifiedRows
   $script:stage='INDEPENDENT_PARENTS';$r=Invoke-B9Action 'INSPECT' 'PARENTS';Emit-B9 'INDEPENDENT_PARENTS' 'OK' $r.VerifiedRows
  }
  $trial=$private.Clone();if($ctx.ContainsKey('pai.b8.report_id')){
   if(-not $ctx.ContainsKey('pai.b8.created_version')){throw 'CREATED_VERSION_NOT_CONFIRMED'}
   $trial.reportId=$ctx['pai.b8.report_id'];$trial.createdVersion=$ctx['pai.b8.created_version']
  }
  $writer.WriteLine((@{trial=$trial;identity=$public}|ConvertTo-Json -Depth 6 -Compress));$writer.Flush();$trial=$null
  $received=$reader.ReadLineAsync();if(-not $received.Wait(10000) -or $received.Result -cne 'CONFIGURATION_RECEIVED'){throw 'PRIVATE_HANDOFF_NOT_CONFIRMED'}
  $writer.WriteLine('INVENTORY_VERIFIED_START_HOST');$writer.Flush()
 }finally{$server.Dispose();$script:server=$null}
 $deadline=[DateTime]::UtcNow.AddSeconds(120)
 while(-not (Test-B7HostReady)){if([DateTime]::UtcNow -gt $deadline){throw 'HOST_NOT_READY'};Start-Sleep -Seconds 1}
 Emit-B9 'HOST_READY'
}
try{
 if($Mode -eq 'Check'){$tokens=$null;$errors=$null;[void][Management.Automation.Language.Parser]::ParseFile($PSCommandPath,[ref]$tokens,[ref]$errors);if($errors.Count){throw 'INVALID_SCRIPT'};Emit-B9 'LOCAL_CHECK';return}
 $identity=[Security.Principal.WindowsIdentity]::GetCurrent();$restricted=([Security.Principal.NTAccount]::new([Environment]::MachineName,'PAIPOC_Test')).Translate([Security.Principal.SecurityIdentifier])
 if($Mode -eq 'Host'){
  $stage='RESTRICTED_IDENTITY'
  if($identity.User.Value -cne $restricted.Value -or ([Security.Principal.WindowsPrincipal]::new($identity)).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)){throw 'RESTRICTED_IDENTITY_REQUIRED'}
  if($env:PAI_L8E4_TRIAL -or $env:PAI_B6_READ_TRIAL -or $env:PAI_B9_DRAFT_TRIAL -or $env:NODE_OPTIONS){throw 'PREVIOUS_TRIAL_PRESENT'}
  $saved=@{};foreach($key in @('PAI_API_IDENTITY_CONFIG','PAI_B9_DRAFT_TRIAL')){$saved[$key]=[Environment]::GetEnvironmentVariable($key,'Process')}
  $client=[IO.Pipes.NamedPipeClientStream]::new('.',$pipeName,[IO.Pipes.PipeDirection]::InOut,[IO.Pipes.PipeOptions]::None,[Security.Principal.TokenImpersonationLevel]::Identification)
  try{
   $stage='PRIVATE_PIPE';$client.Connect(10000);$reader=[IO.StreamReader]::new($client);$writer=[IO.StreamWriter]::new($client);$writer.AutoFlush=$true
   if($reader.ReadLine() -cne 'B9_READONLY_PREFLIGHT'){throw 'PRIVATE_PIPE_INVALID'}
   $stage='RESTRICTED_SQL_PREFLIGHT'
   $preflight=@(& (Join-Path $PSScriptRoot 'start-http-sql-local.ps1') -ToolsDirectory 'D:/PAI/tools/pai-local-24.22.0-4.16.0' -CheckOnly)
   $verified=$preflight|Where-Object {$_ -is [string] -and $_.StartsWith('{')}|Select-Object -Last 1
   $preflight|Where-Object {$_ -is [string] -and $_.StartsWith('{')}|ForEach-Object {$_|Write-Host}
   if(-not $verified -or (Read-B7PrivateJson $verified).status -cne 'OK'){throw 'RESTRICTED_PREFLIGHT_FAILED'}
   $writer.WriteLine('RESTRICTED_PREFLIGHT_VERIFIED');$writer.Flush()
   Emit-B9 'WAITING_FOR_VALIDATED_CONFIGURATION'
   # This is the existing interactive Entra capture window, not a SQL timeout.
   $configuration=$reader.ReadLineAsync();if(-not $configuration.Wait(620000)){throw 'PRIVATE_CONFIGURATION_TIMEOUT'}
   $line=$configuration.Result;if(-not $line -or $line.Length -gt 20000){throw 'PRIVATE_PIPE_INVALID'};$payload=Read-B7PrivateJson $line;$line=$null
   if($payload.trial.enabled -cne 'B8_DRAFT_PREPARED' -or $payload.trial.tenantId -cne '9c6cb0e9-1c0e-4137-ac54-6ba138984ef2'){throw 'PRIVATE_PIPE_INVALID'}
   $env:PAI_API_IDENTITY_CONFIG=$payload.identity|ConvertTo-Json -Depth 5 -Compress;$env:PAI_B9_DRAFT_TRIAL=$payload.trial|ConvertTo-Json -Compress
   $payload=$null;Emit-B9 'PRIVATE_CONFIGURATION_RECEIVED';$writer.WriteLine('CONFIGURATION_RECEIVED');$writer.Flush()
   $startAck=$reader.ReadLineAsync();if(-not $startAck.Wait(60000) -or $startAck.Result -cne 'INVENTORY_VERIFIED_START_HOST'){throw 'PREPARE_NOT_CONFIRMED'}
   $client.Dispose()
   & (Join-Path $PSScriptRoot 'start-http-sql-local.ps1') -ToolsDirectory 'D:/PAI/tools/pai-local-24.22.0-4.16.0'
  }finally{foreach($key in $saved.Keys){[Environment]::SetEnvironmentVariable($key,$saved[$key],'Process')};$payload=$null;$client.Dispose()}
  Emit-B9 'HOST_EXIT_CONFIGURATION_REMOVED';return
 }
 $stage='INITIAL_PREFLIGHT'
 if($identity.User.Value -ceq $restricted.Value){throw 'SEPARATE_OBSERVER_REQUIRED'}
 if(Test-Path -LiteralPath $control){throw 'STALE_CONTROL_REQUEST'}
 [void][IO.Directory]::CreateDirectory((Split-Path $control -Parent))
 if($ResumeCreated){
  if(Test-B7HostReady){throw 'HOST_STILL_RUNNING'}
  $connection=Open-B7Sql
  try{Assert-B9Catalog $connection;$stage='RECOVERY_CONCURRENCY';Assert-B7NoInterference $connection;$stage='RECOVERY_MEMORY_FLAGS';$memory=(Invoke-B7Sql $connection 'SELECT process_physical_memory_low AS physicalLow,process_virtual_memory_low AS virtualLow FROM sys.dm_os_process_memory;')[0];if($memory.virtualLow -ne $false){throw 'PRECONDITION_NOT_CONFIRMED'}}finally{$connection.Dispose()}
  Emit-B9 'RESUME_CATALOG_PREFLIGHT'
 }else{
  Wait-B9ReadAdmission {
   $script:check=Read-B7PrivateJson ((& (Join-Path $PSScriptRoot 'sql/bloque6/preflight-block7.ps1') -AllowLowPhysicalMemory) -join '')
   if($check.status -cne 'OK'){
    [pscustomobject]@{stage='INITIAL_PREFLIGHT_DETAIL';failedStage=$check.stage;sqlNumber=$check.sqlNumber;memoryFlags=$check.memoryFlags;queryMemoryBudget=$check.queryMemoryBudget;writes=0}|ConvertTo-Json -Depth 5 -Compress|Write-Host
    if($check.stage -ceq 'QUERY_MEMORY_BUDGET_VALIDATE' -and $null -eq $check.sqlNumber -and $check.queryMemoryBudget.Count -eq 2){throw 'QUERY_MEMORY_NOT_READY'}
    throw 'PRECONDITION_NOT_CONFIRMED'
   }
  }
 }
 Assert-B9Files;Emit-B9 $stage
 if($ResumeCreated){
 $private=Receive-B9Identity
 if($ResumeCreated){$freshPrivate=$private.Clone();Read-B9ExistingBinding -ForCleanup:$RecoverCreatedAndRestart}
 $publicOutput=@(& $node (Join-Path $PSScriptRoot 'institutional-readiness.mjs') --session-configuration);if($LASTEXITCODE -ne 0){throw 'PUBLIC_CONFIGURATION_INVALID'};$public=Read-B7PrivateJson ($publicOutput -join '');$publicOutput=$null
 $ctx=@{'pai.b8.validated_object_id'=$private.objectId;'pai.b8.valid_from'=$private.validFrom;'pai.b8.valid_until'=$private.validUntil}
 if($ResumeCreated){
  $prepared=$true;$stage='RESUME_CREATED_INSPECT';Read-B9Versions 'CREATED';$r=Invoke-B9Action 'INSPECT' 'CREATED';$inventoryStage='CREATED';Emit-B9 $stage 'OK' $r.VerifiedRows;Assert-B9History 'CREATED'
  if($RecoverCreatedAndRestart){
   $stage='RECOVERY_CLEANUP_CREATED';$clean=Invoke-B9Action 'CLEANUP' 'CREATED' $r.SqlInventorySha256;$prepared=$false;Emit-B9 $stage 'OK' $clean.VerifiedRows
   $check=Read-B7PrivateJson ((& (Join-Path $PSScriptRoot 'sql/bloque6/preflight-block7.ps1') -AllowLowPhysicalMemory) -join '');if($check.status -cne 'OK'){throw 'FINAL_INTEGRITY_NOT_CONFIRMED'};Emit-B9 'RECOVERY_EMPTY_INTEGRITY_CONFIRMED'
   if(-not ($freshPrivate.validFrom -clt [DateTime]::UtcNow.ToString("yyyy-MM-ddTHH:mm:ss.fff'Z'") -and [DateTime]::UtcNow.ToString("yyyy-MM-ddTHH:mm:ss.fff'Z'") -clt $freshPrivate.validUntil)){throw 'FRESH_WINDOW_EXPIRED'}
   $private=$freshPrivate;$ctx=@{'pai.b8.validated_object_id'=$private.objectId;'pai.b8.valid_from'=$private.validFrom;'pai.b8.valid_until'=$private.validUntil};$inventoryStage='PARENTS'
   Emit-B9 'FRESH_TRIAL_REQUIRES_RESTRICTED_PREFLIGHT'
  }
  $freshPrivate=$null
 }
 }
 $stage='HOST_HANDOFF'
 try{Send-B9Host;$stage='REAL_REACT_CREATE';Emit-B9 $stage 'WAITING_FOR_REACT'}
 catch{if($prepared -and -not $ambiguous){Emit-B9 'HOST_HANDOFF_PAUSED' 'FAILED'}else{throw}}
 while($true){
  while(-not (Test-Path -LiteralPath $control)){Start-Sleep -Seconds 1}
  $action=([IO.File]::ReadAllText($control)).Trim();Remove-Item -LiteralPath $control
  $stage=$action
  try{switch -CaseSensitive ($action){
   'Created' {if($inventoryStage -cne 'PARENTS'){throw 'PHASE_INVALID'};Read-B9Versions 'CREATED';$r=Invoke-B9Action 'INSPECT' 'CREATED';Assert-B9History 'CREATED';$inventoryStage='CREATED';Emit-B9 'INDEPENDENT_CREATE' 'OK' $r.VerifiedRows}
   'Updated' {
    # Creation is context already validated previously; UPDATED still checks all
    # parents, both immutable histories/outcomes, current content and versions.
    if($inventoryStage -cnotin @('PARENTS','CREATED')){throw 'PHASE_INVALID'}
    Read-B9Versions 'UPDATED';$r=Invoke-B9Action 'INSPECT' 'UPDATED';Assert-B9History 'UPDATED'
    $updatedSqlDigest=$r.SqlInventorySha256;$inventoryStage='UPDATED';Emit-B9 'INDEPENDENT_UPDATE' 'OK' $r.VerifiedRows
   }
   'Restart' {
    if($inventoryStage -cnotin @('PARENTS','CREATED','UPDATED')){throw 'PHASE_INVALID'}
    if(Test-B7HostReady){throw 'HOST_STILL_RUNNING'}
    $r=Invoke-B9Action 'INSPECT' $inventoryStage;Assert-B9StableUpdatedInventory $inventoryStage $r.SqlInventorySha256;Emit-B9 'RESTART_INDEPENDENT_INVENTORY' 'OK' $r.VerifiedRows
    # Keep the original identity/window and existing rows; never PREPARE twice.
    Send-B9Host;Emit-B9 'RESTART_RECOVERY_READY'
   }
   'Finish' {
    if(Test-B7HostReady){throw 'HOST_STILL_RUNNING'}
    $r=Invoke-B9Action 'INSPECT' $inventoryStage;Assert-B9StableUpdatedInventory $inventoryStage $r.SqlInventorySha256;Emit-B9 'INDEPENDENT_PRECLEANUP' 'OK' $r.VerifiedRows
    if($inventoryStage -ceq 'UPDATED'){Emit-B9 'REPLAY_CONFLICT_INVENTORY_UNCHANGED' 'OK' $r.VerifiedRows}
    if($inventoryStage -cne 'PARENTS'){Assert-B9History $inventoryStage}
    $clean=Invoke-B9Action 'CLEANUP' $inventoryStage $r.SqlInventorySha256;$prepared=$false;Emit-B9 'CLEANUP' 'OK' $clean.VerifiedRows
    $check=Read-B7PrivateJson ((& (Join-Path $PSScriptRoot 'sql/bloque6/preflight-block7.ps1') -AllowLowPhysicalMemory) -join '');if($check.status -cne 'OK'){throw 'FINAL_INTEGRITY_NOT_CONFIRMED'}
    Emit-B9 'FINAL_INTEGRITY_CONFIRMED';return
   }
   default {throw 'CONTROL_INVALID'}
  }}catch{
   if(-not (Test-B9ReadCheckCanPause $prepared $ambiguous $action)){throw}
   # No automatic retries: retain only the original in-memory context while the
   # operator stops the host/recovers resources, then reissues a read checkpoint.
   $pausedError=$_.Exception;$pausedNumber=$null
   while($pausedError){if($pausedError -is [Data.SqlClient.SqlException]){$pausedNumber=$pausedError.Number;break};$pausedError=$pausedError.InnerException}
   [pscustomobject]@{stage='READ_CHECK_PAUSED';status='FAILED';action=$action;inventoryStage=$inventoryStage;sqlNumber=$pausedNumber;prepared=$prepared;ambiguous=$ambiguous;automaticRetry=$false;personalIdentifiersDisplayed=$false}|ConvertTo-Json -Compress
  }
 }
}catch{
 $failure=$_.Exception;$sqlNumber=$null;while($failure.InnerException){if($failure -is [Data.SqlClient.SqlException]){$sqlNumber=$failure.Number;break};$failure=$failure.InnerException}
 if($failure -is [Data.SqlClient.SqlException]){$sqlNumber=$failure.Number}
 $safeReasons=@('PRECONDITION_NOT_CONFIRMED','QUERY_MEMORY_NOT_READY','CONCURRENT_REQUEST','CONCURRENT_TRANSACTION','RECEIPTS_NOT_CONFIRMED','RECEIPTS_CHANGED','HOST_STILL_RUNNING','B9_MANIFEST_CHANGED','CATALOG_NOT_VERIFIED','TARGET_NOT_CONFIRMED','STALE_CONTROL_REQUEST','CAPTURE_FAILED','PHASE_INVALID','INVENTORY_NOT_CONFIRMED','FINAL_INTEGRITY_NOT_CONFIRMED')
 $reason=if($_.FullyQualifiedErrorId -cin $safeReasons){$_.FullyQualifiedErrorId}else{'TECHNICAL_FAILURE'}
 [pscustomobject]@{status='FAILED';stage=$stage;category='B9_SESSION_STOPPED';reason=$reason;errorClass=$failure.GetType().Name;sqlNumber=$sqlNumber;prepared=$prepared;ambiguous=$ambiguous;personalIdentifiersDisplayed=$false}|ConvertTo-Json -Compress
 exit 1
}finally{if($server){$server.Dispose()};$private=$null;$freshPrivate=$null;$captured=$null;$public=$null;$ctx=@{};$identity=$null}
