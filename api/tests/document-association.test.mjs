import test from 'node:test';import assert from 'node:assert/strict';
import {ReportDocumentAccess,ScopedDocumentReferenceRegistry,PrepareDocumentAssociation,mappedSharePointActivity} from '../.local-build/application/reports/documents.js';
import {MemoryUnitOfWork} from '../.local-build/infrastructure/memory/unitOfWork.js';
import {FichaAuthorizationService} from '../.local-build/application/authorization/service.js';
import {ReportProgressService} from '../.local-build/application/reports/progress.js';
import {reportTools} from '../.local-build/infrastructure/reportTools.js';
import {GraphDocumentStore} from '../.local-build/infrastructure/documents/graphStore.js';
import {SharePointEvidenceVerifier} from '../.local-build/infrastructure/documents/sharePointVerifier.js';
import {createHash} from 'node:crypto';
import {fixtures,reportInput} from './fixtures/memory.mjs';
import {harness,signedToken,configuration} from './fixtures/identity.mjs';

async function setup(options={}){
 const f=fixtures(),h=harness(),report={...reportInput(f),version:'report-v1'};
 f.seed.reports=[report];f.seed.activityGoals=[{activityId:report.activityId,goalId:'synthetic-goal'}];
 const work=new MemoryUnitOfWork(f.seed),authorization=new FichaAuthorizationService(configuration.tenantId,h.clock,{isApplicable:()=>options.deny!==true});
 const jwt=await signedToken({oid:f.seed.users[options.reader?2:0].directoryObjectId});
 const identity=await h.validator.validateAuthorization('Bearer '+jwt),access=new ReportDocumentAccess(work,authorization,identity,h.clock);
 const resource={reportId:report.id,period:report.period,target:{kind:'activity',activityId:report.activityId}};
 const command={key:'document:synthetic-key',expectedVersion:report.version,period:report.period,evidence:{id:'synthetic-evidence',target:resource.target,storageReference:'opaque:trusted-document',name:'Archivo.pdf',mediaType:'application/pdf',sizeBytes:123}};
 let calls=0;
 const verifier={verify:async(input,context)=>{calls++;if(options.duringVerify)await options.duringVerify({work,f,report,h});return {status:'verified',storageReference:input.storageReference,storageVersion:'1.0',sha256:'a'.repeat(64),mediaType:input.mediaType,sizeBytes:input.sizeBytes,verifiedAt:h.clock.now(),authorizedForReportId:context.report.id,authorizedForUserId:context.actorId,...options.proof};}};
 return {f,h,report,work,authorization,identity,access,resource,command,verifier,calls:()=>calls,prepare:new PrepareDocumentAssociation(access,verifier)};
}

