import {InvalidValueError,IncompatibleStateError} from './errors.js';
import {entityId,utcInstant,version,decimalText} from './types.js';
import type {Report} from './entities.js';
import type {Formulation} from './formulation.js';
import type {UserId,UtcInstant,Version} from './types.js';

/** Prepared policy, not an authorization grant. No retention deletion or real reopening is enabled. */
export const documentaryRetention=Object.freeze({years:10,status:'pending-institutional-and-TRD-ratification',automaticDeletion:false} as const);
export interface QuarterSnapshot {readonly id:string;readonly report:Report;readonly difficulties:string|null;readonly evidenceIds:readonly string[];readonly catalogVersion:Version;readonly catalog:Formulation;readonly stage:'Socializado'|'Cierre del informe';readonly capturedBy:UserId;readonly capturedAt:UtcInstant;readonly fingerprint:string}
export interface AccumulatedAdjustment {readonly id:string;readonly snapshotId:string;readonly destinationReportId:string;readonly destinationPeriod:string;readonly quantity:string;readonly reason:string;readonly requestedBy:UserId;readonly requestedAt:UtcInstant;readonly status:'pending-functional-confirmation'}
export interface ReopeningProposal {readonly id:string;readonly requestReference:string;readonly requestedBy:UserId;readonly preparedBy:UserId;readonly from:UtcInstant;readonly until:UtcInstant;readonly reason:string;readonly status:'pending-functional-confirmation'}
export interface QuarterHistory {readonly snapshots:readonly QuarterSnapshot[];readonly adjustments:readonly AccumulatedAdjustment[];readonly reopenings:readonly ReopeningProposal[]}
export const emptyQuarterHistory=():QuarterHistory=>({snapshots:[],adjustments:[],reopenings:[]});
const period=(p:string)=>{const m=/^(202[7-9]|203[0-6])-Q([1-4])$/.exec(p);if(!m)throw new InvalidValueError();return {year:Number(m[1]),quarter:Number(m[2])};};
const note=(s:string,max=2000)=>{if(typeof s!=='string'||!s.trim()||s.length>max||/[\u0000-\u001f\u007f]/.test(s))throw new InvalidValueError();};
export function assertAdjustment(source:QuarterSnapshot,destination:Report,quantity:string){
 const a=period(source.report.period),b=period(destination.period);decimalText(quantity);
 if(quantity.startsWith('-')||a.quarter===4||b.year!==a.year||b.quarter!==a.quarter+1||destination.activityId!==source.report.activityId||destination.id===source.report.id)throw new IncompatibleStateError();
}
export function assertReopening(periodKey:string,from:string,until:string){
 const p=period(periodKey);utcInstant(from);utcInstant(until);
 if(p.quarter===4||until<=from||Date.parse(until)-Date.parse(from)>60*60*1000)throw new IncompatibleStateError();
}
/** Expiry uses the server clock on each check. Pending proposals NEVER grant an edit, even during the window. */
export function reopeningStatus(proposal:ReopeningProposal,now:UtcInstant){utcInstant(now);return {editingAllowed:false as const,status:now>=proposal.until?'expired' as const:now<proposal.from?'not-started' as const:'pending-confirmation' as const};}
export function validateQuarterHistory(h:QuarterHistory){
 if(!h||![h.snapshots,h.adjustments,h.reopenings].every(a=>Array.isArray(a)&&a.length<=1000))throw new InvalidValueError();
 const ids=new Set<string>();const id=(s:string)=>{entityId('audit-event',s);if(ids.has(s))throw new InvalidValueError();ids.add(s);};
 for(const s of h.snapshots){id(s.id);entityId('report',s.report.id);entityId('activity',s.report.activityId);period(s.report.period);version(s.report.version);version(s.catalogVersion);if(!s.catalog||s.catalog.version!==s.catalogVersion||s.catalog.year!==period(s.report.period).year||!s.catalog.activities.some(a=>a.activityId===s.report.activityId))throw new InvalidValueError();entityId('user',s.capturedBy);utcInstant(s.capturedAt);if(!['Socializado','Cierre del informe'].includes(s.stage)||!/^([a-f0-9]{64})$/.test(s.fingerprint)||s.difficulties!==null&&(typeof s.difficulties!=='string'||s.difficulties.length>4000)||!Array.isArray(s.evidenceIds)||new Set(s.evidenceIds).size!==s.evidenceIds.length)throw new InvalidValueError();for(const e of s.evidenceIds)entityId('evidence',e);}
 for(const a of h.adjustments){id(a.id);const s=h.snapshots.find(s=>s.id===a.snapshotId);if(!s||a.status!=='pending-functional-confirmation')throw new InvalidValueError();entityId('report',a.destinationReportId);assertAdjustment(s,{...s.report,id:entityId('report',a.destinationReportId),period:a.destinationPeriod as Report['period']},a.quantity);note(a.reason);entityId('user',a.requestedBy);utcInstant(a.requestedAt);}
 for(const r of h.reopenings){id(r.id);note(r.requestReference,256);note(r.reason);entityId('user',r.requestedBy);entityId('user',r.preparedBy);utcInstant(r.from);utcInstant(r.until);if(r.status!=='pending-functional-confirmation'||r.until<=r.from||Date.parse(r.until)-Date.parse(r.from)>3600000)throw new InvalidValueError();}
}
/** Both adapters enforce immutable prefixes, including omission of an existing history. */
export function preserveQuarterHistory(before:QuarterHistory|undefined,after:QuarterHistory|undefined){
 if(after)validateQuarterHistory(after);if(!before)return;
 for(const key of ['snapshots','adjustments','reopenings'] as const){const a=after?.[key]??[];if(a.length<before[key].length||JSON.stringify(a.slice(0,before[key].length))!==JSON.stringify(before[key]))throw new IncompatibleStateError();}
}
