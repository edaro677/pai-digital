import {runCircuitSql} from './sqlOutcome.js';
import type {ReportTools} from '../../application/ports/reportTools.js';
import type {CircuitDocumentOwner} from '../../application/ports/circuit.js';
import type {CircuitDocumentBinding,CircuitReceiptRegistry} from './documents.js';
import type {AuthenticatedIdentity} from '../../application/ports/identity.js';
import type {SqlSessionRunner} from '../sql/session.js';
import type {StoredDocumentReceipt} from '../../domain/documentReceipt.js';
import {validateDocumentReceipt,documentReceiptScope,documentReceiptJson} from '../../domain/documentReceipt.js';
import {CircuitError,canonical} from '../../domain/quarterlyCircuit.js';
import {entityId} from '../../domain/types.js';
import {createCircuitSqlContext} from '../sql/unitOfWork.js';
export interface CircuitStoredDocumentBinding {owner:CircuitDocumentOwner;receipt:StoredDocumentReceipt;purpose:'activity'|'socialization'}
export const circuitDocumentBindingScope=(id:string,owner:CircuitDocumentOwner)=>JSON.stringify(['circuit-document-binding-v1',id,owner.reportId,owner.fichaId,owner.period,owner.activityId]);
/** SQL-backed registry. Current caller authorization is distinct from the uploader's
 * immutable receipt. Unknown or deleted bindings never fall back to a URL or fake hash. */
export class SqlCircuitDocumentRegistry implements CircuitReceiptRegistry {
 constructor(private readonly runner:SqlSessionRunner,private readonly identity:AuthenticatedIdentity,private readonly tools:Pick<ReportTools,'fingerprint'>,private readonly authorize:(owner:CircuitDocumentOwner)=>Promise<{actorId:string}> ){}
 async resolve(evidenceId:string,owner:CircuitDocumentOwner):Promise<CircuitDocumentBinding|null>{
  const actor=await this.authorize(owner);
  return runCircuitSql(this.runner,'rollback',async session=>{const scope=createCircuitSqlContext(session),c=scope.context;try{
   const user=await c.users.findByIdentity(this.identity.tenantId,this.identity.objectId);if(!user?.enabled||user.id!==actor.actorId)throw new CircuitError('DENIED');
   const header=await session.execute({text:`/* circuit:document-owner */ SELECT Id FROM pai_circuit.Reports WHERE Id=@id AND FichaId=@ficha AND PeriodKey=@period;`,parameters:[{name:'id',type:'nvarchar',length:64,value:owner.reportId},{name:'ficha',type:'nvarchar',length:64,value:owner.fichaId},{name:'period',type:'nvarchar',length:128,value:owner.period}]});if(header.length!==1)return null;
   const command=await c.formulation!.findCommand(circuitDocumentBindingScope(evidenceId,owner));
   let stored=command?.result.circuitDocumentBinding;if(stored&&command!.fingerprint!==this.tools.fingerprint(canonical(stored)))throw new CircuitError('INVALID');
   if(!stored){if(owner.activityId===null)return null;const source=await c.reports.findByActivityAndPeriod(entityId('activity',owner.activityId),owner.period as Parameters<typeof c.reports.findByActivityAndPeriod>[1]);if(!source)return null;
    const declaration=(await c.progress!.listEvidence(source.id)).find(e=>e.id===evidenceId);if(!declaration)return null;
    const proofCommand=await c.formulation!.findCommand(documentReceiptScope(declaration.storageReference)),receipt=proofCommand?.result.documentReceipt;if(!receipt)return null;if(proofCommand!.fingerprint!==this.tools.fingerprint(documentReceiptJson(receipt)))throw new CircuitError('INVALID');stored={owner,receipt,purpose:'activity'};
   }
   if(canonical(stored.owner)!==canonical(owner)||stored.receipt.evidenceId!==evidenceId||stored.purpose!==(owner.activityId===null?'socialization':'activity'))return null;
   validateDocumentReceipt(stored.receipt);const report=await c.reports.findById(stored.receipt.reportId),activity=report?await c.activities.findById(report.activityId):null;
   if(!report||!activity||activity.fichaId!==owner.fichaId||report.period!==owner.period||stored.receipt.period!==owner.period||report.activityId!==stored.receipt.target.activityId||owner.activityId!==null&&report.activityId!==owner.activityId)return null;
   if(stored.receipt.target.kind==='goal'){const goalId=stored.receipt.target.goalId;if(!(await c.progress!.listGoals(report.activityId)).some(g=>g.goalId===goalId))return null;}
   return{owner,receipt:stored.receipt,report,actorId:user.id,declared:true};
  }finally{const e=await scope.finish();if(e)throw e;}});
 }
 /** Called only by an approved document preparation service, never HTTP metadata.
  * Retains the existing receipt and adds an exact quarterly-purpose binding atomically. */
 async register(value:CircuitStoredDocumentBinding){
  validateDocumentReceipt(value.receipt);const actor=await this.authorize(value.owner);
  if(value.purpose!==(value.owner.activityId===null?'socialization':'activity')||value.receipt.period!==value.owner.period)throw new CircuitError('INVALID');
  await this.runner.run('commit',async session=>{const scope=createCircuitSqlContext(session),c=scope.context;try{
   const user=await c.users.findByIdentity(this.identity.tenantId,this.identity.objectId),report=await c.reports.findById(value.receipt.reportId),activity=report?await c.activities.findById(report.activityId):null;
   if(!user?.enabled||user.id!==actor.actorId||!activity||activity.fichaId!==value.owner.fichaId||report!.period!==value.owner.period||value.owner.activityId!==null&&activity.id!==value.owner.activityId)throw new CircuitError('DENIED');
   if(value.receipt.target.kind==='goal'){const goalId=value.receipt.target.goalId;if(!(await c.progress!.listGoals(activity.id)).some(g=>g.goalId===goalId))throw new CircuitError('DENIED');}
   for(const [key,result]of [[documentReceiptScope(value.receipt.reference),{documentReceipt:value.receipt}],[circuitDocumentBindingScope(value.receipt.evidenceId,value.owner),{circuitDocumentBinding:value}]] as const){const old=await c.formulation!.findCommand(key);if(old){if(canonical(old.result)!==canonical(result))throw new CircuitError('CONFLICT');}else await c.formulation!.completeCommand(key,this.tools.fingerprint('documentReceipt'in result?documentReceiptJson(value.receipt):canonical(value)),result);}
  }finally{const e=await scope.finish();if(e)throw e;}});
 }
}
