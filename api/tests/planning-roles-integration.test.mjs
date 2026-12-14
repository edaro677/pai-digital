import test from 'node:test';import assert from 'node:assert/strict';
import {HttpRequest} from '@azure/functions';
import {ScopedPlanningAuthority} from '../.local-build/infrastructure/planningAuthority.js';
import {institutionalRoles,roleCapabilities} from '../.local-build/domain/capabilities.js';
import {createPlanningHandler} from '../.local-build/http/planning.js';
import {AuthenticationError} from '../.local-build/infrastructure/identity/errors.js';
import {fixtures} from './fixtures/memory.mjs';
import {MemoryUnitOfWork} from '../.local-build/infrastructure/memory/unitOfWork.js';
import {FichaAuthorizationService} from '../.local-build/application/authorization/service.js';
import {RoleAwareFichaAuthorization} from '../.local-build/application/authorization/roleAware.js';
import {PlanningService} from '../.local-build/application/planning/service.js';
import {ReportProgressService} from '../.local-build/application/reports/progress.js';
import {ReportService} from '../.local-build/application/reports/service.js';
import {reportTools} from '../.local-build/infrastructure/reportTools.js';

function setup(){const f=fixtures(),clock={now:()=> '2027-03-15T13:00:00.000Z'},identity={tenantId:f.seed.users[0].tenantId,objectId:f.seed.users[0].directoryObjectId,expiresAt:'2027-03-15T14:00:00.000Z'},work=new MemoryUnitOfWork(f.seed),access=new FichaAuthorizationService(identity.tenantId,clock,{isApplicable:()=>true});
 let binding={tenantId:identity.tenantId,objectId:identity.objectId,userId:f.alpha,role:'planeacion',fichaIds:[f.fichaAlpha],enabled:true,validFrom:'2027-03-01T00:00:00.000Z',validUntil:'2027-04-01T00:00:00.000Z'};
 const directory={find:async()=>[binding]},authority=new ScopedPlanningAuthority(identity.tenantId,directory,clock),service=new PlanningService(work,access,authority,clock,reportTools);
 return {f,clock,identity,work,access,authority,service,binding,change:patch=>{binding={...binding,...patch};}};}
