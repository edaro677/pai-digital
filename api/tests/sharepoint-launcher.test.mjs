import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const script=fileURLToPath(new URL('./helpers/sharepoint-launcher-check.ps1',import.meta.url));
for(const [shell,major] of [['powershell.exe',5],['pwsh.exe',7]]){
 test(`protected launcher exchanges UTF-8 and closes its child under PowerShell ${major} without credentials or network`,{skip:process.platform!=='win32'},()=>{
  const result=spawnSync(shell,['-NoProfile','-NonInteractive','-File',script],{encoding:'utf8',timeout:20000,windowsHide:true});
  assert.equal(result.status,0,result.stderr);const value=JSON.parse(result.stdout.trim());
  assert.deepEqual(value,{status:'OK',powerShellMajor:major,utf8RoundTrip:true,childExited:true,networkRequests:0,writes:0});
 });
}
