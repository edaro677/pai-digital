import test from 'node:test';
import assert from 'node:assert/strict';
import {frontendModule} from './helpers/frontend-module.mjs';
import {inspectIdentityConfiguration,prepareServerIdentityConfiguration,checkPublicMetadata,checkAnonymousLocalHost,checkMigrationManifest,publicMetadataUrl} from '../scripts/institutional-readiness.mjs';
const {checkedAccessToken}=await import(await frontendModule(new URL('../../src/api/accessToken.ts',import.meta.url)));
const {createInstitutionalClient,institutionalConfiguration,approvedApiScope}=await import(await frontendModule(new URL('../../src/api/institutional.ts',import.meta.url)));
const now=Date.parse('2026-10-27T13:00:00.000Z');
const tokenResult={accessToken:'ONLY_A_TEST_DOUBLE',account:{homeAccountId:'test-account'},expiresOn:new Date(now+60000)};
test('MSAL result: only accessToken of the same account with a valid SDK expiration is accepted',()=>{
  assert.equal(checkedAccessToken(tokenResult,'test-account',now),tokenResult.accessToken);
  for(const patch of [{accessToken:''},{accessToken:'line\nbreak'},{account:{homeAccountId:'another'}},{expiresOn:null},{expiresOn:new Date(NaN)},{expiresOn:new Date(now)},{expiresOn:new Date(now-1)},{accessToken:undefined,idToken:'NOT_AN_ACCESS_TOKEN'}]){
    assert.throws(()=>checkedAccessToken({...tokenResult,...patch},'test-account',now),error=>error.status===401&&!JSON.stringify(error).includes('NOT_AN_ACCESS_TOKEN'));
  }
});
test('expired MSAL session prevents HTTP entirely; explicit later acquisition can restore reads without fallback',async()=>{
  let calls=0,expired=true;
  const client=createInstitutionalClient(institutionalConfiguration('http://127.0.0.1:7071',approvedApiScope,true),async()=>checkedAccessToken({...tokenResult,expiresOn:new Date(expired?now-1:now+60000)},'test-account',now),async()=>{calls++;return new Response('{"data":[]}');});
  await assert.rejects(client('/api/poc/fichas'),error=>error.status===401);assert.equal(calls,0);
  expired=false;assert.deepEqual(await client('/api/poc/fichas'),[]);assert.equal(calls,1);
});
test('configuration inspection reveals flags only, including an absent server configuration',()=>{
  const flags=inspectIdentityConfiguration({VITE_ENTRA_TENANT_ID:'9c6cb0e9-1c0e-4137-ac54-6ba138984ef2',VITE_ENTRA_CLIENT_ID:'11111111-1111-4111-8111-111111111111'},undefined);
  assert.equal(flags.spaTenantMatches,true);assert.equal(flags.spaClientConfigured,true);assert.equal(flags.serverConfigurationPresent,false);
  assert.ok(Object.values(flags).every(value=>typeof value==='boolean'));
  assert.equal(inspectIdentityConfiguration({},'private-invalid-json').serverConfigurationMatches,false);
  assert.ok(!JSON.stringify(flags).includes('11111111'));
});
test('session configuration uses only approved public values and the existing SPA client; unrelated env data is never copied',()=>{
  const frontend={VITE_ENTRA_TENANT_ID:'9c6cb0e9-1c0e-4137-ac54-6ba138984ef2',VITE_ENTRA_CLIENT_ID:'11111111-1111-4111-8111-111111111111',privateValue:'NEVER_COPY'};
  const config=prepareServerIdentityConfiguration(frontend);assert.equal(config.clockToleranceSeconds,30);assert.equal(config.requiredScope,'access_as_user');assert.deepEqual(config.allowedClientIds,[frontend.VITE_ENTRA_CLIENT_ID]);
  assert.ok(!JSON.stringify(config).includes('NEVER_COPY'));assert.throws(()=>prepareServerIdentityConfiguration({...frontend,VITE_ENTRA_CLIENT_ID:''}));assert.throws(()=>prepareServerIdentityConfiguration({...frontend,VITE_ENTRA_TENANT_ID:'another'}));
});
test('public metadata probe calls the fixed Microsoft public URL, without Authorization or redirects',async()=>{
  const result=await checkPublicMetadata(async(url,options)=>{assert.equal(url,publicMetadataUrl);assert.equal(options.headers,undefined);assert.equal(options.credentials,'omit');assert.equal(options.redirect,'error');
    return new Response(JSON.stringify({issuer:publicMetadataUrl.split('/.well-known')[0],jwks_uri:'https://login.microsoftonline.com/9c6cb0e9-1c0e-4137-ac54-6ba138984ef2/discovery/v2.0/keys'}));});
  assert.equal(result.status,'OK');
  assert.equal((await checkPublicMetadata(async()=>new Response('{"issuer":"untrusted"}'))).status,'FAILED');
  assert.equal((await checkPublicMetadata(async()=>{throw Error('private-message');})).status,'UNAVAILABLE');
});
test('anonymous host probe uses only GET health and missing/invalid credentials; unreachable host stops the sequence',async()=>{
  let calls=0;
  const result=await checkAnonymousLocalHost(async(url,options)=>{calls++;assert.equal(options.method,'GET');assert.ok(url.startsWith('http://127.0.0.1:7071/'));return new Response('{}',{status:url.endsWith('/health')?200:401});});
  assert.equal(result.status,'OK');assert.equal(result.noBearerStatus,401);assert.equal(result.invalidBearerStatus,401);assert.equal(calls,3);
  calls=0;const failure=await checkAnonymousLocalHost(async()=>{calls++;throw Error('private-message');});assert.equal(failure.status,'UNAVAILABLE');assert.equal(calls,1);assert.ok(!JSON.stringify(failure).includes('private-message'));
});
test('reviewed 0002/0001 manifest remains intact without opening SQL or creating backups',async()=>{
  assert.ok(Object.values(await checkMigrationManifest()).every(Boolean));
});
