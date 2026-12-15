# Windows may return an unqualified account name for a local named-pipe client.
# Compare the resolved SID, as in the approved B7/B9 handoff, never name spelling.
function Assert-DocumentPipeClient($Server,[Security.Principal.SecurityIdentifier]$ExpectedSid){
 $account=[Security.Principal.NTAccount]::new($Server.GetImpersonationUserName())
 $actual=$account.Translate([Security.Principal.SecurityIdentifier])
 if($actual.Value -cne $ExpectedSid.Value){throw 'DOCUMENT_PIPE_CLIENT_REJECTED'}
}
