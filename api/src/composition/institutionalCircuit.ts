import {readJson} from '../http/reportes.js';
import {SqlUnitOfWork} from '../infrastructure/sql/unitOfWork.js';
import {HttpRequest} from '@azure/functions';
import type {HttpResponseInit} from '@azure/functions';
import type {IdentityValidator} from '../application/ports/identity.js';
import type {CircuitActivationRequest,CircuitEnterpriseAuthority} from '../application/ports/circuitEnterprise.js';
import type {CircuitDocumentVerifier} from '../application/ports/circuit.js';
import type {Clock} from '../application/ports/clock.js';
import type {ReportTools} from '../application/ports/reportTools.js';
import type {SqlSessionRunner} from '../infrastructure/sql/session.js';
import {SqlCircuitUnitOfWork} from '../infrastructure/circuit/sqlUnitOfWork.js';
import type {CircuitSqlSourcePort} from '../infrastructure/circuit/sqlUnitOfWork.js';
import {QuarterlyCircuitService} from '../application/planning/quarterlyCircuit.js';
import {requireCircuitActivation} from '../application/planning/circuitActivation.js';
import {CircuitError,within,roleCeilings,canonical} from '../domain/quarterlyCircuit.js';
import {createCircuitHandler,circuitFailure} from '../http/quarterlyCircuit.js';
export interface InstitutionalCircuitDependencies {identity:IdentityValidator;authority:CircuitEnterpriseAuthority;runner:SqlSessionRunner;clock:Clock;tools:ReportTools;documents:CircuitDocumentVerifier;source?:CircuitSqlSourcePort}
/** Prepared composition only: no startup registration, native driver, environment activation,
 * synthetic profile, identity substitution or memory fallback. */
function buildInstitutionalCircuit(deps:InstitutionalCircuitDependencies,activation?:CircuitActivationRequest){
 const response=(status:number,data:unknown):HttpResponseInit=>({status,jsonBody:data,headers:{'Content-Type':'application/json','Cache-Control':'no-store'}});
 return Object.freeze({enabledByDefault:false as const,async handle(request:HttpRequest):Promise<HttpResponseInit>{
  if(!activation||activation.mode!=='approved')return response(403,{error:{code:'CIRCUIT_DISABLED',message:'El circuito institucional no está habilitado.'}});
  let principal;try{principal=await deps.identity.validateAuthorization(request.headers.get('authorization'));}catch{return response(401,{error:{code:'IDENTITY_REQUIRED'}});}
  try{
   const url=new URL(request.url),match=/^\/api\/poc\/circuit\/fichas\/([A-Za-z0-9._-]{1,64})\/periodos\/((?:202[7-9]|203[0-6])-Q[1-4])(\/.*)?$/.exec(url.pathname);if(!match||url.search)throw new CircuitError('INVALID');
   const partition={fichaId:match[1]!,period:match[2]!},proof=await deps.authority.resolve(principal,partition);
   if(deps.tools.fingerprint(canonical(proof.scope))!==proof.readiness.scopeFingerprint||deps.tools.fingerprint(canonical(proof.policy))!==proof.readiness.ratifiedPolicyFingerprint)throw new CircuitError('DISABLED');
   const assertActive=()=>{requireCircuitActivation(activation,proof.readiness,deps.clock.now());const b=proof.scope.bindings.find(b=>b.objectId===principal!.objectId);if(!b||principal!.tenantId!==proof.scope.tenantId||principal!.issuer!==proof.scope.issuer||principal!.audience!==proof.scope.audience||!proof.scope.clientIds.includes(principal!.clientId)||!principal!.scopes.includes(proof.scope.requiredScope)||!b.fichaIds.includes(partition.fichaId)||!b.years.includes(Number(partition.period.slice(0,4)))||!b.quarters.includes(Number(partition.period.slice(-1)))||!b.capabilities.includes('read')||!proof.policy.capabilities[b.role].includes('read')||!within(deps.clock.now(),b.window)||!within(deps.clock.now(),proof.scope.window)||principal!.expiresAt<=deps.clock.now())throw new CircuitError('DENIED');};assertActive();
   const work=new SqlCircuitUnitOfWork(deps.runner,partition,deps.source,assertActive),service=new QuarterlyCircuitService(work,proof.scope,deps.clock,deps.tools,deps.documents,{simulationOnly:false}),base=url.pathname.slice(0,url.pathname.length-(match[3]?.length??0));
   if(request.method==='GET'&&match[3]==='/bootstrap'){
    const data=await work.runAtomic(async d=>d.sources[partition.fichaId+'|'+partition.period]);if(!data)throw new CircuitError('NOT_FOUND');
    const actor=proof.scope.bindings.find(b=>b.objectId===principal!.objectId)!;
    // Ratified policy changes use a separate controlled ratification procedure, never this HTTP path.
    return response(200,{data:{simulationOnly:false,actor:{role:actor.role,label:actor.label},roles:[],capabilities:roleCeilings,reviewers:proof.scope.bindings.filter(b=>proof.policy.reviewers.includes(b.userId)).map(b=>({id:b.userId,label:b.label})),fichas:[{id:data.fichaId,label:data.fichaLabel}],periods:[partition.period],serverTime:deps.clock.now(),persistence:'sql-server',realSystemEnabled:true,documentUploadsAvailable:false,policyEditingAvailable:false}});
   }
   if(request.method==='GET'&&match[3]==='/dashboard')return response(200,{data:{reports:await service.list(principal),annual:null,processIsNotCompliance:true,simulationOnly:false}});
   if(request.method==='POST'){
    // Preserve the original bounded controller parser and avoid consuming its request stream twice.
    const clone=await readJson(request.clone()) as {command?:{action?:string}};
    if(clone?.command?.action==='configure')throw new CircuitError('DISABLED');
   }
   const handler=createCircuitHandler({validateAuthorization:async raw=>deps.identity.validateAuthorization(raw)},service,base);
   const result=await handler(request);
   if(result.status===200&&result.jsonBody&&typeof result.jsonBody==='object'&&'data'in result.jsonBody){const body=result.jsonBody as {data:{allowedActions?:string[]}};if(body.data?.allowedActions)body.data.allowedActions=body.data.allowedActions.filter(a=>!['configure','attach','replace-evidence'].includes(a));}
   return result;
  }catch(error){return circuitFailure(error);}
 }});
}

