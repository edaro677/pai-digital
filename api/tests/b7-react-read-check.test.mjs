import test from 'node:test';
import assert from 'node:assert/strict';
import {frontendModule} from './helpers/frontend-module.mjs';
const {checkReadTrial}=await import(await frontendModule(new URL('../../src/features/institutional/readTrialCheck.ts',import.meta.url)));
const {ApiError}=await import(await frontendModule(new URL('../../src/api/errors.ts',import.meta.url)));
const base='/api/poc/fichas',ficha='b6-20261027-r01-ficha';
function transport(change=()=>{}){
 const calls=[],data=new Map([
  [base,[{id:ficha}]], [base+'/'+ficha,{id:ficha,dependencyId:'b6-20261027-r01-dep'}],
  [base+'/'+ficha+'/actividades',[{id:'b6-20261027-r01-activity',fichaId:ficha,description:'Actividad sintetica B6: á 😀'}]],
  [base+'/'+ficha+'/reportes?period=b6-periodo-sintetico',[]],
  [base+'?id=b6-20261027-r01-denied',[]],
 ]);change(data);
 return {calls,request:async(path,options)=>{calls.push({path,options});if(data.has(path))return data.get(path);throw new ApiError(404,'NOT_FOUND');}};
}
test('matriz React B7 hace únicamente nueve GET, sin identidad o token propios y con resultado sanitizado',async()=>{
 const t=transport(),result=await checkReadTrial(t.request);
 assert.equal(result.status,'OK');assert.equal(result.writes,0);assert.equal(t.calls.length,9);
 assert.ok(t.calls.every(c=>c.options===undefined));assert.equal(result.results.filter(x=>x.status===404).length,4);
 assert.doesNotMatch(JSON.stringify(result),/objectId|tenantId|Bearer|DirectoryObjectId|description|dependencyId/);
});
test('matriz React rechaza duplicados, resultados de otra ficha y reportes inesperados',async()=>{
 for(const change of [d=>d.set(base,[{id:ficha},{id:'other'}]),d=>d.set(base+'/'+ficha,{id:'other'}),
  d=>d.set(base+'/'+ficha+'/reportes?period=b6-periodo-sintetico',[{id:'unexpected'}])]){
  await assert.rejects(checkReadTrial(transport(change).request),/READ_TRIAL_NOT_CONFIRMED/);
 }
});
test('matriz React no reintenta fallos ni sustituye 401/500 por datos sintéticos',async()=>{
 for(const status of [401,500]){let calls=0;await assert.rejects(checkReadTrial(async()=>{calls++;throw new ApiError(status,'safe');}));assert.equal(calls,1);}
});
