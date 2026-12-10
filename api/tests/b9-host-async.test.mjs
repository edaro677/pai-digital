import {test} from 'node:test';
import assert from 'node:assert/strict';
import childProcess from 'node:child_process';
import {syncBuiltinESMExports} from 'node:module';
import {HttpRequest} from '@azure/functions';
import {assertLocalTrialHostAsync} from '../.local-build/composition/localDurableTrial.js';
import {prepareDraftTrial} from '../.local-build/composition/localDraftTrial.js';
import {privateConfig} from './helpers/b8-harness.mjs';

test('B9 awaits each OS result and rechecks expiry before dispatch',async()=>{
 const cfg=privateConfig();let now='2000-01-01T00:00:00.000Z',release,calls=0;
 const guard=prepareDraftTrial(JSON.stringify(cfg),{now:()=>now},{executionAuthorized:()=>true,
  assertHost:()=>new Promise(resolve=>{release=resolve;})});
 const handler=guard.wrap(async()=>{calls++;return {status:200};},{validateAuthorization:async()=>({})},'fichas');
 const running=handler(new HttpRequest({method:'GET',url:'http://localhost/api/poc/fichas'}));
 await new Promise(resolve=>setImmediate(resolve));assert.equal(calls,0);
 now=cfg.validUntil;release();assert.equal((await running).status,404);assert.equal(calls,0);
});

test('B9 OS checks do not block timers, run once per request, serialize children and fail closed',
 {skip:process.platform!=='win32'||!process.versions.node.startsWith('24.')},async()=>{
 const env={PAI_POC_LOCAL_ONLY:'1',AZURE_FUNCTIONS_ENVIRONMENT:'Development',AzureWebJobsStorage:'UseDevelopmentStorage=true',
  FUNCTIONS_WORKER_RUNTIME:'node',PAI_API_PERSISTENCE:'sql-local',WEBSITE_HOSTNAME:'127.0.0.1:7071'};
 const saved=Object.fromEntries(Object.keys(env).map(key=>[key,process.env[key]]));Object.assign(process.env,env);
 const original=childProcess.execFile;let active=0,maxActive=0,calls=0,approved=true,heartbeat=false;
 childProcess.execFile=function(executable,args,options,callback){
  assert.equal(executable,'C:/Windows/System32/WindowsPowerShell/v1.0/powershell.exe');
  assert.ok(args.some(value=>value.replaceAll('\\','/').endsWith('/scripts/check-l8e4-host.ps1')));
  assert.equal(args.at(-1),String(process.pid));assert.equal(options.timeout,10000);
  assert.equal(options.windowsHide,true);assert.equal(options.shell,false);
  assert.deepEqual(Object.keys(options.env).sort(),['PATH','PSModulePath','SystemRoot','WINDIR']);
  calls++;active++;maxActive=Math.max(maxActive,active);
  setTimeout(()=>{active--;callback(null,JSON.stringify({trusted:approved}));},15);
 };syncBuiltinESMExports();
 try{
  setTimeout(()=>{heartbeat=true;},0);
  await Promise.all([assertLocalTrialHostAsync(),assertLocalTrialHostAsync(),assertLocalTrialHostAsync()]);
  assert.equal(heartbeat,true);assert.equal(calls,3);assert.equal(maxActive,1);
  approved=false;await assert.rejects(assertLocalTrialHostAsync(),error=>error.code==='ACCESS_DENIED');
  approved=true;await assertLocalTrialHostAsync();assert.equal(calls,5); // No cached trust or poisoned queue.
 }finally{
  childProcess.execFile=original;syncBuiltinESMExports();
  for(const [key,value]of Object.entries(saved)){if(value===undefined)delete process.env[key];else process.env[key]=value;}
 }
});
