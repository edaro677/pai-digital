param([switch]$Run,[string]$ResumeReceipt,[string]$ExpectedDigest,[switch]$ReadRecoveryAuthorized)
$ErrorActionPreference='Stop'
if(-not $Run){throw 'Explicit -Run required'}
if($ResumeReceipt -or $ExpectedDigest -or $ReadRecoveryAuthorized){if(-not $ReadRecoveryAuthorized -or $ResumeReceipt -cnotmatch '^pai-document-trial-[a-f0-9-]{36}\.json$' -or $ExpectedDigest -cnotmatch '^[a-f0-9]{64}$'){throw 'EXPLICIT_READ_RECOVERY_AUTHORIZATION_REQUIRED'}}
if($PSVersionTable.PSVersion.Major -lt 7){throw 'DOCUMENT_OBSERVER_REQUIRES_POWERSHELL7'}
Import-Module (Join-Path $PSScriptRoot 'DocumentSqlTrial.psm1') -Force -DisableNameChecking
. (Join-Path $PSScriptRoot 'document-pipe-identity.ps1')
$api=Split-Path $PSScriptRoot -Parent;$node='D:/PAI/tools/pai-local-24.22.0-4.16.0/node.exe'
$controlRoot=Join-Path $api '.test-tmp/document-trial';[IO.Directory]::CreateDirectory($controlRoot)|Out-Null
$control=Join-Path $controlRoot 'control.json';if(Test-Path -LiteralPath $control){throw 'STALE_DOCUMENT_CONTROL_PRESENT'}
$private=$null;$server=$null;$capture=$null;$prepared=$false;$prepareDispatched=$false;$resumeDispatched=$false;$stage='PREFLIGHT'
function Emit-Document([string]$Name,$Value){[pscustomobject]@{observedUtc=[DateTime]::UtcNow.ToString('o');stage=$Name;result=$Value}|ConvertTo-Json -Depth 8 -Compress|Write-Host}
try{
 $connection=Open-DocumentSql
 try{Assert-DocumentSchema $connection;$baseline=Get-DocumentInventory $connection;if($ResumeReceipt){if($baseline.total -ne 14 -or $baseline.digest -cne $ExpectedDigest){throw 'DOCUMENT_RECOVERY_INVENTORY_CHANGED'};$prepared=$true}else{if($baseline.total -ne 0){throw 'DOCUMENT_DATABASE_NOT_EMPTY'}}}finally{$connection.Dispose()}
 Emit-Document 'DOCUMENT_INITIAL_INTEGRITY' @{status='OK';rows=$baseline.total;recovery=[bool]$ResumeReceipt;writes=0}
 $stage='IDENTITY_CAPTURE';Emit-Document $stage @{status='WAITING_FOR_MICROSOFT';writes=0}
 $info=[Diagnostics.ProcessStartInfo]::new();$info.FileName=$node;$info.Arguments='"'+(Join-Path $PSScriptRoot 'l8e4-http-trial.mjs')+'" --capture-private-pipe';$info.UseShellExecute=$false;$info.CreateNoWindow=$true;$info.RedirectStandardOutput=$true;$info.RedirectStandardError=$true
 $capture=[Diagnostics.Process]::Start($info);$out=$capture.StandardOutput.ReadToEndAsync();$err=$capture.StandardError.ReadToEndAsync()
 if(-not $capture.WaitForExit(610000)){$capture.Kill();throw 'DOCUMENT_CAPTURE_TIMEOUT'}
 $raw=$out.GetAwaiter().GetResult();$errors=$err.GetAwaiter().GetResult();if($capture.ExitCode -ne 0 -or $errors.Length -ne 0 -or $raw.Length -gt 2048){throw 'DOCUMENT_CAPTURE_FAILED'}
 $captured=if((Get-Command ConvertFrom-Json).Parameters.ContainsKey('DateKind')){ConvertFrom-Json -InputObject $raw -DateKind String}else{ConvertFrom-Json -InputObject $raw};$raw=$null;$out=$null;$err=$null;$capture.Dispose();$capture=$null
 if($captured.enabled -cne 'L8E4_R01' -or $captured.mode -cne 'write' -or $captured.tenantId -cne '9c6cb0e9-1c0e-4137-ac54-6ba138984ef2'){throw 'DOCUMENT_VALIDATED_IDENTITY_REQUIRED'}
 $format='yyyy-MM-ddTHH:mm:ss.fffZ'
 $from=if($captured.validFrom -is [DateTime]){$captured.validFrom.ToUniversalTime()}else{[DateTimeOffset]::Parse([string]$captured.validFrom).UtcDateTime}
 $until=if($captured.validUntil -is [DateTime]){$captured.validUntil.ToUniversalTime()}else{[DateTimeOffset]::Parse([string]$captured.validUntil).UtcDateTime}
 $private=@{tenantId=$captured.tenantId;objectId=$captured.objectId;validFrom=$from.ToString($format);validUntil=$until.ToString($format)};$captured=$null
 Emit-Document 'DOCUMENT_IDENTITY_VALIDATED' @{status='OK';personalIdentifiersDisplayed=$false;tokensStored=$false}
 $security=[IO.Pipes.PipeSecurity]::new();$owner=[Security.Principal.WindowsIdentity]::GetCurrent().User
 $restricted=[Security.Principal.NTAccount]::new([Environment]::MachineName,'PAIPOC_Test').Translate([Security.Principal.SecurityIdentifier])
 $security.SetAccessRuleProtection($true,$false)
 $security.AddAccessRule([IO.Pipes.PipeAccessRule]::new($owner,[IO.Pipes.PipeAccessRights]::FullControl,[Security.AccessControl.AccessControlType]::Allow))
 $security.AddAccessRule([IO.Pipes.PipeAccessRule]::new($restricted,[IO.Pipes.PipeAccessRights]::ReadWrite,[Security.AccessControl.AccessControlType]::Allow))
 $first=$true
 while([DateTime]::UtcNow -lt [DateTime]::Parse($private.validUntil).ToUniversalTime()){
  $stage='WAITING_FOR_RESTRICTED_DOCUMENT_API'
  $server=[IO.Pipes.NamedPipeServerStreamAcl]::Create('pai-document-trial-private-v1',[IO.Pipes.PipeDirection]::InOut,1,[IO.Pipes.PipeTransmissionMode]::Byte,[IO.Pipes.PipeOptions]::Asynchronous,32768,32768,$security,[IO.HandleInheritability]::None,[IO.Pipes.PipeAccessRights]0)
  $wait=$server.BeginWaitForConnection($null,$null);Emit-Document $stage @{status='WAITING';parentsPrepared=$prepared}
  while(-not $wait.AsyncWaitHandle.WaitOne(500)){
   if(Test-Path -LiteralPath $control){break}
   if([DateTime]::UtcNow -ge [DateTime]::Parse($private.validUntil).ToUniversalTime()){throw 'DOCUMENT_LEASE_EXPIRED'}
  }
  if(Test-Path -LiteralPath $control){$server.Dispose();$server=$null;break}
  $server.EndWaitForConnection($wait);$wait.AsyncWaitHandle.Dispose()
  $reader=[IO.StreamReader]::new($server,[Text.UTF8Encoding]::new($false),$false,1024,$true);$writer=[IO.StreamWriter]::new($server,[Text.UTF8Encoding]::new($false),1024,$true);$writer.AutoFlush=$true
  try{
   Assert-DocumentPipeClient $server $restricted
   $task=$reader.ReadLineAsync();if(-not $task.Wait(10000)){throw 'DOCUMENT_PIPE_TIMEOUT'};$hello=ConvertFrom-Json -InputObject $task.Result
   if($hello.stage -cne 'RESTRICTED_DOCUMENT_READY' -or $hello.expectedWindowsIdentity -ne $true -or $hello.administrativeWindowsToken -ne $false){throw 'DOCUMENT_RESTRICTED_PREFLIGHT_REJECTED'}
   if($hello.receipt -cnotmatch '^pai-document-trial-[a-f0-9-]{36}\.json$' -or $hello.document.storageReference -cne ('trial:'+$hello.receipt.Substring(19,36)) -or $hello.document.sha256 -cne 'fdbf3b7770f511e45c9b3d0becfd50b1ac9c46f09f65220ae4c4c7c397c23c48' -or $hello.document.sizeBytes -ne 83 -or $hello.document.reportId -cne 'synthetic-document-trial-report' -or $hello.document.actorId -cne 'synthetic-document-trial-actor' -or $hello.document.period -cne '2027-Q1' -or $hello.document.driveId -cne 'b!zJYgnpBYC0yKXhR4W1TAzLUZjkmSMH5GoOTEfEgz4q8gt2xsNiJvSrDoNz_31E4E'){throw 'DOCUMENT_VERIFIED_DESCRIPTOR_REJECTED'}
   if($ResumeReceipt -and $hello.receipt -cne $ResumeReceipt){throw 'DOCUMENT_RECOVERY_RECEIPT_CHANGED'}
   if($first){$private.receipt=$hello.receipt;$private.reference=$hello.document.storageReference;$private.itemId=$hello.document.itemId;$private.versionId=$hello.document.versionId}
   elseif($private.receipt -cne $hello.receipt -or $private.itemId -cne $hello.document.itemId -or $private.versionId -cne $hello.document.versionId){throw 'DOCUMENT_RESTART_BINDING_CHANGED'}
   if($first){
    if($ResumeReceipt){$stage='RENEW_OWN_READ_WINDOW';$resumeDispatched=$true;$recovered=Resume-DocumentReadOnly $private @{reference=$private.reference;itemId=$private.itemId;versionId=$private.versionId} $ExpectedDigest;$private=$recovered.private;$private.receipt=$ResumeReceipt;$parentState=$recovered.inventory;Emit-Document 'DOCUMENT_READ_RECOVERY_INDEPENDENT' @{status='OK';rows=$parentState.total;digest=$parentState.digest;reportAuditIdempotencyUnchanged=$true;editWindowRenewed=$false}}
    else{$stage='PREPARE_PARENTS';$prepareDispatched=$true;$parentState=Initialize-DocumentParents $private;Emit-Document 'DOCUMENT_PARENTS_INDEPENDENT' @{status='OK';rows=$parentState.total;digest=$parentState.digest}}
    $prepared=$true;$first=$false
   }
   $writer.WriteLine(($private|ConvertTo-Json -Compress));Emit-Document 'DOCUMENT_PRIVATE_CONFIGURATION_SENT' @{status='OK';personalIdentifiersDisplayed=$false}
  }finally{$reader.Dispose();$writer.Dispose();$server.Dispose();$server=$null}
 }
 if(-not(Test-Path -LiteralPath $control)){throw 'DOCUMENT_CONTROL_REQUIRED'}
 $command=Get-Content -LiteralPath $control -Raw -Encoding UTF8|ConvertFrom-Json
 if($command.action -cne 'finish'){throw 'DOCUMENT_UNKNOWN_CONTROL'}
 $stage='INDEPENDENT_DOCUMENT_SQL';$inventory=Inspect-DocumentSql $private
 Emit-Document $stage @{status='OK';rows=$inventory.total;counts=$inventory.counts;digest=$inventory.digest}
 $listeners=@(Get-NetTCPConnection -State Listen -LocalPort 7071 -ErrorAction SilentlyContinue);if($listeners.Count -ne 0){throw 'DOCUMENT_API_MUST_STOP_BEFORE_REVERSE'}
 $stage='REVERSE_DOCUMENT_SQL';$final=Reverse-DocumentSql $private $inventory.digest;$prepared=$false
 Emit-Document 'DOCUMENT_SQL_FINAL' @{status='OK';emptyFunctionalTables=17;digest=$final.digest;catalogAndHistoryVerified=$true}
}catch{
 $failure=$_.Exception;$specific=$failure.Data['documentStage'];$sqlNumber=$null;while($failure.InnerException){if($null -ne $failure.Number){$sqlNumber=$failure.Number};if($failure.Data['documentStage']){$specific=$failure.Data['documentStage']};$failure=$failure.InnerException}
 Emit-Document 'DOCUMENT_COORDINATOR_STOPPED' @{status='FAILED';stage=if($specific){$specific}else{$stage};errorType=$failure.GetType().Name;sqlNumber=$sqlNumber;nativeCode=$failure.NativeErrorCode;category=if($failure.Message -cmatch '^[A-Z][A-Z0-9_]{1,100}$'){$failure.Message}else{'DOCUMENT_TRIAL_NOT_CONFIRMED'};prepared=$prepared;prepareDispatched=$prepareDispatched;resumeDispatched=$resumeDispatched;automaticRetry=$false}
}finally{if($capture){if(-not $capture.HasExited){$capture.Kill()};$capture.Dispose()};if($server){$server.Dispose()};$private=$null;$captured=$null;$raw=$null;$errors=$null}
