import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {createLocalSqlUnitOfWork} from '../.local-build/composition/sql.js';
import {frontendModule} from './helpers/frontend-module.mjs';

function setup(){
  const state={schema:1,permissions:1,fail:false},events=[];
  const transport={async connect(){events.push('connect');return {async begin(){events.push('begin');return {
    async execute(q){events.push(q.text);if(state.fail)throw new Error('private SQL details');return q.text.includes('ProgressSchemaCompatible')?[{ProgressSchemaCompatible:state.schema}]:[{ProgressPermissionsCompatible:state.permissions}];},
    async commit(){events.push('commit');},async rollback(){events.push('rollback');},
  };},async close(){events.push('close');}};}};
  return {state,events,work:createLocalSqlUnitOfWork(transport,undefined,undefined,{progress:'when-compatible'})};
}
test('B11 SQL capability activates only after schema and all eight permissions; no memory or native loading with a double',async()=>{
  const s=setup();assert.equal(await s.work.runAtomic(async c=>Boolean(c.progress)),true);
  assert.match(s.events[2],/ProgressSchemaCompatible/);assert.match(s.events[3],/ProgressPermissionsCompatible/);
  assert.deepEqual(s.events.slice(-2),['commit','close']);
});
test('B11 missing schema or privileges preserves base SQL reads but never exposes progress facade',async()=>{
  for(const [schema,permissions] of [[0,1],[1,0]]){
    const s=setup();Object.assign(s.state,{schema,permissions});
    await s.work.runAtomic(async c=>{assert.equal(c.progress,undefined);assert.equal(typeof c.reports.findById,'function');});
    assert.ok(s.events.includes('connect'));assert.ok(s.events.includes('commit'));assert.equal(s.events.at(-1),'close');
  }
});
test('B11 real query failure propagates, rolls back and closes instead of disguising SQL failure as unavailable capability',async()=>{
  const s=setup();s.state.fail=true;let invoked=false;
  await assert.rejects(s.work.runAtomic(async()=>{invoked=true;}),e=>e.code==='SQL_QUERY_FAILED');
  assert.equal(invoked,false);assert.ok(s.events.includes('rollback'));assert.ok(!s.events.includes('commit'));assert.equal(s.events.at(-1),'close');
});
test('B11 compatibility and revocation are re-evaluated on every transaction; no positive cache',async()=>{
  const s=setup();assert.equal(await s.work.runAtomic(async c=>Boolean(c.progress)),true);
  s.state.permissions=0;assert.equal(await s.work.runAtomic(async c=>Boolean(c.progress)),false);
  s.state.permissions=1;assert.equal(await s.work.runAtomic(async c=>Boolean(c.progress)),true);
  assert.equal(s.events.filter(q=>q.includes('ProgressPermissionsCompatible')).length,3);
});
test('B11 loss of progress compatibility blocks every mutation before SQL, including idempotency before a report update',async()=>{
  const attempts=[c=>c.idempotency.reserve({}),c=>c.idempotency.complete('id','version',{},'now'),c=>c.reports.create({}),c=>c.reports.update('id','version',{}),c=>c.audit.append({}),c=>c.users.setEnabled('id','version',true),c=>c.assignments.setEnabled('id','version',true)];
  for(const attempt of attempts){const s=setup();s.state.permissions=0;
    await assert.rejects(s.work.runAtomic(attempt),e=>e.code==='SQL_PROGRESS_ACCESS_DENIED');
    assert.ok(s.events.includes('rollback'));assert.ok(!s.events.includes('commit'));
    assert.equal(s.events.filter(q=>/Progress(?:Schema|Permissions)Compatible/.test(q)).length,2);
    assert.ok(s.events.every(q=>!/^\s*(?:INSERT|UPDATE|DELETE)/i.test(q)));
  }
});
test('B11 versioned verifier retains every historical catalog/schema check byte-for-byte outside the explicit authorization extension',()=>{
  const base=readFileSync(new URL('../migrations/0002_report_progress/verify.sql',import.meta.url),'utf8');
  const path=new URL('../security/progress-runtime/r1/',import.meta.url);
  const text=readFileSync(new URL('verify.sql',path),'utf8'),manifest=JSON.parse(readFileSync(new URL('manifest.json',path),'utf8'));
  const sha=s=>createHash('sha256').update(s).digest('hex');assert.equal(sha(base),manifest.historicalVerifierSha256);assert.equal(sha(text),manifest.verifySha256);
  const start=text.indexOf('-- B11 authorization r1:'),end=text.indexOf("IF NOT EXISTS(SELECT 1 FROM pai_meta.SchemaMigrations WHERE MigrationId='0002_report_progress'",start);
  const reconstructed=(text.slice(0,start)+text.slice(end)).replace(/SELECT '0002_report_progress' AS MigrationId, @CatalogHash AS HistoricalCatalogSha256[^\r\n]+;/,"SELECT '0002_report_progress' AS MigrationId, @CatalogHash AS CatalogSha256;");
  assert.equal(reconstructed,base);assert.match(text,/@Phase=N'authorized' AND \(@Binding<>1 OR @Granted<>8\)/);
  assert.match(text,/member_principal_id=@Runtime/);assert.match(text,/p.state='G'/);assert.match(text,/COLLATE Latin1_General_100_BIN2/);
  assert.match(text,/serverMemberships/);assert.match(text,/databasePermissions/);
  assert.match(text,/@HistoricalSecurity/);assert.match(text,/THROW 52503/);assert.match(text,/baselineSecuritySha256/);
  assert.doesNotMatch(text,/\bGRANT (?:SELECT|INSERT|UPDATE)|ALTER ROLE|UPDATE pai_meta|DELETE FROM|INSERT INTO pai\./i);
});
test('B11 inspector is read-only by default, never changes roles or grant recipient, and checks immutable artifacts',()=>{
  const path=new URL('../scripts/inspect-progress-authorization.ps1',import.meta.url).pathname.replace(/^\//,'');
  const p=spawnSync('powershell.exe',['-NoProfile','-File',path],{encoding:'utf8',windowsHide:true,timeout:10000});
  assert.equal(p.status,0,p.stderr);const result=JSON.parse(p.stdout.trim());assert.equal(result.sqlConnections,0);assert.equal(result.grantsExecuted,0);
  const source=readFileSync(path,'utf8');assert.match(source,/EXECUTE AS LOGIN/);assert.match(source,/REVERT/);
  assert.doesNotMatch(source,/\bGRANT (?:SELECT|INSERT|UPDATE)|ALTER ROLE|sp_addrolemember|INSERT pai\.|DELETE pai\./i);
  assert.match(source,/\$requestedMode=\$Mode/);assert.match(source,/if\(\$requestedMode -ceq 'Authorized'\)/);
});
test('B11 institutional frontend still rejects evidence writes before token acquisition or HTTP',async()=>{
  const {createInstitutionalClient,approvedApiScope}=await import(await frontendModule(new URL('../../src/api/institutional.ts',import.meta.url)));
  let tokens=0,http=0;const client=createInstitutionalClient({origin:'http://localhost:5173',scope:approvedApiScope},async()=>{tokens++;return 'unused';},async()=>{http++;throw new Error();});
  await assert.rejects(client('/api/poc/reportes/report-test/evidencias',{method:'POST',key:'evidence:test',body:{}}));
  assert.equal(tokens,0);assert.equal(http,0);
});
