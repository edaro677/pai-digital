import test from 'node:test';import assert from 'node:assert/strict';import {createHash} from 'node:crypto';
import {GraphDocumentStore,DocumentStoreError} from '../.local-build/infrastructure/documents/graphStore.js';
import {SharePointEvidenceVerifier} from '../.local-build/infrastructure/documents/sharePointVerifier.js';
const config={siteId:'synthetic-site',driveId:'synthetic-drive',uploadFolderId:'synthetic-folder',downloadHosts:['files.example.test'],maxBytes:1024*1024,mediaTypes:['application/pdf']};
const binding={siteId:config.siteId,driveId:config.driveId,itemId:'synthetic-item',versionId:'7.0',reportId:'synthetic-report',actorId:'synthetic-user',period:'2027-Q1',target:{kind:'activity',activityId:'synthetic-activity'}};
const bytes=Buffer.from('Archivo de prueba á 😀');
const response=(status,json={},headers={},body=null)=>({status,headers:{get:k=>headers[k.toLowerCase()]??null},json:async()=>json,body});
function setup(options={}){const calls=[];let chunks=0,metadataReads=0;
 const request=async(url,init)=>{calls.push({url,init});if(options.network)throw Error('private response token=never-log');if(options.status)return response(options.status,{private:'never log'});
  if(url.includes('/sites/'))return response(200,{value:[{id:config.driveId}]});
  if(url.endsWith('/versions/current'))return response(200,{id:options.current?'7.0':'8.0',size:bytes.length});
  if(options.current&&url.endsWith('/items/'+binding.itemId+'/content'))return response(302,{}, {location:options.location??'https://files.example.test/download?private=never-log'});
  if(url.includes('/createUploadSession'))return response(200,{uploadUrl:'https://files.example.test/upload?private=never-log'});
  if(init.method==='PUT'&&url.includes(':/content?'))return response(options.uploadStatus??201,{id:'new-synthetic-item',size:bytes.length,parentReference:{driveId:config.driveId,id:config.uploadFolderId}});
  if(url.includes('/upload?')){chunks++;return response(options.uploadStatus??201,{id:'new-synthetic-item',size:options.uploadSize??bytes.length,parentReference:{driveId:config.driveId,id:options.folder??config.uploadFolderId}});}
  if(url.endsWith('/versions/7.0/content'))return response(302,{}, {location:options.location??'https://files.example.test/download?private=never-log'});
  if(url.includes('/versions/7.0'))return response(200,{id:'7.0',size:options.size??bytes.length});
  if(url.includes('/items/')){metadataReads++;return response(200,{id:binding.itemId,file:{mimeType:'application/pdf'},size:bytes.length,eTag:options.changeDuringRead&&metadataReads>1?'changed':'initial',parentReference:{driveId:options.drive??config.driveId}});}
  return response(200,{}, {},(async function*(){yield options.bytes??bytes;})());
 };
 const deps={request,acquireGraphToken:async()=> 'synthetic-graph-token',registry:{resolve:async()=>options.missing?null:{...binding,...options.binding}},access:{authorize:async()=>options.deny!==true},uploadsAuthorized:options.uploads===true,...(options.mode?{uploadMode:options.mode}:{})};
 return {store:new GraphDocumentStore(config,deps),calls,deps,chunks:()=>chunks};}
const scope={siteId:config.siteId,driveId:config.driveId,reportId:binding.reportId,actorId:binding.actorId,period:binding.period,target:binding.target};
test('uploaded binding comes from current metadata in the exact approved folder, and remains unavailable without explicit upload capability',async()=>{
 const uploaded={status:'uploaded-unverified',itemId:'new-item',siteId:config.siteId,driveId:config.driveId,reportId:binding.reportId,target:binding.target,period:binding.period,sizeBytes:bytes.length,mediaType:'application/pdf'};
 let calls=0;const access={authorize:async()=>true},registry={resolve:async()=>null};
 const request=async(url)=>{calls++;return url.endsWith('/versions/current')?response(200,{id:'1.0',size:bytes.length}):response(200,{id:'new-item',size:bytes.length,file:{mimeType:'application/pdf'},parentReference:{id:config.uploadFolderId,driveId:config.driveId}});};
 const closed=new GraphDocumentStore(config,{request,access,registry,acquireGraphToken:async()=> 'synthetic-token'});await assert.rejects(closed.bindingForUpload(uploaded,binding.actorId));assert.equal(calls,0);
 const store=new GraphDocumentStore(config,{request,access,registry,acquireGraphToken:async()=> 'synthetic-token',uploadsAuthorized:true});const actual=await store.bindingForUpload(uploaded,binding.actorId);assert.equal(actual.versionId,'1.0');assert.equal(actual.itemId,'new-item');assert.equal(actual.actorId,binding.actorId);
 const wrong=new GraphDocumentStore({...config,uploadFolderId:'other-folder'},{request,access,registry,acquireGraphToken:async()=> 'synthetic-token',uploadsAuthorized:true});await assert.rejects(wrong.bindingForUpload(uploaded,binding.actorId),e=>e.code==='INVALID_RESPONSE');
});

