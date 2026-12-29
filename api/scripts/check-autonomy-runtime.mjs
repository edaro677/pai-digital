// Restricted Windows identity, read-only new SQL repositories; never provisions functional data.
import {userInfo} from 'node:os';
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import {LocalOdbcTransport} from '../.local-build/infrastructure/sql/odbc.js';
import {createLocalSqlUnitOfWork} from '../.local-build/composition/sql.js';
import {checkReadOnlySession} from './check-b9-sql-session.mjs';
import {documentTrialEnvironment} from './local-process-config.mjs';
export async function checkAutonomyRead(transport){
 const work=createLocalSqlUnitOfWork(transport,undefined,undefined,{progress:true,formulation:true,autonomy:true});
 return work.runAtomic(async c=>{
  if(!c.autonomy||!c.formulation||!c.progress)throw Error();
  const scope=await c.autonomy.getScope('autonomy-diagnostic-no-data'),portfolio=await c.formulation.getPortfolio(2027,'autonomy-diagnostic-no-data'),catalog=await c.formulation.getCatalog('autonomy-diagnostic-no-data',2027);
  return {status:'OK',stage:'AUTONOMY_READ_ONLY',adapter:'SqlUnitOfWork',scopeFound:scope!==null,portfolioFound:portfolio!==null,catalogFound:catalog!==null,writes:0};
 });
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){try{
 if(process.argv.length!==3||process.argv[2]!=='--check'||userInfo().username.toLowerCase()!=='paipoc_test')throw Error();
 Object.assign(process.env,documentTrialEnvironment());
 const load=createRequire(import.meta.url),traces=[],transport=new LocalOdbcTransport({loadDriver:async()=>load('mssql/msnodesqlv8.js'),trace:true,onTrace:r=>traces.push(r)});
 if((await checkReadOnlySession(transport,traces)).status!=='OK')throw Error();
 console.log(JSON.stringify({...await checkAutonomyRead(transport),restrictedSqlIdentityVerified:true}));
}catch(error){console.log(JSON.stringify({status:'FAILED',stage:'AUTONOMY_READ_ONLY',category:['SQL_CONNECT_FAILED','SQL_QUERY_FAILED','SQL_SCHEMA_INCOMPATIBLE','SQL_PROGRESS_ACCESS_DENIED'].includes(error?.code)?error.code:'RESTRICTED_READ_NOT_CONFIRMED',writes:0}));process.exitCode=1;}}
