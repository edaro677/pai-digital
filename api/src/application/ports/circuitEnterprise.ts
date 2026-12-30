import type {AuthenticatedIdentity} from './identity.js';
import type {CircuitBinding,CircuitPolicy,CircuitScope,CircuitSource} from '../../domain/quarterlyCircuit.js';
export interface CircuitPartition {fichaId:string;period:string}
export interface CircuitReadiness {
 schema:'0005-circuit-v2';schemaVerified:boolean;permissionsVerified:boolean;auditVerified:boolean;
 documentsVerified:boolean;adapter:'sql-server';approvalReference:string;ratifiedPolicyFingerprint:string;
 scopeFingerprint:string;validFrom:string;validUntil:string;
}
export interface CircuitEnterpriseAuthority {
 /** Fresh durable data for this identity; no email-based matching or cached grants. */
 resolve(identity:AuthenticatedIdentity,partition:CircuitPartition):Promise<{scope:CircuitScope;policy:CircuitPolicy;readiness:CircuitReadiness}>;
}
export interface CircuitActivationRequest {mode:'prepared-only'|'approved';reference:string;scopeFingerprint:string;policyFingerprint:string}
export interface CircuitLegacyWriteGuard {
 /** Same transaction as the old repository mutation. Enrolled writes must use the aggregate. */
 assertActivity(activityId:string,period?:string):Promise<void>;
 assertFicha(fichaId:string,year?:number):Promise<void>;
}
export interface CircuitSourceSnapshot {source:CircuitSource;token:string}
export type CircuitEffectiveBinding=CircuitBinding;
