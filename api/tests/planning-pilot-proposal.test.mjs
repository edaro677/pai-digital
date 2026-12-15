import test from 'node:test';import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';import {fileURLToPath} from 'node:url';
import {preparePlanningPilot} from '../scripts/planning-pilot-proposal.mjs';
import {ScopedPlanningAuthority} from '../.local-build/infrastructure/planningAuthority.js';
const now=Date.parse('2026-12-15T15:00:00.000Z');
const seed=()=>({tenantId:'9c6cb0e9-1c0e-4137-ac54-6ba138984ef2',fichaId:'synthetic-pilot-ficha',activityId:'synthetic-pilot-activity',goalId:'synthetic-pilot-goal',period:'2027-Q1',validFrom:'2026-12-15T14:00:00.000Z',validUntil:'2026-12-15T16:00:00.000Z',actors:[{objectId:'33333333-3333-4333-8333-333333333333',userId:'synthetic-planeacion',role:'planeacion'},{objectId:'44444444-4444-4444-8444-444444444444',userId:'synthetic-gestor',role:'gestor'}]});
test('pilot proposal is deterministic and disabled; preparing it cannot give the existing authority access',async()=>{
 const input=seed(),before=structuredClone(input),p=preparePlanningPilot(input,now);assert.deepEqual(input,before);assert.deepEqual(preparePlanningPilot(input,now),p);
 assert.equal(p.assignmentProposals.length,3);assert.equal(p.activation,false);assert.equal(p.identitiesInstitutionallyVerified,false);assert.ok(p.bindings.every(b=>b.enabled===false));
 const authority=new ScopedPlanningAuthority(input.tenantId,{find:async()=>p.bindings.filter(b=>b.objectId===input.actors[0].objectId)},{now:()=>new Date(now).toISOString()});
 assert.equal(await authority.resolve({tenantId:input.tenantId,objectId:input.actors[0].objectId,expiresAt:input.validUntil},input.fichaId),null);
 assert.deepEqual(p.assignmentProposals.filter(a=>a.userId===input.actors[0].userId).map(a=>a.capability),['poc:read']);
});
test('pilot rejects alias/email/token claims, Systems role, wrong tenant, scope wildcard, expired windows and conflicting identity mappings',()=>{
 const patches=[x=>x.email='private@example.invalid',x=>x.actors[0].email='private@example.invalid',x=>x.actors[0].role='sistemas',x=>x.tenantId='11111111-1111-4111-8111-111111111111',x=>x.fichaId='*',x=>x.validUntil=x.validFrom,x=>x.validUntil='2026-12-15T14:30:00.000Z',x=>x.actors[1].objectId=x.actors[0].objectId,x=>x.actors[1].role='planeacion',x=>x.period='2027-Q5'];
 for(const patch of patches){const x=seed();patch(x);assert.throws(()=>preparePlanningPilot(x,now));}
});
test('private stdin validation prints only structural counts and never echoes private proposal values',()=>{
 const input=seed();input.validFrom=new Date(Date.now()-60000).toISOString();input.validUntil=new Date(Date.now()+60000).toISOString();
 for(const valid of [true,false]){const candidate=structuredClone(input);if(!valid)candidate.secret='synthetic-private-value';
  const result=spawnSync(process.execPath,[fileURLToPath(new URL('../scripts/planning-pilot-proposal.mjs',import.meta.url)),'--stdin'],{input:JSON.stringify(candidate),encoding:'utf8',timeout:5000,windowsHide:true});
  assert.equal(result.status,valid?0:1);const body=JSON.parse(result.stdout);assert.equal(body.activation,false);assert.equal(body.writes,0);
  for(const value of [input.actors[0].objectId,input.actors[0].userId,input.fichaId,'synthetic-private-value'])assert.ok(!(result.stdout+result.stderr).includes(value));
 }
});
