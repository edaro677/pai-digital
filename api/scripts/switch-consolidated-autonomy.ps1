# Controlled local handoff only. No provisioning, SQL writes or scope extension.
param([switch]$RunApprovedSwitch)
$ErrorActionPreference='Stop'

function Get-PaiHandoffCode($Exception){
 $codes=@('RESTRICTED_CONSOLE_REQUIRED','CONSOLIDATED_ROOT_REQUIRED','STOP_EXISTING_PAI_CHILD_FIRST','AMBIGUOUS_PRIVATE_CONFIGURATION','PRESERVED_PRIVATE_CONFIGURATION_REQUIRED','APPROVED_WINDOW_INACTIVE','COMPILED_RELEASE_CHANGED','COMPILED_RELEASE_REQUIRED','RESTRICTED_READ_FAILED')
 if($Exception.Message -cin $codes){return $Exception.Message};return 'PREFLIGHT_NOT_CONFIRMED'
}

function Invoke-PaiControlledSwitch {
 param([scriptblock]$Primary,[scriptblock]$Fallback)
 $ready=$false;$failed=$false
 try { & $Primary | ForEach-Object {
  if($_.stage -eq 'CONSOLIDATED_API_READY' -and $_.status -eq 'OK'){$ready=$true}
  if($_.status -eq 'FAILED'){$failed=$true}
  $_
 }}catch [System.Management.Automation.PipelineStoppedException]{throw}catch{$failed=$true}
 if($failed -or -not $ready){
  [pscustomobject]@{status='RUNNING';stage='AUTONOMY_ROLLBACK';functionalWrites=0}
  try { & $Fallback }catch{[pscustomobject]@{status='FAILED';stage='AUTONOMY_ROLLBACK';category='OPERATOR_RECOVERY_REQUIRED';personalIdentifiersDisplayed=$false}}
 }
}

function Invoke-PaiHandoffChild {
 param([string]$Root,$Private,[Security.SecureString]$Secret,[switch]$Rollback)
 $process=$null;$writer=$null;$credential=$null;$envelope=$null;$ready=$false
 try {
  if($Root -cnotin @('D:/PAI/pai-digital-react','D:/PAI/pai-digital-react-autonomy')){throw 'UNAPPROVED_SOURCE'}
  $module=Import-Module ($Root+'/api/scripts/PaiFormulationAutonomy.psm1') -Force -PassThru
  & $module {param($p) $script:AutonomyApprovedConfiguration=$p.configuration;$script:AutonomyIdentityConfiguration=$p.identityConfiguration;$script:AutonomyApprovedDigest=$p.digest} $Private
  $info=[Diagnostics.ProcessStartInfo]::new()
  $info.FileName='D:/PAI/tools/pai-local-24.22.0-4.16.0/node.exe'
  $info.Arguments='"'+$Root+'/api/scripts/formulation-autonomy-http.mjs" --approved-private-stdin'
  $info.WorkingDirectory=$Root;$info.UseShellExecute=$false;$info.CreateNoWindow=$true
  $info.RedirectStandardInput=$true;$info.RedirectStandardOutput=$true;$info.RedirectStandardError=$true
  $info.StandardOutputEncoding=[Text.UTF8Encoding]::new($false)
  foreach($name in @('NODE_OPTIONS','NODE_DEBUG','NODE_DEBUG_NATIVE','SSLKEYLOGFILE','NODE_V8_COVERAGE')){$info.EnvironmentVariables.Remove($name)}
  $credential=[PSCredential]::new('application',$Secret)
  $envelope=@{approved=$true;configuration=$Private.configuration;identityConfiguration=$Private.identityConfiguration;graphSecret=$credential.GetNetworkCredential().Password;documentUploadsApproved=$true}
  $process=[Diagnostics.Process]::Start($info);$errors=$process.StandardError.ReadToEndAsync()
  $writer=[IO.StreamWriter]::new($process.StandardInput.BaseStream,[Text.UTF8Encoding]::new($false),1024,$true);$writer.AutoFlush=$true
  $writer.WriteLine(($envelope|ConvertTo-Json -Depth 24 -Compress));$envelope=$null;$credential=$null
  $pending=$process.StandardOutput.ReadLineAsync();$deadline=[DateTimeOffset]::UtcNow.AddSeconds(60)
  while($true){
   if(-not $pending.Wait(100)){if(-not $ready -and [DateTimeOffset]::UtcNow -ge $deadline){throw 'START_NOT_CONFIRMED'};continue}
   $line=$pending.GetAwaiter().GetResult();if($null -eq $line){break}
   if($line){
    $event=$line|ConvertFrom-Json
    if($event.stage -eq 'FORMULATION_AUTONOMY_START' -and $event.status -eq 'FAILED'){throw 'CHILD_START_FAILED'}
    if($event.stage -eq 'FORMULATION_AUTONOMY_READY'){
     if($event.status -ne 'OK' -or $event.submissionEnabled -ne $false -or $event.documentUploadsEnabled -ne $true){throw 'CAPABILITIES_CHANGED'}
     $health=Invoke-RestMethod -Uri 'http://127.0.0.1:7072/api/poc/health' -TimeoutSec 5
     if($health.status -ne 'OK' -or $health.mode -ne 'institutional-autonomy' -or $health.submissionEnabled -ne $false){throw 'HEALTH_NOT_CONFIRMED'}
     $ready=$true
     [pscustomobject]@{status='OK';stage=$(if($Rollback){'AUTONOMY_ROLLBACK_READY'}else{'CONSOLIDATED_API_READY'});source=$(if($Rollback){'autonomy'}else{'main'});port=7072;submissionEnabled=$false;documentUploadsEnabled=$true;processId=$process.Id;functionalWrites=0}
    }
   }
   $pending=$process.StandardOutput.ReadLineAsync()
  }
  $process.WaitForExit();if(-not $ready -or $process.ExitCode -ne 0){throw 'CHILD_EXIT_NOT_CONFIRMED'}
 }catch [System.Management.Automation.PipelineStoppedException]{throw}catch{
  [pscustomobject]@{status='FAILED';stage='CONSOLIDATED_API_ATTEMPT';category='APPROVED_START_NOT_CONFIRMED';personalIdentifiersDisplayed=$false;functionalWrites=0}
 }finally{
  $credential=$null;$envelope=$null
  if($process){try{if(-not $process.HasExited){if($writer){try{$writer.WriteLine('stop')}catch{}};if(-not $process.WaitForExit(10000)){$process.Kill()}}}finally{if($writer){$writer.Dispose()};$process.Dispose()}}
 }
}

