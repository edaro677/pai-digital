import {readDocumentJournal} from './document-journal.mjs';
import {evidenceLibrary as profile} from './sharepoint-development-profile.mjs';
/** Recovery reads only IDs recorded before the failed upload. No destination from HTTP. */
export async function inspectDocumentTrial(name,{request,token,readiness}){
 const saved=await readDocumentJournal(name);
 if(saved.siteId!==profile.siteId||saved.driveId!==profile.driveId||saved.rootId!==readiness.rootItemId||saved.createdFolder!==true||saved.cleanup===true||typeof saved.folderId!=='string'||!/^[A-Za-z0-9!.,_-]{1,256}$/.test(saved.folderId))throw Error('OWNERSHIP_NOT_CONFIRMED');
 const base='https://graph.microsoft.com/v1.0/drives/'+encodeURIComponent(profile.driveId)+'/items/'+encodeURIComponent(saved.folderId);
 const get=async suffix=>{const response=await request(base+suffix,{method:'GET',redirect:'manual',headers:{Authorization:'Bearer '+await token()}});if(response.status!==200)throw Error('RECOVERY_READ_FAILED');return response.json();};
 const folder=await get('?$select=id,name,folder,parentReference,eTag');
 if(folder.id!==saved.folderId||folder.name!==saved.folderName||!folder.folder||folder.parentReference?.id!==saved.rootId||folder.parentReference?.driveId!==saved.driveId)throw Error('OWNERSHIP_NOT_CONFIRMED');
 const children=await get('/children?$select=id,name,size,file,parentReference,eTag');
 if(!Array.isArray(children.value)||children['@odata.nextLink'])throw Error('INVENTORY_NOT_EXACT');
 return {status:'OK',stage:'OWNED_DOCUMENT_RECOVERY_READ_ONLY',ownedFolderConfirmed:true,childCount:children.value.length,
  children:children.value.map(item=>({syntheticNamePattern:typeof item.name==='string'&&/^pai-[a-f0-9-]+\.txt$/.test(item.name),file:item.file!==undefined,sizeBytes:Number.isSafeInteger(item.size)?item.size:null,expectedParent:item.parentReference?.id===saved.folderId&&item.parentReference?.driveId===saved.driveId})),
  uploadRepeated:false,remoteWrites:0,sqlWrites:0};
}
