// Targeted SELECT/rollback diagnostic for the observed second-connection failure.
// No Entra/Graph credentials, repository writes, timeouts changes or automatic retries.
import {createRequire} from 'node:module';
import {userInfo,freemem,totalmem} from 'node:os';
import {pathToFileURL} from 'node:url';
import {LocalOdbcTransport} from '../.local-build/infrastructure/sql/odbc.js';
import {checkReadOnlySession} from './check-b9-sql-session.mjs';
import {documentTrialEnvironment} from './local-process-config.mjs';
const allowed=['ETIMEOUT','ETIMEDOUT','ESOCKET','ELOGIN','HYT00','HYT01','08001','08003','28000','IM002',258,18456,18452,-2];
export function pilotConnectionError(error){
 const candidate=error?.code??error?.number;
 const knownState=typeof error?.message==='string'?['HYT00','HYT01','08001','08003','28000','IM002'].find(code=>error.message.includes(code)):undefined;
 return {technicalCode:allowed.includes(candidate)?candidate:null,sqlState:knownState??null,errorClass:['ConnectionError','RequestError','Error'].includes(error?.name)?error.name:'NativeConnectionFailure'};
}
async function main(){
 try{
  if(process.argv.length!==3||process.argv[2]!=='--check'||process.platform!=='win32'||userInfo().username.toLowerCase()!=='paipoc_test')throw Error();
  Object.assign(process.env,documentTrialEnvironment());
  const driver=createRequire(import.meta.url)('mssql/msnodesqlv8.js');
  const diagnostic=Object.assign(Object.create(driver),{ConnectionPool:class extends driver.ConnectionPool{async connect(){try{return await super.connect();}catch(error){console.log(JSON.stringify({observedUtc:new Date().toISOString(),stage:'PILOT_NATIVE_CONNECT_FAILURE',...pilotConnectionError(error),freePhysicalBytes:freemem(),totalPhysicalBytes:totalmem()}));throw error;}}}});
  for(let sequence=1;sequence<=3;sequence++){
   const traces=[],transport=new LocalOdbcTransport({loadDriver:async()=>diagnostic,trace:true,onTrace:record=>{traces.push(record);console.log(JSON.stringify({observedUtc:new Date().toISOString(),stage:'PILOT_CONNECTION_SEQUENCE',sequence,operation:record.stage,result:record.result,durationMs:record.durationMs,technicalCode:record.technicalCode??null,freePhysicalBytes:freemem()}));}});
   const result=await checkReadOnlySession(transport,traces);
   console.log(JSON.stringify({stage:'PILOT_CONNECTION_RESULT',sequence,status:result.status,identityAndTargetVerified:result.identityAndTargetVerified,rollbackSucceeded:result.rollbackSucceeded,closeSucceeded:result.closeSucceeded,commitAttempts:result.commitAttempts,writes:0}));
   if(result.status!=='OK'){process.exitCode=1;return;}
  }
 }catch{console.log(JSON.stringify({status:'FAILED',stage:'PILOT_CONNECTION_DIAGNOSTIC',category:'READ_ONLY_CHECK_NOT_CONFIRMED',writes:0}));process.exitCode=1;}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await main();
