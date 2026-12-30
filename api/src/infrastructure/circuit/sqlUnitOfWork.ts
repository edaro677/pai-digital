import {runCircuitSql} from './sqlOutcome.js';
import {createHash} from 'node:crypto';
import type {CircuitData,CircuitPolicy,CircuitReport,CircuitSource} from '../../domain/quarterlyCircuit.js';
import {CircuitError,canonical,circuitKey,policyKey,preserveCircuitHistory,assertPolicy} from '../../domain/quarterlyCircuit.js';
import type {CircuitUnitOfWork} from '../../application/ports/circuit.js';
import type {CircuitPartition} from '../../application/ports/circuitEnterprise.js';
import {SqlSessionRunner} from '../sql/session.js';
import type {SqlSession,SqlParameter} from '../sql/session.js';
import {SqlInfrastructureError} from '../sql/errors.js';
import {SqlCircuitSource} from './source.js';
const hash=(value:unknown)=>createHash('sha256').update(canonical(value)).digest('hex');
const param=(name:string,value:string|null,length:number|'max'=128):SqlParameter=>({name,type:'nvarchar',length,value});
const json=<T>(value:unknown):T=>{if(typeof value!=='string'||value.length>4194304)throw new CircuitError('INVALID');return JSON.parse(value) as T;};
export interface CircuitSqlSourcePort {load(session:SqlSession,p:CircuitPartition):Promise<{source:CircuitSource;token:string}>;persist(session:SqlSession,before:CircuitSource,after:CircuitSource,event:CircuitData['events'][number]):Promise<void>}
/** Request-scoped partition. External verification occurs between read and commit, never
 * while SQL locks are held. The final short transaction revalidates source and aggregate. */
