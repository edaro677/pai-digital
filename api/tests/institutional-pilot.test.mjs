import test from 'node:test';
import assert from 'node:assert/strict';
import {HttpRequest} from '@azure/functions';
import {prepareInstitutionalPilot} from '../scripts/institutional-pilot-plan.mjs';
import {createInstitutionalPilot} from '../.local-build/composition/institutionalPilot.js';
import {MemoryUnitOfWork} from '../.local-build/infrastructure/memory/unitOfWork.js';
import {AuthenticationError} from '../.local-build/infrastructure/identity/errors.js';
import {SharePointEvidenceVerifier} from '../.local-build/infrastructure/documents/sharePointVerifier.js';
import {createHash} from 'node:crypto';
import {GraphDocumentStore} from '../.local-build/infrastructure/documents/graphStore.js';
import {createPilotDocumentVerifier} from '../scripts/pilot-document-verifier.mjs';
import {DurableDocumentReferenceRegistry} from '../.local-build/application/reports/documentRegistry.js';
const now=Date.parse('2027-01-15T12:00:00.000Z');
const captures=()=>['11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222222'].map(objectId=>({enabled:'L8E4_R01',mode:'write',tenantId:'9c6cb0e9-1c0e-4137-ac54-6ba138984ef2',objectId,validFrom:new Date(now-1000).toISOString(),validUntil:new Date(now+60000).toISOString()}));
async function fixture({writes=true,planning=false,epoch=now,early=false,uploads,verifier}={}){
 const captured=captures().map(c=>({...c,validFrom:new Date(epoch-1000).toISOString(),validUntil:new Date(epoch+60000).toISOString()}));
 const plan=prepareInstitutionalPilot(captured,epoch),config={...plan.configuration,approvalReference:'a'.repeat(64),draftWritesAuthorized:writes,planningWritesAuthorized:planning,...(early?{earlyReportingApproved:true}:{}),...(uploads?{documentUploadsAuthorized:true}:{})};
 let at=new Date(epoch).toISOString(),current=config.bindings[1],authenticated=true;
 const v='synthetic-version',users=plan.users.map(u=>({id:u.id,tenantId:u.tenantId,directoryObjectId:u.objectId,alias:u.alias,enabled:true,version:v}));
 const seed={users,dependencies:[{...plan.dependency,version:v}],fichas:[{id:config.fichaId,dependencyId:plan.dependency.id,cycleLabel:plan.cycleLabel,version:v}],activities:config.activityIds.map(id=>({id,fichaId:config.fichaId,description:'Synthetic isolated test',version:v})),
  assignments:config.bindings.flatMap(b=>(b.role==='gestor'?['poc:read','poc:edit-report']:['poc:read']).map((capability,i)=>({id:b.userId+'-'+i,userId:b.userId,fichaId:config.fichaId,enabled:true,capability,validFrom:config.validFrom,validUntil:config.validUntil,version:v}))) };
 const work=new MemoryUnitOfWork(seed);await work.runAtomic(async c=>{for(const activity of config.activityIds)await c.progress.listGoals(activity);await c.formulation.saveCatalog(plan.catalog,null);});
 // Extend only the test double's goal reader, without any SQL/Graph operation.
 const wrapped={runAtomic:fn=>work.runAtomic(c=>fn({...c,progress:{...c.progress,listGoals:async activity=>[{activityId:activity,goalId:config.goalId}]}}))};
 const identity={validateAuthorization:async()=>{if(!authenticated)throw new AuthenticationError();return {tenantId:config.tenantId,objectId:current.objectId,expiresAt:config.validUntil};}};
 const pilot=createInstitutionalPilot(config,{identity,clock:{now:()=>at},work:wrapped,...(uploads?{uploads}:{}),...(verifier?{verifier}:{})});
 const call=(path,method='GET',body,key)=>pilot.handle(new HttpRequest({method,url:'http://localhost:7071'+path,headers:{authorization:'Bearer unit-test-only','content-type':'application/json',...(key?{'idempotency-key':key}:{})},...(body?{body:{string:JSON.stringify(body)}}:{})}));
 return {plan,config,pilot,call,work,setActor:role=>{current=config.bindings.find(b=>b.role===role);},expire:()=>{at=config.validUntil;},invalidate:()=>{authenticated=false;},setAt:value=>{at=value;}};
}
test('pilot preview has two different validated identities, two activities,13 exact parents and no activation',()=>{
 const p=prepareInstitutionalPilot(captures(),now);assert.equal(p.totalRows,13);assert.equal(Object.values(p.inventory).reduce((a,b)=>a+b),13);assert.equal(p.activation,false);assert.equal(p.configuration.activityIds.length,2);assert.deepEqual(p.catalog.activities.map(a=>a.weight),['50','50']);assert.equal(p.configuration.period,'2027-Q1');assert.throws(()=>prepareInstitutionalPilot([captures()[0],captures()[0]],now));assert.throws(()=>prepareInstitutionalPilot(captures(),now+120000));
});
test('pilot reuses approved roles, real contracts and scoped repositories; session exposes no private object IDs',async()=>{
 const h=await fixture();assert.equal((await h.pilot.preflight()).writes,0);const response=await h.call('/api/poc/session');assert.equal(response.status,200);assert.equal(response.jsonBody.data.sql,true);assert.equal(response.jsonBody.data.permissions[0].canEditReport,true);assert.ok(!JSON.stringify(response).includes(h.config.bindings[0].objectId));
 h.setActor('planeacion');assert.equal((await h.call('/api/poc/session')).jsonBody.data.permissions[0].canEditReport,false);
 assert.equal((await h.call('/api/poc/planning/catalog/'+h.config.fichaId+'?year=2027')).jsonBody.data.activities.length,2);
});
test('draft creation, same-key replay and audit go through existing services; planning user cannot edit',async()=>{
 const h=await fixture(),path='/api/poc/actividades/'+h.config.activityIds[0]+'/reportes',body={period:'2027-Q1',quantity:'1.000',narrative:'Synthetic isolated test'};
 const first=await h.call(path,'POST',body,'pilot:create:1'),replay=await h.call(path,'POST',body,'pilot:create:1');assert.equal(first.status,201);assert.deepEqual(replay.jsonBody,first.jsonBody);
 const id=first.jsonBody.data.id;assert.equal((await h.call('/api/poc/reportes/'+id+'/historial')).jsonBody.data.length,1);
 const update=await h.call('/api/poc/reportes/'+id,'PATCH',{expectedVersion:first.jsonBody.data.version,narrative:'Changed synthetic test',quantity:'2'},'pilot:update:1');assert.equal(update.status,200);
 h.setActor('planeacion');assert.equal((await h.call(path,'POST',body,'pilot:create:other')).status,404);
});
test('pilot denies wrong activity, period, expired identity, unauthenticated requests, submission and every planning write',async()=>{
 const h=await fixture();assert.equal((await h.call('/api/poc/actividades/outside/reportes','POST',{period:'2027-Q1'},'pilot:x')).status,404);
 assert.equal((await h.call('/api/poc/fichas/'+h.config.fichaId+'/reportes?period=2026-Q4')).status,404);
 assert.equal((await h.call('/api/poc/planning/catalog/'+h.config.fichaId,'POST',{},'pilot:x')).status,403);
 assert.equal((await h.call('/api/poc/reportes/outside/enviar','POST',{},'pilot:x')).status,404);
 h.expire();assert.equal((await h.call('/api/poc/session')).status,404);h.invalidate();assert.equal((await h.call('/api/poc/session')).status,401);
});
test('calendar and explicit write approval remain mandatory;early reporting requires bounded pilot-specific approval',async()=>{
 const h=await fixture({writes:false});assert.equal((await h.call('/api/poc/actividades/'+h.config.activityIds[0]+'/reportes','POST',{},'pilot:x')).status,403);
 const december=Date.parse('2026-12-15T20:00:00.000Z'),earlier=await fixture({epoch:december});
 assert.equal((await earlier.call('/api/poc/session')).jsonBody.data.permissions[0].canEditReport,false);
 const body={period:'2027-Q1',quantity:'1',narrative:'Synthetic early-reporting policy test'},path='/api/poc/actividades/'+earlier.config.activityIds[0]+'/reportes';
 assert.equal((await earlier.call(path,'POST',body,'pilot:early')).status,403);
 const approved=await fixture({epoch:december,early:true});const result=await approved.call(path,'POST',body,'pilot:early');assert.equal(result.status,201);
 const report=await approved.call('/api/poc/reportes/'+result.jsonBody.data.id);assert.equal(report.jsonBody.data.createdAt,'2026-12-15T20:00:00.000Z');
 assert.equal((await approved.call('/api/poc/actividades/outside/reportes','POST',body,'pilot:outside')).status,404);approved.expire();assert.equal((await approved.call(path,'POST',body,'pilot:expired')).status,404);
});
test('approved planning catalog writes use the original controller and reject new activities or responsibilities outside the pilot',async()=>{
 const h=await fixture({planning:true});h.setActor('planeacion');const path='/api/poc/planning/catalog/'+h.config.fichaId,current=(await h.call(path+'?year=2027')).jsonBody.data;
 const {fichaId,version,history,...input}=current;
 const allowed=await h.call(path,'POST',{input:{...input,commitment:'Synthetic updated commitment'},expectedVersion:version,justification:'Synthetic scoped test'},'pilot:catalog');assert.equal(allowed.status,200);
 const denied=await h.call(path,'POST',{input:{...input,activities:[...input.activities,{...input.activities[0],activityId:'outside'}]},expectedVersion:version,justification:'Synthetic rejected scope'},'pilot:catalog:outside');assert.equal(denied.status,404);
});
function documentDouble({fail=false,failVerifier=false}={}){
 const state={puts:0},library={siteId:'test-site',driveId:'test-drive'},hashBytes=bytes=>createHash('sha256').update(bytes).digest('hex');
 let data,remainingVerifierFailures=failVerifier?1:0;
 const dependencies={library,hashBytes,createWriter:(access,registry,onIntent)=>{
  return {upload:async input=>{assert.equal(await access.authorize({...input,operation:'upload'}),true);await onIntent('pai-11111111-1111-4111-8111-111111111111.txt');state.puts++;if(fail)throw Error('Simulated remote outcome unconfirmed');data=input;return {status:'uploaded-unverified',...library,itemId:'test-item',...input,sizeBytes:input.bytes.byteLength};},
   bindingForUpload:async uploaded=>({...uploaded,versionId:'1.0'}),
   inspect:async(reference,scope)=>{const binding=await registry.resolve(reference,scope.reportId,scope.actorId);assert.equal(binding.itemId,'test-item');return {exists:true,file:true,...library,itemId:'test-item',immutableVersion:'1.0',sha256:hashBytes(data.bytes),digestSource:'content-bytes',mediaType:data.mediaType,sizeBytes:data.bytes.byteLength,authorizedReportId:data.reportId,authorizedActorId:data.actorId};}};
 },createVerifier:writer=>{if(remainingVerifierFailures-->0)throw Error('Simulated verifier composition failure');return new SharePointEvidenceVerifier(library,writer,{now:()=>new Date(now).toISOString()});}};return {state,dependencies};
}
test('document upload uses durable intents, real association services and verification contract; replay creates no additional remote attempt',async()=>{
 const d=documentDouble(),h=await fixture({uploads:d.dependencies}),body={period:'2027-Q1',quantity:null,narrative:'Synthetic document test'};
 const created=await h.call('/api/poc/actividades/'+h.config.activityIds[0]+'/reportes','POST',body,'pilot:create:document'),id=created.jsonBody.data.id;
 const command={expectedVersion:created.jsonBody.data.version,period:'2027-Q1',target:{kind:'activity',activityId:h.config.activityIds[0]},name:'test.txt',mediaType:'text/plain',base64:Buffer.from('Synthetic document á 😀').toString('base64')};
 const first=await h.call('/api/poc/reportes/'+id+'/documentos','POST',command,'pilot:upload:1');assert.equal(first.status,201);
 const replay=await h.call('/api/poc/reportes/'+id+'/documentos','POST',command,'pilot:upload:1');assert.deepEqual(replay.jsonBody,first.jsonBody);assert.equal(d.state.puts,1);
 assert.equal((await h.call('/api/poc/reportes/'+id+'/evidencias')).jsonBody.data.length,1);assert.equal((await h.call('/api/poc/reportes/'+id+'/historial')).jsonBody.data.length,2);
 assert.equal((await h.call('/api/poc/reportes/'+id+'/documentos','POST',{...command,base64:Buffer.from('Changed content').toString('base64')},'pilot:upload:1')).status,409);assert.equal(d.state.puts,1);
});
test('an unconfirmed upload is never retried even with another key; its SQL intent remains available for selective review',async()=>{
 const d=documentDouble({fail:true}),h=await fixture({uploads:d.dependencies});const created=await h.call('/api/poc/actividades/'+h.config.activityIds[0]+'/reportes','POST',{period:'2027-Q1',quantity:null,narrative:'Synthetic unconfirmed upload'},'pilot:create:failed');
 const id=created.jsonBody.data.id,command={expectedVersion:created.jsonBody.data.version,period:'2027-Q1',target:{kind:'activity',activityId:h.config.activityIds[0]},name:'test.txt',mediaType:'text/plain',base64:Buffer.from('Synthetic document').toString('base64')};
 assert.equal((await h.call('/api/poc/reportes/'+id+'/documentos','POST',command,'pilot:upload:failed')).status,500);
 assert.equal((await h.call('/api/poc/reportes/'+id+'/documentos','POST',command,'pilot:upload:different')).status,409);assert.equal(d.state.puts,1);
 assert.equal((await h.call('/api/poc/reportes/'+id+'/evidencias')).jsonBody.data.length,0);
});

