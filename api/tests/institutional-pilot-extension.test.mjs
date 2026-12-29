import test from 'node:test';
import assert from 'node:assert/strict';
import {prepareInstitutionalPilot} from '../scripts/institutional-pilot-plan.mjs';
import {loadApprovedExtension,approvedExtensionDigest,extensionDigest,validateExtensionProposal,validatePrivateExtension} from '../scripts/institutional-pilot-extension.mjs';
const now=Date.parse('2026-12-16T20:30:00Z');
function fixture(){
 const start=Date.parse('2026-12-15T20:01:23.265Z');
 const captures=['11111111-1111-4111-8111-111111111111','22222222-2222-4222-8222-222222222222'].map(objectId=>({enabled:'L8E4_R01',mode:'write',tenantId:'9c6cb0e9-1c0e-4137-ac54-6ba138984ef2',objectId,validFrom:new Date(start-60000).toISOString(),validUntil:new Date(start+600000).toISOString()}));
 const originalPlan=prepareInstitutionalPilot(captures,start),p=structuredClone(loadApprovedExtension());
 p.baseApprovalDigest=originalPlan.digest;
 const runtimeConfiguration={...structuredClone(originalPlan.configuration),approvalReference:originalPlan.digest,planningWritesAuthorized:true,earlyReportingApproved:true,documentUploadsAuthorized:true};
 return {envelope:{originalPlan,runtimeConfiguration},p,d:extensionDigest(p)};
}
test('published approval is exact and rejects scope or digest changes',()=>{
 const p=loadApprovedExtension();assert.equal(extensionDigest(p),approvedExtensionDigest);
 assert.throws(()=>validateExtensionProposal({...p,sqlGrants:true},approvedExtensionDigest));
 const extra=structuredClone(p);extra.assignments.push({...extra.assignments[0],capability:'poc:admin'});
 assert.throws(()=>validateExtensionProposal(extra,extensionDigest(extra)));
});
test('renewal changes only approval and windows and preserves private original plan',()=>{
 const {envelope,p,d}=fixture(),before=structuredClone(envelope);
 const {configuration:c}=validatePrivateExtension(envelope,p,d,now);
 assert.deepEqual(envelope,before);assert.equal(c.approvalReference,d);assert.equal(c.validUntil,p.validUntil);
 const old=before.runtimeConfiguration;
 const restored={...c,approvalReference:old.approvalReference,validFrom:old.validFrom,validUntil:old.validUntil,bindings:c.bindings.map((b,i)=>({...b,validFrom:old.bindings[i].validFrom,validUntil:old.bindings[i].validUntil}))};
 assert.deepEqual(restored,old);
});
test('changed identity, role, operation, period and scope fail before SQL',()=>{
 for(const change of [c=>c.bindings[0].objectId='33333333-3333-4333-8333-333333333333',c=>c.bindings[1].role='planeacion',c=>c.draftWritesAuthorized=false,c=>c.period='2027-Q2',c=>c.activityIds.push('other'),c=>c.validUntil='2026-12-18T23:00:00Z']){
  const {envelope,p,d}=fixture();change(envelope.runtimeConfiguration);assert.throws(()=>validatePrivateExtension(envelope,p,d,now));
 }
});
test('future and expired windows and altered private plan fail closed',()=>{
 const {envelope,p,d}=fixture();
 assert.throws(()=>validatePrivateExtension(envelope,p,d,Date.parse('2026-12-16T19:00Z')));
 assert.throws(()=>validatePrivateExtension(envelope,p,d,Date.parse('2026-12-18T00:00Z')));
 envelope.originalPlan.users[0].role='sistemas';assert.throws(()=>validatePrivateExtension(envelope,p,d,now));
});
