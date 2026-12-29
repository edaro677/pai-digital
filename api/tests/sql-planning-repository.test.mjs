import test from 'node:test';import assert from 'node:assert/strict';
import {createLocalSqlUnitOfWork} from '../.local-build/composition/sql.js';
import {createHash} from 'node:crypto';
function database(options={}){
 let stored={portfolios:new Map(),details:new Map(),catalogs:new Map(),reviews:new Map(),commands:new Map(),links:[]},counter=0;const calls=[];let commits=0,rollbacks=0,closes=0;
 const rv=()=>{const b=Buffer.alloc(8);b.writeBigUInt64BE(BigInt(++counter));return b;};
 const transport={connect:async()=>({begin:async()=>{let draft=structuredClone(stored);return {execute:async q=>{calls.push(q);const p=Object.fromEntries(q.parameters.map(p=>[p.name,p.value])),sql=q.text;
  if(options.fail?.(q))throw Error('private-driver-info');
  for(const flag of ['ProgressSchemaCompatible','ProgressPermissionsCompatible','FormulationSchemaCompatible','FormulationPermissionsCompatible'])if(sql.includes(flag))return [{[flag]:options[flag]??1}];
  if(sql.includes('FROM pai.Reports WHERE Id'))return options.parentReport?[structuredClone(options.parentReport)]:[];
  if(sql.startsWith('SELECT PlanYear'))return draft.portfolios.has(p.year)?[structuredClone(draft.portfolios.get(p.year))]:[];
  if(sql.startsWith('SELECT ReportId,ReportVersion'))return draft.details.has(p.report)?[structuredClone(draft.details.get(p.report))]:[];
  if(/^(INSERT|UPDATE) pai.PlanningPortfolios/.test(sql)){const before=draft.portfolios.get(p.year);if(sql.startsWith('UPDATE')&&(!before||!Buffer.from(before.RV).equals(Buffer.from(p.expected))))return [];const row={PlanYear:Number(p.year),ConfigurationJson:p.document,RV:rv()};draft.portfolios.set(p.year,row);return [{RV:row.RV}];}
  if(/^(INSERT|UPDATE) pai.PlanningReportDetails/.test(sql)){const before=draft.details.get(p.report);if(sql.startsWith('UPDATE')&&(!before||!Buffer.from(before.RV).equals(Buffer.from(p.expected))))return [];const row={ReportId:p.report,ReportVersion:p.reportVersion,Difficulties:p.difficulties,HistoryJson:p.history,RV:rv()};draft.details.set(p.report,row);return [{RV:row.RV}];}
  if(sql.startsWith('SELECT')&&sql.includes('PlanningCatalogs c WHERE'))return [...draft.catalogs.values()].filter(r=>Number(r.PlanYear)===Number(p.year)&&JSON.parse(r.DocumentJson).activities.some(a=>a.activityId===p.activity));
  if(sql.startsWith('SELECT FichaId'))return draft.catalogs.has(p.ficha+':'+p.year)?[structuredClone(draft.catalogs.get(p.ficha+':'+p.year))]:[];
  if(sql.startsWith('SELECT ReportId'))return draft.reviews.has(p.report)?[structuredClone(draft.reviews.get(p.report))]:[];
  if(sql.startsWith('SELECT ScopeJson'))return draft.commands.has(p.scope)?[structuredClone(draft.commands.get(p.scope))]:[];
  if(sql.startsWith('SELECT ResultJson'))return [...draft.commands.values()].filter(r=>JSON.parse(r.ResultJson).assignmentProposal?.fichaId===p.ficha);
  if(sql.startsWith('INSERT INTO pai.ActivityGoals')){
   // Native DML without OUTPUT has no recordset, even when it inserts zero rows.
   const exists=draft.links.some(a=>a.activity===p.activity&&a.goal===p.goal);
   if(!exists)draft.links.push({activity:p.activity,goal:p.goal});
   if(!sql.includes('OUTPUT INSERTED.ActivityId, INSERTED.GoalId'))return undefined;
   return exists?[]:[{ActivityId:p.activity,GoalId:p.goal}];
  }
  if(/^(INSERT|UPDATE) pai.PlanningCatalogs/.test(sql)){const key=p.ficha+':'+p.year,before=draft.catalogs.get(key);if(sql.startsWith('UPDATE')&&(!before||!Buffer.from(before.RV).equals(Buffer.from(p.expected))))return [];const row={FichaId:p.ficha,PlanYear:Number(p.year),DocumentJson:p.document,RV:rv()};draft.catalogs.set(key,row);return [structuredClone(row)];}
  if(/^(INSERT|UPDATE) pai.PlanningReviews/.test(sql)){const before=draft.reviews.get(p.report);if(sql.startsWith('UPDATE')&&(!before||!Buffer.from(before.RV).equals(Buffer.from(p.expected))))return [];const row={ReportId:p.report,DocumentJson:p.document,RV:rv()};draft.reviews.set(p.report,row);return [structuredClone(row)];}
  if(sql.startsWith('INSERT pai.PlanningCommands')){if(draft.commands.has(p.scope))throw Error('duplicate');const row={ScopeJson:p.scope,RequestFingerprint:p.fingerprint,ResultJson:p.result,ScopeSha256:createHash('sha256').update(p.scope,'utf16le').digest('hex')};draft.commands.set(p.scope,row);return [{ScopeSha256:row.ScopeSha256}];}
  throw Error('UNHANDLED SQL DOUBLE');},commit:async()=>{stored=structuredClone(draft);commits++;},rollback:async()=>{rollbacks++;}};},close:async()=>{closes++;}})};
 return {transport,calls,stats:()=>({commits,rollbacks,closes}),snapshot:()=>structuredClone(stored)};
}
const input={fichaId:'synthetic-ficha',year:2027,line:'Línea á 😀',initiative:'Iniciativa',commitment:'Compromiso',responsibleIds:['synthetic-user'],goals:[{id:'synthetic-goal',code:'META-01',title:'Meta',indicator:'Indicador',unit:'cantidad'}],activities:[{activityId:'synthetic-activity',goalId:'synthetic-goal',weight:'100.00000000000000000000',quarters:['9007199254740993.000100',null,null,null],expectedProduct:'Producto'}],closes:[null,null,null,null],history:[]};
const scope='["synthetic-user","formulate","test-key"]';
const uow=db=>createLocalSqlUnitOfWork(db.transport,undefined,undefined,{progress:'when-compatible',formulation:true});
test('SQL planning adapter commits formulation, links and immutable command result; a separate connection recovers exact Unicode/Decimal and original replay',async()=>{
 const db=database(),first=await uow(db).runAtomic(async c=>{const catalog=await c.formulation.saveCatalog(input,null);await c.formulation.completeCommand(scope,'a'.repeat(64),{catalog});return catalog;});
 assert.ok(first.version.startsWith('rv1:'));assert.equal(db.snapshot().links.length,1);
 const second=await uow(db).runAtomic(async c=>({catalog:await c.formulation.getCatalog(input.fichaId,2027),replay:await c.formulation.findCommand(scope)}));assert.deepEqual(second.catalog,first);assert.deepEqual(second.replay.result.catalog,first);assert.equal(second.catalog.activities[0].quarters[0],'9007199254740993.000100');assert.equal(db.stats().closes,2);
 assert.ok(db.calls.filter(q=>q.parameters.some(p=>p.value===input.fichaId)).every(q=>!q.text.includes(input.fichaId)));
});
test('planning activation requires progress, registry, structural compatibility and exact minimum permissions; failure rolls back before callback',async()=>{
 for(const flag of ['ProgressSchemaCompatible','ProgressPermissionsCompatible','FormulationSchemaCompatible','FormulationPermissionsCompatible']){const db=database({[flag]:0});let entered=false;await assert.rejects(uow(db).runAtomic(async()=>{entered=true;}));assert.equal(entered,false);assert.equal(db.stats().commits,0);assert.equal(db.stats().rollbacks,1);assert.equal(db.stats().closes,1);}
 const db=database();await createLocalSqlUnitOfWork(db.transport,undefined,undefined,{progress:true}).runAtomic(c=>{assert.equal(c.formulation,undefined);});assert.ok(!db.calls.some(q=>q.text.includes('FormulationSchemaCompatible')));
 const sql=database();await uow(sql).runAtomic(()=>true);assert.ok(sql.calls.some(q=>q.text.includes("MigrationId='0003_planning_review'")));assert.ok(sql.calls.some(q=>q.text.includes("N'MigrationId',N'COLUMN'")));
});
test('link/ledger error rolls back catalog and every dependent write; no memory fallback or native error disclosure',async()=>{
 for(const needle of ['INSERT INTO pai.ActivityGoals','INSERT pai.PlanningCommands']){const db=database({fail:q=>q.text.startsWith(needle)});await assert.rejects(uow(db).runAtomic(async c=>{const catalog=await c.formulation.saveCatalog(input,null);await c.formulation.completeCommand(scope,'a'.repeat(64),{catalog});}),e=>!JSON.stringify(e).includes('private-driver-info'));
  assert.equal(db.snapshot().catalogs.size,0);assert.equal(db.snapshot().links.length,0);assert.equal(db.snapshot().commands.size,0);assert.equal(db.stats().rollbacks,1);}
});
test('SQL planning CAS rejects stale updates and immutable history rewrites; append-only links do not delete historical goals',async()=>{
 const db=database(),first=await uow(db).runAtomic(c=>c.formulation.saveCatalog(input,null));
 await assert.rejects(uow(db).runAtomic(c=>c.formulation.saveCatalog({...input,line:'No debe guardar'},'rv1:0000000000000000')),e=>e.code==='VERSION_CONFLICT');
 const next=await uow(db).runAtomic(c=>c.formulation.saveCatalog({...input,line:'Línea modificada'},first.version));assert.notEqual(next.version,first.version);assert.equal(db.snapshot().links.length,1);
 const evt={id:'synthetic-event',actor:'synthetic-user',duty:'planeacion',action:'formulacion-configurada',target:input.fichaId,note:'Motivo',at:'2027-03-15T13:00:00.000Z'};
 const history=await uow(db).runAtomic(c=>c.formulation.saveCatalog({...input,history:[evt]},next.version));await assert.rejects(uow(db).runAtomic(c=>c.formulation.saveCatalog(input,history.version)));assert.ok(!db.calls.some(q=>/DELETE|MERGE/i.test(q.text)));
});

