// Private approved stdin only. Never starts on import, HTTP input, default flags or the old pilot.
import {createInterface} from 'node:readline';
import {userInfo} from 'node:os';
import {pathToFileURL} from 'node:url';
import {createHash} from 'node:crypto';
import {createFormulationAutonomy} from '../.local-build/composition/formulationAutonomy.js';
import {validateConfiguration} from '../.local-build/infrastructure/identity/config.js';
import {createEntraIdentityValidator} from '../.local-build/infrastructure/identity/validator.js';
import {GraphClientCredentials} from '../.local-build/infrastructure/documents/graphAuthentication.js';
import {GraphDocumentStore,boundedGraphRequest} from '../.local-build/infrastructure/documents/graphStore.js';
import {DurableDocumentReferenceRegistry} from '../.local-build/application/reports/documentRegistry.js';
import {createLocalSqlUnitOfWork} from '../.local-build/composition/sql.js';
import {reportTools} from '../.local-build/infrastructure/reportTools.js';
import {createPilotDocumentVerifier} from './pilot-document-verifier.mjs';
import {documentTrialEnvironment} from './local-process-config.mjs';
import {evidenceLibrary,graphApplication} from './sharepoint-development-profile.mjs';
import {startInstitutionalPilotHost} from './institutional-pilot-http.mjs';
export async function runApprovedAutonomy(){
 const lines=createInterface({input:process.stdin,crlfDelay:Infinity});let host,credentials;
 try{
  if(process.stdin.isTTY||userInfo().username.toLowerCase()!=='paipoc_test')throw Error();
  Object.assign(process.env,documentTrialEnvironment());
  const iterator=lines[Symbol.asyncIterator]();let raw=(await iterator.next()).value;
  if(typeof raw!=='string'||Buffer.byteLength(raw)>65536)throw Error();const envelope=JSON.parse(raw);raw='';
  if(envelope.approved!==true||!envelope.configuration||!envelope.identityConfiguration||Object.keys(envelope).some(k=>!['approved','configuration','identityConfiguration','graphSecret','documentUploadsApproved'].includes(k)))throw Error();
  const identityConfiguration=validateConfiguration(envelope.identityConfiguration);
  if(identityConfiguration.tenantId!==envelope.configuration.tenantId)throw Error();
  const clock={now:()=>new Date().toISOString()},identity=createEntraIdentityValidator(identityConfiguration,{clock});
  const work=createLocalSqlUnitOfWork(undefined,undefined,undefined,{progress:true,formulation:true,autonomy:true});
  let uploads,verifier;
  if(typeof envelope.graphSecret==='string'&&envelope.graphSecret){
   const bytes=Buffer.from(envelope.graphSecret,'utf8');credentials=new GraphClientCredentials(graphApplication,bytes);bytes.fill(0);delete envelope.graphSecret;await credentials.acquire();
   const request=boundedGraphRequest(),root=await request('https://graph.microsoft.com/v1.0/drives/'+encodeURIComponent(evidenceLibrary.driveId)+'/root?$select=id',{method:'GET',redirect:'manual',headers:{Authorization:'Bearer '+await credentials.acquire()}});
   if(root.status!==200)throw Error();const metadata=await root.json();if(typeof metadata.id!=='string'||!/^[A-Za-z0-9!.,_-]{1,256}$/.test(metadata.id))throw Error();
   const library={siteId:evidenceLibrary.siteId,driveId:evidenceLibrary.driveId,uploadFolderId:metadata.id,downloadHosts:[evidenceLibrary.hostname],maxBytes:4*1024*1024,mediaTypes:['application/pdf','image/png','image/jpeg','text/plain']};
   verifier=(_identity,access)=>{const registry=new DurableDocumentReferenceRegistry(work,reportTools,library,async(receipt,actorId)=>access.authorize({reportId:receipt.reportId,actorId,period:receipt.period,target:receipt.target,operation:'read'}));return createPilotDocumentVerifier(library,new GraphDocumentStore(library,{request,acquireGraphToken:()=>credentials.acquire(),registry,access,uploadsAuthorized:false}),clock);};
   if(envelope.documentUploadsApproved===true)uploads={library,hashBytes:bytes=>createHash('sha256').update(bytes).digest('hex'),createWriter:(access,registry,onUploadIntent)=>new GraphDocumentStore(library,{request,acquireGraphToken:()=>credentials.acquire(),registry,access,uploadsAuthorized:true,uploadMode:'single-request',onUploadIntent}),createVerifier:writer=>createPilotDocumentVerifier(library,writer,clock)};
  }
  const application=createFormulationAutonomy(envelope.configuration,{identity,clock,work,...(uploads?{uploads}:{}),...(verifier?{verifier}:{})});delete envelope.configuration;
  await application.preflight();host=await startInstitutionalPilotHost(application,{port:7072,mode:'institutional-autonomy'});
  console.log(JSON.stringify({status:'OK',stage:'FORMULATION_AUTONOMY_READY',adapter:'SqlUnitOfWork',port:7072,submissionEnabled:false,documentUploadsEnabled:Boolean(uploads)}));
  for await(const command of {[Symbol.asyncIterator]:()=>iterator}){if(command==='stop')break;throw Error();}
 }catch{console.log(JSON.stringify({status:'FAILED',stage:'FORMULATION_AUTONOMY_START',category:'APPROVED_PRECONDITIONS_NOT_CONFIRMED',personalIdentifiersDisplayed:false,automaticRetry:false}));process.exitCode=1;}
 finally{await host?.close();credentials?.dispose();lines.close();}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href&&process.argv.length===3&&process.argv[2]==='--approved-private-stdin')await runApprovedAutonomy();