export class SqlCircuitUnitOfWork implements CircuitUnitOfWork {
 constructor(private readonly runner:SqlSessionRunner,private readonly partition:CircuitPartition,private readonly source:CircuitSqlSourcePort=new SqlCircuitSource(),private readonly assertBeforeCommit:()=>void=()=>{}){}
 private async load(s:SqlSession){
  const p=this.partition,args=[param('ficha',p.fichaId),param('period',p.period)];
  const headers=await s.execute({text:`/* circuit:load */ SELECT TOP(2) Id,Revision,WorkingJson FROM pai_circuit.Reports WHERE FichaId=@ficha AND PeriodKey=@period;`,parameters:args});if(headers.length>1)throw new CircuitError('INVALID');
  const loaded=await this.source.load(s,p),source=loaded.source;
  const data:CircuitData={schema:1,reports:{},sources:{[circuitKey(p.fichaId,p.period)]:source},policies:{},events:[],commands:{}};
  const policies=await s.execute({text:`/* circuit:policies */ SELECT TOP(101) PolicyJson FROM pai_circuit.PolicyVersions WHERE FichaId=@ficha AND PlanYear=TRY_CONVERT(smallint,LEFT(@period,4)) ORDER BY PolicyVersion;`,parameters:args});if(policies.length>100)throw new CircuitError('INVALID');
  data.policies[policyKey(p.fichaId,p.period)]=policies.map(row=>{const value=json<CircuitPolicy>(row.PolicyJson);assertPolicy(value);return value;});
  if(headers.length){const row=headers[0]!,working=json<{report:CircuitReport;selection:Record<string,string[]>}>(row.WorkingJson),r=working.report;if(r.id!==row.Id||r.fichaId!==p.fichaId||r.period!==p.period||!Number.isSafeInteger(r.version)||r.version!==Number(row.Revision))throw new CircuitError('INVALID');
   const query=(kind:string,text:string)=>s.execute({text:`/* circuit:${kind} */ `+text,parameters:[param('report',r.id)]});
   const deliveries=await query('deliveries','SELECT TOP(201) CASE WHEN SUM(DATALENGTH(SnapshotJson)) OVER()<=16777216 THEN SnapshotJson ELSE NULL END AS SnapshotJson FROM pai_circuit.DeliveryVersions WHERE ReportId=@report ORDER BY DeliveryNumber;');if(deliveries.length>200)throw new CircuitError('INVALID');r.deliveries=deliveries.map(row=>{const d=json<import('../../domain/quarterlyCircuit.js').CircuitDelivery>(row.SnapshotJson),{fingerprint,...payload}=d;if(!data.policies[policyKey(p.fichaId,p.period)]?.some(policy=>canonical(policy)===canonical(d.policy))||hash(payload)!==fingerprint)throw new CircuitError('INVALID');return d;});data.reports[r.id]=r;
   const events=await query('events','SELECT TOP(5001) CASE WHEN SUM(DATALENGTH(EventJson)) OVER()<=16777216 THEN EventJson ELSE NULL END AS EventJson FROM pai_circuit.Transitions WHERE ReportId=@report ORDER BY AfterRevision;');if(events.length>5000)throw new CircuitError('INVALID');data.events=events.map(row=>json(row.EventJson));
   const commands=await query('commands','SELECT TOP(5001) CommandKey,Fingerprint,ReceiptJson FROM pai_circuit.Commands WHERE ReportId=@report ORDER BY SequenceNumber;');if(commands.length>5000)throw new CircuitError('INVALID');for(const c of commands)data.commands[String(c.CommandKey)]={fingerprint:String(c.Fingerprint),receipt:json(c.ReceiptJson)};
   for(const advance of source.advances){const ids=working.selection[advance.reportId];if(ids){if(ids.some(id=>!advance.evidence.some(e=>e.id===id)))throw new CircuitError('INVALID');advance.evidence=advance.evidence.filter(e=>ids.includes(e.id));}}
  }
  const authority=await s.execute({text: `/* circuit:authorization-token */ SELECT a.Id,a.Enabled,a.ScopeFingerprint,a.PolicyFingerprint,a.ValidFrom,a.ValidUntil,b.Id AS BindingId,b.Enabled AS BindingEnabled,b.BindingJson,u.Enabled AS UserEnabled,u.DirectoryObjectId,u.TenantId FROM pai_circuit.ActivationApprovals a LEFT JOIN pai_circuit.FunctionalAssignments b ON b.FichaId=a.FichaId AND b.PlanYear=a.PlanYear LEFT JOIN pai.InstitutionalUsers u ON u.Id=b.UserId WHERE a.FichaId=@ficha AND a.PlanYear=TRY_CONVERT(smallint,LEFT(@period,4)) ORDER BY a.SequenceNumber,b.SequenceNumber;`,parameters:args});
  return{data,token:canonical({source:loaded.token,authority})};
 }
 async runAtomic<T>(work:(data:CircuitData)=>Promise<T>):Promise<T>{
  const before=await runCircuitSql(this.runner,'rollback',s=>this.load(s)),after=structuredClone(before.data),result=await work(after);preserveCircuitHistory(before.data,after);
  if(canonical(before.data)===canonical(after))return result;
  let business:CircuitError|undefined;
  try{await this.runner.run('commit',async s=>{try{this.assertBeforeCommit();
   // A key-range lock serializes opening and changes only for this ficha/quarter.
   await s.execute({text:`/* circuit:lock */ SELECT Id FROM pai_circuit.Reports WITH(UPDLOCK,HOLDLOCK) WHERE FichaId=@ficha AND PeriodKey=@period;`,parameters:[param('ficha',this.partition.fichaId),param('period',this.partition.period)]});
   const current=await this.load(s);if(current.token!==before.token||canonical(current.data)!==canonical(before.data))throw new CircuitError('CONFLICT');
   const reports=Object.values(after.reports);if(reports.length!==1||after.events.length!==before.data.events.length+1)throw new CircuitError('INVALID');const r=reports[0]!,old=before.data.reports[r.id],event=after.events.at(-1)!;
   if(r.deliveries.length>200||after.events.length>5000||Object.keys(after.commands).length>5000||(after.policies[policyKey(r.fichaId,r.period)]?.length??0)>100)throw new CircuitError('INCOMPLETE',[{code:'CAPACITY_REVIEW',message:'El informe requiere revisión de soporte antes de registrar más cambios.'}]);
   if(r.version!==(old?.version??0)+1)throw new CircuitError('CONFLICT');
   const previousSource=before.data.sources[circuitKey(r.fichaId,r.period)]!,nextSource=after.sources[circuitKey(r.fichaId,r.period)]!;
   if(canonical(previousSource)!==canonical(nextSource))await this.source.persist(s,previousSource,nextSource,event);
   const working=JSON.stringify({report:{...r,deliveries:[]},selection:Object.fromEntries(nextSource.advances.map(a=>[a.reportId,a.evidence.map(e=>e.id)]))});if(working.length>4194304)throw new CircuitError('INVALID');
   const parameters=[param('id',r.id),param('ficha',r.fichaId),param('period',r.period),param('state',r.state),param('revision',String(r.version)),param('expected',String(old?.version??0)),param('working',working,'max')];
   const rows=await s.execute({text:old?`/* circuit:save */ UPDATE pai_circuit.Reports SET State=@state,Revision=CONVERT(bigint,@revision),WorkingJson=@working OUTPUT INSERTED.Id WHERE Id=@id AND Revision=CONVERT(bigint,@expected);`:`/* circuit:open */ INSERT pai_circuit.Reports(Id,FichaId,PeriodKey,State,Revision,WorkingJson) OUTPUT INSERTED.Id VALUES(@id,@ficha,@period,@state,CONVERT(bigint,@revision),@working);`,parameters});if(rows.length!==1||rows[0]!.Id!==r.id)throw new CircuitError('CONFLICT');
   for(const delivery of r.deliveries.slice(old?.deliveries.length??0))await s.execute({text:`/* circuit:delivery-insert */ INSERT pai_circuit.DeliveryVersions(ReportId,FichaId,PlanYear,PolicyVersion,DeliveryNumber,Fingerprint,SnapshotJson,SubmittedBy,SubmittedAt) VALUES(@report,@ficha,CONVERT(smallint,@year),CONVERT(int,@policyVersion),CONVERT(int,@number),@fingerprint,@snapshot,@actor,CONVERT(datetime2(3),@at,127));`,parameters:[param('report',r.id),param('ficha',r.fichaId),param('year',r.period.slice(0,4)),param('policyVersion',String(delivery.policy.version)),param('number',String(delivery.number)),param('fingerprint',delivery.fingerprint),param('snapshot',JSON.stringify(delivery),'max'),param('actor',delivery.submittedBy),param('at',delivery.submittedAt)]});
   const key=policyKey(r.fichaId,r.period);for(const p of (after.policies[key]??[]).slice(before.data.policies[key]?.length??0))await s.execute({text:`/* circuit:policy-insert */ INSERT pai_circuit.PolicyVersions(FichaId,PlanYear,PolicyVersion,PolicyJson) VALUES(@ficha,CONVERT(smallint,@year),CONVERT(int,@version),@json);`,parameters:[param('ficha',r.fichaId),param('year',r.period.slice(0,4)),param('version',String(p.version)),param('json',JSON.stringify(p),'max')]});
   await s.execute({text:`/* circuit:event-insert */ INSERT pai_circuit.Transitions(Id,ReportId,AfterRevision,ActorId,At,EventJson) VALUES(@id,@report,CONVERT(bigint,@revision),@actor,CONVERT(datetime2(3),@at,127),@json);`,parameters:[param('id',event.id),param('report',r.id),param('revision',String(event.afterVersion)),param('actor',event.actor),param('at',event.at),param('json',JSON.stringify(event),'max')]});
   const added=Object.entries(after.commands).filter(([key])=>!before.data.commands[key]);if(added.length!==1)throw new CircuitError('INVALID');for(const[key,value]of added)await s.execute({text:`/* circuit:command-insert */ INSERT pai_circuit.Commands(CommandKey,ReportId,EventId,Fingerprint,ReceiptJson) VALUES(@key,@report,@event,@fingerprint,@json);`,parameters:[param('key',key,384),param('report',r.id),param('event',value.receipt.eventId),param('fingerprint',value.fingerprint),param('json',JSON.stringify(value.receipt),'max')]});
  }catch(e){if(e instanceof CircuitError)business=e;throw e;}});}catch(e){if(business&&e instanceof SqlInfrastructureError&&e.code==='SQL_WORK_FAILED')throw business;throw e;}
  return result;
 }
}
