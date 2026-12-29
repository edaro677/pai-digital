# Private preview only. No database writes, grants or automatic provisioning/cleanup.
$script:PilotPreview=$null
$script:PilotCaptures=$null
$script:PilotProvisioned=$false
$script:PilotRuntimeConfiguration=$null
function Invoke-PaiPilotNode([string]$Script,[string]$Mode,[string]$InputJson){
 $node='D:/PAI/tools/pai-local-24.22.0-4.16.0/node.exe'
 if($InputJson){$InputJson | & $node (Join-Path $PSScriptRoot $Script) $Mode}else{& $node (Join-Path $PSScriptRoot $Script) $Mode}
}
function Initialize-PaiInstitutionalPilot {
 $ErrorActionPreference='Stop';$script:PilotPreview=$null;$script:PilotCaptures=@();$privateOutput=$null;$script:PilotProvisioned=$false;$script:PilotRuntimeConfiguration=$null
 $priorEncoding=$OutputEncoding;$priorConsole=[Console]::OutputEncoding
 try{
  $OutputEncoding=[Text.UTF8Encoding]::new($false);[Console]::OutputEncoding=$OutputEncoding
  foreach($role in @('planeacion','gestor')){
   Write-Host ('Captura privada de '+$role+': abre http://localhost:5174/ en una pestana nueva y selecciona su cuenta Microsoft. Cancela consentimiento nuevo.')
   $privateOutput=@(Invoke-PaiPilotNode 'l8e4-http-trial.mjs' '--capture-private-pipe' '')
   if($LASTEXITCODE -ne 0){throw 'CAPTURE_NOT_CONFIRMED'}
   $raw=$privateOutput -join ''
   $capture=if((Get-Command ConvertFrom-Json).Parameters.ContainsKey('DateKind')){ConvertFrom-Json -InputObject $raw -DateKind String}else{ConvertFrom-Json -InputObject $raw}
   $script:PilotCaptures+=,$capture;$raw=$null;$privateOutput=$null
   [pscustomobject]@{stage='PILOT_IDENTITY_CAPTURE';status='OK';profile=$role;personalIdentifiersDisplayed=$false;writes=0}|ConvertTo-Json -Compress
  }
  Update-PaiInstitutionalPilotPreview
 }catch{$script:PilotPreview=$null;[pscustomobject]@{status='FAILED';stage='PRIVATE_PILOT_PREVIEW';category='PILOT_PREVIEW_NOT_CONFIRMED';personalIdentifiersDisplayed=$false;writes=0}|ConvertTo-Json -Compress}
 finally{$privateOutput=$null;$captures=$null;$capture=$null;$raw=$null;$json=$null;$OutputEncoding=$priorEncoding;[Console]::OutputEncoding=$priorConsole}
}
function Get-PaiInstitutionalPilotPreview {
 if(-not $script:PilotPreview){throw 'PRIVATE_PREVIEW_REQUIRED'}
 $p=$script:PilotPreview
 [pscustomobject]@{status='PREVIEW_ONLY';stage='PRIVATE_PILOT_PREVIEW';identitiesValidated=2;distinctAccounts=$true;profiles=@('planeacion','gestor');period=$p.configuration.period;fichaId=$p.configuration.fichaId;goalId=$p.configuration.goalId;activityIds=$p.configuration.activityIds;validFrom=$p.configuration.validFrom;validUntil=$p.configuration.validUntil;inventory=$p.inventory;totalRows=$p.totalRows;digest=$p.digest;activation=$false;approvalRequired=$true;personalIdentifiersDisplayed=$false;writes=0}|ConvertTo-Json -Depth 6 -Compress
}
function Update-PaiInstitutionalPilotPreview {
 $priorEncoding=$OutputEncoding;$priorConsole=[Console]::OutputEncoding
 try{
  if(-not $script:PilotCaptures -or $script:PilotCaptures.Count -ne 2){throw 'TWO_CAPTURES_REQUIRED'}
  $OutputEncoding=[Text.UTF8Encoding]::new($false);[Console]::OutputEncoding=$OutputEncoding
  $raw=ConvertTo-Json -InputObject $script:PilotCaptures -Depth 8 -Compress
  $privateOutput=@(Invoke-PaiPilotNode 'institutional-pilot-plan.mjs' '--private-preview' $raw)
  $json=$privateOutput -join ''
  $value=if((Get-Command ConvertFrom-Json).Parameters.ContainsKey('DateKind')){ConvertFrom-Json -InputObject $json -DateKind String}else{ConvertFrom-Json -InputObject $json}
  if($LASTEXITCODE -ne 0 -or $value.status -eq 'FAILED'){
   $known=@('TWO_VALIDATED_IDENTITIES_REQUIRED','VALIDATED_CAPTURE_EXPIRED','DISTINCT_INSTITUTIONAL_ACCOUNTS_REQUIRED','PILOT_WEIGHTS_INVALID','PREVIEW_FORMAT_NOT_CONFIRMED')
   $code=if($known -contains $value.technicalCode){$value.technicalCode}else{'PREVIEW_FORMAT_NOT_CONFIRMED'}
   [pscustomobject]@{status='FAILED';stage='PRIVATE_PILOT_PREVIEW';technicalCode=$code;privateCapturesRetainedInMemory=$true;personalIdentifiersDisplayed=$false;writes=0}|ConvertTo-Json -Compress
   return
  }
  $script:PilotPreview=$value;Get-PaiInstitutionalPilotPreview
 }finally{$raw=$null;$privateOutput=$null;$json=$null;$value=$null;$OutputEncoding=$priorEncoding;[Console]::OutputEncoding=$priorConsole}
}
function Clear-PaiInstitutionalPilotPreview {$script:PilotPreview=$null;$script:PilotCaptures=$null;$script:PilotProvisioned=$false;$script:PilotRuntimeConfiguration=$null;[pscustomobject]@{status='STOPPED';privatePreviewDiscarded=$true;writes=0}|ConvertTo-Json -Compress}
function Submit-PaiInstitutionalPilotApproval {
 param([Parameter(Mandatory)][string]$ApprovedDigest,[switch]$EarlyReportingApproved,[switch]$DocumentUploadsApproved)
 $pipe=$null;$reader=$null;$writer=$null
 try{
  if(-not $script:PilotPreview -or $ApprovedDigest -cne $script:PilotPreview.digest){throw 'EXACT_PILOT_INVENTORY_APPROVAL_REQUIRED'}
  $identity=[Security.Principal.WindowsIdentity]::GetCurrent();$principal=[Security.Principal.WindowsPrincipal]::new($identity)
  if($identity.Name -ine ([Environment]::MachineName+'\PAIPOC_Test') -or $principal.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)){throw 'RESTRICTED_PILOT_CONSOLE_REQUIRED'}
  $pipe=[IO.Pipes.NamedPipeClientStream]::new('.','pai-institutional-pilot-approval-v1',[IO.Pipes.PipeDirection]::InOut,[IO.Pipes.PipeOptions]::None,[Security.Principal.TokenImpersonationLevel]::Identification);$pipe.Connect(10000)
  $writer=[IO.StreamWriter]::new($pipe,[Text.UTF8Encoding]::new($false),1024,$true);$writer.AutoFlush=$true;$reader=[IO.StreamReader]::new($pipe,[Text.UTF8Encoding]::new($false),$false,1024,$true)
  $writer.WriteLine(($script:PilotPreview|ConvertTo-Json -Depth 20 -Compress));$read=$reader.ReadLineAsync();if(-not $read.Wait(60000)){throw 'PILOT_PROVISIONING_NOT_CONFIRMED'}
  $result=$read.Result|ConvertFrom-Json
  if($result.status -cne 'OK' -or $result.rows -ne 13 -or $result.independentlyVerified -ne $true){throw 'PILOT_PROVISIONING_NOT_CONFIRMED'}
  $configurationJson=$script:PilotPreview.configuration|ConvertTo-Json -Depth 15 -Compress
  $script:PilotRuntimeConfiguration=if((Get-Command ConvertFrom-Json).Parameters.ContainsKey('DateKind')){ConvertFrom-Json -InputObject $configurationJson -DateKind String}else{ConvertFrom-Json -InputObject $configurationJson}
  $script:PilotProvisioned=$true;$script:PilotRuntimeConfiguration.approvalReference=$ApprovedDigest
  $script:PilotRuntimeConfiguration|Add-Member -NotePropertyName planningWritesAuthorized -NotePropertyValue $true -Force
  if($EarlyReportingApproved){$script:PilotRuntimeConfiguration|Add-Member -NotePropertyName earlyReportingApproved -NotePropertyValue $true -Force}
  if($DocumentUploadsApproved){$script:PilotRuntimeConfiguration|Add-Member -NotePropertyName documentUploadsAuthorized -NotePropertyValue $true -Force}
  $read.Result|Write-Output
 }catch{[pscustomobject]@{status='FAILED';stage='PILOT_PROVISIONING';category='PILOT_NOT_CONFIRMED';automaticRetry=$false;personalIdentifiersDisplayed=$false}|ConvertTo-Json -Compress}
 finally{if($writer){$writer.Dispose()};if($reader){$reader.Dispose()};if($pipe){$pipe.Dispose()};$result=$null}
}
function Start-PaiInstitutionalPilot {
 param([switch]$WithSharePoint)
 $process=$null;$secure=$null;$pointer=[IntPtr]::Zero;$plain=$null;$envelope=$null;$inputWriter=$null
 try{
  if(-not $script:PilotProvisioned -or -not $script:PilotRuntimeConfiguration){throw 'APPROVED_PROVISIONED_PILOT_REQUIRED'}
  $checks=@(& (Join-Path $PSScriptRoot 'start-http-sql-local.ps1') -ToolsDirectory 'D:/PAI/tools/pai-local-24.22.0-4.16.0' -CheckOnly)
  $checks|Write-Output;if(@($checks|ForEach-Object {$_|ConvertFrom-Json}|Where-Object {$_.status -ceq 'FAILED'}).Count){throw 'PILOT_PREFLIGHT_FAILED'}
  $envelope=@{approved=$true;configuration=$script:PilotRuntimeConfiguration}
  if($WithSharePoint){$secure=Read-Host 'Valor del secreto Graph (entrada oculta; no compartir)' -AsSecureString;$pointer=[Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure);$plain=[Runtime.InteropServices.Marshal]::PtrToStringBSTR($pointer);$envelope.graphSecret=$plain}
  $info=[Diagnostics.ProcessStartInfo]::new();$info.FileName='D:/PAI/tools/pai-local-24.22.0-4.16.0/node.exe';$info.Arguments='"'+(Join-Path $PSScriptRoot 'institutional-pilot-http.mjs')+'" --approved-private-stdin';$info.UseShellExecute=$false;$info.CreateNoWindow=$true;$info.RedirectStandardInput=$true;$info.RedirectStandardOutput=$true;$info.RedirectStandardError=$true;$info.StandardOutputEncoding=[Text.UTF8Encoding]::new($false)
  foreach($debugVariable in @('NODE_OPTIONS','NODE_DEBUG','NODE_DEBUG_NATIVE','SSLKEYLOGFILE','NODE_V8_COVERAGE')){$info.EnvironmentVariables.Remove($debugVariable)}
  $process=[Diagnostics.Process]::Start($info);$errors=$process.StandardError.ReadToEndAsync();$inputWriter=[IO.StreamWriter]::new($process.StandardInput.BaseStream,[Text.UTF8Encoding]::new($false),1024,$true);$inputWriter.AutoFlush=$true;$inputWriter.WriteLine(($envelope|ConvertTo-Json -Depth 20 -Compress));$envelope=$null;$plain=$null
  if($pointer -ne [IntPtr]::Zero){[Runtime.InteropServices.Marshal]::ZeroFreeBSTR($pointer);$pointer=[IntPtr]::Zero};if($secure){$secure.Dispose();$secure=$null}
  $pendingLine=$process.StandardOutput.ReadLineAsync()
  while($true){
   if(-not $pendingLine.Wait(100)){continue}
   $line=$pendingLine.GetAwaiter().GetResult();if($null -eq $line){break}
   if($line){$event=$line|ConvertFrom-Json;if($event.stage -in @('INSTITUTIONAL_PILOT_READY','INSTITUTIONAL_PILOT_START','PILOT_SQL_TRANSPORT','PILOT_SQL_NATIVE','PILOT_REPOSITORY','PILOT_UOW_REJECTED')){$line|Write-Output}}
   $pendingLine=$process.StandardOutput.ReadLineAsync()
  }
  $process.WaitForExit()
 }catch{[pscustomobject]@{status='FAILED';stage='INSTITUTIONAL_PILOT_START';category='PILOT_NOT_STARTED';personalIdentifiersDisplayed=$false}|ConvertTo-Json -Compress}
 finally{if($process){try{if(-not $process.HasExited){$inputWriter.WriteLine('stop');if(-not $process.WaitForExit(10000)){$process.Kill()}}}finally{if($inputWriter){$inputWriter.Dispose()};$process.Dispose()}};if($pointer -ne [IntPtr]::Zero){[Runtime.InteropServices.Marshal]::ZeroFreeBSTR($pointer)};if($secure){$secure.Dispose()};$plain=$null;$envelope=$null}
}
Export-ModuleMember -Function Initialize-PaiInstitutionalPilot,Get-PaiInstitutionalPilotPreview,Update-PaiInstitutionalPilotPreview,Clear-PaiInstitutionalPilotPreview,Submit-PaiInstitutionalPilotApproval,Start-PaiInstitutionalPilot
