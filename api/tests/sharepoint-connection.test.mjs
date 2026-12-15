import test from 'node:test';
import assert from 'node:assert/strict';
import {GraphClientCredentials,graphClaimConsistency} from '../.local-build/infrastructure/documents/graphAuthentication.js';
import {SharePointLibraryProbe} from '../.local-build/infrastructure/documents/sharePointReadiness.js';
import {graphApplication as app,evidenceLibrary as library} from '../scripts/sharepoint-development-profile.mjs';
import {SharePointOperatorSession,sanitizedSessionFailure} from '../scripts/sharepoint-session.mjs';
const jwt=claims=>'eyJhbGciOiJub25lIn0.'+Buffer.from(JSON.stringify(claims)).toString('base64url')+'.synthetic';
const claims=(at=1000)=>({tid:app.tenantId,appid:app.clientId,aud:'00000003-0000-0000-c000-000000000000',iss:`https://sts.windows.net/${app.tenantId}/`,roles:['Sites.Selected'],nbf:at,exp:at+3600});
test('credential provider owns its bytes after the caller clears the original Node Buffer',async()=>{
 const input=Buffer.from('synthetic-owned-secret');
 const provider=new GraphClientCredentials(app,input,async(_url,init)=>{
  assert.equal(new URLSearchParams(init.body).get('client_secret'),'synthetic-owned-secret');
  return {status:200,json:async()=>({access_token:jwt(claims()),token_type:'Bearer',expires_in:3600})};
 },()=>1000);
 input.fill(0);
 try{await provider.acquire();}finally{provider.dispose();}
});
test('client credentials are pinned, single-flight, refreshed before expiry and disposed without logging credentials',async()=>{
 let now=1000,calls=0;
 const provider=new GraphClientCredentials(app,Buffer.from('synthetic-secret'),async(url,init)=>{
  calls++;assert.equal(url,`https://login.microsoftonline.com/${app.tenantId}/oauth2/v2.0/token`);assert.equal(init.redirect,'error');
  const form=new URLSearchParams(init.body);assert.equal(form.get('grant_type'),'client_credentials');assert.equal(form.get('scope'),'https://graph.microsoft.com/.default');assert.equal(form.get('client_secret'),'synthetic-secret');
  return {status:200,json:async()=>({access_token:jwt(claims(now)),token_type:'Bearer',expires_in:3600})};
 },()=>now);
 assert.equal((await Promise.all([provider.acquire(),provider.acquire()])).length,2);assert.equal(calls,1);now=4500;await provider.acquire();assert.equal(calls,1);now=4541;await provider.acquire();assert.equal(calls,2);
 provider.dispose();await assert.rejects(provider.acquire(),e=>e.code==='DISPOSED');
});
test('claim checks are consistency checks, reject delegated/broader/wrong/expired tokens and never assert Graph signature validation',()=>{
 assert.equal(graphClaimConsistency(jwt(claims()),app,1000).localSignatureValidation,false);
 for(const patch of [{tid:'other'},{azp:'other'},{aud:'other'},{iss:'other'},{roles:['Sites.Read.All']},{roles:['Sites.Selected','Sites.Read.All']},{scp:'Sites.Selected'},{exp:1059},{nbf:1031}])assert.throws(()=>graphClaimConsistency(jwt({...claims(),...patch}),app,1000),e=>e.code==='TOKEN_CLAIMS_UNCONFIRMED');
});
test('AAD errors and network failures expose only whitelisted numeric codes, no response or credentials',async()=>{
 for(const request of [async()=>{throw Error('private-secret');},async()=>({status:401,json:async()=>({error_description:'private-secret',error_codes:[7000215]})})]){
  const provider=new GraphClientCredentials(app,Buffer.from('synthetic-secret'),request,()=>1000);
  await assert.rejects(provider.acquire(),e=>!JSON.stringify(e).includes('private-secret')&&!String(e).includes('private-secret')&&e.stack===undefined);provider.dispose();
 }
});
test('a rejected initialization discards its credential and cannot retry authentication or reach Graph',async()=>{
 let tokenRequests=0,graphRequests=0;
 const session=new SharePointOperatorSession({tokenRequest:async()=>{tokenRequests++;return {status:401,json:async()=>({error_codes:[7000215],error_description:'private-response-never-log'})};},graphRequest:async()=>{graphRequests++;throw Error();}});
 await assert.rejects(session.initialize('synthetic-not-a-real-secret'),e=>{
  const safe=sanitizedSessionFailure(e);assert.equal(safe.aadCode,7000215);assert.equal(safe.httpStatus,401);assert.ok(!JSON.stringify(safe).includes('private-response'));return true;
 });
 await assert.rejects(session.read());await assert.rejects(session.initialize('another-synthetic-value'));
 assert.equal(tokenRequests,1);assert.equal(graphRequests,0);
});
test('operator initialization preserves the protected credential until the token request and keeps Graph access separate',async()=>{
 let tokenRequests=0,graphRequests=0;
 const session=new SharePointOperatorSession({tokenRequest:async(_url,init)=>{
  tokenRequests++;assert.equal(new URLSearchParams(init.body).get('client_secret'),'synthetic-session-+&=%');
  return {status:200,json:async()=>({access_token:jwt(claims(Math.floor(Date.now()/1000))),token_type:'Bearer',expires_in:3600})};
 },graphRequest:async()=>{graphRequests++;return {status:403,json:async()=>({})};}});
 await assert.rejects(session.initialize('synthetic-session-+&=%'),e=>e.code==='GRAPH_ACCESS_DENIED'&&e.stage==='SITE');
 assert.equal(tokenRequests,1);assert.equal(graphRequests,1);await assert.rejects(session.read());
});
test('client-secret form encoding preserves special characters exactly without manual concatenation or double encoding',async()=>{
 const secret='synthetic-+%&= é';
 const provider=new GraphClientCredentials(app,Buffer.from(secret),async(_url,init)=>{
  assert.equal(new URLSearchParams(init.body).get('client_secret'),secret);
  return {status:401,json:async()=>({error_codes:[7000215]})};
 },()=>1000);
 await assert.rejects(provider.acquire(),e=>e.aadCode===7000215);provider.dispose();
});
function probe(patch={}){
 const calls=[];const request=async(url,init)=>{
  calls.push({url,init});assert.equal(init.method,'GET');assert.equal(init.redirect,'manual');assert.equal(new URL(url).hostname,'graph.microsoft.com');
  let body;if(url.includes('/columns?'))body={value:Object.entries({CodigoMeta:'text',Trimestre:'choice',Periodo:'text',ActividadId:'number'}).map(([name,type])=>({name,displayName:name,[type]:type==='choice'?{choices:['T1','T2','T3','T4']}:{},...(name==='Trimestre'?{defaultValue:{value:'T1'}}:{})}))};
  else if(url.includes('/root?'))body={id:'synthetic-root',parentReference:{driveId:library.driveId}};
  else if(url.includes('/lists/')&&url.includes('/drive?'))body={id:patch.link??library.driveId};
  else if(url.includes('/lists/'))body={id:library.listId,list:{template:'documentLibrary'}};
  else if(url.includes('/drives/'))body={id:library.driveId,name:'Evidencias',driveType:'documentLibrary',webUrl:'https://'+library.hostname+library.libraryPath};
  else body={id:library.siteId,webUrl:'https://'+library.hostname+library.sitePath};
  if(patch.columns&&url.includes('/columns?'))body=patch.columns;
  return {status:patch.status??200,json:async()=>body};
 };return {calls,reader:new SharePointLibraryProbe(library,request,async()=>'synthetic-token')};
}
test('read-only probe checks site/list/drive binding and exact column types/default without listing or downloading files',async()=>{
 const h=probe(),r=await h.reader.inspect();assert.equal(r.summary.writes,0);assert.equal(r.summary.existingFilesDownloaded,0);assert.ok(r.summary.columns.every(c=>c.found&&c.typeMatches));assert.equal(r.summary.columns[1].column.defaultValue,'T1');assert.equal(r.summary.activityMapping.equivalenceAssumed,false);assert.equal(h.calls.length,6);assert.ok(h.calls.every(c=>!c.url.includes('/content')));
});
test('probe fails closed on wrong library mapping, denied application access and hostile pagination',async()=>{
 for(const patch of [{link:'other-drive'},{status:403},{columns:{value:[],'@odata.nextLink':'https://attacker.example/columns'}}])await assert.rejects(probe(patch).reader.inspect());
});
