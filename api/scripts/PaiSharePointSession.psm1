$script:Session=$null
function New-PaiSessionProcess {
 param([string]$Node,[string]$Entry)
 $process=$null
 try{
  $info=[Diagnostics.ProcessStartInfo]::new();$info.FileName=$Node;$info.Arguments='"'+$Entry+'"';$info.UseShellExecute=$false;$info.CreateNoWindow=$true
  $info.RedirectStandardInput=$true;$info.RedirectStandardOutput=$true;$info.RedirectStandardError=$true
  # .NET Framework / Windows PowerShell 5.1 has no StandardInputEncoding property.
  # An explicit writer over the pipe provides UTF-8 without relying on that property.
  $info.StandardOutputEncoding=[Text.UTF8Encoding]::new($false)
  foreach($name in @('NODE_OPTIONS','NODE_DEBUG','NODE_DEBUG_NATIVE','SSLKEYLOGFILE','NODE_V8_COVERAGE')){$info.EnvironmentVariables.Remove($name)}
  $process=[Diagnostics.Process]::Start($info)
  $writer=[IO.StreamWriter]::new($process.StandardInput.BaseStream,[Text.UTF8Encoding]::new($false),1024,$true)
  return @{Process=$process;Started=$process.StartTime;Input=$writer}
 }catch{
  if($process){try{if(-not $process.HasExited){$process.Kill()}}catch{};$process.Dispose()}
  throw
 }
}
function Assert-PaiRestrictedConsole {
 $identity=[Security.Principal.WindowsIdentity]::GetCurrent();$principal=[Security.Principal.WindowsPrincipal]::new($identity)
 if([Environment]::UserName -ine 'PAIPOC_Test' -or $principal.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)){throw 'Se requiere la consola restringida PAIPOC_Test.'}
}
function Read-PaiSessionReply {
 $watch=[Diagnostics.Stopwatch]::StartNew()
 while($watch.Elapsed.TotalSeconds -lt 90){
  $pending=$script:Session.Process.StandardOutput.ReadLineAsync()
  if(-not $pending.Wait(15000)){throw 'DOCUMENT_SESSION_TIMEOUT'}
  if($null -eq $pending.Result){throw 'DOCUMENT_SESSION_CLOSED'}
  $value=ConvertFrom-Json -InputObject $pending.Result
  if($value.final){$value.PSObject.Properties.Remove('final');return $value}
  # Child emits only whitelisted stages; no HTTP bodies, credentials or tokens.
  [pscustomobject]@{stage=$value.stage;status=$value.status}|ConvertTo-Json -Compress|Write-Host
 }
 throw 'DOCUMENT_SESSION_TIMEOUT'
}
function Start-PaiSharePointRead {
 param([switch]$DocumentTrialAuthorized,[string]$InspectTrialReceipt,[string]$ResumeTrialReceipt,[string]$VerifyUploadedReceipt,[string]$CleanupUploadedReceipt,[switch]$SqlNoWritesConfirmed)
 Assert-PaiRestrictedConsole
 if(@(@([bool]$DocumentTrialAuthorized,[bool]$InspectTrialReceipt,[bool]$ResumeTrialReceipt,[bool]$VerifyUploadedReceipt,[bool]$CleanupUploadedReceipt)|Where-Object {$_}).Count -gt 1){throw 'DOCUMENT_MODE_CONFLICT'}
 if($CleanupUploadedReceipt -and -not $SqlNoWritesConfirmed){throw 'SQL_NO_WRITES_CONFIRMATION_REQUIRED'}
 if($script:Session){[pscustomobject]@{status='FAILED';category='SESSION_ALREADY_EXISTS'}|ConvertTo-Json -Compress;return}
 $secret=$null;$bstr=[IntPtr]::Zero;$payload=$null;$plain=$null;$stage='LOCAL_RUNTIME'
 try{
  Import-Module (Join-Path $PSHOME 'Modules/Microsoft.PowerShell.Utility/Microsoft.PowerShell.Utility.psd1') -ErrorAction Stop
  $node='D:/PAI/tools/pai-local-24.22.0-4.16.0/node.exe';$entry=Join-Path $PSScriptRoot 'sharepoint-session.mjs'
  if(-not(Test-Path -LiteralPath $node)-or -not(Test-Path -LiteralPath (Join-Path $PSScriptRoot '../.local-build/infrastructure/documents/graphAuthentication.js'))){throw 'DOCUMENT_RUNTIME_NOT_BUILT'}
  if($DocumentTrialAuthorized){
   $stage='LOCAL_JOURNAL'
   $journalCheck=(& $node (Join-Path $PSScriptRoot 'document-journal.mjs') --check)|ConvertFrom-Json
   $journalCheck|ConvertTo-Json -Depth 4 -Compress
   if($journalCheck.status -ne 'OK'){return}
  }
  $stage='PROTECTED_INPUT'
  $secret=Read-Host 'Secreto PAI-Digital-SharePoint-DEV (entrada oculta; nunca pegar en el chat)' -AsSecureString
  if($secret.Length -lt 8){throw 'CREDENTIAL_NOT_PROVIDED'}
  $stage='PROCESS_START';$script:Session=New-PaiSessionProcess -Node $node -Entry $entry
  $stage='PRIVATE_PIPE'
  $bstr=[Runtime.InteropServices.Marshal]::SecureStringToBSTR($secret);$plain=[Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr)
  $payload=@{kind='initialize';secret=$plain}|ConvertTo-Json -Compress
  $script:Session.Input.WriteLine($payload);$script:Session.Input.Flush();$payload=$null;$plain=$null
  [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr);$bstr=[IntPtr]::Zero;$secret.Dispose();$secret=$null
  $stage='SESSION_REPLY';$reply=Read-PaiSessionReply;$reply|ConvertTo-Json -Depth 12 -Compress
  if($reply.status -ne 'OK'){Stop-PaiSharePointSession}
  elseif($DocumentTrialAuthorized){Invoke-PaiSharePointTrial -Authorized -RetainForSql}
  elseif($InspectTrialReceipt -or $ResumeTrialReceipt -or $VerifyUploadedReceipt -or $CleanupUploadedReceipt){
   $receipt=if($CleanupUploadedReceipt){$CleanupUploadedReceipt}elseif($VerifyUploadedReceipt){$VerifyUploadedReceipt}elseif($ResumeTrialReceipt){$ResumeTrialReceipt}else{$InspectTrialReceipt}
   if($receipt -cnotmatch '^pai-document-trial-[a-f0-9-]{36}\.json$'){throw 'INVALID_RECEIPT_NAME'}
   $kind=if($VerifyUploadedReceipt -or $CleanupUploadedReceipt){'verify-owned'}elseif($ResumeTrialReceipt){'resume-trial'}else{'inspect-trial'}
   $script:Session.Input.WriteLine((@{kind=$kind;receipt=$receipt}|ConvertTo-Json -Compress));$script:Session.Input.Flush()
   $result=Read-PaiSessionReply;$result|ConvertTo-Json -Depth 10 -Compress
   if($CleanupUploadedReceipt -and $result.status -ceq 'OK' -and $result.sha256Matches -eq $true){Complete-PaiSharePointTrial -SqlReversionVerified;Stop-PaiSharePointSession}
  }
 }catch{
  [pscustomobject]@{status='FAILED';stage=$stage;category='DOCUMENT_SESSION_NOT_CONFIRMED';errorType=$_.Exception.GetType().Name;tokensDisplayed=$false;sqlWrites=0}|ConvertTo-Json -Compress
  Stop-PaiSharePointSession
 }finally{
  if($bstr -ne [IntPtr]::Zero){[Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr)}
  if($secret){$secret.Dispose()};$payload=$null;$plain=$null
 }
}
function Invoke-PaiSharePointRead {
 Assert-PaiRestrictedConsole
 if(-not $script:Session){throw 'DOCUMENT_SESSION_NOT_OPEN'}
 $script:Session.Input.WriteLine('{"kind":"read"}');$script:Session.Input.Flush()
 Read-PaiSessionReply|ConvertTo-Json -Depth 12 -Compress
}
function Stop-PaiSharePointSession {
 if(-not $script:Session){return}
 $owned=$script:Session.Process
 try{if(-not $owned.HasExited){$script:Session.Input.WriteLine('{"kind":"stop"}');$script:Session.Input.Flush();if(-not $owned.WaitForExit(3000)-and $owned.StartTime -eq $script:Session.Started){$owned.Kill()}}}catch{}finally{$script:Session.Input.Dispose();$owned.Dispose();$script:Session=$null}
 [pscustomobject]@{status='STOPPED';credentialDiscarded=$true}|ConvertTo-Json -Compress
}
function Invoke-PaiSharePointTrial {
 param([switch]$Authorized,[switch]$RetainForSql)
 Assert-PaiRestrictedConsole
 if(-not $Authorized -or -not $script:Session){throw 'Se requiere autorizacion especifica y una sesion de lectura abierta.'}
 $payload=@{kind='trial';approval='ONE_SYNTHETIC_FILE_AND_SELECTIVE_CLEANUP';retainForSql=[bool]$RetainForSql}|ConvertTo-Json -Compress
 $script:Session.Input.WriteLine($payload);$script:Session.Input.Flush()
 Read-PaiSessionReply|ConvertTo-Json -Depth 12 -Compress
}
function Complete-PaiSharePointTrial {
 param([switch]$SqlReversionVerified)
 Assert-PaiRestrictedConsole
 if(-not $SqlReversionVerified -or -not $script:Session){throw 'Se requiere reversion SQL verificada antes de limpiar el documento.'}
 $script:Session.Input.WriteLine('{"kind":"cleanup-trial","approval":"SQL_REVERSION_VERIFIED"}');$script:Session.Input.Flush()
 Read-PaiSessionReply|ConvertTo-Json -Depth 12 -Compress
}
function Invoke-PaiSharePointVerification {
 param([Parameter(Mandatory=$true)][string]$Receipt)
 Assert-PaiRestrictedConsole
 if(-not $script:Session -or $Receipt -cnotmatch '^pai-document-trial-[a-f0-9-]{36}\.json$'){throw 'INVALID_VERIFICATION_SESSION'}
 $script:Session.Input.WriteLine((@{kind='verify-owned';receipt=$Receipt}|ConvertTo-Json -Compress));$script:Session.Input.Flush()
 Read-PaiSessionReply|ConvertTo-Json -Depth 12 -Compress
}
Export-ModuleMember -Function Start-PaiSharePointRead,Invoke-PaiSharePointRead,Stop-PaiSharePointSession,Invoke-PaiSharePointTrial,Complete-PaiSharePointTrial,Invoke-PaiSharePointVerification
