import type {AuthenticatedIdentity} from '../ports/identity.js';
import type {UnitOfWork} from '../ports/unitOfWork.js';
import type {Clock} from '../ports/clock.js';
import type {ReportTools} from '../ports/reportTools.js';
import type {ReportWindowPolicy,EvidenceVerifier} from '../ports/progress.js';
import type {DocumentWriter,DocumentReferenceRegistry,DocumentAccess,DocumentBinding} from '../ports/documents.js';
import type {FichaAuthorizationService} from '../authorization/service.js';
import type {ReportId,Version} from '../../domain/types.js';
import type {EvidenceTarget} from '../../domain/evidence.js';
import type {StoredDocumentReceipt} from '../../domain/documentReceipt.js';
import type {PlanningResult} from '../../domain/formulation.js';
import {entityId,idempotencyKey,periodKey,version} from '../../domain/types.js';
import {validateEvidenceInput} from '../../domain/evidence.js';
import {documentReceiptScope,validateDocumentReceipt} from '../../domain/documentReceipt.js';
import {IncompatibleStateError,VersionConflictError} from '../../domain/errors.js';
import {ReportDocumentAccess} from './documents.js';
import {ReportProgressService} from './progress.js';
export interface UploadCommand {readonly key:string;readonly expectedVersion:Version;readonly period:string;readonly target:EvidenceTarget;readonly name:string;readonly mediaType:string;readonly bytes:Uint8Array}
export interface UploadDependencies {
 readonly library:Readonly<{siteId:string;driveId:string}>;
 readonly hashBytes:(bytes:Uint8Array)=>string;
 readonly createWriter:(access:DocumentAccess,registry:DocumentReferenceRegistry,onIntent:(name:string)=>Promise<void>)=>DocumentWriter;
 readonly createVerifier:(writer:DocumentWriter)=>EvidenceVerifier;
}
/** One remote attempt, durable intent BEFORE PUT, immutable verification and existing atomic
 * association. SQL/Graph are not a distributed transaction; failed uploads remain for review.
 * Replays of an unfinished intent never upload again. No automatic file deletion. */
