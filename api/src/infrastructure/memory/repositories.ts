import type { TransactionContext } from '../../application/ports/unitOfWork.js';
import type { ActivityRepository, AssignmentRepository, AuditRepository, FichaRepository, IdempotencyRepository, ReportRepository, UserRepository } from '../../application/ports/repositories.js';
import type { CompletedIdempotency, Report, ReservedIdempotency } from '../../domain/entities.js';
import { DuplicateError, IncompatibleStateError } from '../../domain/errors.js';
import { copy, requireRow, tuple, validateAudit, validateReport, validateSubmission } from './state.js';
import { validateDeclaredEvidence } from '../../domain/evidence.js';
import type { ProgressRepository } from '../../application/ports/progress.js';
import { entityId, idempotencyKey, requestFingerprint, utcInstant, version } from '../../domain/types.js';
import type { MemorySession } from './session.js';
import type {FormulationRepository} from '../../application/ports/formulation.js';
import {validateReview} from '../../domain/formulation.js';
import {preserveQuarterHistory} from '../../domain/quarterHistory.js';
import {validatePortfolio,validateDetail} from '../../domain/portfolio.js';

export function createTransactionContext(session: MemorySession): TransactionContext {
  const state = session.state;
  const preserveHistory=(before:readonly unknown[],after:readonly unknown[])=>{if(after.length<before.length||JSON.stringify(after.slice(0,before.length))!==JSON.stringify(before))throw new IncompatibleStateError();};
  const formulation:FormulationRepository={
    getPortfolio:year=>session.invoke(()=>copy(state.portfolios.get(year)??null)),
    savePortfolio:(value,expected)=>session.invoke(()=>{const {history,...input}=value;validatePortfolio(input);const before=state.portfolios.get(value.year);if(before){session.checkVersion(before.version,expected!);preserveHistory(before.history,history);}else if(expected!==null)throw new IncompatibleStateError();const row={...copy(value),version:session.nextVersion()};state.portfolios.set(value.year,row);return copy(row);}),
    getReportDetail:id=>session.invoke(()=>copy(state.reportDetails.get(id)??null)),
    saveReportDetail:(value,expected)=>session.invoke(()=>{validateDetail(value);const report=requireRow(state.reports,value.reportId);session.checkVersion(report.version,value.reportVersion);const before=state.reportDetails.get(value.reportId);if(before){session.checkVersion(before.version,expected!);preserveHistory(before.history,value.history);}else if(expected!==null)throw new IncompatibleStateError();const row={...copy(value),version:session.nextVersion()};state.reportDetails.set(value.reportId,row);return copy(row);}),
    getCatalog:(id,year)=>session.invoke(()=>copy(state.formulations.get(tuple(id,String(year)))??null)),
    forActivity:(id,period)=>session.invoke(()=>{const rows=[...state.formulations.values()].filter(p=>period.startsWith(String(p.year)+'-Q')&&p.activities.some(a=>a.activityId===id));if(rows.length>1)throw new IncompatibleStateError();return copy(rows[0]??null);}),
    saveCatalog:(value,expected)=>session.invoke(()=>{const key=tuple(value.fichaId,String(value.year)),before=state.formulations.get(key);if(before){session.checkVersion(before.version,expected!);preserveHistory(before.history,value.history);}else if(expected!==null)throw new IncompatibleStateError();const result={...copy(value),version:session.nextVersion()};state.formulations.set(key,result);const links=[...state.formulations.values()].flatMap(p=>p.activities.map(a=>({activityId:a.activityId,goalId:entityId('goal',a.goalId)})));const keys=new Set<string>();state.activityGoals=[...state.activityGoals.filter(link=>!links.some(a=>a.activityId===link.activityId)),...links].filter(link=>{const k=tuple(link.activityId,link.goalId);if(keys.has(k))return false;keys.add(k);return true;});return copy(result);}),
    getReview:id=>session.invoke(()=>copy(state.reviews.get(id)??null)),
    saveReview:(value,expected)=>session.invoke(()=>{validateReview(value);const before=state.reviews.get(value.reportId);preserveQuarterHistory(before?.quarterHistory,value.quarterHistory);if(before){session.checkVersion(before.version,expected!);preserveHistory(before.history,value.history);}else if(expected!==null)throw new IncompatibleStateError();const result={...copy(value),version:session.nextVersion()};state.reviews.set(value.reportId,result);return copy(result);}),
    findCommand:scope=>session.invoke(()=>copy(state.planningCommands.get(scope)??null)),
    listAssignmentProposals:ficha=>session.invoke(()=>copy([...state.planningCommands.values()].flatMap(c=>c.result.assignmentProposal?.fichaId===ficha?[c.result.assignmentProposal]:[]))),
    completeCommand:(scope,fingerprint,result)=>session.invoke(()=>{if(state.planningCommands.has(scope))throw new DuplicateError();state.planningCommands.set(scope,copy({fingerprint,result}));}),
  };
  const users: UserRepository = {
    findById: (id) => session.invoke(() => copy(state.users.get(id) ?? null)),
    findByIdentity: (tenantId, objectId) => session.invoke(() => copy(
      [...state.users.values()].find((user) => user.tenantId === tenantId && user.directoryObjectId === objectId) ?? null,
    )),
    setEnabled: (id, expected, enabled) => session.invoke(() => {
      entityId('user', id);
      const current = requireRow(state.users, id);
      session.checkVersion(current.version, expected);
      const result = { ...current, enabled, version: session.nextVersion() };
      state.users.set(id, result);
      return copy(result);
    }),
  };
  const assignments: AssignmentRepository = {
    listByUser: userId => session.invoke(() => copy(
      [...state.assignments.values()].filter(row => row.userId === userId),
    )),
    findById: (id) => session.invoke(() => copy(state.assignments.get(id) ?? null)),
    listByUserAndFicha: (userId, fichaId) => session.invoke(() => copy(
      [...state.assignments.values()].filter((row) => row.userId === userId && row.fichaId === fichaId),
    )),
    setEnabled: (id, expected, enabled) => session.invoke(() => {
      entityId('assignment', id);
      const current = requireRow(state.assignments, id);
      session.checkVersion(current.version, expected);
      const result = { ...current, enabled, version: session.nextVersion() };
      state.assignments.set(id, result);
      return copy(result);
    }),
  };
  const fichas: FichaRepository = {
    findById: (id) => session.invoke(() => copy(state.fichas.get(id) ?? null)),
    findByIds: (ids) => session.invoke(() => copy(
      [...new Set(ids)].flatMap((id) => { const row = state.fichas.get(id); return row ? [row] : []; }),
    )),
  };
  const activities: ActivityRepository = {
    create:input=>session.invoke(()=>{entityId('activity',input.id);requireRow(state.fichas,input.fichaId);if(state.activities.has(input.id))throw new DuplicateError();const row={...copy(input),version:session.nextVersion()};state.activities.set(row.id,row);return copy(row);}),
    update:(id,expected,description)=>session.invoke(()=>{const before=requireRow(state.activities,id);session.checkVersion(before.version,expected);const row={...before,description,version:session.nextVersion()};state.activities.set(id,row);return copy(row);}),
    findById: (id) => session.invoke(() => copy(state.activities.get(id) ?? null)),
    listByFicha: (fichaId) => session.invoke(() => copy([...state.activities.values()].filter((row) => row.fichaId === fichaId))),
  };
  const reports: ReportRepository = {
    findById: (id) => session.invoke(() => copy(state.reports.get(id) ?? null)),
    findByActivityAndPeriod: (activityId, period) => session.invoke(() => copy(
      [...state.reports.values()].find((row) => row.activityId === activityId && row.period === period) ?? null,
    )),
    create: (input) => session.invoke(() => {
      validateReport(input);
      if (state.reports.has(input.id) || [...state.reports.values()].some(
        (row) => row.activityId === input.activityId && row.period === input.period,
      )) throw new DuplicateError();
      requireRow(state.activities, input.activityId);
      requireRow(state.users, input.createdBy);
      requireRow(state.users, input.updatedBy);
      const result: Report = {
        id: input.id, activityId: input.activityId, period: input.period,
        quantity: input.quantity, narrative: input.narrative, state: input.state,
        createdBy: input.createdBy, createdAt: input.createdAt,
        updatedBy: input.updatedBy, updatedAt: input.updatedAt, version: session.nextVersion(),
      };
      state.reports.set(result.id, result);
      return copy(result);
    }),
    update: (id, expected, changes) => session.invoke(() => {
      entityId('report', id);
      const current = requireRow(state.reports, id);
      session.checkVersion(current.version, expected);
      requireRow(state.users, changes.updatedBy);
      const result: Report = {
        ...current, quantity: changes.quantity, narrative: changes.narrative, state: changes.state,
        updatedBy: changes.updatedBy, updatedAt: changes.updatedAt, version: session.nextVersion(),
      };
      validateReport(result);
      state.reports.set(id, result);
      return copy(result);
    }),
  };
  const audit: AuditRepository = {
    listByReport: id => session.invoke(() => copy([...state.audit.values()].filter(event =>
      'activityId' in event.change.after && event.change.after.id === id)
      .sort((a,b)=>a.occurredAt.localeCompare(b.occurredAt)||a.id.localeCompare(b.id)))),
    append: (event) => session.invoke(() => {
      validateAudit(event);
      if (state.audit.has(event.id)) throw new DuplicateError();
      requireRow(state.users, event.actorId);
      state.audit.set(event.id, copy(event));
    }),
    findById: (id) => session.invoke(() => copy(state.audit.get(id) ?? null)),
  };
  const idempotency: IdempotencyRepository = {
    findByScope: (scope) => session.invoke(() => copy([...state.idempotency.values()].find(
      (row) => tuple(row.scope.actorId, row.scope.operation, row.scope.key) === tuple(scope.actorId, scope.operation, scope.key),
    ) ?? null)),
    reserve: (input) => session.invoke(() => {
      entityId('idempotency-record', input.id); entityId('user', input.scope.actorId);
      idempotencyKey(input.scope.key); requestFingerprint(input.requestFingerprint); utcInstant(input.createdAt);
      const key = tuple(input.scope.actorId, input.scope.operation, input.scope.key);
      if (state.idempotency.has(input.id) || [...state.idempotency.values()].some(
        (row) => tuple(row.scope.actorId, row.scope.operation, row.scope.key) === key,
      )) throw new DuplicateError();
      requireRow(state.users, input.scope.actorId);
      const result: ReservedIdempotency = {
        id: input.id, scope: copy(input.scope), requestFingerprint: input.requestFingerprint,
        createdAt: input.createdAt, version: session.nextVersion(),
        state: 'poc:reserved', outcome: null, completedAt: null,
      };
      state.idempotency.set(result.id, result);
      return copy(result);
    }),
    complete: (id, expected, outcome, completedAt) => session.invoke(() => {
      entityId('idempotency-record', id); entityId('audit-event', outcome.auditEventId);
      validateReport(outcome.report); version(outcome.report.version); utcInstant(completedAt);
      const current = requireRow(state.idempotency, id);
      session.checkVersion(current.version, expected);
      if (current.state !== 'poc:reserved') throw new IncompatibleStateError();
      requireRow(state.reports, outcome.report.id);
      const event=requireRow(state.audit, outcome.auditEventId);
      if(outcome.progress && (event.actorId!==current.scope.actorId || !('progress' in event.change)
        || JSON.stringify(event.change.progress)!==JSON.stringify(outcome.progress)
        || JSON.stringify(event.change.after)!==JSON.stringify(outcome.report)))throw new IncompatibleStateError();
      const result: CompletedIdempotency = {
        ...current, state: 'poc:completed', outcome: copy(outcome), completedAt, version: session.nextVersion(),
      };
      state.idempotency.set(id, result);
      return copy(result);
    }),
  };
  const progress: ProgressRepository = {
    listGoals: activityId => session.invoke(() => copy(state.activityGoals.filter(link=>link.activityId===activityId))),
    listEvidence: reportId => session.invoke(() => copy([...state.evidence.values()].filter(row => row.reportId === reportId))),
    findSubmission: reportId => session.invoke(() => copy(state.submissions.get(reportId) ?? null)),
    addEvidence: (report, evidence) => session.invoke(() => {
      validateDeclaredEvidence(evidence);
      const current = requireRow(state.reports, report.id); session.checkVersion(current.version,report.version);
      if(state.submissions.has(report.id)) throw new IncompatibleStateError();
      if(evidence.reportId !== report.id || evidence.target.activityId !== report.activityId) throw new IncompatibleStateError();
      if(state.evidence.has(evidence.id)) throw new DuplicateError();
      state.evidence.set(evidence.id,copy(evidence));
    }),
    submit: submission => session.invoke(() => {
      validateSubmission(submission);
      const current=requireRow(state.reports,submission.report.id);session.checkVersion(current.version,submission.report.version);
      if(state.submissions.has(current.id)) throw new IncompatibleStateError();
      const declared=[...state.evidence.values()].filter(row=>row.reportId===current.id);
      if(declared.length!==submission.evidence.length || new Set(submission.evidence.map(row=>row.declaration.id)).size!==declared.length
        || submission.evidence.some(item=>JSON.stringify(state.evidence.get(item.declaration.id))!==JSON.stringify(item.declaration)))throw new IncompatibleStateError();
      for(const field of ['id','activityId','period','quantity','narrative','state','createdBy','createdAt','updatedBy','updatedAt','version'] as const){
        if(current[field]!==submission.report[field])throw new IncompatibleStateError();
      }
      state.submissions.set(current.id,copy(submission));
    }),
  };
  return Object.freeze({
      formulation:Object.freeze(formulation),
    users: Object.freeze(users), assignments: Object.freeze(assignments), fichas: Object.freeze(fichas),
    activities: Object.freeze(activities), reports: Object.freeze(reports),
    audit: Object.freeze(audit), idempotency: Object.freeze(idempotency), progress: Object.freeze(progress),
  });
}
