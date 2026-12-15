import {ApiError} from '../../api/errors';
export const documentTrialText='PAI Digital · archivo sintético sin información institucional · á 😀 漢字\n';
const scope=Object.freeze({fichaId:'synthetic-document-trial-ficha',activityId:'synthetic-document-trial-activity',reportId:'synthetic-document-trial-report',period:'2027-Q1'});
export interface DocumentTrialState {marker:'DOCUMENT_SQL_TRIAL_V1';fichaId:string;activityId:string;reportId:string;period:string;reportVersion:string|null;associated:boolean;recoveryReadOnly?:boolean;document:{name:string;sizeBytes:number;mediaType:string;version:string;sha256:string};uploadAlreadyCompleted:true;submissionEnabled:false}
export function documentTrialFailure(error:unknown,write:boolean){
 const status=error instanceof ApiError?error.status:0;
 if(write&&(status===0||status>=500))return {ambiguous:true,message:'Resultado no confirmado. No repitas la escritura: consulta el estado y conserva la misma clave.'};
 const message=status===0?'La API no respondió a la consulta. Comprueba el host; la solicitud no se repitió.':status>=500?`La consulta falló (HTTP ${status}). Conserva la consola del host para revisar el diagnóstico; no se repitió la solicitud.`:status===401?'Renueva la sesión institucional y vuelve a consultar.':status===403||status===404?'La identidad o el alcance del ensayo no están autorizados.':status===409?'Conflicto o versión no vigente. Consulta el estado; no sobrescribas.':'Revisa los campos de la solicitud; no se repitió la operación.';
 return {ambiguous:false,message};
}
export async function createDocumentTrialClient(token:()=>Promise<string>,development:boolean,origin:string,fetcher:typeof fetch=fetch){
 if(!development||origin!=='http://localhost:5173')throw new ApiError(403,'DOCUMENT_TRIAL_LOCAL_ONLY');
 const root='http://127.0.0.1:7071',capPath='/api/poc/reportes/'+scope.reportId+'/document-trial';
 async function call<T>(path:string,body?:object,key?:string):Promise<T>{
  let bearer='';try{bearer=await token();if(!bearer||/[\r\n]/.test(bearer))throw Error();}catch{throw new ApiError(401,'ACCESS_TOKEN_REQUIRED');}
  let response:Response;try{response=await fetcher(root+path,{method:body?'POST':'GET',headers:{Authorization:'Bearer '+bearer,...(body?{'Content-Type':'application/json','Idempotency-Key':key!}:{})},...(body?{body:JSON.stringify(body)}:{}),credentials:'omit',redirect:'error',cache:'no-store',signal:AbortSignal.timeout(15000)});}catch{throw new ApiError(0,'NETWORK_UNAVAILABLE');}finally{bearer='';}
  if(!response.ok)throw new ApiError(response.status,'REQUEST_FAILED');
  const envelope=await response.json() as {data:T};if(!envelope||!Object.hasOwn(envelope,'data'))throw new ApiError(0,'INVALID_RESPONSE');return envelope.data;
 }
 const validate=(state:DocumentTrialState)=>{
  if(state?.recoveryReadOnly!==undefined&&(typeof state.recoveryReadOnly!=='boolean'||state.recoveryReadOnly&&(!state.associated||!state.reportVersion)))throw new ApiError(403,'DOCUMENT_TRIAL_NOT_CONFIRMED');
  if(!state||state.marker!=='DOCUMENT_SQL_TRIAL_V1'||Object.entries(scope).some(([key,value])=>state[key as keyof typeof scope]!==value)||state.submissionEnabled!==false||state.uploadAlreadyCompleted!==true||!/^pai-[a-f0-9-]+\.txt$/.test(state.document?.name)||state.document.sizeBytes!==83||state.document.mediaType!=='text/plain'||state.document.sha256!=='fdbf3b7770f511e45c9b3d0becfd50b1ac9c46f09f65220ae4c4c7c397c23c48'||typeof state.associated!=='boolean'||state.reportVersion!==null&&typeof state.reportVersion!=='string')throw new ApiError(403,'DOCUMENT_TRIAL_NOT_CONFIRMED');return state;
 };
 const state=validate(await call<DocumentTrialState>(capPath));
 let readOnlyRecovery=state.recoveryReadOnly===true;
 return Object.freeze({state,read:async()=>{const next=validate(await call<DocumentTrialState>(capPath));readOnlyRecovery=readOnlyRecovery||next.recoveryReadOnly===true;return next;},
  create:async()=>{if(readOnlyRecovery)throw new ApiError(403,'DOCUMENT_RECOVERY_READ_ONLY');return call<{id:string;version:string}>('/api/poc/actividades/'+scope.activityId+'/reportes',{period:scope.period,quantity:null,narrative:'Synthetic document trial'},'document-trial:create');},
  associate:async(expectedVersion:string)=>{if(readOnlyRecovery)throw new ApiError(403,'DOCUMENT_RECOVERY_READ_ONLY');if(!expectedVersion)throw new ApiError(409,'REPORT_VERSION_REQUIRED');const bytes=new TextEncoder().encode(documentTrialText);const base64=btoa(Array.from(bytes,value=>String.fromCharCode(value)).join(''));return call<{reportId:string;version:string;associated:true}>('/api/poc/reportes/'+scope.reportId+'/evidencias/documento-del-ensayo',{expectedVersion,period:scope.period,name:state.document.name,mediaType:'text/plain',base64},'document-trial:associate');},
 });
}
