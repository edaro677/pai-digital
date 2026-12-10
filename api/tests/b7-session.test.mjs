import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const path=fileURLToPath(new URL('../scripts/b7-read-session.ps1',import.meta.url));
const source=readFileSync(path,'utf8');
test('sesión B7 no solicita credenciales y solo transmite identidad por memoria/pipe restringido',()=>{
 assert.doesNotMatch(source,/Get-Credential|Read-Host|AsSecureString|savecred|netonly/i);
 assert.match(source,/PipeSecurity/);assert.match(source,/SetAccessRuleProtection\(\$true,\$false\)/);
 assert.match(source,/GetImpersonationUserName\(\)/);assert.match(source,/Translate\(\[Security.Principal.SecurityIdentifier\]\).Value -cne \$restricted.Value/);
 assert.match(source,/CONFIGURATION_RECEIVED/);
 assert.doesNotMatch(source,/Set-Content|WriteAllText|Out-File/i);
 assert.match(source,/RedirectStandardOutput=\$true/);
 assert.match(source,/\$private=\$null/);
});
test('sesión B7: catálogo antes del DML, preparación una vez, inventario independiente antes de REVERSE',()=>{
 assert.ok(source.indexOf("'CATALOG_NOT_VERIFIED'")<source.indexOf('$script:ambiguous=$true'));
 assert.match(source,/if\(\$result.Count -ne 1/);
 assert.match(source,/Assert-B7Six;Emit-B7 \$stage/);
 assert.match(source,/'HOST_STOPPED';if\(Test-B7HostReady\)/);
 assert.ok(source.indexOf("$stage='PRE_REVERSE_INDEPENDENT_INVENTORY'")<source.indexOf("Invoke-B7Action 'REVERSE'"));
 assert.match(source,/if\(\$sql -match '\\b\(INSERT\|UPDATE\|DELETE\|MERGE\|ALTER\|DROP\)\\b'\)/);
 assert.doesNotMatch(source,/\.Message|\.StackTrace|WriteLine\(\$private/);
});
test('sesión B7: parse/check local sin captura ni SQL',{skip:process.platform!=='win32'},()=>{
 const value=JSON.parse(execFileSync('powershell.exe',['-NoLogo','-NoProfile','-NonInteractive','-ExecutionPolicy','Bypass','-File',path,'-Mode','Check'],{encoding:'utf8',timeout:10000,windowsHide:true}));
 assert.equal(value.status,'OK');assert.equal(value.writes,0);
});
