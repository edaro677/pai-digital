function Read-DocumentChildEvents($Process,[scriptblock]$OnEvent){
 $line=$Process.StandardOutput.ReadLineAsync();$stderr=$Process.StandardError.ReadToEndAsync();$ready=$false
 $preserveDateStrings=(Get-Command ConvertFrom-Json).Parameters.ContainsKey('DateKind')
 # Drain stdout until EOF, even when the child exits before ReadLineAsync completes.
 while($true){
  if(-not $line.Wait(100)){continue}
  $raw=$line.GetAwaiter().GetResult();if($null -eq $raw){break}
  $event=if($preserveDateStrings){ConvertFrom-Json -InputObject $raw -DateKind String}else{ConvertFrom-Json -InputObject $raw};$safe=[ordered]@{}
  foreach($key in @('observedUtc','durationMs','status','stage','adapter','loopback','submissionEnabled','category','technicalCode','method','operation','result','sqlNumber','sqlState')){if($null -ne $event.$key){$safe[$key]=$event.$key}}
  & $OnEvent ([pscustomobject]$safe)
  if($event.stage -ceq 'DOCUMENT_API_READY' -and $event.status -ceq 'OK'){$ready=$true}
  $line=$Process.StandardOutput.ReadLineAsync()
 }
 $Process.WaitForExit()
 return @{ready=$ready;exitCode=$Process.ExitCode;stderrPresent=($stderr.GetAwaiter().GetResult().Length -gt 0)}
}
