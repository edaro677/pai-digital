// Operator read-only capability check, never an HTTP handler or a role/assignment grant.
import {userInfo} from 'node:os';
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import {LocalOdbcTransport} from '../.local-build/infrastructure/sql/odbc.js';
import {createLocalSqlUnitOfWork} from '../.local-build/composition/sql.js';
import {checkReadOnlySession} from './check-b9-sql-session.mjs';
export async function planningReadCheck(transport){
 const work=createLocalSqlUnitOfWork(transport,undefined,undefined,{progress:true,formulation:true});
 return work.runAtomic(async c=>{
  if(!c.formulation||!c.progress)throw Error('PLANNING_CAPABILITY_UNAVAILABLE');
  const catalog=await c.formulation.getCatalog('diagnostic-no-data',2027),portfolio=await c.formulation.getPortfolio(2027),review=await c.formulation.getReview('diagnostic-no-data'),details=await c.formulation.getReportDetail('diagnostic-no-data');
  const goals=await c.progress.listGoals('diagnostic-no-data'),evidence=await c.progress.listEvidence('diagnostic-no-data'),submission=await c.progress.findSubmission('diagnostic-no-data');
  return {status:'OK',stage:'PLANNING_READ_ONLY',adapter:'SqlUnitOfWork',progressEnabled:true,formulationEnabled:true,catalogFound:catalog!==null,portfolioFound:portfolio!==null,reviewFound:review!==null,detailsFound:details!==null,goalRows:goals.length,evidenceRows:evidence.length,submissionFound:submission!==null,writes:0};
 });
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 try{
  if(process.argv[2]!=='--check'||userInfo().username.toLowerCase()!=='paipoc_test')throw Error();
  const load=createRequire(import.meta.url),traces=[],transport=new LocalOdbcTransport({loadDriver:async()=>load('mssql/msnodesqlv8.js'),trace:true,onTrace:r=>traces.push(r)});
  if((await checkReadOnlySession(transport,traces)).status!=='OK')throw Error();
  console.log(JSON.stringify({...await planningReadCheck(transport),restrictedSqlIdentityVerified:true}));
 }catch(error){console.log(JSON.stringify({status:'FAILED',stage:'PLANNING_READ_ONLY',category:['SQL_CONNECT_FAILED','SQL_BEGIN_FAILED','SQL_QUERY_FAILED','SQL_CLOSE_FAILED','SQL_PROGRESS_ACCESS_DENIED','SQL_SCHEMA_INCOMPATIBLE'].includes(error?.code)?error.code:'PLANNING_CHECK_NOT_CONFIRMED',writes:0}));process.exitCode=1;}
}
