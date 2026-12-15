// Temporary loopback harness over the EXISTING controllers/services and real SQL adapters.
// No general institutional writes, fake JWT, Graph credential, storage fallback or submission.
import {createServer} from 'node:http';import {createInterface} from 'node:readline';import {userInfo} from 'node:os';import {createHash} from 'node:crypto';import {fileURLToPath,pathToFileURL} from 'node:url';
import {loadEnv} from 'vite';import {HttpRequest} from '@azure/functions';
import {createLocalSqlUnitOfWork} from '../.local-build/composition/sql.js';
import {createApplicationHandlers} from '../.local-build/composition/queries.js';
import {FichaAuthorizationService} from '../.local-build/application/authorization/service.js';
import {ReportProgressService} from '../.local-build/application/reports/progress.js';
import {DurableDocumentReferenceRegistry} from '../.local-build/application/reports/documentRegistry.js';
import {ReportDocumentAccess} from '../.local-build/application/reports/documents.js';
import {verifyDocumentThroughBridge} from './document-graph-bridge.mjs';
import {validateDocumentReceipt,documentReceiptScope,documentReceiptJson} from '../.local-build/domain/documentReceipt.js';
import {reportTools} from '../.local-build/infrastructure/reportTools.js';
import {createEntraIdentityValidator} from '../.local-build/infrastructure/identity/validator.js';
import {assertLocalEnvironment} from '../.local-build/infrastructure/localOnly.js';
import {prepareServerIdentityConfiguration} from './institutional-readiness.mjs';
import {readDocumentJournal} from './document-journal.mjs';import {evidenceLibrary,graphApplication} from './sharepoint-development-profile.mjs';
import {documentTrialEnvironment} from './local-process-config.mjs';
const resourceScope=Object.freeze({user:'synthetic-document-trial-actor',ficha:'synthetic-document-trial-ficha',activity:'synthetic-document-trial-activity',report:'synthetic-document-trial-report',evidence:'synthetic-document-trial-evidence',period:'2027-Q1'});
const expectedBytes=Buffer.from('PAI Digital · archivo sintético sin información institucional · á 😀 漢字\n','utf8');
const clock={now:()=>new Date().toISOString()};
function reject(status,code){throw Object.assign(new Error('Operación de ensayo no confirmada.'),{status,publicCode:code});}
export function validateDocumentTrialLease(value,now=Date.now()){
 if(value?.recoveryReadOnly!==undefined&&value.recoveryReadOnly!==true)reject(403,'TRIAL_LEASE_REJECTED');
 if(!value||value.tenantId!==graphApplication.tenantId||!/^[a-f0-9-]{36}$/.test(value.objectId)||!Number.isFinite(Date.parse(value.validFrom))||!Number.isFinite(Date.parse(value.validUntil))||Date.parse(value.validFrom)>now||Date.parse(value.validUntil)<=now||Date.parse(value.validUntil)-Date.parse(value.validFrom)>31*60000)reject(403,'TRIAL_LEASE_REJECTED');return Object.freeze({...value});
}
function assertDocumentRuntime(){assertLocalEnvironment();if(userInfo().username.toLowerCase()!=='paipoc_test'||['PAI_L8E4_TRIAL','PAI_B6_READ_TRIAL','PAI_B9_DRAFT_TRIAL'].some(k=>process.env[k]))reject(403,'RESTRICTED_PROCESS_REQUIRED');}
export async function startDocumentApi(privateLease,{port=7071,work,validator,onEvent=()=>{},assertRuntime=assertDocumentRuntime,readReceipt=readDocumentJournal,identityConfiguration,verifyDocument=verifyDocumentThroughBridge}={}){
 assertRuntime();
 work??=createLocalSqlUnitOfWork(undefined,trace=>onEvent({stage:'DOCUMENT_SQL_TRANSPORT',operation:trace.stage,durationMs:trace.durationMs,result:trace.result,category:trace.category,technicalCode:trace.technicalCode}),failure=>onEvent({stage:'DOCUMENT_SQL_NATIVE',operation:failure.operation,technicalCode:failure.code,sqlNumber:failure.sqlNumber,sqlState:failure.sqlState}),{progress:true,formulation:true});
 const lease=validateDocumentTrialLease(privateLease);if(typeof lease.receipt!=='string'||!/^pai-document-trial-[a-f0-9-]{36}\.json$/.test(lease.receipt))reject(403,'DOCUMENT_RECEIPT_REQUIRED');
 const fixed=Object.freeze({...resourceScope,receipt:lease.receipt,reference:'trial:'+lease.receipt.slice(19,55)}),saved=await readReceipt(fixed.receipt);
 if(saved.verified!==true||saved.uploaded!==true||saved.cleanup===true||saved.siteId!==evidenceLibrary.siteId||saved.driveId!==evidenceLibrary.driveId||saved.sha256!==createHash('sha256').update(expectedBytes).digest('hex')||saved.sizeBytes!==expectedBytes.length||Date.now()-Date.parse(saved.proof?.verifiedAt)>15*60000)reject(409,'VERIFIED_DOCUMENT_REQUIRED');
 const document={format:'document-receipt-v1',reference:fixed.reference,siteId:saved.siteId,driveId:saved.driveId,itemId:saved.itemId,versionId:saved.versionId,reportId:fixed.report,actorId:fixed.user,period:fixed.period,target:{kind:'activity',activityId:fixed.activity},evidenceId:fixed.evidence,name:saved.expectedFileName,mediaType:'text/plain',sizeBytes:saved.sizeBytes,proof:saved.proof};validateDocumentReceipt(document);
 const config=identityConfiguration??prepareServerIdentityConfiguration(loadEnv('development',fileURLToPath(new URL('../../',import.meta.url)),'VITE_'));
 validator??=createEntraIdentityValidator(config,{clock});
 const permitted=()=>Date.now()>=Date.parse(lease.validFrom)&&Date.now()<Date.parse(lease.validUntil);
 const authorization=new FichaAuthorizationService(config.tenantId,clock,{isApplicable:(a,at)=>permitted()&&a.userId===fixed.user&&a.fichaId===fixed.ficha&&['poc:read','poc:edit-report'].includes(a.capability)&&a.enabled===true&&a.validFrom===lease.validFrom&&a.validUntil===lease.validUntil&&a.validFrom<=at&&at<a.validUntil});
 onEvent({stage:'DOCUMENT_API_SQL_START'});
 const initial=await work.runAtomic(c=>c.reports.findById(fixed.report));let auditSequence=initial?1:0,operationSequence=initial?1:0;
 const tools={...reportTools,id:kind=>kind==='report'?fixed.report:kind==='audit-event'?'synthetic-document-trial-audit-'+(++auditSequence):kind==='idempotency-record'?'synthetic-document-trial-op-'+(++operationSequence):reportTools.id(kind)};
 const handlers=createApplicationHandlers(validator,work,authorization,clock,tools),progress=new ReportProgressService(work,authorization,clock,tools),registry=new DurableDocumentReferenceRegistry(work,tools,{siteId:saved.siteId,driveId:saved.driveId});
 let enabled=true,writing=false;const activeTasks=new Set();
 const authorized=async req=>{if(!enabled||!permitted())reject(403,'TRIAL_EXPIRED');const identity=await validator.validateAuthorization(req.headers.authorization);if(identity.tenantId!==lease.tenantId||identity.objectId!==lease.objectId)reject(404,'NOT_FOUND');return identity;};
 const owned=async identity=>work.runAtomic(async c=>{const a=await c.activities.findById(fixed.activity);if(!a||a.fichaId!==fixed.ficha)reject(404,'NOT_FOUND');const decision=await authorization.requireAllowed(c,identity,fixed.ficha,'poc:read');if(decision.userId!==fixed.user)reject(404,'NOT_FOUND');return c.reports.findById(fixed.report);});
 const capability=async identity=>{const report=await owned(identity),binding=report?await registry.resolve(fixed.reference,fixed.report,fixed.user):null;return {marker:'DOCUMENT_SQL_TRIAL_V1',fichaId:fixed.ficha,activityId:fixed.activity,reportId:fixed.report,period:fixed.period,reportVersion:report?.version??null,associated:binding!==null,recoveryReadOnly:lease.recoveryReadOnly===true,document:{name:document.name,sizeBytes:document.sizeBytes,mediaType:document.mediaType,version:document.versionId,sha256:document.proof.sha256},uploadAlreadyCompleted:true,submissionEnabled:false};};
 const server=createServer((req,res)=>{
  const task=(async()=>{
   let status=500,ownsWrite=false;
   const send=(s,data)=>{status=s;const origin=req.headers.origin;res.writeHead(s,{'Content-Type':'application/json','Cache-Control':'no-store',...(origin==='http://localhost:5173'?{'Access-Control-Allow-Origin':origin,Vary:'Origin'}:{})});res.end(JSON.stringify(data));};
   try{
    if(!['127.0.0.1','::1','::ffff:127.0.0.1'].includes(req.socket.remoteAddress)||!['127.0.0.1:7071','localhost:7071'].includes(req.headers.host))reject(403,'LOOPBACK_REQUIRED');
    const url=new URL(req.url,'http://127.0.0.1:7071'),path=url.pathname;
    if(req.method==='GET'&&path==='/api/poc/health')return send(200,{status:'OK',trial:true});
    if(req.method==='OPTIONS'){if(req.headers.origin!=='http://localhost:5173'||!['POST','GET'].includes(req.headers['access-control-request-method']))reject(403,'ORIGIN_REJECTED');status=204;res.writeHead(204,{'Access-Control-Allow-Origin':'http://localhost:5173','Access-Control-Allow-Methods':'GET,POST','Access-Control-Allow-Headers':'Authorization,Content-Type,Idempotency-Key','Cache-Control':'no-store'});res.end();return;}
    const identity=await authorized(req);
    if(lease.recoveryReadOnly&&req.method!=='GET')reject(403,'DOCUMENT_RECOVERY_READ_ONLY');
    const capPath='/api/poc/reportes/'+fixed.report+'/document-trial',associatePath='/api/poc/reportes/'+fixed.report+'/evidencias/documento-del-ensayo';
    if(req.method==='GET'&&path===capPath&&url.search==='')return send(200,{data:await capability(identity)});
    let body='';for await(const chunk of req){body+=chunk.toString('utf8');if(Buffer.byteLength(body)>8192)reject(413,'BODY_TOO_LARGE');}
    if(req.method==='POST'){
     if(req.headers.origin!=='http://localhost:5173'||!/^application\/json(?:;\s*charset=utf-8)?$/i.test(req.headers['content-type']??''))reject(403,'TRIAL_ORIGIN_REQUIRED');
     if(writing)reject(409,'TRIAL_REQUEST_BUSY');writing=true;ownsWrite=true;
     const value=JSON.parse(body);
     if(path===associatePath&&req.headers['idempotency-key']==='document-trial:associate'&&url.search===''){
      if(Object.keys(value).sort().join(',')!=='base64,expectedVersion,mediaType,name,period'||value.base64!==expectedBytes.toString('base64')||value.name!==document.name||value.mediaType!=='text/plain'||value.period!==fixed.period||typeof value.expectedVersion!=='string')reject(400,'SYNTHETIC_FILE_REQUIRED');
      const access=new ReportDocumentAccess(work,authorization,identity,clock);const before=await access.requireScope({reportId:fixed.report,period:fixed.period,target:document.target},'poc:edit-report');
      const existing=await work.runAtomic(c=>c.formulation.findCommand(documentReceiptScope(fixed.reference)));
      if(!existing&&before.report.version!==value.expectedVersion)reject(409,'VERSION_CONFLICT');
      const record=existing?.result.documentReceipt??await verifyDocument();validateDocumentReceipt(record);
      if(documentReceiptJson({...document,proof:{...document.proof,verifiedAt:record.proof.verifiedAt}})!==documentReceiptJson(record))reject(409,'DOCUMENT_BINDING_CHANGED');
      if(req.aborted||res.destroyed||!enabled||!permitted())reject(409,'TRIAL_REQUEST_NOT_ACTIVE');
      const result=await progress.associateDocument(identity,fixed.report,{key:'document-trial:associate',expectedVersion:value.expectedVersion,period:fixed.period,evidence:{id:fixed.evidence,target:record.target,storageReference:fixed.reference,name:record.name,mediaType:record.mediaType,sizeBytes:record.sizeBytes}},record);
      return send(201,{data:{reportId:result.reportId,version:result.version,associated:true,verifiedDocument:true,submissionEnabled:false}});
     }
     if(path!=='/api/poc/actividades/'+fixed.activity+'/reportes'||req.headers['idempotency-key']!=='document-trial:create'||Object.keys(value).sort().join(',')!=='narrative,period,quantity'||value.period!==fixed.period||value.narrative!=='Synthetic document trial'||value.quantity!==null)reject(403,'TRIAL_WRITE_REJECTED');
    }
    const routes=[['GET',/^\/api\/poc\/fichas$/,'fichas'],['GET',/^\/api\/poc\/fichas\/([^/]+)$/,'ficha','fichaId'],['GET',/^\/api\/poc\/fichas\/([^/]+)\/actividades$/,'actividades','fichaId'],['GET',/^\/api\/poc\/fichas\/([^/]+)\/reportes$/,'reportes','fichaId'],['GET',/^\/api\/poc\/actividades\/([^/]+)\/metas$/,'metas','activityId'],['GET',/^\/api\/poc\/reportes\/([^/]+)\/historial$/,'historial','reportId'],['GET',/^\/api\/poc\/reportes\/([^/]+)\/evidencias$/,'listEvidence','reportId'],['GET',/^\/api\/poc\/reportes\/([^/]+)$/,'getReport','reportId'],['POST',/^\/api\/poc\/actividades\/([^/]+)\/reportes$/,'createReport','activityId']];
    const route=routes.find(([method,pattern])=>method===req.method&&pattern.test(path));if(!route)reject(404,'NOT_FOUND');
    const match=path.match(route[1]),params=route[3]?{[route[3]]:match[1]}:{};
    const response=await handlers[route[2]](new HttpRequest({method:req.method,url:url.href,params,headers:Object.fromEntries(Object.entries(req.headers).filter(([,v])=>typeof v==='string')),...(req.method==='POST'?{body:{string:body}}:{})}));
    return send(response.status??200,response.jsonBody??{});
   }catch(error){const code=error?.code,statusCode=error?.status??(error?.name==='AuthenticationError'?401:['ACCESS_DENIED','NOT_FOUND'].includes(code)?404:['VERSION_CONFLICT','DUPLICATE','INCOMPATIBLE_STATE'].includes(code)?409:error instanceof SyntaxError?400:500);return send(statusCode,{error:{code:error?.publicCode??(statusCode===401?'UNAUTHENTICATED':statusCode===404?'NOT_FOUND':statusCode===409?'CONFLICT':statusCode===400?'INVALID_REQUEST':'DOCUMENT_TRIAL_FAILED')}});}
   finally{if(ownsWrite)writing=false;try{onEvent({stage:'DOCUMENT_TRIAL_HTTP',method:req.method,status});}catch{}}
  })();activeTasks.add(task);void task.finally(()=>{activeTasks.delete(task);});
 });
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(port,'127.0.0.1',resolve);});
 return {close:async()=>{enabled=false;server.closeIdleConnections();await new Promise(resolve=>server.close(resolve));await Promise.allSettled([...activeTasks]);},server};
}
async function main(){let handle;const emit=e=>console.log(JSON.stringify({observedUtc:new Date().toISOString(),...e}));const lines=createInterface({input:process.stdin,crlfDelay:Infinity});try{for await(const raw of lines){if(!handle){const lease=JSON.parse(raw);handle=await startDocumentApi(lease,{onEvent:emit});emit({status:'OK',stage:'DOCUMENT_API_READY',adapter:'SqlUnitOfWork',loopback:true,submissionEnabled:false});}else if(JSON.parse(raw).kind==='stop'){break;}else throw Error();}}catch(error){const known=['SQL_CONNECT_FAILED','SQL_SCHEMA_INCOMPATIBLE','SQL_PROGRESS_ACCESS_DENIED','SQL_QUERY_FAILED','SQL_CODEC_INVALID','RESTRICTED_PROCESS_REQUIRED','TRIAL_LEASE_REJECTED','DOCUMENT_RECEIPT_REQUIRED','VERIFIED_DOCUMENT_REQUIRED','SPA_CONFIGURATION_REQUIRED'];const candidate=error?.publicCode??error?.code??error?.message;emit({status:'FAILED',stage:'DOCUMENT_API_START',category:known.includes(candidate)?candidate:'DOCUMENT_API_NOT_READY'});process.exitCode=1;}finally{await handle?.close();lines.close();}}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){Object.assign(process.env,documentTrialEnvironment());await main();}
