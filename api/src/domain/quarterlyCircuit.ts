import type {PlanningState} from './planning.js';
import type {CatalogInput} from './formulation.js';
import {canonicalQuarter,text} from './formulation.js';
import {decimalText,utcInstant} from './types.js';

export const circuitStates:readonly PlanningState[]=['Abierto','Enviado','En revisión','Devuelto con observación','Validado','Socializado','Cierre del informe'];
export type CircuitRole='gestor'|'planeacion'|'lider-linea'|'vicerrectoria'|'rectoria'|'consulta-abierta'|'consulta-restringida'|'sistemas';
export const circuitCapabilities=['read','edit','submit','review','observe','return','validate-item','validate','socialize','close','policy','request-exception','approve-exception','authorize-reopening','reopen'] as const;
export type CircuitCapability=typeof circuitCapabilities[number];
export const roleCeilings:Readonly<Record<CircuitRole,readonly CircuitCapability[]>>={gestor:['read','edit','submit','request-exception'],planeacion:['read','review','observe','return','validate-item','validate','socialize','close','policy','approve-exception','authorize-reopening','reopen'],'lider-linea':['read','review','observe'],vicerrectoria:['read'],rectoria:['read'],'consulta-abierta':['read'],'consulta-restringida':['read'],sistemas:[]};
export type CorrectionField='quantity'|'narrative'|'difficulties'|'evidence';
export const correctionFields:readonly CorrectionField[]=['quantity','narrative','difficulties','evidence'];
export interface Interval{from:string;until:string}
export interface CircuitBinding{userId:string;objectId:string;label:string;role:CircuitRole;fichaIds:string[];years:number[];quarters:number[];window:Interval;activityIds?:string[];capabilities:CircuitCapability[]}
export interface CircuitScope{tenantId:string;issuer:string;audience:string;clientIds:string[];requiredScope:string;window:Interval;bindings:CircuitBinding[]}
export interface CircuitPolicy{version:number;reporting:Record<string,Interval>;reviewing:Record<string,Interval>;correctionHours:number;reviewers:string[];requireQuantity:boolean;zeroRequiresEvidence:boolean;resubmission:'response'|'reviewer-resolution';validation:'all-programmed';socialization:{supportRequired:boolean};reopening:{enabled:boolean;destination:'Devuelto con observación';maxHours:number};capabilities:Record<CircuitRole,CircuitCapability[]>}
export interface CircuitProof{status:'verified';sha256:string;storageVersion:string;sizeBytes:number;mediaType:string;verifiedAt:string}
export interface CircuitEvidence{id:string;name:string;storageReference:string;sha256:string;storageVersion:string;mediaType:string;sizeBytes:number}
export interface CircuitAdvance{reportId:string;activityId:string;quantity:string|null;narrative:string;difficulties:string;version:number;sourceVersion?:string;evidence:CircuitEvidence[]}
export interface CircuitSource{fichaId:string;dependencyId:string;fichaLabel:string;dependencyLabel:string;period:string;catalogVersion:string;catalog:CatalogInput;activities:{id:string;description:string}[];advances:CircuitAdvance[]}
export interface CircuitObservation{id:string;activityId:string;delivery:number;fields:CorrectionField[];text:string;author:string;at:string;responses:{actor:string;at:string;text:string}[];resolution:{actor:string;at:string;text:string}|null}
export interface CircuitException{id:string;activityId:string;reason:string;requestedBy:string;at:string;approval:{actor:string;at:string;reason:string}|null}
export interface CircuitCorrection{actor:string;at:string;activityId:string;fields:CorrectionField[];before:CircuitAdvance|null;after:CircuitAdvance}
export interface CircuitDelivery{number:number;submittedAt:string;submittedBy:string;source:CircuitSource;proofs:Record<string,CircuitProof>;exceptions:CircuitException[];observations:CircuitObservation[];corrections:CircuitCorrection[];policy:CircuitPolicy;fingerprint:string}
export interface CircuitReturn{reason:string;actor:string;at:string;until:string;scope:{activityId:string;fields:CorrectionField[]}[]}
export interface CircuitReopening{id:string;reference:string;reason:string;actor:string;at:string;window:Interval;scope:{activityId:string;fields:CorrectionField[]}[];usedAt:string|null}
export interface CircuitReport{id:string;fichaId:string;dependencyId:string;period:string;state:PlanningState;version:number;createdAt:string;createdBy:string;deliveries:CircuitDelivery[];observations:CircuitObservation[];exceptions:CircuitException[];corrections:CircuitCorrection[];returned:CircuitReturn|null;validations:{activityId:string;delivery:number;actor:string;at:string;note:string}[];governance:{kind:'authorized'|'used';grant:CircuitReopening}[];socialization:{date:string;responsible:string;note:string;support:CircuitEvidence|null;proof:CircuitProof|null}|null;reopening:CircuitReopening|null}
export interface CircuitEvent{id:string;reportId:string;fichaId:string;period:string;actor:string;role:CircuitRole;action:string;at:string;from:PlanningState;to:PlanningState;beforeVersion:number;afterVersion:number;note:string;delivery:number;details?:{command:CircuitCommand;activityDescription?:string;socialization?:CircuitReport['socialization'];previousSocialization?:CircuitReport['socialization'];previousValidations?:CircuitReport['validations']}}
export interface CircuitData{schema:1;reports:Record<string,CircuitReport>;sources:Record<string,CircuitSource>;policies:Record<string,CircuitPolicy[]>;events:CircuitEvent[];commands:Record<string,{fingerprint:string;receipt:CircuitReceipt}>}
export interface CircuitReceipt{reportId:string;version:number;state:PlanningState;delivery:number;eventId:string}
export interface CircuitIssue{code:string;activityId?:string;message:string}
export type CircuitCommand=
 |{action:'open';fichaId:string;period:string}
 |{action:'edit';activityId:string;changes:Partial<Pick<CircuitAdvance,'quantity'|'narrative'|'difficulties'>>}
 |{action:'attach';activityId:string;evidence:CircuitEvidence}
 |{action:'replace-evidence';activityId:string;previousEvidenceId:string;evidence:CircuitEvidence}
 |{action:'submit'|'resubmit'|'begin-review'|'validate'|'close';note:string}
 |{action:'observe';activityId:string;fields:CorrectionField[];note:string}
 |{action:'respond'|'resolve';observationId:string;note:string}
 |{action:'return';note:string;until:string;scope:{activityId:string;fields:CorrectionField[]}[]}
 |{action:'validate-item';activityId:string;note:string}
 |{action:'request-exception';activityId:string;note:string}
 |{action:'approve-exception';exceptionId:string;note:string}
 |{action:'socialize';date:string;responsible:string;note:string;support:CircuitEvidence|null}
 |{action:'configure';policy:CircuitPolicy;note:string}
 |{action:'authorize-reopening';reference:string;note:string;window:Interval;scope:{activityId:string;fields:CorrectionField[]}[]}
 |{action:'reopen';authorizationId:string;note:string};
