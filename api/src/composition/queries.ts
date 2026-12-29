import { FichaAuthorizationService } from '../application/authorization/service.js';
import { ReadFichaQueries } from '../application/queries/readFicha.js';
import { ReportService } from '../application/reports/service.js';
import type { ReportTools } from '../application/reports/service.js';
import type { IdentityValidator } from '../application/ports/identity.js';
import type { UnitOfWork } from '../application/ports/unitOfWork.js';
import type { Clock } from '../application/ports/clock.js';
import { entityId, utcInstant } from '../domain/types.js';
import type { TenantId } from '../domain/types.js';
import { createFichaHandlers, unavailableQuery } from '../http/fichas.js';
import { validateConfiguration } from '../infrastructure/identity/config.js';
import { createEntraIdentityValidator } from '../infrastructure/identity/validator.js';
import { MemoryUnitOfWork } from '../infrastructure/memory/unitOfWork.js';
import { reportTools } from '../infrastructure/reportTools.js';
import { createReportHandlers } from '../http/reportes.js';
import { createProgressHandlers } from '../http/progress.js';
import { ReportProgressService } from '../application/reports/progress.js';
import type { ProgressDependencies } from '../application/ports/progress.js';
import { createLocalSqlUnitOfWork } from './sql.js';
import { createDurableTrial, trialScope } from './localDurableTrial.js';
import { createReadTrial, readScope } from './localReadTrial.js';
import { prepareDraftTrial, draftScope } from './localDraftTrial.js';

export type PersistenceMode = 'memory' | 'sql-local';
export interface PersistenceFactories {
  readonly memory: () => UnitOfWork;
  readonly sqlLocal: () => UnitOfWork;
}
const persistenceFactories: PersistenceFactories = Object.freeze({
  memory: () => new MemoryUnitOfWork(), // Empty, without fixtures.
  sqlLocal: () => createLocalSqlUnitOfWork(undefined,undefined,undefined,{progress:'when-compatible'}),
});

export function selectPersistence(raw: string | undefined): PersistenceMode {
  if (raw === undefined || raw === 'memory') return 'memory';
  if (raw === 'sql-local') return 'sql-local';
  const error = new Error('Configuración de persistencia no válida.');
  delete error.stack;
  throw error;
}

/** Factories are supplied by trusted code only, never by request data. */
export function createPersistence(raw: string | undefined,
  factories: PersistenceFactories = persistenceFactories): UnitOfWork {
  return selectPersistence(raw) === 'memory' ? factories.memory() : factories.sqlLocal();
}

export function createLocalAuthorization(tenantId: TenantId, clock: Clock): FichaAuthorizationService {
  return new FichaAuthorizationService(tenantId, clock, { isApplicable: () => false });
}

/** Una única unidad de trabajo para TODOS los controladores; DI solo desde código confiable. */
export function createApplicationHandlers(identity: IdentityValidator, work: UnitOfWork,
  authorization: FichaAuthorizationService, clock: Clock, tools: ReportTools, progress: ProgressDependencies = {}) {
  return Object.freeze({
    ...createFichaHandlers(identity, new ReadFichaQueries(work, authorization)),
    ...createReportHandlers(identity, new ReportService(work, authorization, clock, tools,progress.reportWindow)),
    ...createProgressHandlers(identity, new ReportProgressService(work, authorization, clock, tools, progress)),
  });
}

/** Composición local sin fixtures ni claves inyectadas. Nunca selecciona un modo ficticio.
 * No conecta con Entra al construir: JWKS se resuelve solo al validar una petición.
 */
