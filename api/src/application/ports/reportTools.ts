import type {EntityId,CorrelationId,RequestFingerprint} from '../../domain/types.js';
export interface ReportTools {
  id<Kind extends 'report'|'audit-event'|'idempotency-record'>(kind:Kind):EntityId<Kind>;
  correlation():CorrelationId;
  fingerprint(canonical:string):RequestFingerprint;
}
