$ErrorActionPreference='Stop'
. (Join-Path $PSScriptRoot '../../scripts/document-pipe-identity.ps1')
$name='pai-private-identity-check-'+[guid]::NewGuid().ToString('N')
$server=[IO.Pipes.NamedPipeServerStream]::new($name,[IO.Pipes.PipeDirection]::InOut,1,[IO.Pipes.PipeTransmissionMode]::Byte,[IO.Pipes.PipeOptions]::Asynchronous)
$client=[IO.Pipes.NamedPipeClientStream]::new('.',$name,[IO.Pipes.PipeDirection]::InOut,[IO.Pipes.PipeOptions]::None,[Security.Principal.TokenImpersonationLevel]::Identification)
try{
 $wait=$server.WaitForConnectionAsync();$client.Connect(2000);$wait.GetAwaiter().GetResult()
 $expected=[Security.Principal.WindowsIdentity]::GetCurrent().User
 Assert-DocumentPipeClient $server $expected
 $rejected=$false;try{Assert-DocumentPipeClient $server ([Security.Principal.SecurityIdentifier]::new('S-1-5-18'))}catch{$rejected=$true}
 if(-not $rejected){throw 'FOREIGN_SID_ACCEPTED'}
 $invalid=[pscustomobject]@{};$invalid|Add-Member ScriptMethod GetImpersonationUserName {'nonexistent-pai-client-00000000'}
 $unresolved=$false;try{Assert-DocumentPipeClient $invalid $expected}catch{$unresolved=$true}
 if(-not $unresolved){throw 'UNRESOLVED_ACCOUNT_ACCEPTED'}
 [pscustomobject]@{status='OK';nativePipeIdentityAccepted=$true;foreignSidRejected=$true;unresolvedIdentityRejected=$true;sqlConnections=0;credentialsUsed=$false}|ConvertTo-Json -Compress
}finally{$client.Dispose();$server.Dispose()}
