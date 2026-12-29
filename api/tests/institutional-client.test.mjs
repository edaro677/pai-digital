import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {frontendModule} from './helpers/frontend-module.mjs';
const root=new URL('../../src/',import.meta.url);
const {ApiError}=await import(await frontendModule(new URL('api/errors.ts',root)));
const {institutionalConfiguration,createInstitutionalClient,approvedApiScope}=await import(await frontendModule(new URL('api/institutional.ts',root)));
const config=institutionalConfiguration('http://127.0.0.1:7071',approvedApiScope,true);

test('institutional configuration is explicit, rejects unknown scope, private URL credentials, paths and unsafe HTTP',()=>{
  assert.equal(config.origin,'http://127.0.0.1:7071');
  assert.equal(institutionalConfiguration('https://api.example.invalid',approvedApiScope,false).origin,'https://api.example.invalid');
  for(const origin of [undefined,'','https://user:secret@example.invalid','http://example.invalid','https://example.invalid/demo-api','https://example.invalid?token=private','https://example.invalid/#secret'])assert.throws(()=>institutionalConfiguration(origin,approvedApiScope,true),ApiError);
  assert.throws(()=>institutionalConfiguration('http://127.0.0.1:7071',approvedApiScope,false),ApiError);
  assert.throws(()=>institutionalConfiguration('https://example.invalid','openid profile',true),ApiError);
});
test('institutional GET uses only an access token, configured origin and no lab headers or redirects',async()=>{
  let calls=0;
  const client=createInstitutionalClient(config,async()=> 'test-access-token-double',async(url,options)=>{
    calls++;assert.equal(url,'http://127.0.0.1:7071/api/poc/fichas');assert.equal(options.headers.Authorization,'Bearer test-access-token-double');
    assert.equal(options.headers['X-PAI-Demo'],undefined);assert.equal(options.credentials,'omit');assert.equal(options.redirect,'error');assert.equal(options.cache,'no-store');
    return new Response('{"data":[]}');
  });
  assert.deepEqual(await client('/api/poc/fichas'),[]);assert.equal(calls,1);
});
test('institutional writes and lab/internal URLs fail before token acquisition and networking',async()=>{
  let tokens=0,network=0;const client=createInstitutionalClient(config,async()=>{tokens++;return 'double';},async()=>{network++;return new Response('{}');});
  for(const method of ['POST','PATCH','PUT','DELETE'])await assert.rejects(client('/api/poc/reportes/r',{method}),e=>e.status===403);
  await assert.rejects(client('/api/poc/reportes/r',{body:{fake:true}}),ApiError);
  for(const path of ['/demo-api/session','/session','/audit','//evil.invalid/api/poc/fichas','https://evil.invalid/api/poc/fichas','/api/poc/reportes/../private','/api/poc/reportes/r/enviar'])await assert.rejects(client(path),ApiError);
  assert.equal(tokens,0);assert.equal(network,0);
});
test('401/403/404/409/network errors are sanitized and never retried or replaced by memory',async()=>{
  for(const status of [401,403,404,409,503,0]){
    let calls=0;const client=createInstitutionalClient(config,async()=> 'double',async()=>{calls++;if(status===0)throw Error('private-original');return new Response('{"error":{"message":"private-original","stack":"private-stack"}}',{status});});
    await assert.rejects(client('/api/poc/fichas/f'),error=>error instanceof ApiError&&error.status===status&&!JSON.stringify(error).includes('private-'));
    assert.equal(calls,1);
  }
});
test('token failure never dispatches a request; malformed success is not accepted as empty data',async()=>{
  let calls=0;const client=createInstitutionalClient(config,async()=>{throw Error('private-token-error');},async()=>{calls++;return new Response('{}');});
  await assert.rejects(client('/api/poc/fichas'),e=>e.status===401&&!e.message.includes('private'));assert.equal(calls,0);
  for(const body of ['{}','null','bad-json'])await assert.rejects(createInstitutionalClient(config,async()=> 'double',async()=>new Response(body))('/api/poc/fichas'),e=>e.code==='INVALID_RESPONSE');
});
test('composition keeps one institutional workspace per account; demo remains opt-in and independent',async()=>{
  const app=await readFile(new URL('App.tsx',root),'utf8'),host=await readFile(new URL('features/institutional/InstitutionalWorkspace.tsx',root),'utf8');
  assert.match(app,/institutionalPage\(active\)===null/);assert.match(app,/key=\{account.homeAccountId\}/);assert.match(host,/hidden=\{page===null\}/);
  assert.match(host,/acquireTokenSilent/);assert.match(host,/acquireTokenPopup/);assert.doesNotMatch(host,/idToken|signedToken|MemoryUnitOfWork|console\.log/);
  assert.match(host,/goals:\[\]/);assert.match(host,/sql:null/);
  const view=await readFile(new URL('features/planning-workspace/PlanningWorkspace.tsx',root),'utf8');
  assert.match(view,/const canEditSheet=\(!readOnlyInstitutional\|\|localDraft\|\|pilot\)/);assert.match(view,/const pilot=isInstitutionalPilotRuntime\(runtime\)/);assert.match(view,/const localDraft=isLocalDraftRuntime\(runtime\)/);assert.match(view,/if\(readOnlyInstitutional\)return/);assert.match(view,/runtime\.request<T>/);
  assert.match(view,/setPage\(initialPage\)/);
});