export class ReportDocumentUpload {
 constructor(private readonly work:UnitOfWork,private readonly authorization:FichaAuthorizationService,private readonly clock:Clock,private readonly tools:ReportTools,private readonly dependencies:UploadDependencies,private readonly reportWindow?:ReportWindowPolicy){}
 async upload(identity:AuthenticatedIdentity,reportId:ReportId,input:UploadCommand){
  return this.perform(identity,reportId,input,false);
 }
 /** Explicit recovery of a durably confirmed upload. This path NEVER calls upload(). */
 async recoverUploaded(identity:AuthenticatedIdentity,reportId:ReportId,input:UploadCommand){
  return this.perform(identity,reportId,input,true);
 }
 private async perform(identity:AuthenticatedIdentity,reportId:ReportId,input:UploadCommand,recover:boolean){
  const command={...input,key:idempotencyKey(input.key),period:periodKey(input.period),expectedVersion:version(input.expectedVersion),target:{...input.target},bytes:Uint8Array.from(input.bytes)};
  if(command.bytes.byteLength<1||command.bytes.byteLength>4*1024*1024)throw new IncompatibleStateError();
  const hash=this.dependencies.hashBytes(command.bytes);if(!/^[a-f0-9]{64}$/.test(hash))throw new IncompatibleStateError();
  const documentAccess=new ReportDocumentAccess(this.work,this.authorization,identity,this.clock,this.reportWindow);
  const scope=await documentAccess.requireScope({reportId,period:command.period,target:command.target},'poc:edit-report');
  const fingerprint=this.tools.fingerprint(JSON.stringify([command.expectedVersion,command.period,command.target,command.name,command.mediaType,hash,command.bytes.byteLength]));
  const intentScope=JSON.stringify(['document-upload-intent-v1',reportId]);
  let recovery: {reference:string;itemId:string;fileName:string}|null=null;
  if(recover){
   recovery=await this.work.runAtomic(async c=>{
    if(!c.formulation)throw new IncompatibleStateError();
    const intent=await c.formulation.findCommand(intentScope),state=intent?.result.documentUploadIntent;
    if(!state||state.state!=='intent'||!/^document:[a-f0-9]{64}$/.test(state.reference))throw new IncompatibleStateError();
    const dispatched=await c.formulation.findCommand(JSON.stringify(['document-upload-dispatch-v1',state.reference]));
    const uploaded=await c.formulation.findCommand(JSON.stringify(['document-upload-result-v1',state.reference]));
    const dispatchState=dispatched?.result.documentUploadIntent,uploadedState=uploaded?.result.documentUploadIntent;
    if(!dispatchState||!uploadedState||dispatchState.state!=='dispatched'||uploadedState.state!=='uploaded'||typeof dispatchState.fileName!=='string'||!/^pai-[a-f0-9-]{36}\.[a-z0-9]{1,10}$/.test(dispatchState.fileName)||typeof uploadedState.itemId!=='string'||!/^[A-Za-z0-9!.,_-]{1,256}$/.test(uploadedState.itemId))throw new IncompatibleStateError();
    for(const entry of [intent,dispatched,uploaded]){
     const value=entry!.result.documentUploadIntent!;
     if(entry!.fingerprint!==fingerprint||value.reportId!==reportId||value.actorId!==scope.actorId||value.period!==command.period||value.reference!==state.reference||value.sha256!==hash||value.sizeBytes!==command.bytes.byteLength)throw new IncompatibleStateError();
    }
    return {reference:state.reference,itemId:uploadedState.itemId,fileName:dispatchState.fileName};
   });
  }
  const reference=recovery?.reference??'document:'+this.tools.fingerprint(JSON.stringify([scope.actorId,reportId,command.key]));
  if(recovery)command.key=idempotencyKey('pai:document-recovery:'+reference.slice(9));
  const evidence={id:entityId('evidence','doc-'+reference.slice(9,59)),storageReference:reference,name:command.name,mediaType:command.mediaType,sizeBytes:command.bytes.byteLength,target:command.target};validateEvidenceInput(evidence);
  const progress=new ReportProgressService(this.work,this.authorization,this.clock,this.tools,{reportWindow:this.reportWindow});
  const previous=await this.work.runAtomic(c=>c.formulation!.findCommand(documentReceiptScope(reference)));
  if(previous){const stored=previous.result.documentReceipt;validateDocumentReceipt(stored!);
   if(stored!.proof.sha256!==hash)throw new IncompatibleStateError();
   return progress.associateDocument(identity,reportId,{key:command.key,expectedVersion:command.expectedVersion,period:command.period,evidence},stored!);
  }
  if(scope.report.version!==command.expectedVersion)throw new VersionConflictError();
  // One file attempt per report for this bounded pilot, including competing keys.
  const base={reportId,actorId:scope.actorId,reference,period:command.period,sha256:hash,sizeBytes:command.bytes.byteLength};
  const journal=async(key:string,state:NonNullable<PlanningResult['documentUploadIntent']>)=>this.work.runAtomic(async c=>{
   const activity=await c.activities.findById(scope.report.activityId);if(!activity||activity.id!==command.target.activityId)throw new IncompatibleStateError();
   await this.authorization.requireAllowed(c,identity,activity.fichaId,'poc:edit-report');
   if(!c.formulation||await c.formulation.findCommand(key))throw new IncompatibleStateError();
   await c.formulation.completeCommand(key,fingerprint,{documentUploadIntent:state});
  });
  if(!recovery)await journal(intentScope,{...base,state:'intent'});
  let binding:DocumentBinding|null=null;
  const registry:DocumentReferenceRegistry={resolve:async(ref,id,actor)=>binding&&ref===reference&&id===reportId&&actor===scope.actorId?binding:null};
  const access:DocumentAccess={authorize:async resource=>{try{const current=await documentAccess.requireScope(resource,resource.operation==='upload'?'poc:edit-report':'poc:read');return current.actorId===resource.actorId;}catch{return false;}}};
  const writer=this.dependencies.createWriter(access,registry,name=>{
   if(recovery)throw new IncompatibleStateError();
   return journal(JSON.stringify(['document-upload-dispatch-v1',reference]),{...base,state:'dispatched',fileName:name});
  });
  const uploaded=recovery?{status:'uploaded-unverified' as const,siteId:this.dependencies.library.siteId,driveId:this.dependencies.library.driveId,itemId:recovery.itemId,fileName:recovery.fileName,reportId,period:command.period,target:command.target,sizeBytes:command.bytes.byteLength,mediaType:command.mediaType}:await writer.upload({reportId,actorId:scope.actorId,period:command.period,target:command.target,name:command.name,mediaType:command.mediaType,bytes:command.bytes});
  if(!recovery)await journal(JSON.stringify(['document-upload-result-v1',reference]),{...base,state:'uploaded',itemId:uploaded.itemId});
  binding=await writer.bindingForUpload(uploaded,scope.actorId);
  const proof=await this.dependencies.createVerifier(writer).verify(evidence,{report:scope.report,actorId:scope.actorId});
  if(proof.status!=='verified'||proof.sha256!==hash||proof.storageVersion!==binding.versionId)throw new IncompatibleStateError();
  const receipt:StoredDocumentReceipt={format:'document-receipt-v1',reference,siteId:this.dependencies.library.siteId,driveId:this.dependencies.library.driveId,itemId:binding.itemId,versionId:binding.versionId,reportId,actorId:scope.actorId,period:command.period,target:command.target,evidenceId:evidence.id,name:command.name,mediaType:command.mediaType,sizeBytes:evidence.sizeBytes,proof};
  validateDocumentReceipt(receipt);
  // Existing service rechecks role, assignment, version, reporting window and idempotency atomically.
  return progress.associateDocument(identity,reportId,{key:command.key,expectedVersion:command.expectedVersion,period:command.period,evidence},receipt);
 }
}
