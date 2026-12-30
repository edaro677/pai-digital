import type {DocumentAccess,DocumentBinding,DocumentReferenceRegistry} from '../ports/documents.js';
import type {UnitOfWork} from '../ports/unitOfWork.js';
import type {AuthenticatedIdentity} from '../ports/identity.js';
import type {Clock} from '../ports/clock.js';
import type {EvidenceVerifier,ReportWindowPolicy} from '../ports/progress.js';
import type {FichaAuthorizationService} from '../authorization/service.js';
import type {AssociateEvidenceCommand} from './progress.js';
import type {EvidenceTarget,VerifiedFile} from '../../domain/evidence.js';
import type {Capability,ReportId} from '../../domain/types.js';
import {entityId,idempotencyKey,periodKey,utcInstant,version} from '../../domain/types.js';
import {validateTarget,validateEvidenceInput,validateVerifiedFile} from '../../domain/evidence.js';
import {AccessDeniedError,IncompatibleStateError,VersionConflictError} from '../../domain/errors.js';
import {assertPlannedWrite} from '../planning/service.js';

interface Resource {readonly reportId:ReportId;readonly period:string;readonly target:EvidenceTarget}
const clone=<T>(value:T):T=>JSON.parse(JSON.stringify(value)) as T;

/** Server-validated Entra identity only; never the Graph application's identity.
 * Reuses the existing ficha policy and real repository relationships. No cached grants.
 * Upload remains denied: no institutional write authorization is activated here. */
export class ReportDocumentAccess implements DocumentAccess {
 private readonly identity:AuthenticatedIdentity;
 constructor(private readonly work:UnitOfWork,private readonly authorization:FichaAuthorizationService,
  identity:AuthenticatedIdentity,private readonly clock:Clock,private readonly reportWindow?:ReportWindowPolicy){this.identity=clone(identity);}
 private assertSession(){if(utcInstant(this.identity.expiresAt)<=utcInstant(this.clock.now()))throw new AccessDeniedError();}
 async requireScope(resource:Resource,capability:Capability='poc:read'){
  resource=clone(resource);entityId('report',resource.reportId);periodKey(resource.period);validateTarget(resource.target);
  this.assertSession();
  return this.work.runAtomic(async context=>{
   const report=await context.reports.findById(resource.reportId);
   if(!report||report.id!==resource.reportId||report.period!==resource.period||report.activityId!==resource.target.activityId)throw new AccessDeniedError();
   const activity=await context.activities.findById(report.activityId);
   if(!activity||activity.id!==report.activityId)throw new AccessDeniedError();
   const actor=await this.authorization.requireAllowed(context,this.identity,activity.fichaId,capability);
   if(resource.target.kind==='goal'){
    const goalId=resource.target.goalId,links=await context.progress?.listGoals(activity.id);
    if(!links?.some(link=>link.activityId===activity.id&&link.goalId===goalId))throw new AccessDeniedError();
   }
   if(capability==='poc:edit-report'){
    await context.circuitWriteGuard?.assertActivity(report.activityId,report.period);
    if(report.state!=='poc-draft'||!context.progress||await context.progress.findSubmission(report.id))throw new IncompatibleStateError();
    await assertPlannedWrite(context,activity.id,report.period,this.clock.now(),report.id,this.reportWindow);
   }
   this.assertSession();return {report:clone(report),actorId:actor.userId};
  });
 }
 async authorize(input:Parameters<DocumentAccess['authorize']>[0]){
  if(input.operation!=='read')return false;
  try{const scope=await this.requireScope(input);return scope.actorId===input.actorId;}catch{return false;}
 }
}

/** Decorates a TRUSTED registry, never a client-supplied reference->URL mapping.
 * No in-memory or fabricated binding fallback when the durable source is absent. */
export class ScopedDocumentReferenceRegistry implements DocumentReferenceRegistry {
 constructor(private readonly source:DocumentReferenceRegistry,private readonly access:DocumentAccess,
  private readonly library:Readonly<{siteId:string;driveId:string}>){this.library=Object.freeze({...library});}
 async resolve(reference:string,reportId:Parameters<DocumentReferenceRegistry['resolve']>[1],actorId:Parameters<DocumentReferenceRegistry['resolve']>[2]):Promise<DocumentBinding|null>{
  if(typeof reference!=='string'||reference.length>256||!/^[A-Za-z0-9][A-Za-z0-9._:-]*$/.test(reference))return null;
  const found=await this.source.resolve(reference,reportId,actorId);if(!found)return null;const binding=clone(found);
  if(binding.siteId!==this.library.siteId||binding.driveId!==this.library.driveId||binding.reportId!==reportId||binding.actorId!==actorId)return null;
  entityId('report',binding.reportId);entityId('user',binding.actorId);periodKey(binding.period);validateTarget(binding.target);
  if(!binding.itemId||!binding.versionId||!await this.access.authorize({...binding,operation:'read'}))return null;
  return binding;
 }
}

/** Read-only preparation of the EXISTING association command. No upload, SQL mutation,
 * fabricated evidence, new endpoint or submission. A future authorized caller must use
 * ReportProgressService.associate, which rechecks authorization/version/idempotency and
 * records the declaration/audit atomically. This result is not a durable reservation. */
export class PrepareDocumentAssociation {
 constructor(private readonly access:ReportDocumentAccess,private readonly verifier:EvidenceVerifier){}
 async prepare(reportId:ReportId,input:AssociateEvidenceCommand){
  if(!input||Object.keys(input).some(key=>!['key','period','expectedVersion','evidence'].includes(key)))throw new IncompatibleStateError();
  const command=clone(input);idempotencyKey(command.key);periodKey(command.period);version(command.expectedVersion);validateEvidenceInput(command.evidence);
  const resource={reportId,period:command.period,target:command.evidence.target};
  const before=await this.access.requireScope(resource,'poc:edit-report');
  if(before.report.version!==command.expectedVersion)throw new VersionConflictError();
  const proof=clone(await this.verifier.verify(command.evidence,{report:before.report,actorId:before.actorId}));
  if(proof.status!=='verified')throw new IncompatibleStateError();validateVerifiedFile(proof);
  if(proof.storageReference!==command.evidence.storageReference||proof.authorizedForReportId!==reportId||proof.authorizedForUserId!==before.actorId||proof.mediaType!==command.evidence.mediaType||proof.sizeBytes!==command.evidence.sizeBytes)throw new IncompatibleStateError();
  // Recheck the real user, assignment, goal and report after external I/O.
  const after=await this.access.requireScope(resource,'poc:edit-report');
  if(after.report.version!==before.report.version||after.actorId!==before.actorId)throw new VersionConflictError();
  return {command:clone(command),file:clone(proof) as VerifiedFile,status:'verified-reference-prepared' as const,persisted:false as const,sqlWrites:0 as const};
 }
}

/** Explicit, approved server configuration. An opaque SQL ID is NEVER parsed as a number. */
export function mappedSharePointActivity(activityId:string,approved:readonly Readonly<{activityId:string;sharePointActivityId:number}>[]):number{
 entityId('activity',activityId);const ids=new Set<string>(),numbers=new Set<number>();
 for(const row of approved){entityId('activity',row.activityId);if(!Number.isSafeInteger(row.sharePointActivityId)||row.sharePointActivityId<1||ids.has(row.activityId)||numbers.has(row.sharePointActivityId))throw new IncompatibleStateError();ids.add(row.activityId);numbers.add(row.sharePointActivityId);}
 const match=approved.find(row=>row.activityId===activityId);if(!match)throw new IncompatibleStateError();return match.sharePointActivityId;
}
