import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {HttpRequest} from '@azure/functions';
import {harness} from './helpers/b8-harness.mjs';
import {draftScope as p,prepareDraftTrial} from '../.local-build/composition/localDraftTrial.js';
import {inspectDraftInventory,requireCleanupManifest} from '../scripts/b8-inventory.mjs';
const create=()=>({period:p.period,...p.create});
const patch=v=>({expectedVersion:v,...p.update});

test('B8 crea, modifica, audita y conserva ambos resultados históricos idempotentes (memory)',async()=>{
 const h=harness();const parent=inspectDraftInventory(await h.snapshot(),h.cfg,{stage:'parents'});assert.equal(parent.totalRows,7);
 const first=await h.dispatch('create',{body:create()});assert.equal(first.status,201);const v1=first.jsonBody.data;
 assert.deepEqual((await h.dispatch('create',{body:create()})).jsonBody.data,v1);
 const created=inspectDraftInventory(await h.snapshot(),h.cfg,{stage:'created',reportId:v1.id,createdVersion:v1.version});assert.equal(created.totalRows,10);
 h.advance();const edited=await h.dispatch('update',{id:v1.id,body:patch(v1.version)});assert.equal(edited.status,200);const v2=edited.jsonBody.data;assert.notEqual(v1.version,v2.version);
 assert.deepEqual((await h.dispatch('update',{id:v1.id,body:patch(v1.version)})).jsonBody.data,v2);
 assert.deepEqual((await h.dispatch('create',{body:create()})).jsonBody.data,v1);
 assert.equal((await h.dispatch('update',{id:v1.id,key:p.staleKey,body:patch(v1.version)})).status,409);
 assert.equal((await h.dispatch('update',{id:v1.id,key:p.staleKey,body:patch(v2.version)})).status,400);
 const snapshot=await h.snapshot(),expected={stage:'updated',reportId:v1.id,createdVersion:v1.version,updatedVersion:v2.version};
 const manifest=inspectDraftInventory(snapshot,h.cfg,expected);assert.equal(manifest.totalRows,12);assert.equal(requireCleanupManifest(snapshot,h.cfg,expected,manifest).totalRows,12);
 const before=(await h.dispatch('get',{id:v1.id})).jsonBody.data;
 h.recompose(v1.id);assert.deepEqual((await h.dispatch('get',{id:v1.id})).jsonBody.data,before);
 assert.deepEqual((await h.dispatch('create',{body:create()})).jsonBody.data,v1);
 // Recomposition over retained memory is NOT a process restart or SQL persistence proof.
});

test('guard B8 no se activa por defecto; B9 exige composición explícita SQL',async()=>{
 const h=harness({authorized:false});assert.equal((await h.dispatch('create',{body:create()})).status,404);assert.equal((await h.snapshot()).reports.length,0);assert.equal(h.checks,0);
 let calls=0;const cfg=h.cfg;const guard=prepareDraftTrial(JSON.stringify(cfg),{now:()=> '2000-01-01T00:00:00.000Z'},{assertHost:()=>{throw new Error();}});
 const identity=guard.restrictIdentity({validateAuthorization:async()=>h.principal});
 const response=await guard.wrap(()=>{calls++;return {status:201};},identity,'create')({headers:{get:()=> 'Bearer test-only'}});
 assert.equal(response.status,404);assert.equal(calls,0);
 const composition=readFileSync(new URL('../src/composition/queries.ts',import.meta.url),'utf8');assert.match(composition,/rawDraftTrial===undefined\?undefined:prepareDraftTrial/);assert.match(composition,/rawPersistence!=='sql-local'/);
});

