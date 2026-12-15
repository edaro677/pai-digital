import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';
import {request as httpRequest} from 'node:http';
import {startDocumentApi,validateDocumentTrialLease} from '../scripts/document-api-session.mjs';
import {MemoryUnitOfWork} from '../.local-build/infrastructure/memory/unitOfWork.js';
import {AuthenticationError} from '../.local-build/infrastructure/identity/errors.js';
import {evidenceLibrary,graphApplication} from '../scripts/sharepoint-development-profile.mjs';
const id={user:'synthetic-document-trial-actor',dep:'synthetic-document-trial-dependency',ficha:'synthetic-document-trial-ficha',activity:'synthetic-document-trial-activity',report:'synthetic-document-trial-report'};
const bytes=Buffer.from('PAI Digital · archivo sintético sin información institucional · á 😀 漢字\n','utf8');
const receiptName='pai-document-trial-97858b65-5bd7-46f0-947f-b23b1812ed1a.json',reference='trial:97858b65-5bd7-46f0-947f-b23b1812ed1a';
async function setup(){
 const now=Date.now(),lease={tenantId:graphApplication.tenantId,objectId:'33333333-3333-4333-8333-333333333333',validFrom:new Date(now-60000).toISOString(),validUntil:new Date(now+600000).toISOString(),receipt:receiptName},version='synthetic-version';
 const work=new MemoryUnitOfWork({users:[{id:id.user,tenantId:lease.tenantId,directoryObjectId:lease.objectId,alias:'Synthetic document trial',enabled:true,version}],dependencies:[{id:id.dep,label:'Synthetic document trial',version}],fichas:[{id:id.ficha,dependencyId:id.dep,cycleLabel:'Synthetic document trial',version}],activities:[{id:id.activity,fichaId:id.ficha,description:'Synthetic document trial',version}],assignments:['read','edit-report'].map((capability,i)=>({id:'synthetic-document-assignment-'+i,userId:id.user,fichaId:id.ficha,capability:'poc:'+capability,enabled:true,validFrom:lease.validFrom,validUntil:lease.validUntil,version})),activityGoals:[{activityId:id.activity,goalId:'synthetic-document-trial-goal'}]});
 const proof={status:'verified',storageReference:reference,storageVersion:'1.0',sha256:createHash('sha256').update(bytes).digest('hex'),mediaType:'text/plain',sizeBytes:bytes.length,verifiedAt:new Date(now).toISOString(),authorizedForReportId:id.report,authorizedForUserId:id.user};
 const saved={verified:true,uploaded:true,cleanup:false,...evidenceLibrary,itemId:'synthetic-item',versionId:'1.0',sha256:proof.sha256,sizeBytes:bytes.length,expectedFileName:'pai-synthetic.txt',proof};
 const identity={tenantId:lease.tenantId,objectId:lease.objectId,expiresAt:lease.validUntil,clientId:graphApplication.clientId,audience:graphApplication.clientId,issuer:'synthetic-issuer',scopes:['access_as_user'],subjectKey:'synthetic-subject'};
 const validator={validateAuthorization:async value=>{if(value==='Bearer synthetic-valid')return identity;if(value==='Bearer synthetic-other')return {...identity,objectId:'44444444-4444-4444-8444-444444444444'};throw new AuthenticationError('INVALID_TOKEN');}};
 const events=[];
 const options={work,validator,onEvent:event=>events.push(event),assertRuntime:()=>{},readReceipt:async name=>{assert.equal(name,receiptName);return saved;},identityConfiguration:{tenantId:lease.tenantId},port:0,verifyDocument:async()=>({format:'document-receipt-v1',reference,siteId:saved.siteId,driveId:saved.driveId,itemId:saved.itemId,versionId:saved.versionId,reportId:id.report,actorId:id.user,period:'2027-Q1',target:{kind:'activity',activityId:id.activity},evidenceId:'synthetic-document-trial-evidence',name:saved.expectedFileName,mediaType:'text/plain',sizeBytes:bytes.length,proof})};
 let handle=await startDocumentApi(lease,options),origin='http://127.0.0.1:'+handle.server.address().port;
 const request=async(path,{token='synthetic-valid',method='GET',body,key,source='http://localhost:5173',preflight}={})=>{
  const data=body?JSON.stringify(body):null;
  return new Promise((resolve,reject)=>{const req=httpRequest(origin+path,{method,headers:{Host:'localhost:7071',Origin:source,...(token?{Authorization:'Bearer '+token}:{}),...(preflight?{'Access-Control-Request-Method':preflight}:{}),...(body?{'Content-Type':'application/json','Content-Length':Buffer.byteLength(data),'Idempotency-Key':key}:{})}},res=>{let text='';res.setEncoding('utf8');res.on('data',part=>{text+=part;});res.on('end',()=>{try{resolve({status:res.statusCode,body:text?JSON.parse(text):null});}catch(error){reject(error);}});});req.on('error',reject);req.end(data);});
 };
 return {lease,work,proof,request,events,restart:async()=>{await handle.close();handle=await startDocumentApi(lease,options);origin='http://127.0.0.1:'+handle.server.address().port;},close:()=>handle.close()};
}

