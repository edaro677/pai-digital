import type {CircuitActivationRequest,CircuitReadiness} from '../ports/circuitEnterprise.js';
import {CircuitError,within,validateInterval} from '../../domain/quarterlyCircuit.js';
/** Server composition only. No environment variable or request-body switch. */
export function requireCircuitActivation(request:CircuitActivationRequest|undefined,proof:CircuitReadiness,at:string){
 if(!request||request.mode!=='approved'||proof.adapter!=='sql-server'||proof.schema!=='0005-circuit-v2'||
 !proof.schemaVerified||!proof.permissionsVerified||!proof.auditVerified||!proof.documentsVerified||
 !proof.approvalReference||request.reference!==proof.approvalReference||
 !/^[a-f0-9]{64}$/.test(request.scopeFingerprint)||!request.policyFingerprint||
 request.scopeFingerprint!==proof.scopeFingerprint||request.policyFingerprint!==proof.ratifiedPolicyFingerprint)throw new CircuitError('DISABLED');
 validateInterval({from:proof.validFrom,until:proof.validUntil});
 if(!within(at,{from:proof.validFrom,until:proof.validUntil}))throw new CircuitError('DISABLED');
}
