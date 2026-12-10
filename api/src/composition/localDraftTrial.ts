import type {HttpRequest,HttpResponseInit} from '@azure/functions';
import type {AssignmentValidityPolicy} from '../application/authorization/service.js';
import type {Clock} from '../application/ports/clock.js';
import type {IdentityValidator} from '../application/ports/identity.js';
import type {UnitOfWork,TransactionContext} from '../application/ports/unitOfWork.js';
import {AccessDeniedError,InvalidValueError} from '../domain/errors.js';
import {entityId,version} from '../domain/types.js';
import {AuthenticationError} from '../infrastructure/identity/errors.js';
import {readJson,RequestError} from '../http/reportes.js';
import {assertReadTrialHostAsync,validateReadTrial} from './localReadTrial.js';

/** B9 opt-in composition only; default constructor still denies dispatch. */
export const draftScope=Object.freeze({
  enabled:'B8_DRAFT_PREPARED',tenantId:'9c6cb0e9-1c0e-4137-ac54-6ba138984ef2',audience:'aca30f77-872a-4cc5-a540-0a7547d95f53',
  userId:'b8-20261028-r01-user',dependencyId:'b8-20261028-r01-dep',fichaId:'b8-20261028-r01-ficha',deniedFichaId:'b8-20261028-r01-denied',
  activityId:'b8-20261028-r01-activity',readAssignment:'b8-20261028-r01-read',editAssignment:'b8-20261028-r01-edit',
  period:'b8-periodo-sintetico',createKey:'b8:20261028:r01:create',updateKey:'b8:20261028:r01:update',staleKey:'b8:20261028:r01:stale',
  create:Object.freeze({quantity:'9007199254740993.000100',narrative:'Borrador sintético B8: á 😀 漢字'}),
  update:Object.freeze({quantity:'9007199254740993.000200',narrative:'Borrador sintético B8 modificado: á 😀 漢字'}),
});
type Handler=(request:HttpRequest)=>Promise<HttpResponseInit>|HttpResponseInit;
type Operation='create'|'update'|'get'|'fichas'|'ficha'|'activities'|'reports'|'deny';
export interface DraftTrialConfiguration {readonly enabled:'B8_DRAFT_PREPARED';readonly tenantId:string;readonly objectId:string;readonly validFrom:string;readonly validUntil:string;readonly reportId?:string;readonly createdVersion?:string}
export interface DraftTrialChecks {
  /** Trusted composition only. Default false; a selector cannot bypass host/JWT/assignment checks. */
  readonly executionAuthorized?:()=>boolean;
  readonly assertHost?:()=>void|Promise<void>;
}
const deny=():never=>{throw new AccessDeniedError();};
export function validateDraftTrial(value:unknown,clock:Clock):Readonly<DraftTrialConfiguration>{
 if(!value||typeof value!=='object'||Array.isArray(value))return deny();
 const v=value as Record<string,unknown>;
 if(v.enabled!==draftScope.enabled||Object.keys(v).some(k=>!['enabled','tenantId','objectId','validFrom','validUntil','reportId','createdVersion'].includes(k)))return deny();
 validateReadTrial({enabled:'B6_READ_R01',tenantId:v.tenantId,objectId:v.objectId,validFrom:v.validFrom,validUntil:v.validUntil},clock);
 if(v.reportId!==undefined){if(typeof v.reportId!=='string')return deny();entityId('report',v.reportId);}
 if(v.createdVersion!==undefined&&(v.reportId===undefined||typeof v.createdVersion!=='string'||!/^rv1:[0-9a-f]{16}$/.test(v.createdVersion)))return deny();
 return Object.freeze({...v}) as unknown as DraftTrialConfiguration;
}
const error=(status:number):HttpResponseInit=>({status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...(status===401?{'WWW-Authenticate':'Bearer'}:{})},jsonBody:{error:{code:status===401?'UNAUTHENTICATED':status===404?'NOT_FOUND':status===400?'INVALID_REQUEST':status===413?'PAYLOAD_TOO_LARGE':status===415?'UNSUPPORTED_MEDIA_TYPE':'INTERNAL_ERROR',message:'Operación no disponible.'}}});
export function prepareDraftTrial(raw:string,clock:Clock,checks:DraftTrialChecks={}){
 if(raw.length>2048)return deny();
 let value:unknown;try{value=JSON.parse(raw);}catch{return deny();}
 const config=validateDraftTrial(value,clock);
 let reportId=config.reportId;
 let createdVersion=config.createdVersion;
 let updatedInThisRun=false;
 const live=()=>{if(!(config.validFrom<clock.now()&&clock.now()<config.validUntil))deny();};
 const host=checks.assertHost??(async()=>{if(process.env.PAI_B6_READ_TRIAL)deny();await assertReadTrialHostAsync();});
 const validity:AssignmentValidityPolicy=Object.freeze({isApplicable(a:Parameters<AssignmentValidityPolicy['isApplicable']>[0],at:Parameters<AssignmentValidityPolicy['isApplicable']>[1]){
  const id=a.capability==='poc:read'?draftScope.readAssignment:a.capability==='poc:edit-report'?draftScope.editAssignment:null;
  return a.id===id&&a.userId===draftScope.userId&&a.fichaId===draftScope.fichaId&&a.enabled===true
    &&a.validFrom===config.validFrom&&a.validUntil===config.validUntil&&config.validFrom<at&&at<config.validUntil;
 }});
 const restrictIdentity=(original:IdentityValidator):IdentityValidator=>Object.freeze({async validateAuthorization(bearer:Parameters<IdentityValidator['validateAuthorization']>[0]){
  const identity=await original.validateAuthorization(bearer);live();
  if(identity.tenantId!==config.tenantId||identity.objectId!==config.objectId||identity.audience!==draftScope.audience||!identity.scopes.includes('access_as_user'))deny();
  return identity;
 }});
 return Object.freeze({validity,restrictIdentity,
  observe(work:UnitOfWork):UnitOfWork{
   const emit=(event:Record<string,unknown>)=>{try{console.log(JSON.stringify({probe:'B9_DRAFT_SQL',...event}));}catch{}};
   return Object.freeze({async runAtomic<Result>(callback:(context:TransactionContext)=>Promise<Result>){
    try{const result=await work.runAtomic(async context=>{
     emit({stage:'UOW_ENTER',adapter:work.constructor.name});
     const observed=Object.fromEntries(Object.entries(context).map(([name,object])=>[name,object&&new Proxy(Object.create(null),{get(_target,key){
      const member=Reflect.get(object,key);if(typeof member!=='function')return member;
       return async(...args:unknown[])=>{
        try{const value:unknown=await Reflect.apply(member,object,args);emit({stage:'OPERATION',operation:name+'.'+String(key),result:'ok',rowCount:Array.isArray(value)?value.length:value===null?0:1});return value;}
        catch(failure){emit({stage:'OPERATION_REJECTED',operation:name+'.'+String(key)});throw failure;}
       };
     }})])) as unknown as TransactionContext;
     return callback(observed);
    });emit({stage:'ATOMIC_COMPLETED'});return result;
    }catch(failure){
     // Closed projection only; preserve the original sanitized failure for HTTP.
     let category: string | null = null;
     try {
      const code=(failure as {code?:unknown})?.code;
      if(typeof code==='string'&&['SQL_CONNECT_FAILED','SQL_BEGIN_FAILED','SQL_QUERY_FAILED',
       'SQL_WORK_FAILED','SQL_ROLLBACK_FAILED','SQL_CLOSE_FAILED','SQL_COMMIT_OUTCOME_UNKNOWN',
       'SQL_SESSION_BUSY','SQL_SESSION_PENDING','SQL_SESSION_NESTED'].includes(code))category=code;
     }catch{ /* Never let diagnostics change the outcome. */ }
     emit({stage:'ATOMIC_REJECTED',category});throw failure;
    }
   }});
  },
  wrap(handler:Handler,identity:IdentityValidator,operation:Operation):Handler{return async request=>{
   let dispatched=false;
   try{
    await identity.validateAuthorization(request.headers.get('authorization'));live();
    if(checks.executionAuthorized?.()!==true)return error(404);
    await host();live(); // Fresh result per request, before application/UoW dispatch.
    if(checks.executionAuthorized?.()!==true)return error(404);
    if(operation==='deny')return error(404);
    if(operation==='create'||operation==='update'){
     const create=operation==='create';
     if(request.method!==(create?'POST':'PATCH')||request.query.size!==0
       ||(create?request.params.activityId!==draftScope.activityId:!reportId||request.params.reportId!==reportId))return error(404);
     const key=request.headers.get('idempotency-key');
     if(create?key!==draftScope.createKey:key!==draftScope.updateKey&&key!==draftScope.staleKey)return error(404);
     if(key===draftScope.staleKey&&!updatedInThisRun)return error(404);
     const body=await readJson(request.clone());const expected=create?draftScope.create:draftScope.update;
     if(Object.keys(body).length!==3||body.quantity!==expected.quantity||body.narrative!==expected.narrative
       ||(create?body.period!==draftScope.period:typeof body.expectedVersion!=='string'))return error(400);
     if(!create)version(body.expectedVersion as string); // Opaque valid tokens go to optimistic concurrency, not a SQL-only codec.
     if(key===draftScope.staleKey&&body.expectedVersion!==createdVersion)return error(400);
    }else{
     if(request.method!=='GET'||request.body!==null)return error(404);
     if(operation==='get'&&(!reportId||request.params.reportId!==reportId))return error(404);
     if(['ficha','activities','reports'].includes(operation)&&request.params.fichaId!==draftScope.fichaId)return error(404);
     if(operation==='reports'&&(request.query.getAll('period').length!==1||request.query.get('period')!==draftScope.period))return error(404);
    }
    dispatched=true;
    const response=await handler(request);
    if(operation==='create'&&response.status===201){
     const receipt=(response.jsonBody as {data?:{id?:unknown;activityId?:unknown;period?:unknown;version?:unknown}})?.data;
     if(typeof receipt?.id!=='string'||receipt.activityId!==draftScope.activityId||receipt.period!==draftScope.period||typeof receipt.version!=='string')return error(500);
     entityId('report',receipt.id);if(reportId&&reportId!==receipt.id)return error(500);reportId=receipt.id;
     version(receipt.version);if(createdVersion&&createdVersion!==receipt.version)return error(500);createdVersion=receipt.version;
    }
    if((operation==='get'||operation==='update')&&response.status===200){
     const data=(response.jsonBody as {data?:{id?:unknown;activityId?:unknown;period?:unknown}})?.data;
     if(!data||data.id!==reportId||data.activityId!==draftScope.activityId||data.period!==draftScope.period)return error(operation==='get'?404:500);
     if(operation==='update'&&request.headers.get('idempotency-key')===draftScope.updateKey)updatedInThisRun=true;
    }
    response.headers={...response.headers as Record<string,string>,'X-PAI-B9-Trial':'B9_LOCAL_DRAFT_R01',...(reportId?{'X-PAI-B9-Report':reportId}:{}),...(createdVersion?{'X-PAI-B9-Created-Version':createdVersion}:{})};
    return response;
   }catch(e){if(dispatched)return error(500);if(e instanceof AuthenticationError)return error(401);if(e instanceof AccessDeniedError)return error(404);if(e instanceof InvalidValueError)return error(400);if(e instanceof RequestError)return error(e.status);return error(500);}
  };},
 });
}
