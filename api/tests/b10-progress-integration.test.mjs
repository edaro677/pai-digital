import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {readFileSync} from 'node:fs';
import {HttpRequest} from '@azure/functions';
import {MemoryUnitOfWork} from '../.local-build/infrastructure/memory/unitOfWork.js';
import {FichaAuthorizationService} from '../.local-build/application/authorization/service.js';
import {ReadFichaQueries} from '../.local-build/application/queries/readFicha.js';
import {createFichaHandlers} from '../.local-build/http/fichas.js';
import {createLocalSqlUnitOfWork} from '../.local-build/composition/sql.js';
import {SqlProgressRepository} from '../.local-build/infrastructure/sql/repositories/progress.js';
import {SqlAuditRepository} from '../.local-build/infrastructure/sql/repositories/audit.js';
import {fixtures,reportInput,auditEvent} from './fixtures/memory.mjs';
import {frontendModule} from './helpers/frontend-module.mjs';

async function setup(allow=true){
  const f=fixtures();f.seed.activityGoals=[{activityId:f.seed.activities[0].id,goalId:'goal-b10'}];
  const work=new MemoryUnitOfWork(f.seed),clock={now:()=>f.now};
  const actor={tenantId:f.seed.users[0].tenantId,objectId:f.seed.users[0].directoryObjectId};
  const queries=new ReadFichaQueries(work,new FichaAuthorizationService(actor.tenantId,clock,{isApplicable:()=>allow}));
  const report=await work.runAtomic(async c=>{const r=await c.reports.create(reportInput(f));await c.audit.append(auditEvent(f,r));return r;});
  return {f,work,actor,queries,report};
}
test('B10 authorized report history projects only report-scoped events and versions, never actor identifiers',async()=>{
  const s=await setup(),events=await s.queries.historial(s.actor,s.report.id);
  assert.equal(events.length,1);assert.equal(events[0].reportId,s.report.id);assert.equal(events[0].afterVersion,s.report.version);assert.equal(events[0].beforeVersion,null);
  assert.doesNotMatch(JSON.stringify(events),/actorId|correlationId|directoryObjectId|synthetic-user/);
});
test('B10 history and goals deny an unassigned ficha/identity and default-inapplicable assignments',async()=>{
  const s=await setup();const other={...s.actor,objectId:s.f.seed.users[1].directoryObjectId};
  await assert.rejects(s.queries.historial(other,s.report.id));await assert.rejects(s.queries.metas(other,s.report.activityId));
  const denied=await setup(false);await assert.rejects(denied.queries.historial(denied.actor,denied.report.id));
  assert.deepEqual(await s.queries.metas(s.actor,s.report.activityId),[{activityId:s.report.activityId,goalId:'goal-b10'}]);
});
test('B10 new HTTP GETs authenticate first, reject query/body expansion and mask unavailable resources',async()=>{
  const s=await setup();let valid=false;const handlers=createFichaHandlers({async validateAuthorization(){if(!valid){const {AuthenticationError}=await import('../.local-build/infrastructure/identity/errors.js');throw new AuthenticationError();}return s.actor;}},s.queries);
  const req=(url,params,method='GET')=>new HttpRequest({method,url:'http://localhost'+url,params});
  assert.equal((await handlers.historial(req('/x',{reportId:s.report.id}))).status,401);valid=true;
  assert.equal((await handlers.historial(req('/x?actor=other',{reportId:s.report.id}))).status,400);
  assert.equal((await handlers.metas(req('/x',{activityId:s.report.activityId},'POST'))).status,400);
  assert.equal((await handlers.historial(req('/x',{reportId:'missing-report'}))).status,404);
  assert.equal((await handlers.historial(req('/x',{reportId:s.report.id}))).status,200);
});
test('B10 SQL progress factory checks schema then effective permissions before callback and rolls back on failure',async()=>{
  for(const [schema,permissions,expected] of [[0,1,'SQL_SCHEMA_INCOMPATIBLE'],[1,0,'SQL_PROGRESS_ACCESS_DENIED'],[1,1,null]]){
    const calls=[];const tx={async execute(q){calls.push(q.text);return q.text.includes('ProgressSchemaCompatible')?[{ProgressSchemaCompatible:schema}]:[{ProgressPermissionsCompatible:permissions}];},async commit(){calls.push('commit');},async rollback(){calls.push('rollback');}};
    const transport={async connect(){return {async begin(){return tx;},async close(){calls.push('close');}};}};
    let invoked=0;const work=createLocalSqlUnitOfWork(transport,undefined,undefined,{progress:true});
    if(expected){await assert.rejects(work.runAtomic(async()=>{invoked++;}),e=>e.code===expected);assert.equal(invoked,0);assert.ok(calls.includes('rollback'));assert.ok(!calls.includes('commit'));}
    else{await work.runAtomic(async c=>{assert.ok(c.progress);invoked++;});assert.equal(invoked,1);assert.ok(calls.includes('commit'));}
    assert.equal(calls.at(-1),'close');assert.ok(calls.every(q=>!/^\s*(INSERT|UPDATE|DELETE|GRANT)/i.test(q)));
  }
});
test('B10 SQL readers parameterize activity/report scope and do not return audit rows from another report',async()=>{
  const statements=[];const goal=new SqlProgressRepository({async execute(q){statements.push(q);return q.text.includes('ProgressSchemaCompatible')?[{ProgressSchemaCompatible:1}]:[{ActivityId:'activity-b10',GoalId:'goal-b10'}];}});
  assert.deepEqual(await goal.listGoals('activity-b10'),[{activityId:'activity-b10',goalId:'goal-b10'}]);
  const audit=new SqlAuditRepository({async execute(q){statements.push(q);return [];}});assert.deepEqual(await audit.listByReport('report-b10'),[]);
  const q=statements.at(-1);assert.match(q.text,/JSON_VALUE\(AfterJson,'\$\.id'\)=@reportId/);assert.equal(q.parameters[0].value,'report-b10');assert.ok(!q.text.includes('report-b10'));
});
test('B10 frontend history distinguishes unavailable capability from empty history and rejects cross-report data',async()=>{
  const {readReportHistory}=await import(await frontendModule(new URL('../../src/features/planning-workspace/workspaceData.ts',import.meta.url)));
  const {ApiError}=await import(await frontendModule(new URL('../../src/api/errors.ts',import.meta.url)));
  assert.deepEqual(await readReportHistory('report-b10',async()=>[]),[]);
  assert.equal(await readReportHistory('report-b10',async()=>{throw new ApiError(409,'CONFLICT');}),null);
  await assert.rejects(readReportHistory('report-b10',async()=>[{id:'event',action:'poc:report-created',reportId:'other',occurredAt:'2026-12-10T00:00:00.000Z'}]));
  await assert.rejects(readReportHistory('report-b10',async()=>{throw new ApiError(500,'INTERNAL');}));
});
test('B10 migration executor defaults to zero SQL connections and has no automatic down/restore/grants',()=>{
  const path=new URL('../scripts/apply-progress-migration.ps1',import.meta.url).pathname.replace(/^\//,'');
  const result=spawnSync('powershell.exe',['-NoProfile','-File',path],{encoding:'utf8',windowsHide:true,timeout:10000});assert.equal(result.status,0,result.stderr);assert.equal(JSON.parse(result.stdout.trim()).sqlConnections,0);
  const source=readFileSync(path,'utf8');assert.match(source,/if\(-not \$Apply\)/);assert.match(source,/BACKUP_HEADER_NOT_CONFIRMED/);assert.match(source,/QUERY_MEMORY_NOT_READY/);
  assert.doesNotMatch(source,/RESTORE DATABASE|GRANT |WITH REPLACE|CLEANUP/i);
  assert.equal((source.match(/Invoke-B7Sql \$connection \(Get-Content \(Join-Path \$root '0002_report_progress\/up.sql'/g)??[]).length,1);
});
