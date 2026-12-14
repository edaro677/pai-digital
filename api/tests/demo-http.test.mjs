import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {request as httpRequest} from 'node:http';
import {readFile} from 'node:fs/promises';
import {createDemoServer} from '../scripts/demo-http.mjs';
import {planningStates} from '../.local-build/domain/planning.js';

const alpha='synthetic-ficha-alpha',activity='synthetic-activity-alpha-1';
async function demo(work){
  const server=await createDemoServer();server.listen(0,'127.0.0.1');await once(server,'listening');
  const base='http://127.0.0.1:'+server.address().port;
  const call=async(path,options={})=>{
    const response=await fetch(base+'/demo-api'+path,{method:options.method??'GET',headers:{'X-PAI-Demo':'memory',...(options.body?{'Content-Type':'application/json','Idempotency-Key':options.key??'demo:test:1'}:{}),...options.headers},...(options.body?{body:JSON.stringify(options.body)}:{})});
    return {status:response.status,body:await response.json(),mode:response.headers.get('x-pai-demo')};
  };
  try{return await work(call,base);}finally{await new Promise(resolve=>{server.close(resolve);server.closeAllConnections();});}
}
const create=(call,body={period:'2026-Q4',quantity:'9007199254740993.000100',narrative:'Avance sintético á 😀 漢字'})=>call('/api/poc/actividades/'+activity+'/reportes',{method:'POST',body});
const evidenceInput={id:'demo-evidence-1',target:{kind:'activity',activityId:activity},storageReference:'demo:opaque:1',name:'Acta á 😀.pdf',mediaType:'application/pdf',sizeBytes:1024};

test('B10 real laboratory HTTP exposes scoped goal links and history without actor identifiers or duplicate replay events',()=>demo(async call=>{
  const goals=await call('/api/poc/actividades/'+activity+'/metas');assert.equal(goals.status,200);
  assert.deepEqual(goals.body.data,[{activityId:activity,goalId:'demo-goal-link-alpha'}]);
  assert.equal((await call('/api/poc/actividades/synthetic-activity-beta-1/metas')).status,404);
  const created=await create(call),r=created.body.data;
  const update={expectedVersion:r.version,quantity:'2.000',narrative:'Modificación sintética B10 á 😀'};
  const first=await call('/api/poc/reportes/'+r.id,{method:'PATCH',key:'b10:update',body:update});
  const replay=await call('/api/poc/reportes/'+r.id,{method:'PATCH',key:'b10:update',body:update});
  assert.equal(first.status,200);assert.deepEqual(replay,first);
  const history=await call('/api/poc/reportes/'+r.id+'/historial');assert.equal(history.status,200);
  assert.equal(history.body.data.length,2);assert.ok(history.body.data.every(e=>e.reportId===r.id));
  assert.doesNotMatch(JSON.stringify(history.body),/actorId|directoryObjectId|correlationId/);
  assert.equal((await call('/api/poc/reportes/missing-report/historial')).status,404);
}));

test('demo HTTP: wrong evidence activity, period and stale version leave report, audit and declarations intact',()=>demo(async call=>{
  const created=await create(call),id=created.body.data.id;
  const before=(await call('/api/poc/reportes/'+id)).body.data;
  for(const [index,override] of [
    {period:'2026-Q1'},
    {evidence:{...evidenceInput,target:{kind:'activity',activityId:'synthetic-activity-alpha-2'}}},
    {expectedVersion:'opaque-stale-version'},
  ].entries()){
    const result=await call('/api/poc/reportes/'+id+'/evidencias',{method:'POST',key:'block1:invalid:'+index,body:{period:before.period,expectedVersion:before.version,evidence:evidenceInput,...override}});
    assert.equal(result.status,409);
    assert.deepEqual((await call('/api/poc/reportes/'+id)).body.data,before);
    assert.deepEqual((await call('/api/poc/reportes/'+id+'/evidencias')).body.data,[]);
    assert.equal((await call('/audit')).body.data.length,1);
  }
}));

test('demo HTTP: evidence replay preserves historical result without duplicate declarations or audit',()=>demo(async call=>{
  const created=await create(call),id=created.body.data.id;
  const command={period:'2026-Q4',expectedVersion:created.body.data.version,evidence:evidenceInput};
  const first=await call('/api/poc/reportes/'+id+'/evidencias',{method:'POST',key:'block1:evidence:same',body:command});
  const replay=await call('/api/poc/reportes/'+id+'/evidencias',{method:'POST',key:'block1:evidence:same',body:command});
  assert.equal(first.status,201);assert.deepEqual(replay,first);
  assert.equal((await call('/api/poc/reportes/'+id+'/evidencias')).body.data.length,1);
  assert.equal((await call('/audit')).body.data.length,2);
  const changed=await call('/api/poc/reportes/'+id+'/evidencias',{method:'POST',key:'block1:evidence:same',body:{...command,evidence:{...evidenceInput,name:'Otra referencia.pdf'}}});
  assert.equal(changed.status,409);assert.equal((await call('/audit')).body.data.length,2);
}));

