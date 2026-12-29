// Approved operational renewal only. No SQL, credentials, capture or provisioning here.
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {verifyInstitutionalPilotPlan} from './institutional-pilot-plan.mjs';
export const approvedExtensionDigest='8cede038951490795d797018619aaffcdf95611440495b17d65a924ad24184e9';
export const extensionDigest=value=>createHash('sha256').update(JSON.stringify(value),'utf8').digest('hex');
const canonical=value=>JSON.stringify(value,(_k,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).sort(([a],[b])=>a.localeCompare(b))):v);
export function validateExtensionProposal(p,digest){
 if(!p||extensionDigest(p)!==digest||p.revision!=='PILOT_EXTENSION_20261217_R1'||p.instance!=='PAIPOC'||p.database!=='pai_poc_dev'||p.baselineRows!==27||p.expectedRowsAfter!==30||p.baselineDigest!=='5397d9122857812e8dbc1276ce56106c3a1788d0be60b22dd1653404cf1c3437'||p.fichaId!=='pilot-2027-t1-ficha'||p.period!=='2027-Q1'||p.validFrom!=='2026-12-16T20:00:00.000Z'||p.validUntil!=='2026-12-17T23:00:00.000Z'||p.preserveExistingRows!==true||!['newIdentities','newInstitutionalRoles','sqlGrants','graphPermissions','entraChanges','submissionEnabled','automaticCleanup'].every(k=>p[k]===false))throw Error('EXTENSION_APPROVAL_MISMATCH');
 const expected=[['planeacion-read','planeacion','poc:read'],['gestor-read','gestor','poc:read'],['gestor-edit','gestor','poc:edit-report']].map(([suffix,user,capability])=>({id:'pilot-2027-t1-ext17-'+suffix,userId:'pilot-2027-t1-'+user,capability}));
 if(canonical(p.assignments)!==canonical(expected))throw Error('EXTENSION_SCOPE_MISMATCH');
 return p;
}
export function loadApprovedExtension(){
 const report=readFileSync(new URL('../Aceptacion_Piloto_20261217.md',import.meta.url),'utf8'),block=report.match(/```json\s*([\s\S]*?)```/);
 if(!block)throw Error('EXTENSION_MANIFEST_MISSING');
 return validateExtensionProposal(JSON.parse(block[1]),approvedExtensionDigest);
}
export function validatePrivateExtension(envelope,proposal,digest,now=Date.now()){
 validateExtensionProposal(proposal,digest);
 if(!envelope||Object.keys(envelope).sort().join(',')!=='originalPlan,runtimeConfiguration')throw Error('PRIVATE_EXTENSION_SHAPE');
 const {originalPlan,runtimeConfiguration}=envelope;
 verifyInstitutionalPilotPlan(originalPlan,now);
 if(originalPlan.digest!==proposal.baseApprovalDigest||Date.parse(proposal.validUntil)<=now||Date.parse(proposal.validFrom)>now||Date.parse(proposal.validUntil)-Date.parse(proposal.validFrom)>48*3600000+60000)throw Error('PRIVATE_EXTENSION_APPROVAL');
 const expected={...originalPlan.configuration,approvalReference:proposal.baseApprovalDigest,planningWritesAuthorized:true,earlyReportingApproved:true,documentUploadsAuthorized:true};
 if(canonical(expected)!==canonical(runtimeConfiguration))throw Error('PRIVATE_RUNTIME_CHANGED');
 const configuration=structuredClone(runtimeConfiguration);
 configuration.approvalReference=digest;configuration.validFrom=proposal.validFrom;configuration.validUntil=proposal.validUntil;
 configuration.bindings=configuration.bindings.map(binding=>({...binding,validFrom:proposal.validFrom,validUntil:proposal.validUntil}));
 return {status:'OK',stage:'PRIVATE_EXTENSION_VALIDATED',proposalDigest:digest,configuration};
}
async function main(){try{
 if(process.argv.length!==3||!['--public','--validate-private'].includes(process.argv[2]))throw Error();
 const proposal=loadApprovedExtension();
 if(process.argv[2]==='--public'){console.log(JSON.stringify(proposal));return;}
 if(process.stdin.isTTY)throw Error();let raw='';for await(const chunk of process.stdin){raw+=chunk;if(Buffer.byteLength(raw)>65536)throw Error();}
 const result=validatePrivateExtension(JSON.parse(raw),proposal,approvedExtensionDigest);raw='';
 // Private output is consumed by the ACL-protected coordinator, never printed by it.
 console.log(JSON.stringify(result));
}catch{console.log(JSON.stringify({status:'FAILED',stage:'PRIVATE_EXTENSION_VALIDATION',category:'EXTENSION_NOT_CONFIRMED',personalIdentifiersDisplayed:false,writes:0}));process.exitCode=1;}}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await main();
