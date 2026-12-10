import {ApiError} from '../api/errors';
import type {ApiRequest,Audit,Evidence,Report,RequestOptions,WorkspaceRuntime} from '../api/contracts';
import {validateAdvance,validateEvidence} from '../features/planning-workspace/viewModel';

// A test double, NOT a second business service. It has no URL, token, fetch, SQL,
// storage or injected transport. Production uses the unchanged GET-only client.
const controlled=new WeakSet<WorkspaceRuntime>();
export const isControlledRuntime=(runtime:WorkspaceRuntime|undefined)=>runtime!==undefined&&controlled.has(runtime);
export type SimulatedStatus=0|400|401|403|404|409|500;
export function createControlledApi(){
  const ficha={id:'test-ficha-alpha',dependencyId:'TEST-DEP',cycleLabel:'Ciclo sintético 2026',version:'test-v1'};
  const activities=[1,2].map(n=>({id:'test-activity-'+n,fichaId:ficha.id,description:'Actividad sintética '+n,version:'test-v1'}));
  const reports:Report[]=[],evidence:Evidence[]=[],audit:Audit[]=[];
  const ledger=new Map<string,{fingerprint:string;result:unknown}>();
  const calls:{method:string;path:string}[]=[];
  let sequence=0,fault:{status:SimulatedStatus;afterWrite:boolean}|null=null;
  const at='2026-10-27T13:00:00.000Z';
  const copy=<T,>(value:T):T=>structuredClone(value);
  const fail=(status:number):never=>{throw new ApiError(status,'CONTROLLED_API_ERROR');};
  const allowedReport=(id:string)=>{const row=reports.find(item=>item.id===id);if(!row)fail(404);return row!;};
  const read=(path:string):unknown=>{
    if(path==='/audit')return audit;
    if(path==='/api/poc/fichas')return [ficha];
    if(path==='/api/poc/fichas/'+ficha.id)return ficha;
    if(path==='/api/poc/fichas/'+ficha.id+'/actividades')return activities;
    const listing=path.split('?');
    if(listing[0]==='/api/poc/fichas/'+ficha.id+'/reportes'){
      const params=new URLSearchParams(listing[1]);if(params.getAll('period').length!==1||[...params.keys()].some(key=>key!=='period'))fail(400);
      return reports.filter(item=>item.period===params.get('period'));
    }
    const detail=/^\/api\/poc\/reportes\/([A-Za-z0-9._-]+)(\/evidencias)?$/.exec(path);
    if(detail){const row=allowedReport(detail[1]);return detail[2]?evidence.filter(item=>item.reportId===row.id):row;}
    return fail(404);
  };
  const request:ApiRequest=async<T,>(path:string,options:RequestOptions={})=>{
    const method=options.method??'GET';calls.push({method,path});
    if(method==='GET')return copy(read(path)) as T;
    const create=/^\/api\/poc\/actividades\/([A-Za-z0-9._-]+)\/reportes$/.exec(path);
    const update=/^\/api\/poc\/reportes\/([A-Za-z0-9._-]+)$/.exec(path);
    const declare=/^\/api\/poc\/reportes\/([A-Za-z0-9._-]+)\/evidencias$/.exec(path);
    if(!(method==='POST'&&create||method==='PATCH'&&update||method==='POST'&&declare))return fail(403);
    // Authorization is closed over fixture IDs; UI flags cannot grant it.
    if(create&&!activities.some(item=>item.id===create[1]))return fail(404);
    const current=update?allowedReport(update[1]):declare?allowedReport(declare[1]):undefined;
    if(!options.key||options.key.length>128||!/^[A-Za-z0-9][A-Za-z0-9._:-]*$/.test(options.key))return fail(400);
    if(!options.body||typeof options.body!=='object'||Array.isArray(options.body))return fail(400);
    const body=copy(options.body) as Record<string,unknown>;
    const key=method+':'+path+':'+options.key,fingerprint=JSON.stringify(body,(_name,value)=>value&&typeof value==='object'&&!Array.isArray(value)?Object.fromEntries(Object.entries(value).sort(([a],[b])=>a<b?-1:a>b?1:0)):value);
    const previous=ledger.get(key);
    if(previous){if(previous.fingerprint!==fingerprint)return fail(409);return copy(previous.result) as T;}
    const injected=fault;fault=null;if(injected&&!injected.afterWrite)return fail(injected.status);
    let result:unknown;
    if(create||update){
      const fields=create?['period','quantity','narrative']:['expectedVersion','quantity','narrative'];
      if(Object.keys(body).some(field=>!fields.includes(field)))return fail(400);
      if(typeof body.narrative!=='string'||!(body.quantity===null||typeof body.quantity==='string'))return fail(400);
      const period=create?body.period:current!.period;
      if(typeof period!=='string'||Object.keys(validateAdvance({activity:create?.[1]??current!.activityId,period,quantity:body.quantity??'',narrative:body.narrative})).length)return fail(400);
      if(create&&reports.some(row=>row.activityId===create[1]&&row.period===period))return fail(409);
      if(update&&body.expectedVersion!==current!.version)return fail(409);
      const row:Report={id:current?.id??'test-report-'+(++sequence),activityId:create?.[1]??current!.activityId,
        period,quantity:body.quantity,narrative:body.narrative,state:'poc-draft',version:'test-version-'+(++sequence),createdAt:current?.createdAt??at,updatedAt:at};
      if(current)Object.assign(current,row);else reports.push(row);
      audit.push({id:'test-audit-'+(++sequence),action:create?'poc:report-created':'poc:report-updated',reportId:row.id,occurredAt:at});
      result={id:row.id,version:row.version};
    }else{
      if(Object.keys(body).some(field=>!['period','expectedVersion','evidence'].includes(field)))return fail(400);
      const input=body.evidence as Evidence|undefined;
      if(!input||typeof input!=='object'||!input.target||input.target.kind!=='activity'||typeof input.id!=='string'
        ||typeof input.sizeBytes!=='number'||typeof input.name!=='string'||typeof input.storageReference!=='string'||typeof input.mediaType!=='string')return fail(400);
      if(!/^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/.test(input.id)||Object.keys(input).some(field=>!['id','target','storageReference','name','mediaType','sizeBytes'].includes(field))
        ||Object.keys(input.target).some(field=>!['kind','activityId'].includes(field)))return fail(400);
      if(Object.keys(validateEvidence({reportId:current!.id,name:input.name,storageReference:input.storageReference,mediaType:input.mediaType,bytes:String(input.sizeBytes)})).length)return fail(400);
      if(body.expectedVersion!==current!.version||body.period!==current!.period||input.target.activityId!==current!.activityId||evidence.some(item=>item.id===input.id))return fail(409);
      const nextVersion='test-version-'+(++sequence);
      const row:Evidence={id:input.id,reportId:current!.id,name:input.name,storageReference:input.storageReference,mediaType:input.mediaType,sizeBytes:input.sizeBytes,target:copy(input.target),status:'declared',declaredAt:at,version:nextVersion};
      current!.version=nextVersion;evidence.push(row);audit.push({id:'test-audit-'+(++sequence),action:'poc:evidence-declared',reportId:current!.id,occurredAt:at});
      result={reportId:current!.id,version:nextVersion,result:{kind:'evidence',evidence:row}};
    }
    ledger.set(key,{fingerprint,result:copy(result)});
    if(injected?.afterWrite)return fail(injected.status);
    return copy(result) as T;
  };
  const runtime=Object.freeze<WorkspaceRuntime>({institutional:true,request,session:{mode:'controlled-api-double',actor:'Actor sintético · doble de API',period:'2026-Q4',
    institutionalAuthentication:false,sql:false,fileVerification:false,submissionEnabled:false,planningStates:[],goals:[],permissions:[{fichaId:ficha.id,canRead:true,canEditReport:true}]}});
  controlled.add(runtime);
  return {runtime,
    failNext(status:SimulatedStatus,afterWrite=false){if(afterWrite&&status!==0&&status!==500)throw new Error('AMBIGUOUS_TEST_STATUS_REQUIRED');fault={status,afterWrite};},
    simulateConcurrentUpdate(id:string){const row=allowedReport(id);row.version='test-version-'+(++sequence);row.narrative='Cambio concurrente sintético';},
    snapshot:()=>copy({reports,evidence,audit,calls,idempotencyRecords:ledger.size}),
  };
}