test('catalog save returns a tabular link result for new and existing links, retaining exactly one link after update',async()=>{
 const db=database(),first=await uow(db).runAtomic(c=>c.formulation.saveCatalog(input,null));
 const second=await uow(db).runAtomic(c=>c.formulation.saveCatalog({...input,commitment:'Updated synthetic commitment'},first.version));
 assert.notEqual(second.version,first.version);assert.equal(db.snapshot().links.length,1);assert.equal(db.stats().rollbacks,0);
 const linkCommands=db.calls.filter(q=>q.text.startsWith('INSERT INTO pai.ActivityGoals'));
 assert.equal(linkCommands.length,2);assert.ok(linkCommands.every(q=>q.text.includes('OUTPUT INSERTED.ActivityId, INSERTED.GoalId')));
});
test('SQL review codec persists institutional origin only, versions transitions and rejects corrupt snapshots',async()=>{
 const db=database(),value={reportId:'synthetic-report',fichaId:input.fichaId,goalId:'synthetic-goal',origin:'verified-submission',state:'Enviado',validations:[],returnedVersion:null,history:[]};
 const r=await uow(db).runAtomic(c=>c.formulation.saveReview(value,null));const next=await uow(db).runAtomic(c=>c.formulation.saveReview({...value,state:'En revisión'},r.version));assert.equal(next.state,'En revisión');assert.notEqual(next.version,r.version);assert.deepEqual(await uow(db).runAtomic(c=>c.formulation.getReview(value.reportId)),next);
 await assert.rejects(uow(db).runAtomic(c=>c.formulation.saveReview({...value,origin:'synthetic-review'},next.version)));await assert.rejects(uow(db).runAtomic(c=>c.formulation.saveReview({...value,state:'Aprobado'},next.version)));assert.equal((await uow(db).runAtomic(c=>c.formulation.getReview(value.reportId))).state,'En revisión');
});
test('SQL portfolios and report difficulties recover from independent simulated connections without changing 0001 fields',async()=>{
 const parent={Id:'synthetic-report',ActivityId:'synthetic-activity',PeriodKey:'2027-Q1',QuantityText:'9007199254740993.000100',Narrative:'Logro original',State:'poc-draft',CreatedBy:'synthetic-user',UpdatedBy:'synthetic-user',CreatedAt:new Date('2027-03-15T13:00:00.000Z'),UpdatedAt:new Date('2027-03-15T13:00:00.000Z'),RV:Buffer.from([0,0,0,0,0,0,0,90])};
 const db=database({parentReport:parent}),portfolio={year:2027,lines:[{id:'line-one',title:'Línea sintética',visualIdentity:'azul'}],initiatives:[],goals:[],semaphoreConvention:'upper-provisional',history:[]},detail={reportId:parent.Id,reportVersion:'rv1:000000000000005a',difficulties:'Dificultades á 😀 漢字',history:[]};
 const saved=await uow(db).runAtomic(async c=>({portfolio:await c.formulation.savePortfolio(portfolio,null),detail:await c.formulation.saveReportDetail(detail,null)}));
 const loaded=await uow(db).runAtomic(async c=>({portfolio:await c.formulation.getPortfolio(2027),detail:await c.formulation.getReportDetail(parent.Id)}));assert.deepEqual(loaded,saved);assert.equal(parent.Narrative,'Logro original');assert.equal(parent.QuantityText,'9007199254740993.000100');assert.equal(db.stats().closes,2);
 await assert.rejects(uow(db).runAtomic(c=>c.formulation.saveReportDetail({...detail,difficulties:'No sobrescribir'},'rv1:0000000000000000')));assert.equal((await uow(db).runAtomic(c=>c.formulation.getReportDetail(parent.Id))).difficulties,detail.difficulties);
 const bad=database({parentReport:parent,fail:q=>q.text.startsWith('INSERT pai.PlanningReportDetails')});await assert.rejects(uow(bad).runAtomic(async c=>{await c.formulation.savePortfolio(portfolio,null);await c.formulation.saveReportDetail(detail,null);}));assert.equal(bad.snapshot().portfolios.size,0);assert.equal(bad.snapshot().details.size,0);
});

