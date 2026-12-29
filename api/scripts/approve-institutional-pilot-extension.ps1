param([switch]$Run,[string]$ApprovedDigest)
$ErrorActionPreference='Stop'
if(-not $Run -or $ApprovedDigest -cne '8cede038951490795d797018619aaffcdf95611440495b17d65a924ad24184e9'){throw 'APPROVED_EXTENSION_DIGEST_REQUIRED'}
if($PSVersionTable.PSVersion.Major -lt 7){throw 'EXTENSION_COORDINATOR_REQUIRES_POWERSHELL7'}
Import-Module (Join-Path $PSScriptRoot 'InstitutionalPilotExtensionSql.psm1') -Force -DisableNameChecking
. (Join-Path $PSScriptRoot 'document-pipe-identity.ps1')
$pipe=$null;$reader=$null;$writer=$null;$private=$null;$validated=$null
try{
 $owner=[Security.Principal.WindowsIdentity]::GetCurrent().User
 $restricted=[Security.Principal.NTAccount]::new([Environment]::MachineName,'PAIPOC_Test').Translate([Security.Principal.SecurityIdentifier])
 if($owner.Value -ceq $restricted.Value){throw 'SEPARATE_ADMINISTRATIVE_IDENTITY_REQUIRED'}
 $security=[IO.Pipes.PipeSecurity]::new();$security.SetAccessRuleProtection($true,$false)
 $security.AddAccessRule([IO.Pipes.PipeAccessRule]::new($owner,[IO.Pipes.PipeAccessRights]::FullControl,[Security.AccessControl.AccessControlType]::Allow))
 $security.AddAccessRule([IO.Pipes.PipeAccessRule]::new($restricted,[IO.Pipes.PipeAccessRights]::ReadWrite,[Security.AccessControl.AccessControlType]::Allow))
 $pipe=[IO.Pipes.NamedPipeServerStreamAcl]::Create('pai-institutional-pilot-extension-v1',[IO.Pipes.PipeDirection]::InOut,1,[IO.Pipes.PipeTransmissionMode]::Byte,[IO.Pipes.PipeOptions]::Asynchronous,65536,65536,$security,[IO.HandleInheritability]::None,[IO.Pipes.PipeAccessRights]0)
 [pscustomobject]@{stage='WAITING_FOR_APPROVED_EXTENSION';proposalDigest=$ApprovedDigest;writes=0}|ConvertTo-Json -Compress
 if(-not $pipe.WaitForConnectionAsync().Wait(300000)){throw 'EXTENSION_PIPE_EXPIRED'}
 Assert-DocumentPipeClient $pipe $restricted
 $reader=[IO.StreamReader]::new($pipe,[Text.UTF8Encoding]::new($false),$false,1024,$true);$writer=[IO.StreamWriter]::new($pipe,[Text.UTF8Encoding]::new($false),1024,$true);$writer.AutoFlush=$true
 $line=$reader.ReadLineAsync();if(-not $line.Wait(10000)){throw 'PRIVATE_EXTENSION_TIMEOUT'};$private=$line.Result
 if([string]::IsNullOrWhiteSpace($private) -or $private.Length -gt 65536){throw 'PRIVATE_EXTENSION_SIZE_REJECTED'}
 $validation=@($private|& 'D:/PAI/tools/pai-local-24.22.0-4.16.0/node.exe' (Join-Path $PSScriptRoot 'institutional-pilot-extension.mjs') --validate-private)
 if($LASTEXITCODE -ne 0){throw 'PRIVATE_EXTENSION_NOT_VALIDATED'}
 $validated=ConvertFrom-Json -InputObject ($validation -join '') -DateKind String
 if($validated.status -cne 'OK' -or $validated.proposalDigest -cne $ApprovedDigest){throw 'PRIVATE_EXTENSION_NOT_VALIDATED'}
 $envelope=ConvertFrom-Json -InputObject $private -DateKind String
 $result=Extend-InstitutionalPilotSql -OldConfigurationJson ($envelope.runtimeConfiguration|ConvertTo-Json -Depth 16 -Compress) -ApprovedDigest $ApprovedDigest
 if($result.status -cne 'OK'){throw 'EXTENSION_SQL_NOT_CONFIRMED'}
 $response=@{result=$result;configuration=$validated.configuration}
 $writer.WriteLine(($response|ConvertTo-Json -Depth 20 -Compress))
 $result|ConvertTo-Json -Depth 5 -Compress
}catch{
 if($writer){try{$writer.WriteLine('{"result":{"status":"FAILED","stage":"PILOT_EXTENSION_COORDINATOR","automaticRetry":false}}')}catch{}}
 [pscustomobject]@{status='FAILED';stage='PILOT_EXTENSION_COORDINATOR';category='EXTENSION_NOT_CONFIRMED';automaticRetry=$false;personalIdentifiersDisplayed=$false}|ConvertTo-Json -Compress;exit 1
}finally{if($writer){$writer.Dispose()};if($reader){$reader.Dispose()};if($pipe){$pipe.Dispose()};$private=$null;$validated=$null;$envelope=$null;$response=$null;$validation=$null}
