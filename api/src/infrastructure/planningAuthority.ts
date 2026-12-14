import type {PlanningAuthority} from '../application/ports/formulation.js';
import type {AuthenticatedIdentity} from '../application/ports/identity.js';
import type {Clock} from '../application/ports/clock.js';
import type {FichaId,UserId,TenantId,DirectoryObjectId,UtcInstant} from '../domain/types.js';
import {entityId,utcInstant} from '../domain/types.js';
import type {PlanningDuty} from '../domain/formulation.js';
import {institutionalRoles,roleCapabilities} from '../domain/capabilities.js';
import type {InstitutionalRole} from '../domain/capabilities.js';
export interface ApprovedRoleBinding {
  readonly tenantId:TenantId;readonly objectId:DirectoryObjectId;readonly userId:UserId;readonly role:InstitutionalRole;
  readonly fichaIds:readonly FichaId[];readonly enabled:boolean;readonly validFrom:UtcInstant;readonly validUntil:UtcInstant;
}
/** Externally approved private mapping, supplied by trusted composition; no defaults, HTTP, groups guessed from JWT, or env activation. */
export interface ApprovedRoleDirectory {find(identity:Readonly<Pick<AuthenticatedIdentity,'tenantId'|'objectId'>>):Promise<readonly ApprovedRoleBinding[]>}
export class ScopedPlanningAuthority implements PlanningAuthority {
  constructor(private readonly tenant:TenantId,private readonly directory:ApprovedRoleDirectory,private readonly clock:Clock){entityId('tenant',tenant);}
  async resolve(identity:AuthenticatedIdentity,ficha?:FichaId){
    if(!ficha||identity.tenantId!==this.tenant)return null;
    utcInstant(identity.expiresAt);if(Date.parse(identity.expiresAt)<=Date.parse(this.clock.now()))return null;
    entityId('ficha',ficha);const at=this.clock.now(),bindings=await this.directory.find({tenantId:identity.tenantId,objectId:identity.objectId});
    const applicable:ApprovedRoleBinding[]=[];
    for(const b of bindings){
      // Invalid/misdirected directory entries invalidate the mapping, rather than widening it.
      if(!b||entityId('tenant',b.tenantId)!==identity.tenantId||entityId('directory-object',b.objectId)!==identity.objectId||!institutionalRoles.includes(b.role)||!Array.isArray(b.fichaIds)||b.fichaIds.some(id=>!id||id==='*')||new Set(b.fichaIds).size!==b.fichaIds.length)return null;
      entityId('user',b.userId);b.fichaIds.forEach(id=>entityId('ficha',id));utcInstant(b.validFrom);utcInstant(b.validUntil);
      if(b.validFrom>=b.validUntil)return null;
      if(b.enabled===true&&b.validFrom<=at&&at<b.validUntil&&b.fichaIds.includes(ficha))applicable.push(b);
    }
    const users=new Set(applicable.map(b=>b.userId));if(users.size!==1)return null;
    const duties=new Set<PlanningDuty>();
    for(const b of applicable){if(!roleCapabilities(b.role).includes('consultar'))continue;
      duties.add(b.role==='planeacion'?'planeacion':b.role==='gestor'?'gestor':b.role==='lider-linea'?'lider':'consulta');}
    return duties.size?Object.freeze({userId:applicable[0].userId,duties:Object.freeze([...duties])}):null;
  }
}
