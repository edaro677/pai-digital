import type {CircuitData,CircuitEvidence,CircuitProof} from '../../domain/quarterlyCircuit.js';
/** Atomic aggregate, source changes, policy history, audit and idempotency boundary. No runtime adapter is selected here. */
export interface CircuitUnitOfWork{runAtomic<T>(work:(data:CircuitData)=>Promise<T>):Promise<T>}
export interface CircuitDocumentOwner{reportId:string;fichaId:string;period:string;activityId:string|null}
export interface CircuitDocumentVerifier{verify(evidence:CircuitEvidence,owner:CircuitDocumentOwner):Promise<CircuitProof>}
