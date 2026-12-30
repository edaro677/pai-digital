import {SqlCircuitLegacyGuard} from '../circuit/legacyGuard.js';
import type { TransactionContext, UnitOfWork } from '../../application/ports/unitOfWork.js';
import { IncompatibleStateError } from '../../domain/errors.js';
import { SqlInfrastructureError, sanitizeWorkError } from './errors.js';
import type { SqlSessionFailure } from './errors.js';
import { SqlSessionRunner } from './session.js';
import type { SqlSession } from './session.js';
import { SqlUserRepository } from './repositories/user.js';
import { SqlAssignmentRepository } from './repositories/assignment.js';
import { SqlFichaRepository } from './repositories/ficha.js';
import { SqlActivityRepository } from './repositories/activity.js';
import { SqlReportRepository } from './repositories/report.js';
import { SqlAuditRepository } from './repositories/audit.js';
import { SqlProgressRepository, requireProgressSchema, requireProgressPermissions } from './repositories/progress.js';
import { SqlIdempotencyRepository } from './repositories/idempotency.js';
import {SqlAutonomyRepository,requireAutonomyCompatibility} from './repositories/autonomy.js';
import {SqlFormulationRepository,requireFormulationSchema,requireFormulationPermissions} from './repositories/formulation.js';

/** Tracks WHOLE repository calls, including validation/mapping outside execute(). */
class RepositoryScope {
  #active = true;
  #busy = false;
  #failure?: SqlSessionFailure;
  #pending = new Set<Promise<unknown>>();

