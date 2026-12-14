import {PlanningService} from '../application/planning/service.js';
import {createPlanningHandler} from '../http/planning.js';
import type {PlanningAuthority} from '../application/ports/formulation.js';
import type {IdentityValidator} from '../application/ports/identity.js';
import type {UnitOfWork} from '../application/ports/unitOfWork.js';
import type {FichaAuthorizationService} from '../application/authorization/service.js';
import type {Clock} from '../application/ports/clock.js';
import type {ReportTools} from '../application/ports/reportTools.js';
/** Prepared read-only entry. No environment activation and no synthetic role/default policy. */
export function createPlanningReads(identity:IdentityValidator,work:UnitOfWork,access:FichaAuthorizationService,authority:PlanningAuthority,clock:Clock,tools:ReportTools){
  return createPlanningHandler(identity,new PlanningService(work,access,authority,clock,tools));
}
