import {userInfo} from 'node:os';
import {createInterface} from 'node:readline';
import {pathToFileURL} from 'node:url';
import {GraphClientCredentials,GraphAuthenticationError} from '../.local-build/infrastructure/documents/graphAuthentication.js';
import {SharePointLibraryProbe,SharePointReadinessError} from '../.local-build/infrastructure/documents/sharePointReadiness.js';
import {boundedGraphRequest} from '../.local-build/infrastructure/documents/graphStore.js';
import {graphApplication,evidenceLibrary} from './sharepoint-development-profile.mjs';
import {ControlledDocumentTrial} from './sharepoint-controlled-trial.mjs';
import {inspectDocumentTrial} from './inspect-document-trial.mjs';
import {readDocumentJournal} from './document-journal.mjs';

/** No SQL, listener port, environment credential, token output, or general Graph request endpoint. */
export class SharePointOperatorSession {
 #authentication=null;#readiness=null;#closed=false;#trialStarted=false;#documentTrial=null;#verifiedReceipt=null;
 constructor({tokenRequest,graphRequest=boundedGraphRequest(),progress=()=>{}}={}){this.tokenRequest=tokenRequest;this.request=graphRequest;this.progress=progress;}
 async initialize(secret){
  if(this.#authentication||this.#closed||typeof secret!=='string')throw Error('SESSION_STATE');
  const bytes=Buffer.from(secret,'utf8');try{this.#authentication=new GraphClientCredentials(graphApplication,bytes,this.tokenRequest);}finally{bytes.fill(0);}
  try{return await this.read();}catch(error){this.dispose();throw error;}
 }
 async read(){
  if(!this.#authentication||this.#closed)throw Error('SESSION_STATE');
  this.progress('APPLICATION_TOKEN');await this.#authentication.acquire();
  const probe=new SharePointLibraryProbe(evidenceLibrary,this.request,()=>this.#authentication.acquire(),this.progress);
  this.#readiness=await probe.inspect();return {...this.#readiness.summary,credentialStorage:'process-memory-only',tokensDisplayed:false,trialEnabled:false,sqlWrites:0};
 }
 async trial(approval,retainForSql=false){
  if(this.#trialStarted||approval!=='ONE_SYNTHETIC_FILE_AND_SELECTIVE_CLEANUP')throw Error('SYNTHETIC_TRIAL_NOT_AUTHORIZED');
  this.#trialStarted=true;await this.read();
  this.#documentTrial=new ControlledDocumentTrial({request:this.request,token:()=>this.#authentication.acquire(),readiness:this.#readiness,progress:this.progress,uploadMode:'single-request'});
  return this.#documentTrial.run(approval,{retainForSql});
 }
 async cleanupTrial(approval){
  if(approval!=='SQL_REVERSION_VERIFIED')throw Error();
  if(this.#verifiedReceipt){const {verifyExistingDocument}=await import('./verify-existing-document.mjs?revision='+Date.now());return verifyExistingDocument(this.#verifiedReceipt,{request:this.request,token:()=>this.#authentication.acquire(),readiness:this.#readiness,progress:this.progress},true);}
  if(!this.#documentTrial)throw Error();return this.#documentTrial.cleanup();
 }
 async verifyOwned(name){
  if(!this.#readiness)await this.read();
  const {verifyExistingDocument}=await import('./verify-existing-document.mjs?revision='+Date.now());
  const result=await verifyExistingDocument(name,{request:this.request,token:()=>this.#authentication.acquire(),readiness:this.#readiness,progress:this.progress});
  if(result.status==='OK')this.#verifiedReceipt=name;return result;
 }
 async inspectTrial(name){if(!this.#readiness)await this.read();return inspectDocumentTrial(name,{request:this.request,token:()=>this.#authentication.acquire(),readiness:this.#readiness});}
 async resumeTrial(name){
  if(this.#trialStarted)throw Error('ONE_SHOT_REQUIRED');
  const inventory=await this.inspectTrial(name),state=await readDocumentJournal(name);if(inventory.childCount!==(state.uploaded?1:0))throw Error('INVENTORY_NOT_EXACT');this.#trialStarted=true;
  this.#documentTrial=new ControlledDocumentTrial({request:this.request,token:()=>this.#authentication.acquire(),readiness:this.#readiness,progress:this.progress,nonce:state.run,existingState:state,uploadMode:'single-request'});
  return this.#documentTrial.run('ONE_SYNTHETIC_FILE_AND_SELECTIVE_CLEANUP',{retainForSql:true});
 }
 dispose(){this.#closed=true;this.#authentication?.dispose();this.#authentication=null;this.#readiness=null;const slot=Symbol.for('pai.document.graph.bridge.v1'),bridge=globalThis[slot];if(bridge){delete globalThis[slot];bridge.server.close();}}
}
export function sanitizedSessionFailure(error){
 if(error instanceof GraphAuthenticationError)return {status:'FAILED',stage:'GRAPH_AUTHENTICATION',category:error.code,httpStatus:error.httpStatus,aadCode:error.aadCode,tokensDisplayed:false,sqlWrites:0};
 if(error instanceof SharePointReadinessError)return {status:'FAILED',stage:error.stage,category:error.code,httpStatus:error.httpStatus,tokensDisplayed:false,sqlWrites:0};
 return {status:'FAILED',category:'DOCUMENT_SESSION_NOT_CONFIRMED',tokensDisplayed:false,sqlWrites:0};
}
async function main(){
 if(process.platform!=='win32'||userInfo().username.toLowerCase()!=='paipoc_test'||process.execArgv.length||process.env.NODE_DEBUG||process.env.SSLKEYLOGFILE){console.log(JSON.stringify({status:'FAILED',category:'RESTRICTED_PROCESS_REQUIRED'}));process.exitCode=1;return;}
 process.stdout.on('error',()=>{});
 const emit=value=>process.stdout.write(JSON.stringify(value)+'\n'),session=new SharePointOperatorSession({progress:stage=>emit({stage,status:'RUNNING',final:false})});
 const lines=createInterface({input:process.stdin,crlfDelay:Infinity});
 const idle=setTimeout(()=>{session.dispose();lines.close();process.stdin.destroy();},15*60*1000);idle.unref();
 process.stdin.once('end',()=>session.dispose());
 try{
  for await(const line of lines){
   idle.refresh();
   let command;try{
    if(line.length>16384)throw Error();command=JSON.parse(line);
    if(!command||typeof command!=='object'||Array.isArray(command)||Object.keys(command).some(k=>!['kind','secret','approval','retainForSql','receipt'].includes(k)))throw Error();
    if(command.kind==='initialize'){const value=await session.initialize(command.secret);delete command.secret;emit({...value,final:true});}
    else if(command.kind==='read'){emit({...await session.read(),final:true});}
    else if(command.kind==='trial'){emit({...await session.trial(command.approval,command.retainForSql===true),final:true});}
    else if(command.kind==='cleanup-trial'){emit({...await session.cleanupTrial(command.approval),final:true});}
    else if(command.kind==='inspect-trial'){emit({...await session.inspectTrial(command.receipt),final:true});}
    else if(command.kind==='verify-owned'){emit({...await session.verifyOwned(command.receipt),final:true});}
    else if(command.kind==='resume-trial'){emit({...await session.resumeTrial(command.receipt),final:true});}
    else if(command.kind==='stop'){session.dispose();emit({status:'STOPPED',credentialDiscarded:true,final:true});break;}
    else throw Error();
   }catch(error){if(command)delete command.secret;emit({...sanitizedSessionFailure(error),final:true});}
  }
 }finally{clearTimeout(idle);session.dispose();lines.close();}
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await main();
