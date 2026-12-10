param([switch]$Restricted)
# The existing B9 host/coordinator still owns all SQL/Entra checks and private handoff.
$ErrorActionPreference='Stop'
Import-Module (Join-Path $PSHOME 'Modules/Microsoft.PowerShell.Utility/Microsoft.PowerShell.Utility.psd1') -ErrorAction Stop
$stage='IDENTITY';$secret=$null;$credential=$null
try{
 $id=[Security.Principal.WindowsIdentity]::GetCurrent()
 $expected=([Security.Principal.NTAccount]::new([Environment]::MachineName,'PAIPOC_Test')).Translate([Security.Principal.SecurityIdentifier])
 if($Restricted -or $id.User.Value -ceq $expected.Value){
  if($id.User.Value -cne $expected.Value -or ([Security.Principal.WindowsPrincipal]::new($id)).IsInRole([Security.Principal.WindowsBuiltInRole]::Administrator)){throw 'RESTRICTED_STANDARD_ACCOUNT_REQUIRED'}
  $Host.UI.RawUI.WindowTitle='PAI B9 - PAIPOC_Test (mantener abierta)'
  [pscustomobject]@{stage='RESTRICTED_CONSOLE_READY';status='OK';expectedWindowsIdentity=$true;administrativeWindowsToken=$false;writes=0}|ConvertTo-Json -Compress
  return
 }
 $stage='SECURE_PROMPT'
 $secret=Read-Host 'PAIPOC_Test: introduzca la contrasena aqui (entrada oculta)' -AsSecureString
 $credential=[pscredential]::new(([Environment]::MachineName+'\PAIPOC_Test'),$secret)
 $stage='OPEN_RESTRICTED_CONSOLE'
 # Visible console is required so the user can start/stop the approved host interactively.
 Start-Process -FilePath (Join-Path $env:SystemRoot 'System32/WindowsPowerShell/v1.0/powershell.exe') -Credential $credential -LoadUserProfile -WorkingDirectory (Join-Path $env:SystemRoot 'System32') -ArgumentList ('-NoLogo -NoProfile -NoExit -ExecutionPolicy Bypass -File "'+$PSCommandPath+'" -Restricted') -ErrorAction Stop
 [pscustomobject]@{stage=$stage;status='START_REQUESTED';writes=0}|ConvertTo-Json -Compress
}catch{[pscustomobject]@{stage=$stage;status='FAILED';errorType=$_.Exception.GetType().Name;writes=0}|ConvertTo-Json -Compress}
finally{$credential=$null;if($secret){$secret.Dispose()};$secret=$null;$id=$null}
