import {ApiError} from './errors';import type {WorkspaceRuntime} from './contracts';
/** Notify presentation of a 401; never retry, replace identity or change scope. */
export function observeSessionExpiry(runtime:WorkspaceRuntime,onExpired:()=>void):WorkspaceRuntime{
 const notify=(failure:unknown):never=>{if(failure instanceof ApiError&&failure.status===401){try{onExpired();}catch{/* Notification cannot replace the authorization failure. */}}throw failure;};
 const request=runtime.request;runtime.request=async(path,options)=>{try{return await request(path,options);}catch(failure){return notify(failure);}};
 const refresh=runtime.refreshSession;if(refresh)runtime.refreshSession=async()=>{try{await refresh();}catch(failure){notify(failure);}};
 return runtime;
}
