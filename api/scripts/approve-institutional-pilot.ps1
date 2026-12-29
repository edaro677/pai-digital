param([switch]$Run,[string]$ApprovedDigest)
$ErrorActionPreference='Stop'
if(-not $Run -or $ApprovedDigest -cnotmatch '^[a-f0-9]{64}$'){throw 'EXPLICIT_PILOT_INVENTORY_APPROVAL_REQUIRED'}
if($PSVersionTable.PSVersion.Major -lt 7){throw 'PILOT_COORDINATOR_REQUIRES_POWERSHELL7'}
Import-Module (Join-Path $PSScriptRoot 'InstitutionalPilotSql.psm1') -Force -DisableNameChecking
. (Join-Path $PSScriptRoot 'document-pipe-identity.ps1')
$pipe=$null;$reader=$null;$writer=$null;$private=$null
try{
 $owner=[Security.Principal.WindowsIdentity]::GetCurrent().User
 $restricted=[Security.Principal.NTAccount]::new([Environment]::MachineName,'PAIPOC_Test').Translate([Security.Principal.SecurityIdentifier])
 if($owner.Value -ceq $restricted.Value){throw 'SEPARATE_ADMINISTRATIVE_IDENTITY_REQUIRED'}
 $security=[IO.Pipes.PipeSecurity]::new();$security.SetAccessRuleProtection($true,$false)
 $security.AddAccessRule([IO.Pipes.PipeAccessRule]::new($owner,[IO.Pipes.PipeAccessRights]::FullControl,[Security.AccessControl.AccessControlType]::Allow))
 $security.AddAccessRule([IO.Pipes.PipeAccessRule]::new($restricted,[IO.Pipes.PipeAccessRights]::ReadWrite,[Security.AccessControl.AccessControlType]::Allow))
 $pipe=[IO.Pipes.NamedPipeServerStreamAcl]::Create('pai-institutional-pilot-approval-v1',[IO.Pipes.PipeDirection]::InOut,1,[IO.Pipes.PipeTransmissionMode]::Byte,[IO.Pipes.PipeOptions]::Asynchronous,65536,65536,$security,[IO.HandleInheritability]::None,[IO.Pipes.PipeAccessRights]0)
 [pscustomobject]@{stage='WAITING_FOR_APPROVED_PILOT';digest=$ApprovedDigest;writes=0}|ConvertTo-Json -Compress
 $task=$pipe.WaitForConnectionAsync();if(-not $task.Wait(300000)){throw 'PILOT_APPROVAL_PIPE_EXPIRED'};Assert-DocumentPipeClient $pipe $restricted
 $reader=[IO.StreamReader]::new($pipe,[Text.UTF8Encoding]::new($false),$false,1024,$true);$writer=[IO.StreamWriter]::new($pipe,[Text.UTF8Encoding]::new($false),1024,$true);$writer.AutoFlush=$true
 $read=$reader.ReadLineAsync();if(-not $read.Wait(10000)){throw 'PILOT_PRIVATE_PLAN_TIMEOUT'};$private=$read.Result;if([string]::IsNullOrWhiteSpace($private) -or $private.Length -gt 32768){throw 'PILOT_PRIVATE_PLAN_REJECTED'}
 $result=@(Initialize-InstitutionalPilotSql -PrivatePlanJson $private -ApprovedDigest $ApprovedDigest)
 $result|Write-Output;$writer.WriteLine($result -join '')
}catch{if($writer){$writer.WriteLine('{"status":"FAILED","stage":"PILOT_PROVISIONING","automaticRetry":false}')};[pscustomobject]@{status='FAILED';stage='PILOT_PROVISIONING';category='PILOT_PRECONDITIONS_NOT_CONFIRMED';automaticRetry=$false;personalIdentifiersDisplayed=$false}|ConvertTo-Json -Compress;exit 1}
finally{if($writer){$writer.Dispose()};if($reader){$reader.Dispose()};if($pipe){$pipe.Dispose()};$private=$null}
