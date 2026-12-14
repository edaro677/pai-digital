import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {SharePointEvidenceVerifier} from '../.local-build/infrastructure/documents/sharePointVerifier.js';
import {SqlFormulationRepository} from '../.local-build/infrastructure/sql/repositories/formulation.js';
import {progressReadCheck} from '../scripts/check-progress-runtime.mjs';

test('direct revision pins exactly eight statements for the restricted principal, without roles or extra grants',()=>{
  const root=new URL('../security/progress-runtime/r2/',import.meta.url),m=JSON.parse(readFileSync(new URL('manifest.json',root),'utf8'));
  const grant=readFileSync(new URL('grant.sql',root),'utf8'),verify=readFileSync(new URL('verify.sql',root),'utf8'),hash=s=>createHash('sha256').update(s).digest('hex');
  assert.equal(hash(grant),m.grantSha256);assert.equal(hash(verify),m.verifySha256);
  const statements=[...grant.matchAll(/GRANT (SELECT|INSERT|UPDATE)(?: \((\w+)\))? ON OBJECT::pai\.(\w+) TO /g)].map(x=>[x[1],x[2]??'',x[3]]);
  assert.equal(statements.length,8);assert.equal(statements.filter(x=>x[0]==='SELECT').length,4);assert.equal(statements.filter(x=>x[0]==='INSERT').length,3);
  assert.deepEqual(statements.filter(x=>x[0]==='UPDATE'),[['UPDATE','OutcomeProgressJson','IdempotencyRecords']]);
  assert.doesNotMatch(grant,/ALTER ROLE|ADD MEMBER|WITH GRANT OPTION|GRANT DELETE|CREATE ROLE|GRANT CONTROL/i);
  assert.match(verify,/authp.grantee_principal_id=@Runtime/);assert.match(verify,/sid=SUSER_SID\(@Login\)/);assert.match(verify,/THROW 52503/);
});
test('0003 is a pinned proposal with five tables, foreign keys, rowversions, atomic application and data-preserving down',()=>{
  const root=new URL('../migrations/0003_planning_review/',import.meta.url),m=JSON.parse(readFileSync(new URL('sha256.json',root),'utf8'));
  for(const name of ['up.sql','verify.sql','down.sql'])assert.equal(createHash('sha256').update(readFileSync(new URL(name,root))).digest('hex'),m[name]);
  const up=readFileSync(new URL('up.sql',root),'utf8'),down=readFileSync(new URL('down.sql',root),'utf8');
  assert.equal((up.match(/CREATE TABLE pai\./g)??[]).length,5);assert.equal((up.match(/RV rowversion/g)??[]).length,5);
  assert.match(up,/LOCAL_PLANNING_0003/);assert.match(up,/REFERENCES pai.ReportSubmissions\(ReportId\)/);assert.match(up,/BEGIN TRANSACTION/);assert.match(up,/ROLLBACK/);
  assert.match(down,/THROW 52706/);assert.match(down,/COUNT_BIG\(\*\) FROM pai.PlanningCommands/);assert.doesNotMatch(up,/GRANT |ALTER ROLE|WITH REPLACE/i);
  for(const sql of [up,down]){assert.match(sql,/MigrationId='0001_initial'/);assert.match(sql,/ISNULL\(CONVERT\(nvarchar\(128\),SERVERPROPERTY\('InstanceName'\)\),N''\)/);assert.match(sql,/pai\.migration\.database/);}
  assert.doesNotMatch(up,/IF @CatalogHash<>\(SELECT/);assert.doesNotMatch(down,/IF @CatalogHash<>\(SELECT/);
  const trial=readFileSync(new URL('trial-rollback.sql',root));assert.equal(createHash('sha256').update(trial).digest('hex'),m['trial-rollback.sql']);assert.match(trial.toString(),/ROLLBACK/);assert.match(trial.toString(),/DB_NAME\(\) COLLATE Latin1_General_100_BIN2<>N'pai_poc_migration_test'/);
});
test('prepared SQL formulation repository scopes reads, preserves parameterization and rejects synthetic review persistence',async()=>{
  const queries=[],repo=new SqlFormulationRepository({async execute(q){queries.push(q);return [];}});
  assert.equal(await repo.getCatalog('ficha-plan',2027),null);assert.equal(await repo.forActivity('activity-plan','2027-Q1'),null);
  assert.ok(queries.every(q=>!q.text.includes('ficha-plan')&&!q.text.includes('activity-plan')));assert.equal(queries[0].parameters[1].value,'2027');
  await assert.rejects(repo.saveReview({reportId:'r',origin:'synthetic-review'},null));assert.equal(queries.length,2);
});
test('SharePoint verifier preparation rejects nonexistent, unauthorized, mutable or cross-library objects; never accepts an eTag as a digest',async()=>{
  const input={id:'e',target:{kind:'activity',activityId:'a'},storageReference:'opaque:reference',name:'Acta.pdf',mediaType:'application/pdf',sizeBytes:10};
  const scope={siteId:'approved-site',driveId:'approved-drive'},context={report:{id:'r'},actorId:'user'};
  const good={exists:true,file:true,...scope,itemId:'item',immutableVersion:'version-1',sha256:'a'.repeat(64),digestSource:'content-bytes',mediaType:input.mediaType,sizeBytes:10,authorizedReportId:'r',authorizedActorId:'user'};
  const clock={now:()=> '2027-03-15T13:00:00.000Z'};
  for(const override of [{exists:false},{driveId:'other'},{authorizedActorId:'other'},{immutableVersion:''},{sha256:'etag-value'},{digestSource:'metadata'},{sizeBytes:11}]){
    const verifier=new SharePointEvidenceVerifier(scope,{inspect:async()=>({...good,...override})},clock);await assert.rejects(verifier.verify(input,context));
  }
  const trustedDouble=new SharePointEvidenceVerifier(scope,{inspect:async()=>good},clock);assert.equal((await trustedDouble.verify(input,context)).status,'verified');
  assert.throws(()=>new SharePointEvidenceVerifier({siteId:'https://arbitrary.invalid',driveId:'d'},{},clock));
});
test('native progress read checker uses only SELECT repositories and rejects missing SQL capability',async()=>{
  const operations=[];const tx={async execute(q){operations.push(q.text);if(q.text.includes('ProgressSchemaCompatible'))return [{ProgressSchemaCompatible:1}];if(q.text.includes('ProgressPermissionsCompatible'))return [{ProgressPermissionsCompatible:1}];return [];},async commit(){},async rollback(){}};
  const transport={async connect(){return {async begin(){return tx;},async close(){}};}};
  const result=await progressReadCheck(transport);assert.equal(result.progressEnabled,true);assert.equal(result.writes,0);assert.ok(operations.every(q=>/^\s*SELECT/.test(q)));
  tx.execute=async()=>[];await assert.rejects(progressReadCheck(transport),e=>e.code==='SQL_WORK_FAILED'&&e.cause===undefined);
});
