import {InvalidValueError} from './errors.js';
import {entityId,version} from './types.js';
import type {FichaId,ReportId,Version} from './types.js';
import type {PlanningEvent} from './formulation.js';
import {text,validatePlanningHistory} from './formulation.js';
import {documentaryRetention} from './quarterHistory.js';
import {semaphoreIntervals} from './compliance.js';
export interface StrategicLine {readonly id:string;readonly title:string;readonly visualIdentity:'azul'|'verde'|'fucsia'|'gris'|null}
export interface Initiative {readonly id:string;readonly lineId:string;readonly kind:'plan'|'programa'|'proyecto';readonly title:string}
export interface GoalSource {readonly fichaId:FichaId;readonly goalId:string}
export interface SharedGoal {readonly id:string;readonly code:string;readonly title:string;readonly indicator:string;readonly lineId:string;readonly initiativeId:string;readonly sources:readonly GoalSource[];readonly mode:'source-only'|'pending-definition';readonly measurementSource:GoalSource|null}
export interface PortfolioInput {readonly year:number;readonly lines:readonly StrategicLine[];readonly initiatives:readonly Initiative[];readonly goals:readonly SharedGoal[];readonly semaphoreConvention:'upper-provisional';readonly retentionPolicy?:typeof documentaryRetention;readonly calculationPolicy?:'general-20261211-with-excel2026-comparison';readonly semaphorePolicy?:{readonly version:'planeacion-20261211';readonly intervals:typeof semaphoreIntervals}}
export interface Portfolio extends PortfolioInput {readonly version:Version;readonly history:readonly PlanningEvent[]}
export interface ReportDetail {readonly reportId:ReportId;readonly reportVersion:Version;readonly difficulties:string;readonly version:Version;readonly history:readonly (PlanningEvent&{readonly difficulties:string;readonly reportVersion:Version})[]}
const only=(v:object,keys:readonly string[])=>{if(!v||typeof v!=='object'||Array.isArray(v)||Object.keys(v).some(k=>!keys.includes(k)))throw new InvalidValueError();};
const source=(s:GoalSource)=>{only(s,['fichaId','goalId']);entityId('ficha',s.fichaId);entityId('goal',s.goalId);};
export const sourceKey=(s:GoalSource)=>JSON.stringify([s.fichaId,s.goalId]);
export function validatePortfolio(p:PortfolioInput){
 only(p,['year','lines','initiatives','goals','semaphoreConvention','semaphorePolicy','calculationPolicy','retentionPolicy']);if(!Number.isInteger(p.year)||p.year<2027||p.year>2036||p.semaphoreConvention!=='upper-provisional'||!Array.isArray(p.lines)||!p.lines.length||p.lines.length>1000||!Array.isArray(p.initiatives)||!Array.isArray(p.goals)||p.goals.length>1000)throw new InvalidValueError();
 if(p.retentionPolicy!==undefined&&(!p.retentionPolicy||typeof p.retentionPolicy!=='object'||Array.isArray(p.retentionPolicy)||p.retentionPolicy.years!==10||p.retentionPolicy.status!==documentaryRetention.status||p.retentionPolicy.automaticDeletion!==false||Object.keys(p.retentionPolicy).some(k=>!['years','status','automaticDeletion'].includes(k))))throw new InvalidValueError();
 if(p.calculationPolicy!==undefined&&p.calculationPolicy!=='general-20261211-with-excel2026-comparison')throw new InvalidValueError();
 if(p.semaphorePolicy!==undefined&&(p.semaphorePolicy.version!=='planeacion-20261211'||JSON.stringify(p.semaphorePolicy.intervals)!==JSON.stringify(semaphoreIntervals)))throw new InvalidValueError();
 const lines=new Set<string>(),initiatives=new Map<string,string>(),goals=new Set<string>(),sources=new Set<string>();
 for(const l of p.lines){only(l,['id','title','visualIdentity']);entityId('goal',l.id);text(l.title,256);if(lines.has(l.id)||l.visualIdentity!==null&&!['azul','verde','fucsia','gris'].includes(l.visualIdentity))throw new InvalidValueError();lines.add(l.id);}
 for(const i of p.initiatives){only(i,['id','lineId','kind','title']);entityId('goal',i.id);text(i.title,256);if(initiatives.has(i.id)||!lines.has(i.lineId)||!['plan','programa','proyecto'].includes(i.kind))throw new InvalidValueError();initiatives.set(i.id,i.lineId);}
 for(const g of p.goals){only(g,['id','code','title','indicator','lineId','initiativeId','sources','mode','measurementSource']);entityId('goal',g.id);text(g.code,64);text(g.title);text(g.indicator);if(goals.has(g.id)||!lines.has(g.lineId)||initiatives.get(g.initiativeId)!==g.lineId||!Array.isArray(g.sources)||!g.sources.length||!['source-only','pending-definition'].includes(g.mode))throw new InvalidValueError();goals.add(g.id);
  for(const s of g.sources){source(s);const key=sourceKey(s);if(sources.has(key))throw new InvalidValueError();sources.add(key);}
  if(g.measurementSource!==null){source(g.measurementSource);if(!g.sources.some((s:GoalSource)=>sourceKey(s)===sourceKey(g.measurementSource!)))throw new InvalidValueError();}
  if(g.mode==='source-only'&&g.measurementSource===null||g.mode==='pending-definition'&&g.measurementSource!==null)throw new InvalidValueError();
 }
}
export function validateDetail(v:Omit<ReportDetail,'version'>){entityId('report',v.reportId);version(v.reportVersion);if(typeof v.difficulties!=='string'||v.difficulties.length>4000)throw new InvalidValueError();validatePlanningHistory(v.history);for(const e of v.history){version(e.reportVersion);if(typeof e.difficulties!=='string'||e.difficulties.length>4000)throw new InvalidValueError();}}