  invoke<Value>(work: () => Promise<Value>): Promise<Value> {
    let promise: Promise<Value>;
    if (!this.#active || this.#failure || this.#busy) {
      const error = !this.#active ? sanitizeWorkError(new IncompatibleStateError())
        : this.#failure ? sanitizeWorkError(this.#failure) : new SqlInfrastructureError('SQL_SESSION_BUSY');
      if (this.#active) this.#failure ??= sanitizeWorkError(error);
      promise = Promise.reject(error);
    } else {
      this.#busy = true;
      promise = (async () => {
        try { return await work(); }
        catch (error) {
          const safe = sanitizeWorkError(error);
          // Store a separate sanitized instance: callers cannot mutate the latch.
          this.#failure ??= sanitizeWorkError(safe);
          throw safe;
        } finally { this.#busy = false; }
      })();
    }
    if (this.#active) {
      this.#pending.add(promise);
      void promise.finally(() => this.#pending.delete(promise)).catch(() => undefined);
    }
    void promise.catch(() => undefined);
    return promise;
  }

  async finish(): Promise<SqlSessionFailure | undefined> {
    this.#active = false;
    const hadPending = this.#pending.size > 0;
    // Started multi-query repository calls finish before runner rollback/close.
    await Promise.allSettled([...this.#pending]);
    return this.#failure ?? (hadPending ? new SqlInfrastructureError('SQL_SESSION_PENDING') : undefined);
  }
}

function context(session: SqlSession, scope: RepositoryScope, enableProgress: boolean, writesAllowed=true, enableFormulation=false,enableAutonomy=false,circuitProtected=false): TransactionContext {
  const write=<T>(operation:()=>Promise<T>)=>scope.invoke(async()=>{
    if(!writesAllowed)throw new SqlInfrastructureError('SQL_PROGRESS_ACCESS_DENIED');
    return operation();
  });
  const users = new SqlUserRepository(session), assignments = new SqlAssignmentRepository(session);
  const fichas = new SqlFichaRepository(session), activities = new SqlActivityRepository(session);
  const reports = new SqlReportRepository(session), audit = new SqlAuditRepository(session, enableProgress);
  const idempotency = new SqlIdempotencyRepository(session, enableProgress);
  const progress = new SqlProgressRepository(session);
  const formulation=new SqlFormulationRepository(session);
  const guard=circuitProtected?new SqlCircuitLegacyGuard(session):undefined;
  const guardReport=async(id:Parameters<typeof reports.findById>[0])=>{if(!guard)return;const r=await reports.findById(id);if(!r)throw new IncompatibleStateError();await guard.assertActivity(r.activityId,r.period);};
  // Only the port methods escape. No session, raw repository or lifecycle controls.
  return Object.freeze({
    ...(enableAutonomy?{autonomy:(()=>{const repo=new SqlAutonomyRepository(session);return Object.freeze({
      dependencyExists:(id)=>scope.invoke(()=>repo.dependencyExists(id)),getScope:(id)=>scope.invoke(()=>repo.getScope(id)),
      createFicha:(input)=>write(()=>repo.createFicha(input)),createScope:(input)=>write(()=>repo.createScope(input)),
      createAssignment:(input)=>write(()=>repo.createAssignment(input)),findApproval:(id)=>scope.invoke(()=>repo.findApproval(id)),
    } satisfies NonNullable<TransactionContext['autonomy']>);})()}:{}),
    ...(enableFormulation?{formulation:Object.freeze({
      getPortfolio:(year,id)=>scope.invoke(()=>{if(id&&!enableAutonomy)throw new SqlInfrastructureError('SQL_PROGRESS_ACCESS_DENIED');return formulation.getPortfolio(year,id);}),
      savePortfolio:(value,expected,id)=>write(async()=>{if(guard){if(!id)throw new IncompatibleStateError();await guard.assertFicha(id,value.year);}if(id&&!enableAutonomy)throw new SqlInfrastructureError('SQL_PROGRESS_ACCESS_DENIED');return formulation.savePortfolio(value,expected,id);}),
      getReportDetail:id=>scope.invoke(()=>formulation.getReportDetail(id)),
      saveReportDetail:(value,expected)=>write(async()=>{await guardReport(value.reportId);return formulation.saveReportDetail(value,expected);}),
      getCatalog:(id,year)=>scope.invoke(()=>formulation.getCatalog(id,year)),
      forActivity:(id,period)=>scope.invoke(()=>formulation.forActivity(id,period)),
      saveCatalog:(value,expected)=>write(async()=>{await guard?.assertFicha(value.fichaId,value.year);return formulation.saveCatalog(value,expected);}),
      getReview:id=>scope.invoke(()=>formulation.getReview(id)),
      saveReview:(value,expected)=>write(async()=>{await guardReport(value.reportId);return formulation.saveReview(value,expected);}),
      findCommand:scopeKey=>scope.invoke(()=>formulation.findCommand(scopeKey)),
      listAssignmentProposals:id=>scope.invoke(()=>formulation.listAssignmentProposals(id)),
      completeCommand:(scopeKey,fingerprint,result)=>write(()=>formulation.completeCommand(scopeKey,fingerprint,result)),
    } satisfies NonNullable<TransactionContext['formulation']>)}:{}),
    ...(enableProgress ? { progress: Object.freeze({
      listGoals: (id) => scope.invoke(() => progress.listGoals(id)),
      listEvidence: (id) => scope.invoke(() => progress.listEvidence(id)),
      findSubmission: (id) => scope.invoke(() => progress.findSubmission(id)),
      addEvidence: (report, evidence) => write(async() => {await guardReport(report.id);return progress.addEvidence(report, evidence);}),
      submit: (submission) => write(async() => {await guardReport(submission.report.id);return progress.submit(submission);}),
    } satisfies NonNullable<TransactionContext['progress']>) } : {}),
    users: Object.freeze({
      findById: (id) => scope.invoke(() => users.findById(id)),
      findByIdentity: (tenant, object) => scope.invoke(() => users.findByIdentity(tenant, object)),
      setEnabled: (id, expected, enabled) => write(() => users.setEnabled(id, expected, enabled)),
    } satisfies TransactionContext['users']),
    assignments: Object.freeze({
      findById: (id) => scope.invoke(() => assignments.findById(id)),
      listByUser: (user) => scope.invoke(() => assignments.listByUser(user)),
      listByUserAndFicha: (user, ficha) => scope.invoke(() => assignments.listByUserAndFicha(user, ficha)),
      setEnabled: (id, expected, enabled) => write(() => assignments.setEnabled(id, expected, enabled)),
    } satisfies TransactionContext['assignments']),
    fichas: Object.freeze({
      findById: (id) => scope.invoke(() => fichas.findById(id)),
      findByIds: (ids) => scope.invoke(() => fichas.findByIds(ids)),
    } satisfies TransactionContext['fichas']),
    activities: Object.freeze({
      create:(input)=>write(async()=>{await guard?.assertFicha(input.fichaId);return activities.create(input);}),
      update:(id,expected,description)=>write(async()=>{await guard?.assertActivity(id);return activities.update(id,expected,description);}),
      findById: (id) => scope.invoke(() => activities.findById(id)),
      listByFicha: (id) => scope.invoke(() => activities.listByFicha(id)),
    } satisfies TransactionContext['activities']),
    reports: Object.freeze({
      findById: (id) => scope.invoke(() => reports.findById(id)),
      findByActivityAndPeriod: (id, period) => scope.invoke(() => reports.findByActivityAndPeriod(id, period)),
      create: (input) => write(async() => {await guard?.assertActivity(input.activityId,input.period);return reports.create(input);}),
      update: (id, expected, changes) => write(async() => {await guardReport(id);return reports.update(id, expected, changes);}),
    } satisfies TransactionContext['reports']),
    audit: Object.freeze({
      listByReport: (id) => scope.invoke(() => audit.listByReport(id)),
      findById: (id) => scope.invoke(() => audit.findById(id)),
      append: (event) => write(() => audit.append(event)),
    } satisfies TransactionContext['audit']),
    idempotency: Object.freeze({
      findByScope: (input) => scope.invoke(() => idempotency.findByScope(input)),
      reserve: (input) => write(() => idempotency.reserve(input)),
      complete: (id, expected, outcome, at) => write(() => idempotency.complete(id, expected, outcome, at)),
    } satisfies TransactionContext['idempotency']),
  });
}

/** Implements the existing port; connection/transaction ownership stays in runner. */
export class SqlUnitOfWork implements UnitOfWork {
  private readonly enableProgress: boolean;
  private readonly conditionalProgress: boolean;
  private readonly verifyProgressPermissions: boolean;
  private readonly enableFormulation:boolean;
  private readonly enableAutonomy:boolean;
  private readonly circuitProtected:boolean;
  constructor(private readonly runner: SqlSessionRunner, options: Readonly<{ progress?: boolean|'when-compatible'; verifyProgressPermissions?: boolean; formulation?:boolean; autonomy?:boolean; circuitProtected?:boolean }> = {}) {
    // Trusted composition only; compatibility is evaluated afresh in every transaction.
    this.enableProgress = options.progress === true;
    this.conditionalProgress = options.progress === 'when-compatible';
    this.verifyProgressPermissions = options.verifyProgressPermissions === true;
    this.circuitProtected=options.circuitProtected===true;this.enableFormulation=options.formulation===true;this.enableAutonomy=options.autonomy===true;
  }

  runAtomic<Result>(work: (context: TransactionContext) => Promise<Result>): Promise<Result> {
    return this.runner.run('commit', async session => {
      const scope = new RepositoryScope();
      let result!: Result, primary: SqlSessionFailure | undefined;
      try {
        let progressEnabled=this.enableProgress;
        if(this.conditionalProgress){
          try{await requireProgressSchema(session);await requireProgressPermissions(session);progressEnabled=true;}
          catch(error){
            if(!(error instanceof SqlInfrastructureError)||!['SQL_SCHEMA_INCOMPATIBLE','SQL_PROGRESS_ACCESS_DENIED'].includes(error.code))throw error;
            // Base SQL capabilities remain SQL. No progress facade or memory substitute.
            progressEnabled=false;
          }
        }
        if (this.enableProgress) await requireProgressSchema(session);
        if (this.enableProgress && this.verifyProgressPermissions) await requireProgressPermissions(session);
        if(this.enableFormulation){
          if(!progressEnabled)throw new SqlInfrastructureError('SQL_SCHEMA_INCOMPATIBLE');
          await requireFormulationPermissions(session);await requireFormulationSchema(session);
        }
        if(this.enableAutonomy){if(!this.enableFormulation)throw new SqlInfrastructureError('SQL_SCHEMA_INCOMPATIBLE');await requireAutonomyCompatibility(session);}
        result = await work(context(session, scope, progressEnabled,!this.conditionalProgress||progressEnabled,this.enableFormulation,this.enableAutonomy,this.circuitProtected));
      }
      catch (error) { primary = sanitizeWorkError(error); }
      finally {
        const repositoryFailure = await scope.finish();
        primary ??= repositoryFailure;
      }
      if (primary) throw primary;
      return result;
    });
  }
}

/** Reuses the exact legacy repositories in an existing circuit transaction. Lifecycle remains with the caller. */
export function createCircuitSqlContext(session:SqlSession,protectLegacy=false){const scope=new RepositoryScope();return{context:context(session,scope,true,true,true,true,protectLegacy),finish:()=>scope.finish()};}
