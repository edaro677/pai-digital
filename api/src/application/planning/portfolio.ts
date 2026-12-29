import type {UnitOfWork,TransactionContext} from '../ports/unitOfWork.js';
import type {PlanningAuthority} from '../ports/formulation.js';
import type {AuthenticatedIdentity} from '../ports/identity.js';
import type {Clock} from '../ports/clock.js';
import type {ReportTools} from '../ports/reportTools.js';
import type {FichaAuthorizationService} from '../authorization/service.js';
import type {FichaId,Version} from '../../domain/types.js';
import {documentaryRetention} from '../../domain/quarterHistory.js';
import {periodKey} from '../../domain/types.js';
import {AccessDeniedError,IncompatibleStateError,VersionConflictError} from '../../domain/errors.js';
import {validatePortfolio,sourceKey} from '../../domain/portfolio.js';
import type {PortfolioInput} from '../../domain/portfolio.js';
import {canonicalQuarter,text,weightFindings} from '../../domain/formulation.js';
import {activityCompliance,excelAnnual,excelGoalAnnual,semaphore,sumExact,semaphoreIntervals} from '../../domain/compliance.js';
import {requirePlanningActor,planningReplay} from './service.js';
const required=(c:TransactionContext)=>{if(!c.formulation)throw new IncompatibleStateError();return c.formulation;};
export class PortfolioService {
 constructor(private readonly work:UnitOfWork,private readonly access:FichaAuthorizationService,private readonly authority:PlanningAuthority,private readonly clock:Clock,private readonly tools:ReportTools,private readonly fichaPortfolio=false){}
 private async authorize(c:TransactionContext,identity:AuthenticatedIdentity,anchor:FichaId,portfolios:readonly (PortfolioInput|null)[],write:boolean){
  const fichas=new Set([anchor,...portfolios.flatMap(p=>p?.goals.flatMap(g=>g.sources.map(s=>s.fichaId))??[])]);let actor;
  for(const ficha of fichas){const a=await requirePlanningActor(c,identity,ficha,this.access,this.authority);if(write&&!a.duties.includes('planeacion'))throw new AccessDeniedError();actor??=a;}return actor!;
 }
 async get(identity:AuthenticatedIdentity,anchor:FichaId,year:number){canonicalQuarter(year+'-Q1');return this.work.runAtomic(async c=>{await this.authorize(c,identity,anchor,[],true);const p=await required(c).getPortfolio(year,this.fichaPortfolio?anchor:undefined);await this.authorize(c,identity,anchor,[p],true);return p;});}
 async save(identity:AuthenticatedIdentity,anchor:FichaId,command:{input:PortfolioInput;expectedVersion:Version|null;key:string;justification:string}){
  validatePortfolio(command.input);text(command.justification);
  return this.work.runAtomic(async c=>{const repo=required(c),before=await repo.getPortfolio(command.input.year,this.fichaPortfolio?anchor:undefined),actor=await this.authorize(c,identity,anchor,[before,command.input],true);
   const replay=await planningReplay(c,actor,'portfolio:'+command.input.year,command.key,command,this.tools);if(replay.previous)return replay.previous;
   if((before?.version??null)!==command.expectedVersion)throw new VersionConflictError();
   if(before&&Number(this.clock.now().slice(0,4))>=before.year&&JSON.stringify(before.goals.map(g=>[g.id,g.code,g.title,g.indicator]))!==JSON.stringify(command.input.goals.map(g=>[g.id,g.code,g.title,g.indicator])))throw new IncompatibleStateError();
   for(const g of command.input.goals)for(const s of g.sources){const catalog=await repo.getCatalog(s.fichaId,command.input.year);if(!catalog?.goals.some(goal=>goal.id===s.goalId))throw new AccessDeniedError();}
   const portfolio=await repo.savePortfolio({...command.input,retentionPolicy:documentaryRetention,calculationPolicy:'general-20261211-with-excel2026-comparison',semaphorePolicy:{version:'planeacion-20261211',intervals:semaphoreIntervals},history:[...(before?.history??[]),{id:this.tools.id('audit-event'),actor:actor.userId,duty:'planeacion',action:'portfolio-configurado',target:'portfolio-'+command.input.year,note:command.justification,at:this.clock.now()}]},command.expectedVersion);
   const result={portfolio};await repo.completeCommand(replay.scope,replay.fingerprint,result);return result;
  });
 }
 async summary(identity:AuthenticatedIdentity,anchor:FichaId,period:string){
  const p=canonicalQuarter(period);
  return this.work.runAtomic(async c=>{await this.authorize(c,identity,anchor,[],false);const config=await required(c).getPortfolio(p.year,this.fichaPortfolio?anchor:undefined);if(!config)return null;await this.authorize(c,identity,anchor,[config],false);
   const goals=[],goalCounts=new Map<string,number>();
   for(const goal of config.goals){const sources=[];
    for(const source of goal.sources){const catalog=await required(c).getCatalog(source.fichaId,p.year);if(!catalog)throw new IncompatibleStateError();const rows=[],annualInputs=[];
     for(const scheduled of catalog.activities.filter(a=>a.goalId===source.goalId)){
      const activity=await c.activities.findById(scheduled.activityId);if(!activity||activity.fichaId!==source.fichaId)throw new AccessDeniedError();const attained:(string|null)[]=[],reportIds:string[]=[],evidenceStates=[];
      for(let q=1;q<=4;q++){const report=await c.reports.findByActivityAndPeriod(activity.id,periodKey(`${p.year}-Q${q}`));attained.push(report?.quantity??null);if(report){reportIds.push(report.id);if(q===p.quarter){const refs=await c.progress?.listEvidence(report.id);evidenceStates.push({reportId:report.id,declared:refs?.length??0,verified:null});}}}
      annualInputs.push({programmed:scheduled.quarters,attained,weight:scheduled.weight});
      const quarter=activityCompliance(scheduled.quarters[p.quarter-1],attained[p.quarter-1],scheduled.weight);
      rows.push({activityId:activity.id,description:activity.description,unit:catalog.goals.find(g=>g.id===source.goalId)!.unit,programmed:scheduled.quarters[p.quarter-1],attained:attained[p.quarter-1],weight:scheduled.weight,quarter,quarterSignal:semaphore(quarter.ratio),annual:excelAnnual(scheduled.quarters,attained,scheduled.weight),reportIds,evidenceStates});
     }
     const configurationIssues=weightFindings(catalog).includes(source.goalId)?['PESOS_META_DISTINTOS_100']:[];
     const programmed=rows.filter(r=>r.quarter.status!=='unprogrammed'),valid=configurationIssues.length===0&&programmed.length>0&&programmed.every(r=>r.quarter.general!==null);
     const contribution=valid?sumExact(programmed.map(r=>r.quarter.general!)):null;
     sources.push({...source,activities:rows,configurationIssues,contribution,annualWeightedCompliance:excelGoalAnnual(annualInputs),signal:semaphore(contribution)});
    }
    const selected=goal.mode==='source-only'?sources.find(s=>sourceKey(s)===sourceKey(goal.measurementSource!)):null;
    goals.push({id:goal.id,code:goal.code,title:goal.title,indicator:goal.indicator,lineId:goal.lineId,initiativeId:goal.initiativeId,mode:goal.mode,measurementSource:goal.measurementSource,sources,activityContribution:selected?.contribution??null,annualWeightedCompliance:selected?.annualWeightedCompliance??null,signal:semaphore(selected?.contribution??null),indicatorResult:null,consolidationStatus:goal.mode==='source-only'?'single-source-selected':'PENDING_SHARED_FORMULA'});goalCounts.set(goal.lineId,(goalCounts.get(goal.lineId)??0)+1);
   }
   return {year:p.year,period,version:config.version,formula:'general-20261211' as const,comparison:'excel2026-observed' as const,boundaries:'upper-provisional' as const,goals,uniqueGoalCount:goals.length,lines:config.lines.map(l=>({...l,goalCount:goalCounts.get(l.id)??0,percentage:null,reason:'FORMULA_LINEA_NO_RECUPERADA'})),institutionalPercentage:null,institutionalReason:'FORMULA_INSTITUCIONAL_NO_RECUPERADA'};
  });
 }
}
