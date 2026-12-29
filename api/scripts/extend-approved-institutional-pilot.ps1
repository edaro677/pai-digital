# Operator-side private renewal, only after the coordinator's independently verified commit.
param([Parameter(Mandatory)][string]$ApprovedDigest)
$ErrorActionPreference='Stop';$pipe=$null;$reader=$null;$writer=$null;$private=$null;$response=$null
try{
 if($ApprovedDigest -cne '8cede038951490795d797018619aaffcdf95611440495b17d65a924ad24184e9'){throw 'EXACT_EXTENSION_APPROVAL_REQUIRED'}
 $identity=[Security.Principal.WindowsIdentity]::GetCurrent();$principal=[Security.Principal.WindowsPrincipal]::new($identity)
 if($identity.Name -ine ([Environment]::MachineName+'\PAIPOC_Test') -or $principal.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)){throw 'RESTRICTED_PILOT_CONSOLE_REQUIRED'}
 if(Get-NetTCPConnection -State Listen -LocalPort 7071 -ErrorAction SilentlyContinue){throw 'STOP_API_BEFORE_EXTENSION'}
 $module=Get-Module PaiInstitutionalPilot
 if(-not $module -or @($module).Count -ne 1){throw 'SAME_PRIVATE_PILOT_CONSOLE_REQUIRED'}
 $private=& $module {if(-not $script:PilotProvisioned -or -not $script:PilotRuntimeConfiguration -or -not $script:PilotPreview){throw 'PRIVATE_APPROVED_PILOT_REQUIRED'};@{originalPlan=$script:PilotPreview;runtimeConfiguration=$script:PilotRuntimeConfiguration}}
 $pipe=[IO.Pipes.NamedPipeClientStream]::new('.','pai-institutional-pilot-extension-v1',[IO.Pipes.PipeDirection]::InOut,[IO.Pipes.PipeOptions]::None,[Security.Principal.TokenImpersonationLevel]::Identification);$pipe.Connect(10000)
 $writer=[IO.StreamWriter]::new($pipe,[Text.UTF8Encoding]::new($false),1024,$true);$writer.AutoFlush=$true;$reader=[IO.StreamReader]::new($pipe,[Text.UTF8Encoding]::new($false),$false,1024,$true)
 $writer.WriteLine(($private|ConvertTo-Json -Depth 22 -Compress));$private=$null
 $line=$reader.ReadLineAsync();if(-not $line.Wait(60000)){throw 'EXTENSION_OUTCOME_NOT_CONFIRMED'}
 $response=if((Get-Command ConvertFrom-Json).Parameters.ContainsKey('DateKind')){ConvertFrom-Json -InputObject $line.Result -DateKind String}else{ConvertFrom-Json -InputObject $line.Result}
 $result=$response.result
 if($result.status -cne 'OK' -or $result.rows -ne 30 -or $result.addedAssignments -ne 3 -or $result.preservedRows -ne 27 -or $result.independentlyVerified -ne $true -or $result.proposalDigest -cne $ApprovedDigest -or $result.preservedDigest -cne '5397d9122857812e8dbc1276ce56106c3a1788d0be60b22dd1653404cf1c3437' -or $response.configuration.approvalReference -cne $ApprovedDigest -or $response.configuration.validFrom -cne '2026-12-16T20:00:00.000Z' -or $response.configuration.validUntil -cne '2026-12-17T23:00:00.000Z'){throw 'EXTENSION_OUTCOME_NOT_CONFIRMED'}
 & $module {param($configuration) $script:PilotRuntimeConfiguration=$configuration} $response.configuration
 $result|ConvertTo-Json -Depth 5 -Compress
 [pscustomobject]@{status='OK';stage='PILOT_EXTENSION_CONFIGURED';proposalDigest=$ApprovedDigest;validUntil='2026-12-17T23:00:00.000Z';personalIdentifiersDisplayed=$false}|ConvertTo-Json -Compress
}catch{[pscustomobject]@{status='FAILED';stage='PILOT_EXTENSION_OPERATOR';category='EXTENSION_NOT_CONFIRMED';automaticRetry=$false;personalIdentifiersDisplayed=$false}|ConvertTo-Json -Compress;return}
finally{if($writer){$writer.Dispose()};if($reader){$reader.Dispose()};if($pipe){$pipe.Dispose()};$private=$null;$response=$null}
# Uses the same approved records and identities, with the newly verified window.
Start-PaiInstitutionalPilot -WithSharePoint
