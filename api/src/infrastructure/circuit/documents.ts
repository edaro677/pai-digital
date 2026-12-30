import type {CircuitDocumentVerifier,CircuitDocumentOwner} from '../../application/ports/circuit.js';
import type {EvidenceVerifier} from '../../application/ports/progress.js';
import type {CircuitEvidence,CircuitProof} from '../../domain/quarterlyCircuit.js';
import type {StoredDocumentReceipt} from '../../domain/documentReceipt.js';
import type {Report} from '../../domain/entities.js';
import type {Clock} from '../../application/ports/clock.js';
import {validateDocumentReceipt} from '../../domain/documentReceipt.js';
import {entityId} from '../../domain/types.js';
import {CircuitError,canonical} from '../../domain/quarterlyCircuit.js';
export interface CircuitDocumentBinding {owner:CircuitDocumentOwner;receipt:StoredDocumentReceipt;report:Report;actorId:string;declared:boolean}
export interface CircuitReceiptRegistry {resolve(evidenceId:string,owner:CircuitDocumentOwner):Promise<CircuitDocumentBinding|null>}
/** Reuses EvidenceVerifier (SharePointEvidenceVerifier in a future approved composition).
 * This class has no Graph client, secrets, fallback content or network defaults. */
export class CircuitSharePointVerifier implements CircuitDocumentVerifier {
 constructor(private readonly registry:CircuitReceiptRegistry,private readonly verifier:EvidenceVerifier,private readonly clock:Clock){}
 async verify(e:CircuitEvidence,owner:CircuitDocumentOwner):Promise<CircuitProof>{
  const b=await this.registry.resolve(e.id,owner);if(!b||canonical(b.owner)!==canonical(owner)||!b.declared)throw new CircuitError('DENIED');
  validateDocumentReceipt(b.receipt);const r=b.receipt;
  if(r.evidenceId!==e.id||r.reference!==e.storageReference||r.versionId!==e.storageVersion||r.proof.sha256!==e.sha256||
    r.sizeBytes!==e.sizeBytes||r.mediaType!==e.mediaType||r.name!==e.name||r.period!==owner.period||b.report.id!==r.reportId||
    b.report.period!==owner.period||b.report.activityId!==r.target.activityId||owner.activityId!==null&&owner.activityId!==r.target.activityId)throw new CircuitError('INCOMPLETE');
  const proof=await this.verifier.verify({id:entityId('evidence',e.id),target:r.target,storageReference:e.storageReference,name:e.name,mediaType:e.mediaType,sizeBytes:e.sizeBytes},{report:b.report,actorId:entityId('user',b.actorId)});
  if(proof.status!=='verified'||proof.storageVersion!==e.storageVersion||proof.sha256!==e.sha256||proof.storageReference!==e.storageReference||
    proof.sizeBytes!==e.sizeBytes||proof.mediaType!==e.mediaType||proof.authorizedForReportId!==b.report.id||proof.authorizedForUserId!==b.actorId||proof.verifiedAt>this.clock.now())throw new CircuitError('INCOMPLETE');
  return{status:'verified',storageVersion:proof.storageVersion,sha256:proof.sha256,sizeBytes:proof.sizeBytes,mediaType:proof.mediaType,verifiedAt:proof.verifiedAt};
 }
}
/** Request-local prepared proofs. Network verification finishes before any write transaction.
 * A new request must re-prepare; no process-wide grant or proof cache. */
export class PreparedCircuitProofs implements CircuitDocumentVerifier {
 private readonly proofs=new Map<string,CircuitProof>();
 constructor(private readonly clock:Clock,private readonly maxAgeMs=30000){}
 async prepare(verifier:CircuitDocumentVerifier,items:readonly {evidence:CircuitEvidence;owner:CircuitDocumentOwner}[]){
  if(items.length>800)throw new CircuitError('INVALID');for(const i of items){const p=await verifier.verify(i.evidence,i.owner);this.proofs.set(canonical(i),structuredClone(p));}
 }
 async verify(evidence:CircuitEvidence,owner:CircuitDocumentOwner){const p=this.proofs.get(canonical({evidence,owner})),age=p?Date.parse(this.clock.now())-Date.parse(p.verifiedAt):Infinity;if(!p||age<0||age>this.maxAgeMs)throw new CircuitError('INCOMPLETE');return structuredClone(p);}
}