/** Only integration entry point for a future controlled host. The caller supplies its
 * existing institutional composition factory, which receives this protected SQL work. */
export function createCircuitIntegratedApplication(deps:InstitutionalCircuitDependencies,legacyFactory:(work:SqlUnitOfWork)=>{handle(request:HttpRequest):Promise<HttpResponseInit>},activation?:CircuitActivationRequest){
 const work=new SqlUnitOfWork(deps.runner,{progress:true,formulation:true,autonomy:true,circuitProtected:true});
 const legacy=legacyFactory(work),circuit=buildInstitutionalCircuit(deps,activation);
 return Object.freeze({async handle(request:HttpRequest){
  if(new URL(request.url).pathname.startsWith('/api/poc/circuit/'))return circuit.handle(request);
  const result=await legacy.handle(request);
  if(activation?.mode==='approved'&&request.method==='GET'&&new URL(request.url).pathname==='/api/poc/session'&&result.status===200&&result.jsonBody){
   const body=result.jsonBody as {data:{circuitAvailable?:boolean;circuitSessionKey?:string;circuitContexts?:{fichaId:string;periods:string[]}[];period:string;permissions:{fichaId:string;canRead:boolean}[]}};
   const principal=await deps.identity.validateAuthorization(request.headers.get('authorization')),contexts:{fichaId:string;periods:string[]}[]=[];
   for(const row of (Array.isArray(body.data.permissions)?body.data.permissions:[]).filter(p=>p.canRead).slice(0,50)){
    try{const year=Number(body.data.period.slice(0,4)),p=await deps.authority.resolve(principal,{fichaId:row.fichaId,period:year+'-Q1'});requireCircuitActivation(activation,p.readiness,deps.clock.now());
     const b=p.scope.bindings.find(b=>b.objectId===principal.objectId);
     if(b?.fichaIds.includes(row.fichaId)&&b.years.includes(year)&&b.capabilities.includes('read')&&within(deps.clock.now(),b.window)&&within(deps.clock.now(),p.scope.window)&&deps.tools.fingerprint(canonical(p.scope))===p.readiness.scopeFingerprint&&deps.tools.fingerprint(canonical(p.policy))===p.readiness.ratifiedPolicyFingerprint){const periods=b.quarters.map(q=>year+'-Q'+q).filter(period=>Boolean(p.policy.reporting[period]));if(periods.length)contexts.push({fichaId:row.fichaId,periods});}
    }catch{}
   }
   body.data.circuitAvailable=contexts.length>0;body.data.circuitContexts=contexts;body.data.circuitSessionKey=deps.tools.fingerprint(canonical([principal.tenantId,principal.objectId,principal.clientId]));
  }
  return result;
 },institutionalCircuitActiveByDefault:false as const});
}

/** Inspection-only factory cannot activate standalone, preventing a new circuit host from
 * accidentally leaving an existing unprotected writer beside it. */
export function createInstitutionalCircuit(deps:InstitutionalCircuitDependencies){return buildInstitutionalCircuit(deps);}
