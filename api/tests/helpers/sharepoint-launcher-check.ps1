$ErrorActionPreference='Stop'
$apiRoot=Split-Path (Split-Path $PSScriptRoot -Parent) -Parent
$module=Import-Module (Join-Path $apiRoot 'scripts/PaiSharePointSession.psm1') -Force -PassThru
$entry=Join-Path $PSScriptRoot 'document-process-double.mjs'
& $module {
 param($entry)
 $session=$null
 try{
  $session=New-PaiSessionProcess -Node 'D:/PAI/tools/pai-local-24.22.0-4.16.0/node.exe' -Entry $entry
  # Construct non-ASCII scalars so the PS5 fixture itself is safe without a UTF-8 BOM.
  $text=[string][char]0xe1+' '+[char]::ConvertFromUtf32(0x1f600)+' '+[char]0x6f22+[char]0x5b57
  $session.Input.WriteLine((@{kind='selfcheck';text=$text}|ConvertTo-Json -Compress));$session.Input.Flush()
  $line=$session.Process.StandardOutput.ReadLineAsync()
  if(-not $line.Wait(5000)){throw 'PIPE_REPLY_TIMEOUT'}
  $reply=$line.Result|ConvertFrom-Json
  if($reply.status -ne 'OK' -or $reply.networkRequests -ne 0 -or $reply.writes -ne 0){throw 'PIPE_CHECK_FAILED'}
  if(-not $session.Process.WaitForExit(5000)){throw 'PIPE_CLOSE_TIMEOUT'}
  [pscustomobject]@{status='OK';powerShellMajor=$PSVersionTable.PSVersion.Major;utf8RoundTrip=$true;childExited=$session.Process.HasExited;networkRequests=0;writes=0}|ConvertTo-Json -Compress
 }finally{
  if($session){try{if(-not $session.Process.HasExited){$session.Process.Kill()}}finally{$session.Input.Dispose();$session.Process.Dispose()}}
 }
} $entry
