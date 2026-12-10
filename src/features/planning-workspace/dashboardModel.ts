import type {Activity, Evidence, Report} from '../../api/contracts';
import {evidenceMatches} from './workspaceData';

// Counts of authorized records are not institutional achievement percentages.
export function dashboardSummary(fichaId:string,period:string,activities:Activity[],reports:Report[]){
  const scopedActivities=activities.filter(item=>item.fichaId===fichaId);
  const ids=new Set(scopedActivities.map(item=>item.id));
  const scopedReports=reports.filter(item=>ids.has(item.activityId)&&item.period===period);
  return {activities:scopedActivities,reports:scopedReports,
    reportedActivities:new Set(scopedReports.map(item=>item.activityId)).size,
    drafts:scopedReports.filter(item=>item.state==='poc-draft').length};
}

export async function readDashboardEvidence(reports:Report[],read:<T>(path:string)=>Promise<T>){
  const groups=await Promise.all(reports.map(row=>read<Evidence[]>('/api/poc/reportes/'+encodeURIComponent(row.id)+'/evidencias')));
  // Reject malformed/cross-report results; never turn a failed read into zero.
  return groups.flatMap((rows,index)=>{
    if(!Array.isArray(rows)||rows.some(row=>!evidenceMatches(row,reports[index])))throw new Error('DASHBOARD_EVIDENCE_INVALID');
    return rows;
  });
}
