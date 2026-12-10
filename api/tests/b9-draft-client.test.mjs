import test from 'node:test';
import assert from 'node:assert/strict';
import {frontendModule} from './helpers/frontend-module.mjs';
import {institutionalReadProxy} from '../../scripts/institutional-proxy.mjs';
const {createLocalDraftClient,createInstitutionalClient,bindLocalDraftRuntime,isLocalDraftRuntime,approvedApiScope}=await import(await frontendModule(new URL('../../src/api/institutional.ts',import.meta.url)));
const {draftTrialPlan:p,prepareDraftCreation,prepareDraftUpdate}=await import(await frontendModule(new URL('../../src/features/institutional/draftTrialPlan.ts',import.meta.url)));
const cfg={origin:'http://localhost:5173',scope:approvedApiScope};
const report={id:'synthetic-report',activityId:p.activityId,period:p.period,state:'poc-draft',quantity:p.quantity,narrative:p.narrative,version:'rv1:0000000000000001'};

test('B9 resumes the bound draft and original version without another creation',async()=>{
 const methods=[];
 const fetcher=async(url,init)=>{
  methods.push(init.method);assert.notEqual(init.method,'POST');
  if(url.endsWith('/fichas'))return new Response(JSON.stringify({data:[{id:'b8-20261028-r01-ficha',dependencyId:'b8-20261028-r01-dep'}]}),{status:200,headers:{'X-PAI-B9-Trial':'B9_LOCAL_DRAFT_R01','X-PAI-B9-Report':report.id,'X-PAI-B9-Created-Version':report.version}});
  const stale=init.headers['Idempotency-Key']==='b8:20261028:r01:stale';
  assert.equal(JSON.parse(init.body).expectedVersion,report.version);
  return new Response(JSON.stringify(stale?{error:{code:'VERSION_CONFLICT'}}:{data:{...report,version:'rv1:0000000000000002'}}),{status:stale?409:200});
 };
 const client=await createLocalDraftClient(cfg,async()=> 'test-only',true,fetcher),patch=prepareDraftUpdate(report);
 await client(patch.path,patch);
 await assert.rejects(client(patch.path,{...patch,key:'b8:20261028:r01:stale'}),error=>error.status===409);
 assert.deepEqual(methods,['GET','PATCH','PATCH']);
});
function fake(){const calls=[];return {calls,fetch:async(url,init)=>{calls.push({url,method:init.method,body:init.body,key:init.headers['Idempotency-Key']});let data=url.endsWith('/fichas')?[{id:'b8-20261028-r01-ficha',dependencyId:'b8-20261028-r01-dep'}]:init.method==='PATCH'?{...report,version:'rv1:0000000000000002'}:report;
 return new Response(JSON.stringify({data}),{status:init.method==='POST'?201:200,headers:{'X-PAI-B9-Trial':'B9_LOCAL_DRAFT_R01'}});}};}
