import {ApiError} from './errors';
import type {ApiRequest,RequestOptions,WorkspaceRuntime} from './contracts';
import {draftTrialPlan as draft} from '../features/institutional/draftTrialPlan';
const draftClients=new WeakSet<ApiRequest>(),draftRuntimes=new WeakSet<WorkspaceRuntime>();
export const isLocalDraftRuntime=(value:unknown):value is WorkspaceRuntime=>Boolean(value&&typeof value==='object'&&draftRuntimes.has(value as WorkspaceRuntime));
export function bindLocalDraftRuntime(runtime:WorkspaceRuntime,client:ApiRequest){if(!draftClients.has(client))throw new ApiError(403,'DRAFT_TRIAL_NOT_AUTHORIZED');draftRuntimes.add(runtime);return runtime;}
interface DraftState {reportId?:string;createdVersion?:string;updated:boolean}

export const approvedApiScope='api://aca30f77-872a-4cc5-a540-0a7547d95f53/access_as_user';
export interface InstitutionalConfiguration {origin:string;scope:string}
/** Explicit trusted deployment configuration, never derived from HTTP input or a token claim. */
export function institutionalConfiguration(rawOrigin:string|undefined,rawScope:string|undefined,development:boolean):InstitutionalConfiguration{
  try{
    if(!rawOrigin||rawScope!==approvedApiScope)throw new Error();
    const url=new URL(rawOrigin);
    if(url.username||url.password||url.pathname!=='/'||url.search||url.hash)throw new Error();
    const loopback=['127.0.0.1','localhost','[::1]'].includes(url.hostname);
    if(url.protocol!=='https:'&&!(development&&loopback&&url.protocol==='http:'))throw new Error();
    return Object.freeze({origin:url.origin,scope:rawScope});
  }catch{throw new ApiError(0,'API_CONFIGURATION_REQUIRED');}
}

