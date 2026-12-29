import type {Formulation,ReviewCase,PlanningResult,PlanningActor} from '../../domain/formulation.js';
import type {FichaId,ActivityId,ReportId,Version} from '../../domain/types.js';
import type {AuthenticatedIdentity} from './identity.js';
import type {AssignmentProposal} from '../../domain/capabilities.js';
import type {Portfolio,ReportDetail} from '../../domain/portfolio.js';
export interface FormulationRepository {
  getPortfolio(year:number,fichaId?:FichaId):Promise<Portfolio|null>;
  savePortfolio(input:Omit<Portfolio,'version'>,expected:Version|null,fichaId?:FichaId):Promise<Portfolio>;
  getReportDetail(id:ReportId):Promise<ReportDetail|null>;
  saveReportDetail(input:Omit<ReportDetail,'version'>,expected:Version|null):Promise<ReportDetail>;
  getCatalog(fichaId:FichaId,year:number):Promise<Formulation|null>;
  forActivity(activityId:ActivityId,period:string):Promise<Formulation|null>;
  saveCatalog(value:Omit<Formulation,'version'>,expected:Version|null):Promise<Formulation>;
  getReview(reportId:ReportId):Promise<ReviewCase|null>;
  saveReview(value:Omit<ReviewCase,'version'>,expected:Version|null):Promise<ReviewCase>;
  findCommand(scope:string):Promise<{fingerprint:string;result:PlanningResult}|null>;
  completeCommand(scope:string,fingerprint:string,result:PlanningResult):Promise<void>;
  listAssignmentProposals(fichaId:FichaId):Promise<readonly AssignmentProposal[]>;
}
/** Trusted institutional mapping required. A role from a request body is never used. */
export interface PlanningAuthority {resolve(identity:AuthenticatedIdentity,fichaId?:FichaId):Promise<PlanningActor|null>}
