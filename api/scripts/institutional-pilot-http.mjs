// Approved local pilot host: existing controllers + native SQL only. No fixtures or demo imports.
import {createServer} from 'node:http';
import {createHash} from 'node:crypto';
import {createInterface} from 'node:readline';
import {userInfo,freemem,totalmem} from 'node:os';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {HttpRequest} from '@azure/functions';
import {loadEnv} from 'vite';
import {createInstitutionalPilot} from '../.local-build/composition/institutionalPilot.js';
import {createEntraIdentityValidator} from '../.local-build/infrastructure/identity/validator.js';
import {prepareServerIdentityConfiguration} from './institutional-readiness.mjs';
import {documentTrialEnvironment} from './local-process-config.mjs';
import {assertLocalSqlEnvironment} from '../.local-build/infrastructure/sql/odbc.js';
import {GraphClientCredentials} from '../.local-build/infrastructure/documents/graphAuthentication.js';
import {GraphDocumentStore,boundedGraphRequest} from '../.local-build/infrastructure/documents/graphStore.js';
import {createPilotDocumentVerifier} from './pilot-document-verifier.mjs';
import {DurableDocumentReferenceRegistry} from '../.local-build/application/reports/documentRegistry.js';
import {createLocalSqlUnitOfWork} from '../.local-build/composition/sql.js';
import {reportTools} from '../.local-build/infrastructure/reportTools.js';
import {evidenceLibrary,graphApplication} from './sharepoint-development-profile.mjs';
import {diagnosePilotWork} from './pilot-work-diagnostics.mjs';
const clock={now:()=>new Date().toISOString()};
export async function startInstitutionalPilotHost(pilot,{port=7071,mode='institutional-pilot'}={}){
 const server=createServer(async(req,res)=>{
  const send=(status,data,headers={})=>{res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store',...(req.headers.origin==='http://localhost:5173'?{'Access-Control-Allow-Origin':req.headers.origin,Vary:'Origin'}:{}),...headers});res.end(data===undefined?undefined:JSON.stringify(data));};
  try{
   if(!['127.0.0.1','::1','::ffff:127.0.0.1'].includes(req.socket.remoteAddress)||!['127.0.0.1:'+port,'localhost:'+port].includes(req.headers.host))return send(403,{error:{code:'LOOPBACK_REQUIRED'}});
   if(req.method==='GET'&&req.url==='/api/poc/health')return send(200,{status:'OK',mode,submissionEnabled:false});
   if(req.method==='OPTIONS')return req.headers.origin==='http://localhost:5173'&&['GET','POST','PATCH'].includes(req.headers['access-control-request-method'])?send(204,undefined,{'Access-Control-Allow-Methods':'GET,POST,PATCH','Access-Control-Allow-Headers':'Authorization,Content-Type,Idempotency-Key'}):send(403,{error:{code:'ORIGIN_REJECTED'}});
   if(req.method!=='GET'&&req.headers.origin!=='http://localhost:5173')return send(403,{error:{code:'ORIGIN_REJECTED'}});
   const limit=req.method==='POST'&&/^\/api\/poc\/reportes\/[A-Za-z0-9._-]+\/documentos(?:\/recuperar)?$/.test(req.url)?6*1024*1024:16384;
   const chunks=[];let size=0;for await(const chunk of req){size+=chunk.byteLength;if(size>limit)return send(413,{error:{code:'BODY_TOO_LARGE'}});chunks.push(chunk);}
   const result=await pilot.handle(new HttpRequest({method:req.method,url:'http://127.0.0.1:'+port+req.url,headers:Object.fromEntries(Object.entries(req.headers).filter(([,v])=>typeof v==='string')),...(size?{body:{bytes:Buffer.concat(chunks)}}:{})}));
   send(result.status??200,result.jsonBody);
  }catch{send(500,{error:{code:'PILOT_OPERATION_NOT_CONFIRMED'}});}
 });
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(port,'127.0.0.1',resolve);});
 return {close:async()=>{server.closeIdleConnections();await new Promise(resolve=>server.close(resolve));}};
}
async function main(){
 let host,credentials;const lines=createInterface({input:process.stdin,crlfDelay:Infinity});
 try{
  if(process.argv.length!==3||process.argv[2]!=='--approved-private-stdin'||process.stdin.isTTY||userInfo().username.toLowerCase()!=='paipoc_test')throw Error();
  Object.assign(process.env,documentTrialEnvironment());assertLocalSqlEnvironment(process.env);
  const iterator=lines[Symbol.asyncIterator]();let raw=(await iterator.next()).value;if(typeof raw!=='string'||Buffer.byteLength(raw)>32768)throw Error();
  const envelope=JSON.parse(raw);raw='';
  if(envelope.approved!==true||!envelope.configuration||Object.keys(envelope).some(k=>!['approved','configuration','graphSecret'].includes(k)))throw Error();
  const configuration=prepareServerIdentityConfiguration(loadEnv('development',fileURLToPath(new URL('../../',import.meta.url)),'VITE_'));
  if(envelope.configuration.tenantId!==configuration.tenantId)throw Error();
  const identity=createEntraIdentityValidator(configuration,{clock}),emit=event=>console.log(JSON.stringify({observedUtc:new Date().toISOString(),...event}));
  const work=diagnosePilotWork(createLocalSqlUnitOfWork(undefined,record=>emit({stage:'PILOT_SQL_TRANSPORT',operation:record.stage,result:record.result,durationMs:record.durationMs,category:record.category??null,technicalCode:record.technicalCode??null}),failure=>emit({stage:'PILOT_SQL_NATIVE',...failure,freePhysicalBytes:freemem(),totalPhysicalBytes:totalmem()}),{progress:true,formulation:true}),emit);
  let verifier,uploads;
  if(typeof envelope.graphSecret==='string'&&envelope.graphSecret){const bytes=Buffer.from(envelope.graphSecret,'utf8');credentials=new GraphClientCredentials(graphApplication,bytes);bytes.fill(0);delete envelope.graphSecret;await credentials.acquire();
   const request=boundedGraphRequest();
   const rootResponse=await request('https://graph.microsoft.com/v1.0/drives/'+encodeURIComponent(evidenceLibrary.driveId)+'/root?$select=id',{method:'GET',redirect:'manual',headers:{Authorization:'Bearer '+await credentials.acquire()}});
   if(rootResponse.status!==200)throw Error();const root=await rootResponse.json();if(typeof root?.id!=='string'||!/^[A-Za-z0-9!.,_-]{1,256}$/.test(root.id))throw Error();
   const library={siteId:evidenceLibrary.siteId,driveId:evidenceLibrary.driveId,uploadFolderId:root.id,downloadHosts:[evidenceLibrary.hostname],maxBytes:4*1024*1024,mediaTypes:['application/pdf','image/png','image/jpeg','text/plain']};
   verifier=(_identity,access)=>{
    const registry=new DurableDocumentReferenceRegistry(work,reportTools,library,async(receipt,actorId)=>access.authorize({reportId:receipt.reportId,actorId,period:receipt.period,target:receipt.target,operation:'read'}));
    return createPilotDocumentVerifier(library,new GraphDocumentStore(library,{request,acquireGraphToken:()=>credentials.acquire(),registry,access,uploadsAuthorized:false}),clock);
   };
   if(envelope.configuration.documentUploadsAuthorized===true)uploads={library,hashBytes:bytes=>createHash('sha256').update(bytes).digest('hex'),createWriter:(access,registry,onUploadIntent)=>new GraphDocumentStore(library,{request,acquireGraphToken:()=>credentials.acquire(),registry,access,uploadsAuthorized:true,uploadMode:'single-request',onUploadIntent}),createVerifier:writer=>createPilotDocumentVerifier(library,writer,clock)};
  }
  const pilot=createInstitutionalPilot(envelope.configuration,{identity,clock,work,...(verifier?{verifier}:{}),...(uploads?{uploads}:{})});delete envelope.configuration;
  await pilot.preflight();host=await startInstitutionalPilotHost(pilot);
  console.log(JSON.stringify({status:'OK',stage:'INSTITUTIONAL_PILOT_READY',adapter:'SqlUnitOfWork',institutionalAuthentication:true,documentReadVerification:Boolean(verifier),uploadsEnabled:Boolean(uploads),submissionEnabled:false}));
  for await(const line of { [Symbol.asyncIterator]:()=>iterator }){if(line==='stop')break;throw Error();}
 }catch{console.log(JSON.stringify({status:'FAILED',stage:'INSTITUTIONAL_PILOT_START',category:'PILOT_PRECONDITIONS_NOT_CONFIRMED',personalIdentifiersDisplayed:false}));process.exitCode=1;}
 finally{await host?.close();credentials?.dispose();lines.close();}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await main();
