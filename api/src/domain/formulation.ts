import {InvalidValueError,IncompatibleStateError} from './errors.js';
import {decimalText,entityId,utcInstant} from './types.js';
import type {ActivityId,FichaId,UserId,Version,UtcInstant,ReportId} from './types.js';
import type {PlanningState} from './planning.js';
import type {Activity} from './entities.js';
import type {AssignmentProposal} from './capabilities.js';
import type {Portfolio} from './portfolio.js';
import type {QuarterHistory} from './quarterHistory.js';
import {validateQuarterHistory} from './quarterHistory.js';
import {planningState} from './planning.js';

export type PlanningDuty='gestor'|'planeacion'|'lider'|'sistemas'|'consulta';
export interface PlanningActor {readonly userId:UserId;readonly duties:readonly PlanningDuty[]}
export interface GoalDefinition {readonly id:string;readonly code:string;readonly title:string;readonly indicator:string;readonly unit:'cantidad'|'porcentaje'|'moneda'}
export interface ScheduledActivity {readonly activityId:ActivityId;readonly goalId:string;readonly weight:string;readonly quarters:readonly (string|null)[];readonly expectedProduct:string;readonly budget?:string|null;readonly source?:string}
export interface CatalogInput {readonly initiativeKind?:'plan'|'programa'|'proyecto';readonly year:number;readonly line:string;readonly initiative:string;readonly commitment:string;readonly responsibleIds:readonly UserId[];readonly goals:readonly GoalDefinition[];readonly activities:readonly ScheduledActivity[];readonly closes:readonly (string|null)[]}
export interface PlanningEvent {readonly id:string;readonly action:string;readonly actor:UserId;readonly duty:PlanningDuty;readonly at:UtcInstant;readonly note:string;readonly target:string}
export interface Formulation extends CatalogInput {readonly fichaId:FichaId;readonly version:Version;readonly history:readonly PlanningEvent[]}
export interface ReviewCase {readonly reportId:ReportId;readonly fichaId:FichaId;readonly goalId:string;readonly state:PlanningState;readonly origin:'verified-submission'|'synthetic-review';readonly validations:readonly string[];readonly returnedVersion:Version|null;readonly version:Version;readonly history:readonly PlanningEvent[];readonly quarterHistory?:QuarterHistory}
export type ReviewAction='iniciar-revision'|'observar'|'devolver'|'correccion'|'validar-item'|'socializar'|'cerrar'|'solicitar-reapertura'|'solicitar-ajuste';
export interface PlanningResult {readonly circuitDocumentBinding?:{readonly owner:{reportId:string;fichaId:string;period:string;activityId:string|null};readonly receipt:import('./documentReceipt.js').StoredDocumentReceipt;readonly purpose:'activity'|'socialization'};readonly ficha?:import('./entities.js').Ficha;readonly formulationScope?:import('./autonomy.js').FormulationScope;readonly assignmentApproval?:import('./autonomy.js').AssignmentApproval;readonly documentReceipt?:import('./documentReceipt.js').StoredDocumentReceipt;readonly documentUploadIntent?:{readonly reportId:string;readonly actorId:string;readonly reference:string;readonly period:string;readonly sha256:string;readonly sizeBytes:number;readonly state:'intent'|'dispatched'|'uploaded';readonly fileName?:string;readonly itemId?:string};readonly portfolio?:Portfolio;readonly catalog?:Formulation;readonly review?:ReviewCase;readonly activity?:Activity;readonly event?:PlanningEvent;readonly assignmentProposal?:AssignmentProposal;readonly reassignment?:{readonly outgoingUserId:UserId;readonly incomingUserId:UserId;readonly revokedAssignmentIds:readonly string[]}}
export function validatePlanningHistory(history:readonly PlanningEvent[]):void{
 if(!Array.isArray(history)||history.length>10000)throw new InvalidValueError();const ids=new Set<string>();
 for(const e of history){entityId('audit-event',e.id);entityId('user',e.actor);text(e.action,64);text(e.target,64);text(e.note);utcInstant(e.at);if(!['gestor','planeacion','lider','sistemas','consulta'].includes(e.duty)||ids.has(e.id))throw new InvalidValueError();ids.add(e.id);}
}
export function validateReview(value:Omit<ReviewCase,'version'>):void{
 if(value.quarterHistory!==undefined)validateQuarterHistory(value.quarterHistory);
 entityId('report',value.reportId);entityId('ficha',value.fichaId);entityId('goal',value.goalId);planningState(value.state);
 if(!['verified-submission','synthetic-review'].includes(value.origin)||!Array.isArray(value.validations)||value.validations.length>2||new Set(value.validations).size!==value.validations.length||value.returnedVersion!==null&&typeof value.returnedVersion!=='string')throw new InvalidValueError();
 value.validations.forEach(v=>entityId('activity',v));validatePlanningHistory(value.history);
}
export function text(value:unknown,max=2000):asserts value is string {if(typeof value!=='string'||!value.trim()||value.length>max||/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(value))throw new InvalidValueError();}
export function validateCatalog(input:CatalogInput):void{
  const exact=(value:object,keys:readonly string[])=>{if(Object.keys(value).some(k=>!keys.includes(k)))throw new InvalidValueError();};
  if(!input||!Number.isInteger(input.year)||input.year<2027||input.year>2036)throw new InvalidValueError();
  if(input.initiativeKind!==undefined&&!['plan','programa','proyecto'].includes(input.initiativeKind))throw new InvalidValueError();
  exact(input,['initiativeKind','year','line','initiative','commitment','responsibleIds','goals','activities','closes']);
  if(!Array.isArray(input.responsibleIds)||!input.responsibleIds.length||input.responsibleIds.length>50||new Set(input.responsibleIds).size!==input.responsibleIds.length)throw new InvalidValueError();for(const id of input.responsibleIds)entityId('user',id);
  for(const s of [input.line,input.initiative,input.commitment])text(s,256);
  if(!Array.isArray(input.goals)||!input.goals.length||input.goals.length>100||!Array.isArray(input.activities)||!input.activities.length||input.activities.length>200||!Array.isArray(input.closes)||input.closes.length!==4)throw new InvalidValueError();
  const ids=new Set<string>();for(const g of input.goals){exact(g,['id','code','title','indicator','unit']);entityId('goal',g.id);text(g.code,64);text(g.title);text(g.indicator);if(ids.has(g.id)||!['cantidad','porcentaje','moneda'].includes(g.unit))throw new InvalidValueError();ids.add(g.id);}
  if(new Set(input.goals.map(g=>g.code)).size!==input.goals.length||new Set(input.activities.map(a=>a.activityId)).size!==input.activities.length)throw new InvalidValueError();
  for(const a of input.activities){exact(a,['activityId','goalId','weight','quarters','expectedProduct','budget','source']);entityId('activity',a.activityId);if(!ids.has(a.goalId)||!Array.isArray(a.quarters)||a.quarters.length!==4)throw new InvalidValueError();text(a.weight,64);decimalText(a.weight);for(const q of a.quarters){if(q!==null){text(q,64);decimalText(q);}}text(a.expectedProduct);if(a.source!==undefined)text(a.source,256);if(a.budget!==undefined&&a.budget!==null){text(a.budget,64);decimalText(a.budget);if(a.budget.startsWith('-'))throw new InvalidValueError();}}
  for(const date of input.closes){if(date!==null){utcInstant(date);if(Number(date.slice(0,4))!==input.year)throw new InvalidValueError();}}
}
export function weightFindings(input:CatalogInput):readonly string[]{
  return input.goals.flatMap(g=>{
    const rows=input.activities.filter(a=>a.goalId===g.id),scale=Math.max(0,...rows.map(a=>(a.weight.split('.')[1]??'').length));
    if(scale>100)throw new InvalidValueError();
    const scaled=(v:string)=>{const [n,d='']=v.split('.');return BigInt(n)*(10n**BigInt(scale))+(n.startsWith('-')?-1n:1n)*BigInt(d.padEnd(scale,'0')||'0');};
    return !rows.length||rows.some(a=>scaled(a.weight)<0n)||rows.reduce((sum,a)=>sum+scaled(a.weight),0n)!==100n*10n**BigInt(scale)?[g.id]:[];
  });
}
export function canonicalQuarter(period:string):{year:number;quarter:number}{const match=/^(202[7-9]|203[0-6])-Q([1-4])$/.exec(period);if(!match)throw new InvalidValueError();return {year:Number(match[1]),quarter:Number(match[2])};}
export function requireReportWindow(plan:Formulation,activityId:ActivityId,period:string,at:UtcInstant):void{
  const p=canonicalQuarter(period),row=plan.activities.find(a=>a.activityId===activityId);
  if(p.year!==plan.year||!row||row.quarters[p.quarter-1]===null||Number(at.slice(0,4))!==p.year||Math.floor((Number(at.slice(5,7))-1)/3)+1!==p.quarter
    ||plan.closes[p.quarter-1]!==null&&at>=plan.closes[p.quarter-1]!)throw new IncompatibleStateError();
}
