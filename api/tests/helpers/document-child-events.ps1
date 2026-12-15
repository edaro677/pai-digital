$ErrorActionPreference='Stop'
. (Join-Path $PSScriptRoot '../../scripts/document-child-events.ps1')
$info=[Diagnostics.ProcessStartInfo]::new();$info.FileName='D:/PAI/tools/pai-local-24.22.0-4.16.0/node.exe'
$info.Arguments='-e "console.log(JSON.stringify({stage:''DOCUMENT_API_START'',status:''FAILED'',observedUtc:''2026-12-15T13:58:49.731Z'',durationMs:12.5,unapproved:''synthetic-private-value''}));process.exit(1)"'
$info.UseShellExecute=$false;$info.CreateNoWindow=$true;$info.RedirectStandardOutput=$true;$info.RedirectStandardError=$true
$process=[Diagnostics.Process]::Start($info)
try{
 $events=[Collections.Generic.List[object]]::new();$result=Read-DocumentChildEvents $process {param($event) $events.Add($event)}
 if($events.Count -ne 1 -or $events[0].stage -cne 'DOCUMENT_API_START' -or $result.ready -or $result.exitCode -ne 1){throw 'EARLY_EXIT_DIAGNOSTIC_LOST'}
 if($events[0].observedUtc -isnot [string] -or $events[0].observedUtc -cne '2026-12-15T13:58:49.731Z' -or $events[0].durationMs -ne 12.5 -or $events[0].PSObject.Properties['unapproved']){throw 'TIMESTAMP_OR_PROJECTION_CHANGED'}
 [pscustomobject]@{status='OK';eventCount=1;earlyExitEventPreserved=$true;utcAndDurationPreserved=$true;unapprovedFieldsRemoved=$true;ready=$false;sqlConnections=0}|ConvertTo-Json -Compress
}finally{$process.Dispose()}
