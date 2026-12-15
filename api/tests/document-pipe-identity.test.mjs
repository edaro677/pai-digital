import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
test('native private pipe accepts the resolved SID regardless of name qualification and rejects foreign or unresolved clients',{skip:process.platform!=='win32'},()=>{
 const result=spawnSync('pwsh.exe',['-NoLogo','-NoProfile','-File',fileURLToPath(new URL('./helpers/document-pipe-identity.ps1',import.meta.url))],{encoding:'utf8',windowsHide:true,timeout:10000});
 assert.equal(result.status,0,result.stderr);
 assert.deepEqual(JSON.parse(result.stdout.trim()),{status:'OK',nativePipeIdentityAccepted:true,foreignSidRejected:true,unresolvedIdentityRejected:true,sqlConnections:0,credentialsUsed:false});
});
test('launcher drains a real short-lived child through EOF and never treats an early failure as READY',{skip:process.platform!=='win32'},()=>{
 const result=spawnSync('pwsh.exe',['-NoLogo','-NoProfile','-File',fileURLToPath(new URL('./helpers/document-child-events.ps1',import.meta.url))],{encoding:'utf8',windowsHide:true,timeout:10000});
 assert.equal(result.status,0,result.stderr);
 assert.deepEqual(JSON.parse(result.stdout.trim()),{status:'OK',eventCount:1,earlyExitEventPreserved:true,utcAndDurationPreserved:true,unapprovedFieldsRemoved:true,ready:false,sqlConnections:0});
});
