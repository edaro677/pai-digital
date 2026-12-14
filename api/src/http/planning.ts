import type {HttpRequest,HttpResponseInit} from '@azure/functions';
import type {IdentityValidator} from '../application/ports/identity.js';
import type {PlanningService} from '../application/planning/service.js';
import {entityId,idempotencyKey} from '../domain/types.js';
import {AuthenticationError} from '../infrastructure/identity/errors.js';
import {DomainError} from '../domain/errors.js';
import {readJson,RequestError} from './reportes.js';
import {queryResponse,unavailableQuery} from './fichas.js';
/** One controller for lab and prepared institutional composition; no activation from HTTP. */
export function createPlanningHandler(validator:IdentityValidator,service:PlanningService,options:Readonly<{allowWrites?:boolean;allowSyntheticReview?:boolean}>={}){
 return async(request:HttpRequest):Promise<HttpResponseInit>=>{
  try{
   const identity=await validator.validateAuthorization(request.headers.get('authorization'));
   const kind=request.params.kind??'',raw=request.params.id??'';
   const id=entityId('ficha',raw),reportId=entityId('report',raw);
   const reads=['catalog','review','summary','assignments','roles'];
   if(request.method==='GET'){
    const allowed=kind==='catalog'?['year']:kind==='summary'?['period']:[];
    if(!reads.includes(kind)||request.body!==null||new Set(request.query.keys()).size!==request.query.size||[...request.query.keys()].some(k=>!allowed.includes(k)))throw new RequestError(400);
    const data=kind==='catalog'?await service.catalog(identity,id,Number(request.query.get('year'))):kind==='review'?await service.review(identity,reportId):kind==='summary'?await service.summary(identity,id,request.query.get('period')??''):kind==='roles'?await service.roles(identity,id):await service.assignmentProposals(identity,id);
    return queryResponse(200,{data});
   }
   if(request.method!=='POST'||request.query.size)throw new RequestError(400);
   if(!options.allowWrites)return queryResponse(403,{error:{code:'WRITE_DISABLED',message:'Escritura no habilitada.'}});
   if(kind==='seed-review'&&!options.allowSyntheticReview)return queryResponse(404,{error:{code:'NOT_FOUND',message:'Recurso no disponible.'}});
   const body=await readJson(request),fields:Record<string,string[]>={catalog:['input','expectedVersion','justification'],activity:['id','description','expectedVersion','justification'],action:['action','target','note','expectedVersion'],'seed-review':[],'import-preview':['year','rows'],assignments:['userId','role','validFrom','validUntil','justification']};
   const expected=fields[kind];if(!expected||Object.keys(body).some(k=>!expected.includes(k))||expected.some(k=>!Object.hasOwn(body,k)))throw new RequestError(400);
   const key=idempotencyKey(request.headers.get('idempotency-key')??'');
   let data;
   if(kind==='catalog')data=await service.saveCatalog(identity,id,{...body,key} as unknown as Parameters<PlanningService['saveCatalog']>[2]);
   else if(kind==='activity')data=await service.saveActivity(identity,id,{...body,key} as unknown as Parameters<PlanningService['saveActivity']>[2]);
   else if(kind==='action')data=await service.act(identity,reportId,{...body,key} as unknown as Parameters<PlanningService['act']>[2]);
   else if(kind==='assignments')data=await service.proposeAssignment(identity,id,{...body,key} as unknown as Parameters<PlanningService['proposeAssignment']>[2]);
   else if(kind==='seed-review')data=await service.syntheticReview(identity,reportId,key);
   else data=await service.previewImport(identity,id,body.year as number,body.rows as Parameters<PlanningService['previewImport']>[3]);
   return queryResponse(200,{data});
  }catch(error){
   if(error instanceof AuthenticationError)return queryResponse(401,{error:{code:'UNAUTHENTICATED',message:'Autenticación requerida.'}});
   if(error instanceof RequestError)return queryResponse(error.status,{error:{code:'INVALID_REQUEST',message:'Solicitud no válida.'}});
   if(error instanceof DomainError){const status=['ACCESS_DENIED','NOT_FOUND'].includes(error.code)?404:error.code==='INVALID_VALUE'?400:409;return queryResponse(status,{error:{code:status===404?'NOT_FOUND':status===400?'INVALID_REQUEST':'CONFLICT',message:'No se cumplen las condiciones de la operación.'}});}
   return unavailableQuery();
  }
 };
}
