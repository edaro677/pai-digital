import {createHash,randomUUID} from 'node:crypto';
import type {DocumentAccess,DocumentBinding,DocumentReferenceRegistry,DocumentUpload,DocumentVersionReader,UploadedDocument} from '../../application/ports/documents.js';
import {entityId,periodKey} from '../../domain/types.js';
import {validateTarget,targetKey} from '../../domain/evidence.js';
export interface GraphResponse {readonly status:number;readonly headers:{get(name:string):string|null};json():Promise<unknown>;readonly body:AsyncIterable<Uint8Array>|null}
export type GraphRequest=(url:string,init:Readonly<{method:string;headers:Readonly<Record<string,string>>;body?:string|Uint8Array;redirect:'manual'}>)=>Promise<GraphResponse>;
/** Optional real HTTP transport; constructing it performs no I/O. The store enforces destination allowlists. */
export function boundedGraphRequest(fetcher:typeof fetch=fetch):GraphRequest{
 return async(url,init)=>{const result=await fetcher(url,{...init,...(init.body instanceof Uint8Array?{body:Buffer.from(init.body)}:{}),signal:AbortSignal.timeout(10000)});return {status:result.status,headers:result.headers,json:()=>result.json(),body:result.body};};
}
export interface SharePointConfiguration {readonly siteId:string;readonly driveId:string;readonly uploadFolderId:string;readonly downloadHosts:readonly string[];readonly maxBytes:number;readonly mediaTypes:readonly string[]}
type Dependencies={readonly request:GraphRequest;readonly acquireGraphToken:(actorId:string)=>Promise<string>;readonly registry:DocumentReferenceRegistry;readonly access:DocumentAccess;readonly uploadsAuthorized?:boolean;readonly uploadMode?:'session'|'single-request';readonly onUploadIntent?:(name:string)=>Promise<void>;readonly onUploadTrace?:(stage:string,status:number|null)=>void;readonly onReadTrace?:(stage:string,status:number|null)=>void};
type Json=Record<string,unknown>;
const object=(v:unknown):Json=>{if(!v||typeof v!=='object'||Array.isArray(v))throw new DocumentStoreError('INVALID_RESPONSE');return v as Json;};
const id=(v:unknown)=>{if(typeof v!=='string'||!/^[A-Za-z0-9!.,_-]{1,256}$/.test(v))throw new DocumentStoreError('INVALID_CONFIGURATION');return v;};
export type DocumentStoreCode='INVALID_CONFIGURATION'|'ACCESS_DENIED'|'NOT_FOUND'|'RATE_LIMITED'|'UNAVAILABLE'|'INVALID_RESPONSE'|'INTEGRITY_MISMATCH'|'UPLOAD_DISABLED'|'UPLOAD_UNCONFIRMED';
export class DocumentStoreError extends Error {constructor(readonly code:DocumentStoreCode){super('Operación documental no confirmada.');this.name='DocumentStoreError';delete this.stack;}}
/** No default configuration, credentials, network client or enabling from HTTP. Not composed institutionally. */
export class GraphDocumentStore implements DocumentVersionReader {
 private readonly config:SharePointConfiguration;
 constructor(configuration:SharePointConfiguration,private readonly dependencies:Dependencies){
  if(!configuration||Object.keys(configuration).some(k=>!['siteId','driveId','uploadFolderId','downloadHosts','maxBytes','mediaTypes'].includes(k)))throw new DocumentStoreError('INVALID_CONFIGURATION');
  id(configuration.siteId);id(configuration.driveId);id(configuration.uploadFolderId);
  if(!Number.isSafeInteger(configuration.maxBytes)||configuration.maxBytes<1||configuration.maxBytes>250*1024*1024||!Array.isArray(configuration.downloadHosts)||!configuration.downloadHosts.length||configuration.downloadHosts.some(h=>typeof h!=='string'||!/^([a-z0-9-]+\.)+[a-z]{2,}$/.test(h)||/localhost/.test(h))||!Array.isArray(configuration.mediaTypes)||!configuration.mediaTypes.length||configuration.mediaTypes.some(t=>!/^[-\w.]+\/[-\w.+]+$/.test(t)))throw new DocumentStoreError('INVALID_CONFIGURATION');
  this.config=Object.freeze({...configuration,downloadHosts:Object.freeze([...configuration.downloadHosts]),mediaTypes:Object.freeze([...configuration.mediaTypes])});
 }
 private base(){return 'https://graph.microsoft.com/v1.0/drives/'+encodeURIComponent(this.config.driveId);}
 private async request(url:string,method:string,actor:string,body?:string|Uint8Array,extra:Record<string,string>={}){
  const token=await this.dependencies.acquireGraphToken(actor);if(typeof token!=='string'||!token||/[\r\n]/.test(token))throw new DocumentStoreError('ACCESS_DENIED');
  let response:GraphResponse;try{response=await this.dependencies.request(url,{method,redirect:'manual',headers:{Authorization:'Bearer '+token,...extra},...(body!==undefined?{body}:{})});}catch{if(method!=='GET')try{this.dependencies.onUploadTrace?.('UPLOAD_REQUEST_NETWORK_FAILURE',null);}catch{}throw new DocumentStoreError(method==='GET'?'UNAVAILABLE':'UPLOAD_UNCONFIRMED');}
  if(method!=='GET')try{this.dependencies.onUploadTrace?.('UPLOAD_REQUEST_RESPONSE',response.status);}catch{}
  else try{this.dependencies.onReadTrace?.('DOCUMENT_GET_RESPONSE',response.status);}catch{}
  if(method!=='GET'&&response.status>=400)try{const error=object(object(await response.json()).error).code;const known:Record<string,string>={invalidRequest:'INVALID_REQUEST',accessDenied:'ACCESS_DENIED',notSupported:'NOT_SUPPORTED',nameAlreadyExists:'NAME_ALREADY_EXISTS',quotaLimitReached:'QUOTA_LIMIT_REACHED',generalException:'GENERAL_EXCEPTION'};this.dependencies.onUploadTrace?.('UPLOAD_ERROR_'+(typeof error==='string'?known[error]??'UNCLASSIFIED':'UNCLASSIFIED'),response.status);}catch{}
  if(response.status===401||response.status===403)throw new DocumentStoreError('ACCESS_DENIED');if(response.status===404)throw new DocumentStoreError('NOT_FOUND');if(response.status===429)throw new DocumentStoreError('RATE_LIMITED');if(response.status>=400)throw new DocumentStoreError(method==='GET'?'UNAVAILABLE':'UPLOAD_UNCONFIRMED');return response;
 }
 private async json(url:string,actor:string){const r=await this.request(url,'GET',actor);if(r.status!==200)throw new DocumentStoreError('INVALID_RESPONSE');try{return object(await r.json());}catch{throw new DocumentStoreError('INVALID_RESPONSE');}}
 private signedUrl(value:string|null){try{const u=new URL(value??'');if(u.protocol!=='https:'||u.username||u.password||u.port||!this.config.downloadHosts.includes(u.hostname))throw Error();return u.href;}catch{throw new DocumentStoreError('ACCESS_DENIED');}}
 private async library(actor:string){const r=await this.json('https://graph.microsoft.com/v1.0/sites/'+encodeURIComponent(this.config.siteId)+'/drives?$select=id',actor);if(!Array.isArray(r.value)||!r.value.some(v=>object(v).id===this.config.driveId))throw new DocumentStoreError('ACCESS_DENIED');}
 private async permit(binding:DocumentBinding,operation:'read'|'upload'){
  if(binding.siteId!==this.config.siteId||binding.driveId!==this.config.driveId)throw new DocumentStoreError('ACCESS_DENIED');
  entityId('report',binding.reportId);entityId('user',binding.actorId);periodKey(binding.period);validateTarget(binding.target);id(binding.itemId);id(binding.versionId);
  if(await this.dependencies.access.authorize({reportId:binding.reportId,actorId:binding.actorId,period:binding.period,target:binding.target,operation})!==true)throw new DocumentStoreError('ACCESS_DENIED');
 }
 async inspect(reference:string,scope:Parameters<DocumentVersionReader['inspect']>[1]){
  try{return await this.inspectSafe(reference,scope);}catch(e){if(e instanceof DocumentStoreError)throw e;throw new DocumentStoreError('INVALID_RESPONSE');}
 }
 private async inspectSafe(reference:string,scope:Parameters<DocumentVersionReader['inspect']>[1]){
  if(typeof reference!=='string'||reference.length>256||/[\/\\?@=]/.test(reference)||scope.siteId!==this.config.siteId||scope.driveId!==this.config.driveId)throw new DocumentStoreError('ACCESS_DENIED');
  const b=await this.dependencies.registry.resolve(reference,scope.reportId,scope.actorId);
  if(!b||b.reportId!==scope.reportId||b.actorId!==scope.actorId||b.period!==scope.period||targetKey(b.target)!==targetKey(scope.target))throw new DocumentStoreError('ACCESS_DENIED');await this.permit(b,'read');await this.library(scope.actorId);
  const path=this.base()+'/items/'+encodeURIComponent(b.itemId),item=await this.json(path+'?$select=id,file,parentReference,eTag,cTag,size',scope.actorId);
  if(item.id!==b.itemId||object(item.parentReference).driveId!==b.driveId)throw new DocumentStoreError('ACCESS_DENIED');
  const mediaType=object(item.file).mimeType;if(typeof mediaType!=='string'||!this.config.mediaTypes.includes(mediaType))throw new DocumentStoreError('INVALID_RESPONSE');
  const version=await this.json(path+'/versions/'+encodeURIComponent(b.versionId),scope.actorId),size=version.size;
  if(version.id!==b.versionId||!Number.isSafeInteger(size)||Number(size)<0||Number(size)>this.config.maxBytes)throw new DocumentStoreError('INVALID_RESPONSE');
  // Graph's version-content API explicitly excludes the current version. Determine
  // which resource is requested BEFORE downloading; never retry a failed read as latest.
  const current=await this.json(path+'/versions/current',scope.actorId),isCurrent=current.id===b.versionId;
  if(typeof current.id!=='string')throw new DocumentStoreError('INVALID_RESPONSE');
  if(isCurrent&&(typeof item.eTag!=='string'||!item.eTag||/[\r\n]/.test(item.eTag)||item.size!==size||current.size!==size))throw new DocumentStoreError('INVALID_RESPONSE');
  let content=await this.request(isCurrent?path+'/content':path+'/versions/'+encodeURIComponent(b.versionId)+'/content','GET',scope.actorId,undefined,isCurrent?{'If-Match':String(item.eTag)}:{});
  if(content.status===302){const url=this.signedUrl(content.headers.get('location'));try{content=await this.dependencies.request(url,{method:'GET',headers:{},redirect:'manual'});try{this.dependencies.onReadTrace?.('DOCUMENT_CONTENT_RESPONSE',content.status);}catch{}}catch{throw new DocumentStoreError('UNAVAILABLE');}}
  if(content.status!==200||!content.body)throw new DocumentStoreError('INVALID_RESPONSE');
  const hash=createHash('sha256');let actual=0;for await(const chunk of content.body){actual+=chunk.byteLength;if(actual>Number(size)||actual>this.config.maxBytes)throw new DocumentStoreError('INTEGRITY_MISMATCH');hash.update(chunk);}
  if(actual!==size)throw new DocumentStoreError('INTEGRITY_MISMATCH');
  if(isCurrent){
   const after=await this.json(path+'?$select=id,file,parentReference,eTag,cTag,size',scope.actorId),afterVersion=await this.json(path+'/versions/current',scope.actorId);
   if(after.id!==b.itemId||object(after.parentReference).driveId!==b.driveId||after.eTag!==item.eTag||after.cTag!==item.cTag||after.size!==size||object(after.file).mimeType!==mediaType||afterVersion.id!==b.versionId||afterVersion.size!==size)throw new DocumentStoreError('INTEGRITY_MISMATCH');
  }
  return {exists:true,file:true,siteId:b.siteId,driveId:b.driveId,itemId:b.itemId,immutableVersion:b.versionId,sha256:hash.digest('hex'),digestSource:'content-bytes' as const,mediaType,sizeBytes:actual,authorizedActorId:scope.actorId,authorizedReportId:scope.reportId};
 }
 /** New uniquely named file only. Session/chunk requests are never automatically retried. Receipt is not verification. */
 async bindingForUpload(uploaded:UploadedDocument,actorId:DocumentUpload['actorId']):Promise<DocumentBinding>{
  if(uploaded.status!=='uploaded-unverified'||uploaded.siteId!==this.config.siteId||uploaded.driveId!==this.config.driveId||!this.dependencies.uploadsAuthorized)throw new DocumentStoreError('ACCESS_DENIED');
  const path=this.base()+'/items/'+encodeURIComponent(id(uploaded.itemId));
  const item=await this.json(path+'?$select=id,name,parentReference,file,size',actorId),current=await this.json(path+'/versions/current',actorId);
  if(uploaded.fileName!==undefined&&item.name!==uploaded.fileName)throw new DocumentStoreError('INTEGRITY_MISMATCH');
  if(item.id!==uploaded.itemId||object(item.parentReference).driveId!==this.config.driveId||object(item.parentReference).id!==this.config.uploadFolderId||item.size!==uploaded.sizeBytes||object(item.file).mimeType!==uploaded.mediaType||current.size!==uploaded.sizeBytes)throw new DocumentStoreError('INVALID_RESPONSE');
  const binding={siteId:this.config.siteId,driveId:this.config.driveId,itemId:uploaded.itemId,versionId:id(current.id),reportId:uploaded.reportId,actorId,period:uploaded.period,target:uploaded.target};
  await this.permit(binding,'read');return binding;
 }
 async upload(input:DocumentUpload){
  if(this.dependencies.uploadsAuthorized!==true)throw new DocumentStoreError('UPLOAD_DISABLED');
  try{
   // Node Buffers share memory through slice(); own the upload snapshot before awaiting authorization.
   if(!(input.bytes instanceof Uint8Array))throw new DocumentStoreError('INVALID_RESPONSE');
   input={...input,target:{...input.target},bytes:Uint8Array.from(input.bytes)};
   entityId('report',input.reportId);entityId('user',input.actorId);periodKey(input.period);validateTarget(input.target);
   if(!(input.bytes instanceof Uint8Array)||!input.bytes.byteLength||input.bytes.byteLength>this.config.maxBytes||!this.config.mediaTypes.includes(input.mediaType)||!/^.{1,120}\.[A-Za-z0-9]{1,10}$/.test(input.name)||/[\/\\\u0000-\u001f]/.test(input.name))throw new DocumentStoreError('INVALID_RESPONSE');
   if(await this.dependencies.access.authorize({reportId:input.reportId,actorId:input.actorId,period:input.period,target:input.target,operation:'upload'})!==true)throw new DocumentStoreError('ACCESS_DENIED');await this.library(input.actorId);
   const name='pai-'+randomUUID()+'.'+input.name.split('.').at(-1)!.toLowerCase();
   await this.dependencies.onUploadIntent?.(name);
   let receipt:Json|null=null;const total=input.bytes.byteLength;
   if(this.dependencies.uploadMode==='single-request'){
    // Explicit trusted choice before I/O, never an automatic retry/fallback after a failed session.
    if(total>4*1024*1024)throw new DocumentStoreError('INVALID_RESPONSE');
    const uploaded=await this.request(this.base()+'/items/'+encodeURIComponent(this.config.uploadFolderId)+':/'+encodeURIComponent(name)+':/content?@microsoft.graph.conflictBehavior=fail','PUT',input.actorId,input.bytes,{'Content-Type':input.mediaType,'If-None-Match':'*'});
    if(uploaded.status!==201)throw new DocumentStoreError('UPLOAD_UNCONFIRMED');receipt=object(await uploaded.json());
   }else{
   const session=await this.request(this.base()+'/items/'+encodeURIComponent(this.config.uploadFolderId)+':/'+encodeURIComponent(name)+':/createUploadSession','POST',input.actorId,JSON.stringify({item:{name,'@microsoft.graph.conflictBehavior':'fail'}}),{'Content-Type':'application/json'});
   try{this.dependencies.onUploadTrace?.('UPLOAD_SESSION_RESPONSE',session.status);}catch{}
   if(session.status!==200)throw new DocumentStoreError('UPLOAD_UNCONFIRMED');const uploadUrl=this.signedUrl(String(object(await session.json()).uploadUrl??''));
   const chunkSize=320*1024;
   for(let start=0;start<total;start+=chunkSize){const end=Math.min(start+chunkSize,total),response=await this.dependencies.request(uploadUrl,{method:'PUT',redirect:'manual',headers:{'Content-Length':String(end-start),'Content-Range':`bytes ${start}-${end-1}/${total}`},body:input.bytes.slice(start,end)});
    try{this.dependencies.onUploadTrace?.('UPLOAD_CHUNK_RESPONSE',response.status);}catch{}
    if(end<total){if(response.status!==202)throw new DocumentStoreError('UPLOAD_UNCONFIRMED');}else{if(response.status!==201&&response.status!==200)throw new DocumentStoreError('UPLOAD_UNCONFIRMED');receipt=object(await response.json());}}
   }
   if(!receipt||typeof receipt.id!=='string'||receipt.size!==total||object(receipt.parentReference).driveId!==this.config.driveId||object(receipt.parentReference).id!==this.config.uploadFolderId){try{this.dependencies.onUploadTrace?.('UPLOAD_RECEIPT_MISMATCH',null);}catch{}throw new DocumentStoreError('UPLOAD_UNCONFIRMED');}
   return {status:'uploaded-unverified' as const,itemId:id(receipt.id),siteId:this.config.siteId,driveId:this.config.driveId,reportId:input.reportId,target:input.target,period:input.period,sizeBytes:total,mediaType:input.mediaType,fileName:name};
  }catch(e){if(e instanceof DocumentStoreError)throw e;throw new DocumentStoreError('UPLOAD_UNCONFIRMED');}
 }
}
