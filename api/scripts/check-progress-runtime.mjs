// Read-only repository capability check. Requires the real restricted Windows account.
import {userInfo} from 'node:os';
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import {LocalOdbcTransport} from '../.local-build/infrastructure/sql/odbc.js';
import {createLocalSqlUnitOfWork} from '../.local-build/composition/sql.js';
import {checkReadOnlySession} from './check-b9-sql-session.mjs';
export async function progressReadCheck(transport){
  const work=createLocalSqlUnitOfWork(transport,undefined,undefined,{progress:'when-compatible'});
  return work.runAtomic(async c=>{
    if(!c.progress)throw new Error('PROGRESS_NOT_AVAILABLE');
    const goals=await c.progress.listGoals('diagnostic-no-data');
    const evidence=await c.progress.listEvidence('diagnostic-no-data');
    const submission=await c.progress.findSubmission('diagnostic-no-data');
    return {status:'OK',stage:'PROGRESS_READ_ONLY',adapter:'SqlUnitOfWork',progressEnabled:true,goalRows:goals.length,evidenceRows:evidence.length,submissionFound:submission!==null,writes:0};
  });
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  try{
    if(process.argv[2]!=='--check'||userInfo().username.toLowerCase()!=='paipoc_test')throw new Error();
    const load=createRequire(import.meta.url),traces=[];
    const transport=new LocalOdbcTransport({loadDriver:async()=>load('mssql/msnodesqlv8.js'),trace:true,onTrace:r=>traces.push(r)});
    const identity=await checkReadOnlySession(transport,traces);if(identity.status!=='OK')throw new Error();
    console.log(JSON.stringify({...await progressReadCheck(transport),restrictedSqlIdentityVerified:true}));
  }catch(error){console.log(JSON.stringify({status:'FAILED',stage:'PROGRESS_READ_ONLY',category:['SQL_CONNECT_FAILED','SQL_BEGIN_FAILED','SQL_QUERY_FAILED','SQL_CLOSE_FAILED'].includes(error?.code)?error.code:'PROGRESS_CHECK_NOT_CONFIRMED',writes:0}));process.exitCode=1;}
}