export class CircuitError extends Error{constructor(public readonly code:'DENIED'|'NOT_FOUND'|'CONFLICT'|'INVALID'|'STATE'|'INCOMPLETE'|'DISABLED',public readonly issues:CircuitIssue[]=[]){super(code);}}
export const circuitKey=(fichaId:string,period:string)=>{canonicalQuarter(period);if(!/^[A-Za-z0-9._-]{1,64}$/.test(fichaId))throw new CircuitError('INVALID');return fichaId+'|'+period;};
export const within=(at:string,w:Interval)=>w.from<=at&&at<w.until;
export function validateInterval(w:Interval){if(!w||!w.from||!w.until)throw new CircuitError('INVALID');utcInstant(w.from);utcInstant(w.until);if(w.from>=w.until)throw new CircuitError('INVALID');}
export function assertPolicy(p:CircuitPolicy){
 const keys=['version','reporting','reviewing','correctionHours','reviewers','requireQuantity','zeroRequiresEvidence','resubmission','validation','socialization','reopening','capabilities'];if(!p||Object.keys(p).sort().join()!==keys.sort().join())throw new CircuitError('INVALID');
 if(!p||!Number.isSafeInteger(p.version)||p.version<1||!p.reporting||Object.keys(p.reporting).length<1||Object.keys(p.reporting).length>40||!Number.isSafeInteger(p.correctionHours)||p.correctionHours<1||p.correctionHours>8760||typeof p.requireQuantity!=='boolean'||typeof p.zeroRequiresEvidence!=='boolean'||!['response','reviewer-resolution'].includes(p.resubmission)||p.validation!=='all-programmed'||typeof p.socialization?.supportRequired!=='boolean'||typeof p.reopening?.enabled!=='boolean'||p.reopening.destination!=='Devuelto con observación'||!Number.isSafeInteger(p.reopening.maxHours)||p.reopening.maxHours<1||p.reopening.maxHours>8760)throw new CircuitError('INVALID');
 if(!p.capabilities?.planeacion?.includes('read')||!p.capabilities?.planeacion?.includes('policy'))throw new CircuitError('INVALID');
 if(!Array.isArray(p.reviewers)||!p.reviewers.length||new Set(p.reviewers).size!==p.reviewers.length||p.reviewers.some(id=>typeof id!=='string'||!/^[A-Za-z0-9._-]{1,64}$/.test(id)))throw new CircuitError('INVALID');
 if(Object.keys(p.reviewing??{}).sort().join()!==Object.keys(p.reporting).sort().join()||Object.keys(p.socialization).join()!=='supportRequired'||Object.keys(p.reopening).sort().join()!=='destination,enabled,maxHours')throw new CircuitError('INVALID');
 for(const [period,w]of Object.entries(p.reporting)){canonicalQuarter(period);validateInterval(w);if(!p.reviewing?.[period])throw new CircuitError('INVALID');validateInterval(p.reviewing[period]!);}
 for(const role of Object.keys(roleCeilings) as CircuitRole[]){const caps=p.capabilities?.[role];if(!Array.isArray(caps)||new Set(caps).size!==caps.length||caps.some(c=>!roleCeilings[role].includes(c)))throw new CircuitError('INVALID');}
 if(Object.keys(p.capabilities).some(r=>!Object.hasOwn(roleCeilings,r)))throw new CircuitError('INVALID');
}
export function validateEvidence(e:CircuitEvidence){if(!e||!e.id||!e.name||e.name.length>128||/[\\/\u0000-\u001f]/.test(e.name)||!e.storageReference||!e.storageVersion||!/^[a-f0-9]{64}$/.test(e.sha256)||!Number.isSafeInteger(e.sizeBytes)||e.sizeBytes<0||e.sizeBytes>4194304||!['application/pdf','image/png','image/jpeg','text/plain'].includes(e.mediaType))throw new CircuitError('INVALID');}
export function validateChanges(value:unknown):asserts value is Partial<Pick<CircuitAdvance,'quantity'|'narrative'|'difficulties'>>{if(!value||typeof value!=='object'||Array.isArray(value)||!Object.keys(value).length||Object.keys(value).some(k=>!['quantity','narrative','difficulties'].includes(k)))throw new CircuitError('INVALID');const v=value as Record<string,unknown>;if('quantity'in v&&v.quantity!==null){if(typeof v.quantity!=='string'||v.quantity.length>128)throw new CircuitError('INVALID');decimalText(v.quantity);}for(const k of ['narrative','difficulties'])if(k in v&&(typeof v[k]!=='string'||(v[k] as string).length>4000))throw new CircuitError('INVALID');}
export function requiredActivities(source:CircuitSource){const q=canonicalQuarter(source.period);return source.catalog.activities.filter(a=>a.quarters[q.quarter-1]!==null&&a.quarters[q.quarter-1]!==undefined).map(a=>a.activityId as string);}
export const policyKey=(fichaId:string,period:string)=>fichaId+'|'+canonicalQuarter(period).year;
export function validateCorrectionScope(scope:CircuitReturn['scope'],source:CircuitSource){if(!Array.isArray(scope)||!scope.length||scope.length>source.activities.length||new Set(scope.map(s=>s.activityId)).size!==scope.length||scope.some(s=>!requiredActivities(source).includes(s.activityId)||!Array.isArray(s.fields)||!s.fields.length||new Set(s.fields).size!==s.fields.length||s.fields.some(f=>!correctionFields.includes(f))))throw new CircuitError('INVALID');}
export function note(value:string){text(value,2000);}
export function canonical(value:unknown):string{if(Array.isArray(value))return '['+value.map(canonical).join(',')+']';if(value!==null&&typeof value==='object')return '{'+Object.keys(value).sort().map(k=>JSON.stringify(k)+':'+canonical((value as Record<string,unknown>)[k])).join(',')+'}';return JSON.stringify(value)??'null';}
export function preserveCircuitHistory(before:CircuitData,after:CircuitData){
 if(after.schema!==1||canonical(after.events.slice(0,before.events.length))!==canonical(before.events)||after.events.length<before.events.length)throw new CircuitError('STATE');
 for(const [key,old]of Object.entries(before.reports)){const next=after.reports[key];if(!next||next.fichaId!==old.fichaId||next.period!==old.period||canonical(next.deliveries.slice(0,old.deliveries.length))!==canonical(old.deliveries)||next.deliveries.length<old.deliveries.length||canonical((next.governance??[]).slice(0,(old.governance??[]).length))!==canonical(old.governance??[]))throw new CircuitError('STATE');}
 for(const [key,old]of Object.entries(before.policies))if(!after.policies[key]||canonical(after.policies[key]!.slice(0,old.length))!==canonical(old))throw new CircuitError('STATE');
 for(const [key,old]of Object.entries(before.commands))if(canonical(after.commands[key])!==canonical(old))throw new CircuitError('STATE');
}