test('B9 requires authenticated server capability, explicit development and exact loopback origin',async()=>{
 for(const [config,dev] of [[cfg,false],[{...cfg,origin:'https://example.invalid'},true]])await assert.rejects(createLocalDraftClient(config,async()=>'',dev),e=>e.status===403);
 await assert.rejects(createLocalDraftClient(cfg,async()=> 'test-only',true,async()=>new Response(JSON.stringify({data:[]}),{status:200})),e=>e.status===403);
 const plain=createInstitutionalClient(cfg,async()=>{throw Error();});assert.throws(()=>bindLocalDraftRuntime({},plain));assert.equal(isLocalDraftRuntime({institutional:true}),false);
});
test('B9 exact POST/PATCH and replay retain values/types, while default client cannot write',async()=>{
 const f=fake(),client=await createLocalDraftClient(cfg,async()=> 'test-only',true,f.fetch),runtime=bindLocalDraftRuntime({},client);assert.equal(isLocalDraftRuntime(runtime),true);
 const create=prepareDraftCreation(),update=prepareDraftUpdate(report);
 const a=await client(create.path,create);assert.equal(a.id,report.id);
 await client(create.path,create);await client(update.path,update);await client(update.path,update);
 assert.equal(f.calls.length,5);assert.equal(JSON.parse(f.calls[1].body).quantity,p.quantity);assert.equal(JSON.parse(f.calls[3].body).expectedVersion,report.version);
 const count=f.calls.length;
 for(const c of [{...create,path:'/api/poc/actividades/foreign/reportes'},{...create,body:{...create.body,narrative:'other'}},{...create,key:'other'}, {...update,path:'/api/poc/reportes/foreign'},{...update,method:'DELETE'}, {...create,body:{...create.body,expectedVersion:'bad'}}])await assert.rejects(client(c.path,c),e=>e.status===403);
 await assert.rejects(client('/api/poc/reportes/'+report.id+'/evidencias'),e=>e.status===409);assert.equal(f.calls.length,count);
 const regular=createInstitutionalClient(cfg,async()=> 'test-only',f.fetch);await assert.rejects(regular(create.path,create),e=>e.status===403);assert.equal(f.calls.length,count);
});
test('B9 proxy keeps GET default and enables only fixed POST + server-bound PATCH, with same-origin and bounded body',()=>{
 let observe;const {guard,proxy}=institutionalReadProxy('http://127.0.0.1:7071',()=>{},true);proxy['/api/poc'].configure({on(_e,cb){observe=cb;}});
 function call(method,url,headers={}){let accepted=false,status;guard({method,url,socket:{remoteAddress:'127.0.0.1'},headers:{host:'localhost:5173',origin:'http://localhost:5173','content-length':'100','content-type':'application/json',...headers}},{writeHead(s){status=s;},end(){}},()=>{accepted=true;});return {accepted,status};}
 const path='/api/poc/reportes/'+report.id;assert.equal(call('PATCH',path).status,403);
 assert.equal(call('POST','/api/poc/actividades/'+p.activityId+'/reportes').accepted,true);
 observe({statusCode:201,headers:{'x-pai-b9-trial':'B9_LOCAL_DRAFT_R01','x-pai-b9-report':report.id}},{method:'POST'});
 assert.equal(call('PATCH',path).accepted,true);
 for(const [method,url,headers] of [['PATCH','/api/poc/reportes/foreign',{}],['DELETE',path,{}],['POST',path+'/enviar',{}],['PATCH',path,{origin:'https://foreign.invalid'}],['PATCH',path,{'content-length':'16385'}],['PATCH',path,{'transfer-encoding':'chunked'}]])assert.equal(call(method,url,headers).status,403);
});

test('B9 malformed post-dispatch receipts stay ambiguous and never auto-retry',async()=>{
 const f=fake();let writes=0;const client=await createLocalDraftClient(cfg,async()=> 'test-only',true,async(url,init)=>{
  if(init.method==='GET')return f.fetch(url,init);writes++;return new Response(JSON.stringify({data:{...report,id:'invalid id'}}),{status:201});
 });
 const {MutationJournal}=await import(await frontendModule(new URL('../../src/features/planning-workspace/workspaceData.ts',import.meta.url)));
 const journal=new MutationJournal(),command=prepareDraftCreation();journal.begin(command);
 await assert.rejects(journal.run(c=>client(c.path,c),async()=>{}),e=>e.status===0);assert.equal(writes,1);assert.equal(journal.pending,true);
});

test('B9 allows the original stale probe only after confirmed create/update; no extra scope or implicit write',async()=>{
 const f=fake(),client=await createLocalDraftClient(cfg,async()=> 'test-only',true,f.fetch),create=prepareDraftCreation(),patch=prepareDraftUpdate(report),probe={...patch,key:'b8:20261028:r01:stale'};
 await assert.rejects(client(patch.path,probe),e=>e.status===403);
 await client(create.path,create);await assert.rejects(client(patch.path,probe),e=>e.status===403);
 await client(patch.path,patch);await client(patch.path,probe);
 await assert.rejects(client(patch.path,{...probe,body:{...probe.body,expectedVersion:'rv1:0000000000000002'}}),e=>e.status===403);
});

test('B9 scope checker makes fixed reads only and refuses unexpected success',async()=>{
 const {checkDraftReadScope}=await import(await frontendModule(new URL('../../src/features/institutional/draftTrialPlan.ts',import.meta.url)));
 const {ApiError}=await import(await frontendModule(new URL('../../src/api/errors.ts',import.meta.url)));
 const calls=[],request=async(path,options)=>{calls.push({path,options});if(path.includes('?id='))return [];throw new ApiError(404,'NOT_FOUND');};
 const result=await checkDraftReadScope(request);assert.equal(result.status,'OK');assert.equal(result.writes,0);assert.equal(result.results.length,5);assert.ok(calls.every(c=>c.options===undefined));
 await assert.rejects(checkDraftReadScope(async()=>({})));await assert.rejects(checkDraftReadScope(async()=>{throw new ApiError(500,'FAILED');}));
});