test('explicit recovery verifies the journaled uploaded item, never uploads again, and atomically associates with replay',async()=>{
 const d=documentDouble({failVerifier:true}),h=await fixture({uploads:d.dependencies});
 const created=await h.call('/api/poc/actividades/'+h.config.activityIds[0]+'/reportes','POST',{period:'2027-Q1',quantity:'2.000',narrative:'Synthetic recovery'},'pilot:create:recovery');
 const id=created.jsonBody.data.id,path='/api/poc/reportes/'+id+'/documentos';
 const body={expectedVersion:created.jsonBody.data.version,period:'2027-Q1',target:{kind:'activity',activityId:h.config.activityIds[0]},name:'test.txt',mediaType:'text/plain',base64:Buffer.from('Known synthetic document').toString('base64')};
 assert.equal((await h.call(path,'POST',body,'pilot:original')).status,500);assert.equal(d.state.puts,1);
 // Normal replay remains denied, even though the remote PUT succeeded.
 assert.equal((await h.call(path,'POST',body,'pilot:other')).status,409);assert.equal(d.state.puts,1);
 for(const patch of [{name:'changed.txt'},{base64:Buffer.from('Different bytes').toString('base64')},{expectedVersion:'stale'}])assert.equal((await h.call(path+'/recuperar','POST',{...body,...patch},'pilot:recover')).status,409);
 h.setActor('planeacion');assert.equal((await h.call(path+'/recuperar','POST',body,'pilot:recover')).status,404);h.setActor('gestor');
 const recovered=await h.call(path+'/recuperar','POST',body,'pilot:recover');assert.equal(recovered.status,201);
 const replay=await h.call(path+'/recuperar','POST',body,'pilot:recover:new-header');assert.deepEqual(replay.jsonBody,recovered.jsonBody);assert.equal(d.state.puts,1);
 assert.equal((await h.call('/api/poc/reportes/'+id+'/evidencias')).jsonBody.data.length,1);assert.equal((await h.call('/api/poc/reportes/'+id+'/historial')).jsonBody.data.length,2);
});