test('SQL JSON codec recovers quarterly snapshots through a separate simulated connection and rejects rewriting or omission',async()=>{
 const db=database(),value={reportId:'synthetic-report',fichaId:input.fichaId,goalId:'synthetic-goal',origin:'verified-submission',state:'Socializado',validations:[],returnedVersion:null,history:[],quarterHistory:{snapshots:[{
  id:'snapshot-one',report:{id:'synthetic-report',activityId:'synthetic-activity',period:'2027-Q1',quantity:'1.000',narrative:'Synthetic historical narrative',state:'poc-draft',version:'rv1:0000000000000001',createdBy:'synthetic-user',updatedBy:'synthetic-user',createdAt:'2027-03-15T13:00:00.000Z',updatedAt:'2027-03-15T13:00:00.000Z'},difficulties:null,evidenceIds:[],catalogVersion:'rv1:0000000000000002',catalog:{...input,version:'rv1:0000000000000002'},stage:'Socializado',capturedBy:'synthetic-user',capturedAt:'2027-03-15T13:00:00.000Z',fingerprint:'a'.repeat(64)
 }],adjustments:[],reopenings:[]}};
 const saved=await uow(db).runAtomic(c=>c.formulation.saveReview(value,null));assert.deepEqual(await uow(db).runAtomic(c=>c.formulation.getReview(value.reportId)),saved);
 for(const quarterHistory of [undefined,{...value.quarterHistory,snapshots:[]}])await assert.rejects(uow(db).runAtomic(c=>c.formulation.saveReview({...value,quarterHistory},saved.version)));
 assert.deepEqual((await uow(db).runAtomic(c=>c.formulation.getReview(value.reportId))).quarterHistory,value.quarterHistory);
});
