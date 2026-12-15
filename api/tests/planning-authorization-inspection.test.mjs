import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const script=new URL('../scripts/inspect-planning-authorization.ps1',import.meta.url);
test('planning permission inspector defaults to file-only and cannot grant, migrate or change membership',async()=>{
 const source=await readFile(script,'utf8');assert.match(source,/param\(\[switch\]\$Read\)/);assert.match(source,/if\(-not \$Read\)/);assert.match(source,/-Mode Check/);assert.match(source,/finally\{if\(\$connection\)\{\$connection.Dispose\(\)\}\}/);
 assert.doesNotMatch(source,/\b(?:GRANT|DENY|REVOKE)\s+(?:SELECT|INSERT|UPDATE|DELETE|CONTROL)|ALTER\s+(?:ROLE|LOGIN|USER|DATABASE)|BACKUP\s+DATABASE|RESTORE\s+DATABASE|CREATE\s+DATABASE|DROP\s+DATABASE/i);
});
test('file-only permission inspection reports the reviewed eighteen plus two without connecting',{skip:process.platform!=='win32'},()=>{
 const run=spawnSync('pwsh.exe',['-NoLogo','-NoProfile','-File',fileURLToPath(script)],{encoding:'utf8',windowsHide:true,timeout:10000});assert.equal(run.status,0,run.stderr);const data=JSON.parse(run.stdout.trim());assert.equal(data.sqlConnections,0);assert.equal(data.grantsExecuted,0);assert.equal(data.core,18);assert.equal(data.optional,2);assert.equal(data.principal,'PAIPOC_Test');
});
