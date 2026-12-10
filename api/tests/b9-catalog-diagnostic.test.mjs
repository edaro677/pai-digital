import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const path=fileURLToPath(new URL('../scripts/sql/bloque8/diagnose-catalog.ps1',import.meta.url));
test('B9 diagnostic preserves original statements after removing timing markers, without connecting',()=>{
 if(process.platform!=='win32')return;
 const p=spawnSync('powershell.exe',['-NoProfile','-File',path,'-Stages','-CheckOnly'],{encoding:'utf8',windowsHide:true,timeout:10000});
 assert.equal(p.status,0,p.stderr);const e=JSON.parse(p.stdout.trim().split(/\r?\n/).at(-1));
 assert.equal(e.status,'OK');assert.equal(e.stage,'LOCAL_CHECK');assert.equal(e.originalStatementsPreserved,true);assert.equal(e.instrumentationStages,11);assert.equal(e.closed,true);assert.equal(e.writes,0);assert.equal(e.catalogVerified,undefined);
 const root=new URL('../migrations/verifiers/0001_initial/r1/',import.meta.url),m=JSON.parse(readFileSync(new URL('manifest.json',root),'utf8'));
 for(const f of Object.values(m.files))assert.equal(createHash('sha256').update(readFileSync(new URL(f.path,root))).digest('hex'),f.sha256);
});
test('diagnostic uses bounded original timeout, own-session DMV filters and sanitized projections',()=>{
 const source=readFileSync(path,'utf8');assert.match(source,/CommandTimeout=10/);assert.match(source,/WHERE r.session_id=CONVERT\(int,@id\)/);
 assert.match(source,/statement_start_offset/);assert.match(source,/originalStatementsPreserved/);assert.match(source,/\$observer.Dispose\(\)/);assert.match(source,/\$connection.Dispose\(\)/);
 assert.doesNotMatch(source,/\.Message|\.StackTrace|DBCC|ALTER SERVER|GRANT |CREATE TABLE|CREATE LOGIN/i);
 assert.ok(source.indexOf("'BATCH_NOT_LOCALIZED'")<source.indexOf("'CATALOG_JSON'"));
});
