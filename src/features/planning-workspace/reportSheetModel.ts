import {ApiError,resource} from '../../api/errors';
import type {Activity,Audit,Evidence,Ficha,Report} from '../../api/contracts';
import {validatePeriod} from './viewModel';
import {readReportEvidence,readReportHistory} from './workspaceData';
export type SheetRoute={kind:'new';activityId?:string;period?:string}|{kind:'existing';id:string}|{kind:'invalid'};
const validId=(id:string)=>/^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/.test(id);
export function parseSheetRoute(hash:string):SheetRoute|null{
  if(!hash.startsWith('#reporte/'))return null;
  try{
    const route=hash.slice('#reporte/'.length),[raw,query='']=route.split('?');
    if(route.split('?').length>2)return {kind:'invalid'};
    const id=decodeURIComponent(raw);
    if(id!=='nuevo')return validId(id)&&!query?{kind:'existing',id}:{kind:'invalid'};
    const params=new URLSearchParams(query);
    if([...params.keys()].some(key=>!['activity','period'].includes(key))||params.getAll('activity').length>1||params.getAll('period').length>1)return {kind:'invalid'};
    const activityId=params.get('activity')??undefined,period=params.get('period')??undefined;
    if(activityId!==undefined&&!validId(activityId)||period!==undefined&&Object.keys(validatePeriod(period)).length>0)return {kind:'invalid'};
    return {kind:'new',...(activityId?{activityId}:{}),...(period?{period}:{})};
  }catch{return {kind:'invalid'};}
}
export function sheetHash(route:Exclude<SheetRoute,{kind:'invalid'}>):string{
  if(route.kind==='existing')return '#reporte/'+resource(route.id);
  const params=new URLSearchParams();if(route.activityId)params.set('activity',route.activityId);if(route.period)params.set('period',route.period);
  return '#reporte/nuevo'+(params.size?'?'+params.toString():'');
}
export interface SheetContext {ficha:Ficha;activities:Activity[];activityId:string;period:string;report:Report|null;reports:Report[];evidence:Evidence[];evidenceAvailable:boolean;audit:Audit[];auditAvailable:boolean}
type Read=<T>(path:string)=>Promise<T>;
/** Read-only view composition. All resource authorization remains in existing handlers. */
export async function loadSheetContext(route:SheetRoute,fichas:readonly Ficha[],defaultPeriod:string,read:Read,allowUnavailableEvidence=false):Promise<SheetContext>{
  if(route.kind==='invalid')throw new ApiError(400,'INVALID_SHEET_ROUTE');
  const report=route.kind==='existing'?await read<Report>('/api/poc/reportes/'+resource(route.id)):null;
  if(report&&route.kind==='existing'&&report.id!==route.id)throw new ApiError(404,'NOT_FOUND');
  const target=report?.activityId??(route.kind==='new'?route.activityId:undefined);
  const period=report?.period??(route.kind==='new'?route.period:undefined)??defaultPeriod;
  if(Object.keys(validatePeriod(period)).length)throw new ApiError(400,'INVALID_SHEET_PERIOD');
  for(const candidate of fichas){
    const activities=await read<Activity[]>('/api/poc/fichas/'+resource(candidate.id)+'/actividades');
    if(activities.some(item=>item.fichaId!==candidate.id))throw new ApiError(404,'NOT_FOUND');
    const activity=target?activities.find(item=>item.id===target):activities[0];if(!activity)continue;
    const [ficha,reports,evidence,audit]=await Promise.all([
      read<Ficha>('/api/poc/fichas/'+resource(candidate.id)),read<Report[]>('/api/poc/fichas/'+resource(candidate.id)+'/reportes?period='+resource(period)),
      report?readReportEvidence(report.id,read,allowUnavailableEvidence):Promise.resolve([] as Evidence[]),read<Audit[]>('/audit'),
    ]);
    if(ficha.id!==candidate.id||reports.some(row=>row.period!==period||!activities.some(item=>item.id===row.activityId)))throw new ApiError(404,'NOT_FOUND');
    let current=report,refs=evidence;
    const existing=!current?reports.find(row=>row.activityId===activity.id):undefined;
    if(existing){current=await read<Report>('/api/poc/reportes/'+resource(existing.id));if(current.id!==existing.id||current.activityId!==activity.id||current.period!==period)throw new ApiError(404,'NOT_FOUND');refs=await readReportEvidence(current.id,read,allowUnavailableEvidence);}
    if(refs?.some(ref=>ref.reportId!==current?.id||ref.target.activityId!==activity.id))throw new ApiError(404,'NOT_FOUND');
    const history=current&&allowUnavailableEvidence?await readReportHistory(current.id,read):audit;
    return {ficha,activities,activityId:activity.id,period,report:current,reports,evidence:refs??[],evidenceAvailable:refs!==null,audit:history??[],auditAvailable:history!==null};
  }
  throw new ApiError(404,'NOT_FOUND');
}
