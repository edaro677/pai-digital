# Operator wrapper for the approved restricted host launcher; no credential prompt.
param([string]$ToolsDirectory='D:/PAI/tools/pai-local-24.22.0-4.16.0',[switch]$CheckOnly,[switch]$ObserveSql=$true)
$ErrorActionPreference='Stop'
$stage='RESTRICTED_WINDOWS_IDENTITY'
$previousIdentity=[Environment]::GetEnvironmentVariable('PAI_API_IDENTITY_CONFIG','Process')
$previousOptions=[Environment]::GetEnvironmentVariable('NODE_OPTIONS','Process')
try {
  $identity=[Security.Principal.WindowsIdentity]::GetCurrent()
  $principal=[Security.Principal.WindowsPrincipal]::new($identity)
  if($identity.Name -ine "$env:COMPUTERNAME\PAIPOC_Test" -or $principal.IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)){throw 'REJECTED'}
  $stage='PREVIOUS_TRIAL_CHECK'
  if(-not [string]::IsNullOrWhiteSpace([Environment]::GetEnvironmentVariable('PAI_L8E4_TRIAL','Process'))){throw 'REJECTED'}
  if($ObserveSql -and -not [string]::IsNullOrWhiteSpace($previousOptions)){$stage='READ_ONLY_OBSERVER';throw 'REJECTED'}
  $stage='PUBLIC_API_CONFIGURATION'
  $node=Join-Path $ToolsDirectory 'node.exe'
  $configurationOutput=@(& $node (Join-Path $PSScriptRoot 'institutional-readiness.mjs') --session-configuration)
  if($LASTEXITCODE -ne 0){throw 'REJECTED'}
  $configuration=$configurationOutput -join ''
  if([string]::IsNullOrWhiteSpace($configuration) -or $configuration.Length -gt 16384){throw 'REJECTED'}
  $env:PAI_API_IDENTITY_CONFIG=$configuration
  if($ObserveSql){
    $stage='READ_ONLY_OBSERVER'
    if(-not [string]::IsNullOrWhiteSpace($previousOptions)){throw 'REJECTED'}
    $env:NODE_OPTIONS='--import='+([Uri]::new((Join-Path $PSScriptRoot 'observe-institutional-read.mjs'))).AbsoluteUri
  }
  [pscustomobject]@{stage='READ_ONLY_HOST_PREPARATION';status='OK';apiConfigurationPrepared=$true;previousTrialAbsent=$true;sqlObservationEnabled=[bool]$ObserveSql;writes=0}|ConvertTo-Json -Compress
  $stage='APPROVED_HOST_LAUNCHER'
  & (Join-Path $PSScriptRoot 'start-http-sql-local.ps1') -ToolsDirectory $ToolsDirectory -CheckOnly:$CheckOnly
} catch {
  [pscustomobject]@{stage=$stage;status='FAILED';category='RESTRICTED_READ_HOST_NOT_STARTED';writes=0}|ConvertTo-Json -Compress
} finally {
  [Environment]::SetEnvironmentVariable('PAI_API_IDENTITY_CONFIG',$previousIdentity,'Process')
  [Environment]::SetEnvironmentVariable('NODE_OPTIONS',$previousOptions,'Process')
  $configuration=$null;$configurationOutput=$null;$identity=$null;$principal=$null
}
