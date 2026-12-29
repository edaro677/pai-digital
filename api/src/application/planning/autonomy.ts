import type {UnitOfWork,TransactionContext} from '../ports/unitOfWork.js';
import type {AuthenticatedIdentity} from '../ports/identity.js';
import type {PlanningAuthority} from '../ports/formulation.js';
import type {Clock} from '../ports/clock.js';
import type {ReportTools} from '../ports/reportTools.js';
import type {FichaAuthorizationService} from '../authorization/service.js';
import {RoleAwareFichaAuthorization} from '../authorization/roleAware.js';
import type {AuthorizationDecision} from '../authorization/service.js';
import type {FichaId,DependencyId,Capability,UserId} from '../../domain/types.js';
import {entityId,utcInstant} from '../../domain/types.js';
import {AccessDeniedError,IncompatibleStateError,VersionConflictError} from '../../domain/errors.js';
import type {PlanningEvent,PlanningResult} from '../../domain/formulation.js';
import {canonicalQuarter,text,validateCatalog,weightFindings} from '../../domain/formulation.js';
import {documentaryRetention} from '../../domain/quarterHistory.js';
import {semaphoreIntervals} from '../../domain/compliance.js';
import {PlanningService,planningReplay} from './service.js';
import type {FormulationScope} from '../../domain/autonomy.js';
type Binding={readonly userId:string;readonly objectId:string};
export interface AutonomyConfiguration {
 readonly approvalReference:string;readonly tenantId:string;readonly namespace:string;
 readonly years:readonly number[];readonly validFrom:string;readonly validUntil:string;
 readonly administrators:readonly (Binding&{readonly dependencyIds:readonly string[]})[];
 readonly managers:readonly Binding[];
 readonly earlyReporting?:{readonly approvalReference:string;readonly periods:readonly string[]};
}
const ports=(c:TransactionContext)=>{if(!c.autonomy||!c.formulation)throw new IncompatibleStateError();return {repo:c.autonomy,planning:c.formulation};};
/** Private approved authority, never derived from HTTP, email or frontend roles. */
export class AutonomyPolicy implements PlanningAuthority {
 readonly config:AutonomyConfiguration;
 constructor(configuration:AutonomyConfiguration,readonly clock:Clock){
  const c=JSON.parse(JSON.stringify(configuration)) as AutonomyConfiguration;
  entityId('tenant',c.tenantId);utcInstant(c.validFrom);utcInstant(c.validUntil);
  if(!/^[a-f0-9]{64}$/.test(c.approvalReference)||!/^[a-z][a-z0-9-]{2,15}$/.test(c.namespace)||c.namespace.startsWith('pilot')||c.validFrom>=c.validUntil||!Array.isArray(c.years)||!c.years.length||c.years.some(y=>!Number.isInteger(y)||y<2027||y>2036)||!Array.isArray(c.administrators)||!c.administrators.length||!Array.isArray(c.managers))throw new IncompatibleStateError();
  const ids=new Set(),objects=new Set();
  for(const b of [...c.administrators,...c.managers]){entityId('user',b.userId);entityId('directory-object',b.objectId);if(ids.has(b.userId)||objects.has(b.objectId))throw new IncompatibleStateError();ids.add(b.userId);objects.add(b.objectId);}
  for(const a of c.administrators){if(!Array.isArray(a.dependencyIds)||!a.dependencyIds.length)throw new IncompatibleStateError();a.dependencyIds.forEach((id:string)=>entityId('dependency',id));}
  if(c.earlyReporting){if(!/^[a-f0-9]{64}$/.test(c.earlyReporting.approvalReference)||!Array.isArray(c.earlyReporting.periods)||!c.earlyReporting.periods.length)throw new IncompatibleStateError();for(const p of c.earlyReporting.periods){if(!c.years.includes(canonicalQuarter(p).year))throw new IncompatibleStateError();}}
  this.config=Object.freeze(c);
 }
 active(){const at=this.clock.now();return this.config.validFrom<=at&&at<this.config.validUntil;}
 inNamespace(ficha:string){return ficha.startsWith(this.config.namespace+'-');}
 async resolve(identity:AuthenticatedIdentity,fichaId?:FichaId){
  if(!this.active()||identity.tenantId!==this.config.tenantId||identity.expiresAt<=this.clock.now()||fichaId&&!this.inNamespace(fichaId))return null;
  const admin=this.config.administrators.find(b=>b.objectId===identity.objectId),manager=this.config.managers.find(b=>b.objectId===identity.objectId),binding=admin??manager;
  return binding?{userId:entityId('user',binding.userId),duties:[admin?'planeacion' as const:'gestor' as const]}:null;
 }
 async user(c:TransactionContext,identity:AuthenticatedIdentity,adminOnly=false){
  const actor=await this.resolve(identity);if(!actor||adminOnly&&!actor.duties.includes('planeacion'))throw new AccessDeniedError();
  const user=await c.users.findByIdentity(identity.tenantId,identity.objectId);if(!user||!user.enabled||user.id!==actor.userId)throw new AccessDeniedError();return actor;
 }
 async scope(c:TransactionContext,ficha:FichaId){
  const row=await ports(c).repo.getScope(ficha),sheet=await c.fichas.findById(ficha);
  if(!row||!sheet||!this.inNamespace(ficha)||row.approvalReference!==this.config.approvalReference||!this.config.years.includes(row.year)||row.validFrom!==this.config.validFrom||row.validUntil!==this.config.validUntil)throw new AccessDeniedError();return {row,sheet};
 }
 async administrator(c:TransactionContext,identity:AuthenticatedIdentity,ficha?:FichaId,dependency?:DependencyId){
  const actor=await this.user(c,identity,true),binding=this.config.administrators.find(a=>a.userId===actor.userId)!;
  if(dependency&&!binding.dependencyIds.includes(dependency))throw new AccessDeniedError();
  if(ficha){const {row,sheet}=await this.scope(c,ficha);if(row.createdBy!==actor.userId||!binding.dependencyIds.includes(sheet.dependencyId))throw new AccessDeniedError();}
  return actor;
 }
}
export class AutonomyFichaAuthorization extends RoleAwareFichaAuthorization {
 constructor(private readonly policy:AutonomyPolicy){
  super(entityId('tenant',policy.config.tenantId),policy.clock,{
   isApplicable:(assignment,at)=>policy.config.validFrom<=at&&at<policy.config.validUntil
    &&assignment.validFrom<=at&&(assignment.validUntil===null||at<assignment.validUntil),
  },policy);
 }
 override async decide(c:TransactionContext,identity:AuthenticatedIdentity,ficha:FichaId,capability:Capability):Promise<AuthorizationDecision>{
  const base=await super.decide(c,identity,ficha,capability);if(!base.allowed)return base;
  try{await this.policy.scope(c,ficha);const actor=await this.policy.user(c,identity);if(actor.duties.includes('planeacion'))await this.policy.administrator(c,identity,ficha);return base;}catch(error){if(error instanceof AccessDeniedError)return {allowed:false};throw error;}
 }
}
export class FormulationAutonomyService {
 constructor(private readonly work:UnitOfWork,readonly policy:AutonomyPolicy,private readonly access:FichaAuthorizationService,private readonly tools:ReportTools){}
 private event(actor:UserId,action:string,target:string,note:string):PlanningEvent {text(note);return {id:this.tools.id('audit-event'),actor,duty:'planeacion',action,target,note,at:this.policy.clock.now()};}
 async bootstrap(identity:AuthenticatedIdentity){return this.work.runAtomic(async c=>{
  const actor=await this.policy.user(c,identity),admin=this.policy.config.administrators.find(a=>a.userId===actor.userId),managers=[];
  if(admin)for(const b of this.policy.config.managers){const u=await c.users.findById(entityId('user',b.userId));if(u?.enabled&&u.tenantId===identity.tenantId&&u.directoryObjectId===b.objectId)managers.push({id:u.id,label:u.alias});}
  return {canCreate:Boolean(admin),userId:actor.userId,dependencyIds:admin?.dependencyIds??[],years:this.policy.config.years,namespace:this.policy.config.namespace,managers,validFrom:this.policy.config.validFrom,validUntil:this.policy.config.validUntil};
 });}
 async createFicha(identity:AuthenticatedIdentity,command:{id:string;dependencyId:string;cycleLabel:string;year:number;justification:string;key:string}){
  text(command.cycleLabel,256);text(command.justification);const id=entityId('ficha',command.id),dependencyId=entityId('dependency',command.dependencyId);
  if(id.length>53||!this.policy.inNamespace(id)||!this.policy.config.years.includes(command.year))throw new AccessDeniedError();
  return this.work.runAtomic(async c=>{const actor=await this.policy.administrator(c,identity,undefined,dependencyId),{repo,planning}=ports(c);
   const replay=await planningReplay(c,actor,'autonomy:create-ficha',command.key,command,this.tools);if(replay.previous)return replay.previous;
   if(await c.fichas.findById(id)||!await repo.dependencyExists(dependencyId))throw new IncompatibleStateError();
   const ficha=await repo.createFicha({id,dependencyId,cycleLabel:command.cycleLabel}),formulationScope=await repo.createScope({fichaId:id,year:command.year,createdBy:actor.userId,approvalReference:this.policy.config.approvalReference,validFrom:utcInstant(this.policy.config.validFrom),validUntil:utcInstant(this.policy.config.validUntil)});
   await repo.createAssignment({id:entityId('assignment',this.tools.id('audit-event')),fichaId:id,userId:actor.userId,capability:'poc:read',enabled:true,validFrom:formulationScope.validFrom,validUntil:formulationScope.validUntil});
   const result:PlanningResult={ficha,formulationScope,event:this.event(actor.userId,'ficha-creada',id,command.justification)};await planning.completeCommand(replay.scope,replay.fingerprint,result);return result;
  });
 }
 async saveCatalog(identity:AuthenticatedIdentity,ficha:FichaId,command:Parameters<PlanningService['saveCatalog']>[2]){
  validateCatalog(command.input);if(!command.input.initiativeKind)throw new IncompatibleStateError();if(weightFindings(command.input).length)throw new IncompatibleStateError();
  return this.work.runAtomic(async c=>{const actor=await this.policy.administrator(c,identity,ficha);const {row}=await this.policy.scope(c,ficha);if(command.input.year!==row.year)throw new AccessDeniedError();
   const replay=await planningReplay(c,actor,'catalog:'+ficha,command.key,command,this.tools);if(replay.previous)return replay.previous;
   const planning=new PlanningService({runAtomic:fn=>fn(c)},this.access,this.policy,this.policy.clock,this.tools),result=await planning.saveCatalog(identity,ficha,command);
   // Local portfolio uses a NEW ficha-specific table. The existing annual portfolio is untouched.
   const repo=ports(c).planning,before=await repo.getPortfolio(row.year,ficha),catalog=result.catalog!;
   if(before&&before.history.at(-1)?.id===catalog.history.at(-1)?.id)return result;
   const line=ficha+'-linea',initiative=ficha+'-iniciativa';
   const portfolio={year:row.year,lines:[{id:line,title:catalog.line,visualIdentity:null}],initiatives:[{id:initiative,lineId:line,title:catalog.initiative,kind:catalog.initiativeKind!}],goals:catalog.goals.map(g=>({id:g.id,code:g.code,title:g.title,indicator:g.indicator,lineId:line,initiativeId:initiative,sources:[{fichaId:ficha,goalId:g.id}],mode:'source-only' as const,measurementSource:{fichaId:ficha,goalId:g.id}})),semaphoreConvention:'upper-provisional' as const,retentionPolicy:documentaryRetention,calculationPolicy:'general-20261211-with-excel2026-comparison' as const,semaphorePolicy:{version:'planeacion-20261211' as const,intervals:semaphoreIntervals},history:[...(before?.history??[]),catalog.history.at(-1)!]};
   await repo.savePortfolio(portfolio,before?.version??null,ficha);return result;
  });
 }
 async approveManager(identity:AuthenticatedIdentity,ficha:FichaId,command:{proposalId:string;expectedCatalogVersion:string;justification:string;key:string}){
  text(command.justification);entityId('audit-event',command.proposalId);
  return this.work.runAtomic(async c=>{const actor=await this.policy.administrator(c,identity,ficha),{row}=await this.policy.scope(c,ficha),{repo,planning}=ports(c);
   const replay=await planningReplay(c,actor,'autonomy:approve:'+ficha,command.key,command,this.tools);if(replay.previous)return replay.previous;
   const catalog=await planning.getCatalog(ficha,row.year);if(!catalog||catalog.version!==command.expectedCatalogVersion)throw new VersionConflictError();if(weightFindings(catalog).length)throw new IncompatibleStateError();
   const proposal=(await planning.listAssignmentProposals(ficha)).find(p=>p.id===command.proposalId);
   if(!proposal||proposal.role!=='gestor'||proposal.fichaId!==ficha||proposal.requestedBy!==actor.userId||proposal.validFrom<row.validFrom||proposal.validUntil>row.validUntil||proposal.validFrom>=proposal.validUntil||proposal.validUntil<=this.policy.clock.now()||await repo.findApproval(proposal.id))throw new IncompatibleStateError();
   const candidate=this.policy.config.managers.find(u=>u.userId===proposal.userId),user=await c.users.findById(proposal.userId);
   if(!candidate||!user?.enabled||user.tenantId!==identity.tenantId||user.directoryObjectId!==candidate.objectId||user.id===actor.userId)throw new AccessDeniedError();
   const existing=await c.assignments.listByUserAndFicha(user.id,ficha);if(existing.some(a=>a.enabled&&(a.validUntil===null||a.validUntil>proposal.validFrom)&&a.validFrom<proposal.validUntil))throw new IncompatibleStateError();
   const assignmentIds=[];for(const capability of ['poc:read','poc:edit-report'] as const){const id=entityId('assignment',this.tools.id('audit-event'));assignmentIds.push(id);await repo.createAssignment({id,fichaId:ficha,userId:user.id,capability,enabled:true,validFrom:utcInstant(proposal.validFrom),validUntil:utcInstant(proposal.validUntil)});}
   const result:PlanningResult={assignmentApproval:{proposalId:proposal.id,fichaId:ficha,userId:user.id,assignmentIds,approvedBy:actor.userId,approvedAt:this.policy.clock.now()},event:this.event(actor.userId,'asignacion-activada',ficha,command.justification)};
   await planning.completeCommand(replay.scope,replay.fingerprint,result);return result;
  });
 }
 async decisions(identity:AuthenticatedIdentity,ficha:FichaId){return this.work.runAtomic(async c=>{await this.policy.administrator(c,identity,ficha);const {planning,repo}=ports(c),rows=[];for(const p of await planning.listAssignmentProposals(ficha))rows.push({proposal:p,approval:await repo.findApproval(p.id)});return rows;});}
 async fichaScope(identity:AuthenticatedIdentity,ficha:FichaId):Promise<FormulationScope>{return this.work.runAtomic(async c=>{await this.access.requireAllowed(c,identity,ficha,'poc:read');return (await this.policy.scope(c,ficha)).row;});}
}
