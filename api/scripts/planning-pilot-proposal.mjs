// Proposal only. No database, directory activation, environment config or identity inference.
import {pathToFileURL} from 'node:url';
import {entityId,utcInstant} from '../.local-build/domain/types.js';
import {canonicalQuarter} from '../.local-build/domain/formulation.js';
const tenant='9c6cb0e9-1c0e-4137-ac54-6ba138984ef2';
const exact=(value,keys)=>{if(!value||typeof value!=='object'||Array.isArray(value)||Object.keys(value).sort().join(',')!==[...keys].sort().join(','))throw Error('INVALID_PILOT_PROPOSAL');};
export function preparePlanningPilot(input,now=Date.now()){
 exact(input,['tenantId','fichaId','activityId','goalId','period','validFrom','validUntil','actors']);
 if(entityId('tenant',input.tenantId)!==tenant)throw Error('INVALID_PILOT_PROPOSAL');
 const ficha=entityId('ficha',input.fichaId),activity=entityId('activity',input.activityId),goal=entityId('goal',input.goalId);
 canonicalQuarter(input.period);utcInstant(input.validFrom);utcInstant(input.validUntil);
 if(input.validFrom>=input.validUntil||Date.parse(input.validUntil)<=now||!Array.isArray(input.actors)||input.actors.length!==2)throw Error('INVALID_PILOT_PROPOSAL');
 const roles=new Set(),users=new Map(),objects=new Map();
 const bindings=input.actors.map(actor=>{
  exact(actor,['objectId','userId','role']);
  const oid=entityId('directory-object',actor.objectId),user=entityId('user',actor.userId);
  if(!['planeacion','gestor'].includes(actor.role)||roles.has(actor.role)||users.has(user)&&users.get(user)!==oid||objects.has(oid)&&objects.get(oid)!==user)throw Error('INVALID_PILOT_PROPOSAL');
  roles.add(actor.role);users.set(user,oid);objects.set(oid,user);
  return Object.freeze({tenantId:tenant,objectId:oid,userId:user,role:actor.role,fichaIds:Object.freeze([ficha]),enabled:false,validFrom:input.validFrom,validUntil:input.validUntil});
 });
 const permissions=new Map();for(const binding of bindings)for(const capability of binding.role==='gestor'?['poc:read','poc:edit-report']:['poc:read'])permissions.set(JSON.stringify([binding.userId,ficha,capability]),Object.freeze({userId:binding.userId,fichaId:ficha,capability,enabled:false,validFrom:input.validFrom,validUntil:input.validUntil}));
 return Object.freeze({scope:Object.freeze({fichaId:ficha,activityId:activity,goalId:goal,period:input.period}),bindings:Object.freeze(bindings),assignmentProposals:Object.freeze([...permissions.values()]),identitiesInstitutionallyVerified:false,planningApprovalRequired:true,existingRelationsMustBeVerified:true,activation:false});
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 try{
  if(process.argv.length===2)console.log(JSON.stringify({status:'PROPOSAL_ONLY',privateFields:['tenantId','fichaId','activityId','goalId','period','validFrom','validUntil','actors[].objectId','actors[].userId','actors[].role'],roles:['planeacion','gestor'],activation:false,sqlConnections:0,writes:0}));
  else{
   if(process.argv.length!==3||process.argv[2]!=='--stdin'||process.stdin.isTTY)throw Error();
   let raw='';for await(const chunk of process.stdin){raw+=chunk;if(Buffer.byteLength(raw)>16384)throw Error();}
   const proposal=preparePlanningPilot(JSON.parse(raw));raw='';
   console.log(JSON.stringify({status:'STRUCTURALLY_VALID_NOT_ACTIVATED',bindingCount:proposal.bindings.length,assignmentProposalCount:proposal.assignmentProposals.length,identitiesInstitutionallyVerified:false,planningApprovalRequired:true,activation:false,personalIdentifiersDisplayed:false,sqlConnections:0,writes:0}));
  }
 }catch{console.log(JSON.stringify({status:'FAILED',category:'PILOT_PROPOSAL_NOT_ACCEPTED',activation:false,personalIdentifiersDisplayed:false,writes:0}));process.exitCode=1;}
}
