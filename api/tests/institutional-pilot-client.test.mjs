import test from 'node:test';import assert from 'node:assert/strict';
import {frontendModule} from './helpers/frontend-module.mjs';
const {createInstitutionalPilotRuntime,isInstitutionalPilotRuntime}=await import(await frontendModule(new URL('../../src/api/institutionalPilot.ts',import.meta.url)));
const config={origin:'http://127.0.0.1:7071',scope:'api://aca30f77-872a-4cc5-a540-0a7547d95f53/access_as_user'};
const meta=()=>({mode:'institutional-api',pilot:true,actor:'Sesión institucional',period:'2027-Q1',institutionalAuthentication:true,sql:true,fileVerification:false,submissionEnabled:false,planningStates:[],goals:[],planningReads:true,planningWrites:false,documentVerificationAvailable:true,documentUploadsAvailable:true,permissions:[{fichaId:'pilot-ficha',canRead:true,canEditReport:true}],pilotScope:{fichaId:'pilot-ficha',activityIds:['pilot-activity-1','pilot-activity-2'],period:'2027-Q1'}});
test('pilot client negotiates authenticated native session; no lab header, redirect, submission or memory fallback',async()=>{
 let tokens=0;const calls=[],client=await createInstitutionalPilotRuntime(config,async()=>{tokens++;return 'unit-test-access-token';},async(url,options)=>{calls.push({url,options});return new Response(JSON.stringify({data:url.endsWith('/session')?meta():[]}));});
 assert.equal(isInstitutionalPilotRuntime(client),true);assert.equal(isInstitutionalPilotRuntime({institutional:true,session:meta()}),false);
 await client.request('/api/poc/fichas');assert.equal(tokens,2);assert.equal(calls[0].options.headers.Authorization,'Bearer unit-test-access-token');assert.equal(calls[0].options.credentials,'omit');assert.equal(calls[0].options.redirect,'error');
 for(const path of ['/demo-api/session','/api/poc/reportes/r/enviar','/api/poc/../demo-api','https://example.invalid/'])await assert.rejects(client.request(path));assert.equal(tokens,2);
});
test('pilot write gate uses a defensive session snapshot and rejects unapproved role, activity, period and planning writes before network',async()=>{
 let calls=0;const session=meta();session.permissions[0].canEditReport=false;session.documentUploadsAvailable=false;
 const client=await createInstitutionalPilotRuntime(config,async()=> 'unit-test-token',async()=>{calls++;return new Response(JSON.stringify({data:session}));});
 client.session.permissions[0].canEditReport=true;
 await assert.rejects(client.request('/api/poc/actividades/pilot-activity-1/reportes',{method:'POST',key:'pilot:k',body:{period:'2027-Q1'}}));
 await assert.rejects(client.request('/api/poc/planning/catalog/pilot-ficha',{method:'POST',key:'pilot:k',body:{}}));assert.equal(calls,1);
});
test('forged session metadata and a missing pilot backend stop connection instead of using alternate data',async()=>{
 for(const invalid of [{...meta(),sql:false},{...meta(),submissionEnabled:true},{...meta(),mode:'synthetic-memory'},{...meta(),pilotScope:{...meta().pilotScope,activityIds:['*']}}])await assert.rejects(createInstitutionalPilotRuntime(config,async()=> 'unit-test-token',async()=>new Response(JSON.stringify({data:invalid}))));
 await assert.rejects(createInstitutionalPilotRuntime(config,async()=> 'unit-test-token',async()=>new Response('{}',{status:404})));
});

test('uploaded-item recovery remains scoped to explicit upload capability and edit permission',async()=>{
 for(const enabled of [true,false]){
  let requests=0;const session=meta();session.documentUploadsAvailable=enabled;
  const client=await createInstitutionalPilotRuntime(config,async()=> 'unit-test-token',async()=>{requests++;return new Response(JSON.stringify({data:requests===1?session:{associated:true}}));});
  const action=client.request('/api/poc/reportes/test-report/documentos/recuperar',{method:'POST',key:'pai:recovery:unit',body:{}});
  if(enabled){assert.equal((await action).associated,true);assert.equal(requests,2);}else{await assert.rejects(action);assert.equal(requests,1);}
 }
});
