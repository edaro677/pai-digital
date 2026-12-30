import type {UnitOfWork,TransactionContext} from '../ports/unitOfWork.js';
import type {ReportWindowPolicy} from '../ports/progress.js';
import type {PlanningAuthority} from '../ports/formulation.js';
import type {AuthenticatedIdentity} from '../ports/identity.js';
import type {Clock} from '../ports/clock.js';
import type {FichaAuthorizationService} from '../authorization/service.js';
import type {ReportTools} from '../ports/reportTools.js';
import type {FichaId,ReportId,Version} from '../../domain/types.js';
import {entityId,idempotencyKey,periodKey,version,utcInstant} from '../../domain/types.js';
import {institutionalRoles,roleCapabilities} from '../../domain/capabilities.js';
import type {InstitutionalRole,AssignmentProposal} from '../../domain/capabilities.js';
import {AccessDeniedError,DuplicateError,IncompatibleStateError,VersionConflictError} from '../../domain/errors.js';
import {emptyQuarterHistory} from '../../domain/quarterHistory.js';
import {canonicalQuarter,requireReportWindow,text,validateCatalog,weightFindings} from '../../domain/formulation.js';
import type {CatalogInput,PlanningActor,PlanningDuty,PlanningEvent,PlanningResult,ReviewAction} from '../../domain/formulation.js';