test('identidad, ficha, actividad, método, cuerpo, clave y ventana fuera de alcance se rechazan',async()=>{
 const h=harness();assert.equal((await h.dispatch('create',{credential:null,body:create()})).status,401);
 assert.equal((await h.dispatch('create',{id:'another-activity',body:create()})).status,404);
 assert.equal((await h.dispatch('ficha',{id:p.deniedFichaId})).status,404);
 assert.equal((await h.dispatch('deny',{method:'POST',body:create()})).status,404);
 assert.equal((await h.dispatch('create',{method:'DELETE',body:create()})).status,404);
 assert.equal((await h.dispatch('create',{key:'other',body:create()})).status,404);
 for(const body of [{...create(),state:'Enviado'},{...create(),quantity:'1'},{...create(),period:'other'}])assert.equal((await h.dispatch('create',{body})).status,400);
 h.principal.objectId='99999999-9999-4999-8999-999999999999';assert.equal((await h.dispatch('create',{body:create()})).status,404);
 h.principal.objectId=h.cfg.objectId;h.expire();assert.equal((await h.dispatch('create',{body:create()})).status,404);
 assert.equal((await h.snapshot()).reports.length,0);
});

test('fallo de auditoría o idempotencia revierte reporte y reservas; sin escrituras parciales',async()=>{
 for(const fail of ['audit','idempotency']){
  const h=harness({decorate:c=>({...c,[fail]:{...c[fail],[fail==='audit'?'append':'complete']:async()=>{throw new Error('synthetic-private-detail');}}})});
  const response=await h.dispatch('create',{body:create()});assert.equal(response.status,500);assert.ok(!JSON.stringify(response).includes('synthetic-private-detail'));
  const s=await h.snapshot();assert.equal(s.reports.length,0);assert.equal(s.audit.length,0);assert.equal(s.idempotency.length,0);
 }
});

test('versiones opacas válidas llegan al conflicto 409; campos protegidos no se modifican',async()=>{
 const h=harness();const r=(await h.dispatch('create',{body:create()})).jsonBody.data;
 assert.equal((await h.dispatch('update',{id:r.id,key:p.updateKey,body:patch('valid-opaque-memory-version')})).status,409);
 for(const field of ['id','activityId','period','createdAt'])assert.equal((await h.dispatch('update',{id:r.id,body:{...patch(r.version),[field]:'altered'}})).status,400);
 assert.equal((await h.snapshot()).audit.length,1);
});

test('limpieza lógica rechaza filas extra, cambios, snapshots incompletos y manifiesto ajeno',async()=>{
 const h=harness();const r=(await h.dispatch('create',{body:create()})).jsonBody.data;h.advance();const v=(await h.dispatch('update',{id:r.id,body:patch(r.version)})).jsonBody.data;
 const source=await h.snapshot(),expected={stage:'updated',reportId:r.id,createdVersion:r.version,updatedVersion:v.version},manifest=inspectDraftInventory(source,h.cfg,expected);
 for(const mutate of [s=>s.activities.push({...s.activities[0],id:'foreign'}),s=>{s.users[0].directoryObjectId='99999999-9999-4999-8999-999999999999';},s=>{s.idempotency[0].outcome.report=s.reports[0];},s=>{delete s.audit[0].change.after.narrative;},s=>{s.assignments[0].enabled=false;},s=>{s.reports[0].narrative='changed';}]){
  const s=structuredClone(source);mutate(s);assert.throws(()=>requireCleanupManifest(s,h.cfg,expected,manifest),/B8_INVENTORY_MISMATCH/);
 }
 assert.throws(()=>requireCleanupManifest(source,h.cfg,expected,{...manifest,inventorySha256:'0'.repeat(64)}));
 assert.ok(!JSON.stringify(manifest).includes(h.cfg.objectId));
});

