import {sanitizeWorkError} from '../.local-build/infrastructure/sql/errors.js';

const methods={
 users:['findById','findByIdentity','setEnabled'],assignments:['findById','listByUser','listByUserAndFicha','setEnabled'],
 fichas:['findById','findByIds'],activities:['create','update','findById','listByFicha'],
 reports:['findById','findByActivityAndPeriod','create','update'],audit:['listByReport','findById','append'],
 idempotency:['findByScope','reserve','complete'],progress:['listGoals','listEvidence','findSubmission','addEvidence','submit'],
 formulation:['getPortfolio','savePortfolio','getReportDetail','saveReportDetail','getCatalog','forActivity','saveCatalog','getReview','saveReview','findCommand','listAssignmentProposals','completeCommand']
};
/** Trusted local diagnostics only: no arguments, results, identities or native messages. */
export function diagnosePilotWork(work,emit){
 const notify=event=>{try{emit(event);}catch{/* Diagnostics cannot change transaction outcomes. */}};
 let sequence=0;
 return {runAtomic:callback=>{
  const transaction=++sequence;
  return work.runAtomic(async context=>{
   const wrapped={...context};
   for(const [repository,names] of Object.entries(methods)){
    const original=context[repository];if(!original)continue;
    wrapped[repository]=Object.freeze(Object.fromEntries(names.filter(name=>typeof original[name]==='function').map(name=>[name,async(...args)=>{
     try{const result=await original[name](...args);notify({stage:'PILOT_REPOSITORY',transaction,operation:repository+'.'+name,result:'ok'});return result;}
     catch(error){notify({stage:'PILOT_REPOSITORY',transaction,operation:repository+'.'+name,result:'failed',category:sanitizeWorkError(error).code});throw error;}
    }])));
   }
   return callback(Object.freeze(wrapped));
  }).catch(error=>{notify({stage:'PILOT_UOW_REJECTED',transaction,category:sanitizeWorkError(error).code});throw error;});
 }};
}
