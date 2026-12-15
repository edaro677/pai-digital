import {mkdir,writeFile,unlink,readFile} from 'node:fs/promises';
import {userInfo,tmpdir} from 'node:os';
import {join,isAbsolute} from 'node:path';
import {randomUUID} from 'node:crypto';
import {pathToFileURL} from 'node:url';
const safeCode=e=>['EACCES','EPERM','ENOENT','ENOSPC','EEXIST'].includes(e?.code)?e.code:'JOURNAL_IO_FAILED';
export function documentJournalRoot(){
 const identity=userInfo();
 if(process.platform!=='win32'||identity.username.toLowerCase()!=='paipoc_test'||!isAbsolute(identity.homedir))throw Error('RESTRICTED_PROFILE_REQUIRED');
 // Native account profile, NOT the inherited TEMP/USERPROFILE of the launching account.
 return join(identity.homedir,'AppData','Local','PAIDigital','DocumentTrials');
}
export function createDocumentJournal(nonce,{existing=false}={}){
 let created=existing;
 return async state=>{
  const root=documentJournalRoot();await mkdir(root,{recursive:true});
  await writeFile(join(root,'pai-document-trial-'+nonce+'.json'),JSON.stringify(state,null,2),{encoding:'utf8',flag:created?'w':'wx',mode:0o600});created=true;
 };
}
export async function readDocumentJournal(name){
 if(typeof name!=='string'||!/^pai-document-trial-[a-f0-9-]{36}\.json$/.test(name))throw Error('INVALID_RECEIPT_NAME');
 const state=JSON.parse(await readFile(join(documentJournalRoot(),name),'utf8'));
 if(name!=='pai-document-trial-'+state.run+'.json'||state.folderName!=='pai-document-trial-'+state.run)throw Error('INVALID_RECEIPT');
 return state;
}
async function probe(root,create){
 const path=join(root,'pai-document-journal-check-'+randomUUID()+'.json');let created=false;
 try{if(create)await mkdir(root,{recursive:true});await writeFile(path,'{"technicalProbe":true,"credentials":false}',{encoding:'utf8',flag:'wx',mode:0o600});created=true;await unlink(path);created=false;return {writable:true,technicalCode:null};}
 catch(error){return {writable:false,technicalCode:safeCode(error)};}
 finally{if(created)try{await unlink(path);}catch{}}
}
export async function checkDocumentJournal(){
 const ownRoot=documentJournalRoot(),inherited=await probe(tmpdir(),false),nativeProfile=await probe(ownRoot,true);
 return {status:nativeProfile.writable?'OK':'FAILED',stage:'LOCAL_EVIDENCE_JOURNAL',inheritedTemporaryDirectory:inherited,restrictedNativeProfile:nativeProfile,personalPathsDisplayed:false,credentialsUsed:false,remoteWrites:0,sqlWrites:0};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 try{if(process.argv[2]!=='--check')throw Error();console.log(JSON.stringify(await checkDocumentJournal()));}catch(error){console.log(JSON.stringify({status:'FAILED',stage:'LOCAL_EVIDENCE_JOURNAL',technicalCode:safeCode(error),remoteWrites:0,sqlWrites:0}));process.exitCode=1;}
}
