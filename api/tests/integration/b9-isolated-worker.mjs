// Explicit disposable-only real SQL worker. Never imported by HTTP or ordinary tests.
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {SqlSessionRunner} from '../../.local-build/infrastructure/sql/session.js';
import {LocalOdbcTransport} from '../../.local-build/infrastructure/sql/odbc.js';
import {SqlUnitOfWork} from '../../.local-build/infrastructure/sql/unitOfWork.js';
import {createApplicationHandlers} from '../../.local-build/composition/queries.js';
import {FichaAuthorizationService} from '../../.local-build/application/authorization/service.js';
import {reportTools} from '../../.local-build/infrastructure/reportTools.js';
import {draftScope as p} from '../../.local-build/composition/localDraftTrial.js';
import {HttpRequest} from '@azure/functions';
const database='pai_poc_b9_draft_test';
let stage='INPUT',technical=null;
try{
 if(process.argv.length!==3||process.argv[2]!=='--run')throw new Error();
 const input=JSON.parse(readFileSync(0,'utf8'));
 if(input.database!==database||!/^\w{32}$/.test(input.owner)||!['create','update','replay','rollback'].includes(input.phase))throw new Error();
 const require=createRequire(import.meta.url),driver=require('mssql/msnodesqlv8.js');
 class IsolatedPool extends driver.ConnectionPool{
  constructor(){super({server:'lpc:.\\PAIPOC',database,driver:'ODBC Driver 17 for SQL Server',connectionString:'Driver={ODBC Driver 17 for SQL Server};Server=lpc:.\\PAIPOC;Database='+database+';Trusted_Connection=Yes;Encrypt=Yes;TrustServerCertificate=Yes;APP=PAI-B9-Isolated;',connectionTimeout:10000,requestTimeout:10000,options:{trustedConnection:true,encrypt:true,trustServerCertificate:true,useUTC:true},pool:{max:1,min:0,idleTimeoutMillis:1000,acquireTimeoutMillis:10000}});}
  async connect(){await super.connect();const r=await new driver.Request(this).input('owner',driver.NVarChar(128),input.owner).query("SELECT CASE WHEN DB_NAME()='pai_poc_b9_draft_test' AND CONVERT(nvarchar(128),SERVERPROPERTY('InstanceName'))='PAIPOC' AND CONVERT(varchar(30),CONNECTIONPROPERTY('net_transport'))='Shared memory' AND EXISTS(SELECT 1 FROM sys.extended_properties WHERE class=0 AND name='pai.b9.owner' AND CONVERT(nvarchar(128),value)=@owner) THEN 1 ELSE 0 END AS owned;");if(r.recordset?.[0]?.owned!==1){await this.close();throw new Error();}return this;}
 }
 const OriginalRequest=driver.Request;
 class DiagnosticRequest extends OriginalRequest{async query(text){try{return await super.query(text);}catch(e){technical={code:typeof e.code==='string'?e.code:null,number:Number.isInteger(e.number)?e.number:null};throw e;}}}
 const transport=new LocalOdbcTransport({loadDriver:async()=>({...driver,ConnectionPool:IsolatedPool,Request:DiagnosticRequest})});
 const work=new SqlUnitOfWork(new SqlSessionRunner(transport));
 const clock={now:()=>new Date().toISOString()};
 const principal={tenantId:p.tenantId,objectId:'33333333-3333-4333-8333-333333333333',clientId:'44444444-4444-4444-8444-444444444444',audience:p.audience,scopes:['access_as_user']};
 const authorization=new FichaAuthorizationService(p.tenantId,clock,{isApplicable:(a,at)=>a.userId===p.userId&&a.fichaId===p.fichaId&&a.enabled&&a.validFrom<at&&at<a.validUntil});
 const handlers=createApplicationHandlers({validateAuthorization:async()=>principal},work,authorization,clock,reportTools);
 const request=(method,id,body,key)=>new HttpRequest({method,url:'http://localhost/api/poc/isolated',params:method==='POST'?{activityId:id}:{reportId:id},headers:{...(method==='GET'?{}:{'content-type':'application/json','idempotency-key':key})},...(body?{body:{string:JSON.stringify(body)}}:{})});
 const create=()=>handlers.createReport(request('POST',p.activityId,{period:p.period,...p.create},p.createKey));
 let result;
 if(input.phase==='create'){stage='CREATE';result=await create();if(result.status!==201)throw new Error();const repeated=await create();if(JSON.stringify(repeated.jsonBody)!==JSON.stringify(result.jsonBody))throw new Error();}
 if(input.phase==='update'){stage='UPDATE';result=await handlers.updateReport(request('PATCH',input.reportId,{expectedVersion:input.v1,...p.update},p.updateKey));if(result.status!==200)throw new Error();const replay=await handlers.updateReport(request('PATCH',input.reportId,{expectedVersion:input.v1,...p.update},p.updateKey));if(JSON.stringify(replay.jsonBody)!==JSON.stringify(result.jsonBody))throw new Error();const stale=await handlers.updateReport(request('PATCH',input.reportId,{expectedVersion:input.v1,...p.update},p.staleKey));if(stale.status!==409)throw new Error();}
 if(input.phase==='replay'){stage='INDEPENDENT_RECOVERY';const old=await create();if(old.status!==201||old.jsonBody.data.version!==input.v1)throw new Error();result=await handlers.getReport(request('GET',input.reportId));if(result.status!==200||result.jsonBody.data.version!==input.v2||result.jsonBody.data.quantity!==p.update.quantity)throw new Error();}
 if(input.phase==='rollback'){stage='ROLLBACK';let rejected=false;try{await work.runAtomic(async c=>{await c.reports.update(input.reportId,input.v2,{quantity:p.update.quantity,narrative:'ROLLED_BACK_B9',state:'poc-draft',updatedBy:p.userId,updatedAt:clock.now()});throw new Error('CONTROLLED_TERMINAL');});}catch{rejected=true;}result=await handlers.getReport(request('GET',input.reportId));if(!rejected||result.status!==200||result.jsonBody.data.version!==input.v2||result.jsonBody.data.narrative!==p.update.narrative)throw new Error();}
 process.stdout.write(JSON.stringify({status:'OK',stage,receipt:result.jsonBody.data}));
}catch(e){process.stdout.write(JSON.stringify({status:'FAILED',stage,category:typeof e.code==='string'?e.code:'ISOLATED_SQL_FAILED',technical}));process.exitCode=1;}
