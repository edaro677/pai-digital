import {HttpRequest} from '@azure/functions';
import type {HttpResponseInit} from '@azure/functions';
import type {IdentityValidator,AuthenticatedIdentity} from '../application/ports/identity.js';
import type {UnitOfWork} from '../application/ports/unitOfWork.js';
import type {Clock} from '../application/ports/clock.js';
import type {ReportWindowPolicy,EvidenceVerifier} from '../application/ports/progress.js';
import type {UploadDependencies} from '../application/reports/documentUpload.js';
import {ReportDocumentUpload} from '../application/reports/documentUpload.js';
import {ReportDocumentAccess} from '../application/reports/documents.js';
import {AutonomyPolicy,AutonomyFichaAuthorization,FormulationAutonomyService} from '../application/planning/autonomy.js';
import type {AutonomyConfiguration} from '../application/planning/autonomy.js';
import {PlanningService} from '../application/planning/service.js';
import {PortfolioService} from '../application/planning/portfolio.js';
import {ReadFichaQueries} from '../application/queries/readFicha.js';
import {createApplicationHandlers} from './queries.js';
import {createLocalSqlUnitOfWork} from './sql.js';
import {reportTools} from '../infrastructure/reportTools.js';
import {entityId,idempotencyKey,version} from '../domain/types.js';
import {canonicalQuarter} from '../domain/formulation.js';
import {evidenceInput} from '../domain/evidence.js';
import type {EvidenceTarget} from '../domain/evidence.js';
import {AccessDeniedError,DomainError,IncompatibleStateError} from '../domain/errors.js';
import {AuthenticationError} from '../infrastructure/identity/errors.js';
import {readJson,RequestError} from '../http/reportes.js';
import {queryResponse,unavailableQuery} from '../http/fichas.js';
import {createPlanningHandler} from '../http/planning.js';
type Dependencies={identity:IdentityValidator;clock:Clock;work?:UnitOfWork;uploads?:UploadDependencies;verifier?:(identity:AuthenticatedIdentity,access:ReportDocumentAccess)=>EvidenceVerifier};
/** Separate trusted entry point. Never selected by the running pilot, env defaults or HTTP. */
export function createFormulationAutonomy(configuration:AutonomyConfiguration,dependencies:Dependencies){
 const policy=new AutonomyPolicy(configuration,dependencies.clock),access=new AutonomyFichaAuthorization(policy);
 const work=dependencies.work??createLocalSqlUnitOfWork(undefined,undefined,undefined,{progress:true,formulation:true,autonomy:true});
 const identity:IdentityValidator={validateAuthorization:async raw=>{const user=await dependencies.identity.validateAuthorization(raw);if(!await policy.resolve(user))throw new AccessDeniedError();return user;}};
 const autonomy=new FormulationAutonomyService(work,policy,access,reportTools),planningService=new PlanningService(work,access,policy,dependencies.clock,reportTools);
 const planning=createPlanningHandler(identity,planningService,{allowWrites:true,allowSyntheticReview:false}),portfolio=new PortfolioService(work,access,policy,dependencies.clock,reportTools,true);
 const reportWindow:ReportWindowPolicy={permits:(plan,id,period,at)=>{
  if(!policy.active()||!policy.inNamespace(plan.fichaId)||!policy.config.earlyReporting?.periods.includes(period))return false;
  const p=canonicalQuarter(period),row=plan.activities.find(a=>a.activityId===id);return p.year===plan.year&&row?.quarters[p.quarter-1]!==undefined&&row?.quarters[p.quarter-1]!==null&&(plan.closes[p.quarter-1]===null||at<plan.closes[p.quarter-1]!);
 }};
 const handlers=createApplicationHandlers(identity,work,access,dependencies.clock,reportTools,{reportWindow}),queries=new ReadFichaQueries(work,access);
 async function requireReport(user:AuthenticatedIdentity,raw:string){return work.runAtomic(async c=>{const report=await c.reports.findById(entityId('report',raw));if(!report)throw new AccessDeniedError();const activity=await c.activities.findById(report.activityId);if(!activity)throw new AccessDeniedError();await access.requireAllowed(c,user,activity.fichaId,'poc:read');const {row}=await policy.scope(c,activity.fichaId);if(canonicalQuarter(report.period).year!==row.year)throw new AccessDeniedError();return report;});}
 async function preflight(){
  if(!policy.active())throw new AccessDeniedError();
  await work.runAtomic(async c=>{if(!c.autonomy||!c.formulation||!c.progress)throw new IncompatibleStateError();
   for(const b of [...policy.config.administrators,...policy.config.managers]){const u=await c.users.findByIdentity(entityId('tenant',policy.config.tenantId),entityId('directory-object',b.objectId));if(!u?.enabled||u.id!==b.userId)throw new AccessDeniedError();}
   for(const a of policy.config.administrators)for(const dep of a.dependencyIds)if(!await c.autonomy.dependencyExists(entityId('dependency',dep)))throw new AccessDeniedError();
  });return {adapter:'SqlUnitOfWork',autonomy:true,writes:0,submissionEnabled:false};
 }
 async function handle(request:HttpRequest):Promise<HttpResponseInit>{try{
  const principal=await identity.validateAuthorization(request.headers.get('authorization')),url=new URL(request.url),path=url.pathname;
  if(request.method==='GET'&&request.body!==null)throw new RequestError(400);
  if(request.method==='GET'&&path==='/api/poc/session'){
   if(url.search||request.body!==null)throw new RequestError(400);
   const bootstrap=await autonomy.bootstrap(principal),fichas=await queries.fichas(principal),permissions=[],fichaYears:Record<string,number>={};
   for(const ficha of fichas){const scope=await autonomy.fichaScope(principal,ficha.id);fichaYears[ficha.id]=scope.year;const reportingAllowed=policy.config.earlyReporting?.periods.some(p=>canonicalQuarter(p).year===scope.year)||Number(dependencies.clock.now().slice(0,4))===scope.year;permissions.push(await work.runAtomic(async c=>({fichaId:ficha.id,canRead:true,canEditReport:Boolean(reportingAllowed)&&(await access.decide(c,principal,ficha.id,'poc:edit-report')).allowed})));}
   return queryResponse(200,{data:{mode:'institutional-api',autonomy:true,autonomyUserId:bootstrap.userId,autonomyNamespace:policy.config.namespace,fichaYears,pilot:false,actor:'Sesión institucional',period:policy.config.years[0]+'-Q1',institutionalAuthentication:true,sql:true,fileVerification:false,submissionEnabled:false,planningStates:[],goals:[],permissions,planningReads:true,planningWrites:bootstrap.canCreate,documentVerificationAvailable:Boolean(dependencies.verifier),documentUploadsAvailable:Boolean(dependencies.uploads),assignmentWindow:{validFrom:policy.config.validFrom,validUntil:policy.config.validUntil}}});
  }
  if(path==='/api/poc/autonomy/bootstrap'&&request.method==='GET'){if(url.search||request.body!==null)throw new RequestError(400);return queryResponse(200,{data:await autonomy.bootstrap(principal)});}
  if(path==='/api/poc/autonomy/fichas'&&request.method==='POST'){
   if(url.search)throw new RequestError(400);const body=await readJson(request);const fields=['id','dependencyId','cycleLabel','year','justification'];if(Object.keys(body).sort().join()!==fields.sort().join())throw new RequestError(400);
   return queryResponse(201,{data:await autonomy.createFicha(principal,{...body,key:idempotencyKey(request.headers.get('idempotency-key')??'')} as unknown as Parameters<typeof autonomy.createFicha>[1])});
  }
  const approved=/^\/api\/poc\/autonomy\/fichas\/([A-Za-z0-9._-]+)\/assignments$/.exec(path);
  if(approved){const ficha=entityId('ficha',approved[1]!);if(url.search)throw new RequestError(400);
   if(request.method==='GET'&&request.body===null)return queryResponse(200,{data:await autonomy.decisions(principal,ficha)});
   if(request.method==='POST'){const body=await readJson(request);if(Object.keys(body).sort().join()!==['expectedCatalogVersion','justification','proposalId'].sort().join())throw new RequestError(400);return queryResponse(200,{data:await autonomy.approveManager(principal,ficha,{...body,key:idempotencyKey(request.headers.get('idempotency-key')??'')} as unknown as Parameters<typeof autonomy.approveManager>[2])});}
   throw new RequestError(400);
  }
  const p=/^\/api\/poc\/planning\/(catalog|activity|summary|assignments|roles|compliance)\/([A-Za-z0-9._-]+)$/.exec(path);
  if(p){const kind=p[1]!,ficha=entityId('ficha',p[2]!),scope=await autonomy.fichaScope(principal,ficha);
   if(kind==='compliance'&&request.method==='GET'){if([...url.searchParams.keys()].join()!=='period'||request.body!==null||url.searchParams.getAll('period').length!==1||canonicalQuarter(url.searchParams.get('period')!).year!==scope.year)throw new RequestError(400);return queryResponse(200,{data:await portfolio.summary(principal,ficha,url.searchParams.get('period')!)});}
   if(request.method==='POST'){
    if(url.search)throw new RequestError(400);const body=await readJson(request),key=idempotencyKey(request.headers.get('idempotency-key')??'');
    if(kind==='catalog'){if(Object.keys(body).sort().join()!==['expectedVersion','input','justification'].sort().join())throw new RequestError(400);return queryResponse(200,{data:await autonomy.saveCatalog(principal,ficha,{...body,key} as unknown as Parameters<typeof autonomy.saveCatalog>[2])});}
    if(kind==='activity'&&(body.expectedVersion!==null||!String(body.id).startsWith(policy.config.namespace+'-')))throw new AccessDeniedError();
    if(kind==='assignments'&&(body.role!=='gestor'||!policy.config.managers.some(u=>u.userId===body.userId)||String(body.validFrom)<scope.validFrom||String(body.validUntil)>scope.validUntil))throw new AccessDeniedError();
    if(!['activity','assignments'].includes(kind))throw new AccessDeniedError();
    return planning(new HttpRequest({method:'POST',url:request.url,headers:Object.fromEntries(request.headers),params:{kind,id:ficha},body:{string:JSON.stringify(body)}}));
   }
   if(kind==='catalog'&&Number(url.searchParams.get('year'))!==scope.year||kind==='summary'&&canonicalQuarter(url.searchParams.get('period')??'').year!==scope.year)throw new AccessDeniedError();
   return planning(new HttpRequest({method:request.method,url:request.url,headers:Object.fromEntries(request.headers),params:{kind,id:ficha}}));
  }
  const upload=/^\/api\/poc\/reportes\/([A-Za-z0-9._-]+)\/documentos(\/recuperar)?$/.exec(path);
  if(upload&&request.method==='POST'){
   if(url.search||!dependencies.uploads)throw new AccessDeniedError();const report=await requireReport(principal,upload[1]!),body=await readJson(request,6*1024*1024);
   if(Object.keys(body).sort().join()!==['base64','expectedVersion','mediaType','name','period','target'].sort().join()||typeof body.base64!=='string'||!/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(body.base64)||body.period!==report.period)throw new RequestError(400);
   const command={key:idempotencyKey(request.headers.get('idempotency-key')??''),expectedVersion:version(body.expectedVersion as string),period:report.period,target:body.target as EvidenceTarget,name:body.name as string,mediaType:body.mediaType as string,bytes:Uint8Array.from(Buffer.from(body.base64,'base64'))},service=new ReportDocumentUpload(work,access,dependencies.clock,reportTools,dependencies.uploads,reportWindow);
   const result=upload[2]?await service.recoverUploaded(principal,report.id,command):await service.upload(principal,report.id,command);
   return queryResponse(201,{data:{reportId:result.reportId,version:result.version,associated:true,verifiedDocument:true,submissionEnabled:false}});
  }
  const proof=/^\/api\/poc\/reportes\/([A-Za-z0-9._-]+)\/documentos\/([A-Za-z0-9._-]+)\/verificacion$/.exec(path);
  if(proof&&request.method==='GET'){
   if(url.search||request.body!==null||!dependencies.verifier)throw new AccessDeniedError();const report=await requireReport(principal,proof[1]!);
   const ref=await work.runAtomic(async c=>(await c.progress!.listEvidence(report.id)).find(e=>e.id===proof[2]));if(!ref)throw new AccessDeniedError();
   const documentAccess=new ReportDocumentAccess(work,access,principal,dependencies.clock,reportWindow),actor=await documentAccess.requireScope({reportId:report.id,period:report.period,target:ref.target});
   const result=await dependencies.verifier(principal,documentAccess).verify(evidenceInput(ref),{report,actorId:actor.actorId});return queryResponse(200,{data:{status:result.status,...(result.status==='verified'?{sha256:result.sha256,storageVersion:result.storageVersion,verifiedAt:result.verifiedAt}:{}),submissionEnabled:false}});
  }
  const routes:[string,RegExp,keyof typeof handlers,string?][]=[['GET',/^\/api\/poc\/fichas$/,'fichas'],['GET',/^\/api\/poc\/fichas\/([^/]+)$/,'ficha','fichaId'],['GET',/^\/api\/poc\/fichas\/([^/]+)\/actividades$/,'actividades','fichaId'],['GET',/^\/api\/poc\/fichas\/([^/]+)\/reportes$/,'reportes','fichaId'],['GET',/^\/api\/poc\/actividades\/([^/]+)\/metas$/,'metas','activityId'],['GET',/^\/api\/poc\/reportes\/([^/]+)\/historial$/,'historial','reportId'],['GET',/^\/api\/poc\/reportes\/([^/]+)\/evidencias$/,'listEvidence','reportId'],['GET',/^\/api\/poc\/reportes\/([^/]+)$/,'getReport','reportId'],['POST',/^\/api\/poc\/actividades\/([^/]+)\/reportes$/,'createReport','activityId'],['PATCH',/^\/api\/poc\/reportes\/([^/]+)$/,'updateReport','reportId']];
  const route=routes.find(([method,re])=>method===request.method&&re.test(path));if(!route)return queryResponse(404,{error:{code:'NOT_FOUND'}});
  const id=path.match(route[1])?.[1];if(route[3]==='reportId')await requireReport(principal,id!);
  if(route[3]==='fichaId'){const scope=await autonomy.fichaScope(principal,entityId('ficha',id!));if(route[2]==='reportes'&&canonicalQuarter(url.searchParams.get('period')??'').year!==scope.year)throw new AccessDeniedError();}
  const body=['POST','PATCH'].includes(request.method)?await readJson(request):undefined;
  if(route[2]==='createReport'){await work.runAtomic(async c=>{const activity=await c.activities.findById(entityId('activity',id!));if(!activity)throw new AccessDeniedError();const {row}=await policy.scope(c,activity.fichaId);if(canonicalQuarter(String(body?.period)).year!==row.year)throw new AccessDeniedError();if(!await c.formulation!.forActivity(activity.id,String(body?.period)))throw new IncompatibleStateError();});}
  return handlers[route[2]](new HttpRequest({method:request.method,url:request.url,headers:Object.fromEntries(request.headers),params:route[3]?{[route[3]]:id!}:{},...(body?{body:{string:JSON.stringify(body)}}:{})}));
 }catch(error){
  if(error instanceof AuthenticationError)return queryResponse(401,{error:{code:'UNAUTHENTICATED',message:'Inicia sesión con una cuenta autorizada.'}});
  if(error instanceof RequestError)return queryResponse(error.status,{error:{code:'INVALID_REQUEST',message:'Revisa los campos enviados.'}});
  if(error instanceof DomainError){const status=error.code==='ACCESS_DENIED'||error.code==='NOT_FOUND'?404:error.code==='INVALID_VALUE'?400:409;return queryResponse(status,{error:{code:status===404?'NOT_FOUND':status===400?'INVALID_REQUEST':'CONFLICT',message:status===409?'La versión o las condiciones cambiaron. Consulta lo guardado antes de continuar.':'La operación no está disponible para estos datos y esta cuenta.'}});}
  return unavailableQuery();
 }}
 return Object.freeze({preflight,handle});
}
