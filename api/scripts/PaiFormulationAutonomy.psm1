# Prepared operator entry. Import does not connect, provision or modify the active pilot.
function Start-PaiFormulationAutonomy {
 param([Parameter(Mandatory)]$Configuration,[Parameter(Mandatory)]$IdentityConfiguration,[Parameter(Mandatory)][string]$ApprovedDigest,[switch]$WithSharePoint,[switch]$DocumentUploadsApproved)
 $ErrorActionPreference='Stop';$process=$null;$writer=$null;$secure=$null;$credential=$null;$envelope=$null
 try{
  $identity=[Security.Principal.WindowsIdentity]::GetCurrent();$principal=[Security.Principal.WindowsPrincipal]::new($identity)
  if($identity.Name -ine ([Environment]::MachineName+'\PAIPOC_Test') -or $principal.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)){throw 'RESTRICTED_CONSOLE_REQUIRED'}
  if($ApprovedDigest -cnotmatch '^[a-f0-9]{64}$' -or $Configuration.approvalReference -cne $ApprovedDigest){throw 'APPROVED_PRIVATE_MATRIX_REQUIRED'}
  if(Get-NetTCPConnection -State Listen -LocalPort 7072 -ErrorAction SilentlyContinue){throw 'ISOLATED_API_ALREADY_LISTENING'}
  if($DocumentUploadsApproved -and -not $WithSharePoint){throw 'DOCUMENT_PROVIDER_REQUIRED'}
  $envelope=@{approved=$true;configuration=$Configuration;identityConfiguration=$IdentityConfiguration;documentUploadsApproved=[bool]$DocumentUploadsApproved}
  if($WithSharePoint){$secure=Read-Host 'Valor del secreto Graph (entrada oculta; no compartir)' -AsSecureString;$credential=[PSCredential]::new('application',$secure);$envelope.graphSecret=$credential.GetNetworkCredential().Password}
  $info=[Diagnostics.ProcessStartInfo]::new();$info.FileName='D:/PAI/tools/pai-local-24.22.0-4.16.0/node.exe';$info.Arguments='"'+(Join-Path $PSScriptRoot 'formulation-autonomy-http.mjs')+'" --approved-private-stdin';$info.UseShellExecute=$false;$info.CreateNoWindow=$true;$info.RedirectStandardInput=$true;$info.RedirectStandardOutput=$true;$info.RedirectStandardError=$true;$info.StandardOutputEncoding=[Text.UTF8Encoding]::new($false)
  foreach($name in @('NODE_OPTIONS','NODE_DEBUG','NODE_DEBUG_NATIVE','SSLKEYLOGFILE','NODE_V8_COVERAGE')){$info.EnvironmentVariables.Remove($name)}
  $process=[Diagnostics.Process]::Start($info);$errors=$process.StandardError.ReadToEndAsync();$writer=[IO.StreamWriter]::new($process.StandardInput.BaseStream,[Text.UTF8Encoding]::new($false),1024,$true);$writer.AutoFlush=$true;$writer.WriteLine(($envelope|ConvertTo-Json -Depth 24 -Compress));$envelope=$null;$credential=$null;if($secure){$secure.Dispose();$secure=$null}
  $pending=$process.StandardOutput.ReadLineAsync();$ready=$false
  while($true){if(-not $pending.Wait(100)){continue};$line=$pending.GetAwaiter().GetResult();if($null -eq $line){break};if($line){$event=$line|ConvertFrom-Json;if($event.stage -in @('FORMULATION_AUTONOMY_READY','FORMULATION_AUTONOMY_START')){$line|Write-Output;if($event.stage -eq 'FORMULATION_AUTONOMY_READY'){$ready=$true}}};$pending=$process.StandardOutput.ReadLineAsync()}
  $process.WaitForExit();if(-not $ready -or $process.ExitCode -ne 0){throw 'AUTONOMY_START_NOT_CONFIRMED'}
 }catch{[pscustomobject]@{status='FAILED';stage='FORMULATION_AUTONOMY_OPERATOR';category='APPROVED_START_NOT_CONFIRMED';automaticRetry=$false;personalIdentifiersDisplayed=$false}|ConvertTo-Json -Compress}
 finally{if($process){try{if(-not $process.HasExited){if($writer){$writer.WriteLine('stop')};if(-not $process.WaitForExit(10000)){$process.Kill()}}}finally{if($writer){$writer.Dispose()};$process.Dispose()}};if($secure){$secure.Dispose()};$credential=$null;$envelope=$null;$Configuration=$null;$IdentityConfiguration=$null}
}
function Receive-PaiApprovedAutonomy {
 param([Parameter(Mandatory)][string]$ApprovedDigest)
 $pipe=$null;$reader=$null;$writer=$null;$packet=$null;$ErrorActionPreference='Stop'
 try {
  if($ApprovedDigest -cne '694427532fe1527b4d14ef6cf9e670edb5a504153115a1b7e605efd3adacfee1'){throw 'EXACT_SCOPE_C_DIGEST_REQUIRED'}
  $identity=[Security.Principal.WindowsIdentity]::GetCurrent();$principal=[Security.Principal.WindowsPrincipal]::new($identity)
  if($identity.Name -ine ([Environment]::MachineName+'\PAIPOC_Test') -or $principal.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)){throw 'RESTRICTED_CONSOLE_REQUIRED'}
  $raw=& 'D:/PAI/tools/pai-local-24.22.0-4.16.0/node.exe' (Join-Path $PSScriptRoot 'check-autonomy-runtime.mjs') --check
  if($LASTEXITCODE -ne 0){throw 'RESTRICTED_AUTONOMY_READ_FAILED'}
  $check=$raw|ConvertFrom-Json
  if($check.status -cne 'OK' -or $check.restrictedSqlIdentityVerified -ne $true -or $check.writes -ne 0){throw 'RESTRICTED_AUTONOMY_READ_FAILED'}
  $raw|Write-Output
  $pipe=[IO.Pipes.NamedPipeClientStream]::new('.','pai-formulation-autonomy-approved-v1',[IO.Pipes.PipeDirection]::InOut,[IO.Pipes.PipeOptions]::Asynchronous,[Security.Principal.TokenImpersonationLevel]::Identification)
  $pipe.Connect(10000)
  $reader=[IO.StreamReader]::new($pipe,[Text.UTF8Encoding]::new($false),$false,1024,$true);$writer=[IO.StreamWriter]::new($pipe,[Text.UTF8Encoding]::new($false),1024,$true);$writer.AutoFlush=$true
  $writer.WriteLine((@{approvedDigest=$ApprovedDigest;restrictedReadVerified=$true}|ConvertTo-Json -Compress))
  $pending=$reader.ReadLineAsync();if(-not $pending.Wait(60000)){throw 'PRIVATE_SCOPE_RESPONSE_TIMEOUT'}
  if([string]::IsNullOrWhiteSpace($pending.Result) -or $pending.Result.Length -gt 65536){throw 'PRIVATE_SCOPE_RESPONSE_REJECTED'}
  $packet=$pending.Result|ConvertFrom-Json
  if($packet.result.status -cne 'OK' -or $packet.result.digest -cne $ApprovedDigest -or $packet.configuration.approvalReference -cne $ApprovedDigest){throw 'PRIVATE_SCOPE_NOT_CONFIRMED'}
  $script:AutonomyApprovedConfiguration=$packet.configuration
  $script:AutonomyIdentityConfiguration=$packet.identityConfiguration
  $script:AutonomyApprovedDigest=$ApprovedDigest
  $packet.result|ConvertTo-Json -Depth 5 -Compress
 } catch {
  [pscustomobject]@{status='FAILED';stage='PRIVATE_AUTONOMY_HANDOFF';automaticRetry=$false;personalIdentifiersDisplayed=$false}|ConvertTo-Json -Compress
 } finally {if($writer){$writer.Dispose()};if($reader){$reader.Dispose()};if($pipe){$pipe.Dispose()};$packet=$null;$raw=$null}
}
function Start-PaiApprovedAutonomy {
 if(-not $script:AutonomyApprovedConfiguration -or -not $script:AutonomyIdentityConfiguration){throw 'PRIVATE_AUTONOMY_HANDOFF_REQUIRED'}
 Start-PaiFormulationAutonomy -Configuration $script:AutonomyApprovedConfiguration -IdentityConfiguration $script:AutonomyIdentityConfiguration -ApprovedDigest $script:AutonomyApprovedDigest -WithSharePoint -DocumentUploadsApproved
}
Export-ModuleMember -Function Start-PaiFormulationAutonomy,Receive-PaiApprovedAutonomy,Start-PaiApprovedAutonomy