export async function assertPlannedWrite(context:TransactionContext,activityId:Parameters<typeof requireReportWindow>[1],period:string,at:Parameters<typeof requireReportWindow>[3],reportId?:ReportId,window?:ReportWindowPolicy){
  await context.circuitWriteGuard?.assertActivity(activityId,period);
  if(!context.formulation)return;
  const plan=await context.formulation.forActivity(activityId,period);if(!plan)return;
  if(window?.permits(plan,activityId,period,at)!==true)requireReportWindow(plan,activityId,period,at);if(weightFindings(plan).length)throw new IncompatibleStateError();
  const review=reportId?await context.formulation.getReview(reportId):null;
  if(review&&!['Abierto','Devuelto con observación'].includes(review.state))throw new IncompatibleStateError();
}
const canonical=(value:unknown):string=>JSON.stringify(value,(_k,v:unknown)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).sort(([a],[b])=>a<b?-1:a>b?1:0)):v);
const port=(c:TransactionContext)=>{if(!c.formulation)throw new IncompatibleStateError();return c.formulation;};
export async function requirePlanningActor(c:TransactionContext,identity:AuthenticatedIdentity,ficha:FichaId,access:FichaAuthorizationService,authority:PlanningAuthority){
 const decision=await access.requireAllowed(c,identity,ficha,'poc:read'),actor=await authority.resolve(identity,ficha);
 if(!actor||actor.userId!==decision.userId||!actor.duties.some(d=>['gestor','planeacion','lider','consulta'].includes(d)))throw new AccessDeniedError();return actor;
}
export async function planningReplay(c:TransactionContext,actor:PlanningActor,operation:string,key:string,body:unknown,tools:ReportTools){
 idempotencyKey(key);const scope=canonical([actor.userId,operation,key]),fingerprint=tools.fingerprint(canonical(body)),previous=await port(c).findCommand(scope);if(previous&&previous.fingerprint!==fingerprint)throw new DuplicateError();return {scope,fingerprint,previous:previous?.result};
}
export class PlanningService {
  constructor(private readonly work:UnitOfWork,private readonly access:FichaAuthorizationService,private readonly authority:PlanningAuthority,
    private readonly clock:Clock,private readonly tools:ReportTools,private readonly allowSyntheticReview=false){}
  private async actor(c:TransactionContext,identity:AuthenticatedIdentity,ficha:FichaId){
    return requirePlanningActor(c,identity,ficha,this.access,this.authority);
  }
  private duty(actor:PlanningActor,allowed:readonly PlanningDuty[]):PlanningDuty{const duty=actor.duties.find(x=>allowed.includes(x));if(!duty)throw new AccessDeniedError();return duty;}
  private event(actor:PlanningActor,duty:PlanningDuty,action:string,target:string,note:string):PlanningEvent{return {id:this.tools.id('audit-event'),actor:actor.userId,duty,action,target,note,at:this.clock.now()};}
  private async replay(c:TransactionContext,actor:PlanningActor,operation:string,key:string,body:unknown){
    return planningReplay(c,actor,operation,key,body,this.tools);
  }
  async catalog(identity:AuthenticatedIdentity,ficha:FichaId,year:number){return this.work.runAtomic(async c=>{await this.actor(c,identity,ficha);return port(c).getCatalog(ficha,year);});}
  async roles(identity:AuthenticatedIdentity,ficha:FichaId){return this.work.runAtomic(async c=>{await this.actor(c,identity,ficha);return institutionalRoles.map(role=>({role,capabilities:roleCapabilities(role)}));});}
  async assignmentProposals(identity:AuthenticatedIdentity,ficha:FichaId){return this.work.runAtomic(async c=>{const actor=await this.actor(c,identity,ficha);this.duty(actor,['planeacion']);return port(c).listAssignmentProposals(ficha);});}
  async proposeAssignment(identity:AuthenticatedIdentity,ficha:FichaId,command:{key:string;userId:string;role:InstitutionalRole;validFrom:string;validUntil:string;justification:string}){
    text(command.justification);const userId=entityId('user',command.userId),from=utcInstant(command.validFrom),until=utcInstant(command.validUntil);
    if(!institutionalRoles.includes(command.role)||from>=until)throw new IncompatibleStateError();
    return this.work.runAtomic(async c=>{const actor=await this.actor(c,identity,ficha),duty=this.duty(actor,['planeacion']);
      const replay=await this.replay(c,actor,'assignment-proposal:'+ficha,command.key,command);if(replay.previous)return replay.previous;
      const user=await c.users.findById(userId);if(!user||!user.enabled||user.tenantId!==identity.tenantId)throw new AccessDeniedError();
      const event=this.event(actor,duty,'asignacion-propuesta',ficha,command.justification);
      const assignmentProposal:AssignmentProposal={id:event.id,fichaId:ficha,userId,role:command.role,validFrom:from,validUntil:until,requestedBy:actor.userId,requestedAt:event.at,justification:command.justification,status:'pending-approval',grantsApplied:false};
      const result={assignmentProposal,event};await port(c).completeCommand(replay.scope,replay.fingerprint,result);return result;
    });
  }
  async saveActivity(identity:AuthenticatedIdentity,ficha:FichaId,command:{id:string;description:string;expectedVersion:Version|null;key:string;justification:string}){
    text(command.description);text(command.justification);const id=entityId('activity',command.id);
    return this.work.runAtomic(async c=>{const actor=await this.actor(c,identity,ficha),duty=this.duty(actor,['planeacion']);
      const replay=await this.replay(c,actor,'activity:'+ficha,command.key,command);if(replay.previous)return replay.previous;
      const before=await c.activities.findById(id);if(before&&before.fichaId!==ficha)throw new AccessDeniedError();
      if((before?.version??null)!==command.expectedVersion)throw new VersionConflictError();
      const activity=before?await c.activities.update(id,before.version,command.description):await c.activities.create({id,fichaId:ficha,description:command.description});
      const result={activity,event:this.event(actor,duty,'actividad-configurada',id,command.justification)};await port(c).completeCommand(replay.scope,replay.fingerprint,result);return result;
    });
  }
  async summary(identity:AuthenticatedIdentity,ficha:FichaId,period:string){return this.work.runAtomic(async c=>{
    await this.actor(c,identity,ficha);const parsed=canonicalQuarter(period),plan=await port(c).getCatalog(ficha,parsed.year);
    if(!plan)return null;const programmed=plan.activities.filter(a=>a.quarters[parsed.quarter-1]!==null),states:Record<string,number>={};let reported=0,declared=0,returns=0,observations=0,validations=0;
    for(const a of programmed){const report=await c.reports.findByActivityAndPeriod(a.activityId,periodKey(period));if(!report)continue;reported++;const review=await port(c).getReview(report.id);const state=review?.state??'Borrador técnico';states[state]=(states[state]??0)+1;if(review?.state==='Devuelto con observación')returns++;observations+=review?.history.filter(e=>e.action==='observar'||e.action==='devolver').length??0;validations+=review?.validations.length??0;if(c.progress)declared+=(await c.progress.listEvidence(report.id)).length;}
    const fichaRow=await c.fichas.findById(ficha);
    return {fichaId:ficha,dependencyId:fichaRow!.dependencyId,goalCount:plan.goals.length,line:plan.line,period,programmed:programmed.length,reported,pending:programmed.length-reported,declaredEvidence:declared,verifiedEvidence:null,returned:returns,observations,validations,states,weightFindings:weightFindings(plan)};
  });}
  async saveCatalog(identity:AuthenticatedIdentity,ficha:FichaId,command:{input:CatalogInput;key:string;expectedVersion:Version|null;justification:string}){
    validateCatalog(command.input);text(command.justification);
    return this.work.runAtomic(async c=>{
      const actor=await this.actor(c,identity,ficha),duty=this.duty(actor,['planeacion']),repo=port(c);
      const replay=await this.replay(c,actor,'catalog:'+ficha,command.key,command);if(replay.previous)return replay.previous;
      const before=await repo.getCatalog(ficha,command.input.year);
      if((before?.version??null)!==command.expectedVersion)throw new VersionConflictError();
      if(before&&Number(this.clock.now().slice(0,4))>=before.year&&canonical(before.goals)!==canonical(command.input.goals))throw new IncompatibleStateError();
      if(before&&canonical(before.responsibleIds)!==canonical(command.input.responsibleIds))throw new IncompatibleStateError();
      for(const id of command.input.responsibleIds){const user=await c.users.findById(id);if(!user||!user.enabled||user.tenantId!==identity.tenantId)throw new AccessDeniedError();const assignments=await c.assignments.listByUserAndFicha(id,ficha);if(!assignments.some(a=>a.enabled&&a.validFrom<=this.clock.now()&&(a.validUntil===null||this.clock.now()<a.validUntil)))throw new AccessDeniedError();}
      for(const a of command.input.activities){const activity=await c.activities.findById(a.activityId);if(!activity||activity.fichaId!==ficha)throw new AccessDeniedError();}
      const catalog=await repo.saveCatalog({...JSON.parse(JSON.stringify(command.input)) as CatalogInput,fichaId:ficha,history:[...(before?.history??[]),this.event(actor,duty,'formulacion-configurada',ficha,command.justification)]},command.expectedVersion);
      const result={catalog};await repo.completeCommand(replay.scope,replay.fingerprint,result);return result;
    });
  }
  async review(identity:AuthenticatedIdentity,id:ReportId){return this.work.runAtomic(async c=>{
    const report=await c.reports.findById(id);if(!report)throw new AccessDeniedError();const activity=await c.activities.findById(report.activityId);if(!activity)throw new AccessDeniedError();await this.actor(c,identity,activity.fichaId);return port(c).getReview(id);
  });}
  /** Explicit fixture initializer. Never exposed by institutional composition. No file proof is created. */
  async syntheticReview(identity:AuthenticatedIdentity,id:ReportId,key:string){
    if(!this.allowSyntheticReview)throw new AccessDeniedError();
    return this.work.runAtomic(async c=>{
      const report=await c.reports.findById(id);if(!report)throw new AccessDeniedError();const activity=await c.activities.findById(report.activityId);if(!activity)throw new AccessDeniedError();
      const actor=await this.actor(c,identity,activity.fichaId),duty=this.duty(actor,['planeacion']),repo=port(c);
      const replay=await this.replay(c,actor,'synthetic-review:'+id,key,{id});if(replay.previous)return replay.previous;
      if(await repo.getReview(id))throw new IncompatibleStateError();
      const plan=await repo.forActivity(report.activityId,report.period),scheduled=plan?.activities.find(a=>a.activityId===report.activityId);if(!plan||!scheduled)throw new IncompatibleStateError();
      const review=await repo.saveReview({reportId:id,fichaId:activity.fichaId,goalId:scheduled.goalId,state:'Enviado',origin:'synthetic-review',validations:[],returnedVersion:null,history:[this.event(actor,duty,'caso-sintetico-de-revision',report.activityId,'No acredita envío ni verificación de archivos.') ]},null);
      const result={review};await repo.completeCommand(replay.scope,replay.fingerprint,result);return result;
    });
  }
  async act(identity:AuthenticatedIdentity,id:ReportId,command:{key:string;expectedVersion:Version;action:ReviewAction;target:string;note:string}):Promise<PlanningResult>{
    text(command.note);text(command.target,64);version(command.expectedVersion);
    return this.work.runAtomic(async c=>{
      const report=await c.reports.findById(id);if(!report)throw new AccessDeniedError();const activity=await c.activities.findById(report.activityId);if(!activity)throw new AccessDeniedError();
      const actor=await this.actor(c,identity,activity.fichaId),repo=port(c);
      const allowed:Record<ReviewAction,readonly PlanningDuty[]>={'iniciar-revision':['planeacion'],observar:['planeacion','lider'],devolver:['planeacion','lider'],correccion:['gestor'],'validar-item':['planeacion'],socializar:['planeacion'],cerrar:['planeacion'],'solicitar-reapertura':['lider'],'solicitar-ajuste':['gestor','lider']};
      const roles=allowed[command.action];if(!roles)throw new IncompatibleStateError();const duty=this.duty(actor,roles);
      const replay=await this.replay(c,actor,'review:'+id,command.key,command);if(replay.previous)return replay.previous;
      const before=await repo.getReview(id);if(!before||before.version!==command.expectedVersion)throw new VersionConflictError();
      if(before.origin==='synthetic-review'&&!this.allowSyntheticReview)throw new AccessDeniedError();
      if(![activity.id,before.goalId].includes(command.target))throw new AccessDeniedError();
      let state=before.state,validations=[...before.validations],returnedVersion=before.returnedVersion;
      switch(command.action){
        case 'iniciar-revision':if(state!=='Enviado')throw new IncompatibleStateError();state='En revisión';break;
        case 'observar':if(!['En revisión','Devuelto con observación','Socializado'].includes(state))throw new IncompatibleStateError();break;
        case 'devolver':if(state!=='En revisión')throw new IncompatibleStateError();state='Devuelto con observación';returnedVersion=report.version;validations=[];break;
        case 'correccion':if(state!=='Devuelto con observación'||report.version===returnedVersion)throw new IncompatibleStateError();state='En revisión';break;
        case 'validar-item':if(state!=='En revisión')throw new IncompatibleStateError();validations=[...new Set([...validations,command.target])];if(validations.includes(activity.id)&&validations.includes(before.goalId))state='Validado';break;
        case 'socializar':if(state!=='Validado')throw new IncompatibleStateError();state='Socializado';break;
        case 'cerrar':if(state!=='Socializado')throw new IncompatibleStateError();state='Cierre del informe';break;
        case 'solicitar-reapertura':if(!['Socializado','Cierre del informe'].includes(state)||command.target!==before.goalId)throw new IncompatibleStateError();break;
        case 'solicitar-ajuste':if(command.target!==before.goalId)throw new IncompatibleStateError();break;
      }
      const event=this.event(actor,duty,command.action,command.target,command.note);let quarterHistory=before.quarterHistory;
      if(command.action==='socializar'||command.action==='cerrar'){
        const catalog=await repo.forActivity(report.activityId,report.period);if(!catalog)throw new IncompatibleStateError();canonicalQuarter(report.period);
        const detail=await repo.getReportDetail(report.id),evidenceIds=(await c.progress?.listEvidence(report.id)??[]).map(e=>e.id).sort();
        const body={report,difficulties:detail?.difficulties??null,evidenceIds,catalogVersion:catalog.version,catalog,stage:state as 'Socializado'|'Cierre del informe',capturedBy:actor.userId,capturedAt:event.at};
        const previous=quarterHistory??emptyQuarterHistory();quarterHistory={...previous,snapshots:[...previous.snapshots,{...body,id:event.id,fingerprint:this.tools.fingerprint(canonical(body))}]};
      }
      const review=await repo.saveReview({...before,state,validations,returnedVersion,...(quarterHistory?{quarterHistory}:{}),history:[...before.history,event]},before.version);
      const result={review};await repo.completeCommand(replay.scope,replay.fingerprint,result);return result;
    });
  }
  async previewImport(identity:AuthenticatedIdentity,ficha:FichaId,year:number,rows:readonly {code:string;title:string;applies:boolean;exceptionReason:string}[]){
    return this.work.runAtomic(async c=>{
      const actor=await this.actor(c,identity,ficha);this.duty(actor,['planeacion']);if(!Number.isInteger(year)||year<2027||year>2036||!Array.isArray(rows)||rows.length>500)throw new IncompatibleStateError();
      const existing=await port(c).getCatalog(ficha,year),seen=new Set(existing?.goals.map(g=>g.code)??[]);
      return rows.map((row,index)=>{
        const issues:string[]=[];
        if(!row||typeof row!=='object'||Array.isArray(row))return {row:index+1,code:null,applies:null,issues:['REGISTRO_INVALIDO']};
        if(typeof row.code!=='string'||!row.code.trim()||typeof row.title!=='string'||!row.title.trim()||typeof row.applies!=='boolean'||Object.keys(row).some(k=>!['code','title','applies','exceptionReason'].includes(k)))issues.push('REGISTRO_INVALIDO');
        if(typeof row.code==='string'){if(seen.has(row.code))issues.push('CODIGO_DUPLICADO');seen.add(row.code);}
        if(row.applies===false&&(typeof row.exceptionReason!=='string'||!row.exceptionReason.trim()))issues.push('EXCEPCION_SIN_JUSTIFICACION');
        return {row:index+1,code:typeof row.code==='string'?row.code:null,applies:typeof row.applies==='boolean'?row.applies:null,issues};
      });
    });
  }
}
