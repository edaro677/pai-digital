import {decodeJwt} from 'jose';
export interface GraphApplicationProfile {readonly tenantId:string;readonly clientId:string}
export interface TokenResponse {readonly status:number;json():Promise<unknown>}
export type TokenRequest=(url:string,init:Readonly<{method:'POST';headers:Readonly<Record<string,string>>;body:string;redirect:'error'}>)=>Promise<TokenResponse>;
export const boundedTokenRequest=(fetcher:typeof fetch=fetch):TokenRequest=>async(url,init)=>fetcher(url,{...init,signal:AbortSignal.timeout(10000)});
export type GraphAuthenticationCode='INVALID_CONFIGURATION'|'CREDENTIAL_UNAVAILABLE'|'TOKEN_UNAVAILABLE'|'TOKEN_REJECTED'|'TOKEN_CLAIMS_UNCONFIRMED'|'DISPOSED';
export class GraphAuthenticationError extends Error {
 constructor(readonly code:GraphAuthenticationCode,readonly httpStatus:number|null=null,readonly aadCode:number|null=null){super('Autenticación técnica Graph no confirmada.');this.name='GraphAuthenticationError';delete this.stack;}
}
const guid=(v:string)=>typeof v==='string'&&/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/.test(v)&&!/^0{8}-/.test(v);
/** Claim consistency only, from the pinned TLS token endpoint. Graph validates its own proprietary access tokens.
 * These claims NEVER authenticate a PAI user or grant a ficha permission. No local JWS verification is asserted. */
export function graphClaimConsistency(token:string,profile:GraphApplicationProfile,nowSeconds:number){
 try{
  if(typeof token!=='string'||token.length>32768||!token||/[\r\n]/.test(token))throw Error();
  const c=decodeJwt(token),application=c.appid??c.azp;
  if(c.tid!==profile.tenantId||application!==profile.clientId||(c.appid!==undefined&&c.azp!==undefined&&c.appid!==c.azp)
   ||!['00000003-0000-0000-c000-000000000000','https://graph.microsoft.com'].includes(String(c.aud))
   ||![`https://sts.windows.net/${profile.tenantId}/`,`https://login.microsoftonline.com/${profile.tenantId}/v2.0`].includes(String(c.iss))
   ||c.scp!==undefined||!Array.isArray(c.roles)||c.roles.length!==1||c.roles[0]!=='Sites.Selected'
   ||typeof c.exp!=='number'||!Number.isSafeInteger(c.exp)||c.exp<=nowSeconds+60
   ||c.nbf!==undefined&&(typeof c.nbf!=='number'||c.nbf>nowSeconds+30))throw Error();
  return {expiresAtSeconds:c.exp,tenant:true,application:true,audience:true,applicationPermission:true,expiration:true,source:'trusted-token-endpoint-claim-consistency' as const,localSignatureValidation:false as const};
 }catch{throw new GraphAuthenticationError('TOKEN_CLAIMS_UNCONFIRMED');}
}
/** Memory-only secret/cache; single-flight refresh, no environment or frontend input. */
export class GraphClientCredentials {
 #secret:Uint8Array;#closed=false;#cache:{token:string;expires:number}|null=null;#pending:Promise<string>|null=null;
 readonly #profile:GraphApplicationProfile;
 constructor(profile:GraphApplicationProfile,secret:Uint8Array,private readonly request:TokenRequest=boundedTokenRequest(),private readonly now:()=>number=()=>Date.now()/1000){
  if(!profile||Object.keys(profile).some(k=>!['tenantId','clientId'].includes(k))||!guid(profile.tenantId)||!guid(profile.clientId))throw new GraphAuthenticationError('INVALID_CONFIGURATION');
  if(!(secret instanceof Uint8Array)||secret.length<8||secret.length>4096)throw new GraphAuthenticationError('CREDENTIAL_UNAVAILABLE');
  // Buffer.slice() shares memory, unlike Uint8Array.slice(). The caller clears its
  // temporary Buffer immediately: always take an independently owned byte copy.
  this.#secret=Uint8Array.from(secret);this.#profile=Object.freeze({...profile});
 }
 async acquire():Promise<string>{
  if(this.#closed)throw new GraphAuthenticationError('DISPOSED');
  if(this.#cache&&this.#cache.expires-this.now()>60)return this.#cache.token;
  if(this.#pending)return this.#pending;
  this.#pending=this.fetch();try{return await this.#pending;}finally{this.#pending=null;}
 }
 private async fetch(){
  this.#cache=null;const at=this.now();
  const body=new URLSearchParams({client_id:this.#profile.clientId,client_secret:new TextDecoder('utf-8',{fatal:true}).decode(this.#secret),grant_type:'client_credentials',scope:'https://graph.microsoft.com/.default'}).toString();
  let response:TokenResponse;try{response=await this.request(`https://login.microsoftonline.com/${this.#profile.tenantId}/oauth2/v2.0/token`,{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body,redirect:'error'});}catch{throw new GraphAuthenticationError('TOKEN_UNAVAILABLE');}
  let data:Record<string,unknown>;try{data=await response.json() as Record<string,unknown>;if(!data||typeof data!=='object'||Array.isArray(data))throw Error();}catch{throw new GraphAuthenticationError('TOKEN_UNAVAILABLE');}
  if(response.status!==200){const codes=data.error_codes;throw new GraphAuthenticationError('TOKEN_REJECTED',Number.isInteger(response.status)?response.status:null,Array.isArray(codes)&&Number.isSafeInteger(codes[0])?codes[0]:null);}
  if(this.#closed)throw new GraphAuthenticationError('DISPOSED');
  if(typeof data.access_token!=='string'||data.token_type!=='Bearer'||typeof data.expires_in!=='number'||!Number.isSafeInteger(data.expires_in)||data.expires_in<=60||data.expires_in>86400)throw new GraphAuthenticationError('TOKEN_CLAIMS_UNCONFIRMED');
  const claims=graphClaimConsistency(data.access_token,this.#profile,at),expires=Math.min(claims.expiresAtSeconds,at+data.expires_in);
  if(expires-this.now()<=60)throw new GraphAuthenticationError('TOKEN_CLAIMS_UNCONFIRMED');
  this.#cache={token:data.access_token,expires};return data.access_token;
 }
 invalidate(){this.#cache=null;}
 dispose(){this.#closed=true;this.#secret.fill(0);this.#cache=null;}
}
