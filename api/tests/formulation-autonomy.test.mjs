import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {SharePointEvidenceVerifier} from '../.local-build/infrastructure/documents/sharePointVerifier.js';
import {AuthenticationError} from '../.local-build/infrastructure/identity/errors.js';
import {HttpRequest} from '@azure/functions';
import {AutonomyPolicy,AutonomyFichaAuthorization,FormulationAutonomyService} from '../.local-build/application/planning/autonomy.js';
import {PlanningService} from '../.local-build/application/planning/service.js';
import {PortfolioService} from '../.local-build/application/planning/portfolio.js';
import {ReportService} from '../.local-build/application/reports/service.js';
import {ReportProgressService} from '../.local-build/application/reports/progress.js';
import {reportTools} from '../.local-build/infrastructure/reportTools.js';
import {createFormulationAutonomy} from '../.local-build/composition/formulationAutonomy.js';
import {autonomyFixture} from './fixtures/autonomy.mjs';
function setup(){const h=autonomyFixture(),policy=new AutonomyPolicy(h.config,h.clock),access=new AutonomyFichaAuthorization(policy),service=new FormulationAutonomyService(h.work,policy,access,reportTools),planning=new PlanningService(h.work,access,policy,h.clock,reportTools);return {...h,policy,access,service,planning};}
const create=(h,id='autotest-ficha-one',extra={})=>h.service.createFicha(h.admin,{id,dependencyId:h.f.seed.dependencies[0].id,cycleLabel:'Ficha diligenciada por usuario',year:2027,justification:'Alta aprobada de prueba aislada',key:'new:'+id,...extra});
async function fill(h,id='autotest-ficha-one'){
 const sheet=await create(h,id),activities=[];
 for(let i=1;i<=4;i++){const result=await h.planning.saveActivity(h.admin,id,{id:'autotest-'+id+'-act-'+i,description:'Actividad '+i,expectedVersion:null,key:'activity:'+id+':'+i,justification:'Alta manual'});activities.push(result.activity);}
 const catalog={initiativeKind:'plan',year:2027,line:'Línea de referencia',initiative:'Iniciativa diligenciada',commitment:'Compromiso diligenciado',responsibleIds:[h.f.alpha],goals:[{id:'meta-'+id,code:'C002-M01',title:'Meta de referencia',indicator:'Indicador definido por el usuario',unit:'cantidad'}],activities:activities.map((a,i)=>({activityId:a.id,goalId:'meta-'+id,weight:i===0?'40':'20',quarters:i<2?['1','1','1','1']:i===2?[null,null,'1','1']:[null,null,null,'1'],expectedProduct:'Producto diligenciado',source:'Fuente diligenciada',budget:'0'})),closes:[null,null,null,null]};
 const result=await h.service.saveCatalog(h.admin,id,{input:catalog,expectedVersion:null,key:'catalog:'+id,justification:'Formulación inicial'});return {sheet,activities,catalog,version:result.catalog.version,id};
}
async function assign(h,sheet){const proposal=await h.planning.proposeAssignment(h.admin,sheet.id,{key:'proposal:'+sheet.id,userId:h.f.beta,role:'gestor',validFrom:h.config.validFrom,validUntil:h.config.validUntil,justification:'Propuesta explícita'});const command={proposalId:proposal.assignmentProposal.id,expectedCatalogVersion:sheet.version,justification:'Aprobación explícita',key:'approve:'+sheet.id};const result=await h.service.approveManager(h.admin,sheet.id,command);return {proposal,command,result};}
test('admin creates a ficha atomically; identical key replays; changed content or existing ID cannot create another',async()=>{
 const h=setup(),before=h.snapshot();const r=await create(h);assert.equal(r.ficha.cycleLabel,'Ficha diligenciada por usuario');assert.deepEqual(await create(h),r);assert.equal(h.snapshot().fichas.size,before.fichas.size+1);assert.equal(h.snapshot().assignments.size,before.assignments.size+1);
 await assert.rejects(create(h,undefined,{cycleLabel:'Contenido distinto'}));await assert.rejects(create(h,undefined,{key:'another'}));
 const state=h.snapshot();assert.equal(state.planningCommands.size,1);assert.equal(state.scopes.size,1);
});
test('gestor, wrong dependency, identity mismatch, expiration and presentation namespace cannot create or access fichas',async()=>{
 const h=setup();await assert.rejects(h.service.createFicha(h.manager,{id:'autotest-no',dependencyId:h.f.seed.dependencies[0].id,cycleLabel:'No',year:2027,justification:'No',key:'no'}));
 await assert.rejects(create(h,undefined,{dependencyId:h.f.seed.dependencies[1].id}));await assert.rejects(create(h,'pilot-2027-t1-ficha'));
 await create(h);await h.work.runAtomic(async c=>assert.equal((await h.access.decide(c,h.admin,h.f.fichaAlpha,'poc:read')).allowed,false));
 h.time(h.config.validUntil);await assert.rejects(create(h,'autotest-expired'));
});
test('transaction failure after ficha insert rolls back ficha, scope, assignment and command',async()=>{
 const h=setup(),before=h.snapshot();h.failNext();await assert.rejects(create(h));assert.deepEqual(h.snapshot(),before);
});
test('four activities and catalog create ficha-local portfolio without modifying original global portfolio or facts',async()=>{
 const h=setup(),before=h.snapshot();const sheet=await fill(h),after=h.snapshot();assert.equal(after.localPortfolios.size,1);assert.deepEqual(after.portfolios,before.portfolios);assert.deepEqual(after.reports,before.reports);assert.deepEqual(after.audit,before.audit);assert.equal(sheet.catalog.activities.length,4);
 const command={input:sheet.catalog,expectedVersion:null,key:'catalog:'+sheet.id,justification:'Formulación inicial'};assert.deepEqual((await h.service.saveCatalog(h.admin,sheet.id,command)).catalog.version,sheet.version);assert.deepEqual(h.snapshot(),after);
});
test('catalog and local portfolio remain atomic if portfolio persistence fails after the catalog save',async()=>{
 const h=setup(),sheet=await fill(h),before=h.snapshot();h.failNext();
 await assert.rejects(h.service.saveCatalog(h.admin,sheet.id,{input:{...sheet.catalog,commitment:'Cambio que debe revertirse'},expectedVersion:sheet.version,key:'catalog-failure',justification:'Ensayo de fallo aislado'}));assert.deepEqual(h.snapshot(),before);
});
test('proposal grants nothing; explicit approval grants only read/edit; replay does not duplicate and another key cannot approve twice',async()=>{
 const h=setup(),sheet=await fill(h);await h.work.runAtomic(async c=>assert.equal((await h.access.decide(c,h.manager,sheet.id,'poc:read')).allowed,false));
 const {command,result}=await assign(h,sheet),before=h.snapshot();assert.equal(result.assignmentApproval.assignmentIds.length,2);assert.deepEqual(await h.service.approveManager(h.admin,sheet.id,command),result);assert.deepEqual(h.snapshot(),before);
 await assert.rejects(h.service.approveManager(h.admin,sheet.id,{...command,key:'different'}));
 await h.work.runAtomic(async c=>{assert.equal((await h.access.decide(c,h.manager,sheet.id,'poc:edit-report')).allowed,true);assert.equal((await h.access.decide(c,h.admin,sheet.id,'poc:edit-report')).allowed,false);});
});
test('stale catalog, unapproved candidate, expanded window and gestor activation fail without new assignments',async()=>{
 for(const mode of ['version','user','window','actor']){const h=setup(),sheet=await fill(h),proposal=await h.planning.proposeAssignment(h.admin,sheet.id,{key:'proposal',userId:mode==='user'?h.f.reader:h.f.beta,role:'gestor',validFrom:h.config.validFrom,validUntil:mode==='window'?'2026-12-20T18:00:00.000Z':h.config.validUntil,justification:'Propuesta'}),before=h.snapshot();await assert.rejects(h.service.approveManager(mode==='actor'?h.manager:h.admin,sheet.id,{proposalId:proposal.assignmentProposal.id,expectedCatalogVersion:mode==='version'?'stale':sheet.version,key:'approve',justification:'Aprobación'}));assert.deepEqual(h.snapshot(),before);}
});
test('two different concurrent approvals cannot activate the same proposal twice',async()=>{
 const h=setup(),sheet=await fill(h),proposal=await h.planning.proposeAssignment(h.admin,sheet.id,{key:'proposal',userId:h.f.beta,role:'gestor',validFrom:h.config.validFrom,validUntil:h.config.validUntil,justification:'Propuesta'}),before=h.snapshot();
 const command={proposalId:proposal.assignmentProposal.id,expectedCatalogVersion:sheet.version,justification:'Aprobar'};
 const results=await Promise.allSettled(['one','two'].map(key=>h.service.approveManager(h.admin,sheet.id,{...command,key})));assert.equal(results.filter(r=>r.status==='fulfilled').length,1);assert.equal(h.snapshot().assignments.size,before.assignments.size+2);
});
test('read access is checked again after scope and account revocation or expiration',async()=>{
 const h=setup(),sheet=await fill(h);await assign(h,sheet);
 await h.work.runAtomic(async c=>{const u=await c.users.findById(h.f.beta);await c.users.setEnabled(h.f.beta,u.version,false);});
 await h.work.runAtomic(async c=>assert.equal((await h.access.decide(c,h.manager,sheet.id,'poc:read')).allowed,false));
 h.time(h.config.validUntil);await assert.rejects(h.service.bootstrap(h.admin));
});
test('approved manager can create and update drafts; history persists in double and isolated C002-M01 annual equals 55',async()=>{
 const h=setup(),sheet=await fill(h);await assign(h,sheet);
 const window={permits:()=>true}; // Explicit test double for separately approved report windows.
 const reports=new ReportService(h.work,h.access,h.clock,reportTools,window);
 for(let i=0;i<4;i++)for(let q=0;q<4;q++)if(sheet.catalog.activities[i].quarters[q]!==null){const quantity=q===3?'0':'1';await reports.create(h.manager,sheet.activities[i].id,{key:`report:${i}:${q}`,period:'2027-Q'+(q+1),quantity,narrative:'Logro diligenciado'});}
 const first=await h.work.runAtomic(c=>c.reports.findByActivityAndPeriod(sheet.activities[0].id,'2027-Q1'));
 await reports.update(h.manager,first.id,{key:'update',expectedVersion:first.version,quantity:'1',narrative:'Logro actualizado'});
 const events=await h.work.runAtomic(c=>c.audit.listByReport(first.id));assert.equal(events.length,2);
 await assert.rejects(reports.create(h.admin,sheet.activities[0].id,{key:'admin-report',period:'2027-Q1',quantity:'1',narrative:'No'}));
 const summary=await new PortfolioService(h.work,h.access,h.policy,h.clock,reportTools,true).summary(h.admin,sheet.id,'2027-Q4');assert.equal(summary.goals[0].annualWeightedCompliance.value.display,'55');assert.equal(summary.goals[0].activityContribution.display,'0');
 const progress=new ReportProgressService(h.work,h.access,h.clock,reportTools,{});await assert.rejects(progress.submit(h.manager,first.id,{key:'submit',expectedVersion:first.version}));
});
test('HTTP authenticates, rejects extra fields and forbidden transitions; creation/catalog/activation work through handlers',async()=>{
 const h=setup(),host=createFormulationAutonomy(h.config,{work:h.work,clock:h.clock,identity:{validateAuthorization:async raw=>{if(raw!=='Bearer admin'&&raw!=='Bearer manager')throw new AuthenticationError('INVALID_TOKEN');return raw==='Bearer admin'?h.admin:h.manager;}}});
 const call=async(path,method='GET',body,token='admin',key='request')=>host.handle(new HttpRequest({method,url:'http://localhost:7072'+path,headers:{Authorization:'Bearer '+token,'Content-Type':'application/json','Idempotency-Key':key},...(body?{body:{string:JSON.stringify(body)}}:{})}));
 assert.equal((await call('/api/poc/autonomy/bootstrap')).status,200);assert.equal((await call('/api/poc/session')).jsonBody.data.autonomy,true);
 for(const path of ['/api/poc/reportes/test/enviar','/api/poc/planning/action/test','/api/poc/planning/seed-review/test'])assert.equal((await call(path,'POST',{})).status,404);
 const command={id:'autotest-http',dependencyId:h.f.seed.dependencies[0].id,cycleLabel:'Alta HTTP',year:2027,justification:'Prueba'};
 assert.equal((await call('/api/poc/autonomy/fichas','POST',{...command,role:'planeacion'})).status,400);
 assert.equal((await call('/api/poc/autonomy/fichas','POST',command,'manager')).status,404);
 const created=await call('/api/poc/autonomy/fichas','POST',command);assert.equal(created.status,201);assert.equal((await call('/api/poc/autonomy/fichas','POST',command)).jsonBody.data.ficha.id,'autotest-http');
 assert.equal((await call('/api/poc/fichas')).jsonBody.data.length,1);assert.equal((await call('/api/poc/fichas? id=bad')).status,400);
 assert.equal((await call('/api/poc/planning/catalog/autotest-http?year=2028')).status,404);
 const activities=[];
 for(let i=1;i<=4;i++){const response=await call('/api/poc/planning/activity/autotest-http','POST',{id:'autotest-http-act-'+i,description:'Actividad '+i,expectedVersion:null,justification:'Alta HTTP'},'admin','act:'+i);assert.equal(response.status,200);activities.push(response.jsonBody.data.activity);}
 const input={initiativeKind:'plan',year:2027,line:'Linea',initiative:'Iniciativa',commitment:'Compromiso',responsibleIds:[h.f.alpha],goals:[{id:'goal-http',code:'C002-M01',title:'Meta',indicator:'Indicador',unit:'cantidad'}],activities:activities.map((a,i)=>({activityId:a.id,goalId:'goal-http',weight:i===0?'40':'20',quarters:i<2?['1','1','1','1']:i===2?[null,null,'1','1']:[null,null,null,'1'],expectedProduct:'Producto',budget:'0',source:'Fuente'})),closes:[null,null,null,null]};
 const catalog=await call('/api/poc/planning/catalog/autotest-http','POST',{input,expectedVersion:null,justification:'Alta catalogo'},'admin','catalog');assert.equal(catalog.status,200);
 const proposal=await call('/api/poc/planning/assignments/autotest-http','POST',{userId:h.f.beta,role:'gestor',validFrom:h.config.validFrom,validUntil:h.config.validUntil,justification:'Propuesta HTTP'},'admin','proposal');assert.equal(proposal.status,200);
 const activation={proposalId:proposal.jsonBody.data.assignmentProposal.id,expectedCatalogVersion:catalog.jsonBody.data.catalog.version,justification:'Aprobacion HTTP'};
 const approval=await call('/api/poc/autonomy/fichas/autotest-http/assignments','POST',activation,'admin','approval');assert.equal(approval.status,200);
 const session=await call('/api/poc/session','GET',undefined,'manager');assert.equal(session.jsonBody.data.permissions[0].canEditReport,true);
 const draft=await call('/api/poc/actividades/'+activities[0].id+'/reportes','POST',{period:'2027-Q1',quantity:'1',narrative:'Logro HTTP',difficulties:'Sin dificultades'},'manager','draft');assert.equal(draft.status,201);
 assert.equal((await call('/api/poc/reportes/'+draft.jsonBody.data.id,'GET',undefined,'admin')).status,200);
 assert.equal((await call('/api/poc/reportes/'+draft.jsonBody.data.id+'/historial','GET',undefined,'manager')).jsonBody.data.length,1);
 assert.equal((await call('/api/poc/planning/compliance/autotest-http?period=2027-Q1')).status,200);
 assert.equal((await call('/api/poc/autonomy/fichas','POST',command,'invalid')).status,401);

});
test('existing document upload, idempotency and verification services work for newly scoped gestor; no real Graph calls',async()=>{
 const h=setup(),sheet=await fill(h);await assign(h,sheet);let data,reader,puts=0;
 const library={siteId:'test-site',driveId:'test-drive'},hashBytes=bytes=>createHash('sha256').update(bytes).digest('hex');
 const uploads={library,hashBytes,createWriter:(access,registry,onIntent)=>{
  reader={upload:async input=>{assert.equal(await access.authorize({...input,operation:'upload'}),true);await onIntent('pai-11111111-1111-4111-8111-111111111111.txt');puts++;data=input;return {status:'uploaded-unverified',...library,itemId:'test-item',...input,sizeBytes:input.bytes.byteLength};},bindingForUpload:async uploaded=>({...uploaded,versionId:'1.0'}),inspect:async(reference,scope)=>{const binding=await registry.resolve(reference,scope.reportId,scope.actorId);assert.equal(binding.itemId,'test-item');return {exists:true,file:true,...library,itemId:'test-item',immutableVersion:'1.0',sha256:hashBytes(data.bytes),digestSource:'content-bytes',mediaType:data.mediaType,sizeBytes:data.bytes.byteLength,authorizedReportId:data.reportId,authorizedActorId:data.actorId};}};return reader;
 },createVerifier:writer=>new SharePointEvidenceVerifier(library,writer,h.clock)};
 const host=createFormulationAutonomy(h.config,{work:h.work,clock:h.clock,identity:{validateAuthorization:async raw=>raw==='Bearer admin'?h.admin:h.manager},uploads,verifier:()=>new SharePointEvidenceVerifier(library,reader,h.clock)});
 const call=(path,method='GET',body,key='document-key',actor='manager')=>host.handle(new HttpRequest({method,url:'http://localhost:7072'+path,headers:{Authorization:'Bearer '+actor,'Content-Type':'application/json','Idempotency-Key':key},...(body?{body:{string:JSON.stringify(body)}}:{})}));
 const draft=await call('/api/poc/actividades/'+sheet.activities[0].id+'/reportes','POST',{period:'2027-Q1',quantity:'1',narrative:'Logro con evidencia'},'draft-key');assert.equal(draft.status,201);
 const report=draft.jsonBody.data,body={expectedVersion:report.version,period:'2027-Q1',target:{kind:'activity',activityId:sheet.activities[0].id},name:'evidence.txt',mediaType:'text/plain',base64:Buffer.from('Contenido de prueba aislada').toString('base64')},path='/api/poc/reportes/'+report.id+'/documentos';
 const upload=await call(path,'POST',body);assert.equal(upload.status,201);assert.equal((await call(path,'POST',body)).status,201);assert.equal(puts,1);
 const evidence=(await call('/api/poc/reportes/'+report.id+'/evidencias')).jsonBody.data;assert.equal(evidence.length,1);
 const proof=await call(path+'/'+evidence[0].id+'/verificacion');assert.equal(proof.status,200);assert.equal(proof.jsonBody.data.status,'verified');assert.equal(proof.jsonBody.data.storageVersion,'1.0');
 const audit=(await call('/api/poc/reportes/'+report.id+'/historial')).jsonBody.data;assert.equal(audit.length,2);
 const before=h.snapshot();assert.equal((await call('/api/poc/reportes/'+report.id+'/enviar','POST',{})).status,404);assert.deepEqual(h.snapshot(),before);
});
