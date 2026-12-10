import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {frontendModule} from './helpers/frontend-module.mjs';
const root=new URL('../../src/',import.meta.url);
const {createControlledApi,isControlledRuntime}=await import(await frontendModule(new URL('testing/controlledApi.ts',root)));
const {MutationJournal}=await import(await frontendModule(new URL('features/planning-workspace/workspaceData.ts',root)));
const {createInstitutionalClient,institutionalConfiguration,approvedApiScope}=await import(await frontendModule(new URL('api/institutional.ts',root)));
const path='/api/poc/actividades/test-activity-1/reportes';
const body={period:'2026-Q4',quantity:'9007199254740993.000100',narrative:'Logro sintético á 😀. Dificultad sintética.'};
const command={method:'POST',key:'controlled:create:1',body};

test('controlled forms: exact create/read/update, versions and audit remain only in a closed memory double',async()=>{
  const api=createControlledApi(),request=api.runtime.request;
  const created=await request(path,command);const row=await request('/api/poc/reportes/'+created.id);
  assert.equal(row.quantity,body.quantity);assert.equal(row.narrative,body.narrative);
  const result=await request('/api/poc/reportes/'+row.id,{method:'PATCH',key:'controlled:update:1',body:{expectedVersion:row.version,quantity:null,narrative:'Editado sintético'}});
  assert.notEqual(result.version,row.version);assert.equal(api.snapshot().reports[0].narrative,'Editado sintético');assert.equal(api.snapshot().audit.length,2);
  const snapshot=api.snapshot();snapshot.reports[0].narrative='mutated';assert.equal(api.snapshot().reports[0].narrative,'Editado sintético');
});
test('controlled forms: replay is historical, ignores property order and rejects changed content or a duplicate activity-period',async()=>{
  const api=createControlledApi(),request=api.runtime.request;
  const created=await request(path,command);
  const replay=await request(path,{...command,body:{narrative:body.narrative,quantity:body.quantity,period:body.period}});
  assert.deepEqual(replay,created);assert.equal(api.snapshot().reports.length,1);assert.equal(api.snapshot().audit.length,1);
  await assert.rejects(request(path,{...command,body:{...body,narrative:'Distinto'}}),e=>e.status===409);
  await assert.rejects(request(path,{...command,key:'controlled:create:other'}),e=>e.status===409);
  assert.equal(api.snapshot().audit.length,1);
});
test('controlled forms: 400/401/403/404/409/500 have no partial writes and no automatic retry',async()=>{
  for(const status of [400,401,403,404,409,500]){
    const api=createControlledApi();api.failNext(status);
    await assert.rejects(api.runtime.request(path,command),error=>error.status===status&&!error.message.includes('test-ficha'));
    const state=api.snapshot();assert.equal(state.reports.length,0);assert.equal(state.audit.length,0);assert.equal(state.idempotencyRecords,0);assert.equal(state.calls.length,1);
  }
});
test('controlled forms: ambiguous successful write is manually recovered with same key, no duplicate or partial audit',async()=>{
  for(const status of [0,500]){
    const api=createControlledApi(),journal=new MutationJournal();api.failNext(status,true);
    journal.begin({path,...command,receipt:'id'});
    const send=attempt=>api.runtime.request(attempt.path,attempt);
    await assert.rejects(journal.run(send,async()=>{}));assert.equal(journal.pending,true);assert.equal(api.snapshot().reports.length,1);
    await journal.run(send,async id=>{assert.equal((await api.runtime.request('/api/poc/reportes/'+id)).id,id);});
    assert.equal(journal.pending,false);assert.equal(api.snapshot().reports.length,1);assert.equal(api.snapshot().audit.length,1);assert.equal(api.snapshot().idempotencyRecords,1);
  }
});
test('controlled forms: stale versions, unauthorized activities, invented fields and submission are rejected',async()=>{
  const api=createControlledApi(),request=api.runtime.request,created=await request(path,command);api.simulateConcurrentUpdate(created.id);
  await assert.rejects(request('/api/poc/reportes/'+created.id,{method:'PATCH',key:'controlled:stale',body:{expectedVersion:created.version,quantity:'2',narrative:'No sobrescribir'}}),e=>e.status===409);
  for(const id of ['test-activity-beta','unknown'])await assert.rejects(request('/api/poc/actividades/'+id+'/reportes',command),e=>e.status===404);
  await assert.rejects(request('/api/poc/fichas/test-ficha-beta'),e=>e.status===404);
  await assert.rejects(request('/api/poc/reportes/unknown',{method:'PATCH',key:'controlled:denied',body:{expectedVersion:'v',quantity:'1',narrative:'Denied'}}),e=>e.status===404);
  await assert.rejects(request('/api/poc/reportes/'+created.id+'/enviar',{method:'POST',key:'controlled:send',body:{}}),e=>e.status===403);
  await assert.rejects(request('/api/poc/actividades/test-activity-2/reportes',{...command,key:'controlled:fields',body:{...body,state:'Enviado'}}),e=>e.status===400);
  assert.equal(api.snapshot().audit.length,1);assert.equal(api.snapshot().reports[0].narrative,'Cambio concurrente sintético');
});
test('controlled forms: declared references retain report/activity/period, replay and version without claiming a verified file',async()=>{
  const api=createControlledApi(),request=api.runtime.request,created=await request(path,command);
  const input={id:'test-reference-1',target:{kind:'activity',activityId:'test-activity-1'},storageReference:'test:object:1',name:'Acta sintética.pdf',mediaType:'application/pdf',sizeBytes:123};
  const options={method:'POST',key:'controlled:reference:1',body:{period:body.period,expectedVersion:created.version,evidence:input}},url='/api/poc/reportes/'+created.id+'/evidencias';
  await assert.rejects(request(url,{...options,body:{...options.body,period:'2026-Q1'}}),e=>e.status===409);
  const result=await request(url,options);assert.deepEqual(await request(url,options),result);
  const refs=await request(url);assert.equal(refs.length,1);assert.equal(refs[0].status,'declared');assert.equal(refs[0].file,undefined);assert.equal(api.snapshot().audit.length,2);
});
test('controlled forms cannot authorize the real client, accept a forged runtime flag, or call networking',async()=>{
  const original=globalThis.fetch;let realCalls=0,tokens=0;
  globalThis.fetch=async()=>{realCalls++;throw Error('NETWORK_MUST_NOT_RUN');};
  try{
    const api=createControlledApi();await api.runtime.request(path,command);assert.equal(isControlledRuntime(api.runtime),true);
    assert.equal(isControlledRuntime({...api.runtime}),false);assert.equal(isControlledRuntime(JSON.parse(JSON.stringify(api.runtime))),false);
    const real=createInstitutionalClient(institutionalConfiguration('http://127.0.0.1:7071',approvedApiScope,true),async()=>{tokens++;return 'double-not-used';});
    await assert.rejects(real(path,command),e=>e.status===403);assert.equal(realCalls,0);assert.equal(tokens,0);
  }finally{globalThis.fetch=original;}
});
test('controlled entry is local-only, carries an explicit simulation label, and the real proxy retains its write block',async()=>{
  const entry=await readFile(new URL('testing/forms-main.tsx',root),'utf8');
  assert.match(entry,/import\.meta\.env\.DEV/);assert.match(entry,/location\.hostname/);assert.match(entry,/Sin MSAL, Bearer, HTTP, SQL/);
  const source=await readFile(new URL('testing/controlledApi.ts',root),'utf8');assert.doesNotMatch(source,/fetch\(|XMLHttpRequest|WebSocket\(|localStorage|sessionStorage|acquireToken|mssql|msnodesqlv8/);
  const real=await readFile(new URL('api/institutional.ts',root),'utf8');assert.match(real,/INSTITUTIONAL_WRITE_NOT_AUTHORIZED/);
});
