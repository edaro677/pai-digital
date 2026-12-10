// No network/SQL. Real application handlers, memory UoW, identity/OS doubles.
import {HttpRequest} from '@azure/functions';
import {prepareDraftTrial,draftScope as p} from '../../.local-build/composition/localDraftTrial.js';
import {createApplicationHandlers} from '../../.local-build/composition/queries.js';
import {FichaAuthorizationService} from '../../.local-build/application/authorization/service.js';
import {MemoryUnitOfWork} from '../../.local-build/infrastructure/memory/unitOfWork.js';
import {reportTools} from '../../.local-build/infrastructure/reportTools.js';
import {AuthenticationError} from '../../.local-build/infrastructure/identity/errors.js';
export const privateConfig=()=>({enabled:p.enabled,tenantId:p.tenantId,objectId:'33333333-3333-4333-8333-333333333333',validFrom:'1999-12-31T23:59:00.000Z',validUntil:'2000-01-01T00:30:00.000Z'});
export function harness({authorized=true,change=()=>{},decorate=c=>c,reportId}={}){
 const cfg={...privateConfig(),...(reportId?{reportId}:{})};let now='2000-01-01T00:00:00.000Z',counter=0;
 const clock={now:()=>now},v='valid-opaque-version';
 const seed={users:[{id:p.userId,tenantId:p.tenantId,directoryObjectId:cfg.objectId,alias:'Usuario de ensayo B8',enabled:true,version:v}],
  dependencies:[{id:p.dependencyId,label:'Dependencia sintetica B8',version:v}],
  fichas:[{id:p.fichaId,dependencyId:p.dependencyId,cycleLabel:'Ciclo sintetico B8',version:v},{id:p.deniedFichaId,dependencyId:p.dependencyId,cycleLabel:'Ciclo sintetico B8 negativo',version:v}],
  activities:[{id:p.activityId,fichaId:p.fichaId,description:'Actividad sintetica B8: á 😀',version:v}],
  assignments:[['poc:read',p.readAssignment],['poc:edit-report',p.editAssignment]].map(([capability,id])=>({id,userId:p.userId,fichaId:p.fichaId,capability,enabled:true,validFrom:cfg.validFrom,validUntil:cfg.validUntil,version:v}))};
 change(seed);const memory=new MemoryUnitOfWork(seed),ids=[];
 const work={runAtomic:callback=>memory.runAtomic(c=>callback(decorate(c)))};
 const principal={tenantId:p.tenantId,objectId:cfg.objectId,audience:p.audience,clientId:'44444444-4444-4444-8444-444444444444',scopes:['access_as_user']};
 const original={async validateAuthorization(value){if(value!=='Bearer test-only')throw new AuthenticationError();return principal;}};
 let checks=0;
 const compose=(bound=cfg)=>{
  const guard=prepareDraftTrial(JSON.stringify(bound),clock,{executionAuthorized:()=>authorized,assertHost:()=>{checks++;}});
  const identity=guard.restrictIdentity(original);
  const tools={...reportTools,id:kind=>{const id='b8-test-'+kind+'-'+(++counter);ids.push({kind,id});return id;}};
  const handlers=createApplicationHandlers(identity,work,new FichaAuthorizationService(p.tenantId,clock,guard.validity),clock,tools);
  return {guard,identity,handlers};
 };
 let composed=compose();
 const dispatch=async(operation,{method=operation==='create'?'POST':operation==='update'?'PATCH':'GET',body,key=operation==='create'?p.createKey:p.updateKey,id,credential='Bearer test-only'}={})=>{
  const name={create:'createReport',update:'updateReport',get:'getReport',ficha:'ficha'}[operation]??'submitReport';
  const req=new HttpRequest({method,url:'http://127.0.0.1:7071/api/poc/test',params:operation==='create'?{activityId:id??p.activityId}:operation==='ficha'?{fichaId:id??p.fichaId}:{reportId:id},
   headers:{...(credential?{authorization:credential}:{}),...(method==='GET'?{}:{'content-type':'application/json','idempotency-key':key})},
   ...(body===undefined?{}:{body:{string:JSON.stringify(body)}})});
  return composed.guard.wrap(composed.handlers[name],composed.identity,['create','update','get','ficha'].includes(operation)?operation:'deny')(req);
 };
 const snapshot=async()=>memory.runAtomic(async c=>{
  const reports=ids.filter(x=>x.kind==='report');const audit=ids.filter(x=>x.kind==='audit-event');
  const idem=[];for(const [operation,key] of [['poc:create-report',p.createKey],['poc:update-report',p.updateKey],['poc:update-report',p.staleKey]]){const r=await c.idempotency.findByScope({actorId:p.userId,operation,key});if(r)idem.push(r);}
  return {...structuredClone(seed),reports:(await Promise.all(reports.map(x=>c.reports.findById(x.id)))).filter(Boolean),audit:(await Promise.all(audit.map(x=>c.audit.findById(x.id)))).filter(Boolean),idempotency:idem};
 });
 return {cfg,seed,memory,principal,dispatch,snapshot,get checks(){return checks;},recompose:id=>{composed=compose({...cfg,reportId:id});},advance:()=>{now='2000-01-01T00:00:01.000Z';},expire:()=>{now=cfg.validUntil;}};
}
