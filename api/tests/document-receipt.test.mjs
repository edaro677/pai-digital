import test from 'node:test';import assert from 'node:assert/strict';
import {MemoryUnitOfWork} from '../.local-build/infrastructure/memory/unitOfWork.js';
import {FichaAuthorizationService} from '../.local-build/application/authorization/service.js';
import {ReportProgressService} from '../.local-build/application/reports/progress.js';
import {DurableDocumentReferenceRegistry} from '../.local-build/application/reports/documentRegistry.js';
import {documentReceiptScope} from '../.local-build/domain/documentReceipt.js';
import {reportTools} from '../.local-build/infrastructure/reportTools.js';
import {fixtures,reportInput} from './fixtures/memory.mjs';import {harness,signedToken,configuration} from './fixtures/identity.mjs';
test('another reader needs an explicit server authorization callback; delegation never changes the persisted receipt actor',async()=>{
 const s=await setup();await s.service.associateDocument(s.identity,s.report.id,s.command,s.document);
 const library={siteId:s.document.siteId,driveId:s.document.driveId};
 assert.equal(await new DurableDocumentReferenceRegistry(s.work,reportTools,library).resolve(s.document.reference,s.report.id,s.f.reader),null);
 const calls=[],delegated=new DurableDocumentReferenceRegistry(s.work,reportTools,library,async(receipt,actor)=>{calls.push([receipt.actorId,actor]);return actor===s.f.reader;});
 const binding=await delegated.resolve(s.document.reference,s.report.id,s.f.reader);assert.equal(binding.actorId,s.f.reader);assert.equal(binding.itemId,s.document.itemId);assert.deepEqual(calls,[[s.f.alpha,s.f.reader]]);
 const stored=await s.work.runAtomic(c=>c.formulation.findCommand(documentReceiptScope(s.document.reference)));assert.equal(stored.result.documentReceipt.actorId,s.f.alpha);
 assert.equal(await new DurableDocumentReferenceRegistry(s.work,reportTools,library,async()=>false).resolve(s.document.reference,s.report.id,s.f.reader),null);
});
async function setup(fault){
 const f=fixtures(),h=harness(),report={...reportInput(f,{period:'2027-Q1'}),version:'initial-report'};f.seed.reports=[report];
 const memory=new MemoryUnitOfWork(f.seed),work={runAtomic:cb=>memory.runAtomic(c=>cb({...c,audit:{...c.audit,append:async event=>{if(fault==='audit')throw Error('private');return c.audit.append(event);}},formulation:{...c.formulation,completeCommand:async(...args)=>{if(fault==='receipt')throw Error('private');return c.formulation.completeCommand(...args);}}}))};
 const identity=await h.validator.validateAuthorization('Bearer '+await signedToken({oid:f.seed.users[0].directoryObjectId})),access=new FichaAuthorizationService(configuration.tenantId,h.clock,{isApplicable:()=>true});
 const target={kind:'activity',activityId:report.activityId},reference='document:synthetic-reference',proof={status:'verified',storageReference:reference,storageVersion:'1.0',sha256:'a'.repeat(64),mediaType:'text/plain',sizeBytes:100,verifiedAt:h.clock.now(),authorizedForReportId:report.id,authorizedForUserId:f.alpha};
 const document={format:'document-receipt-v1',reference,siteId:'synthetic-site',driveId:'synthetic-drive',itemId:'synthetic-item',versionId:'1.0',reportId:report.id,actorId:f.alpha,period:report.period,target,evidenceId:'synthetic-evidence',name:'Sintético.txt',mediaType:'text/plain',sizeBytes:100,proof};
 const command={key:'associate:synthetic-document',expectedVersion:report.version,period:report.period,evidence:{id:document.evidenceId,storageReference:reference,target,name:document.name,mediaType:document.mediaType,sizeBytes:document.sizeBytes}};
 return {f,h,report,memory,work,identity,document,command,service:new ReportProgressService(work,access,h.clock,reportTools)};
}
test('trusted receipt, declaration, audit and idempotency commit together using existing 0003 ledger; restart resolves from repository',async()=>{
 const s=await setup();const first=await s.service.associateDocument(s.identity,s.report.id,s.command,s.document);assert.equal(first.result.evidence.status,'declared');
 assert.deepEqual(await s.service.associateDocument(s.identity,s.report.id,s.command,s.document),first);
 const registry=new DurableDocumentReferenceRegistry(s.work,reportTools,{siteId:s.document.siteId,driveId:s.document.driveId});
 assert.equal((await registry.resolve(s.document.reference,s.report.id,s.f.alpha)).itemId,s.document.itemId);
 assert.equal(await registry.resolve(s.document.reference,s.report.id,s.f.beta),null);
 await s.memory.runAtomic(async c=>{assert.equal((await c.progress.listEvidence(s.report.id)).length,1);assert.equal((await c.audit.listByReport(s.report.id)).length,1);assert.equal((await c.formulation.findCommand(documentReceiptScope(s.document.reference))).result.documentReceipt.proof.sha256,s.document.proof.sha256);});
});
for(const fault of ['audit','receipt'])test(`failure of ${fault} rolls back all document association records`,async()=>{
 const s=await setup(fault);await assert.rejects(s.service.associateDocument(s.identity,s.report.id,s.command,s.document));
 await s.memory.runAtomic(async c=>{assert.equal((await c.reports.findById(s.report.id)).version,s.report.version);assert.equal((await c.progress.listEvidence(s.report.id)).length,0);assert.equal((await c.audit.listByReport(s.report.id)).length,0);assert.equal(await c.formulation.findCommand(documentReceiptScope(s.document.reference)),null);assert.equal(await c.idempotency.findByScope({actorId:s.f.alpha,operation:'poc:associate-evidence',key:s.command.key}),null);});
});
test('mismatched trusted receipt cannot bind another actor, report, target or evidence and cannot alter replay',async()=>{
 for(const patch of [{actorId:'other-user'},{reportId:'other-report'},{itemId:'https://arbitrary.invalid/file'},{evidenceId:'other-evidence'}]){
  const s=await setup();await assert.rejects(s.service.associateDocument(s.identity,s.report.id,s.command,{...s.document,...patch}));
  await s.memory.runAtomic(async c=>assert.equal((await c.progress.listEvidence(s.report.id)).length,0));
 }
 const s=await setup();await s.service.associateDocument(s.identity,s.report.id,s.command,s.document);
 await assert.rejects(s.service.associateDocument(s.identity,s.report.id,s.command,{...s.document,itemId:'other-item'}));
});
