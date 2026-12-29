import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {readFile} from 'node:fs/promises';
const script=fileURLToPath(new URL('../scripts/switch-consolidated-autonomy.ps1',import.meta.url));
for(const shell of ['powershell.exe','pwsh.exe']){
 test(`handoff exposes only known preflight codes and suppresses native details (${shell})`,{skip:process.platform!=='win32'},()=>{
  const source=`. '${script.replaceAll("'","''")}'; if((Get-PaiHandoffCode ([Exception]::new('RESTRICTED_READ_FAILED'))) -cne 'RESTRICTED_READ_FAILED'){throw 'KNOWN_CODE_LOST'}; if((Get-PaiHandoffCode ([Exception]::new('synthetic native details'))) -cne 'PREFLIGHT_NOT_CONFIRMED'){throw 'NATIVE_DETAILS_EXPOSED'}; 'SAFE_CODES_OK'`;
  const r=spawnSync(shell,['-NoProfile','-NonInteractive','-Command',source],{encoding:'utf8',windowsHide:true,timeout:10000});assert.equal(r.status,0,r.stderr);assert.match(r.stdout,/SAFE_CODES_OK/);assert.doesNotMatch(r.stdout,/synthetic native details/);
 });
 test(`consolidated handoff preview performs no connections or credential capture (${shell})`,{skip:process.platform!=='win32'},()=>{
  const r=spawnSync(shell,['-NoProfile','-NonInteractive','-File',script],{encoding:'utf8',windowsHide:true,timeout:10000});assert.equal(r.status,0,r.stderr);const p=JSON.parse(r.stdout.trim());assert.equal(p.status,'PREVIEW_ONLY');assert.equal(p.sqlConnections,0);assert.equal(p.functionalWrites,0);assert.equal(p.credentialsUsed,false);
 });
 test(`controlled switch keeps successful primary and rolls back failures exactly once (${shell})`,{skip:process.platform!=='win32'},()=>{
  const source=`. '${script.replaceAll("'","''")}'; $script:fallbacks=0; $ok=@(Invoke-PaiControlledSwitch {[pscustomobject]@{status='OK';stage='CONSOLIDATED_API_READY'}} {$script:fallbacks++;throw 'UNEXPECTED'}); if($script:fallbacks -ne 0 -or $ok.Count -ne 1){throw 'SUCCESS_ROLLED_BACK'}; foreach($mode in 'failed','throw','empty'){ $before=$script:fallbacks; $events=@(Invoke-PaiControlledSwitch {if($mode -eq 'throw'){throw 'SYNTHETIC'};if($mode -eq 'failed'){[pscustomobject]@{status='FAILED'}}} {$script:fallbacks++;[pscustomobject]@{status='OK';stage='AUTONOMY_ROLLBACK_READY'}});if($script:fallbacks -ne $before+1 -or $events[-1].stage -ne 'AUTONOMY_ROLLBACK_READY'){throw 'ROLLBACK_NOT_EXACT'}}; 'CONTROLLED_SWITCH_OK'`;
  const r=spawnSync(shell,['-NoProfile','-NonInteractive','-Command',source],{encoding:'utf8',windowsHide:true,timeout:10000});assert.equal(r.status,0,r.stderr);assert.match(r.stdout,/CONTROLLED_SWITCH_OK/);
 });
}
test('handoff preserves approved scope and real authentication; no functional write commands',async()=>{
 const s=await readFile(script,'utf8');for(const guard of ['RESTRICTED_CONSOLE_REQUIRED','PRESERVED_PRIVATE_CONFIGURATION_REQUIRED','COMPILED_RELEASE_CHANGED','APPROVED_WINDOW_INACTIVE','RESTRICTED_READ_FAILED','2026-12-30T23:00:00.000Z'])assert.ok(s.includes(guard));assert.match(s,/-AsSecureString/);assert.match(s,/--approved-private-stdin/);assert.doesNotMatch(s,/Initialize-|Receive-Pai|GRANT |INSERT |UPDATE |DELETE |ALTER |Start-Service|Restart-Service/);
});
