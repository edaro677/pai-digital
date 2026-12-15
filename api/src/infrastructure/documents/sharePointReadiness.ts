import type {GraphRequest,GraphResponse} from './graphStore.js';
export interface SharePointLibraryProfile {readonly hostname:string;readonly sitePath:string;readonly siteId:string;readonly driveId:string;readonly listId:string;readonly libraryName:string;readonly libraryPath:string}
export interface LibraryColumn {readonly name:string;readonly displayName:string;readonly type:'text'|'choice'|'number'|'other';readonly required:boolean;readonly readOnly:boolean;readonly defaultValue:string|null;readonly choices:readonly string[]}
export class SharePointReadinessError extends Error {
 constructor(readonly code:'INVALID_PROFILE'|'GRAPH_ACCESS_DENIED'|'GRAPH_NOT_FOUND'|'GRAPH_UNAVAILABLE'|'RESOURCE_MISMATCH'|'COLUMN_MISMATCH',readonly stage:string,readonly httpStatus:number|null=null){super('Comprobación documental no confirmada.');this.name='SharePointReadinessError';delete this.stack;}
}
const obj=(v:unknown):Record<string,unknown>=>{if(!v||typeof v!=='object'||Array.isArray(v))throw Error();return v as Record<string,unknown>;};
const guid=(v:string)=>/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(v);
const identifier=(v:string)=>typeof v==='string'&&/^[A-Za-z0-9!.,_-]{1,256}$/.test(v);
export function validateLibraryProfile(p:SharePointLibraryProfile){
 if(!p||Object.keys(p).some(k=>!['hostname','sitePath','siteId','driveId','listId','libraryName','libraryPath'].includes(k))||!/^([a-z0-9-]+\.)+sharepoint\.com$/.test(p.hostname)
  ||!/^\/sites\/[A-Za-z0-9_-]+$/.test(p.sitePath)||!identifier(p.driveId)||!guid(p.listId)||!p.libraryName||p.libraryName.length>128||!p.libraryPath.startsWith(p.sitePath+'/')||/[?#\\%]/.test(p.libraryPath))throw new SharePointReadinessError('INVALID_PROFILE','PROFILE');
 const parts=p.siteId.split(',');if(parts.length!==3||parts[0]!==p.hostname||!guid(parts[1])||!guid(parts[2]))throw new SharePointReadinessError('INVALID_PROFILE','PROFILE');
 const url=new URL('https://'+p.hostname+p.libraryPath);if(url.pathname!==p.libraryPath||url.username||url.password||url.port)throw new SharePointReadinessError('INVALID_PROFILE','PROFILE');
}
/** Metadata only. No items/contents and no modification of columns, permissions, resources or defaults. */
export class SharePointLibraryProbe {
 readonly #profile:SharePointLibraryProfile;
 constructor(profile:SharePointLibraryProfile,private readonly request:GraphRequest,private readonly token:()=>Promise<string>,private readonly progress:(stage:string)=>void=()=>{}){validateLibraryProfile(profile);this.#profile=Object.freeze({...profile});}
 private async get(path:string,stage:string){
  this.progress(stage);let r:GraphResponse;
  try{r=await this.request('https://graph.microsoft.com/v1.0'+path,{method:'GET',redirect:'manual',headers:{Authorization:'Bearer '+await this.token()}});}catch{throw new SharePointReadinessError('GRAPH_UNAVAILABLE',stage);}
  if(r.status!==200)throw new SharePointReadinessError(r.status===401||r.status===403?'GRAPH_ACCESS_DENIED':r.status===404?'GRAPH_NOT_FOUND':'GRAPH_UNAVAILABLE',stage,r.status);
  try{return obj(await r.json());}catch{throw new SharePointReadinessError('GRAPH_UNAVAILABLE',stage,r.status);}
 }
 async inspect(){
  const p=this.#profile,site='/sites/'+encodeURIComponent(p.siteId),list=site+'/lists/'+encodeURIComponent(p.listId),drive='/drives/'+encodeURIComponent(p.driveId);
  const s=await this.get(site+'?$select=id,webUrl','SITE');
  if(s.id!==p.siteId||s.webUrl!=='https://'+p.hostname+p.sitePath)throw new SharePointReadinessError('RESOURCE_MISMATCH','SITE');
  const d=await this.get(drive+'?$select=id,name,driveType,webUrl','DRIVE');
  if(d.id!==p.driveId||d.driveType!=='documentLibrary'||typeof d.webUrl!=='string')throw new SharePointReadinessError('RESOURCE_MISMATCH','DRIVE');
  const driveUrl=new URL(d.webUrl);if(driveUrl.origin!=='https://'+p.hostname||driveUrl.pathname.replace(/\/$/,'')!==p.libraryPath||driveUrl.search||driveUrl.hash)throw new SharePointReadinessError('RESOURCE_MISMATCH','DRIVE');
  const l=await this.get(list+'?$select=id,name,displayName,webUrl,list','LIST');
  if(l.id!==p.listId||obj(l.list).template!=='documentLibrary')throw new SharePointReadinessError('RESOURCE_MISMATCH','LIST');
  const link=await this.get(list+'/drive?$select=id','LIST_DRIVE');if(link.id!==p.driveId)throw new SharePointReadinessError('RESOURCE_MISMATCH','LIST_DRIVE');
  const root=await this.get(drive+'/root?$select=id,parentReference','ROOT');if(typeof root.id!=='string'||!identifier(root.id)||root.parentReference&&obj(root.parentReference).driveId!==p.driveId)throw new SharePointReadinessError('RESOURCE_MISMATCH','ROOT');
  const columns:LibraryColumn[]=[];let next:string|null=list+'/columns?$select=name,displayName,text,choice,number,required,readOnly,defaultValue';let pages=0;
  while(next){
   if(++pages>10)throw new SharePointReadinessError('GRAPH_UNAVAILABLE','COLUMNS');const page=await this.get(next,'COLUMNS');if(!Array.isArray(page.value))throw new SharePointReadinessError('GRAPH_UNAVAILABLE','COLUMNS');
   for(const raw of page.value){const c=obj(raw);if(typeof c.name!=='string'||typeof c.displayName!=='string')throw new SharePointReadinessError('GRAPH_UNAVAILABLE','COLUMNS');const type=c.text?'text':c.choice?'choice':c.number?'number':'other',choice=c.choice?obj(c.choice):null;
    columns.push({name:c.name,displayName:c.displayName,type,required:c.required===true,readOnly:c.readOnly===true,defaultValue:c.defaultValue&&typeof obj(c.defaultValue).value==='string'?String(obj(c.defaultValue).value):null,choices:choice&&Array.isArray(choice.choices)&&choice.choices.every(v=>typeof v==='string')?choice.choices as string[]:[]});
   }
   next=null;if(page['@odata.nextLink']!==undefined){const u=new URL(String(page['@odata.nextLink']));if(u.origin!=='https://graph.microsoft.com'||u.pathname!=='/v1.0'+list+'/columns'||u.username||u.password||u.hash)throw new SharePointReadinessError('RESOURCE_MISMATCH','COLUMNS');next=u.pathname.slice('/v1.0'.length)+u.search;}
  }
  const expected={CodigoMeta:'text',Trimestre:'choice',Periodo:'text',ActividadId:'number'} as const;
  const fieldChecks=Object.entries(expected).map(([name,type])=>{const matches=columns.filter(c=>c.name===name);return {name,expectedType:type,found:matches.length===1,typeMatches:matches.length===1&&matches[0].type===type,column:matches.length===1?matches[0]:null};});
  return {profile:p,rootItemId:root.id,columns,summary:{status:'OK' as const,authentication:'application-client-credentials' as const,graphAcceptedApplicationToken:true,siteMatches:true,driveMatches:true,listMatches:true,listDriveBinding:true,libraryNameMatches:d.name===p.libraryName,columns:fieldChecks,activityMapping:{sqlType:'opaque-string',sharePointType:'number',equivalenceAssumed:false,approvedMappingRequired:true},existingFilesDownloaded:0,writes:0}};
 }
}