test('recovery of an unconfirmed remote upload is denied without a durable uploaded item; no additional PUT',async()=>{
 const d=documentDouble({fail:true}),h=await fixture({uploads:d.dependencies});const created=await h.call('/api/poc/actividades/'+h.config.activityIds[0]+'/reportes','POST',{period:'2027-Q1',quantity:null,narrative:'Synthetic missing result'},'pilot:create:no-result');
 const path='/api/poc/reportes/'+created.jsonBody.data.id+'/documentos',body={expectedVersion:created.jsonBody.data.version,period:'2027-Q1',target:{kind:'activity',activityId:h.config.activityIds[0]},name:'test.txt',mediaType:'text/plain',base64:Buffer.from('Known bytes').toString('base64')};
 assert.equal((await h.call(path,'POST',body,'pilot:upload:no-result')).status,500);
 assert.equal((await h.call(path+'/recuperar','POST',body,'pilot:recover:no-result')).status,409);assert.equal(d.state.puts,1);
});

test('recovery composes the actual Graph store and strict verifier with full library config and performs only GET after the original PUT',async()=>{
 const bytes=Buffer.from('Known synthetic graph document'),calls=[];
 const library={siteId:'test-site',driveId:'test-drive',uploadFolderId:'test-folder',downloadHosts:['example.test'],maxBytes:4194304,mediaTypes:['text/plain']};
 let fileName='',broken=true;
 const response=(status,value,body=null)=>({status,headers:{get:()=>null},json:async()=>value,body});
 const request=async(url,init)=>{
  calls.push(init.method);
  if(init.method==='PUT'){fileName=decodeURIComponent(new URL(url).pathname.split(':/')[1]);return response(201,{id:'owned-item',size:bytes.length,parentReference:{driveId:library.driveId,id:library.uploadFolderId}});}
  if(url.includes('/sites/'))return response(200,{value:[{id:library.driveId}]});
  if(url.endsWith('/versions/current')||url.endsWith('/versions/1.0'))return response(200,{id:'1.0',size:bytes.length});
  if(url.endsWith('/content'))return response(200,{},(async function*(){yield bytes;})());
  return response(200,{id:'owned-item',name:fileName,size:bytes.length,file:{mimeType:'text/plain'},eTag:'unchanged-etag',cTag:'unchanged-ctag',parentReference:{driveId:library.driveId,id:library.uploadFolderId}});
 };
 const deps={library,hashBytes:b=>createHash('sha256').update(b).digest('hex'),createWriter:(access,registry,onUploadIntent)=>new GraphDocumentStore(library,{request,access,registry,onUploadIntent,acquireGraphToken:async()=> 'unit-test-token',uploadsAuthorized:true,uploadMode:'single-request'}),createVerifier:reader=>broken?new SharePointEvidenceVerifier(library,reader,{now:()=>new Date(now).toISOString()}):createPilotDocumentVerifier(library,reader,{now:()=>new Date(now).toISOString()})};
 const h=await fixture({uploads:deps,verifier:(_identity,access)=>{
  const registry=new DurableDocumentReferenceRegistry(h.work,{fingerprint:value=>createHash('sha256').update(value).digest('hex')},library);
  return createPilotDocumentVerifier(library,new GraphDocumentStore(library,{request,access,registry,acquireGraphToken:async()=> 'unit-test-token',uploadsAuthorized:false}),{now:()=>new Date(now).toISOString()});
 }}),created=await h.call('/api/poc/actividades/'+h.config.activityIds[0]+'/reportes','POST',{period:'2027-Q1',quantity:null,narrative:'Synthetic graph composition'},'pilot:graph:create');
 const path='/api/poc/reportes/'+created.jsonBody.data.id+'/documentos',body={expectedVersion:created.jsonBody.data.version,period:'2027-Q1',target:{kind:'activity',activityId:h.config.activityIds[0]},name:'test.txt',mediaType:'text/plain',base64:bytes.toString('base64')};
 assert.equal((await h.call(path,'POST',body,'pilot:graph:upload')).status,409);assert.equal(calls.filter(m=>m==='PUT').length,1);
 broken=false;const before=calls.length;assert.equal((await h.call(path+'/recuperar','POST',body,'pilot:graph:recover')).status,201);
 assert.ok(calls.slice(before).every(method=>method==='GET'));assert.equal(calls.filter(m=>m==='PUT').length,1);
 const replay=await h.call(path+'/recuperar','POST',body,'pilot:graph:recover-again');assert.equal(replay.status,201);assert.equal(calls.filter(m=>m==='PUT').length,1);
 const refs=(await h.call('/api/poc/reportes/'+created.jsonBody.data.id+'/evidencias')).jsonBody.data;assert.equal(refs.length,1);
 const stored=await h.work.runAtomic(c=>c.formulation.findCommand(JSON.stringify(['document-receipt-v1',refs[0].storageReference])));
 assert.equal(stored.result.documentReceipt.proof.status,'verified');
 for(const key of ['uploadFolderId','downloadHosts','maxBytes','mediaTypes'])assert.equal(Object.hasOwn(stored.result.documentReceipt,key),false);
 const beforeFreshRead=calls.length;
 const fresh=await h.call('/api/poc/reportes/'+created.jsonBody.data.id+'/documentos/'+refs[0].id+'/verificacion');
 assert.equal(fresh.status,200);assert.equal(fresh.jsonBody.data.status,'verified');assert.equal(fresh.jsonBody.data.sha256,createHash('sha256').update(bytes).digest('hex'));
 assert.ok(calls.slice(beforeFreshRead).length>0);assert.ok(calls.slice(beforeFreshRead).every(method=>method==='GET'));
 assert.equal((await h.call('/api/poc/reportes/'+created.jsonBody.data.id+'/historial')).jsonBody.data.length,2);
});
