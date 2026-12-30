import {createHash} from 'node:crypto';
import type {SqlSession} from '../sql/session.js';
import type {CircuitPartition} from '../../application/ports/circuitEnterprise.js';
import type {CircuitSource,CircuitData,CircuitEvidence} from '../../domain/quarterlyCircuit.js';
import {CircuitError,canonical} from '../../domain/quarterlyCircuit.js';
import {createCircuitSqlContext} from '../sql/unitOfWork.js';
import {decodeSqlReport} from '../sql/repositories/report.js';
import {decodeSqlEvidence} from '../sql/repositories/progress.js';
import {entityId,decimalText} from '../../domain/types.js';
import {documentReceiptScope,validateDocumentReceipt,documentReceiptJson} from '../../domain/documentReceipt.js';
import type {DeclaredEvidence} from '../../domain/evidence.js';
export interface LoadedCircuitSource {source:CircuitSource;token:string}
const str=(name:string,value:string)=>({name,type:'nvarchar' as const,length:128,value});
const digest=(value:string)=>createHash('sha256').update(value).digest('hex');
export class SqlCircuitSource {
 async load(session:SqlSession,p:CircuitPartition):Promise<LoadedCircuitSource>{
  const scope=createCircuitSqlContext(session),c=scope.context;
  try{
   const ficha=await c.fichas.findById(entityId('ficha',p.fichaId)),plan=await c.formulation!.getCatalog(entityId('ficha',p.fichaId),Number(p.period.slice(0,4)));
   if(!ficha||!plan)throw new CircuitError('NOT_FOUND');
   const activities=await c.activities.listByFicha(ficha.id);if(activities.length>200)throw new CircuitError('INVALID');
   const parameters=[str('ficha',p.fichaId),str('period',p.period)];
   const rows=await session.execute({text:`/* circuit:source-reports */ SELECT r.*,d.Difficulties,d.RV AS DetailRV FROM pai.Reports r JOIN pai.Activities a ON a.Id=r.ActivityId LEFT JOIN pai.PlanningReportDetails d ON d.ReportId=r.Id WHERE a.FichaId=@ficha AND r.PeriodKey=@period ORDER BY r.Id;`,parameters});
   const evidence=await session.execute({text:`/* circuit:source-evidence */ SELECT e.* FROM pai.ReportEvidence e JOIN pai.Reports r ON r.Id=e.ReportId JOIN pai.Activities a ON a.Id=r.ActivityId WHERE a.FichaId=@ficha AND r.PeriodKey=@period ORDER BY e.InsertionOrder;`,parameters});
   if(rows.length>200||evidence.length>800)throw new CircuitError('INVALID');
   const mapped=new Map<string,CircuitEvidence[]>(),declarations=evidence.map(decodeSqlEvidence),scopes=[...new Set(declarations.map(d=>documentReceiptScope(d.storageReference)))];
   const receipts=scopes.length?await session.execute({text:`/* circuit:source-receipts */ SELECT c.ScopeJson,c.RequestFingerprint,c.ResultJson FROM pai.PlanningCommands c JOIN OPENJSON(@scopes) WITH(scope nvarchar(512) '$') q ON c.ScopeSha256=LOWER(CONVERT(char(64),HASHBYTES('SHA2_256',q.scope),2)) WHERE c.ScopeJson=q.scope;`,parameters:[{name:'scopes',type:'nvarchar',length:'max',value:JSON.stringify(scopes)}]}):[];
   if(receipts.length>scopes.length||new Set(receipts.map(r=>r.ScopeJson)).size!==receipts.length)throw new CircuitError('INVALID');
   for(const d of declarations){
    const raw=receipts.find(r=>r.ScopeJson===documentReceiptScope(d.storageReference)),receipt=raw?JSON.parse(String(raw.ResultJson)).documentReceipt:undefined;
    if(!receipt)throw new CircuitError('INCOMPLETE');validateDocumentReceipt(receipt);
    if(raw!.RequestFingerprint!==digest(documentReceiptJson(receipt)))throw new CircuitError('INVALID');
    if(receipt.evidenceId!==d.id||receipt.reportId!==d.reportId||receipt.period!==p.period||canonical(receipt.target)!==canonical(d.target)||receipt.name!==d.name||receipt.mediaType!==d.mediaType||receipt.sizeBytes!==d.sizeBytes)throw new CircuitError('INVALID');
    const list=mapped.get(d.reportId)??[];list.push({id:d.id,name:d.name,storageReference:d.storageReference,mediaType:d.mediaType,sizeBytes:d.sizeBytes,storageVersion:receipt.versionId,sha256:receipt.proof.sha256});mapped.set(d.reportId,list);
   }
   const {fichaId:_,version:__,history:___,...catalog}=plan;
   const source:CircuitSource={fichaId:ficha.id,dependencyId:ficha.dependencyId,fichaLabel:ficha.cycleLabel,dependencyLabel:ficha.dependencyId,period:p.period,catalogVersion:plan.version,catalog,activities:activities.map(a=>({id:a.id,description:a.description})),advances:rows.map(row=>{const r=decodeSqlReport(row);if(r.state!=='poc-draft')throw new CircuitError('STATE');return{reportId:r.id,activityId:r.activityId,quantity:r.quantity,narrative:r.narrative,difficulties:typeof row.Difficulties==='string'?row.Difficulties:'',version:1,sourceVersion:r.version,evidence:mapped.get(r.id)??[]};})};
   const token=canonical({ficha:ficha.version,plan:plan.version,activities:activities.map(a=>[a.id,a.version]),reports:rows.map(r=>[r.Id,r.RV,r.DetailRV]),evidence:evidence.map(r=>[r.Id,r.ReportVersion]),receipts});
   return{source,token};
  }finally{const failure=await scope.finish();if(failure)throw failure;}
 }
 async persist(session:SqlSession,before:CircuitSource,after:CircuitSource,event:CircuitData['events'][number]){
  if(canonical({...before,advances:[]})!==canonical({...after,advances:[]}))throw new CircuitError('DENIED');
  const scope=createCircuitSqlContext(session),c=scope.context;
  try{for(const next of after.advances){
   const old=before.advances.find(a=>a.activityId===next.activityId);if(old&&canonical(old)===canonical(next))continue;
   const id=entityId('report',next.reportId),actor=entityId('user',event.actor),at=event.at as Parameters<typeof c.reports.create>[0]['createdAt'];
   const current=old?await c.reports.findById(id):null;
   if(old&&(!current||current.activityId!==old.activityId||current.period!==after.period||current.state!=='poc-draft'))throw new CircuitError('CONFLICT');
   const value={quantity:next.quantity===null?null:decimalText(next.quantity),narrative:next.narrative,state:'poc-draft' as const,updatedBy:actor,updatedAt:at};
   const saved=current?await c.reports.update(id,current.version,value):await c.reports.create({id,activityId:entityId('activity',next.activityId),period:after.period as Parameters<typeof c.reports.create>[0]['period'],...value,createdBy:actor,createdAt:at});
   const detail=await c.formulation!.getReportDetail(id),entry={id:event.id as Parameters<typeof c.audit.findById>[0],action:'circuit-progress-updated',actor,duty:'gestor' as const,at,note:'Cambio autorizado por el circuito trimestral.',target:id,difficulties:next.difficulties,reportVersion:saved.version};
   await c.formulation!.saveReportDetail({reportId:id,reportVersion:saved.version,difficulties:next.difficulties,history:[...(detail?.history??[]),entry]},detail?.version??null);
   for(const e of next.evidence.filter(e=>!old?.evidence.some(x=>x.id===e.id))){
    const command=await c.formulation!.findCommand(documentReceiptScope(e.storageReference)),r=command?.result.documentReceipt;
    if(!r||r.evidenceId!==e.id||r.reportId!==id||r.period!==after.period||r.target.activityId!==next.activityId||r.proof.sha256!==e.sha256||r.versionId!==e.storageVersion||r.name!==e.name||r.mediaType!==e.mediaType||r.sizeBytes!==e.sizeBytes||command!.fingerprint!==digest(documentReceiptJson(r)))throw new CircuitError('DENIED');
    const declaration:DeclaredEvidence={id:entityId('evidence',e.id),reportId:id,target:r.target,name:e.name,storageReference:e.storageReference,mediaType:e.mediaType,sizeBytes:e.sizeBytes,status:'declared',declaredBy:actor,declaredAt:at,version:saved.version};await c.progress!.addEvidence(saved,declaration);
   }
  }}finally{const failure=await scope.finish();if(failure)throw failure;}
 }
}
