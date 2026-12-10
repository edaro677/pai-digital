import {ApiError} from '../api/errors';
export {ApiError,httpErrorMessage,resource} from '../api/errors';
export type {Ficha,Activity,Report,Evidence,Audit,Session} from '../api/contracts';
export const DEMO_ROOT='/demo-api';
export async function request<T>(path:string,options:{method?:string;body?:unknown;key?:string}={}):Promise<T>{
  let response:Response;
  try{response=await fetch(DEMO_ROOT+path,{method:options.method??'GET',headers:{'X-PAI-Demo':'memory',...(options.body?{'Content-Type':'application/json'}:{}),...(options.key?{'Idempotency-Key':options.key}:{})},...(options.body?{body:JSON.stringify(options.body)}:{}),cache:'no-store',signal:AbortSignal.timeout(10000)});}catch{throw new ApiError(0,'NETWORK_UNAVAILABLE');}
  let result:{data:T;error?:{code?:string}};
  try{result=await response.json();}catch{throw new ApiError(response.status,'INVALID_RESPONSE');}
  if(!response.ok)throw new ApiError(response.status,'REQUEST_FAILED');
  if(!result||typeof result!=='object'||!Object.hasOwn(result,'data'))throw new ApiError(response.status,'INVALID_RESPONSE');
  return result.data;
}