test('demo HTTP: explicitly synthetic metadata, authorized discovery and positive reads',()=>demo(async call=>{
  const meta=await call('/session');assert.equal(meta.body.data.mode,'synthetic-memory');assert.equal(meta.body.data.institutionalAuthentication,false);assert.equal(meta.body.data.sql,false);assert.equal(meta.body.data.fileVerification,false);assert.equal(meta.body.data.submissionEnabled,false);
  assert.deepEqual(meta.body.data.planningStates,planningStates);
  assert.deepEqual(meta.body.data.permissions,[{fichaId:alpha,canRead:true,canEditReport:true}]);
  const health=await call('/api/poc/health');assert.equal(health.status,200);assert.equal(health.body.status,'ok');
  const list=await call('/api/poc/fichas');assert.equal(list.status,200);assert.deepEqual(list.body.data.map(x=>x.id),[alpha]);assert.equal(list.mode,'synthetic-memory');
  assert.equal((await call('/api/poc/fichas/'+alpha)).status,200);
  const activities=await call('/api/poc/fichas/'+alpha+'/actividades');assert.equal(activities.status,200);assert.equal(activities.body.data.length,2);
  assert.deepEqual((await call('/api/poc/fichas/'+alpha+'/reportes?period=2026-Q4')).body.data,[]);
}));
test('demo HTTP: unauthorized ficha and unknown ficha reveal the same response',()=>demo(async call=>{
  const denied=await call('/api/poc/fichas/synthetic-ficha-beta');const missing=await call('/api/poc/fichas/demo-missing');assert.equal(denied.status,404);assert.deepEqual(denied,missing);
  assert.equal((await call('/api/poc/actividades/synthetic-activity-beta-1/reportes',{method:'POST',body:{period:'2026-Q4',quantity:'1',narrative:'Sintético'}})).status,404);
  assert.deepEqual((await call('/audit')).body.data,[]);
}));
test('demo HTTP: complete draft-reference-read-audit journey and blocked submission',()=>demo(async call=>{
  const created=await create(call);assert.equal(created.status,201);const id=created.body.data.id;
  const read=await call('/api/poc/reportes/'+id);assert.equal(read.status,200);assert.equal(read.body.data.quantity,'9007199254740993.000100');assert.equal(read.body.data.narrative,'Avance sintético á 😀 漢字');assert.equal(read.body.data.state,'poc-draft');
  const declared=await call('/api/poc/reportes/'+id+'/evidencias',{method:'POST',key:'demo:reference:1',body:{period:'2026-Q4',expectedVersion:read.body.data.version,evidence:evidenceInput}});
  assert.equal(declared.status,201);assert.equal(declared.body.data.result.evidence.status,'declared');assert.notEqual(declared.body.data.version,read.body.data.version);
  const refs=await call('/api/poc/reportes/'+id+'/evidencias');assert.equal(refs.body.data.length,1);assert.equal(refs.body.data[0].name,evidenceInput.name);assert.equal(refs.body.data[0].file,undefined);
  const send=await call('/api/poc/reportes/'+id+'/enviar',{method:'POST',key:'demo:send:1',body:{period:'2026-Q4',expectedVersion:declared.body.data.version}});assert.equal(send.status,409);
  assert.equal((await call('/api/poc/reportes/'+id+'/envio')).body.data,null);
  const events=await call('/audit');assert.deepEqual(events.body.data.map(x=>x.action),['poc:report-created','poc:evidence-declared']);assert.ok(events.body.data.every(x=>x.reportId===id));
  assert.equal((await call('/api/poc/fichas/'+alpha+'/reportes?period=2026-Q4')).body.data.length,1);
}));
test('demo HTTP: replay is historical; changed content conflicts without duplicate events',()=>demo(async call=>{
  const first=await create(call),replay=await create(call);assert.equal(replay.status,201);assert.deepEqual(replay.body,first.body);
  assert.equal((await create(call,{period:'2026-Q4',quantity:'2',narrative:'Distinto'})).status,409);
  assert.equal((await call('/audit')).body.data.length,1);
}));
test('demo HTTP: conditional update rejects stale versions without partial writes',()=>demo(async call=>{
  const created=await create(call),id=created.body.data.id;
  const updated=await call('/api/poc/reportes/'+id,{method:'PATCH',key:'demo:update:1',body:{expectedVersion:created.body.data.version,narrative:'Actualizado á'}});assert.equal(updated.status,200);
  const stale=await call('/api/poc/reportes/'+id,{method:'PATCH',key:'demo:stale:1',body:{expectedVersion:created.body.data.version,narrative:'No persistir'}});assert.equal(stale.status,409);
  assert.equal((await call('/api/poc/reportes/'+id)).body.data.narrative,'Actualizado á');assert.equal((await call('/audit')).body.data.length,2);
}));
test('demo HTTP: invalid storage URL is rejected; no invented file verification or goal policy',()=>demo(async call=>{
  const created=await create(call),id=created.body.data.id;
  const result=await call('/api/poc/reportes/'+id+'/evidencias',{method:'POST',body:{period:'2026-Q4',expectedVersion:created.body.data.version,evidence:{...evidenceInput,storageReference:'https://example.invalid/private'}}});assert.equal(result.status,400);
  const goal=await call('/api/poc/reportes/'+id+'/evidencias',{method:'POST',body:{period:'2026-Q4',expectedVersion:created.body.data.version,evidence:{...evidenceInput,target:{kind:'goal',activityId:activity,goalId:'demo-goal'}}}});assert.equal(goal.status,409);
  assert.deepEqual((await call('/api/poc/reportes/'+id+'/evidencias')).body.data,[]);assert.equal((await call('/api/poc/reportes/'+id)).body.data.version,created.body.data.version);assert.equal((await call('/audit')).body.data.length,1);
}));
test('demo HTTP: external origins, DNS rebinding and supplied credentials fail closed',()=>demo(async(call,base)=>{
  assert.equal((await call('/session',{headers:{origin:'https://example.invalid'}})).status,403);
  const rebinding=await new Promise((resolve,reject)=>{const req=httpRequest(base+'/demo-api/session',{headers:{Host:'example.invalid','X-PAI-Demo':'memory'}},response=>{response.resume();response.on('end',()=>resolve(response.statusCode));});req.on('error',reject);req.end();});
  assert.equal(rebinding,403);
  assert.equal((await call('/session',{headers:{authorization:'Bearer synthetic-do-not-accept'}})).status,403);
  const missing=await fetch(base+'/demo-api/session');assert.equal(missing.status,403);
  assert.equal((await call('/session',{headers:{origin:'http://127.0.0.1:5186'}})).status,200);
  assert.equal((await call('/session',{headers:{origin:'http://localhost:5173'}})).status,200);
}));
test('demo HTTP: invalid input and large bodies are sanitized and do not create reports',()=>demo(async call=>{
  assert.equal((await create(call,{period:'2026-Q4',quantity:1,narrative:'No string'})).status,400);
  const huge=await create(call,{period:'2026-Q4',quantity:'1',narrative:'x'.repeat(17000)});assert.equal(huge.status,413);
  assert.deepEqual((await call('/audit')).body.data,[]);
}));
test('demo HTTP: a new server starts empty, independently of prior memory',async()=>{
  await demo(async call=>{await create(call);assert.equal((await call('/audit')).body.data.length,1);});
  await demo(async call=>{assert.deepEqual((await call('/audit')).body.data,[]);assert.deepEqual((await call('/api/poc/fichas/'+alpha+'/reportes?period=2026-Q4')).body.data,[]);});
});
test('demo HTTP: fragmented UTF-8 survives transport without reinterpretation',()=>demo(async(call,base)=>{
  const text='Avance sintético 😀 漢字',bytes=Buffer.from(JSON.stringify({period:'2026-Q4',quantity:'1.000',narrative:text})),offset=bytes.indexOf(Buffer.from('😀'))+1;
  const result=await new Promise((resolve,reject)=>{
    const req=httpRequest(base+'/demo-api/api/poc/actividades/'+activity+'/reportes',{method:'POST',headers:{'X-PAI-Demo':'memory','Content-Type':'application/json','Idempotency-Key':'demo:utf8:1'}},response=>{const parts=[];response.on('data',x=>parts.push(x));response.on('end',()=>resolve({status:response.statusCode,body:JSON.parse(Buffer.concat(parts))}));});
    req.on('error',reject);req.write(bytes.subarray(0,offset));setTimeout(()=>req.end(bytes.subarray(offset)),20);
  });
  assert.equal(result.status,201);assert.equal((await call('/api/poc/reportes/'+result.body.data.id)).body.data.narrative,text);
}));
test('standalone demo entry stays local and native SQL loading stays blocked',async()=>{
  const entry=await readFile(new URL('../../src/main.tsx',import.meta.url),'utf8');assert.doesNotMatch(entry,/DemoApp|demo\/main|demo-http/);
  const demoEntry=await readFile(new URL('../../src/demo/main.tsx',import.meta.url),'utf8');assert.match(demoEntry,/import\.meta\.env\.DEV/);assert.match(demoEntry,/127\.0\.0\.1/);
  const cli=await readFile(new URL('../scripts/demo-http.mjs',import.meta.url),'utf8');assert.match(cli,/listen\(7072,'127\.0\.0\.1'/);assert.match(cli,/DEMO_SQL_FORBIDDEN/);assert.doesNotMatch(cli,/createLocalQueryHandlers\(/);
});
