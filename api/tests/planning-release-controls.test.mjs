import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {HttpRequest} from '@azure/functions';
import {planningReadCheck} from '../scripts/check-planning-runtime.mjs';
import {createPlanningReads} from '../.local-build/composition/planning.js';
import {fixtures} from './fixtures/memory.mjs';
import {MemoryUnitOfWork} from '../.local-build/infrastructure/memory/unitOfWork.js';
import {FichaAuthorizationService} from '../.local-build/application/authorization/service.js';
import {reportTools} from '../.local-build/infrastructure/reportTools.js';
import {verifyPlanningArtifacts} from '../scripts/plan-planning-migration.mjs';
const read=p=>readFile(new URL('../'+p,import.meta.url),'utf8');
test('file-only migration verification never infers applied state or missing effective grants',async()=>{
 const result=await verifyPlanningArtifacts();assert.equal(result.status,'FILES_VERIFIED');assert.equal(result.databaseState,'NOT_QUERIED');assert.equal(result.sqlConnections,0);assert.equal(result.corePermissionEntries,18);assert.equal(result.additionalCorePermissions,undefined);
});
test('versioned planning grant is exactly the seventeen missing core permissions, with no optional grants or collation-dependent comparisons',async()=>{
 const proposal=JSON.parse(await read('migrations/0003_planning_review/permissions.proposed.json')),source=await read('security/planning-runtime/r1/grant.proposed.sql'),manifest=JSON.parse(await read('security/planning-runtime/r1/manifest.json'));
 const tuples=[...source.matchAll(/\('(pai\.[A-Za-z]+)',(NULL|'[A-Za-z]+'),'([A-Z]+)'\)/g)].map(m=>({object:m[1],...(m[2]==='NULL'?{}:{column:m[2].slice(1,-1)}),permission:m[3]}));
 const canonical=v=>JSON.stringify(v.map(x=>[x.object,x.column??'',x.permission]).sort());assert.equal(tuples.length,17);assert.equal(canonical(tuples),canonical(proposal.core.filter(p=>p.object!=='pai_meta.SchemaMigrations')));
 for(const [name,hash] of [['grant.proposed.sql',manifest.grantSha256],['verify.sql',manifest.verifySha256]]){const text=await read('security/planning-runtime/r1/'+name);assert.equal(createHash('sha256').update(text).digest('hex'),hash);assert.doesNotMatch(text,/p\.permission_name\s*=/);assert.match(text,/COLLATE Latin1_General_100_BIN2/);}
 assert.match(source,/IF @Unchanged COLLATE/);assert.match(source,/ROLLBACK/);assert.match(source,/ISNULL\(IS_ROLEMEMBER/);
});
test('operator backup, migration and authorization entries default to zero SQL connections',{skip:process.platform!=='win32'},()=>{
 for(const script of ['backup-current-planning.ps1','apply-planning-migration.ps1','authorize-planning-runtime.ps1']){const run=spawnSync('pwsh.exe',['-NoLogo','-NoProfile','-File',fileURLToPath(new URL('../scripts/'+script,import.meta.url))],{encoding:'utf8',windowsHide:true,timeout:10000});assert.equal(run.status,0,run.stderr);const output=JSON.parse(run.stdout.trim());assert.equal(output.sqlConnections,0);}
});
function transport(compatible=true){const calls=[],stats={commit:0,rollback:0,close:0};return {calls,stats,connect:async()=>({begin:async isolation=>{assert.equal(isolation,'SERIALIZABLE');return {execute:async s=>{calls.push(s.text);assert.match(s.text.trim(),/^SELECT\b/i);for(const field of ['ProgressSchemaCompatible','ProgressPermissionsCompatible','FormulationSchemaCompatible','FormulationPermissionsCompatible'])if(s.text.includes(' AS '+field))return [{[field]:field==='FormulationSchemaCompatible'&&!compatible?0:1}];return [];},commit:async()=>{stats.commit++;},rollback:async()=>{stats.rollback++;}};},close:async()=>{stats.close++;}})};}
test('native-read readiness uses the existing SQL repositories, commits only reads and rejects missing0003 without fallback',async()=>{
 const db=transport(),r=await planningReadCheck(db);assert.equal(r.adapter,'SqlUnitOfWork');assert.equal(r.formulationEnabled,true);assert.equal(r.catalogFound,false);assert.equal(r.goalRows,0);assert.equal(r.writes,0);assert.deepEqual(db.stats,{commit:1,rollback:0,close:1});assert.ok(db.calls.some(s=>s.includes('FROM pai.PlanningCatalogs')));assert.ok(db.calls.some(s=>s.includes('FROM pai.PlanningPortfolios')));
 const missing=transport(false);await assert.rejects(planningReadCheck(missing),e=>e.code==='SQL_SCHEMA_INCOMPATIBLE');assert.deepEqual(missing.stats,{commit:0,rollback:1,close:1});assert.ok(!missing.calls.some(s=>s.includes('SELECT FichaId,PlanYear,DocumentJson')));
});
test('prepared institutional planning reads still deny a missing private role mapping and cannot enable POST',async()=>{
 const f=fixtures(),clock={now:()=> '2027-03-15T13:00:00.000Z'},identity={tenantId:f.seed.users[0].tenantId,objectId:f.seed.users[0].directoryObjectId,expiresAt:'2027-03-15T14:00:00.000Z'};
 const handler=createPlanningReads({validateAuthorization:async()=>identity},new MemoryUnitOfWork(f.seed),new FichaAuthorizationService(identity.tenantId,clock,{isApplicable:()=>true}),{resolve:async()=>null},clock,reportTools);
 const get=await handler(new HttpRequest({method:'GET',url:'http://localhost/api/poc/planning/catalog/'+f.fichaAlpha+'?year=2027',params:{kind:'catalog',id:f.fichaAlpha}}));assert.equal(get.status,404);
 const post=await handler(new HttpRequest({method:'POST',url:'http://localhost/api/poc/planning/catalog/'+f.fichaAlpha,params:{kind:'catalog',id:f.fichaAlpha},body:{string:'{}'}}));assert.equal(post.status,403);
});
