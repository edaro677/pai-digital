import test from 'node:test';import assert from 'node:assert/strict';
import {activityCompliance,excelAnnual,semaphore,rational,exact,sumExact} from '../.local-build/domain/compliance.js';
import {validatePortfolio} from '../.local-build/domain/portfolio.js';
import {PortfolioService} from '../.local-build/application/planning/portfolio.js';
import {PlanningService} from '../.local-build/application/planning/service.js';
import {ReportService} from '../.local-build/application/reports/service.js';
import {MemoryUnitOfWork} from '../.local-build/infrastructure/memory/unitOfWork.js';
import {FichaAuthorizationService} from '../.local-build/application/authorization/service.js';
import {reportTools} from '../.local-build/infrastructure/reportTools.js';
import {fixtures} from './fixtures/memory.mjs';
import {createDemoServer} from '../scripts/demo-http.mjs';
import {once} from 'node:events';
import {readFile} from 'node:fs/promises';
test('confirmed weighted formula uses exact decimal/rational arithmetic above Number.MAX_SAFE_INTEGER',()=>{
 const r=activityCompliance('9007199254740993.000100','9007199254740993.000100','33.333333333333333333');assert.equal(r.general.display,'≈ 33.333333333333');assert.equal(r.general.approximate,true);assert.equal(r.general.numerator,'33333333333333333333');assert.equal(r.general.denominator,'1000000000000000000');
 assert.equal(activityCompliance('4','1','80').general.display,'20');assert.equal(activityCompliance('4','1','80').excel.display,'25');assert.equal(exact(rational('-0.25')).display,'-0.25');assert.equal(sumExact([{numerator:'1',denominator:'3'},{numerator:'2',denominator:'3'}]).display,'1');
});
test('unprogrammed, zero and missing report are distinct; overachievement is not silently capped by general formula',()=>{
 assert.equal(activityCompliance(null,'5','100').status,'unprogrammed');assert.equal(activityCompliance(null,'5','100').general,null);
 assert.equal(activityCompliance('0','1','100').general,null);assert.equal(activityCompliance('0','1','100').excel.display,'0');assert.equal(activityCompliance('1',null,'100').general,null);assert.equal(activityCompliance('1',null,'100').excel.display,'0');
 const r=activityCompliance('2','3','100');assert.equal(r.general.display,'150');assert.equal(r.excel.display,'100');assert.equal(semaphore(r.general).signal,'pendiente');assert.equal(activityCompliance('1','-1','100').general,null);
});
test('Excel GTI05 Y9 and Consolidado AA2 annual preserves programmed-quarter average, not a generic mean across sources',()=>{
 assert.equal(excelAnnual([null,'1',null,'1'],[null,'1',null,null],'80').value.display,'40');
 assert.equal(excelAnnual(['1',null,null,null],['1',null,null,null],'100').value.display,'100');
 assert.equal(excelAnnual(['1','1','1','1'],['1',null,null,null],'100').value.display,'25');assert.equal(excelAnnual([null,null,null,null],[null,null,null,null],'100').value.display,'0');
});
test('provisional semaphore assigns 20/70/80 to upper interval, keeps100 dark green and values above100 undefined',()=>{
 for(const [n,color] of [['0','rojo'],['19.999999999999','rojo'],['20','amarillo'],['69.999999999999','amarillo'],['70','verde-claro'],['79.999999999999','verde-claro'],['80','verde-oscuro'],['100','verde-oscuro'],['100.000001','pendiente'],['-0.1','pendiente']]){const s=semaphore(exact(rational(n)));assert.equal(s.signal,color);assert.equal(s.boundaryConvention,'upper-provisional');}
});
function setup(){const f=fixtures();for(const cap of ['poc:read','poc:edit-report'])f.seed.assignments.push({...f.seed.assignments[0],id:'shared-beta-'+cap.replaceAll(':','-'),userId:f.alpha,fichaId:f.fichaBeta,capability:cap});
 const work=new MemoryUnitOfWork(f.seed),identity={tenantId:f.seed.users[0].tenantId,objectId:f.seed.users[0].directoryObjectId,clientId:'synthetic-client'},clock={now:()=> '2027-03-15T13:00:00.000Z'};let duty='planeacion',denyBeta=false;
 const access=new FichaAuthorizationService(identity.tenantId,clock,{isApplicable:a=>!denyBeta||a.fichaId!==f.fichaBeta}),authority={resolve:async()=>({userId:f.alpha,duties:[duty]})},planning=new PlanningService(work,access,authority,clock,reportTools),portfolio=new PortfolioService(work,access,authority,clock,reportTools),reports=new ReportService(work,access,clock,reportTools);
 const catalog=(ficha,activity)=>({year:2027,line:'Línea sintética',initiative:'Iniciativa',commitment:'Compromiso',responsibleIds:[f.alpha],goals:[{id:'local-goal',code:'LOCAL',title:'Meta compartida',indicator:'Resultado independiente',unit:'cantidad'}],activities:[{activityId:activity,goalId:'local-goal',weight:'100',quarters:['10',null,null,null],expectedProduct:'Acta'}],closes:[null,null,null,null]});
 const sourceA={fichaId:f.fichaAlpha,goalId:'local-goal'},sourceB={fichaId:f.fichaBeta,goalId:'local-goal'},input={year:2027,lines:[{id:'line-one',title:'Línea sintética',visualIdentity:'azul'}],initiatives:[{id:'program-one',lineId:'line-one',title:'Programa sintético',kind:'programa'}],goals:[{id:'global-goal',code:'GLOBAL-1',title:'Meta compartida',indicator:'Indicador distinto del avance',lineId:'line-one',initiativeId:'program-one',sources:[sourceA,sourceB],mode:'source-only',measurementSource:sourceA}],semaphoreConvention:'upper-provisional'};
 return {f,work,identity,access,clock,planning,portfolio,reports,catalog,input,role:r=>duty=r,deny:()=>{denyBeta=true;},async prepare(){await planning.saveCatalog(identity,f.fichaAlpha,{input:catalog(f.fichaAlpha,f.seed.activities[0].id),expectedVersion:null,key:'catalog:a',justification:'Ensayo sintético'});await planning.saveCatalog(identity,f.fichaBeta,{input:catalog(f.fichaBeta,f.seed.activities[2].id),expectedVersion:null,key:'catalog:b',justification:'Ensayo sintético'});},save:(value=input,expected=null,key='portfolio:save')=>portfolio.save(identity,f.fichaAlpha,{input:value,expectedVersion:expected,key,justification:'Configuración sintética autorizada por doble'})};
}
test('shared goal ID is unique across fichas; source-only selects one contribution while preserving every report',async()=>{
 const h=setup();await h.prepare();const saved=await h.save();assert.deepEqual(await h.save(),saved);assert.equal(saved.portfolio.semaphorePolicy.version,'planeacion-20261211');assert.equal(saved.portfolio.semaphorePolicy.intervals.length,4);
 await h.reports.create(h.identity,h.f.seed.activities[0].id,{key:'report:a',period:'2027-Q1',quantity:'2',narrative:'Logro A'});await h.reports.create(h.identity,h.f.seed.activities[2].id,{key:'report:b',period:'2027-Q1',quantity:'8',narrative:'Logro B'});
 const r=await h.portfolio.summary(h.identity,h.f.fichaAlpha,'2027-Q1');assert.equal(r.uniqueGoalCount,1);assert.equal(r.lines[0].goalCount,1);assert.equal(r.goals[0].activityContribution.display,'20');assert.equal(r.goals[0].annualWeightedCompliance.value.display,'20');assert.equal(saved.portfolio.retentionPolicy.status,'pending-institutional-and-TRD-ratification');assert.equal(r.goals[0].sources.length,2);assert.equal(r.goals[0].sources[1].contribution.display,'80');assert.equal(r.institutionalPercentage,null);
 const changed=structuredClone(h.input);changed.goals[0].measurementSource=changed.goals[0].sources[1];await h.save(changed,saved.portfolio.version,'portfolio:source-b');assert.equal((await h.portfolio.summary(h.identity,h.f.fichaAlpha,'2027-Q1')).goals[0].activityContribution.display,'80');assert.equal((await h.work.runAtomic(c=>c.reports.findByActivityAndPeriod(h.f.seed.activities[0].id,'2027-Q1'))).quantity,'2');
 const old=await h.planning.catalog(h.identity,h.f.fichaBeta,2027);const {fichaId,version,history,...input}=old;input.activities[0].weight='99';await h.planning.saveCatalog(h.identity,fichaId,{input,key:'weight:incomplete',expectedVersion:version,justification:'Configuración incompleta de prueba'});const incomplete=await h.portfolio.summary(h.identity,h.f.fichaAlpha,'2027-Q1');assert.equal(incomplete.goals[0].activityContribution,null);assert.ok(incomplete.goals[0].sources[1].configurationIssues.includes('PESOS_META_DISTINTOS_100'));
});
test('shared consolidation never defaults to average; duplicate identity/source and source outside authorized scope are rejected',async()=>{
 const h=setup();await h.prepare();const pending=structuredClone(h.input);pending.goals[0].mode='pending-definition';pending.goals[0].measurementSource=null;await h.save(pending);assert.equal((await h.portfolio.summary(h.identity,h.f.fichaAlpha,'2027-Q1')).goals[0].activityContribution,null);
 const bad=structuredClone(h.input);bad.goals.push({...bad.goals[0],id:'other-id'});assert.throws(()=>validatePortfolio(bad));
 h.deny();await assert.rejects(h.portfolio.summary(h.identity,h.f.fichaAlpha,'2027-Q1'),e=>e.code==='ACCESS_DENIED');h.role('gestor');await assert.rejects(h.save());
});
test('line catalog supports more than four entries and freezes goal identities after year starts; configuration failure is atomic',async()=>{
 const h=setup();await h.prepare();const more=structuredClone(h.input);for(let i=2;i<=6;i++)more.lines.push({id:'line-'+i,title:'Línea sintética '+i,visualIdentity:null});validatePortfolio(more);const saved=await h.save(more);assert.equal(saved.portfolio.lines.length,6);
 const wrong=structuredClone(more);wrong.goals[0].title='No cambiar una meta iniciada';await assert.rejects(h.save(wrong,saved.portfolio.version,'freeze'));assert.equal((await h.portfolio.get(h.identity,h.f.fichaAlpha,2027)).version,saved.portfolio.version);
});
test('difficulties remain separate, idempotent and atomic with report, audit and historical details',async()=>{
 const h=setup();await h.prepare();const command={key:'detail:create',period:'2027-Q1',quantity:'1.000',narrative:'Logro á 😀',difficulties:'Dificultad independiente 漢字'},created=await h.reports.create(h.identity,h.f.seed.activities[0].id,command);
 assert.deepEqual(await h.reports.create(h.identity,h.f.seed.activities[0].id,command),created);let r=await h.reports.get(h.identity,created.id);assert.equal(r.narrative,command.narrative);assert.equal(r.difficulties,command.difficulties);
 const updated=await h.reports.update(h.identity,created.id,{key:'detail:update',expectedVersion:created.version,difficulties:'Dificultad corregida'});assert.equal((await h.reports.get(h.identity,created.id)).difficulties,'Dificultad corregida');assert.deepEqual(await h.reports.create(h.identity,h.f.seed.activities[0].id,command),created);
 const detail=await h.work.runAtomic(c=>c.formulation.getReportDetail(created.id));assert.equal(detail.history.length,2);assert.equal(detail.reportVersion,updated.version);assert.equal((await h.work.runAtomic(c=>c.audit.listByReport(created.id))).length,2);
 const faulty={runAtomic:cb=>h.work.runAtomic(c=>cb({...c,formulation:{...c.formulation,saveReportDetail:async()=>{throw Error('private failure');}}}))};const reports=new ReportService(faulty,h.access,h.clock,reportTools);
 await assert.rejects(reports.update(h.identity,created.id,{key:'detail:fail',expectedVersion:updated.version,narrative:'No persistir',difficulties:'No persistir'}));r=await h.reports.get(h.identity,created.id);assert.equal(r.version,updated.version);assert.equal(r.narrative,command.narrative);assert.equal(r.difficulties,'Dificultad corregida');
});
test('new HTTP portfolio remains a memory laboratory; real Bearer and missing lab guard are rejected and production stays uncomposed',async()=>{
 for(const path of ['src/composition/planning.ts','src/composition/queries.ts','src/functions/fichas.ts'])assert.doesNotMatch(await readFile(new URL('../'+path,import.meta.url),'utf8'),/PortfolioService|portfolio-lab/);
 const server=await createDemoServer();server.listen(0,'127.0.0.1');await once(server,'listening');const root='http://127.0.0.1:'+server.address().port+'/demo-api',path='/portfolio-lab/configuration/synthetic-ficha-alpha?year=2027';
 try{assert.equal((await fetch(root+path)).status,403);assert.equal((await fetch(root+path,{headers:{'X-PAI-Demo':'memory',Authorization:'Bearer invalid-forbidden'}})).status,403);
  const result=await fetch(root+path,{headers:{'X-PAI-Demo':'memory'}});assert.equal(result.status,200);assert.equal((await result.json()).data,null);
  const created=await fetch(root+'/api/poc/actividades/synthetic-activity-alpha-1/reportes',{method:'POST',headers:{'X-PAI-Demo':'memory','Content-Type':'application/json','Idempotency-Key':'http:difficulties'},body:JSON.stringify({period:'2027-Q1',quantity:'1.000',narrative:'Logro HTTP',difficulties:'Dificultad HTTP independiente'})});assert.equal(created.status,201);const id=(await created.json()).data.id;
  const stored=await(await fetch(root+'/api/poc/reportes/'+id,{headers:{'X-PAI-Demo':'memory'}})).json();assert.equal(stored.data.difficulties,'Dificultad HTTP independiente');assert.equal(stored.data.narrative,'Logro HTTP');
 }finally{server.closeAllConnections();await new Promise(resolve=>server.close(resolve));}
});
