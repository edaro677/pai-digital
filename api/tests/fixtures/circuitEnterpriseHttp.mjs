import {enterpriseFixture} from './circuitEnterprise.mjs';
import {createCircuitIntegratedApplication} from '../../.local-build/composition/institutionalCircuit.js';
import {createEntraIdentityValidator} from '../../.local-build/infrastructure/identity/validator.js';
import {SignJWT,generateKeyPair} from 'jose';
export async function enterpriseHttpFixture(){
 const h=await enterpriseFixture(),key=await generateKeyPair('RS256'),scope=structuredClone(h.scope),policy=h.state().policies[h.fichaId+'|2027'][0];
 const tenant=scope.tenantId,audience='22222222-2222-4222-8222-222222222222',client='44444444-4444-4444-8444-444444444444',issuer='https://login.microsoftonline.com/'+tenant+'/v2.0';
 Object.assign(scope,{issuer,audience,clientIds:[client],requiredScope:'poc.access'});
 const validator=createEntraIdentityValidator({tenantId:tenant,audience,requiredScope:'poc.access',allowedClientIds:[client],tokenVersion:'2.0',clockToleranceSeconds:0,metadataUrl:'https://login.microsoftonline.com/'+tenant+'/v2.0/.well-known/openid-configuration',jwksUrl:'https://login.microsoftonline.com/'+tenant+'/discovery/v2.0/keys'},{clock:h.clock,keyProvider:{resolve:async kid=>{if(kid!=='enterprise-test-key')throw Error();return key.publicKey;}}});
 const activation={mode:'approved',reference:'TEST-ONLY-NOT-INSTITUTIONAL',scopeFingerprint:h.tools.fingerprint(h.domain.canonical(scope)),policyFingerprint:h.tools.fingerprint(h.domain.canonical(policy))};
 const readiness={schema:'0005-circuit-v2',schemaVerified:true,permissionsVerified:true,auditVerified:true,documentsVerified:true,adapter:'sql-server',approvalReference:activation.reference,scopeFingerprint:activation.scopeFingerprint,ratifiedPolicyFingerprint:activation.policyFingerprint,validFrom:scope.window.from,validUntil:scope.window.until};
 const authority={resolve:async()=>({scope,policy,readiness})},dependencies={identity:validator,authority,runner:h.runner,clock:h.clock,tools:h.tools,documents:h.documents,source:h.source},app=createCircuitIntegratedApplication(dependencies,()=>({handle:async()=>({status:404})}),activation);
 const token=async(role='gestor',overrides={})=>new SignJWT({tid:tenant,oid:scope.bindings.find(b=>b.role===role).objectId,iss:issuer,aud:audience,azp:client,ver:'2.0',scp:'poc.access',nbf:Math.floor(Date.parse(h.clock.now())/1000)-60,exp:Math.floor(Date.parse(h.clock.now())/1000)+3600,...overrides}).setProtectedHeader({alg:'RS256',kid:'enterprise-test-key',typ:'JWT'}).sign(key.privateKey);
 return{...h,scope,policy,activation,readiness,dependencies,app,token,base:'/api/poc/circuit/fichas/'+h.fichaId+'/periodos/2027-Q1'};
}
