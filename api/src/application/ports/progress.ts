import type { Report } from '../../domain/entities.js';
import type { DeclaredEvidence, EvidenceInput, FileVerification, SubmissionPlan, SubmittedReport } from '../../domain/evidence.js';
import type { ActivityId, EntityId, ReportId, UtcInstant, UserId } from '../../domain/types.js';
import type {Formulation} from '../../domain/formulation.js';
/** Optional explicitly approved synthetic pilot reporting window. No user/SQL grants. */
export interface ReportWindowPolicy {permits(plan:Formulation,activityId:ActivityId,period:string,at:UtcInstant):boolean}

export interface ActivityGoalLink {readonly activityId: ActivityId; readonly goalId: EntityId<'goal'>}

/** Optional transactional capability. Missing in SQL until a reviewed schema exists. */
export interface ProgressRepository {
  listGoals(activityId: ActivityId): Promise<readonly ActivityGoalLink[]>;
  listEvidence(reportId: ReportId): Promise<readonly DeclaredEvidence[]>;
  findSubmission(reportId: ReportId): Promise<SubmittedReport | null>;
  addEvidence(report: Report, evidence: DeclaredEvidence): Promise<void>;
  submit(submission: SubmittedReport): Promise<void>;
}
export interface SubmissionPolicy {
  /** Must describe the complete activity/goal scope, approved period and actor permission.
   * null means missing institutional rules. No default draft->Abierto mapping. */
  describe(report: Readonly<Report>, actorId: UserId, at: UtcInstant): Promise<SubmissionPlan | null>;
}
export interface EvidenceVerifier {
  /** Read-only trusted adapter; must bind an immutable storage version and digest.
   * Must attest the actor's right to use this immutable object for this report.
   * HTTP input is never accepted as a verification result. */
  verify(evidence: Readonly<EvidenceInput>, context: Readonly<{report: Readonly<Report>;actorId: UserId}>): Promise<FileVerification>;
}
export interface ProgressDependencies {
  readonly reportWindow?:ReportWindowPolicy;
  readonly policy?: SubmissionPolicy;
  readonly verifier?: EvidenceVerifier;
}
