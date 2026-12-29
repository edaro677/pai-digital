param([Parameter(Mandatory)][string]$ApprovedDigest,[switch]$EarlyReportingApproved,[switch]$DocumentUploadsApproved)
$ErrorActionPreference='Stop';$privateState=$null
try{
 if($ApprovedDigest -cnotmatch '^[a-f0-9]{64}$'){throw 'EXACT_APPROVAL_REQUIRED'}
 $module=Get-Module PaiInstitutionalPilot;if(-not $module -or @($module).Count -ne 1){throw 'SAME_PRIVATE_PREVIEW_CONSOLE_REQUIRED'}
 # Reload reviewed code without losing or displaying the two identities already captured.
 $privateState=& $module { @{preview=$script:PilotPreview;captures=$script:PilotCaptures} }
 if(-not $privateState.preview -or $privateState.preview.digest -cne $ApprovedDigest){throw 'PRIVATE_PREVIEW_APPROVAL_MISMATCH'}
 Import-Module (Join-Path $PSScriptRoot 'PaiInstitutionalPilot.psm1') -Force -Global
 & (Get-Module PaiInstitutionalPilot) {param($state) $script:PilotPreview=$state.preview;$script:PilotCaptures=$state.captures} $privateState
 $privateState=$null
 Submit-PaiInstitutionalPilotApproval -ApprovedDigest $ApprovedDigest -EarlyReportingApproved:$EarlyReportingApproved -DocumentUploadsApproved:$DocumentUploadsApproved
 $provisioned=& (Get-Module PaiInstitutionalPilot) { [bool]$script:PilotProvisioned }
 if(-not $provisioned){throw 'PILOT_PROVISIONING_NOT_CONFIRMED'}
 Start-PaiInstitutionalPilot -WithSharePoint:$DocumentUploadsApproved
}catch{[pscustomobject]@{status='FAILED';stage='APPROVED_PILOT_START';category='PILOT_NOT_CONFIRMED';automaticRetry=$false;personalIdentifiersDisplayed=$false}|ConvertTo-Json -Compress}
finally{$privateState=$null}
