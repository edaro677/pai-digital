import {FichaAuthorizationService} from './service.js';
import type {AssignmentValidityPolicy,AuthorizationDecision} from './service.js';
import type {PlanningAuthority} from '../ports/formulation.js';
import type {Clock} from '../ports/clock.js';
import type {AuthenticatedIdentity} from '../ports/identity.js';
import type {TransactionContext} from '../ports/unitOfWork.js';
import type {TenantId,FichaId,Capability} from '../../domain/types.js';
/** Prepared additional restriction. Existing ficha assignments remain indispensable; a role cannot create access. */
export class RoleAwareFichaAuthorization extends FichaAuthorizationService {
 constructor(tenant:TenantId,clock:Clock,validity:AssignmentValidityPolicy,private readonly authority:PlanningAuthority){super(tenant,clock,validity);}
 override async decide(context:TransactionContext,identity:AuthenticatedIdentity,ficha:FichaId,capability:Capability):Promise<AuthorizationDecision>{
  const base=await super.decide(context,identity,ficha,capability);if(!base.allowed)return base;
  const actor=await this.authority.resolve(identity,ficha);
  if(!actor||actor.userId!==base.userId||!actor.duties.some(d=>['gestor','planeacion','lider','consulta'].includes(d))||capability==='poc:edit-report'&&!actor.duties.includes('gestor'))return Object.freeze({allowed:false});
  return base;
 }
}
