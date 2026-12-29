// Transactional test double ONLY. Never imported by composition, host or frontend.
import {randomUUID} from 'node:crypto';
import {createState,copy} from '../../.local-build/infrastructure/memory/state.js';
import {MemorySession} from '../../.local-build/infrastructure/memory/session.js';
import {createTransactionContext} from '../../.local-build/infrastructure/memory/repositories.js';
import {validatePortfolio} from '../../.local-build/domain/portfolio.js';
import {VersionConflictError,DuplicateError} from '../../.local-build/domain/errors.js';
import {fixtures} from './memory.mjs';
export function autonomyFixture(){
 const f=fixtures();let at='2026-12-17T14:00:00.000Z';
 const config={approvalReference:'a'.repeat(64),tenantId:f.seed.users[0].tenantId,namespace:'autotest',years:[2027],validFrom:'2026-12-17T12:00:00.000Z',validUntil:'2026-12-18T18:00:00.000Z',administrators:[{userId:f.alpha,objectId:f.seed.users[0].directoryObjectId,dependencyIds:[f.seed.dependencies[0].id]}],managers:[{userId:f.beta,objectId:f.seed.users[1].directoryObjectId}],earlyReporting:{approvalReference:'b'.repeat(64),periods:['2027-Q1','2027-Q2','2027-Q3','2027-Q4']}};
 const admin={tenantId:config.tenantId,objectId:config.administrators[0].objectId,expiresAt:'2026-12-18T18:00:00.000Z'},manager={...admin,objectId:config.managers[0].objectId};
 let state=createState(f.seed);state.scopes=new Map();state.localPortfolios=new Map();let tail=Promise.resolve(),fail=null;
 const work={runAtomic:async callback=>{
  const prior=tail;let release;tail=new Promise(r=>release=r);await prior;
  const draft=copy(state),session=new MemorySession(draft,()=>randomUUID()),base=createTransactionContext(session);
  const next=row=>({...copy(row),version:session.nextVersion()}),guard=()=>{if(fail){const message=fail;fail=null;throw Error(message);}};
  const c={...base,autonomy:{dependencyExists:async id=>draft.dependencies.has(id),getScope:async id=>copy(draft.scopes.get(id)??null),createFicha:async row=>{if(draft.fichas.has(row.id))throw new DuplicateError();const result=next(row);draft.fichas.set(row.id,result);return copy(result);},createScope:async row=>{guard();const result=next(row);draft.scopes.set(row.fichaId,result);return copy(result);},createAssignment:async row=>{guard();if(draft.assignments.has(row.id))throw new DuplicateError();draft.assignments.set(row.id,next(row));},findApproval:async id=>copy([...draft.planningCommands.values()].map(x=>x.result.assignmentApproval).find(x=>x?.proposalId===id)??null)},formulation:{...base.formulation,getPortfolio:async(year,id)=>id?copy(draft.localPortfolios.get(id+'|'+year)??null):base.formulation.getPortfolio(year),savePortfolio:async(value,expected,id)=>{if(!id)return base.formulation.savePortfolio(value,expected);guard();const {history,...input}=value;validatePortfolio(input);const key=id+'|'+value.year,before=draft.localPortfolios.get(key);if((before?.version??null)!==expected)throw new VersionConflictError();const result=next(value);draft.localPortfolios.set(key,result);return copy(result);}}};
  try{const result=await callback(c);await session.finish();state=draft;return copy(result);}finally{session.close();release();}
 }};
 return {f,config,admin,manager,work,clock:{now:()=>at},time:v=>at=v,failNext:()=>fail='INJECTED_TRANSACTION_FAILURE',snapshot:()=>copy(state)};
}