test('recovery binding requires the exact journaled server filename and never performs a remote write',async()=>{
 const uploaded={status:'uploaded-unverified',itemId:'owned-item',siteId:config.siteId,driveId:config.driveId,reportId:binding.reportId,target:binding.target,period:binding.period,sizeBytes:bytes.length,mediaType:'application/pdf',fileName:'pai-owned.pdf'};
 for(const name of ['pai-owned.pdf','renamed.pdf']){
  const calls=[];const request=async(url,init)=>{calls.push(init.method);return url.endsWith('/versions/current')?response(200,{id:'1.0',size:bytes.length}):response(200,{id:'owned-item',name,size:bytes.length,file:{mimeType:'application/pdf'},parentReference:{id:config.uploadFolderId,driveId:config.driveId}});};
  const store=new GraphDocumentStore(config,{request,access:{authorize:async()=>true},registry:{resolve:async()=>null},acquireGraphToken:async()=> 'synthetic-token',uploadsAuthorized:true});
  if(name===uploaded.fileName)assert.equal((await store.bindingForUpload(uploaded,binding.actorId)).itemId,'owned-item');
  else await assert.rejects(store.bindingForUpload(uploaded,binding.actorId),e=>e.code==='INTEGRITY_MISMATCH');
  assert.ok(calls.every(method=>method==='GET'));
 }
});
test('document adapter binds exact report/actor/period/target and hashes immutable version bytes without forwarding tokens to download URL',async()=>{
 const h=setup(),doc=await h.store.inspect('opaque:synthetic',scope);assert.equal(doc.immutableVersion,'7.0');assert.equal(doc.sha256,createHash('sha256').update(bytes).digest('hex'));assert.equal(doc.digestSource,'content-bytes');
 assert.ok(h.calls.filter(x=>x.url.startsWith('https://graph.')).every(x=>x.init.headers.Authorization==='Bearer synthetic-graph-token'));assert.deepEqual(h.calls.at(-1).init.headers,{});assert.equal(h.calls.at(-1).init.redirect,'manual');
 const verifier=new SharePointEvidenceVerifier({siteId:config.siteId,driveId:config.driveId},h.store,{now:()=> '2027-03-15T13:00:00.000Z'});
 const proof=await verifier.verify({id:'synthetic-evidence',target:binding.target,storageReference:'opaque:synthetic',name:'Acta.pdf',mediaType:'application/pdf',sizeBytes:bytes.length},{report:{id:binding.reportId,period:binding.period},actorId:binding.actorId});assert.equal(proof.status,'verified');
});
test('current version uses conditional /content and proves the same version/etag before and after; never calls unsupported current-version content route',async()=>{
 const h=setup({current:true}),result=await h.store.inspect('opaque:synthetic',scope);assert.equal(result.immutableVersion,'7.0');
 assert.ok(!h.calls.some(c=>c.url.endsWith('/versions/7.0/content')));assert.equal(h.calls.find(c=>c.url.endsWith('/items/'+binding.itemId+'/content')).init.headers['If-Match'],'initial');
 assert.equal(h.calls.filter(c=>c.url.endsWith('/versions/current')).length,2);
 await assert.rejects(setup({current:true,changeDuringRead:true}).store.inspect('opaque:synthetic',scope),e=>e.code==='INTEGRITY_MISMATCH');
});
test('unapproved document access is denied before network I/O; arbitrary references cannot choose URL, site or report',async()=>{
 for(const options of [{deny:true},{missing:true},{binding:{actorId:'other'}},{binding:{reportId:'other'}},{binding:{siteId:'other'}},{binding:{period:'2027-Q2'}},{binding:{target:{kind:'goal',activityId:'synthetic-activity',goalId:'other-goal'}}}]){const h=setup(options);await assert.rejects(h.store.inspect('opaque:synthetic',scope));assert.equal(h.calls.length,0);}
 const h=setup();await assert.rejects(h.store.inspect('https://external.example/file',scope));assert.equal(h.calls.length,0);
});
test('strict redirect allowlist rejects localhost, other hosts, credentials, nested redirects and size drift without leaking signed URL',async()=>{
 for(const location of ['http://files.example.test/a','https://other.example.test/a','https://files.example.test@evil.example/a','https://127.0.0.1/a','https://files.example.test:8443/a']){const h=setup({location});await assert.rejects(h.store.inspect('opaque:synthetic',scope),e=>e.code==='ACCESS_DENIED'&&!JSON.stringify(e).includes(location));}
 for(const patch of [{size:bytes.length+1},{bytes:Buffer.from('bad')},{drive:'other-drive'}])await assert.rejects(setup(patch).store.inspect('opaque:synthetic',scope));
});
test('Graph 401/403/404/429/500 and network failures remain sanitized and never retry',async()=>{
 for(const [status,code] of [[401,'ACCESS_DENIED'],[403,'ACCESS_DENIED'],[404,'NOT_FOUND'],[429,'RATE_LIMITED'],[500,'UNAVAILABLE']]){const h=setup({status});await assert.rejects(h.store.inspect('opaque:synthetic',scope),e=>e instanceof DocumentStoreError&&e.code===code&&!String(e).includes('never log'));assert.equal(h.calls.length,1);}
 const h=setup({network:true});await assert.rejects(h.store.inspect('opaque:synthetic',scope),e=>e.code==='UNAVAILABLE'&&e.stack===undefined&&e.cause===undefined);assert.equal(h.calls.length,1);
});
const upload={reportId:binding.reportId,actorId:binding.actorId,period:binding.period,target:binding.target,name:'Documento sintético.pdf',mediaType:'application/pdf',bytes};
test('explicit small-file mode sends one authenticated create-only PUT, never replaces and never falls back to upload sessions',async()=>{
 const h=setup({uploads:true,mode:'single-request'});assert.equal((await h.store.upload(upload)).status,'uploaded-unverified');
 const put=h.calls.find(c=>c.init.method==='PUT');assert.equal(put.init.headers['If-None-Match'],'*');assert.equal(new URL(put.url).searchParams.get('@microsoft.graph.conflictBehavior'),'fail');assert.equal(put.init.headers.Authorization,'Bearer synthetic-graph-token');assert.equal(put.init.headers['Content-Type'],'application/pdf');assert.ok(!h.calls.some(c=>c.url.includes('createUploadSession')));
 const replaced=setup({uploads:true,mode:'single-request',uploadStatus:200});await assert.rejects(replaced.store.upload(upload));assert.equal(replaced.calls.filter(c=>c.init.method==='PUT').length,1);
});
test('upload owns its original byte snapshot even if the caller clears a Node Buffer while authorization is pending',async()=>{
 const h=setup({uploads:true}),original=Buffer.from(bytes),source=Buffer.from(original);
 const pending=h.store.upload({...upload,bytes:source});source.fill(0);await pending;
 assert.deepEqual(Buffer.from(h.calls.find(c=>c.init.method==='PUT').init.body),original);
});
test('upload is disabled by default; explicitly authorized test uses new-name conflict fail and preauthenticated chunk without bearer; receipt is unverified',async()=>{
 const closed=setup();await assert.rejects(closed.store.upload(upload),e=>e.code==='UPLOAD_DISABLED');assert.equal(closed.calls.length,0);
 const h=setup({uploads:true}),receipt=await h.store.upload(upload);assert.equal(receipt.status,'uploaded-unverified');assert.equal(receipt.reportId,binding.reportId);assert.equal(receipt.period,'2027-Q1');assert.equal(receipt.sha256,undefined);
 const session=h.calls.find(x=>x.url.includes('createUploadSession'));assert.equal(JSON.parse(session.init.body).item['@microsoft.graph.conflictBehavior'],'fail');assert.match(JSON.parse(session.init.body).item.name,/^pai-[\da-f-]+\.pdf$/);const put=h.calls.find(x=>x.init.method==='PUT');assert.equal(put.init.headers.Authorization,undefined);assert.equal(put.init.headers['Content-Range'],`bytes 0-${bytes.length-1}/${bytes.length}`);
});
test('upload accepts documented final 200/201, never retries incomplete results; configuration and size/type are mandatory',async()=>{
 const confirmed=setup({uploads:true,uploadStatus:200});assert.equal((await confirmed.store.upload(upload)).status,'uploaded-unverified');
 const h=setup({uploads:true,uploadStatus:202});await assert.rejects(h.store.upload(upload),e=>e.code==='UPLOAD_UNCONFIRMED');assert.equal(h.chunks(),1);
 const denied=setup({uploads:true,deny:true});await assert.rejects(denied.store.upload(upload));assert.equal(denied.calls.length,0);
 await assert.rejects(setup({uploads:true,folder:'other-folder'}).store.upload(upload),e=>e.code==='UPLOAD_UNCONFIRMED');
 assert.throws(()=>new GraphDocumentStore({...config,downloadHosts:['*']},h.deps));assert.throws(()=>new GraphDocumentStore({...config,maxBytes:0},h.deps));await assert.rejects(h.store.upload({...upload,mediaType:'text/html'}));
});
