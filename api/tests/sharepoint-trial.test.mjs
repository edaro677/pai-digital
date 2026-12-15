import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';
import {ControlledDocumentTrial,trialApproval} from '../scripts/sharepoint-controlled-trial.mjs';
import {evidenceLibrary as profile} from '../scripts/sharepoint-development-profile.mjs';
const nonce='11111111-1111-4111-8111-111111111111',root='root-id',folderId='folder-id',itemId='file-id';
const folder={id:folderId,name:'pai-document-trial-'+nonce,folder:{},parentReference:{driveId:profile.driveId,id:root},eTag:'"folder-etag"'};
const ready={profile,rootItemId:root,columns:[],summary:{columns:[{name:'Trimestre',found:true,typeMatches:true,column:{defaultValue:'T1'}}]}};
const response=(status,data={},body=null)=>({status,json:async()=>data,headers:{get:()=>null},body});
function setup(options={}){
 const calls=[],journal=[];let exists=options.existing===true,file=null,bytes=null,uploadedName=null;
 if(options.uploaded){bytes=Buffer.from('PAI Digital · archivo sintético sin información institucional · á 😀 漢字\n','utf8');uploadedName='pai-'+nonce+'.txt';file={id:itemId,name:uploadedName,size:bytes.length,file:{mimeType:'text/plain'},parentReference:{id:folderId,driveId:profile.driveId},eTag:'"file-etag"'};}
 const request=async(url,init)=>{
  calls.push({url,init});const path=new URL(url).pathname;
  if(url.includes('/sites/'))return response(200,{value:[{id:profile.driveId}]});
  if(init.method==='POST'&&path.endsWith('/children')){exists=true;return response(201,folder);}
  if(url.includes('/createUploadSession')){uploadedName=JSON.parse(init.body).item.name;return response(200,{uploadUrl:'https://'+profile.hostname+'/synthetic-upload'});}
  if(init.method==='PUT'){
   if(options.ambiguous)throw Error('private signed url');bytes=Buffer.from(init.body);file={id:itemId,name:uploadedName,size:bytes.length,file:{mimeType:'text/plain'},parentReference:{id:folderId,driveId:profile.driveId},eTag:'"file-etag"'};return response(201,file);
  }
  if(path.endsWith('/versions/1.0/content')||path.endsWith('/'+itemId+'/content'))return response(200,{},(async function*(){yield options.badHash?Buffer.alloc(bytes.length):bytes;})());
  if(path.endsWith('/versions/current'))return response(200,{id:'1.0',size:bytes.length});
  if(path.endsWith('/versions/1.0'))return response(200,{id:'1.0',size:bytes.length});
  if(path.endsWith('/versions'))return response(200,{value:[{id:'1.0',size:bytes.length}]});
  if(path.endsWith('/children'))return response(200,{value:file?[file,...(options.unexpected?[{id:'foreign'}]:[])]:[]});
  if(init.method==='DELETE'){
   assert.ok(init.headers['If-Match']);if(path.endsWith('/'+itemId)){file=null;return response(204);}if(path.endsWith('/'+folderId)){assert.equal(file,null);exists=false;return response(204);}throw Error('Unscoped delete');
  }
  if(path.endsWith('/'+itemId))return file?response(200,file):response(404);
  if(path.endsWith('/'+folderId))return exists?response(200,folder):response(404);
  throw Error('Unexpected request');
 };
 return {calls,journal,trial:new ControlledDocumentTrial({request,token:async()=>'synthetic-token',readiness:options.ready??ready,nonce,existingState:options.existing?{run:nonce,folderName:folder.name,siteId:profile.siteId,driveId:profile.driveId,rootId:root,folderId,createdFolder:true,uploaded:options.uploaded===true,itemId:options.uploaded?itemId:null,...(options.uploaded?{expectedFileName:uploadedName,sizeBytes:bytes.length,sha256:createHash('sha256').update(bytes).digest('hex')}:{})}:null,journal:async value=>{if(options.journalFailure)throw Error();journal.push(value);}})};
}
test('technical trial verifies actual bytes via existing verifier, saves evidence before conditional selective cleanup and excludes active residues',async()=>{
 const h=setup(),result=await h.trial.run(trialApproval);assert.equal(result.status,'OK');assert.equal(result.evidenceVerifier,true);assert.equal(result.sha256Matches,true);assert.equal(result.activeResidues,0);assert.equal(result.sqlWrites,0);assert.equal(result.institutionalUserAuthorizationTest,false);
 assert.equal(h.calls.filter(c=>c.init.method==='DELETE').length,2);assert.ok(h.journal.find(s=>s.stage==='VERIFIED_BEFORE_CLEANUP'&&s.verified));assert.equal(h.journal.at(-1).cleanup,true);
 assert.ok(!JSON.stringify(h.journal).includes('synthetic-token'));await assert.rejects(h.trial.run(trialApproval));
});
test('no explicit approval, required unmapped activity or failure to preserve intent causes zero remote mutations',async()=>{
 const denied=setup();await assert.rejects(denied.trial.run('no'));assert.equal(denied.calls.length,0);
 const unmapped=setup({ready:{...ready,columns:[{name:'ActividadId',required:true}]}});await assert.rejects(unmapped.trial.run(trialApproval));assert.equal(unmapped.calls.length,0);
 const failed=setup({journalFailure:true});assert.equal((await failed.trial.run(trialApproval)).status,'FAILED');assert.equal(failed.calls.length,0);
});
test('authorized SQL integration retains only its verified file until explicit deferred selective cleanup',async()=>{
 const h=setup(),result=await h.trial.run(trialApproval,{retainForSql:true});
 assert.equal(result.status,'OK');assert.equal(result.retainedForSql,true);assert.equal(result.document.itemId,itemId);assert.equal(result.document.versionId,'1.0');assert.equal(h.calls.filter(c=>c.init.method==='DELETE').length,0);
 assert.equal(h.journal.at(-1).stage,'RETAINED_FOR_SQL');
 const closed=await h.trial.cleanup();assert.equal(closed.activeResidues,0);assert.equal(h.calls.filter(c=>c.init.method==='DELETE').length,2);await assert.rejects(h.trial.cleanup());
});
test('manual recovery rechecks the owned empty folder and reuses it; no second folder POST or automatic upload loop',async()=>{
 const h=setup({existing:true}),result=await h.trial.run(trialApproval,{retainForSql:true});assert.equal(result.status,'OK');
 assert.equal(h.calls.filter(c=>c.init.method==='POST'&&new URL(c.url).pathname.endsWith('/children')).length,0);
 assert.equal(h.calls.filter(c=>c.init.method==='PUT').length,1);assert.match(h.journal.at(-1).expectedFileName,/^pai-[a-f0-9-]{36}\.txt$/);
});
test('recovery after HTTP 201 verifies only the saved item through GET; never creates or uploads another file',async()=>{
 const h=setup({existing:true,uploaded:true}),result=await h.trial.run(trialApproval,{retainForSql:true});assert.equal(result.status,'OK');assert.equal(result.sha256Matches,true);assert.equal(result.document.itemId,itemId);assert.ok(h.calls.every(c=>c.init.method==='GET'));assert.ok(h.journal.at(-1).proof.sha256);
});
test('unexpected child, digest mismatch or ambiguous upload preserves owned inventory for review; no automatic deletion or retry',async()=>{
 for(const patch of [{unexpected:true},{badHash:true},{ambiguous:true}]){
  const h=setup(patch),r=await h.trial.run(trialApproval);assert.equal(r.status,'FAILED');assert.equal(r.automaticRetry,false);assert.equal(h.calls.filter(c=>c.init.method==='DELETE').length,0);assert.equal(h.calls.filter(c=>c.init.method==='PUT').length,1);assert.equal(h.journal.at(-1).stage,'STOPPED_FOR_REVIEW');
 }
});
