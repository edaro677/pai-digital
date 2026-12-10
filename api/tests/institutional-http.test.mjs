// Client/controller integration ONLY against a loopback test host and identity doubles.
// This file never contacts the institutional Functions host, Entra or SQL Server.
import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {once} from 'node:events';
import {HttpRequest} from '@azure/functions';
import {frontendModule} from './helpers/frontend-module.mjs';
import {fixtures,reportInput} from './fixtures/memory.mjs';
import {harness,configuration,signedToken,epoch} from './fixtures/identity.mjs';
import {MemoryUnitOfWork} from '../.local-build/infrastructure/memory/unitOfWork.js';
import {createApplicationHandlers,createLocalAuthorization} from '../.local-build/composition/queries.js';
import {FichaAuthorizationService} from '../.local-build/application/authorization/service.js';
import {reportTools} from '../.local-build/infrastructure/reportTools.js';
const {createInstitutionalClient,institutionalConfiguration,approvedApiScope}=await import(await frontendModule(new URL('../../src/api/institutional.ts',import.meta.url)));
const {loadFichaData,loadReportData}=await import(await frontendModule(new URL('../../src/features/planning-workspace/workspaceData.ts',import.meta.url)));

async function host(deny,work){
  const f=fixtures(),h=harness();
  const report={...reportInput(f,{period:'2026-Q4'}),version:'test-opaque-version'};
  const memory=new MemoryUnitOfWork({...f.seed,reports:[report]});
  const auth=deny?createLocalAuthorization(configuration.tenantId,h.clock):new FichaAuthorizationService(configuration.tenantId,h.clock,{isApplicable:()=>true});
  const handlers=createApplicationHandlers(h.validator,memory,auth,h.clock,reportTools);
  const server=createServer(async(req,res)=>{
    try{
      const url=new URL(req.url,'http://127.0.0.1');let name,params={};
      if(url.pathname==='/api/poc/fichas')name='fichas';
      else{const m=/^\/api\/poc\/(fichas|reportes)\/([^/]+)(?:\/(actividades|reportes|evidencias))?$/.exec(url.pathname);
        if(m){name=m[1]==='fichas'?(m[3]==='actividades'?'actividades':m[3]==='reportes'?'reportes':'ficha'):(m[3]==='evidencias'?'listEvidence':'getReport');params={[m[1]==='fichas'?'fichaId':'reportId']:m[2]};}}
      if(!name||req.method!=='GET'){res.writeHead(404);res.end('{}');return;}
      const response=await handlers[name](new HttpRequest({url:url.href,method:'GET',params,headers:{Authorization:req.headers.authorization??''}}));
      res.writeHead(response.status,{'Content-Type':'application/json'});res.end(JSON.stringify(response.jsonBody));
    }catch{res.writeHead(500);res.end('{}');}
  });
  server.listen(0,'127.0.0.1');await once(server,'listening');
  try{
    const config=institutionalConfiguration('http://127.0.0.1:'+server.address().port,approvedApiScope,true);
    const token=await signedToken({oid:f.seed.users[0].directoryObjectId});
    const expiredToken=await signedToken({oid:f.seed.users[0].directoryObjectId,nbf:epoch/1000-120,exp:epoch/1000-31});
    await work({client:createInstitutionalClient(config,async()=>token),invalid:createInstitutionalClient(config,async()=> 'invalid-test-token'),expired:createInstitutionalClient(config,async()=>expiredToken),f,report});
  }finally{await new Promise(resolve=>{server.close(resolve);server.closeAllConnections();});}
}
test('authenticated client reads ficha/activity/report/evidence through existing controllers; another ficha remains hidden (identity doubles)',()=>host(false,async({client,invalid,f,report})=>{
  const fichas=await client('/api/poc/fichas');assert.deepEqual(fichas.map(row=>row.id),[f.fichaAlpha]);
  const read=async(path,options)=>path==='/audit'?[]:client(path,options);
  const context=await loadFichaData(f.fichaAlpha,'2026-Q4',read);assert.equal(context.activities.length,2);assert.equal(context.reports.length,1);
  const detail=await loadReportData(report.id,context.activities,read);assert.equal(detail.report.version,report.version);assert.deepEqual(detail.evidence,[]);
  await assert.rejects(client('/api/poc/fichas/'+f.fichaBeta),error=>error.status===404);
  await assert.rejects(client('/api/poc/fichas/'+f.fichaBeta+'/actividades'),error=>error.status===404);
  await assert.rejects(invalid('/api/poc/fichas'),error=>error.status===401);
}));
test('default institutional denial is preserved; client does not populate a memory/lab fallback (identity doubles)',()=>host(true,async({client,f})=>{
  assert.deepEqual(await client('/api/poc/fichas'),[]);
  await assert.rejects(client('/api/poc/fichas/'+f.fichaAlpha),error=>error.status===404);
}));
test('server rejects an expired signed fixture token before resource reads (loopback test host only)',()=>host(false,async({expired})=>{
  await assert.rejects(expired('/api/poc/fichas'),error=>error.status===401);
  await assert.rejects(expired('/api/poc/reportes/synthetic-report'),error=>error.status===401);
}));
