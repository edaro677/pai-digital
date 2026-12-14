import type {UnitOfWork} from '../ports/unitOfWork.js';
import type {PlanningAuthority} from '../ports/formulation.js';
import type {AuthenticatedIdentity} from '../ports/identity.js';
import type {Clock} from '../ports/clock.js';
import type {ReportTools} from '../ports/reportTools.js';
import type {FichaAuthorizationService} from '../authorization/service.js';
import type {FichaId,ReportId,UserId,Version} from '../../domain/types.js';
import {entityId,utcInstant} from '../../domain/types.js';
import {AccessDeniedError,IncompatibleStateError,VersionConflictError} from '../../domain/errors.js';
import {text} from '../../domain/formulation.js';
import {assertAdjustment,assertReopening,emptyQuarterHistory} from '../../domain/quarterHistory.js';
import {requirePlanningActor,planningReplay} from './service.js';

/** Proposal persistence only. Neither a request nor a prepared window enables report writes. No institutional HTTP composition. */
export class QuarterGovernanceService {
 constructor(private readonly work:UnitOfWork,private readonly access:FichaAuthorizationService,private readonly authority:PlanningAuthority,private readonly clock:Clock,private readonly tools:ReportTools,private readonly syntheticAdministration=false){}
 async prepare(identity:AuthenticatedIdentity,id:ReportId,command:{key:string;expectedVersion:Version;reason:string;proposal:
   {kind:'adjustment';snapshotId:string;destinationReportId:ReportId;quantity:string}|
   {kind:'reopening';requestReference:string;requester:UserId;from:string;until:string}}){
  text(command.reason);
  return this.work.runAtomic(async c=>{
   const report=await c.reports.findById(id);if(!report)throw new AccessDeniedError();const activity=await c.activities.findById(report.activityId);if(!activity||!c.formulation)throw new AccessDeniedError();
   const actor=await requirePlanningActor(c,identity,activity.fichaId,this.access,this.authority);
   if(!actor.duties.includes('planeacion'))throw new AccessDeniedError();
   const replay=await planningReplay(c,actor,'quarter-proposal:'+id,command.key,command,this.tools);if(replay.previous)return replay.previous;
   const before=await c.formulation.getReview(id);if(!before||before.version!==command.expectedVersion)throw new VersionConflictError();
   if(!['Socializado','Cierre del informe'].includes(before.state))throw new IncompatibleStateError();
   const history=before.quarterHistory??emptyQuarterHistory(),at=this.clock.now(),event={id:this.tools.id('audit-event'),action:'propuesta-'+command.proposal.kind,actor:actor.userId,duty:'planeacion' as const,at,note:command.reason,target:before.goalId};
   let next=history;
   if(command.proposal.kind==='adjustment'){
    const p=command.proposal,snapshot=history.snapshots.find(s=>s.id===p.snapshotId),destination=await c.reports.findById(p.destinationReportId);
    if(!snapshot||!destination)throw new AccessDeniedError();const destActivity=await c.activities.findById(destination.activityId);if(!destActivity||destActivity.fichaId!==activity.fichaId)throw new AccessDeniedError();
    await requirePlanningActor(c,identity,destActivity.fichaId,this.access,this.authority);assertAdjustment(snapshot,destination,p.quantity);
    next={...history,adjustments:[...history.adjustments,{id:event.id,snapshotId:snapshot.id,destinationReportId:destination.id,destinationPeriod:destination.period,quantity:p.quantity,reason:command.reason,requestedBy:actor.userId,requestedAt:at,status:'pending-functional-confirmation'}]};
   }else if(command.proposal.kind==='reopening'){
    const p=command.proposal;text(p.requestReference,256);const from=utcInstant(p.from),until=utcInstant(p.until);assertReopening(report.period,from,until);if(from<at)throw new IncompatibleStateError();
    const requester=await c.users.findById(entityId('user',p.requester));if(!requester||!requester.enabled||requester.tenantId!==identity.tenantId)throw new AccessDeniedError();
    next={...history,reopenings:[...history.reopenings,{id:event.id,requestReference:p.requestReference,requestedBy:requester.id,preparedBy:actor.userId,from,until,reason:command.reason,status:'pending-functional-confirmation'}]};
   }else throw new IncompatibleStateError();
   const review=await c.formulation.saveReview({...before,quarterHistory:next,history:[...before.history,event]},before.version),result={review};await c.formulation.completeCommand(replay.scope,replay.fingerprint,result);return result;
  });
 }
 /** Prepared expiry audit, safe to poll: fixed idempotency scope per proposal, no historic state rewritten. */
 async observeExpiry(identity:AuthenticatedIdentity,id:ReportId,proposalId:string,expectedVersion:Version){
  entityId('audit-event',proposalId);
  return this.work.runAtomic(async c=>{
   const report=await c.reports.findById(id),activity=report?await c.activities.findById(report.activityId):null;if(!activity||!c.formulation)throw new AccessDeniedError();
   const actor=await requirePlanningActor(c,identity,activity.fichaId,this.access,this.authority);if(!actor.duties.includes('planeacion'))throw new AccessDeniedError();
   const replay=await planningReplay(c,actor,'reopening-proposal-expiry:'+id,proposalId,{proposalId},this.tools);if(replay.previous)return replay.previous;
   const before=await c.formulation.getReview(id);if(before?.history.some(e=>e.action==='ventana-propuesta-vencida'&&e.target===proposalId))return {review:before};if(!before||before.version!==expectedVersion)throw new VersionConflictError();
   const proposal=before.quarterHistory?.reopenings.find(r=>r.id===proposalId),at=this.clock.now();if(!proposal||at<proposal.until)throw new IncompatibleStateError();
   const event={id:this.tools.id('audit-event'),action:'ventana-propuesta-vencida',actor:actor.userId,duty:'planeacion' as const,at,note:'Vencimiento UTC observado; nunca concedió edición.',target:proposalId};
   const review=await c.formulation.saveReview({...before,history:[...before.history,event]},before.version),result={review};await c.formulation.completeCommand(replay.scope,replay.fingerprint,result);return result;
  });
 }
 /** Only isolated tests can opt in. Uses already approved incoming assignments; NEVER creates or enables access. */
 async reassignSynthetic(identity:AuthenticatedIdentity,ficha:FichaId,command:{key:string;year:number;expectedVersion:Version;outgoing:UserId;incoming:UserId;reason:string}){
  if(!this.syntheticAdministration)throw new AccessDeniedError();text(command.reason);
  return this.work.runAtomic(async c=>{
   const actor=await requirePlanningActor(c,identity,ficha,this.access,this.authority);if(!actor.duties.includes('planeacion')||!c.formulation||command.outgoing===command.incoming||command.outgoing===actor.userId)throw new AccessDeniedError();
   const replay=await planningReplay(c,actor,'responsible-reassignment:'+ficha,command.key,command,this.tools);if(replay.previous)return replay.previous;
   const before=await c.formulation.getCatalog(ficha,command.year);if(!before||before.version!==command.expectedVersion)throw new VersionConflictError();
   if(!before.responsibleIds.includes(command.outgoing)||before.responsibleIds.includes(command.incoming))throw new IncompatibleStateError();
   const incoming=await c.users.findById(command.incoming),outgoing=await c.users.findById(command.outgoing),at=this.clock.now();
   if(!incoming?.enabled||incoming.tenantId!==identity.tenantId||!outgoing||outgoing.tenantId!==identity.tenantId)throw new AccessDeniedError();
   const assignments=await c.assignments.listByUserAndFicha(command.incoming,ficha);
   if(!['poc:read','poc:edit-report'].every(cap=>assignments.some(a=>a.capability===cap&&a.enabled&&a.validFrom<=at&&(a.validUntil===null||at<a.validUntil))))throw new AccessDeniedError();
   const revokedAssignmentIds:string[]=[];
   for(const row of await c.assignments.listByUserAndFicha(command.outgoing,ficha)){if(row.enabled){await c.assignments.setEnabled(row.id,row.version,false);revokedAssignmentIds.push(row.id);}}
   const event={id:this.tools.id('audit-event'),action:'responsable-reasignado-sintetico',actor:actor.userId,duty:'planeacion' as const,at,note:command.reason,target:ficha};
   const catalog=await c.formulation.saveCatalog({...before,responsibleIds:before.responsibleIds.map(u=>u===command.outgoing?command.incoming:u),history:[...before.history,event]},before.version);
   const result={catalog,event,reassignment:{outgoingUserId:command.outgoing,incomingUserId:command.incoming,revokedAssignmentIds}};
   await c.formulation.completeCommand(replay.scope,replay.fingerprint,result);return result;
  });
 }
}
