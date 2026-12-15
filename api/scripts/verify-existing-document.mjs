import {readDocumentJournal} from './document-journal.mjs';
import {ensureDocumentGraphBridge,closeDocumentGraphBridge} from './document-graph-bridge.mjs';
/** Fixed trusted recovery module. Verification has a transport that CANNOT mutate Graph. */
export async function verifyExistingDocument(name,deps,cleanup=false,{bridge=true}={}){
 const state=await readDocumentJournal(name);if(state.uploaded!==true||!state.itemId||state.cleanup===true)throw Error('EXISTING_UPLOADED_DOCUMENT_REQUIRED');
 const revision=Date.now();
 const {ControlledDocumentTrial}=await import('./sharepoint-controlled-trial.mjs?revision='+revision);
 const {GraphDocumentStore}=await import('../.local-build/infrastructure/documents/graphStore.js?revision='+revision);
 const request=async(url,init)=>{if(!cleanup&&init.method!=='GET')throw Error('RECOVERY_READ_ONLY');return deps.request(url,init);};
 const controller=new ControlledDocumentTrial({...deps,request,nonce:state.run,existingState:state,storeFactory:(config,ports)=>new GraphDocumentStore(config,ports)});
 if(cleanup)await closeDocumentGraphBridge();
 const result=await controller.run('ONE_SYNTHETIC_FILE_AND_SELECTIVE_CLEANUP',{retainForSql:!cleanup});
 if(result.status==='OK'&&!cleanup&&bridge){
  await ensureDocumentGraphBridge(async()=>{
   const fresh=await verifyExistingDocument(name,deps,false,{bridge:false});if(fresh.status!=='OK')throw Error('DOCUMENT_READ_REJECTED');
   const receipt=await readDocumentJournal(name),d=fresh.document;
   return {format:'document-receipt-v1',reference:d.storageReference,siteId:d.siteId,driveId:d.driveId,itemId:d.itemId,versionId:d.versionId,reportId:d.reportId,actorId:d.actorId,period:d.period,target:d.target,evidenceId:'synthetic-document-trial-evidence',name:d.name,mediaType:d.mediaType,sizeBytes:d.sizeBytes,proof:receipt.proof};
  });
 }
 return result;
}
