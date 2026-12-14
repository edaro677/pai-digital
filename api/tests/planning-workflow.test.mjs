import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {fixtures} from './fixtures/memory.mjs';
import {MemoryUnitOfWork} from '../.local-build/infrastructure/memory/unitOfWork.js';
import {FichaAuthorizationService} from '../.local-build/application/authorization/service.js';
import {PlanningService} from '../.local-build/application/planning/service.js';
import {ReportService} from '../.local-build/application/reports/service.js';
import {weightFindings,validateCatalog} from '../.local-build/domain/formulation.js';
import {reportTools} from '../.local-build/infrastructure/reportTools.js';
import {createDemoServer} from '../scripts/demo-http.mjs';

function harness(){const f=fixtures(),work=new MemoryUnitOfWork(f.seed);let at='2027-03-15T13:00:00.000Z',role='planeacion',sequence=0;
  const clock={now:()=>at},identity={tenantId:f.seed.users[0].tenantId,objectId:f.seed.users[0].directoryObjectId,clientId:'synthetic-client'},authority={resolve:async()=>({userId:f.alpha,duties:[role]})};
  const access=new FichaAuthorizationService(identity.tenantId,clock,{isApplicable:()=>true}),tools={...reportTools,id:kind=>kind+'-planning-'+(++sequence)};
  const service=new PlanningService(work,access,authority,clock,tools,true),reports=new ReportService(work,access,clock,tools);
  const input={year:2027,line:'Línea sintética',initiative:'Iniciativa',commitment:'Compromiso',responsibleIds:[f.alpha],goals:[{id:'goal-plan',code:'META-01',title:'Meta sintética',indicator:'Resultado independiente',unit:'cantidad'}],activities:[{activityId:f.seed.activities[0].id,goalId:'goal-plan',weight:'100',quarters:['1',null,null,null],expectedProduct:'Acta esperada'}],closes:['2027-03-31T23:59:00.000Z',null,null,null]};
  const save=(patch={},key='plan:1',expectedVersion=null)=>service.saveCatalog(identity,f.fichaAlpha,{input:{...structuredClone(input),...patch},key,expectedVersion,justification:'Justificación sintética'});
  const create=()=>reports.create(identity,input.activities[0].activityId,{key:'report:planning',period:'2027-Q1',quantity:'9007199254740993.000100',narrative:'Logro sintético á 😀 漢字'});
  return {f,work,clock,identity,access,authority,tools,service,reports,input,save,create,role:v=>role=v,at:v=>at=v};
}
test('planning exact weights, canonical horizon, units and no forced normalization',()=>{
  const h=harness();validateCatalog(h.input);assert.deepEqual(weightFindings(h.input),[]);
  const rows=[{...h.input.activities[0],weight:'33.333333333333333333'},{...h.input.activities[0],activityId:'another',weight:'66.666666666666666667'}];assert.deepEqual(weightFindings({...h.input,activities:rows}),[]);
  assert.deepEqual(weightFindings({...h.input,activities:[{...rows[0],weight:'99.999999999999999999'}]}),['goal-plan']);
  assert.throws(()=>validateCatalog({...h.input,year:2037}));assert.throws(()=>validateCatalog({...h.input,roles:['planeacion']}));
});
test('planning config is atomic, versioned, idempotent; duplicate key changed payload rejected',async()=>{
  const h=harness(),first=await h.save();assert.deepEqual(await h.save(),first);assert.equal(first.catalog.history.length,1);
  await assert.rejects(h.save({line:'Otra línea'}));assert.equal((await h.service.catalog(h.identity,h.f.fichaAlpha,2027)).history.length,1);
  await assert.rejects(h.save({},'plan:wrong','obsolete-version'));
});
test('Systems, gestor and leader do not gain configuration authority and other fichas stay hidden',async()=>{
  const h=harness();for(const duty of ['sistemas','gestor','lider']){h.role(duty);await assert.rejects(h.save());}
  h.role('planeacion');await assert.rejects(h.service.catalog(h.identity,h.f.fichaBeta,2027));
  await assert.rejects(h.save({responsibleIds:[h.f.beta]}));
});
test('meta freeze and reassignment stay blocked; justified quarter configuration remains editable by Planning',async()=>{
  const h=harness(),r=await h.save();await assert.rejects(h.save({goals:[{...h.input.goals[0],title:'Cambio indebido'}]},'plan:goals',r.catalog.version));
  await assert.rejects(h.save({responsibleIds:[h.f.reader]},'plan:responsible',r.catalog.version));
  const next=await h.save({closes:['2027-03-30T23:59:00.000Z',null,null,null]},'plan:closing',r.catalog.version);assert.equal(next.catalog.history.length,2);
});
test('existing draft service enforces current programmed quarter and exact quantity while allowing draft without evidence',async()=>{
  const h=harness();await h.save();const r=await h.create();assert.equal((await h.reports.get(h.identity,r.id)).quantity,'9007199254740993.000100');
  await assert.rejects(h.reports.create(h.identity,h.input.activities[0].activityId,{key:'period:wrong',period:'2027-Q2',quantity:'1',narrative:'Fuera de programación'}));
  h.at('2027-04-01T13:00:00.000Z');await assert.rejects(h.reports.update(h.identity,r.id,{key:'after:close',expectedVersion:r.version,narrative:'No permitido'}));
});
test('review: return, real memory draft correction, activity/meta validation, socialization, closure and justified request',async()=>{
  const h=harness();await h.save();const report=await h.create();let review=(await h.service.syntheticReview(h.identity,report.id,'fixture:review')).review;
  const act=async(action,target=h.input.activities[0].activityId)=>{const cmd={action,target,note:'Justificación sintética',expectedVersion:review.version,key:'action:'+action+':'+target};const result=await h.service.act(h.identity,report.id,cmd);review=result.review;return {result,cmd};};
  await assert.rejects(h.reports.update(h.identity,report.id,{key:'not:open',expectedVersion:report.version,narrative:'Bloqueado'}));
  await act('iniciar-revision');await act('devolver');assert.equal(review.state,'Devuelto con observación');
  h.role('gestor');await assert.rejects(act('correccion'));const updated=await h.reports.update(h.identity,report.id,{key:'correct:report',expectedVersion:report.version,narrative:'Corrección á 😀'});assert.notEqual(updated.version,report.version);await act('correccion');
  h.role('planeacion');await act('validar-item');assert.equal(review.state,'En revisión');await act('validar-item','goal-plan');assert.equal(review.state,'Validado');await act('socializar');await act('cerrar');
  h.role('lider');const replay=await act('solicitar-reapertura','goal-plan');assert.equal(review.state,'Cierre del informe');const count=review.history.length;assert.deepEqual(await h.service.act(h.identity,report.id,replay.cmd),replay.result);assert.equal((await h.service.review(h.identity,report.id)).history.length,count);
  await assert.rejects(h.reports.update(h.identity,report.id,{key:'closed:update',expectedVersion:updated.version,narrative:'No permitido'}));
  h.role('sistemas');await assert.rejects(act('validar-item'));await assert.rejects(act('observar'));assert.ok(!review.history.some(e=>/aprobad/i.test(e.action)));
});
test('review rejects other goal, stale version, missing note and synthetic fixture in default service',async()=>{
  const h=harness();await h.save();const report=await h.create(),r=(await h.service.syntheticReview(h.identity,report.id,'fixture:1')).review;
  for(const patch of [{target:'other-goal'},{expectedVersion:'stale-version'},{note:''}])await assert.rejects(h.service.act(h.identity,report.id,{key:'negative:'+JSON.stringify(patch).length,expectedVersion:r.version,action:'iniciar-revision',target:report.activityId,note:'Motivo',...patch}));
  const closed=new PlanningService(h.work,h.access,h.authority,h.clock,h.tools);await assert.rejects(closed.syntheticReview(h.identity,report.id,'forbidden:fixture'));
});
test('Planning activity create/edit reuses existing repository; ledger failure rolls back activity and audit event',async()=>{
  const h=harness(),command={id:'planning-new-activity',description:'Nueva á 😀',expectedVersion:null,key:'activity:create',justification:'Creación justificada'};
  const r=await h.service.saveActivity(h.identity,h.f.fichaAlpha,command);assert.ok(r.event);assert.deepEqual(await h.service.saveActivity(h.identity,h.f.fichaAlpha,command),r);
  const edited=await h.service.saveActivity(h.identity,h.f.fichaAlpha,{...command,description:'Editada',expectedVersion:r.activity.version,key:'activity:edit'});assert.notEqual(edited.activity.version,r.activity.version);
  const failing={runAtomic:fn=>h.work.runAtomic(c=>fn({...c,formulation:{...c.formulation,completeCommand:async()=>{throw new Error('fail ledger');}}}))};
  const service=new PlanningService(failing,h.access,h.authority,h.clock,h.tools);await assert.rejects(service.saveActivity(h.identity,h.f.fichaAlpha,{...command,id:'rolled-back-activity',key:'activity:rollback'}));assert.equal(await h.work.runAtomic(c=>c.activities.findById('rolled-back-activity')),null);
});
test('import preview detects duplicates, invalid records and justified non-applicability without writing',async()=>{
  const h=harness();await h.save();const before=await h.service.catalog(h.identity,h.f.fichaAlpha,2027);
  const result=await h.service.previewImport(h.identity,h.f.fichaAlpha,2027,[{code:'META-01',title:'Duplicada',applies:true,exceptionReason:''},{code:'EX-1',title:'No aplica',applies:false,exceptionReason:''},{code:'EX-2',title:'Excepción',applies:false,exceptionReason:'Programa no aplica'}]);
  assert.ok(result[0].issues.includes('CODIGO_DUPLICADO'));assert.ok(result[1].issues.includes('EXCEPCION_SIN_JUSTIFICACION'));assert.deepEqual(result[2].issues,[]);assert.deepEqual(await h.service.catalog(h.identity,h.f.fichaAlpha,2027),before);
  const malformed=await h.service.previewImport(h.identity,h.f.fichaAlpha,2027,[null,{}, {code:'BAD',title:'Fallo',applies:false,exceptionReason:5}]);
  assert.deepEqual(malformed[0].issues,['REGISTRO_INVALIDO']);assert.ok(malformed[1].issues.includes('REGISTRO_INVALIDO'));assert.ok(malformed[2].issues.includes('EXCEPCION_SIN_JUSTIFICACION'));
});
test('HTTP laboratory integrates config, draft, operational Dashboard and review without a verified-file claim',async()=>{
  const server=await createDemoServer();server.listen(0,'127.0.0.1');await once(server,'listening');const base='http://127.0.0.1:'+server.address().port+'/demo-api';
  const call=async(path,body,key='http:planning')=>{const r=await fetch(base+path,{method:body?'POST':'GET',headers:{'X-PAI-Demo':'memory',...(body?{'Content-Type':'application/json','Idempotency-Key':key}:{})},...(body?{body:JSON.stringify(body)}:{})});return {status:r.status,body:await r.json()};};
  try{
    const h=harness(),input={...h.input};const saved=await call('/planning/planeacion/catalog/'+h.f.fichaAlpha,{input,expectedVersion:null,justification:'Ensayo HTTP'});assert.equal(saved.status,200);
    assert.equal((await call('/planning/sistemas/catalog/'+h.f.fichaAlpha,{input,expectedVersion:null,justification:'No autorizado'},'http:denied')).status,404);
    const created=await call('/api/poc/actividades/'+input.activities[0].activityId+'/reportes',{period:'2027-Q1',quantity:'1.000',narrative:'Logro HTTP'},'http:report');assert.equal(created.status,201);
    const summary=await call('/planning/gestor/summary/'+h.f.fichaAlpha+'?period=2027-Q1');assert.equal(summary.body.data.reported,1);assert.equal(summary.body.data.verifiedEvidence,null);
    const fixture=await call('/planning/planeacion/seed-review/'+created.body.data.id,{},'http:review');assert.equal(fixture.status,200);assert.equal(fixture.body.data.review.origin,'synthetic-review');
    const send=await call('/api/poc/reportes/'+created.body.data.id+'/enviar',{period:'2027-Q1',expectedVersion:created.body.data.version},'http:send');assert.equal(send.status,409);
  }finally{await new Promise(resolve=>{server.close(resolve);server.closeAllConnections();});}
});
