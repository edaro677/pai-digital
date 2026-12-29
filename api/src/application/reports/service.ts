import type { AuditChange, Report } from '../../domain/entities.js';
import { AccessDeniedError, DuplicateError, IncompatibleStateError, VersionConflictError,InvalidValueError } from '../../domain/errors.js';
import type {
  ActivityId, DecimalText, EntityId, IdempotencyKey, PeriodKey,
  ReportId, Version,
} from '../../domain/types.js';
import type { Clock } from '../ports/clock.js';
import type { AuthenticatedIdentity } from '../ports/identity.js';
import type { TransactionContext, UnitOfWork } from '../ports/unitOfWork.js';
import type { FichaAuthorizationService } from '../authorization/service.js';
import {assertPlannedWrite} from '../planning/service.js';

/** Dependencias técnicas nuevas de aplicación; no modifican puertos ni entidades L2. */
import type {ReportTools} from '../ports/reportTools.js';
import type {ReportWindowPolicy} from '../ports/progress.js';
export type {ReportTools} from '../ports/reportTools.js';
export interface CreateReportCommand {
  readonly difficulties?:string;
  readonly key: IdempotencyKey;
  readonly period: PeriodKey;
  readonly quantity: DecimalText | null;
  readonly narrative: string;
}
export interface UpdateReportCommand {
  readonly difficulties?:string;
  readonly key: IdempotencyKey;
  readonly expectedVersion: Version;
  readonly quantity?: DecimalText | null;
  readonly narrative?: string;
}
export type ReportReceipt = Pick<Report, 'id' | 'activityId' | 'period' | 'version'>;
export type ReportDto = Pick<Report,
  'id' | 'activityId' | 'period' | 'quantity' | 'narrative' | 'state' | 'version' | 'createdAt' | 'updatedAt'>&{readonly difficulties?:string};

function receipt(report: Report): ReportReceipt {
  return { id: report.id, activityId: report.activityId, period: report.period, version: report.version };
}

function sameSnapshot(left: Report, right: Report): boolean {
  const keys: readonly (keyof Report)[] = ['id', 'activityId', 'period', 'quantity', 'narrative', 'state',
    'createdBy', 'createdAt', 'updatedBy', 'updatedAt', 'version'];
  return keys.every(key => left[key] === right[key]);
}

export class ReportService {
  constructor(
    private readonly work: UnitOfWork,
    private readonly authorization: FichaAuthorizationService,
    private readonly clock: Clock,
    private readonly tools: ReportTools,
    private readonly reportWindow?:ReportWindowPolicy,
  ) {}

  private async activity(context: TransactionContext, id: ActivityId) {
    const activity = await context.activities.findById(id);
    if (!activity || activity.id !== id) throw new AccessDeniedError();
    return activity;
  }

  private async report(context: TransactionContext, id: ReportId) {
    const report = await context.reports.findById(id);
    if (!report || report.id !== id) throw new AccessDeniedError();
    return report;
  }

  /** Los comandos son datos ya validados por HTTP/código confiable, nunca cuerpos arbitrarios. */
  async create(identity: AuthenticatedIdentity, activityId: ActivityId, command: CreateReportCommand): Promise<ReportReceipt> {
    this.validateDifficulties(command);
    return this.work.runAtomic(async context => {
      const activity = await this.activity(context, activityId);
      const access = await this.authorization.requireAllowed(context, identity, activity.fichaId, 'poc:edit-report');
      const scope = { actorId: access.userId, operation: 'poc:create-report' as const, key: command.key };
      const fingerprint = this.tools.fingerprint(JSON.stringify([
        'v1', scope.operation, access.userId, identity.clientId, activity.id,
        command.period, command.quantity, command.narrative,...(Object.hasOwn(command,'difficulties')?['report-details-v1',command.difficulties]:[]),
      ]));
      const previous = await context.idempotency.findByScope(scope);
      if (previous) {
        if (previous.requestFingerprint !== fingerprint) throw new DuplicateError();
        if (previous.state !== 'poc:completed') throw new IncompatibleStateError();
        const original = previous.outcome.report;
        if (original.activityId !== activity.id || original.period !== command.period) throw new IncompatibleStateError();
        await this.verifyOutcome(context, previous.outcome.auditEventId, original, access.userId, 'poc:report-created');
        await this.verifyDetail(context,original,command.difficulties);
        return receipt(original);
      }
      if (await context.reports.findByActivityAndPeriod(activity.id, command.period)) throw new DuplicateError();
      const at = this.clock.now();
      await assertPlannedWrite(context,activity.id,command.period,at,undefined,this.reportWindow);
      if(Object.hasOwn(command,'difficulties')&&!context.formulation)throw new IncompatibleStateError();
      const reserved = await context.idempotency.reserve({ id: this.tools.id('idempotency-record'), scope,
        requestFingerprint: fingerprint, createdAt: at });
      const report = await context.reports.create({ id: this.tools.id('report'), activityId: activity.id,
        period: command.period, quantity: command.quantity, narrative: command.narrative, state: 'poc-draft',
        createdBy: access.userId, createdAt: at, updatedBy: access.userId, updatedAt: at });
      const auditEventId = this.tools.id('audit-event');
      if(Object.hasOwn(command,'difficulties'))await this.saveDetail(context,report,command.difficulties!);
      await context.audit.append({ id: auditEventId, actorId: access.userId, occurredAt: at,
        correlationId: this.tools.correlation(), change: { action: 'poc:report-created', before: null, after: report } });
      await context.idempotency.complete(reserved.id, reserved.version, { report, auditEventId }, at);
      return receipt(report);
    });
  }

