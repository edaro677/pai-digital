import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import ts from 'typescript';
// Compile only the changed source in memory; do not replace the running API build.
const sourceUrl=new URL('../src/application/planning/autonomy.ts',import.meta.url);
const builtUrl=new URL('../.local-build/application/planning/autonomy.js',import.meta.url);
let code=ts.transpileModule(await readFile(sourceUrl,'utf8'),{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;
code=code.replace(/from\s*(['"])(\.[^'"]+)\1/g,(_match,_quote,path)=>'from '+JSON.stringify(new URL(path,builtUrl).href));
const {AutonomyPolicy,AutonomyFichaAuthorization}=await import('data:text/javascript;base64,'+Buffer.from(code).toString('base64'));
const globalFrom='2026-12-29T08:00:00.000Z',globalUntil='2026-12-30T23:00:00.000Z';
function arrange(capability,from,until,now='2026-12-29T14:00:00.000Z',admin=false){
 let at=now;
 const tenant='11111111-1111-4111-8111-111111111111',adminOid='22222222-2222-4222-8222-222222222222',managerOid='33333333-3333-4333-8333-333333333333';
 const config={approvalReference:'a'.repeat(64),tenantId:tenant,namespace:'autotest',years:[2027],validFrom:globalFrom,validUntil:globalUntil,administrators:[{userId:'scope-admin',objectId:adminOid,dependencyIds:['scope-dep']}],managers:[{userId:'scope-manager',objectId:managerOid}]};
 const user={id:admin?'scope-admin':'scope-manager',tenantId:tenant,directoryObjectId:admin?adminOid:managerOid,enabled:true};
 const ficha={id:'autotest-ficha',dependencyId:'scope-dep',cycleLabel:'Focused authorization test',version:'test-version'};
 const assignments=[{id:'assignment-test',userId:user.id,fichaId:ficha.id,capability,enabled:true,validFrom:from,validUntil:until,version:'test-version'}];
 const context={users:{findByIdentity:async(t,o)=>t===tenant&&o===user.directoryObjectId?user:null},fichas:{findById:async id=>id===ficha.id?ficha:null},assignments:{listByUserAndFicha:async()=>structuredClone(assignments)},autonomy:{getScope:async id=>id===ficha.id?{fichaId:ficha.id,year:2027,createdBy:'scope-admin',approvalReference:config.approvalReference,validFrom:globalFrom,validUntil:globalUntil}:null},formulation:{}};
 const access=new AutonomyFichaAuthorization(new AutonomyPolicy(config,{now:()=>at}));
 const identity={tenantId:tenant,objectId:user.directoryObjectId,expiresAt:'2027-01-01T00:00:00.000Z'};
 return {assignments,time:value=>at=value,decide:()=>access.decide(context,identity,ficha.id,capability)};
}
const scenarios=[
 ['vigente',globalFrom,globalUntil,'2026-12-29T14:00:00.000Z',true],
 ['futura','2026-12-29T15:00:00.000Z','2026-12-29T17:00:00.000Z','2026-12-29T14:00:00.000Z',false],
 ['vencida','2026-12-29T10:00:00.000Z','2026-12-29T13:00:00.000Z','2026-12-29T14:00:00.000Z',false],
 ['ventana menor antes del inicio','2026-12-29T14:00:00.000Z','2026-12-29T15:00:00.000Z','2026-12-29T13:59:59.999Z',false],
 ['ventana menor inicio inclusivo','2026-12-29T14:00:00.000Z','2026-12-29T15:00:00.000Z','2026-12-29T14:00:00.000Z',true],
 ['ventana menor vigente','2026-12-29T14:00:00.000Z','2026-12-29T15:00:00.000Z','2026-12-29T14:30:00.000Z',true],
 ['ventana menor vencimiento exclusivo','2026-12-29T14:00:00.000Z','2026-12-29T15:00:00.000Z','2026-12-29T15:00:00.000Z',false],
 ['ventana global futura','2026-12-28T00:00:00.000Z','2027-01-01T00:00:00.000Z','2026-12-29T07:59:59.999Z',false],
 ['ventana global vencida','2026-12-28T00:00:00.000Z','2027-01-01T00:00:00.000Z',globalUntil,false],
];
for(const capability of ['poc:read','poc:edit-report']){
 for(const [name,from,until,at,expected] of scenarios)test(capability+': '+name,async()=>{
  const h=arrange(capability,from,until,at),before=structuredClone(h.assignments);
  assert.equal((await h.decide()).allowed,expected);assert.deepEqual(h.assignments,before);
 });
 test(capability+': sin fin individual sigue limitada por la ventana global',async()=>{
  const h=arrange(capability,globalFrom,null);assert.equal((await h.decide()).allowed,true);
  h.time(globalUntil);assert.equal((await h.decide()).allowed,false);
 });
 test(capability+': asignaciones futuras o vencidas no sustituyen una vigente',async()=>{
  const h=arrange(capability,globalFrom,'2026-12-29T13:00:00.000Z');
  h.assignments.push({...h.assignments[0],id:'future',validFrom:'2026-12-29T15:00:00.000Z',validUntil:globalUntil});
  assert.equal((await h.decide()).allowed,false);
  h.assignments.push({...h.assignments[0],id:'current',validFrom:'2026-12-29T13:00:00.000Z',validUntil:'2026-12-29T15:00:00.000Z'});
  assert.equal((await h.decide()).allowed,true);
 });
}
test('Planeacion no conserva lectura fuera de su intervalo individual',async()=>{
 const h=arrange('poc:read',globalFrom,'2026-12-29T15:00:00.000Z',undefined,true);
 assert.equal((await h.decide()).allowed,true);h.time('2026-12-29T15:00:00.000Z');assert.equal((await h.decide()).allowed,false);
});