import {ApiError,resource} from '../../api/errors';
import type {Activity,Audit,Evidence,Ficha,Report} from '../../api/contracts';
type Read=<T>(path:string)=>Promise<T>;
/** Report-scoped only; missing capability is distinct from an empty history. */
export async function readReportHistory(id:string,read:Read):Promise<Audit[]|null>{
  let rows:Audit[];
  try{rows=await read<Audit[]>('/api/poc/reportes/'+resource(id)+'/historial');}
  catch(error){if(error instanceof ApiError&&[404,409,501].includes(error.status))return null;throw error;}
  if(!Array.isArray(rows)||rows.some(row=>row.reportId!==id||!['poc:report-created','poc:report-updated','poc:evidence-declared','poc:report-submitted'].includes(row.action)
    ||typeof row.id!=='string'||!Number.isFinite(Date.parse(row.occurredAt)))||new Set(rows.map(row=>row.id)).size!==rows.length)reject();
  return rows;
}
const reject=()=>{throw new ApiError(404,'NOT_FOUND');};
export function evidenceMatches(item:Evidence,report:Pick<Report,'id'|'activityId'>){
  return item.reportId===report.id&&item.status==='declared'&&item.target?.activityId===report.activityId
    &&(item.target.kind==='activity'||item.target.kind==='goal'&&typeof item.target.goalId==='string'&&item.target.goalId.length>0);
}

/** Presentation-level consistency checks complement, never replace, API authorization. */
export async function loadFichaData(id:string,period:string,read:Read){
  const [ficha,activities,reports,audit]=await Promise.all([
    read<Ficha>('/api/poc/fichas/'+resource(id)),read<Activity[]>('/api/poc/fichas/'+resource(id)+'/actividades'),
    read<Report[]>('/api/poc/fichas/'+resource(id)+'/reportes?period='+resource(period)),read<Audit[]>('/audit'),
  ]);
  if(ficha.id!==id||activities.some(row=>row.fichaId!==id)||reports.some(row=>row.period!==period||!activities.some(item=>item.id===row.activityId)))reject();
  return {ficha,activities,reports,audit:audit.filter(event=>reports.some(row=>row.id===event.reportId))};
}

export async function readReportEvidence(id:string,read:Read,allowUnavailable=false):Promise<Evidence[]|null>{
  try{return await read<Evidence[]>('/api/poc/reportes/'+resource(id)+'/evidencias');}
  catch(error){if(allowUnavailable&&error instanceof ApiError&&error.status===409)return null;throw error;}
}
export async function loadReportData(id:string,activities:readonly Activity[],read:Read,allowUnavailableEvidence=false){
  const report=await read<Report>('/api/poc/reportes/'+resource(id));
  if(report.id!==id||!activities.some(item=>item.id===report.activityId))reject();
  const [evidence,audit]=await Promise.all([readReportEvidence(id,read,allowUnavailableEvidence),allowUnavailableEvidence?readReportHistory(id,read):read<Audit[]>('/audit')]);
  if(evidence?.some(item=>!evidenceMatches(item,report)))reject();
  return {report,evidence:evidence??[],evidenceAvailable:evidence!==null,auditAvailable:audit!==null,audit:(audit??[]).filter(event=>event.reportId===id)};
}

export interface RecordedMutation {path:string;method:string;body:unknown;key:string;receipt:'id'|'reportId'}
/** Only in memory. An uncertain write must be resolved using its original key and payload. */
export class MutationJournal {
  private current:RecordedMutation|null=null;
  get pending(){return this.current!==null;}
  begin(value:RecordedMutation){if(this.current)throw new ApiError(409,'PENDING_MUTATION');this.current=structuredClone(value);}
  async run(write:(value:RecordedMutation)=>Promise<Record<string,unknown>>,confirm:(id:string)=>Promise<void>){
    if(!this.current)throw new ApiError(409,'NO_PENDING_MUTATION');
    const attempt=structuredClone(this.current);let result:Record<string,unknown>;
    try{result=await write(attempt);}catch(error){
      // Only a definitive rejection of the write permits a fresh operation.
      if(error instanceof ApiError&&error.status>=400&&error.status<500&&error.status!==408)this.current=null;
      throw error;
    }
    const id=result[attempt.receipt];if(typeof id!=='string'||!id)throw new ApiError(0,'UNCONFIRMED_RECEIPT');
    await confirm(id); // A read failure preserves the original request for explicit recovery.
    this.current=null;
  }
}
