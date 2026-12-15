import test from 'node:test';import assert from 'node:assert/strict';
import {frontendModule} from './helpers/frontend-module.mjs';
const {createDocumentTrialClient,documentTrialText,documentTrialFailure}=await import(await frontendModule(new URL('../../src/features/institutional/documentTrialClient.ts',import.meta.url)));
const {ApiError}=await import(await frontendModule(new URL('../../src/api/errors.ts',import.meta.url)));
const state={marker:'DOCUMENT_SQL_TRIAL_V1',fichaId:'synthetic-document-trial-ficha',activityId:'synthetic-document-trial-activity',reportId:'synthetic-document-trial-report',period:'2027-Q1',reportVersion:null,associated:false,document:{name:'pai-11111111-1111-4111-8111-111111111111.txt',sizeBytes:83,mediaType:'text/plain',version:'1.0',sha256:'fdbf3b7770f511e45c9b3d0becfd50b1ac9c46f09f65220ae4c4c7c397c23c48'},uploadAlreadyCompleted:true,submissionEnabled:false};
test('document panel distinguishes a failed read from an ambiguous write without exposing error details',()=>{
 const error=new ApiError(500,'REQUEST_FAILED');assert.match(documentTrialFailure(error,false).message,/HTTP 500/);assert.equal(documentTrialFailure(error,false).ambiguous,false);
 assert.equal(documentTrialFailure(error,true).ambiguous,true);assert.equal(documentTrialFailure(new Error('private detail'),true).ambiguous,true);
 assert.doesNotMatch(documentTrialFailure(new Error('private detail'),false).message,/private detail/);
 for(const status of [400,401,403,404,409])assert.equal(documentTrialFailure(new ApiError(status,'REQUEST_FAILED'),true).ambiguous,false);
});
test('document client is restricted to development localhost:5173 before any token or request',async()=>{
 let calls=0;for(const [dev,origin] of [[false,'http://localhost:5173'],[true,'https://institutional.example'],[true,'http://127.0.0.1:5173']])await assert.rejects(createDocumentTrialClient(async()=>{calls++;return 'synthetic';},dev,origin,async()=>{calls++;}));assert.equal(calls,0);
});
test('document client verifies server scope, uses only API user bearer, fixed payload and idempotency keys, and never sends Graph destinations or credentials',async()=>{
 const calls=[];const fetcher=async(url,init)=>{calls.push({url,init});return new Response(JSON.stringify({data:init.method==='GET'?state:{id:state.reportId,version:'v1'}}),{status:init.method==='GET'?200:201});};
 const client=await createDocumentTrialClient(async()=> 'synthetic-user-access-token',true,'http://localhost:5173',fetcher);
 await client.create();await client.associate('original-version');await client.associate('original-version');
 assert.ok(calls.every(c=>c.url.startsWith('http://127.0.0.1:7071/api/poc/')&&c.init.headers.Authorization==='Bearer synthetic-user-access-token'&&c.init.credentials==='omit'&&c.init.redirect==='error'));
 assert.equal(calls[1].init.headers['Idempotency-Key'],'document-trial:create');assert.equal(calls[2].init.headers['Idempotency-Key'],'document-trial:associate');assert.equal(calls[2].init.body,calls[3].init.body);
 const sent=JSON.parse(calls[2].init.body);assert.equal(Buffer.from(sent.base64,'base64').toString('utf8'),documentTrialText);assert.equal(sent.expectedVersion,'original-version');assert.equal(sent.siteId,undefined);assert.equal(sent.driveId,undefined);assert.equal(sent.actorId,undefined);assert.equal(sent.client_secret,undefined);
});
test('forged scope/size/hash or submission capability prevents constructing a write client',async()=>{
 for(const patch of [{fichaId:'other'},{activityId:'other'},{reportId:'other'},{period:'2026-Q4'},{submissionEnabled:true},{document:{...state.document,sha256:'a'.repeat(64)}},{document:{...state.document,sizeBytes:84}}]){
  let writes=0;await assert.rejects(createDocumentTrialClient(async()=> 'synthetic',true,'http://localhost:5173',async(_url,init)=>{if(init.method!=='GET')writes++;return new Response(JSON.stringify({data:{...state,...patch}}));}));assert.equal(writes,0);
 }
});
test('document client preserves 400/401/403/404/409/500 and ambiguous network outcomes without automatic retry',async()=>{
 for(const code of [400,401,403,404,409,500,0]){
  let calls=0;const client=await createDocumentTrialClient(async()=> 'synthetic',true,'http://localhost:5173',async()=>{calls++;if(calls===1)return new Response(JSON.stringify({data:state}));if(code===0)throw Error('private response');return new Response('{}',{status:code});});
  await assert.rejects(client.associate('v1'),e=>e.status===code&&!String(e).includes('private response'));assert.equal(calls,2);
 }
});
test('read recovery disables creation, association and replay before token acquisition or transport',async()=>{
 let calls=0,tokens=0;
 const recovered={...state,associated:true,reportVersion:'rv1:0000000000000001',recoveryReadOnly:true};
 const client=await createDocumentTrialClient(async()=>{tokens++;return 'synthetic';},true,'http://localhost:5173',async()=>{calls++;return new Response(JSON.stringify({data:recovered}));});
 await assert.rejects(client.create(),e=>e.status===403);await assert.rejects(client.associate(recovered.reportVersion),e=>e.status===403);
 assert.equal(calls,1);assert.equal(tokens,1);
 let reads=0;
 const previous=await createDocumentTrialClient(async()=> 'synthetic',true,'http://localhost:5173',async()=>{reads++;return new Response(JSON.stringify({data:reads===1?state:recovered}));});
 await previous.read();await assert.rejects(previous.create(),e=>e.status===403);assert.equal(reads,2);
 await assert.rejects(createDocumentTrialClient(async()=> 'synthetic',true,'http://localhost:5173',async()=>new Response(JSON.stringify({data:{...recovered,associated:false}}))),e=>e.status===403);
});
