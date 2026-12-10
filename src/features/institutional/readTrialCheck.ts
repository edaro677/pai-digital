import type {ApiRequest, Ficha, Activity, Report} from '../../api/contracts';
import {ApiError} from '../../api/errors';
// Explicit development diagnostic; it never supplies identity, grants or a token.
const ficha='b6-20261027-r01-ficha', denied='b6-20261027-r01-denied', activity='b6-20261027-r01-activity';
export async function checkReadTrial(request:ApiRequest){
  const results:{operation:string;status:number;rowCount?:number;blockedBeforeNetwork?:boolean}[]=[];
  const list=await request<Ficha[]>('/api/poc/fichas');
  if(list.length!==1||list[0].id!==ficha)throw new Error('READ_TRIAL_NOT_CONFIRMED');
  results.push({operation:'fichas',status:200,rowCount:1});
  const detail=await request<Ficha>('/api/poc/fichas/'+ficha);
  if(detail.id!==ficha||detail.dependencyId!=='b6-20261027-r01-dep')throw new Error('READ_TRIAL_NOT_CONFIRMED');
  results.push({operation:'ficha',status:200,rowCount:1});
  const items=await request<Activity[]>('/api/poc/fichas/'+ficha+'/actividades');
  if(items.length!==1||items[0].id!==activity||items[0].fichaId!==ficha||!items[0].description.includes('á 😀'))throw new Error('READ_TRIAL_NOT_CONFIRMED');
  results.push({operation:'actividades',status:200,rowCount:1});
  const reports=await request<Report[]>('/api/poc/fichas/'+ficha+'/reportes?period=b6-periodo-sintetico');
  if(reports.length!==0)throw new Error('READ_TRIAL_NOT_CONFIRMED');
  results.push({operation:'reportes-periodo-sintetico',status:200,rowCount:0});
  for(const [operation,path] of [
    ['ficha-fuera-alcance','/api/poc/fichas/'+denied],
    ['actividades-fuera-alcance','/api/poc/fichas/'+denied+'/actividades'],
    ['reportes-fuera-alcance','/api/poc/fichas/'+denied+'/reportes?period=b6-periodo-sintetico'],
    ['ficha-inexistente','/api/poc/fichas/b7-missing'],
  ]){
    let status=0;try{await request(path);}catch(e){if(e instanceof ApiError)status=e.status;}
    if(status!==404)throw new Error('READ_TRIAL_NOT_CONFIRMED');
    results.push({operation,status});
  }
  const filtered=await request<Ficha[]>('/api/poc/fichas?id='+denied);
  if(filtered.length!==0)throw new Error('READ_TRIAL_NOT_CONFIRMED');
  results.push({operation:'candidatos-no-conceden-acceso',status:200,rowCount:0});
  return {status:'OK',syntheticPeriodIsNotInstitutionalCatalog:true,writes:0,results};
}
