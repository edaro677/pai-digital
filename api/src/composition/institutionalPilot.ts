import {HttpRequest} from '@azure/functions';
import type {HttpResponseInit} from '@azure/functions';
import type {IdentityValidator,AuthenticatedIdentity} from '../application/ports/identity.js';
import type {UnitOfWork} from '../application/ports/unitOfWork.js';
import type {Clock} from '../application/ports/clock.js';
import type {EvidenceVerifier,ReportWindowPolicy} from '../application/ports/progress.js';
import {RoleAwareFichaAuthorization} from '../application/authorization/roleAware.js';
import {ReadFichaQueries} from '../application/queries/readFicha.js';
import {PlanningService} from '../application/planning/service.js';
import {PortfolioService} from '../application/planning/portfolio.js';
import {ReportDocumentAccess} from '../application/reports/documents.js';
import {ReportDocumentUpload} from '../application/reports/documentUpload.js';
import type {UploadDependencies} from '../application/reports/documentUpload.js';
import type {EvidenceTarget} from '../domain/evidence.js';
import {evidenceInput} from '../domain/evidence.js';
import {ScopedPlanningAuthority} from '../infrastructure/planningAuthority.js';
import type {ApprovedRoleBinding} from '../infrastructure/planningAuthority.js';
import {reportTools} from '../infrastructure/reportTools.js';
import {AuthenticationError} from '../infrastructure/identity/errors.js';
import {AccessDeniedError,DomainError,IncompatibleStateError} from '../domain/errors.js';
import {entityId,utcInstant} from '../domain/types.js';
import {canonicalQuarter} from '../domain/formulation.js';
import {institutionalRoles} from '../domain/capabilities.js';
import {createPlanningHandler} from '../http/planning.js';
import {queryResponse,unavailableQuery} from '../http/fichas.js';
import {readJson,RequestError} from '../http/reportes.js';
import {createApplicationHandlers} from './queries.js';
import {createLocalSqlUnitOfWork} from './sql.js';

/** Private, approved configuration supplied by the operator, never request data.
 * No inserts, role grants, memory repository or automatic activation. */
export interface InstitutionalPilotConfiguration {
 readonly approvalReference:string;readonly tenantId:string;readonly fichaId:string;
 readonly activityIds:readonly string[];readonly goalId:string;readonly period:string;
 readonly validFrom:string;readonly validUntil:string;
 readonly draftWritesAuthorized:boolean;readonly planningWritesAuthorized:boolean;readonly earlyReportingApproved?:boolean;readonly documentUploadsAuthorized?:boolean;readonly bindings:readonly ApprovedRoleBinding[];
}
type Dependencies={identity:IdentityValidator;clock:Clock;work?:UnitOfWork;
 uploads?:UploadDependencies;
 verifier?:(identity:AuthenticatedIdentity,access:ReportDocumentAccess)=>EvidenceVerifier};
