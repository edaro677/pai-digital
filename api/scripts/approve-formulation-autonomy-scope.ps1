param([switch]$Run,[string]$ApprovedDigest)
$ErrorActionPreference='Stop'
Import-Module (Join-Path $PSScriptRoot 'AutonomyScopeRelease.psm1') -Force -DisableNameChecking
if(-not $Run){Get-AutonomyScopePreview|ConvertTo-Json -Depth 5 -Compress;return}
if($PSVersionTable.PSVersion.Major -lt 7 -or $ApprovedDigest -cne '694427532fe1527b4d14ef6cf9e670edb5a504153115a1b7e605efd3adacfee1'){throw 'EXACT_APPROVED_SCOPE_C_REQUIRED'}
. (Join-Path $PSScriptRoot 'document-pipe-identity.ps1')
$pipe=$null;$reader=$null;$writer=$null;$envelope=$null
try {
 $owner=[Security.Principal.WindowsIdentity]::GetCurrent().User
 $restricted=[Security.Principal.NTAccount]::new([Environment]::MachineName,'PAIPOC_Test').Translate([Security.Principal.SecurityIdentifier])
 if($owner.Value -ceq $restricted.Value){throw 'SEPARATE_ADMINISTRATIVE_COORDINATOR_REQUIRED'}
 $acl=[IO.Pipes.PipeSecurity]::new();$acl.SetAccessRuleProtection($true,$false)
 $acl.AddAccessRule([IO.Pipes.PipeAccessRule]::new($owner,[IO.Pipes.PipeAccessRights]::FullControl,[Security.AccessControl.AccessControlType]::Allow))
 $acl.AddAccessRule([IO.Pipes.PipeAccessRule]::new($restricted,[IO.Pipes.PipeAccessRights]::ReadWrite,[Security.AccessControl.AccessControlType]::Allow))
 $pipe=[IO.Pipes.NamedPipeServerStreamAcl]::Create('pai-formulation-autonomy-approved-v1',[IO.Pipes.PipeDirection]::InOut,1,[IO.Pipes.PipeTransmissionMode]::Byte,[IO.Pipes.PipeOptions]::Asynchronous,65536,65536,$acl,[IO.HandleInheritability]::None,[IO.Pipes.PipeAccessRights]0)
 [pscustomobject]@{stage='WAITING_FOR_APPROVED_AUTONOMY';digest=$ApprovedDigest;writes=0}|ConvertTo-Json -Compress
 if(-not $pipe.WaitForConnectionAsync().Wait(900000)){throw 'PRIVATE_SCOPE_CHANNEL_EXPIRED'}
 Assert-DocumentPipeClient $pipe $restricted
 $reader=[IO.StreamReader]::new($pipe,[Text.UTF8Encoding]::new($false),$false,1024,$true);$writer=[IO.StreamWriter]::new($pipe,[Text.UTF8Encoding]::new($false),1024,$true);$writer.AutoFlush=$true
 $pending=$reader.ReadLineAsync();if(-not $pending.Wait(10000)){throw 'PRIVATE_SCOPE_REQUEST_TIMEOUT'}
 if($pending.Result.Length -gt 512){throw 'PRIVATE_SCOPE_REQUEST_REJECTED'}
 $request=$pending.Result|ConvertFrom-Json
 if($request.approvedDigest -cne $ApprovedDigest -or $request.restrictedReadVerified -ne $true){throw 'RESTRICTED_READ_REQUIRED'}
 $envelope=Initialize-ApprovedAutonomyScope -ApprovedDigest $ApprovedDigest -ExecutionAuthorized
 if($envelope.result.status -cne 'OK'){$envelope.result|ConvertTo-Json -Depth 5 -Compress;throw 'SCOPE_PROVISION_NOT_CONFIRMED'}
 # Only the sanitized result may reach stdout. Identities travel on this SID-protected pipe.
 $writer.WriteLine(($envelope|ConvertTo-Json -Depth 24 -Compress))
 $envelope.result|ConvertTo-Json -Depth 5 -Compress
}catch {
 if($writer){try{$writer.WriteLine('{"result":{"status":"FAILED","stage":"SCOPE_C_COORDINATOR","automaticRetry":false}}')}catch{}}
 [pscustomobject]@{status='FAILED';stage='SCOPE_C_COORDINATOR';automaticRetry=$false;personalIdentifiersDisplayed=$false}|ConvertTo-Json -Compress;exit 1
}finally{if($writer){$writer.Dispose()};if($reader){$reader.Dispose()};if($pipe){$pipe.Dispose()};$envelope=$null;$request=$null}