  async update(identity: AuthenticatedIdentity, reportId: ReportId, command: UpdateReportCommand): Promise<ReportReceipt> {
    this.validateDifficulties(command);
    return this.work.runAtomic(async context => {
      const before = await this.report(context, reportId);
      const activity = await this.activity(context, before.activityId);
      const access = await this.authorization.requireAllowed(context, identity, activity.fichaId, 'poc:edit-report');
      const scope = { actorId: access.userId, operation: 'poc:update-report' as const, key: command.key };
      const hasQuantity = Object.hasOwn(command, 'quantity');
      const hasNarrative = Object.hasOwn(command, 'narrative');
      const fingerprint = this.tools.fingerprint(JSON.stringify([
        'v1', scope.operation, access.userId, identity.clientId, before.id, command.expectedVersion,
        hasQuantity, hasQuantity ? command.quantity : null, hasNarrative, hasNarrative ? command.narrative : null,...(Object.hasOwn(command,'difficulties')?['report-details-v1',command.difficulties]:[]),
      ]));
      const previous = await context.idempotency.findByScope(scope);
      if (previous) {
        if (previous.requestFingerprint !== fingerprint) throw new DuplicateError();
        if (previous.state !== 'poc:completed') throw new IncompatibleStateError();
        const original = previous.outcome.report;
        if (original.id !== before.id || original.activityId !== activity.id || original.period !== before.period) throw new IncompatibleStateError();
        await this.verifyOutcome(context, previous.outcome.auditEventId, original, access.userId, 'poc:report-updated');
        await this.verifyDetail(context,original,command.difficulties);
        return receipt(original);
      }
      if (before.state !== 'poc-draft') throw new IncompatibleStateError();
        await assertPlannedWrite(context,activity.id,before.period,this.clock.now(),before.id,this.reportWindow);
      if (context.progress && await context.progress.findSubmission(before.id)) throw new IncompatibleStateError();
      if (before.version !== command.expectedVersion) throw new VersionConflictError();
      if(Object.hasOwn(command,'difficulties')&&!context.formulation)throw new IncompatibleStateError();
      const at = this.clock.now();
      const reserved = await context.idempotency.reserve({ id: this.tools.id('idempotency-record'), scope,
        requestFingerprint: fingerprint, createdAt: at });
      const report = await context.reports.update(before.id, command.expectedVersion, {
        quantity: hasQuantity ? command.quantity! : before.quantity,
        narrative: hasNarrative ? command.narrative! : before.narrative,
        state: before.state, updatedBy: access.userId, updatedAt: at,
      });
      const auditEventId = this.tools.id('audit-event');
      if(Object.hasOwn(command,'difficulties'))await this.saveDetail(context,report,command.difficulties!);
      await context.audit.append({ id: auditEventId, actorId: access.userId, occurredAt: at,
        correlationId: this.tools.correlation(), change: { action: 'poc:report-updated', before, after: report } });
      await context.idempotency.complete(reserved.id, reserved.version, { report, auditEventId }, at);
      return receipt(report);
    });
  }

  async get(identity: AuthenticatedIdentity, reportId: ReportId): Promise<ReportDto> {
    return this.work.runAtomic(async context => {
      const report = await this.report(context, reportId);
      const activity = await this.activity(context, report.activityId);
      await this.authorization.requireAllowed(context, identity, activity.fichaId, 'poc:read');
      const detail=await context.formulation?.getReportDetail(report.id);
      return { ...receipt(report), quantity: report.quantity, narrative: report.narrative, state: report.state,
        createdAt: report.createdAt, updatedAt: report.updatedAt,...(detail?{difficulties:detail.difficulties}:{}) };
    });
  }

  private validateDifficulties(command:{readonly difficulties?:string}){if(Object.hasOwn(command,'difficulties')&&(typeof command.difficulties!=='string'||command.difficulties.length>4000))throw new InvalidValueError();}
  private async saveDetail(c:TransactionContext,report:Report,difficulties:string){
    if(!c.formulation)throw new IncompatibleStateError();const before=await c.formulation.getReportDetail(report.id);
    await c.formulation.saveReportDetail({reportId:report.id,reportVersion:report.version,difficulties,history:[...(before?.history??[]),{id:this.tools.id('audit-event'),action:'logros-dificultades-registrados',actor:report.updatedBy,duty:'gestor',target:report.id,at:report.updatedAt,note:'Observaciones y dificultades conservadas con la versión del borrador.',difficulties,reportVersion:report.version}]},before?.version??null);
  }
  private async verifyDetail(c:TransactionContext,report:Report,difficulties:string|undefined){if(difficulties===undefined)return;const detail=await c.formulation?.getReportDetail(report.id);if(!detail?.history.some(e=>e.reportVersion===report.version&&e.difficulties===difficulties&&e.actor===report.updatedBy))throw new IncompatibleStateError();}

  private async verifyOutcome(
    context: TransactionContext, eventId: EntityId<'audit-event'>, report: Report,
    actorId: EntityId<'user'>, action: AuditChange['action'],
  ): Promise<void> {
    const event = await context.audit.findById(eventId);
    if (!event || event.id !== eventId || event.actorId !== actorId || event.change.action !== action
        || !('activityId' in event.change.after) || !sameSnapshot(event.change.after, report)
        || report.updatedBy !== actorId) {
      throw new IncompatibleStateError();
    }
  }
}
