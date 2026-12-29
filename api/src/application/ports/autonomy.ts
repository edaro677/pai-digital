import type {AccessAssignment,Ficha} from '../../domain/entities.js';
import type {DependencyId,FichaId} from '../../domain/types.js';
export type {FormulationScope,AssignmentApproval} from '../../domain/autonomy.js';
import type {FormulationScope,AssignmentApproval} from '../../domain/autonomy.js';
/** Optional SQL capability. Not a memory fallback or an activation grant. */
export interface AutonomyRepository {
 dependencyExists(id:DependencyId):Promise<boolean>;
 getScope(ficha:FichaId):Promise<FormulationScope|null>;
 createFicha(input:Omit<Ficha,'version'>):Promise<Ficha>;
 createScope(input:Omit<FormulationScope,'version'>):Promise<FormulationScope>;
 createAssignment(input:Omit<AccessAssignment,'version'>):Promise<void>;
 findApproval(proposalId:string):Promise<AssignmentApproval|null>;
}
