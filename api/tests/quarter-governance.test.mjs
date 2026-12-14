import test from 'node:test';
import assert from 'node:assert/strict';
import {fixtures} from './fixtures/memory.mjs';
import {MemoryUnitOfWork} from '../.local-build/infrastructure/memory/unitOfWork.js';
import {FichaAuthorizationService} from '../.local-build/application/authorization/service.js';
import {PlanningService} from '../.local-build/application/planning/service.js';
import {QuarterGovernanceService} from '../.local-build/application/planning/quarterGovernance.js';
import {ReportService} from '../.local-build/application/reports/service.js';
import {reportTools} from '../.local-build/infrastructure/reportTools.js';
import {validateCatalog} from '../.local-build/domain/formulation.js';
import {documentaryRetention,reopeningStatus} from '../.local-build/domain/quarterHistory.js';
import {excelGoalAnnual,semaphore} from '../.local-build/domain/compliance.js';
const narrative='Logro \u00e1 \u{1f600}',difficulties='Dificultad sintetica';
function setup(){
 const f=fixtures(),seed=structuredClone(f.seed);let role='planeacion',now='2027-03-15T12:00:00.000Z',n=0;
 for(const [user,cap] of [[f.beta,'poc:read'],[f.beta,'poc:edit-report'],[f.reader,'poc:edit-report']])seed.assignments.push({...seed.assignments[0],id:'fixture-assignment-'+(++n),userId:user,capability:cap});
 const work=new MemoryUnitOfWork(seed),clock={now:()=>now},tools={...reportTools,id:k=>k+'-quarter-'+(++n)};
 const identity={tenantId:seed.users[0].tenantId,objectId:seed.users[0].directoryObjectId,clientId:'synthetic'},access=new FichaAuthorizationService(identity.tenantId,clock,{isApplicable:()=>true}),authority={resolve:async()=>({userId:f.alpha,duties:[role]})};
 const service=new PlanningService(work,access,authority,clock,tools,true),governance=new QuarterGovernanceService(work,access,authority,clock,tools),lab=new QuarterGovernanceService(work,access,authority,clock,tools,true),reports=new ReportService(work,access,clock,tools);
 const input={year:2027,line:'Synthetic line',initiative:'Initiative',commitment:'Commitment',responsibleIds:[f.beta],goals:[{id:'goal-quarter',code:'META-1',title:'Synthetic goal',indicator:'Result',unit:'cantidad'}],activities:[{activityId:seed.activities[0].id,goalId:'goal-quarter',weight:'100',quarters:['1','1','1','1'],expectedProduct:'Acta',budget:'9007199254740993.000100',source:'Synthetic source'}],closes:[null,null,null,null]};
 const save=()=>service.saveCatalog(identity,f.fichaAlpha,{input,key:'catalog:quarter',expectedVersion:null,justification:'Synthetic config'});
 const create=(period='2027-Q1',key='report:quarter')=>reports.create(identity,input.activities[0].activityId,{key,period,quantity:'1',narrative,difficulties});
 async function close(report){let review=(await service.syntheticReview(identity,report.id,'review:'+report.id)).review;
  for(const [action,target] of [['iniciar-revision',report.activityId],['validar-item',report.activityId],['validar-item','goal-quarter'],['socializar','goal-quarter'],['cerrar','goal-quarter']])review=(await service.act(identity,report.id,{key:'act:'+report.id+':'+action+':'+target,expectedVersion:review.version,action,target,note:'Synthetic reason'})).review;
  return review;
 }
 return {f,work,clock,tools,identity,access,authority,service,governance,lab,reports,input,save,create,close,role:r=>role=r,at:t=>now=t};
}
test('template persists exact budget/source, accepts legacy absence, rejects invalid inputs',async()=>{
 const h=setup();validateCatalog(h.input);const r=await h.save();assert.equal(r.catalog.activities[0].budget,'9007199254740993.000100');assert.equal((await h.service.catalog(h.identity,h.f.fichaAlpha,2027)).activities[0].source,'Synthetic source');
 for(const budget of ['-1','1,20','NaN'])assert.throws(()=>validateCatalog({...h.input,activities:[{...h.input.activities[0],budget}]}));
 assert.throws(()=>validateCatalog({...h.input,activities:[{...h.input.activities[0],source:''}]}));const {budget,source,...legacy}=h.input.activities[0];validateCatalog({...h.input,activities:[legacy]});
});
test('socialization and closure preserve immutable snapshots, exact report version, Unicode and difficulties',async()=>{
 const h=setup();await h.save();const report=await h.create(),review=await h.close(report),snapshots=review.quarterHistory.snapshots;
 assert.deepEqual(snapshots.map(s=>s.stage),['Socializado','Cierre del informe']);assert.equal(snapshots[0].report.narrative,narrative);assert.equal(snapshots[0].difficulties,difficulties);assert.equal(snapshots[0].report.version,report.version);assert.match(snapshots[0].fingerprint,/^[a-f0-9]{64}$/);
 for(const quarterHistory of [undefined,null,{...review.quarterHistory,snapshots:[{...snapshots[0],report:{...snapshots[0].report,quantity:'9'}},snapshots[1]]}])await assert.rejects(h.work.runAtomic(c=>c.formulation.saveReview({...review,quarterHistory},review.version)));
 await assert.rejects(h.reports.update(h.identity,report.id,{key:'closed:write',expectedVersion:report.version,narrative:'Blocked'}));assert.deepEqual((await h.service.review(h.identity,report.id)).quarterHistory.snapshots,snapshots);
 const catalog=await h.service.catalog(h.identity,h.f.fichaAlpha,2027);await h.service.saveCatalog(h.identity,h.f.fichaAlpha,{input:{...h.input,activities:[{...h.input.activities[0],quarters:['9','1','1','1']}]},expectedVersion:catalog.version,key:'catalog:later',justification:'Later programming'});
 assert.equal((await h.service.review(h.identity,report.id)).quarterHistory.snapshots[0].catalog.activities[0].quarters[0],'1');
});
test('next-quarter adjustment proposal is idempotent and audited without overwriting either report',async()=>{
 const h=setup();await h.save();const report=await h.create(),review=await h.close(report);h.at('2027-04-15T12:00:00.000Z');const next=await h.create('2027-Q2','next:quarter');
 const cmd={key:'adjust:once',expectedVersion:review.version,reason:'Pending recovery',proposal:{kind:'adjustment',snapshotId:review.quarterHistory.snapshots[1].id,destinationReportId:next.id,quantity:'0.25'}};
 const r=await h.governance.prepare(h.identity,report.id,cmd);assert.deepEqual(await h.governance.prepare(h.identity,report.id,cmd),r);assert.equal(r.review.quarterHistory.adjustments.length,1);assert.equal(r.review.quarterHistory.adjustments[0].status,'pending-functional-confirmation');assert.equal(r.review.history.at(-1).action,'propuesta-adjustment');
 assert.equal((await h.reports.get(h.identity,next.id)).quantity,'1');assert.equal((await h.reports.get(h.identity,report.id)).quantity,'1');assert.deepEqual(r.review.quarterHistory.snapshots,review.quarterHistory.snapshots);
 await assert.rejects(h.governance.prepare(h.identity,report.id,{...cmd,key:'adjust:bad',expectedVersion:r.review.version,proposal:{...cmd.proposal,destinationReportId:report.id}}));
});
test('reopening proposal requires Planning and scope, lasts at most one hour, expires and never grants editing',async()=>{
 const h=setup();await h.save();const report=await h.create(),review=await h.close(report);
 const cmd={key:'reopening:one',expectedVersion:review.version,reason:'Pending functional and request confirmation',proposal:{kind:'reopening',requestReference:'synthetic-request',requester:h.f.beta,from:h.clock.now(),until:'2027-03-15T13:00:00.000Z'}};
 h.role('sistemas');await assert.rejects(h.governance.prepare(h.identity,report.id,cmd));h.role('planeacion');
 for(const patch of [{until:'2027-03-15T13:00:00.001Z'},{until:cmd.proposal.from},{requestReference:''},{requester:'missing-user'}])await assert.rejects(h.governance.prepare(h.identity,report.id,{...cmd,proposal:{...cmd.proposal,...patch}}));
 const r=await h.governance.prepare(h.identity,report.id,cmd),proposal=r.review.quarterHistory.reopenings[0];assert.deepEqual(await h.governance.prepare(h.identity,report.id,cmd),r);
 assert.deepEqual(reopeningStatus(proposal,h.clock.now()),{editingAllowed:false,status:'pending-confirmation'});assert.deepEqual(reopeningStatus(proposal,'2027-03-15T13:00:00.000Z'),{editingAllowed:false,status:'expired'});
 await assert.rejects(h.governance.observeExpiry(h.identity,report.id,proposal.id,r.review.version));h.at(proposal.until);const expired=await h.governance.observeExpiry(h.identity,report.id,proposal.id,r.review.version);assert.equal(expired.review.history.at(-1).action,'ventana-propuesta-vencida');assert.deepEqual(await h.governance.observeExpiry(h.identity,report.id,proposal.id,r.review.version),expired);
 await assert.rejects(h.reports.update(h.identity,report.id,{key:'proposal:not:grant',expectedVersion:report.version,narrative:'Forbidden'}));
});
test('T4 allows no reopening exception for Planning or Systems',async()=>{
 const h=setup();h.at('2027-12-15T12:00:00.000Z');await h.save();const report=await h.create('2027-Q4'),review=await h.close(report);
 const cmd={key:'t4:no',expectedVersion:review.version,reason:'Not approved',proposal:{kind:'reopening',requestReference:'request',requester:h.f.beta,from:h.clock.now(),until:'2027-12-15T13:00:00.000Z'}};
 for(const role of ['planeacion','sistemas']){h.role(role);await assert.rejects(h.governance.prepare(h.identity,report.id,cmd));}
});
test('reassignment is blocked by default; synthetic opt-in revokes only outgoing ficha access and preserves authors',async()=>{
 const h=setup(),saved=await h.save(),report=await h.create(),cmd={key:'reassign:one',year:2027,expectedVersion:saved.catalog.version,outgoing:h.f.beta,incoming:h.f.reader,reason:'Synthetic reassignment'};
 await assert.rejects(h.governance.reassignSynthetic(h.identity,h.f.fichaAlpha,cmd));const r=await h.lab.reassignSynthetic(h.identity,h.f.fichaAlpha,cmd);assert.deepEqual(await h.lab.reassignSynthetic(h.identity,h.f.fichaAlpha,cmd),r);assert.deepEqual(r.catalog.responsibleIds,[h.f.reader]);assert.equal(r.reassignment.revokedAssignmentIds.length,2);
 const original=await h.work.runAtomic(c=>c.reports.findById(report.id));assert.equal(original.createdBy,h.f.alpha);assert.equal(original.narrative,narrative);
 assert.ok((await h.work.runAtomic(c=>c.assignments.listByUserAndFicha(h.f.beta,h.f.fichaAlpha))).every(a=>!a.enabled));assert.ok((await h.work.runAtomic(c=>c.assignments.listByUserAndFicha(h.f.beta,h.f.fichaBeta))).every(a=>a.enabled));
 await assert.rejects(h.work.runAtomic(c=>h.access.requireAllowed(c,{...h.identity,objectId:h.f.seed.users[1].directoryObjectId},h.f.fichaAlpha,'poc:read')));
});
test('ledger failure rolls back reassignment and all revocations',async()=>{
 const h=setup(),saved=await h.save(),failing={runAtomic:fn=>h.work.runAtomic(c=>fn({...c,formulation:{...c.formulation,completeCommand:async()=>{throw Error('synthetic failure');}}}))};
 const service=new QuarterGovernanceService(failing,h.access,h.authority,h.clock,h.tools,true);
 await assert.rejects(service.reassignSynthetic(h.identity,h.f.fichaAlpha,{key:'rollback:reassign',year:2027,expectedVersion:saved.catalog.version,outgoing:h.f.beta,incoming:h.f.reader,reason:'Reason'}));assert.deepEqual((await h.service.catalog(h.identity,h.f.fichaAlpha,2027)).responsibleIds,[h.f.beta]);assert.ok((await h.work.runAtomic(c=>c.assignments.listByUserAndFicha(h.f.beta,h.f.fichaAlpha))).every(a=>a.enabled));
});
test('snapshot capture and review transition both roll back if their command ledger fails',async()=>{
 const h=setup();await h.save();const report=await h.create();let review=(await h.service.syntheticReview(h.identity,report.id,'rollback:review')).review;
 for(const [action,target] of [['iniciar-revision',report.activityId],['validar-item',report.activityId],['validar-item','goal-quarter']])review=(await h.service.act(h.identity,report.id,{key:'prepare:'+action+target,expectedVersion:review.version,action,target,note:'Reason'})).review;
 const failing={runAtomic:fn=>h.work.runAtomic(c=>fn({...c,formulation:{...c.formulation,completeCommand:async()=>{throw Error('synthetic failure');}}}))},service=new PlanningService(failing,h.access,h.authority,h.clock,h.tools,true);
 await assert.rejects(service.act(h.identity,report.id,{key:'rollback:snapshot',expectedVersion:review.version,action:'socializar',target:'goal-quarter',note:'Reason'}));const unchanged=await h.service.review(h.identity,report.id);assert.equal(unchanged.state,'Validado');assert.equal(unchanged.quarterHistory,undefined);assert.deepEqual(unchanged.history,review.history);
});
test('Excel weighted annual consolidation caps quarters, ignores blanks, checks weights and preserves four semaphores',()=>{
 const value=excelGoalAnnual([{programmed:['1',null,'1',null],attained:['2',null,'0',null],weight:'10'},{programmed:[null,'1',null,'1'],attained:[null,'1',null,'1'],weight:'90'}]);assert.equal(value.value.display,'95');
 for(const [programmed,weight] of [['1','99'],['0','100']])assert.equal(excelGoalAnnual([{programmed:[programmed,null,null,null],attained:['1',null,null,null],weight}]).value,null);
 assert.equal(excelGoalAnnual([{programmed:['1',null,null,null],attained:['1',null,null,null],weight:'100'}]).value.display,'100');assert.deepEqual(['0','20','70','80','100'].map(n=>semaphore({numerator:n,denominator:'1'}).signal),['rojo','amarillo','verde-claro','verde-oscuro','verde-oscuro']);assert.deepEqual(documentaryRetention,{years:10,status:'pending-institutional-and-TRD-ratification',automaticDeletion:false});assert.ok(Object.isFrozen(documentaryRetention));
});
