import type {FichaId,UserId,UtcInstant,Version} from './types.js';
export interface FormulationScope {readonly fichaId:FichaId;readonly year:number;readonly createdBy:UserId;readonly approvalReference:string;readonly validFrom:UtcInstant;readonly validUntil:UtcInstant;readonly version:Version}
export interface AssignmentApproval {readonly proposalId:string;readonly fichaId:FichaId;readonly userId:UserId;readonly assignmentIds:readonly string[];readonly approvedBy:UserId;readonly approvedAt:UtcInstant}
