# Start only the new institutional frontend. No provisioning, schema or permission changes.
$ErrorActionPreference='Stop'
Import-Module (Join-Path $PSScriptRoot 'AutonomyDatabaseRelease.psm1') -Force -DisableNameChecking
$connection=$null
try {$connection=Open-AutonomySql 'pai_poc_dev';Assert-AutonomyAdmission $connection}finally{if($connection){$connection.Dispose()}}
if(Get-NetTCPConnection -State Listen -LocalPort 5173 -ErrorAction SilentlyContinue){throw 'APPROVED_FRONTEND_ORIGIN_IN_USE'}
$public=& 'D:/PAI/tools/pai-local-24.22.0-4.16.0/node.exe' 'D:/PAI/pai-digital-react/api/scripts/institutional-readiness.mjs' --session-configuration
if($LASTEXITCODE -ne 0){throw 'APPROVED_PUBLIC_IDENTITY_CONFIGURATION_REQUIRED'}
$configuration=$public|ConvertFrom-Json
$env:VITE_ENTRA_CLIENT_ID=$configuration.allowedClientIds[0]
$env:VITE_ENTRA_TENANT_ID=$configuration.tenantId
$env:VITE_PAI_API_BASE_URL='http://127.0.0.1:7072'
$env:VITE_PAI_API_SCOPE='api://'+$configuration.audience+'/access_as_user'
$env:VITE_PAI_FORMULATION_AUTONOMY='1'
Remove-Item Env:VITE_PAI_INSTITUTIONAL_PILOT,Env:VITE_PAI_B9_DRAFT_TRIAL -ErrorAction SilentlyContinue
Push-Location (Join-Path $PSScriptRoot '../..')
try {& 'D:/PAI/tools/pai-local-24.22.0-4.16.0/node.exe' 'node_modules/vite/bin/vite.js' --host 127.0.0.1 --port 5173 --strictPort}finally{Pop-Location}