export function createInstitutionalPilot(configuration:InstitutionalPilotConfiguration,dependencies:Dependencies){
 const config:InstitutionalPilotConfiguration=JSON.parse(JSON.stringify(configuration));
 if(!config||Object.keys(config).filter(k=>!['earlyReportingApproved','documentUploadsAuthorized'].includes(k)).sort().join(',')!==['approvalReference','tenantId','fichaId','activityIds','goalId','period','validFrom','validUntil','draftWritesAuthorized','planningWritesAuthorized','bindings'].sort().join(',')
  ||typeof config.approvalReference!=='string'||!config.approvalReference.trim()||config.approvalReference.length>256||typeof config.draftWritesAuthorized!=='boolean'||typeof config.planningWritesAuthorized!=='boolean')throw new IncompatibleStateError();
 const tenant=entityId('tenant',config.tenantId),ficha=entityId('ficha',config.fichaId),goal=entityId('goal',config.goalId);
 if(!Array.isArray(config.activityIds)||config.activityIds.length!==2||new Set(config.activityIds).size!==2)throw new IncompatibleStateError();
 const activities=config.activityIds.map(id=>entityId('activity',id));
 if(config.documentUploadsAuthorized!==undefined&&(config.documentUploadsAuthorized!==true||!/^[a-f0-9]{64}$/.test(config.approvalReference)))throw new IncompatibleStateError();
 if(config.earlyReportingApproved!==undefined&&(config.earlyReportingApproved!==true||!/^[a-f0-9]{64}$/.test(config.approvalReference)||config.fichaId!=='pilot-2027-t1-ficha'||config.goalId!=='pilot-2027-t1-meta'||config.period!=='2027-Q1'||Date.parse(config.validUntil)-Date.parse(config.validFrom)>48*60*60000+60000||JSON.stringify(config.activityIds)!==JSON.stringify(['pilot-2027-t1-actividad-1','pilot-2027-t1-actividad-2'])))throw new IncompatibleStateError();
 canonicalQuarter(config.period);utcInstant(config.validFrom);utcInstant(config.validUntil);
 if(config.validFrom>=config.validUntil||!Array.isArray(config.bindings)||config.bindings.length<1||config.bindings.length>8)throw new IncompatibleStateError();
 const objects=new Map<string,string>(),users=new Map<string,string>(),pairs=new Set<string>();
 for(const b of config.bindings){
  entityId('directory-object',b.objectId);entityId('user',b.userId);
  if(b.tenantId!==tenant||!institutionalRoles.includes(b.role)||b.enabled!==true||b.fichaIds.length!==1||b.fichaIds[0]!==ficha||b.validFrom!==config.validFrom||b.validUntil!==config.validUntil
   ||objects.has(b.objectId)&&objects.get(b.objectId)!==b.userId||users.has(b.userId)&&users.get(b.userId)!==b.objectId||pairs.has(b.objectId+':'+b.role))throw new IncompatibleStateError();
  objects.set(b.objectId,b.userId);users.set(b.userId,b.objectId);pairs.add(b.objectId+':'+b.role);
 }
 const {clock}=dependencies,active=()=>config.validFrom<=clock.now()&&clock.now()<config.validUntil;
 const draftWindowOpen=()=>config.draftWritesAuthorized&&(config.earlyReportingApproved===true&&active()||clock.now().slice(0,4)===config.period.slice(0,4)&&Math.floor((Number(clock.now().slice(5,7))-1)/3)+1===Number(config.period.at(-1)));
 const identity:IdentityValidator={validateAuthorization:async raw=>{
  const user=await dependencies.identity.validateAuthorization(raw);
  if(!active()||user.tenantId!==tenant||utcInstant(user.expiresAt)<=clock.now()||!objects.has(user.objectId))throw new AccessDeniedError();return user;
 }};
 const authority=new ScopedPlanningAuthority(tenant,{find:async user=>config.bindings.filter(b=>b.tenantId===user.tenantId&&b.objectId===user.objectId)},clock);
 const access=new RoleAwareFichaAuthorization(tenant,clock,{isApplicable:(a,at)=>active()&&a.fichaId===ficha&&users.has(a.userId)&&a.validFrom!==null&&a.validUntil!==null&&a.validFrom<=at&&at<a.validUntil
  &&(a.capability==='poc:read'||config.draftWritesAuthorized&&a.capability==='poc:edit-report')},authority);
 const work=dependencies.work??createLocalSqlUnitOfWork(undefined,undefined,undefined,{progress:true,formulation:true});
 const reportWindow:ReportWindowPolicy|undefined=config.earlyReportingApproved?{permits:(plan,id,period,at)=>active()&&config.validFrom<=at&&at<config.validUntil&&plan.fichaId===ficha&&plan.year===2027&&period===config.period&&activities.includes(id)&&plan.activities.some(a=>a.activityId===id&&a.goalId===goal&&a.quarters[0]!==null)&&(plan.closes[0]===null||at<plan.closes[0])}:undefined;
 const handlers=createApplicationHandlers(identity,work,access,clock,reportTools,{reportWindow}),queries=new ReadFichaQueries(work,access);
 const planning=createPlanningHandler(identity,new PlanningService(work,access,authority,clock,reportTools),{allowWrites:config.planningWritesAuthorized});
 const portfolio=new PortfolioService(work,access,authority,clock,reportTools);
 async function preflight(){
  if(!active())throw new AccessDeniedError();
  await work.runAtomic(async c=>{
   if(!c.progress||!c.formulation)throw new IncompatibleStateError();
   const sheet=await c.fichas.findById(ficha);if(!sheet)throw new IncompatibleStateError();
   for(const activity of activities){const item=await c.activities.findById(activity);
    if(!item||item.fichaId!==ficha||!(await c.progress.listGoals(activity)).some(x=>x.goalId===goal))throw new IncompatibleStateError();}
   const catalog=await c.formulation.getCatalog(ficha,Number(config.period.slice(0,4)));
   if(!catalog||activities.some(activity=>!catalog.activities.some(x=>x.activityId===activity&&x.goalId===goal)))throw new IncompatibleStateError();
   for(const b of config.bindings){const user=await c.users.findByIdentity(tenant,b.objectId);
    if(!user||!user.enabled||user.id!==b.userId)throw new AccessDeniedError();
    if(b.role!=='sistemas'){const assignments=await c.assignments.listByUserAndFicha(user.id,ficha);
     const permits=(capability:string)=>assignments.some(a=>a.userId===user.id&&a.fichaId===ficha&&a.capability===capability&&a.enabled&&a.validUntil!==null&&a.validFrom<=clock.now()&&clock.now()<a.validUntil);
     if(!permits('poc:read')||config.draftWritesAuthorized&&b.role==='gestor'&&!permits('poc:edit-report'))throw new AccessDeniedError();}
   }
  });
  return {adapter:'SqlUnitOfWork',progressEnabled:true,formulationEnabled:true,writes:0};
 }
 async function handle(request:HttpRequest):Promise<HttpResponseInit>{
  try{
   const principal=await identity.validateAuthorization(request.headers.get('authorization'));
   const url=new URL(request.url),path=url.pathname;
   if(request.method==='GET'&&path==='/api/poc/session'){
    if(url.search||request.body!==null)throw new IncompatibleStateError();
    const rows=await queries.fichas(principal);
    const permissions=await work.runAtomic(async c=>Promise.all(rows.map(async sheet=>({fichaId:sheet.id,canRead:true,canEditReport:draftWindowOpen()&&(await access.decide(c,principal,sheet.id,'poc:edit-report')).allowed}))));
    const actor=await authority.resolve(principal,ficha);
    return queryResponse(200,{data:{mode:'institutional-api',pilot:true,actor:'Sesión institucional',period:config.period,institutionalAuthentication:true,sql:true,fileVerification:false,submissionEnabled:false,planningStates:[],goals:[],permissions,planningReads:true,planningWrites:config.planningWritesAuthorized&&permissions.length===1&&Boolean(actor?.duties.includes('planeacion')),assignmentWindow:{validFrom:config.validFrom,validUntil:config.validUntil},documentVerificationAvailable:Boolean(dependencies.verifier),documentUploadsAvailable:config.documentUploadsAuthorized===true&&Boolean(dependencies.uploads)&&permissions.some(p=>p.canEditReport),pilotScope:{fichaId:ficha,activityIds:activities,period:config.period}}});
   }
   // Submission, declarations without trusted proof, planning mutations and upload remain closed.
   const write=request.method!=='GET';
   const plan=/^\/api\/poc\/planning\/(catalog|review|summary|roles|assignments|compliance)\/([A-Za-z0-9._-]+)$/.exec(path);
   if(plan){if(write&&(!config.planningWritesAuthorized||request.method!=='POST'||!['catalog','assignments'].includes(plan[1])))return queryResponse(403,{error:{code:'WRITE_DISABLED'}});if(plan[1]!=='review'&&plan[2]!==ficha)throw new AccessDeniedError();
    if(!write&&(plan[1]==='catalog'&&url.searchParams.get('year')!==config.period.slice(0,4)||['summary','compliance'].includes(plan[1])&&url.searchParams.get('period')!==config.period))throw new AccessDeniedError();
    if(plan[1]==='review')await requireReport(principal,plan[2]);
    if(plan[1]==='compliance'){if(url.searchParams.size!==1||request.body!==null)throw new IncompatibleStateError();return queryResponse(200,{data:await portfolio.summary(principal,ficha,config.period)});}
    const body=write?await readJson(request):undefined;
    if(body&&plan[1]==='catalog'){const input=body.input as {year:number;activities:{activityId:string;goalId:string}[];goals:{id:string}[];responsibleIds:string[]};
     if(!input||input.year!==Number(config.period.slice(0,4))||!Array.isArray(input.activities)||input.activities.length!==2||new Set(input.activities.map(a=>a.activityId)).size!==2||input.activities.some(a=>!activities.includes(entityId('activity',a.activityId))||a.goalId!==goal)||!Array.isArray(input.goals)||input.goals.length!==1||input.goals[0].id!==goal||!Array.isArray(input.responsibleIds)||input.responsibleIds.some(id=>!users.has(id)))throw new AccessDeniedError();
    }
    if(body&&plan[1]==='assignments'&&(!users.has(String(body.userId))||!['planeacion','gestor'].includes(String(body.role))||String(body.validFrom)<config.validFrom||String(body.validUntil)>config.validUntil))throw new AccessDeniedError();
    return planning(new HttpRequest({method:request.method,url:request.url,headers:Object.fromEntries(request.headers),params:{kind:plan[1],id:plan[2]},...(body?{body:{string:JSON.stringify(body)}}:{})}));
   }
   if(write&&(!draftWindowOpen()||!['POST','PATCH'].includes(request.method)))return queryResponse(403,{error:{code:'WRITE_DISABLED'}});
   const upload=/^\/api\/poc\/reportes\/([A-Za-z0-9._-]+)\/documentos(?:\/(recuperar))?$/.exec(path);
   if(upload&&request.method==='POST'){
    if(!config.documentUploadsAuthorized||!dependencies.uploads)return queryResponse(403,{error:{code:'UPLOAD_DISABLED'}});
    const report=await requireReport(principal,upload[1]),body=await readJson(request,6*1024*1024);
    if(url.search||Object.keys(body).sort().join(',')!=='base64,expectedVersion,mediaType,name,period,target'||body.period!==config.period||typeof body.base64!=='string'||!/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/.test(body.base64))throw new IncompatibleStateError();
    const bytes=Buffer.from(body.base64,'base64');if(bytes.toString('base64')!==body.base64)throw new IncompatibleStateError();
    const service=new ReportDocumentUpload(work,access,clock,reportTools,dependencies.uploads,reportWindow);
    const command={key:request.headers.get('idempotency-key')??'',expectedVersion:body.expectedVersion as import('../domain/types.js').Version,period:config.period,target:body.target as EvidenceTarget,name:body.name as string,mediaType:body.mediaType as string,bytes};
    const result=upload[2]?await service.recoverUploaded(principal,report.id,command):await service.upload(principal,report.id,command);
    return queryResponse(201,{data:{reportId:result.reportId,version:result.version,associated:true,verifiedDocument:true,submissionEnabled:false}});
   }
   const proof=/^\/api\/poc\/reportes\/([A-Za-z0-9._-]+)\/documentos\/([A-Za-z0-9._-]+)\/verificacion$/.exec(path);
   if(proof&&request.method==='GET'){
    if(url.search||request.body!==null||!dependencies.verifier)throw new IncompatibleStateError();
    const report=await requireReport(principal,proof[1]);
    const ref=await work.runAtomic(async c=>(await c.progress!.listEvidence(report.id)).find(e=>e.id===proof[2]));
    if(!ref)throw new AccessDeniedError();
    const documentAccess=new ReportDocumentAccess(work,access,principal,clock,reportWindow);
    const actor=await documentAccess.requireScope({reportId:report.id,period:report.period,target:ref.target});
    const result=await dependencies.verifier(principal,documentAccess).verify(evidenceInput(ref),{report,actorId:actor.actorId});
    return queryResponse(200,{data:{status:result.status,...(result.status==='verified'?{sha256:result.sha256,storageVersion:result.storageVersion,verifiedAt:result.verifiedAt}:{}),persisted:false,submissionEnabled:false}});
   }
   const routes:[string,RegExp,keyof typeof handlers,string?][]=[
    ['GET',/^\/api\/poc\/fichas$/,'fichas'],['GET',/^\/api\/poc\/fichas\/([^/]+)$/,'ficha','fichaId'],
    ['GET',/^\/api\/poc\/fichas\/([^/]+)\/actividades$/,'actividades','fichaId'],['GET',/^\/api\/poc\/fichas\/([^/]+)\/reportes$/,'reportes','fichaId'],
    ['GET',/^\/api\/poc\/actividades\/([^/]+)\/metas$/,'metas','activityId'],['GET',/^\/api\/poc\/reportes\/([^/]+)\/historial$/,'historial','reportId'],
    ['GET',/^\/api\/poc\/reportes\/([^/]+)\/evidencias$/,'listEvidence','reportId'],['GET',/^\/api\/poc\/reportes\/([^/]+)$/,'getReport','reportId'],
    ['POST',/^\/api\/poc\/actividades\/([^/]+)\/reportes$/,'createReport','activityId'],['PATCH',/^\/api\/poc\/reportes\/([^/]+)$/,'updateReport','reportId']];
   const route=routes.find(([method,pattern])=>request.method===method&&pattern.test(path));if(!route)return queryResponse(404,{error:{code:'NOT_FOUND'}});
   const id=path.match(route[1])?.[1];
   if(route[3]==='fichaId'&&id!==ficha||route[3]==='activityId'&&!activities.includes(entityId('activity',id!)))throw new AccessDeniedError();
   if(route[3]==='reportId')await requireReport(principal,id!);
   if(route[2]==='reportes'&&url.searchParams.get('period')!==config.period)throw new AccessDeniedError();
   const body=write?await readJson(request):undefined;
   if(route[2]==='createReport'&&body?.period!==config.period)throw new AccessDeniedError();
   return handlers[route[2]](new HttpRequest({method:request.method,url:request.url,headers:Object.fromEntries(request.headers),params:route[3]?{[route[3]]:id!}:{},...(body?{body:{string:JSON.stringify(body)}}:{})}));
  }catch(error){if(error instanceof AuthenticationError)return queryResponse(401,{error:{code:'UNAUTHENTICATED'}});
   if(error instanceof RequestError)return queryResponse(error.status,{error:{code:'INVALID_REQUEST'}});
   if(error instanceof DomainError)return queryResponse(error.code==='ACCESS_DENIED'?404:error.code==='INVALID_VALUE'?400:409,{error:{code:error.code==='ACCESS_DENIED'?'NOT_FOUND':'REQUEST_REJECTED'}});
   return unavailableQuery();}
 }
 async function requireReport(principal:AuthenticatedIdentity,id:string){return work.runAtomic(async c=>{
  const report=await c.reports.findById(entityId('report',id));if(!report||!activities.includes(report.activityId)||report.period!==config.period)throw new AccessDeniedError();
  await access.requireAllowed(c,principal,ficha,'poc:read');return report;
 });}
 return Object.freeze({preflight,handle});
}
