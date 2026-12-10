import {ApiError,resource} from '../../api/errors';
import type {Report,ApiRequest} from '../../api/contracts';
import type {RecordedMutation} from '../planning-workspace/workspaceData';
// Fixed synthetic descriptors. B9 explicitly opts in; the ordinary client remains read-only.
export const draftTrialPlan=Object.freeze({
 activityId:'b8-20261028-r01-activity',period:'b8-periodo-sintetico',
 createKey:'b8:20261028:r01:create',updateKey:'b8:20261028:r01:update',
 quantity:'9007199254740993.000100',narrative:'Borrador sintético B8: á 😀 漢字',
 nextQuantity:'9007199254740993.000200',nextNarrative:'Borrador sintético B8 modificado: á 😀 漢字',
});
export function prepareDraftCreation():RecordedMutation{
 return {path:'/api/poc/actividades/'+resource(draftTrialPlan.activityId)+'/reportes',method:'POST',key:draftTrialPlan.createKey,receipt:'id',
  body:{period:draftTrialPlan.period,quantity:draftTrialPlan.quantity,narrative:draftTrialPlan.narrative}};
}
export function prepareDraftUpdate(report:Report):RecordedMutation{
 if(report.activityId!==draftTrialPlan.activityId||report.period!==draftTrialPlan.period||report.state!=='poc-draft'
  ||!report.id||!/^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/.test(report.id)||!report.version||report.version.length>128)throw new ApiError(409,'B8_DRAFT_SCOPE_MISMATCH');
 return {path:'/api/poc/reportes/'+resource(report.id),method:'PATCH',key:draftTrialPlan.updateKey,receipt:'id',
  body:{expectedVersion:report.version,quantity:draftTrialPlan.nextQuantity,narrative:draftTrialPlan.nextNarrative}};
}
/** Only fixed read probes; uses the same authenticated client, never handles tokens. */
export async function checkDraftReadScope(request:ApiRequest){
 const results:{operation:string;status:number;rowCount?:number}[]=[];
 for(const [operation,path] of [
  ['ficha-fuera-alcance','/api/poc/fichas/b8-20261028-r01-denied'],
  ['actividades-fuera-alcance','/api/poc/fichas/b8-20261028-r01-denied/actividades'],
  ['reportes-fuera-alcance','/api/poc/fichas/b8-20261028-r01-denied/reportes?period='+draftTrialPlan.period],
  ['reporte-fuera-alcance','/api/poc/reportes/b9-outside'],
 ] as const){
  try{await request(path);throw new Error('B9_SCOPE_NOT_REJECTED');}
  catch(failure){if(!(failure instanceof ApiError)||failure.status!==404)throw failure;results.push({operation,status:404});}
 }
 const candidates=await request<unknown[]>('/api/poc/fichas?id=b8-20261028-r01-denied');
 if(!Array.isArray(candidates)||candidates.length!==0)throw new Error('B9_SCOPE_NOT_REJECTED');
 results.push({operation:'candidatos-no-conceden-acceso',status:200,rowCount:0});
 return {status:'OK',writes:0,results};
}
// B9 uses the existing MutationJournal. createInstitutionalClient still rejects writes
// before token acquisition or networking; only the server-negotiated trial client differs.