test('SQL B8 no ejecutado: transacciones, conteos, versiones, historia y huella obligatoria',()=>{
 const sql=readFileSync(new URL('../scripts/sql/bloque8/draft-trial.sql',import.meta.url),'utf8');
 assert.match(sql,/SET TRANSACTION ISOLATION LEVEL SERIALIZABLE/);assert.match(sql,/IF XACT_STATE\(\)<>0 ROLLBACK TRANSACTION/);
 assert.match(sql,/independent_sql_digest/);assert.match(sql,/host_stopped/);assert.match(sql,/IS_SRVROLEMEMBER/);assert.match(sql,/PAIPOC\[_\]Test/);
 assert.match(sql,/IdempotencyRecords\)<>@N/);assert.match(sql,/BeforeJson\)=CONVERT\(varbinary\(max\),@First\)/);
 assert.match(sql,/CONVERT\(varbinary\(max\),i.OutcomeReportJson\)=CONVERT\(varbinary\(max\),a.AfterJson\)/);
 assert.ok(sql.indexOf('DELETE FROM pai.IdempotencyRecords')<sql.indexOf('DELETE FROM pai.AuditEvents'));
 assert.ok(sql.indexOf('DELETE FROM pai.AuditEvents')<sql.indexOf('DELETE FROM pai.Reports'));
 assert.match(sql,/ALREADY_EMPTY/);assert.doesNotMatch(sql,/\b(?:GRANT|ALTER|CREATE TABLE|TRUNCATE)\b/);
});
test('doble clic concurrente con la misma clave solo crea un reporte y un evento',async()=>{
 const h=harness();const [a,b]=await Promise.all([h.dispatch('create',{body:create()}),h.dispatch('create',{body:create()})]);
 assert.equal(a.status,201);assert.equal(b.status,201);assert.deepEqual(a.jsonBody.data,b.jsonBody.data);
 const s=await h.snapshot();assert.equal(s.reports.length,1);assert.equal(s.audit.length,1);assert.equal(s.idempotency.length,1);
});
test('inspección repetida es estable y limpieza detecta cambio de RV incluso con contenido idéntico',async()=>{
 const h=harness();const s=await h.snapshot(),expected={stage:'parents'};
 const a=inspectDraftInventory(s,h.cfg,expected),b=inspectDraftInventory(s,h.cfg,expected);assert.deepEqual(a,b);
 const changed=structuredClone(s);changed.dependencies[0].version='another-valid-opaque-version';
 assert.throws(()=>requireCleanupManifest(changed,h.cfg,expected,a));
});
test('manifiesto exacto y consulta histórica son solo preparación, sin endpoint o activación',async()=>{
 const {verifyDraftPlan}=await import('../scripts/sql/bloque8/verify-plan.mjs');
 assert.deepEqual(await verifyDraftPlan(),{status:'OK',planHashMatches:true,defaultGuardAbsent:true,b9ExplicitOptIn:true,writes:0});
 const history=readFileSync(new URL('../scripts/sql/bloque8/history.sql',import.meta.url),'utf8');
 assert.doesNotMatch(history,/\b(?:INSERT|UPDATE|DELETE|GRANT|ALTER|DROP)\b/);
 assert.match(history,/OutcomeAuditEventId=a.Id/);assert.match(history,/OutcomeReportId=@ReportId/);
 assert.match(history,/READ_B8_HISTORY_ONLY/);assert.match(history,/BeforeVersion/);assert.match(history,/AfterVersion/);
});
test('recibo inválido después de despachar se conserva como 500 ambiguo, nunca rechazo definitivo 400',async()=>{
 const h=harness(),clock={now:()=> '2000-01-01T00:00:00.000Z'};
 for(const bad of [{id:'bad report id',version:'valid-version'},{id:'valid-report',version:'bad version'}]){
  const guard=prepareDraftTrial(JSON.stringify(h.cfg),clock,{executionAuthorized:()=>true,assertHost:()=>{}});
  const identity=guard.restrictIdentity({validateAuthorization:async()=>h.principal});
  const response=await guard.wrap(async()=>({status:201,jsonBody:{data:{activityId:p.activityId,period:p.period,...bad}}}),identity,'create')(
   new HttpRequest({method:'POST',url:'http://localhost/api/poc/test',params:{activityId:p.activityId},headers:{authorization:'Bearer test-only','content-type':'application/json','idempotency-key':p.createKey},body:{string:JSON.stringify(create())}}));
  assert.equal(response.status,500);
 }
});

