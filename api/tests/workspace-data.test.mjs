import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {frontendModule} from './helpers/frontend-module.mjs';
const root=new URL('../../src/',import.meta.url);
const compile=async path=>frontendModule(new URL(path,root));
const api=await compile('demo/api.ts');const {ApiError}=await import(api);
const {loadFichaData,loadReportData,MutationJournal}=await import(await compile('features/planning-workspace/workspaceData.ts',{'../../demo/api':api}));
const ficha={id:'alpha',dependencyId:'dep-alpha'},activity={id:'a',fichaId:'alpha'},report={id:'r',activityId:'a',period:'2026-Q4',quantity:'9007199254740993.0001',narrative:'Á 😀',version:'opaque-version'};
const ref={id:'e',reportId:'r',status:'declared',target:{kind:'activity',activityId:'a'}};
function reader(overrides={}){const data={'/api/poc/fichas/alpha':ficha,'/api/poc/fichas/alpha/actividades':[activity],'/api/poc/fichas/alpha/reportes?period=2026-Q4':[report],'/api/poc/reportes/r':report,'/api/poc/reportes/r/evidencias':[ref],'/audit':[{reportId:'r'},{reportId:'foreign'}],...overrides};return async path=>{if(!Object.hasOwn(data,path))throw Error('UNEXPECTED_READ');return structuredClone(data[path]);};}
test('workspace reads preserve exact data and scope audit to loaded reports',async()=>{
  const data=await loadFichaData('alpha','2026-Q4',reader());assert.deepEqual(data.reports,[report]);assert.equal(data.audit.length,1);
  const detail=await loadReportData('r',[activity],reader());assert.equal(detail.evidence[0].reportId,report.id);assert.equal(detail.audit.length,1);assert.equal(detail.report.quantity,report.quantity);
});
test('workspace rejects cross-ficha, wrong-period and wrong-activity response data',async()=>{
  for(const override of [
    {'/api/poc/fichas/alpha':{...ficha,id:'beta'}},
    {'/api/poc/fichas/alpha/actividades':[{...activity,fichaId:'beta'}]},
    {'/api/poc/fichas/alpha/reportes?period=2026-Q4':[{...report,period:'2026-Q3'}]},
    {'/api/poc/fichas/alpha/reportes?period=2026-Q4':[{...report,activityId:'foreign'}]},
  ])await assert.rejects(loadFichaData('alpha','2026-Q4',reader(override)),error=>error instanceof ApiError&&error.status===404);
});
test('report/evidence mismatch fails closed, before unrelated evidence reads when report itself mismatches',async()=>{
  await assert.rejects(loadReportData('r',[],reader()),ApiError);
  for(const override of [
    {'/api/poc/reportes/r':{...report,id:'other'}},
    {'/api/poc/reportes/r/evidencias':[{...ref,reportId:'other'}]},
    {'/api/poc/reportes/r/evidencias':[{...ref,target:{kind:'activity',activityId:'other'}}]},
    {'/api/poc/reportes/r/evidencias':[{...ref,status:'verified'}]},
  ])await assert.rejects(loadReportData('r',[activity],reader(override)),ApiError);
});
const mutation={path:'/api/poc/actividades/a/reportes',method:'POST',key:'demo:fixed-key',receipt:'id',body:{quantity:'9007199254740993.0001',narrative:'Á 😀'}};
test('uncertain writes retain an immutable original key and body, require explicit recovery and cannot be replaced',async()=>{
  const journal=new MutationJournal(),input=structuredClone(mutation),writes=[];journal.begin(input);input.key='changed';input.body.narrative='changed';
  await assert.rejects(journal.run(async attempt=>{writes.push(attempt);throw new ApiError(0,'NETWORK');},async()=>{}));
  assert.equal(journal.pending,true);assert.throws(()=>journal.begin(mutation),ApiError);assert.equal(writes.length,1);
  await journal.run(async attempt=>{writes.push(attempt);return {id:'r'};},async id=>assert.equal(id,'r'));
  assert.equal(journal.pending,false);assert.deepEqual(writes,[mutation,mutation]);
});
test('post-write read failure, 5xx and invalid receipts remain recoverable; no automatic retry',async()=>{
  for(const mode of ['read','server','receipt']){const journal=new MutationJournal();journal.begin(mutation);let writes=0;
    await assert.rejects(journal.run(async()=>{writes++;if(mode==='server')throw new ApiError(503,'FAIL');return mode==='receipt'?{}:{id:'r'};},async()=>{if(mode==='read')throw new ApiError(404,'FAIL');}));
    assert.equal(writes,1);assert.equal(journal.pending,true);
  }
});
test('definitive write rejection releases journal while 408 remains ambiguous',async()=>{
  for(const status of [400,401,403,404,409,408]){const journal=new MutationJournal();journal.begin(mutation);await assert.rejects(journal.run(async()=>{throw new ApiError(status,'safe');},async()=>{}));assert.equal(journal.pending,status===408);}
});
test('evidence receipt uses reportId and confirmation must succeed before discarding the request',async()=>{
  const journal=new MutationJournal();journal.begin({...mutation,receipt:'reportId'});let confirmed=false;
  await journal.run(async()=>({reportId:'r'}),async id=>{assert.equal(id,'r');assert.equal(journal.pending,true);confirmed=true;});assert.equal(confirmed,true);assert.equal(journal.pending,false);
});


test('institutional report remains readable when evidence capability returns 409, without claiming an empty inventory',async()=>{
  const base=reader({'/api/poc/reportes/r/historial':[]});const read=async path=>{if(path.endsWith('/evidencias'))throw new ApiError(409,'CONFLICT');return base(path);};
  await assert.rejects(loadReportData('r',[activity],read),ApiError);
  const data=await loadReportData('r',[activity],read,true);assert.equal(data.report.id,'r');assert.equal(data.evidenceAvailable,false);
  for(const status of [401,403,404,503])await assert.rejects(loadReportData('r',[activity],async path=>{if(path.endsWith('/evidencias'))throw new ApiError(status,'FAIL');return base(path);},true));
});

test('existing declared goal evidence is readable only for the exact report and activity',async()=>{
  const data=await loadReportData('r',[activity],reader({'/api/poc/reportes/r/evidencias':[{...ref,target:{kind:'goal',activityId:'a',goalId:'g'}}]}));
  assert.equal(data.evidence[0].target.goalId,'g');
  await assert.rejects(loadReportData('r',[activity],reader({'/api/poc/reportes/r/evidencias':[{...ref,target:{kind:'goal',activityId:'a',goalId:''}}]})),ApiError);
});