test('eight explicit roles separate query, review and technical capabilities, with no automatic admin validation',()=>{
 assert.equal(institutionalRoles.length,8);assert.deepEqual(roleCapabilities('sistemas'),['diagnostico-tecnico']);for(const role of ['rectoria','vicerrectoria','consulta-abierta','consulta-restringida'])assert.equal(roleCapabilities(role).includes('validar'),false);
 assert.equal(roleCapabilities('lider-linea').includes('devolver'),true);assert.equal(roleCapabilities('planeacion').includes('validar'),true);assert.deepEqual(roleCapabilities('unknown'),[]);
});
test('private role mapping is exact tenant/object/user/ficha and expires; no cache, wildcard, HTTP role or Entra role inference',async()=>{
 const h=setup();assert.deepEqual((await h.authority.resolve(h.identity,h.f.fichaAlpha)).duties,['planeacion']);assert.equal(await h.authority.resolve(h.identity,h.f.fichaBeta),null);assert.equal(await h.authority.resolve(h.identity),null);
 for(const patch of [{enabled:false},{enabled:'true'},{fichaIds:['*']},{validUntil:h.clock.now()},{validFrom:'2028-01-01T00:00:00.000Z'},{objectId:h.f.seed.users[1].directoryObjectId},{role:'unknown'}]){const x=setup();x.change(patch);assert.equal(await x.authority.resolve(x.identity,x.f.fichaAlpha),null);}
 h.change({role:'sistemas'});assert.equal(await h.authority.resolve(h.identity,h.f.fichaAlpha),null);h.change({role:'rectoria'});assert.deepEqual((await h.authority.resolve(h.identity,h.f.fichaAlpha)).duties,['consulta']);
 assert.equal(await h.authority.resolve({...h.identity,expiresAt:h.clock.now(),roles:['planeacion']},h.f.fichaAlpha),null);
 const gate=new RoleAwareFichaAuthorization(h.identity.tenantId,h.clock,{isApplicable:()=>true},h.authority);
 assert.equal((await h.work.runAtomic(c=>gate.decide(c,h.identity,h.f.fichaAlpha,'poc:read'))).allowed,true);
 assert.equal((await h.work.runAtomic(c=>gate.decide(c,h.identity,h.f.fichaAlpha,'poc:edit-report'))).allowed,false);
 h.change({role:'gestor'});assert.equal((await h.work.runAtomic(c=>gate.decide(c,h.identity,h.f.fichaAlpha,'poc:edit-report'))).allowed,true);
 h.change({role:'sistemas'});assert.equal((await h.work.runAtomic(c=>gate.decide(c,{...h.identity,roles:['planeacion']},h.f.fichaAlpha,'poc:read'))).allowed,false);
});
test('assignment proposal is scoped, idempotent and audited without changing assignment or role grants',async()=>{
 const h=setup(),before=await h.work.runAtomic(c=>c.assignments.listByUser(h.f.alpha)),cmd={key:'proposal:1',userId:h.f.alpha,role:'gestor',validFrom:h.clock.now(),validUntil:'2027-04-01T00:00:00.000Z',justification:'Propuesta controlada'};
 const r=await h.service.proposeAssignment(h.identity,h.f.fichaAlpha,cmd);assert.equal(r.assignmentProposal.grantsApplied,false);assert.equal(r.assignmentProposal.status,'pending-approval');assert.equal(r.event.action,'asignacion-propuesta');assert.deepEqual(await h.service.proposeAssignment(h.identity,h.f.fichaAlpha,cmd),r);assert.equal((await h.service.assignmentProposals(h.identity,h.f.fichaAlpha)).length,1);
 assert.deepEqual(await h.work.runAtomic(c=>c.assignments.listByUser(h.f.alpha)),before);await assert.rejects(h.service.proposeAssignment(h.identity,h.f.fichaBeta,cmd));await assert.rejects(h.service.proposeAssignment(h.identity,h.f.fichaAlpha,{...cmd,role:'planeacion'}));h.change({role:'gestor'});await assert.rejects(h.service.assignmentProposals(h.identity,h.f.fichaAlpha));
});
test('common planning HTTP authenticates first, rejects arbitrary fields and remains read-only by default',async()=>{
 const h=setup(),validator={validateAuthorization:async v=>{if(v!=='Bearer approved')throw new AuthenticationError();return h.identity;}},handler=createPlanningHandler(validator,h.service);
 const request=(method,headers={},kind='roles',body)=>new HttpRequest({method,url:'http://localhost/planning',params:{kind,id:h.f.fichaAlpha},headers,...(body?{body:{string:JSON.stringify(body)}}:{})});
 assert.equal((await handler(request('GET'))).status,401);assert.equal((await handler(request('GET',{authorization:'Bearer approved'}))).status,200);
 assert.equal((await handler(request('POST',{authorization:'Bearer approved'},'catalog',{}))).status,403);
 const lab=createPlanningHandler(validator,h.service,{allowWrites:true});assert.equal((await lab(request('POST',{authorization:'Bearer approved','content-type':'application/json','idempotency-key':'inject'},'assignments',{userId:h.f.alpha,role:'planeacion',validFrom:h.clock.now(),validUntil:'2027-04-01T00:00:00.000Z',justification:'Motivo',grantsApplied:true}))).status,400);
 assert.equal((await lab(request('POST',{authorization:'Bearer approved'},'seed-review',{}))).status,404);
});
test('verified submission initializes institutional review atomically; a review-write failure rolls back submission, audit and reservation',async()=>{
 const h=setup(),activityId=h.f.seed.activities[0].id,input={year:2027,line:'Línea',initiative:'Iniciativa',commitment:'Compromiso',responsibleIds:[h.f.alpha],goals:[{id:'goal-verified',code:'META-01',title:'Meta',indicator:'Indicador',unit:'cantidad'}],activities:[{activityId,goalId:'goal-verified',weight:'100',quarters:['1',null,null,null],expectedProduct:'Acta'}],closes:[null,null,null,null]};
 await h.service.saveCatalog(h.identity,h.f.fichaAlpha,{input,key:'configure:review',expectedVersion:null,justification:'Ensayo con dobles'});
 const reports=new ReportService(h.work,h.access,h.clock,reportTools),created=await reports.create(h.identity,activityId,{key:'create:verified',period:'2027-Q1',quantity:'1.00',narrative:'Ensayo con dobles'});
 const dependencies={policy:{describe:async report=>({complete:true,policyVersion:'test-policy',reportId:report.id,activityId:report.activityId,period:report.period,sourceState:'Abierto',submissionAllowed:true,verificationMaxAgeMs:30000,targets:[{target:{kind:'activity',activityId},required:false}]})}};
 let fail=true;const work={runAtomic:fn=>h.work.runAtomic(c=>fn({...c,formulation:{...c.formulation,saveReview:async(...a)=>{if(fail)throw Error('private failure');return c.formulation.saveReview(...a);}}}))};
 const progress=new ReportProgressService(work,h.access,h.clock,reportTools,dependencies),cmd={key:'submit:verified',period:created.period,expectedVersion:created.version};
 await assert.rejects(progress.submit(h.identity,created.id,cmd));assert.equal(await h.work.runAtomic(c=>c.progress.findSubmission(created.id)),null);assert.equal((await reports.get(h.identity,created.id)).version,created.version);assert.equal((await h.work.runAtomic(c=>c.audit.listByReport(created.id))).length,1);
 fail=false;const result=await progress.submit(h.identity,created.id,cmd),review=await h.service.review(h.identity,created.id);assert.equal(review.origin,'verified-submission');assert.equal(review.state,'Enviado');assert.deepEqual(await progress.submit(h.identity,created.id,cmd),result);assert.equal((await h.work.runAtomic(c=>c.audit.listByReport(created.id))).length,2);
 const next=await h.service.act(h.identity,created.id,{key:'begin:verified',action:'iniciar-revision',target:activityId,note:'Revisión con dobles',expectedVersion:review.version});assert.equal(next.review.state,'En revisión');
});
