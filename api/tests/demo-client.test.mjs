import test from 'node:test';
import assert from 'node:assert/strict';
import {frontendModule} from './helpers/frontend-module.mjs';
const {request,ApiError}=await import(await frontendModule(new URL('../../src/demo/api.ts',import.meta.url)));
async function mocked(fetch,work){const original=globalThis.fetch;globalThis.fetch=fetch;try{await work();}finally{globalThis.fetch=original;}}
test('demo client: same-origin demo route, no browser Bearer, exact text quantity and opaque version',()=>mocked(async(url,options)=>{
  assert.equal(url,'/demo-api/api/poc/reportes/demo-report');assert.equal(options.method,'PATCH');assert.equal(options.headers['X-PAI-Demo'],'memory');assert.equal(options.headers.Authorization,undefined);assert.equal(options.headers['Idempotency-Key'],'demo:1');
  assert.deepEqual(JSON.parse(options.body),{quantity:'9007199254740993.000100',expectedVersion:'opaque:RV-v1'});assert.ok(options.signal instanceof AbortSignal);assert.equal(options.cache,'no-store');
  return new Response(JSON.stringify({data:{id:'demo-report'}}));
},async()=>assert.deepEqual(await request('/api/poc/reportes/demo-report',{method:'PATCH',key:'demo:1',body:{quantity:'9007199254740993.000100',expectedVersion:'opaque:RV-v1'}}),{id:'demo-report'})));
test('demo client: network error is sanitized, never retried and never falls back to local state',async()=>{
  let calls=0;await mocked(async()=>{calls++;throw new Error('synthetic-sensitive-original');},async()=>{
    await assert.rejects(request('/session'),error=>error instanceof ApiError&&error.code==='NETWORK_UNAVAILABLE'&&!error.message.includes('synthetic-sensitive-original'));
  });assert.equal(calls,1);
});
test('demo client: errors do not expose arbitrary server codes, messages or stacks',()=>mocked(async()=>new Response(JSON.stringify({error:{code:'synthetic-sensitive-code',message:'synthetic-sensitive-message',stack:'synthetic-sensitive-stack'}}),{status:409}),async()=>{
  await assert.rejects(request('/api/poc/reportes/demo-report'),error=>error instanceof ApiError&&error.status===409&&!JSON.stringify(error).includes('synthetic-sensitive'));
}));
test('demo client: malformed or missing envelopes fail closed; a legitimate empty submission remains null',async()=>{
  for(const body of ['not-json','null','{}'])await mocked(async()=>new Response(body),async()=>{await assert.rejects(request('/session'),error=>error instanceof ApiError&&error.code==='INVALID_RESPONSE');});
  await mocked(async()=>new Response('{"data":null}'),async()=>assert.equal(await request('/api/poc/reportes/demo-report/envio'),null));
});
test('demo client: 401/403/404/409 have distinct safe messages and perform exactly one request',async()=>{
  const messages=[];
  for(const status of [401,403,404,409]){let calls=0;await mocked(async()=>{calls++;return new Response(JSON.stringify({error:{message:'sensitive-original-error'}}),{status});},async()=>{
    await assert.rejects(request('/api/poc/reportes/demo-report'),error=>{messages.push(error.message);return error instanceof ApiError&&error.status===status&&!error.message.includes('sensitive-original-error');});
  });assert.equal(calls,1);}
  assert.equal(new Set(messages).size,4);assert.match(messages[0],/autenticación válida/);assert.match(messages[1],/restricciones de acceso/);
});
