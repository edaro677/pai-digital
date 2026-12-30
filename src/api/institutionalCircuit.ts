import type {ApiRequest} from './contracts';
import type {CircuitTransport} from '../features/circuit/QuarterlyCircuitWorkspace';
/** Uses the existing Bearer transport; never creates identities, profiles or fallback data. */
export function createInstitutionalCircuitTransport(request:ApiRequest,fichaId:string,period:string):CircuitTransport{
 if(!/^[A-Za-z0-9._-]{1,64}$/.test(fichaId)||!/^(202[7-9]|203[0-6])-Q[1-4]$/.test(period))throw Error('CIRCUIT_CONTEXT_INVALID');
 const base='/api/poc/circuit/fichas/'+fichaId+'/periodos/'+period;
 return {request:async<T,>(_ignoredRole:string,path:string,options:RequestInit={}):Promise<T>=>{
  if(!/^\/(bootstrap|dashboard|informes|opening)(?:\/|$)/.test(path)||path.includes('..')||/[?#\\]/.test(path)||/%(?:2f|5c|2e)/i.test(path))throw Error('CIRCUIT_PATH_INVALID');
  const method=options.method??'GET';if(!['GET','POST'].includes(method))throw Error('CIRCUIT_METHOD_INVALID');
  const headers=new Headers(options.headers),key=headers.get('Idempotency-Key');
  return request<T>(base+path,{method,...(options.body?{body:JSON.parse(String(options.body))}:{}),...(key?{key}:{})});
 }};
}
