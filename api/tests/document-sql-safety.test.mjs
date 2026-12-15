import test from 'node:test';import assert from 'node:assert/strict';import {spawnSync} from 'node:child_process';import {fileURLToPath} from 'node:url';
test('administrative document reversal rejects hash drift/foreign rows before any deletion and orders all 14 own rows correctly',{skip:process.platform!=='win32'},()=>{
 const script=fileURLToPath(new URL('./helpers/document-sql-safety.ps1',import.meta.url)),result=spawnSync('powershell.exe',['-NoProfile','-NonInteractive','-File',script],{encoding:'utf8',timeout:20000,windowsHide:true});assert.equal(result.status,0,result.stderr);assert.deepEqual(JSON.parse(result.stdout.trim()),{status:'OK',guardCases:2,rowsSelectivelyReversed:14,foreignRowsDeleted:0,nativeSqlConnections:0,functionalWrites:0});
});
test('expired-trial recovery renews one synthetic read row only, rejects changed inventory/identity and rolls back on discrepancies',{skip:process.platform!=='win32'},()=>{
 const result=spawnSync('pwsh.exe',['-NoProfile','-NonInteractive','-File',fileURLToPath(new URL('./helpers/document-read-recovery.ps1',import.meta.url))],{encoding:'utf8',timeout:20000,windowsHide:true});assert.equal(result.status,0,result.stderr);assert.deepEqual(JSON.parse(result.stdout.trim()),{status:'OK',guardCases:4,readRowsRenewed:1,editRowsRenewed:0,functionalRowsChanged:0,nativeSqlConnections:0});
});