test('document read scope uses existing server authorization; upload stays disabled and actor/period/activity/goal cannot expand access',async()=>{
 const s=await setup(),input={...s.resource,actorId:s.f.alpha,operation:'read'};
 assert.equal(await s.access.authorize(input),true);
 assert.equal(await s.access.authorize({...input,target:{kind:'goal',activityId:s.report.activityId,goalId:'synthetic-goal'}}),true);
 for(const patch of [{actorId:s.f.beta},{period:'other-period'},{reportId:'other-report'},{target:{kind:'activity',activityId:s.f.seed.activities[2].id}},{target:{kind:'goal',activityId:s.report.activityId,goalId:'other-goal'}},{operation:'upload'},{operation:'DELETE'}])assert.equal(await s.access.authorize({...input,...patch}),false);
 const denied=await setup({deny:true});assert.equal(await denied.access.authorize({...denied.resource,actorId:denied.f.alpha,operation:'read'}),false);
 s.h.advance(301000);assert.equal(await s.access.authorize(input),false);
});
test('trusted registry scopes bindings to the authorized actor/report/library and never treats a supplied URL as a source',async()=>{
 const s=await setup(),library={siteId:'synthetic-site',driveId:'synthetic-drive'};
 let binding={...s.resource,actorId:s.f.alpha,...library,itemId:'synthetic-item',versionId:'1.0'},lookups=0;
 const registry=new ScopedDocumentReferenceRegistry({resolve:async()=>{lookups++;return binding;}},s.access,library);
 const result=await registry.resolve('opaque:trusted-document',s.report.id,s.f.alpha);assert.equal(result.itemId,'synthetic-item');
 result.itemId='changed-copy';assert.equal(binding.itemId,'synthetic-item');
 assert.equal(await registry.resolve('https://arbitrary.example/file',s.report.id,s.f.alpha),null);assert.equal(lookups,1);
 for(const patch of [{driveId:'other'},{siteId:'other'},{actorId:s.f.beta},{reportId:'other-report'},{period:'other-period'}]){const original=binding;binding={...binding,...patch};assert.equal(await registry.resolve('opaque:trusted-document',s.report.id,s.f.alpha),null);binding=original;}
});
test('preparation returns an existing association command and a verified file without writing report/evidence/audit/idempotency',async()=>{
 const s=await setup(),result=await s.prepare.prepare(s.report.id,s.command);
 assert.deepEqual(result.command,s.command);assert.equal(result.file.status,'verified');assert.equal(result.persisted,false);assert.equal(result.sqlWrites,0);
 await s.work.runAtomic(async c=>{assert.equal((await c.reports.findById(s.report.id)).version,s.report.version);assert.equal((await c.progress.listEvidence(s.report.id)).length,0);assert.equal((await c.audit.listByReport(s.report.id)).length,0);assert.equal(await c.idempotency.findByScope({actorId:s.f.alpha,operation:'poc:associate-evidence',key:s.command.key}),null);});
 // Demonstrates reuse only in isolated memory: the existing service handles all persistence/audit/idempotency.
 const existing=new ReportProgressService(s.work,s.authorization,s.h.clock,reportTools);
 const saved=await existing.associate(s.identity,s.report.id,result.command),replay=await existing.associate(s.identity,s.report.id,result.command);
 assert.deepEqual(replay,saved);assert.equal(saved.result.evidence.status,'declared');
 await s.work.runAtomic(async c=>{assert.equal((await c.progress.listEvidence(s.report.id)).length,1);assert.equal((await c.audit.listByReport(s.report.id)).length,1);});
});
test('existing Graph adapter/verifier compose with real application authorization and memory repositories; no SQL or upload is activated',async()=>{
 const s=await setup(),library={siteId:'synthetic-site',driveId:'synthetic-drive'},bytes=Buffer.from('Archivo sintético á 😀');let requests=0;
 const binding={...s.resource,actorId:s.f.alpha,...library,itemId:'synthetic-item',versionId:'1.0'};
 const registry=new ScopedDocumentReferenceRegistry({resolve:async()=>binding},s.access,library);
 const store=new GraphDocumentStore({...library,uploadFolderId:'synthetic-folder',downloadHosts:['files.example.test'],maxBytes:1024,mediaTypes:['text/plain']},{registry,access:s.access,acquireGraphToken:async()=> 'synthetic-application-token',request:async(url,init)=>{
  requests++;assert.equal(init.method,'GET');assert.equal(init.headers.Authorization,'Bearer synthetic-application-token');
  const data=url.includes('/sites/')?{value:[{id:library.driveId}]}:url.endsWith('/versions/current')?{id:'2.0',size:bytes.length}:url.endsWith('/versions/1.0')?{id:'1.0',size:bytes.length}:{id:binding.itemId,file:{mimeType:'text/plain'},parentReference:{driveId:library.driveId}};
  return {status:200,json:async()=>data,headers:{get:()=>null},body:url.endsWith('/content')?(async function*(){yield bytes;})():null};
 }});
 const verifier=new SharePointEvidenceVerifier(library,store,s.h.clock),prepare=new PrepareDocumentAssociation(s.access,verifier);
 const command={...s.command,evidence:{...s.command.evidence,name:'Sintético.txt',mediaType:'text/plain',sizeBytes:bytes.length}};
 const result=await prepare.prepare(s.report.id,command);assert.equal(result.file.sha256,createHash('sha256').update(bytes).digest('hex'));assert.equal(requests,5);assert.equal(result.persisted,false);
 await s.work.runAtomic(async c=>assert.equal((await c.progress.listEvidence(s.report.id)).length,0));
 const existing=new ReportProgressService(s.work,s.authorization,s.h.clock,reportTools);
 const receipt=await existing.associate(s.identity,s.report.id,result.command);assert.equal(receipt.result.evidence.storageReference,command.evidence.storageReference);assert.equal(receipt.result.evidence.status,'declared');
 const denied=await setup({deny:true});const deniedRegistry=new ScopedDocumentReferenceRegistry({resolve:async()=>binding},denied.access,library);assert.equal(await deniedRegistry.resolve(command.evidence.storageReference,s.report.id,s.f.alpha),null);assert.equal(requests,5);
});
test('reader-only, stale version, foreign activity/goal or arbitrary extra fields fail before external verification',async()=>{
 const reader=await setup({reader:true});await assert.rejects(reader.prepare.prepare(reader.report.id,reader.command));assert.equal(reader.calls(),0);
 for(const patch of [{expectedVersion:'old-version'},{destination:'https://arbitrary.example'},{evidence:{target:{kind:'goal',activityId:'synthetic-activity-alpha-1',goalId:'other-goal'}}}]){
  const s=await setup(),input={...s.command,...patch,...(patch.evidence?{evidence:{...s.command.evidence,...patch.evidence}}:{})};
  await assert.rejects(s.prepare.prepare(s.report.id,input));assert.equal(s.calls(),0);
 }
});
test('mismatched or unavailable proof never becomes a prepared association',async()=>{
 for(const proof of [{status:'unavailable'},{authorizedForUserId:'other-user'},{authorizedForReportId:'other-report'},{storageReference:'other-reference'},{mediaType:'text/plain'},{sizeBytes:124}]){
  const s=await setup({proof});await assert.rejects(s.prepare.prepare(s.report.id,s.command));
  await s.work.runAtomic(async c=>assert.equal((await c.progress.listEvidence(s.report.id)).length,0));
 }
});
test('revocation, report concurrency or session expiry during file verification prevents preparation without partial evidence writes',async()=>{
 for(const duringVerify of [async({work,f})=>work.runAtomic(c=>c.users.setEnabled(f.alpha,f.seed.users[0].version,false)),async({work,report})=>work.runAtomic(c=>c.reports.update(report.id,report.version,{quantity:report.quantity,narrative:'Concurrent synthetic change',state:report.state,updatedAt:report.updatedAt,updatedBy:report.updatedBy})),async({h})=>h.advance(301000)]){
  const s=await setup({duringVerify});await assert.rejects(s.prepare.prepare(s.report.id,s.command));
  await s.work.runAtomic(async c=>{assert.equal((await c.progress.listEvidence(s.report.id)).length,0);assert.equal((await c.audit.listByReport(s.report.id)).length,0);});
 }
});
test('SharePoint numeric activity metadata requires an explicit one-to-one mapping; opaque SQL IDs are never coerced',()=>{
 assert.equal(mappedSharePointActivity('synthetic-activity',[{activityId:'synthetic-activity',sharePointActivityId:7}]),7);
 for(const mapping of [[],[{activityId:'123',sharePointActivityId:'123'}],[{activityId:'123',sharePointActivityId:1},{activityId:'123',sharePointActivityId:2}],[{activityId:'123',sharePointActivityId:1},{activityId:'other',sharePointActivityId:1}],[{activityId:'123',sharePointActivityId:0}]])assert.throws(()=>mappedSharePointActivity('123',mapping));
});
