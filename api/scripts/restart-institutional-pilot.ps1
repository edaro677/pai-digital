# Resume the already-approved runtime; never calls provisioning or changes its window.
$ErrorActionPreference='Stop';$privateState=$null
try{
 $module=Get-Module PaiInstitutionalPilot;if(-not $module -or @($module).Count -ne 1){throw 'SAME_PILOT_CONSOLE_REQUIRED'}
 $privateState=& $module { @{preview=$script:PilotPreview;captures=$script:PilotCaptures;configuration=$script:PilotRuntimeConfiguration;provisioned=$script:PilotProvisioned} }
 if(-not $privateState.provisioned -or -not $privateState.configuration -or $privateState.configuration.approvalReference -cnotmatch '^[a-f0-9]{64}$'){throw 'APPROVED_PILOT_RUNTIME_REQUIRED'}
 Import-Module (Join-Path $PSScriptRoot 'PaiInstitutionalPilot.psm1') -Force -Global
 & (Get-Module PaiInstitutionalPilot) {param($state) $script:PilotPreview=$state.preview;$script:PilotCaptures=$state.captures;$script:PilotRuntimeConfiguration=$state.configuration;$script:PilotProvisioned=$state.provisioned} $privateState
 $privateState=$null
 Start-PaiInstitutionalPilot -WithSharePoint
}catch{[pscustomobject]@{status='FAILED';stage='PILOT_RESTART';category='PILOT_RUNTIME_NOT_CONFIRMED';automaticRetry=$false;personalIdentifiersDisplayed=$false}|ConvertTo-Json -Compress}
finally{$privateState=$null}
