import type {ApiRequest,Session,WorkspaceRuntime,RequestOptions} from './contracts';
import type {InstitutionalConfiguration} from './institutional';
import {ApiError} from './errors';
interface PilotSession extends Session {pilot:true;planningReads:true;planningWrites:boolean;documentVerificationAvailable:boolean;documentUploadsAvailable:boolean;pilotScope:{fichaId:string;activityIds:string[];period:string}}
const runtimes=new WeakSet<WorkspaceRuntime>();
export const isInstitutionalPilotRuntime=(runtime:unknown):runtime is WorkspaceRuntime=>Boolean(runtime&&typeof runtime==='object'&&runtimes.has(runtime as WorkspaceRuntime));
export async function createInstitutionalPilotRuntime(config:InstitutionalConfiguration,accessToken:()=>Promise<string>,fetcher:typeof fetch=fetch):Promise<WorkspaceRuntime>{
 if(!['http://localhost:7071','http://127.0.0.1:7071'].includes(config.origin))throw new ApiError(403,'PILOT_LOCAL_CONFIGURATION_REQUIRED');
 async function send<T>(path:string,options:RequestOptions={}):Promise<T>{
  if(!/^\/api\/poc\/(?:session|fichas|actividades|reportes|planning)(?:[/?]|$)/.test(path)||/[\\#\r\n]/.test(path)||/%(?:2e|2f|5c)/i.test(path)||/(?:^|\/)\.\.(?:\/|$)/.test(path)||/\/(?:enviar|envio|document-trial)(?:[/?]|$)/.test(path))throw new ApiError(403,'PILOT_PATH_REJECTED');
  const method=options.method??'GET',url=new URL(path,config.origin);if(url.origin!==config.origin)throw new ApiError(403,'PILOT_PATH_REJECTED');
  let token='';let response:Response;
  try{token=await accessToken();if(!token||/[\r\n]/.test(token))throw new ApiError(401,'AUTHENTICATION_REQUIRED');
   response=await fetcher(url.href,{method,redirect:'error',cache:'no-store',credentials:'omit',headers:{Authorization:'Bearer '+token,...(method!=='GET'?{'Content-Type':'application/json','Idempotency-Key':options.key??''}:{})},...(options.body!==undefined?{body:JSON.stringify(options.body)}:{})});
  }catch(error){if(error instanceof ApiError)throw error;throw new ApiError(0,'PILOT_REQUEST_NOT_CONFIRMED');}finally{token='';}
  if(!response.ok)throw new ApiError(response.status,'PILOT_REQUEST_REJECTED');
  try{const envelope:unknown=await response.json();if(!envelope||typeof envelope!=='object'||!Object.hasOwn(envelope,'data'))throw Error();return (envelope as {data:T}).data;}catch{throw new ApiError(method==='GET'?500:0,'INVALID_RESPONSE');}
 }
 const session=await send<PilotSession>('/api/poc/session');
 const id=(v:unknown):v is string=>typeof v==='string'&&/^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/.test(v);
 if(!session||session.mode!=='institutional-api'||session.pilot!==true||session.sql!==true||session.institutionalAuthentication!==true||session.submissionEnabled!==false||session.fileVerification!==false||session.planningReads!==true
  ||typeof session.planningWrites!=='boolean'||typeof session.documentUploadsAvailable!=='boolean'||typeof session.documentVerificationAvailable!=='boolean'||session.period!=='2027-Q1'||!session.pilotScope||session.pilotScope.period!==session.period||!id(session.pilotScope.fichaId)||!Array.isArray(session.pilotScope.activityIds)||session.pilotScope.activityIds.length!==2||!session.pilotScope.activityIds.every(id)||new Set(session.pilotScope.activityIds).size!==2
  ||!Array.isArray(session.permissions)||session.permissions.length>1||session.permissions.some(p=>p.fichaId!==session.pilotScope.fichaId||p.canRead!==true||typeof p.canEditReport!=='boolean'))throw new ApiError(403,'PILOT_SESSION_NOT_CONFIRMED');
 const snapshot: PilotSession=JSON.parse(JSON.stringify(session));
 const request:ApiRequest=async<T,>(path:string,options:RequestOptions={})=>{
  const method=options.method??'GET';
  if(method!=='GET'){
   if(method==='POST'&&snapshot.planningWrites&&options.key&&options.body&&['catalog','assignments'].some(kind=>path==='/api/poc/planning/'+kind+'/'+snapshot.pilotScope.fichaId))return send<T>(path,options);
   if(!snapshot.permissions.some(p=>p.canEditReport)||!options.key||!options.body||!['POST','PATCH'].includes(method))throw new ApiError(403,'PILOT_WRITE_NOT_AUTHORIZED');
   if(method==='POST'&&snapshot.documentUploadsAvailable&&/^\/api\/poc\/reportes\/[A-Za-z0-9._-]+\/documentos(?:\/recuperar)?$/.test(path))return send<T>(path,options);
   if(method==='POST'){const match=/^\/api\/poc\/actividades\/([A-Za-z0-9._-]+)\/reportes$/.exec(path);if(!match||!snapshot.pilotScope.activityIds.includes(match[1])||(options.body as {period?:string}).period!==snapshot.period)throw new ApiError(403,'PILOT_WRITE_NOT_AUTHORIZED');}
   else if(!/^\/api\/poc\/reportes\/[A-Za-z0-9._-]+$/.test(path))throw new ApiError(403,'PILOT_WRITE_NOT_AUTHORIZED');
  }else if(options.body!==undefined||options.key!==undefined)throw new ApiError(403,'PILOT_REQUEST_REJECTED');
  return send<T>(path,options);
 };
 const runtime:WorkspaceRuntime={institutional:true,request,session:JSON.parse(JSON.stringify(snapshot))};runtimes.add(runtime);return runtime;
}