test('B9 observation preserves atomic result/failure and emits no private values',async()=>{
 const h=harness(),events=[],saved=console.log;
 console.log=line=>events.push(JSON.parse(line));
 try{
  const g=prepareDraftTrial(JSON.stringify(h.cfg),{now:()=> '2000-01-01T00:00:00.000Z'},{executionAuthorized:()=>true,assertHost:()=>{}});
  const observed=g.observe(h.memory);
  const user=await observed.runAtomic(c=>c.users.findById(p.userId));assert.equal(user.id,p.userId);
  await assert.rejects(observed.runAtomic(async c=>{await c.users.findById(p.userId);throw new Error('PRIVATE_ERROR_NOT_LOGGED');}));
  assert.ok(events.some(e=>e.stage==='ATOMIC_COMPLETED'));assert.ok(events.some(e=>e.stage==='ATOMIC_REJECTED'));
  const rejected=Object.assign(new Error('PRIVATE_ERROR_NOT_LOGGED'),{code:'SQL_CONNECT_FAILED'});
  await assert.rejects(g.observe({runAtomic:async()=>{throw rejected;}}).runAtomic(async()=>{}),e=>e===rejected);
  assert.equal(events.at(-1).category,'SQL_CONNECT_FAILED');
  await assert.rejects(g.observe({runAtomic:async()=>{throw {code:'PRIVATE_UNKNOWN_CODE'};}}).runAtomic(async()=>{}));
  assert.equal(events.at(-1).category,null);
  const repoFailure=new Error('PRIVATE_REPOSITORY_ERROR');
  await assert.rejects(g.observe({runAtomic:callback=>callback({users:{findById:async()=>{throw repoFailure;}}})}).runAtomic(c=>c.users.findById(p.userId)),e=>e===repoFailure);
  assert.ok(events.some(e=>e.stage==='OPERATION_REJECTED'&&e.operation==='users.findById'));
  const json=JSON.stringify(events);assert.ok(!json.includes(h.cfg.objectId));assert.ok(!json.includes('PRIVATE_ERROR_NOT_LOGGED'));assert.ok(!json.includes(p.userId));assert.ok(!json.includes('PRIVATE_UNKNOWN_CODE'));assert.ok(!json.includes('PRIVATE_REPOSITORY_ERROR'));
 }finally{console.log=saved;}
});

test('resumed B9 preserves original SQL version for stale probe and rejects current-version expansion',async()=>{
 const h=harness(),v1='rv1:0000000000000001',v2='rv1:0000000000000002',id='b8-test-report';
 const base={...h.cfg,reportId:id,createdVersion:v1},clock={now:()=> '2000-01-01T00:00:00.000Z'};
 for(const bad of [{...base,reportId:undefined},{...base,createdVersion:'private-invalid'}])assert.throws(()=>prepareDraftTrial(JSON.stringify(bad),clock));
 const g=prepareDraftTrial(JSON.stringify(base),clock,{executionAuthorized:()=>true,assertHost:async()=>{}}),identity={validateAuthorization:async()=>h.principal};let calls=0;
 const request=(key,expectedVersion)=>new HttpRequest({method:'PATCH',url:'http://localhost/api/poc/reportes/'+id,params:{reportId:id},headers:{authorization:'Bearer test-only','content-type':'application/json','idempotency-key':key},body:{string:JSON.stringify({expectedVersion,quantity:p.update.quantity,narrative:p.update.narrative})}});
 const updated=await g.wrap(async()=>{calls++;return {status:200,jsonBody:{data:{id,activityId:p.activityId,period:p.period,version:v2}}};},identity,'update')(request(p.updateKey,v1));
 assert.equal(updated.status,200);assert.equal(updated.headers['X-PAI-B9-Created-Version'],v1);
 const stale=g.wrap(async()=>{calls++;return {status:409};},identity,'update');
 assert.equal((await stale(request(p.staleKey,v2))).status,400);assert.equal(calls,1);
 assert.equal((await stale(request(p.staleKey,v1))).status,409);assert.equal(calls,2);
});
