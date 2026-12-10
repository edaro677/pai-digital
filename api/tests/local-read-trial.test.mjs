import test from 'node:test';
import assert from 'node:assert/strict';
import {HttpRequest} from '@azure/functions';
import {createReadTrial,validateReadTrial,assertReadTrialHost,readScope as scope} from '../.local-build/composition/localReadTrial.js';
import {AuthenticationError} from '../.local-build/infrastructure/identity/errors.js';
import {AccessDeniedError} from '../.local-build/domain/errors.js';
import {FichaAuthorizationService} from '../.local-build/application/authorization/service.js';
import {ReadFichaQueries} from '../.local-build/application/queries/readFicha.js';
import {createFichaHandlers} from '../.local-build/http/fichas.js';
import {MemoryUnitOfWork} from '../.local-build/infrastructure/memory/unitOfWork.js';
import {fixtures} from './fixtures/memory.mjs';
const config=()=>({enabled:scope.enabled,tenantId:scope.tenantId,objectId:'33333333-3333-4333-8333-333333333333',validFrom:'1999-12-31T23:59:00.000Z',validUntil:'2000-01-01T00:30:00.000Z'});
function setup({change=()=>{},host=()=>{}}={}){
 let now='2000-01-01T00:00:00.000Z';const clock={now:()=>now};
 const cfg=config(),f=fixtures(),v=f.seed.users[0].version;
 const seed={users:[{...f.seed.users[0],id:scope.userId,tenantId:scope.tenantId,directoryObjectId:cfg.objectId}],dependencies:f.seed.dependencies,
  fichas:[{...f.seed.fichas[0],id:scope.fichaId},{...f.seed.fichas[1],id:scope.deniedFichaId}],
  activities:[{...f.seed.activities[0],id:scope.activityId,fichaId:scope.fichaId}],
  assignments:[{id:scope.assignmentId,userId:scope.userId,fichaId:scope.fichaId,capability:'poc:read',enabled:true,validFrom:cfg.validFrom,validUntil:cfg.validUntil,version:v}]};
 change(seed);
 const trial=createReadTrial(JSON.stringify(cfg),clock,host),work=new MemoryUnitOfWork(seed);
 const principal={tenantId:scope.tenantId,objectId:cfg.objectId,audience:scope.audience,scopes:['access_as_user']};
 const identity=trial.restrictIdentity({async validateAuthorization(value){if(value!=='Bearer test-only')throw new AuthenticationError();return principal;}});
 const handlers=createFichaHandlers(identity,new ReadFichaQueries(trial.observe(work),new FichaAuthorizationService(scope.tenantId,clock,trial.validity)));
 const request=(name,query='',method='GET',credential='Bearer test-only',id=scope.fichaId)=>{
  const req=new HttpRequest({url:'http://localhost/api/poc/fichas'+query,method,params:{fichaId:id},headers:credential?{authorization:credential}:{}});
  return trial.wrap(handlers[name]??(()=>{throw new Error('WRITE_NOT_EXPECTED');}),identity,handlers[name]?name:'deny')(req);
 };
 return {trial,request,principal,setTime:value=>{now=value;},work};
}
test('guard real con host doble: ficha, actividad y reportes vacíos a través de servicios existentes',async()=>{
 const s=setup();assert.equal((await s.request('fichas')).jsonBody.data.length,1);
 assert.equal((await s.request('ficha')).jsonBody.data.id,scope.fichaId);
 assert.equal((await s.request('actividades')).jsonBody.data[0].id,scope.activityId);
 assert.deepEqual((await s.request('reportes','?period=b6-periodo-sintetico')).jsonBody.data,[]);
});
test('guard rechaza otra ficha, inexistente y selección manipulada',async()=>{
 const s=setup();for(const id of [scope.deniedFichaId,'missing'])for(const name of ['ficha','actividades','reportes']){
  assert.equal((await s.request(name,name==='reportes'?'?period=b6-periodo-sintetico':'','GET','Bearer test-only',id)).status,404);
 }
 assert.deepEqual((await s.request('fichas','?id='+scope.deniedFichaId)).jsonBody.data,[]);
});
test('ninguna escritura ni otro handler se despacha',async()=>{
 const s=setup();for(const method of ['POST','PATCH','DELETE'])assert.equal((await s.request('ficha','',method)).status,404);
 for(const name of ['createReport','updateReport','getReport','submitReport','associateEvidence'])assert.equal((await s.request(name)).status,404);
 await assert.rejects(s.trial.observe(s.work).runAtomic(c=>c.users.setEnabled(scope.userId,'opaque',false)),AccessDeniedError);
});
test('JWT obligatorio y coincidencia exacta de identidad, audience y scope',async()=>{
 for(const credential of [null,'Bearer invalid'])assert.equal((await setup().request('fichas','','GET',credential)).status,401);
 for(const [field,value] of [['objectId','99999999-9999-4999-8999-999999999999'],['tenantId','other'],['audience','other'],['scopes',[]]]){
  const s=setup();s.principal[field]=value;assert.equal((await s.request('fichas')).status,404);
 }
});
for(const [label,change] of [
 ['disabled',s=>{s.assignments[0].enabled=false;}],['edit',s=>{s.assignments[0].capability='poc:edit-report';}],
 ['other-id',s=>{s.assignments[0].id='other';}],['changed-window',s=>{s.assignments[0].validUntil='2000-01-01T00:31:00.000Z';}],
 ['user-disabled',s=>{s.users[0].enabled=false;}],
])test('asignación cerrada: '+label,async()=>{assert.deepEqual((await setup({change}).request('fichas')).jsonBody.data,[]);});
test('caducidad en cada petición y fallo de comprobación OS fallan cerrado',async()=>{
 const s=setup();s.setTime(config().validUntil);assert.equal((await s.request('fichas')).status,404);
 assert.equal((await setup({host:()=>{throw new AccessDeniedError();}}).request('fichas')).status,404);
 assert.equal((await setup({host:()=>{throw new Error('sensitive-detail');}}).request('fichas')).status,500);
});
test('configuración exacta, fechas UTC, máximo una hora y sin datos extra',()=>{
 const clock={now:()=> '2000-01-01T00:00:00.000Z'};
 for(const c of [{...config(),extra:true},{...config(),objectId:'00000000-0000-0000-0000-000000000000'},
 {...config(),enabled:'other'},{...config(),validUntil:'2000-01-01T01:30:00.000Z'},{...config(),validFrom:clock.now()},
 {...config(),validUntil:'2000-01-01T00:30:00Z'}])assert.throws(()=>validateReadTrial(c,clock),AccessDeniedError);
 assert.throws(()=>createReadTrial('not-json',clock),AccessDeniedError);
});
test('configuración o variables por sí solas no acreditan el host real',()=>{
 assert.throws(()=>assertReadTrialHost());
});
test('una comprobación OS completa por petición autorizada, antes del controlador; política temporal pura',async()=>{
 let checks=0;const s=setup({host:()=>{checks++;}});
 assert.equal((await s.request('ficha')).status,200);assert.equal(checks,1);
 assert.equal((await s.request('actividades')).status,200);assert.equal(checks,2);
 assert.equal((await s.request('fichas','','GET',null)).status,401);assert.equal(checks,2);
});
