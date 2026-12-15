param([Parameter(Mandatory=$true)][ValidatePattern('^pai-document-trial-[a-f0-9-]{36}\.json$')][string]$Receipt)
$ErrorActionPreference='Stop'
. (Join-Path $PSScriptRoot 'document-child-events.ps1')
$identity=[Security.Principal.WindowsIdentity]::GetCurrent();$principal=[Security.Principal.WindowsPrincipal]::new($identity)
if($identity.Name -ine ([Environment]::MachineName+'\PAIPOC_Test') -or $principal.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)){throw 'RESTRICTED_DOCUMENT_CONSOLE_REQUIRED'}
$process=$null;$pipe=$null;$configuration=$null;$writer=$null;$stage='RESTRICTED_SQL_CHECK';$saved=@{}
try{
 $checks=@(& (Join-Path $PSScriptRoot 'start-http-sql-local.ps1') -ToolsDirectory 'D:/PAI/tools/pai-local-24.22.0-4.16.0' -CheckOnly)
 $preflight=@($checks|ForEach-Object {ConvertFrom-Json -InputObject $_});$checks|Write-Output
 if(@($preflight|Where-Object {$_.status -ceq 'FAILED'}).Count -gt 0 -or @($preflight|Where-Object {$_.stage -ceq 'HOST_PREFLIGHT' -and $_.status -ceq 'OK'}).Count -ne 1){throw 'RESTRICTED_DOCUMENT_PREFLIGHT_FAILED'}
 $module=Get-Module PaiSharePointSession;if(-not $module){throw 'DOCUMENT_GRAPH_SESSION_REQUIRED'}
 $verified=@(& $module {param($name) Invoke-PaiSharePointVerification -Receipt $name} $Receipt);$verified|Write-Output
 $result=ConvertFrom-Json -InputObject $verified[-1];if($result.status -cne 'OK' -or $result.evidenceVerifier -ne $true -or $result.sha256Matches -ne $true){throw 'DOCUMENT_GRAPH_VERIFICATION_REQUIRED'}
 $stage='PRIVATE_DOCUMENT_PIPE';$pipe=[IO.Pipes.NamedPipeClientStream]::new('.','pai-document-trial-private-v1',[IO.Pipes.PipeDirection]::InOut,[IO.Pipes.PipeOptions]::None,[Security.Principal.TokenImpersonationLevel]::Identification);$pipe.Connect(15000)
 $output=[IO.StreamWriter]::new($pipe,[Text.UTF8Encoding]::new($false),1024,$true);$output.AutoFlush=$true;$inputReader=[IO.StreamReader]::new($pipe,[Text.UTF8Encoding]::new($false),$false,1024,$true)
 $output.WriteLine((@{stage='RESTRICTED_DOCUMENT_READY';expectedWindowsIdentity=$true;administrativeWindowsToken=$false;receipt=$Receipt;document=$result.document}|ConvertTo-Json -Depth 8 -Compress))
 $pending=$inputReader.ReadLineAsync();if(-not $pending.Wait(60000)){throw 'DOCUMENT_PRIVATE_CONFIGURATION_TIMEOUT'};$configuration=$pending.Result
 $inputReader.Dispose();$output.Dispose();$pipe.Dispose();$pipe=$null
 if([string]::IsNullOrWhiteSpace($configuration) -or $configuration.Length -gt 2048){throw 'DOCUMENT_PRIVATE_CONFIGURATION_REJECTED'}
 foreach($key in @('PAI_POC_LOCAL_ONLY','AZURE_FUNCTIONS_ENVIRONMENT','AzureWebJobsStorage')){$saved[$key]=[Environment]::GetEnvironmentVariable($key,'Process')}
 $env:PAI_POC_LOCAL_ONLY='1';$env:AZURE_FUNCTIONS_ENVIRONMENT='Development';$env:AzureWebJobsStorage='UseDevelopmentStorage=true'
 $stage='DOCUMENT_API_PROCESS';$info=[Diagnostics.ProcessStartInfo]::new();$info.FileName='D:/PAI/tools/pai-local-24.22.0-4.16.0/node.exe';$info.Arguments='"'+(Join-Path $PSScriptRoot 'document-api-session.mjs')+'"';$info.UseShellExecute=$false;$info.CreateNoWindow=$true;$info.RedirectStandardInput=$true;$info.RedirectStandardOutput=$true;$info.RedirectStandardError=$true
 foreach($name in @('NODE_OPTIONS','NODE_DEBUG','NODE_DEBUG_NATIVE','SSLKEYLOGFILE','NODE_V8_COVERAGE')){$info.EnvironmentVariables.Remove($name)}
 $process=[Diagnostics.Process]::Start($info);$writer=[IO.StreamWriter]::new($process.StandardInput.BaseStream,[Text.UTF8Encoding]::new($false),1024,$true);$writer.WriteLine($configuration);$writer.Flush();$configuration=$null
 $child=Read-DocumentChildEvents $process {param($event) $event|ConvertTo-Json -Compress|Write-Host}
 if(-not $child.ready -or $child.exitCode -ne 0){[pscustomobject]@{stage='DOCUMENT_CHILD_EXIT';exitCode=$child.exitCode;stderrPresent=$child.stderrPresent;ready=$child.ready}|ConvertTo-Json -Compress;throw 'DOCUMENT_API_PROCESS_NOT_READY'}
}catch{[pscustomobject]@{status='FAILED';stage=$stage;category='DOCUMENT_API_LAUNCH_NOT_CONFIRMED';errorType=$_.Exception.GetType().Name;personalIdentifiersDisplayed=$false}|ConvertTo-Json -Compress}
finally{if($pipe){$pipe.Dispose()};if($process){if(-not $process.HasExited){try{$writer.WriteLine('{"kind":"stop"}');$writer.Flush();if(-not $process.WaitForExit(5000)){$process.Kill()}}catch{$process.Kill()}};$process.Dispose()};if($writer){$writer.Dispose()};foreach($key in $saved.Keys){[Environment]::SetEnvironmentVariable($key,$saved[$key],'Process')};$configuration=$null;$identity=$null}
