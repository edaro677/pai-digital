import type {ApiRequest,Session,WorkspaceRuntime,RequestOptions} from './contracts';
import type {InstitutionalConfiguration} from './institutional';
import {ApiError} from './errors';
export interface AutonomyBootstrap {canCreate:boolean;userId:string;dependencyIds:string[];years:number[];namespace:string;managers:{id:string;label:string}[];validFrom:string;validUntil:string}
const bound=new WeakSet<WorkspaceRuntime>();
export const isFormulationAutonomyRuntime=(value:unknown):boolean=>Boolean(value&&typeof value==='object'&&bound.has(value as WorkspaceRuntime));
export async function createFormulationAutonomyRuntime(config:InstitutionalConfiguration,token:()=>Promise<string>,fetcher:typeof fetch=fetch):Promise<WorkspaceRuntime>{
 if(!['http://localhost:7072','http://127.0.0.1:7072'].includes(config.origin))throw new ApiError(403,'ISOLATED_API_REQUIRED');
 let session:Session&{autonomy:true;planningWrites:boolean;documentUploadsAvailable:boolean};
 const send:ApiRequest=async<T,>(path:string,options:RequestOptions={}):Promise<T>=>{
  if(!/^\/api\/poc\/(session|autonomy|fichas|actividades|reportes|planning|circuit)(?:[/?]|$)/.test(path)||/[\\#\r\n]/.test(path)||/%(?:2e|2f|5c)/i.test(path)||path.includes('..')||/\/(enviar|envio|action|seed-review|document-trial)(?:[/?]|$)/.test(path))throw new ApiError(403,'PATH_NOT_AVAILABLE');
  if(path.startsWith('/api/poc/circuit/')&&session?.circuitAvailable!==true)throw new ApiError(403,'CIRCUIT_NOT_AVAILABLE');
  const method=options.method??'GET';if(!['GET','POST','PATCH'].includes(method)||method==='GET'&&(options.body!==undefined||options.key!==undefined)||method!=='GET'&&(!options.key||!options.body))throw new ApiError(400,'INVALID_REQUEST');
  const url=new URL(path,config.origin);if(url.origin!==config.origin)throw new ApiError(403,'PATH_NOT_AVAILABLE');
  let bearer='',response:Response;
  try{bearer=await token();if(!bearer||/[\r\n]/.test(bearer))throw new ApiError(401,'AUTHENTICATION_REQUIRED');response=await fetcher(url.href,{method,redirect:'error',cache:'no-store',credentials:'omit',headers:{Authorization:'Bearer '+bearer,...(method==='GET'?{}:{'Content-Type':'application/json','Idempotency-Key':options.key!})},...(options.body===undefined?{}:{body:JSON.stringify(options.body)})});}
  catch(error){if(error instanceof ApiError)throw error;throw new ApiError(0,'No se confirmó la respuesta. No repitas una escritura.');}finally{bearer='';}
  if(!response.ok)throw new ApiError(response.status,'La operación no está disponible o sus condiciones cambiaron.');
  try{const value=await response.json();if(!value||!Object.hasOwn(value,'data'))throw Error();return value.data as T;}catch{throw new ApiError(method==='GET'?500:0,'No se confirmó el resultado. Consulta antes de continuar.');}
 };
 async function readSession(){const value=await send<typeof session>('/api/poc/session');if(value?.autonomy!==true||value.mode!=='institutional-api'||value.sql!==true||value.institutionalAuthentication!==true||value.submissionEnabled!==false||!Array.isArray(value.permissions))throw new ApiError(403,'AUTONOMY_NOT_AVAILABLE');return value;}
 session=await readSession();
 const runtime:WorkspaceRuntime={institutional:true,session,request:send,refreshSession:async()=>{session=await readSession();runtime.session=session;}};
 bound.add(runtime);return runtime;
}
