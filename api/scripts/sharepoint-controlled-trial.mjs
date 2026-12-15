import {createHash,randomUUID} from 'node:crypto';
import {createDocumentJournal} from './document-journal.mjs';
import {GraphDocumentStore} from '../.local-build/infrastructure/documents/graphStore.js';
import {SharePointEvidenceVerifier} from '../.local-build/infrastructure/documents/sharePointVerifier.js';
import {evidenceLibrary as profile} from './sharepoint-development-profile.mjs';

export const trialApproval='ONE_SYNTHETIC_FILE_AND_SELECTIVE_CLEANUP';
class TrialError extends Error {
 constructor(stage,code){super('Ensayo documental no confirmado.');this.stage=stage;this.code=code;delete this.stack;}
}
const identifier=v=>typeof v==='string'&&/^[A-Za-z0-9!.,_-]{1,256}$/.test(v);
const etag=v=>typeof v==='string'&&v.length>0&&v.length<512&&!/[\r\n]/.test(v);
/** Operator-only, one-shot, fixed library. No HTTP registration, SQL, general DELETE or retry.
 * The receipt contains only technical IDs/hashes. Never tokens, credentials or signed URLs. */
export class ControlledDocumentTrial {
 #used=false;#cleanup=null;
 constructor({request,token,readiness,progress=()=>{},journal,nonce=randomUUID(),existingState=null,uploadMode='session',storeFactory=(config,deps)=>new GraphDocumentStore(config,deps)}){
  this.request=request;this.token=token;this.readiness=readiness;this.progress=progress;
  if(!/^[a-f0-9-]{36}$/.test(nonce))throw new TrialError('PRECHECK','INVALID_NONCE');
  this.nonce=nonce;this.existingState=existingState;this.uploadMode=uploadMode;this.storeFactory=storeFactory;this.journal=journal??createDocumentJournal(nonce,{existing:existingState!==null});
 }
 async run(approval,{retainForSql=false}={}){
  if(approval!==trialApproval||this.#used)throw new TrialError('PRECHECK','APPROVAL_OR_ONESHOT_REQUIRED');
  const r=this.readiness;
  if(!r||r.profile.siteId!==profile.siteId||r.profile.driveId!==profile.driveId||r.profile.listId!==profile.listId||!identifier(r.rootItemId)
   ||!r.summary.columns.every(c=>c.found&&c.typeMatches)||r.columns.some(c=>['CodigoMeta','Periodo','ActividadId'].includes(c.name)&&c.required)
   ||!r.summary.columns.some(c=>c.name==='Trimestre'&&c.column?.defaultValue==='T1'))throw new TrialError('PRECHECK','SCHEMA_OR_ACTIVITY_MAPPING_REQUIRED');
  this.#used=true;
  const base='https://graph.microsoft.com/v1.0/drives/'+encodeURIComponent(profile.driveId),folderName='pai-document-trial-'+this.nonce;
  const state={run:this.nonce,siteId:profile.siteId,driveId:profile.driveId,rootId:r.rootItemId,folderName,folderId:null,itemId:null,stage:'BEFORE_CREATE',createdFolder:false,uploaded:false,verified:false,cleanup:false,sqlWrites:0};
  const save=async stage=>{state.stage=stage;await this.journal({...state});this.progress(stage);};
  const call=async(path,method='GET',body,match)=>{
   let result;try{result=await this.request(base+path,{method,redirect:'manual',headers:{Authorization:'Bearer '+await this.token(),...(body?{'Content-Type':'application/json'}:{}),...(match?{'If-Match':match}:{})},...(body?{body:JSON.stringify(body)}:{})});}
   catch{throw new TrialError(state.stage,method==='GET'?'READ_UNCONFIRMED':'WRITE_AMBIGUOUS');}
   return result;
  };
  const get=async path=>{const result=await call(path);if(result.status!==200)throw new TrialError(state.stage,'READ_NOT_CONFIRMED');return result.json();};
  const children=async id=>{const page=await get('/items/'+encodeURIComponent(id)+'/children?$select=id,name,parentReference,file,folder,eTag,size');if(!Array.isArray(page.value)||page['@odata.nextLink'])throw new TrialError(state.stage,'INVENTORY_NOT_EXACT');return page.value;};
  const folderMatches=f=>f.id===state.folderId&&f.name===folderName&&f.folder&&f.parentReference?.driveId===profile.driveId&&f.parentReference?.id===r.rootItemId&&etag(f.eTag);
  try{
   // Persist intent BEFORE the first remote mutation. A failed/ambiguous POST is never retried.
   let folder;
   if(this.existingState){
    const prior=this.existingState;
    if(prior.run!==this.nonce||prior.folderName!==folderName||prior.siteId!==profile.siteId||prior.driveId!==profile.driveId||prior.rootId!==r.rootItemId||prior.createdFolder!==true||(!prior.uploaded&&prior.itemId!==null)||(prior.uploaded&&!identifier(prior.itemId))||!identifier(prior.folderId))throw new TrialError('RECOVERY','UNCONFIRMED_OWNERSHIP');
    if(prior.uploaded){state.itemId=prior.itemId;state.uploaded=true;state.expectedFileName=prior.expectedFileName;state.sha256=prior.sha256;state.sizeBytes=prior.sizeBytes;}
    state.folderId=prior.folderId;state.createdFolder=true;await save('BEFORE_REUSE_OWNED_EMPTY_FOLDER');
    folder=await get('/items/'+encodeURIComponent(prior.folderId)+'?$select=id,name,folder,parentReference,eTag');
   }else{
    await save('BEFORE_CREATE');
    const created=await call('/items/'+encodeURIComponent(r.rootItemId)+'/children','POST',{name:folderName,folder:{},'@microsoft.graph.conflictBehavior':'fail'});
    if(created.status!==201)throw new TrialError(state.stage,'CREATE_NOT_CONFIRMED');folder=await created.json();
   }
   if(!identifier(folder.id))throw new TrialError(state.stage,'CREATE_NOT_CONFIRMED');state.folderId=folder.id;state.createdFolder=true;await save(this.existingState?'OWNED_FOLDER_VERIFIED':'FOLDER_CREATED');
   const initialChildren=await children(folder.id);
   if(!folderMatches(folder)||(state.uploaded?(initialChildren.length!==1||initialChildren[0].id!==state.itemId||initialChildren[0].name!==state.expectedFileName):initialChildren.length!==0))throw new TrialError(state.stage,'FOLDER_SCOPE_MISMATCH');
   const bytes=Buffer.from('PAI Digital · archivo sintético sin información institucional · á 😀 漢字\n','utf8'),hash=createHash('sha256').update(bytes).digest('hex');
   const context={reportId:'synthetic-document-trial-report',actorId:'synthetic-document-trial-actor',period:'2027-Q1',target:{kind:'activity',activityId:'synthetic-document-trial-activity'}};
   // Technical adapter test only. This scoped synthetic actor is NOT an institutional user or SQL assignment.
   let binding=null;const reference='trial:'+this.nonce;
   const access={authorize:async input=>input.reportId===context.reportId&&input.actorId===context.actorId&&input.period===context.period&&input.target.kind==='activity'&&input.target.activityId===context.target.activityId};
   const store=this.storeFactory({siteId:profile.siteId,driveId:profile.driveId,uploadFolderId:folder.id,downloadHosts:[profile.hostname],maxBytes:1024*1024,mediaTypes:['text/plain']},
    {request:this.request,acquireGraphToken:this.token,registry:{resolve:async(ref,report,actor)=>ref===reference&&report===context.reportId&&actor===context.actorId?binding:null},access,uploadsAuthorized:!state.uploaded,uploadMode:this.uploadMode,onUploadIntent:async name=>{state.expectedFileName=name;await save('UPLOAD_INTENT_SAVED');},onUploadTrace:(stage,status)=>this.progress(stage+(status===null?'':'_HTTP_'+status)),onReadTrace:(stage,status)=>this.progress(stage+(status===null?'':'_HTTP_'+status))});
   if(!state.uploaded){
    await save('BEFORE_UPLOAD');
    const receipt=await store.upload({...context,name:'ensayo.txt',mediaType:'text/plain',bytes});state.itemId=receipt.itemId;state.uploaded=true;state.sha256=hash;state.sizeBytes=bytes.length;await save('UPLOADED');
   }else if(state.sha256!==hash||state.sizeBytes!==bytes.length)throw new TrialError('RECOVERY','CONTENT_MANIFEST_MISMATCH');
   await save('READ_FILE_METADATA');
   const itemPath='/items/'+encodeURIComponent(state.itemId),metadata=await get(itemPath+'?$select=id,name,size,file,parentReference,eTag');
   if(metadata.id!==state.itemId||metadata.parentReference?.id!==folder.id||metadata.parentReference?.driveId!==profile.driveId||metadata.file?.mimeType!=='text/plain'||metadata.size!==bytes.length||metadata.name!==state.expectedFileName||!/^pai-[a-f0-9-]+\.txt$/.test(metadata.name)||!etag(metadata.eTag))throw new TrialError(state.stage,'ITEM_SCOPE_MISMATCH');
   await save('READ_VERSION_LIST');
   const versions=await get(itemPath+'/versions?$select=id,size');if(!Array.isArray(versions.value)||versions.value.length!==1||versions['@odata.nextLink']||!identifier(versions.value[0].id)||versions.value[0].size!==bytes.length)throw new TrialError(state.stage,'VERSION_NOT_EXACT');
   binding={...context,siteId:profile.siteId,driveId:profile.driveId,itemId:state.itemId,versionId:versions.value[0].id};state.versionId=binding.versionId;
   await save('IMMUTABLE_CONTENT_CHECK');
   const checked=await store.inspect(reference,{...context,siteId:profile.siteId,driveId:profile.driveId});if(checked.sha256!==hash)throw new TrialError(state.stage,'HASH_MISMATCH');
   await save('EVIDENCE_VERIFIER');
   const verifier=new SharePointEvidenceVerifier({siteId:profile.siteId,driveId:profile.driveId},store,{now:()=>new Date().toISOString()});
   const proof=await verifier.verify({id:'synthetic-document-trial-evidence',target:context.target,storageReference:reference,name:'ensayo.txt',mediaType:'text/plain',sizeBytes:bytes.length},{report:{id:context.reportId,period:context.period},actorId:context.actorId});
   if(proof.sha256!==hash||proof.storageVersion!==binding.versionId)throw new TrialError(state.stage,'HASH_MISMATCH');state.verified=true;state.proof=proof;await save('VERIFIED_BEFORE_CLEANUP');
   this.#cleanup=async()=>{
   // Cleanup only after evidence is durable locally and the exact active inventory is proven.
   const inventory=await children(folder.id),freshFolder=await get('/items/'+encodeURIComponent(folder.id)+'?$select=id,name,folder,parentReference,eTag');
   if(!folderMatches(freshFolder)||inventory.length!==1||inventory[0].id!==state.itemId||inventory[0].name!==metadata.name||inventory[0].eTag!==metadata.eTag||inventory[0].size!==bytes.length||inventory[0].parentReference?.id!==folder.id||inventory[0].parentReference?.driveId!==profile.driveId||!inventory[0].file)throw new TrialError(state.stage,'CLEANUP_INVENTORY_MISMATCH');
   await save('BEFORE_DELETE_FILE');const removed=await call(itemPath,'DELETE',undefined,metadata.eTag);if(removed.status!==204)throw new TrialError(state.stage,'DELETE_NOT_CONFIRMED');await save('FILE_REMOVED');
   const empty=await children(folder.id),lastFolder=await get('/items/'+encodeURIComponent(folder.id)+'?$select=id,name,folder,parentReference,eTag');if(empty.length!==0||!folderMatches(lastFolder))throw new TrialError(state.stage,'CLEANUP_INVENTORY_MISMATCH');
   await save('BEFORE_DELETE_FOLDER');const removedFolder=await call('/items/'+encodeURIComponent(folder.id),'DELETE',undefined,lastFolder.eTag);if(removedFolder.status!==204)throw new TrialError(state.stage,'DELETE_NOT_CONFIRMED');
   if((await call(itemPath)).status!==404||(await call('/items/'+encodeURIComponent(folder.id))).status!==404)throw new TrialError(state.stage,'ACTIVE_RESIDUE_NOT_EXCLUDED');
   state.cleanup=true;await save('COMPLETED');return {status:'OK',technicalAdapterTest:true,institutionalUserAuthorizationTest:false,upload:true,immutableVersion:true,evidenceVerifier:true,sha256Matches:true,cleanup:true,activeResidues:0,recycleBinPurged:false,sqlWrites:0};
   };
   if(retainForSql){await save('RETAINED_FOR_SQL');return {status:'OK',technicalAdapterTest:true,institutionalUserAuthorizationTest:false,upload:true,immutableVersion:true,evidenceVerifier:true,sha256Matches:true,retainedForSql:true,cleanup:false,document:{...binding,storageReference:reference,name:metadata.name,mediaType:'text/plain',sizeBytes:bytes.length,sha256:hash},reviewReceipt:'pai-document-trial-'+this.nonce+'.json',sqlWrites:0};}
   return await this.cleanup();
  }catch(error){
   const failedAt=state.stage;try{await save('STOPPED_FOR_REVIEW');}catch{}
   return {status:'FAILED',stage:failedAt,category:error instanceof TrialError?error.code:'DOCUMENT_TRIAL_NOT_CONFIRMED',technicalCode:typeof error?.code==='string'&&['EACCES','EPERM','ENOENT','ENOSPC','EEXIST','ACCESS_DENIED','UPLOAD_UNCONFIRMED','NOT_FOUND','UNAVAILABLE','INTEGRITY_MISMATCH','INVALID_RESPONSE','INVALID_CONFIGURATION'].includes(error.code)?error.code:null,createdFolder:state.createdFolder,uploadConfirmed:state.uploaded,verified:state.verified,cleanup:state.cleanup,automaticRetry:false,reviewReceipt:'pai-document-trial-'+this.nonce+'.json',sqlWrites:0};
  }
 }
 async cleanup(){
  if(!this.#cleanup)throw new TrialError('CLEANUP','VERIFIED_OWNERSHIP_REQUIRED');
  const result=await this.#cleanup();this.#cleanup=null;return result;
 }
}