if($MyInvocation.InvocationName -eq '.'){return}
if(-not $RunApprovedSwitch){[pscustomobject]@{status='PREVIEW_ONLY';stage='CONSOLIDATED_HANDOFF';source='main';fallback='autonomy';port=7072;sqlConnections=0;functionalWrites=0;credentialsUsed=$false}|ConvertTo-Json -Compress;return}
$secret=$null;$private=$null
try {
 $identity=[Security.Principal.WindowsIdentity]::GetCurrent();$principal=[Security.Principal.WindowsPrincipal]::new($identity)
 if($identity.Name -ine ([Environment]::MachineName+'\PAIPOC_Test') -or $principal.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)){throw 'RESTRICTED_CONSOLE_REQUIRED'}
 if([IO.Path]::GetFullPath((Join-Path $PSScriptRoot '../..')).TrimEnd('\') -ine 'D:\PAI\pai-digital-react'){throw 'CONSOLIDATED_ROOT_REQUIRED'}
 if(Get-NetTCPConnection -State Listen -LocalPort 7072 -ErrorAction SilentlyContinue){throw 'STOP_EXISTING_PAI_CHILD_FIRST'}
 $modules=@(Get-Module PaiFormulationAutonomy | Where-Object {$_.Path.Replace('\','/') -in @('D:/PAI/pai-digital-react-autonomy/api/scripts/PaiFormulationAutonomy.psm1','D:/PAI/pai-digital-react/api/scripts/PaiFormulationAutonomy.psm1')})
 foreach($module in $modules){$p=& $module {if($script:AutonomyApprovedConfiguration -and $script:AutonomyIdentityConfiguration){@{configuration=$script:AutonomyApprovedConfiguration;identityConfiguration=$script:AutonomyIdentityConfiguration;digest=$script:AutonomyApprovedDigest}}};if($p){if($private){throw 'AMBIGUOUS_PRIVATE_CONFIGURATION'};$private=$p}}
 if(-not $private -or $private.digest -cne '694427532fe1527b4d14ef6cf9e670edb5a504153115a1b7e605efd3adacfee1' -or $private.configuration.approvalReference -cne $private.digest){throw 'PRESERVED_PRIVATE_CONFIGURATION_REQUIRED'}
 $now=[DateTimeOffset]::UtcNow
 if($private.configuration.validUntil -cne '2026-12-30T23:00:00.000Z' -or $now -lt [DateTimeOffset]::Parse($private.configuration.validFrom) -or $now -ge [DateTimeOffset]::Parse($private.configuration.validUntil)){throw 'APPROVED_WINDOW_INACTIVE'}
 $proof=Get-Content (Join-Path $PSScriptRoot '../.local-build/consolidated-release.json') -Raw -Encoding UTF8|ConvertFrom-Json
 foreach($entry in $proof.files){if((Get-FileHash (Join-Path $PSScriptRoot ('../'+$entry.file)) -Algorithm SHA256).Hash.ToLowerInvariant() -cne $entry.sha256){throw 'COMPILED_RELEASE_CHANGED'}}
 if($proof.root -cne 'D:/PAI/pai-digital-react' -or @($proof.files).Count -ne 2){throw 'COMPILED_RELEASE_REQUIRED'}
 $check=& 'D:/PAI/tools/pai-local-24.22.0-4.16.0/node.exe' (Join-Path $PSScriptRoot 'check-autonomy-runtime.mjs') --check
 $readExit=$LASTEXITCODE;$read=$check|ConvertFrom-Json
 if($readExit -ne 0 -or $read.status -ne 'OK' -or $read.restrictedSqlIdentityVerified -ne $true -or $read.writes -ne 0){$read|ConvertTo-Json -Compress;throw 'RESTRICTED_READ_FAILED'}
 $read|ConvertTo-Json -Compress
 $secret=Read-Host 'Valor del secreto Graph (entrada oculta; no compartir)' -AsSecureString
 Invoke-PaiControlledSwitch -Primary {Invoke-PaiHandoffChild 'D:/PAI/pai-digital-react' $private $secret} -Fallback {Invoke-PaiHandoffChild 'D:/PAI/pai-digital-react-autonomy' $private $secret -Rollback} | ForEach-Object {$_|ConvertTo-Json -Compress}
}catch{[pscustomobject]@{status='FAILED';stage='CONSOLIDATED_HANDOFF';category=(Get-PaiHandoffCode $_.Exception);personalIdentifiersDisplayed=$false;functionalWrites=0}|ConvertTo-Json -Compress}
finally{if($secret){$secret.Dispose()};$secret=$null;$private=$null}
