import type { HttpRequest, HttpResponseInit } from '@azure/functions';
import type { AssignmentValidityPolicy } from '../application/authorization/service.js';
import type { Clock } from '../application/ports/clock.js';
import type { IdentityValidator } from '../application/ports/identity.js';
import type { UnitOfWork, TransactionContext } from '../application/ports/unitOfWork.js';
import { AccessDeniedError } from '../domain/errors.js';
import { AuthenticationError } from '../infrastructure/identity/errors.js';
import { assertLocalTrialHost, assertLocalTrialHostAsync, assertTrialEnvironment } from './localDurableTrial.js';

export const readScope = Object.freeze({
  enabled: 'B6_READ_R01', tenantId: '9c6cb0e9-1c0e-4137-ac54-6ba138984ef2',
  audience: 'aca30f77-872a-4cc5-a540-0a7547d95f53',
  userId: 'b6-20261027-r01-user', fichaId: 'b6-20261027-r01-ficha',
  deniedFichaId: 'b6-20261027-r01-denied', assignmentId: 'b6-20261027-r01-read',
  activityId: 'b6-20261027-r01-activity', period: 'b6-periodo-sintetico',
});
export interface ReadTrialConfiguration {
  readonly enabled: 'B6_READ_R01'; readonly tenantId: string; readonly objectId: string;
  readonly validFrom: string; readonly validUntil: string;
}
const instant = (v: unknown): v is string => typeof v === 'string'
  && /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/.test(v)
  && Number.isFinite(Date.parse(v)) && new Date(v).toISOString() === v;
function invalid(): never { throw new AccessDeniedError(); }
export function validateReadTrial(value: unknown, clock: Clock): Readonly<ReadTrialConfiguration> {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return invalid();
  const v = value as Record<string, unknown>;
  if (Object.keys(v).length !== 5 || Object.keys(v).some(k => !['enabled','tenantId','objectId','validFrom','validUntil'].includes(k))
    || v.enabled !== readScope.enabled || v.tenantId !== readScope.tenantId
    || typeof v.objectId !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(v.objectId)
    || v.objectId === '00000000-0000-0000-0000-000000000000'
    || !instant(v.validFrom) || !instant(v.validUntil)
    || !(v.validFrom < clock.now() && clock.now() < v.validUntil)
    || Date.parse(v.validUntil) - Date.parse(v.validFrom) > 3600000) return invalid();
  return Object.freeze({ ...v }) as unknown as ReadTrialConfiguration;
}
export function assertReadTrialHost(): void {
  if (process.env.PAI_L8E4_TRIAL) return invalid();
  assertTrialEnvironment();
  assertLocalTrialHost(); // Real account, tool hashes, ancestry, owner and sole loopback listener.
}
export async function assertReadTrialHostAsync():Promise<void> {
  if(process.env.PAI_L8E4_TRIAL)return invalid();
  assertTrialEnvironment();
  await assertLocalTrialHostAsync();
}
type Handler = (request: HttpRequest) => Promise<HttpResponseInit> | HttpResponseInit;
const failure = (status: number): HttpResponseInit => ({ status, headers: {
  'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff', ...(status === 401 ? { 'WWW-Authenticate': 'Bearer' } : {}),
}, jsonBody: { error: { code: status === 401 ? 'UNAUTHENTICATED' : status === 404 ? 'NOT_FOUND' : 'INTERNAL_ERROR',
  message: status === 401 ? 'Autenticación requerida.' : 'Recurso no disponible.' } } });

/** Only trusted composition can supply test doubles. No endpoint accepts configuration. */
export function createReadTrial(raw: string, clock: Clock, checkHost: () => void = assertReadTrialHost) {
  if (raw.length > 2048) return invalid();
  let value: unknown; try { value = JSON.parse(raw); } catch { return invalid(); }
  const config = validateReadTrial(value, clock);
  const live = () => { if (!(config.validFrom < clock.now() && clock.now() < config.validUntil)) invalid(); };
  const validity: AssignmentValidityPolicy = Object.freeze({ isApplicable(
    a: Parameters<AssignmentValidityPolicy['isApplicable']>[0],
    at: Parameters<AssignmentValidityPolicy['isApplicable']>[1]) {
    // Pure assignment policy. The request wrapper verifies the real host before dispatch.
    return a.id === readScope.assignmentId && a.userId === readScope.userId
      && a.fichaId === readScope.fichaId && a.capability === 'poc:read' && a.enabled === true
      && a.validFrom === config.validFrom && a.validUntil === config.validUntil
      && config.validFrom < at && at < config.validUntil;
  } });
  const restrictIdentity = (original: IdentityValidator): IdentityValidator => Object.freeze({
    async validateAuthorization(bearer: Parameters<IdentityValidator['validateAuthorization']>[0]) {
      const principal = await original.validateAuthorization(bearer);
      live();
      if (principal.tenantId !== config.tenantId || principal.objectId !== config.objectId
        || principal.audience !== readScope.audience || !principal.scopes.includes('access_as_user')) return invalid();
      return principal;
    },
  });
  return Object.freeze({ validity, restrictIdentity,
    observe(work: UnitOfWork): UnitOfWork {
      const emit = (event: Record<string, unknown>) => {
        try { console.log(JSON.stringify({ probe: 'B7_READ_SQL', ...event })); } catch { /* Logging cannot change a result. */ }
      };
      const allowed = new Set(['users.findByIdentity','fichas.findById','fichas.findByIds',
        'assignments.listByUser','assignments.listByUserAndFicha','activities.listByFicha','reports.findByActivityAndPeriod']);
      return Object.freeze({ runAtomic<Result>(callback: (context: TransactionContext) => Promise<Result>) {
        return work.runAtomic(async context => {
          emit({ stage: 'UOW_ENTER', adapter: work.constructor.name });
          const observed = Object.fromEntries(Object.entries(context).map(([repository, object]) => [repository,
            object && new Proxy(Object.create(null), { get(_target, key) {
              const member = Reflect.get(object, key);
              if (typeof member !== 'function') return member;
              return async (...args: unknown[]) => {
                const operation = repository + '.' + String(key);
                if (!allowed.has(operation)) throw new AccessDeniedError();
                const result: unknown = await Reflect.apply(member, object, args);
                emit({ stage: 'READ', operation, result: 'ok', rowCount: Array.isArray(result) ? result.length : result === null ? 0 : 1 });
                return result;
              };
            } }),
          ])) as unknown as TransactionContext;
          return callback(observed);
        });
      } });
    },
    wrap(handler: Handler, identity: IdentityValidator, operation: 'fichas' | 'ficha' | 'actividades' | 'reportes' | 'deny'): Handler {
      return async request => {
        try {
          await identity.validateAuthorization(request.headers.get('authorization'));
          live(); checkHost();
          if (request.method !== 'GET' || request.body !== null || operation === 'deny') return failure(404);
          // Controllers retain all route/filter validation; authorization remains in the application/UoW.
          return await handler(request);
        } catch (error) {
          if (error instanceof AuthenticationError) return failure(401);
          if (error instanceof AccessDeniedError) return failure(404);
          return failure(500);
        }
      };
    },
  });
}