export function createLocalQueryHandlers(rawConfiguration: string | undefined,
  rawPersistence?: string, factories: PersistenceFactories = persistenceFactories,
  rawTrial: string | undefined = process.env.PAI_L8E4_TRIAL,
  rawReadTrial: string | undefined = process.env.PAI_B6_READ_TRIAL,
  rawDraftTrial: string | undefined = process.env.PAI_B9_DRAFT_TRIAL) {
  let stage = 'IDENTITY_CONFIGURATION';
  try {
    if (!rawConfiguration || rawConfiguration.length > 16384) throw new Error();
    const config = validateConfiguration(JSON.parse(rawConfiguration));
    const clock = { now: () => utcInstant(new Date().toISOString()) };
    const identity = createEntraIdentityValidator(config, { clock });
    stage = 'TRIAL_CONFIGURATION';
    if ([rawTrial,rawReadTrial,rawDraftTrial].filter(value=>value!==undefined).length>1) throw new Error();
    const draftTrial=rawDraftTrial===undefined?undefined:prepareDraftTrial(rawDraftTrial,clock,{executionAuthorized:()=>true});
    if(draftTrial&&(rawPersistence!=='sql-local'||config.tenantId!==draftScope.tenantId||config.audience!==draftScope.audience||config.requiredScope!=='access_as_user'))throw new Error();
    const readTrial = rawReadTrial === undefined ? undefined : createReadTrial(rawReadTrial, clock);
    if (readTrial && (rawPersistence !== 'sql-local' || config.tenantId !== readScope.tenantId
      || config.audience !== readScope.audience || config.requiredScope !== 'access_as_user')) throw new Error();
    const trial = rawTrial === undefined ? undefined : createDurableTrial(rawTrial, clock);
    if (trial && (rawPersistence !== 'sql-local' || config.tenantId !== trialScope.tenantId
      || config.audience !== trialScope.audience || config.requiredScope !== 'access_as_user')) throw new Error();
    stage = 'PERSISTENCE_FACTORY';
    // Diagnostic sink only for the validated B9 composition; no request data or
    // original driver errors. Supplied test factories and default modes stay intact.
    const selectedFactories = draftTrial && factories === persistenceFactories ? {
      memory: factories.memory,
      sqlLocal: () => createLocalSqlUnitOfWork(undefined, record => {
        try { console.log(JSON.stringify({ probe: 'B9_DRAFT_SQL', stage: 'TRANSPORT',
          operation: record.stage, result: record.result, durationMs: record.durationMs,
          category: record.category ?? null, technicalCode: record.technicalCode ?? null,
          connected: record.connected, transactionActive: record.transactionActive })); } catch { /* diagnostics only */ }
      }, failure => {
        try { console.log(JSON.stringify({probe:'B9_DRAFT_SQL',stage:'NATIVE_ERROR',...failure})); } catch { /* diagnostics only */ }
      }),
    } : factories;
    const work = createPersistence(rawPersistence, selectedFactories);
    stage = 'AUTHORIZATION_COMPOSITION';
    const authorization = draftTrial
      ? new FichaAuthorizationService(entityId('tenant',config.tenantId),clock,draftTrial.validity) : readTrial
      ? new FichaAuthorizationService(entityId('tenant', config.tenantId), clock, readTrial.validity) : trial
      ? new FichaAuthorizationService(entityId('tenant', config.tenantId), clock, trial.validity)
      : createLocalAuthorization(entityId('tenant', config.tenantId), clock);
    const selectedIdentity = draftTrial?draftTrial.restrictIdentity(identity):readTrial ? readTrial.restrictIdentity(identity) : trial ? trial.restrictIdentity(identity) : identity;
    const handlers = createApplicationHandlers(selectedIdentity, draftTrial?draftTrial.observe(work):readTrial ? readTrial.observe(work) : work, authorization, clock, reportTools);
    if(draftTrial){
      const operations:Record<string,Parameters<typeof draftTrial.wrap>[2]>={createReport:'create',updateReport:'update',getReport:'get',fichas:'fichas',ficha:'ficha',actividades:'activities',reportes:'reports'};
      return Object.freeze(Object.fromEntries(Object.entries(handlers).map(([name,handler])=>[name,
        draftTrial.wrap(handler,selectedIdentity,operations[name]??'deny')
      ]))) as typeof handlers;
    }
    if (readTrial) return Object.freeze({
      ...Object.fromEntries(Object.entries(handlers).map(([name, handler]) => [name,
        readTrial.wrap(handler, selectedIdentity, ['fichas','ficha','actividades','reportes'].includes(name)
          ? name as 'fichas' | 'ficha' | 'actividades' | 'reportes' : 'deny')]))
    }) as typeof handlers;
    if (!trial) return handlers;
    return Object.freeze({
      metas: trial.wrap(handlers.metas, selectedIdentity, 'deny'),
      historial: trial.wrap(handlers.historial, selectedIdentity, 'deny'),
      associateEvidence: trial.wrap(handlers.associateEvidence, selectedIdentity, 'deny'),
      listEvidence: trial.wrap(handlers.listEvidence, selectedIdentity, 'deny'),
      submitReport: trial.wrap(handlers.submitReport, selectedIdentity, 'deny'),
      getSubmission: trial.wrap(handlers.getSubmission, selectedIdentity, 'deny'),
      fichas: trial.wrap(handlers.fichas, selectedIdentity, 'deny'),
      reportes: trial.wrap(handlers.reportes, selectedIdentity, 'deny'),
      ficha: trial.wrap(handlers.ficha, selectedIdentity, 'deny'),
      actividades: trial.wrap(handlers.actividades, selectedIdentity, 'deny'),
      createReport: trial.wrap(handlers.createReport, selectedIdentity, 'create'),
      getReport: trial.wrap(handlers.getReport, selectedIdentity, 'get'),
      updateReport: trial.wrap(handlers.updateReport, selectedIdentity, 'deny'),
    });
  } catch {
    if (process.env.PAI_POC_LOCAL_ONLY === '1') {
      // Closed projection: no original error, config values, identity or token.
      console.warn(JSON.stringify({ probe: 'LOCAL_COMPOSITION_FAILURE', stage,
        identityConfigurationPresent: Boolean(rawConfiguration), trialConfigurationPresent: Boolean(rawTrial),
        sqlLocalSelected: rawPersistence === 'sql-local' }));
    }
    const unavailable = (request?: { readonly headers: { get(name: string): string | null } }) => {
      const failure = unavailableQuery();
      if (process.env.PAI_POC_LOCAL_ONLY === '1' && rawPersistence === 'sql-local'
          && request?.headers.get('x-pai-l8e4-probe') === '1') {
        failure.headers = { ...failure.headers as Record<string, string>,
          'X-PAI-L8E4-Configuration-Stage': stage,
          'X-PAI-L8E4-Identity-Present': rawConfiguration ? '1' : '0',
          'X-PAI-L8E4-Trial-Present': rawTrial ? '1' : '0' };
      }
      return failure;
    };
    // Configuración ausente/incorrecta no habilita identidad alternativa ni afecta health.
    return Object.freeze({ ficha: unavailable, actividades: unavailable, fichas: unavailable, reportes: unavailable, metas:unavailable,historial:unavailable,
      createReport: unavailable, updateReport: unavailable, getReport: unavailable,
      associateEvidence:unavailable,listEvidence:unavailable,submitReport:unavailable,getSubmission:unavailable });
  }
}