test('CORS preflight is restricted to the exact origin and logs its actual HTTP204 without a fake HTTP500',async()=>{
 const s=await setup();try{
  assert.equal((await s.request('/api/poc/fichas',{method:'OPTIONS',token:null,preflight:'GET'})).status,204);
  assert.deepEqual(s.events.at(-1),{stage:'DOCUMENT_TRIAL_HTTP',method:'OPTIONS',status:204});
  assert.equal((await s.request('/api/poc/fichas',{method:'OPTIONS',token:null,preflight:'DELETE'})).status,403);
  assert.equal((await s.request('/api/poc/fichas',{method:'OPTIONS',token:null,preflight:'GET',source:'https://foreign.example'})).status,403);
  assert.equal(await s.work.runAtomic(c=>c.reports.findById(id.report)),null);
 }finally{await s.close();}
});
const cap='/api/poc/reportes/'+id.report+'/document-trial',associate='/api/poc/reportes/'+id.report+'/evidencias/documento-del-ensayo';
test('loopback trial HTTP reuses real controllers/application services: JWT double, create, durable receipt association, replay and process reconstruction',async()=>{
 const s=await setup();try{
  assert.equal((await s.request('/api/poc/health',{token:null})).status,200);assert.equal((await s.request(cap,{token:null})).status,401);assert.equal((await s.request(cap,{token:'bad'})).status,401);assert.equal((await s.request(cap,{token:'synthetic-other'})).status,404);
  const first=await s.request(cap);assert.equal(first.body.data.associated,false);
  const created=await s.request('/api/poc/actividades/'+id.activity+'/reportes',{method:'POST',key:'document-trial:create',body:{period:'2027-Q1',quantity:null,narrative:'Synthetic document trial'}});assert.equal(created.status,201);
  const payload={expectedVersion:created.body.data.version,period:'2027-Q1',name:'pai-synthetic.txt',mediaType:'text/plain',base64:bytes.toString('base64')};
  const result=await s.request(associate,{method:'POST',key:'document-trial:associate',body:payload});assert.equal(result.status,201);assert.equal(result.body.data.verifiedDocument,true);
  const replay=await s.request(associate,{method:'POST',key:'document-trial:associate',body:payload});assert.deepEqual(replay,result);
  await s.restart();const after=await s.request(cap);assert.equal(after.body.data.associated,true);assert.equal(after.body.data.document.sha256,s.proof.sha256);
  assert.deepEqual(await s.request(associate,{method:'POST',key:'document-trial:associate',body:payload}),result);
  await s.work.runAtomic(async c=>{assert.equal((await c.progress.listEvidence(id.report)).length,1);assert.equal((await c.audit.listByReport(id.report)).length,2);assert.equal(await c.progress.findSubmission(id.report),null);});
 }finally{await s.close();}
});
test('trial HTTP rejects foreign resource, arbitrary binary/name/key/origin, generic evidence writes, deletion and submission',async()=>{
 const s=await setup();try{
  assert.equal((await s.request('/api/poc/fichas/outside-synthetic-ficha')).status,404);
  for(const [path,options,expected] of [
   [associate,{method:'POST',key:'document-trial:associate',body:{expectedVersion:'v',period:'2027-Q1',name:'pai-synthetic.txt',mediaType:'text/plain',base64:'Zm9yZWlnbg=='}},400],
   [associate,{method:'POST',key:'arbitrary',body:{}},403],
   [associate,{method:'POST',key:'document-trial:associate',body:{},source:'https://foreign.example'},403],
   ['/api/poc/reportes/'+id.report+'/evidencias',{method:'POST',key:'x',body:{}},403],
   ['/api/poc/reportes/'+id.report+'/enviar',{method:'POST',key:'x',body:{}},403],
   ['/api/poc/reportes/'+id.report,{method:'DELETE'},404]
  ])assert.equal((await s.request(path,options)).status,expected);
  await s.work.runAtomic(async c=>{assert.equal(await c.reports.findById(id.report),null);assert.equal((await c.progress.listEvidence(id.report)).length,0);});
 }finally{await s.close();}
});

test('read recovery reconstructs the persisted receipt and rejects every authenticated write, including replay',async()=>{
 const s=await setup();try{
  const created=await s.request('/api/poc/actividades/'+id.activity+'/reportes',{method:'POST',key:'document-trial:create',body:{period:'2027-Q1',quantity:null,narrative:'Synthetic document trial'}});
  const body={expectedVersion:created.body.data.version,period:'2027-Q1',name:'pai-synthetic.txt',mediaType:'text/plain',base64:bytes.toString('base64')};
  const associated=await s.request(associate,{method:'POST',key:'document-trial:associate',body});assert.equal(associated.status,201);
  s.lease.recoveryReadOnly=true;await s.restart();const recovered=await s.request(cap);assert.equal(recovered.status,200);assert.equal(recovered.body.data.associated,true);assert.equal(recovered.body.data.recoveryReadOnly,true);
  assert.equal((await s.request(associate,{method:'POST',key:'document-trial:associate',body})).status,403);
  assert.equal((await s.request('/api/poc/reportes/'+id.report,{method:'DELETE'})).status,403);
  assert.equal((await s.request(associate,{method:'POST',token:null,key:'document-trial:associate',body})).status,401);
  await s.work.runAtomic(async c=>{assert.equal((await c.reports.findById(id.report)).version,associated.body.data.version);assert.equal((await c.audit.listByReport(id.report)).length,2);assert.equal((await c.progress.listEvidence(id.report)).length,1);assert.equal(await c.progress.findSubmission(id.report),null);});
 }finally{await s.close();}
});
test('lease validation rejects expired, future, broad lifetime or wrong tenant without starting a server',()=>{
 for(const value of [{},{tenantId:'wrong',objectId:'a'},...[-1,3600000].map(delta=>({tenantId:graphApplication.tenantId,objectId:'33333333-3333-4333-8333-333333333333',validFrom:new Date(Date.now()-1000).toISOString(),validUntil:new Date(Date.now()+delta).toISOString()}))])assert.throws(()=>validateDocumentTrialLease(value));
});