export function createInstitutionalClient(config:InstitutionalConfiguration,accessToken:()=>Promise<string>,fetcher:typeof fetch=fetch):ApiRequest{
  return transport(config,accessToken,fetcher);
}
export async function createLocalDraftClient(config:InstitutionalConfiguration,accessToken:()=>Promise<string>,development:boolean,fetcher:typeof fetch=fetch):Promise<ApiRequest>{
  if(!development||!['http://localhost:5173','http://127.0.0.1:5173'].includes(config.origin))throw new ApiError(403,'DRAFT_TRIAL_NOT_AUTHORIZED');
  let marker='',bound='',createdVersion='';
  const read=transport(config,accessToken,fetcher,undefined,response=>{marker=response.headers.get('x-pai-b9-trial')??'';bound=response.headers.get('x-pai-b9-report')??'';createdVersion=response.headers.get('x-pai-b9-created-version')??'';});
  const fichas=await read<{id:string;dependencyId:string}[]>('/api/poc/fichas');
  if(marker!=='B9_LOCAL_DRAFT_R01'||!Array.isArray(fichas)||fichas.length!==1||fichas[0].id!=='b8-20261028-r01-ficha'||fichas[0].dependencyId!=='b8-20261028-r01-dep'
    ||(bound&&!/^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/.test(bound))
    ||(createdVersion&&(!bound||!/^rv1:[0-9a-f]{16}$/.test(createdVersion))))throw new ApiError(403,'DRAFT_TRIAL_NOT_AUTHORIZED');
  const client=transport(config,accessToken,fetcher,{reportId:bound||undefined,createdVersion:createdVersion||undefined,updated:false});draftClients.add(client);return client;
}
function transport(config:InstitutionalConfiguration,accessToken:()=>Promise<string>,fetcher:typeof fetch,trial?:DraftState,onResponse?:(response:Response)=>void):ApiRequest{
  return async<T,>(path:string,options:RequestOptions={}):Promise<T>=>{
    // Block 2 permits institutional reads only. No token acquisition or network call for a write.
    const method=options.method??'GET';
    if(method!=='GET'||options.body!==undefined||options.key!==undefined){
      const body=options.body as Record<string,unknown>|undefined,create=method==='POST';
      const expected=create?{quantity:draft.quantity,narrative:draft.narrative}:{quantity:draft.nextQuantity,narrative:draft.nextNarrative};
      if(!trial||!['POST','PATCH'].includes(method)||!body||typeof body!=='object'||Object.keys(body).length!==3
        ||body.quantity!==expected.quantity||body.narrative!==expected.narrative
        ||(create?(path!=='/api/poc/actividades/'+draft.activityId+'/reportes'||body.period!==draft.period||options.key!==draft.createKey)
          :(!trial.reportId||path!=='/api/poc/reportes/'+trial.reportId||typeof body.expectedVersion!=='string'||!body.expectedVersion
            ||!(options.key===draft.updateKey||(options.key==='b8:20261028:r01:stale'&&trial.updated&&body.expectedVersion===trial.createdVersion)))))throw new ApiError(403,'INSTITUTIONAL_WRITE_NOT_AUTHORIZED');
    }
    if(trial&&/\/evidencias(?:\?|$)/.test(path))throw new ApiError(409,'EVIDENCE_UNAVAILABLE_IN_DRAFT_TRIAL');
    // No lab metadata, arbitrary URL, traversal, submission or host switching.
    let decodedPath:string;
    try{decodedPath=decodeURIComponent(path.split('?')[0]);}catch{throw new ApiError(400,'INVALID_API_PATH');}
    if(!/^\/api\/poc\/(?:fichas|actividades|reportes)(?:[/?]|$)/.test(path)||/[\\#\r\n]/.test(path)
      ||/[\\\u0000-\u001f\u007f]/.test(decodedPath)||/(?:^|\/)\.\.(?:\/|$)/.test(decodedPath)||/\/enviar(?:\?|$)/.test(path))throw new ApiError(400,'INVALID_API_PATH');
    const url=new URL(path,config.origin);
    if(url.origin!==config.origin||url.pathname.includes('/demo-api'))throw new ApiError(400,'INVALID_API_PATH');
    let token:string;
    try{token=await accessToken();if(!token||/[\r\n]/.test(token))throw new Error();}catch{throw new ApiError(401,'ACCESS_TOKEN_REQUIRED');}
    let response:Response;
    try{response=await fetcher(url.href,{method,headers:{Authorization:'Bearer '+token,...(method==='GET'?{}:{'Content-Type':'application/json','Idempotency-Key':options.key!})},...(method==='GET'?{}:{body:JSON.stringify(options.body)}),cache:'no-store',credentials:'omit',redirect:'error',signal:AbortSignal.timeout(10000)});
    }catch{throw new ApiError(0,'NETWORK_UNAVAILABLE');}finally{token='';}
    if(!response.ok)throw new ApiError(response.status,'REQUEST_FAILED');
    try{onResponse?.(response);const envelope:unknown=await response.json();if(!envelope||typeof envelope!=='object'||!Object.hasOwn(envelope,'data'))throw new Error();const data=(envelope as {data:T}).data;
      if(trial&&method!=='GET'){
        const receipt=data as {id?:unknown;activityId?:unknown;period?:unknown;version?:unknown};
        if(typeof receipt?.id!=='string'||!/^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/.test(receipt.id)||receipt.activityId!==draft.activityId||receipt.period!==draft.period||typeof receipt.version!=='string')throw new Error();
        if(trial.reportId&&trial.reportId!==receipt.id)throw new Error();trial.reportId=receipt.id;
        if(method==='POST'){if(trial.createdVersion&&trial.createdVersion!==receipt.version)throw new Error();trial.createdVersion=receipt.version;}else trial.updated=true;
      }
      return data;}
    catch{throw new ApiError(method==='GET'?response.status:0,'INVALID_RESPONSE');}
  };
}
