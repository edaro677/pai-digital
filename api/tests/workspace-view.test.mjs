import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import ts from 'typescript';
const root=new URL('../../src/',import.meta.url);
const source=await readFile(new URL('features/planning-workspace/viewModel.ts',root),'utf8');
const compiled=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext}}).outputText;
const {matches,validateAdvance,validateEvidence,validatePeriod,technicalState,fichaTitle}=await import('data:text/javascript;base64,'+Buffer.from(compiled).toString('base64'));
const advance={activity:'synthetic-activity-alpha-1',period:'2026-Q4',quantity:'9007199254740993.000100',narrative:'Avance sintético á 😀 漢字'};
const evidence={reportId:'synthetic-report',name:'Acta á 😀.pdf',storageReference:'demo:objeto:1',mediaType:'application/pdf',bytes:'1024'};
test('workspace search: accents, case, multiple terms and all known metadata, without changing values',()=>{
  assert.equal(matches(' ACOMPANAMIENTO  alfa ','Ficha ALFA','Acompañamiento académico'),true);
  assert.equal(matches('2026 dep-alfa','DEP-ALFA','Ciclo sintético 2026'),true);
  assert.equal(matches('sin resultados','Ficha ALFA'),false);assert.equal(matches('  ',null,undefined),true);
  assert.equal(matches('9007199254740993.000100',advance.quantity),true);
});
test('workspace advance validation preserves DecimalText, Unicode and opaque periods without inventing ranges',()=>{
  const original=structuredClone(advance);assert.deepEqual(validateAdvance(advance),{});assert.deepEqual(advance,original);
  for(const quantity of ['', '0','-1.000','9007199254740993.000100'])assert.deepEqual(validateAdvance({...advance,quantity}),{});
  assert.deepEqual(validatePeriod('Periodo institucional por definir'),{});
});
test('workspace advance: invalid decimals, missing activity and understandable field errors',()=>{
  for(const quantity of ['1,25','1e3','01.0',' 1','1.','NaN'])assert.ok(validateAdvance({...advance,quantity}).quantity);
  assert.ok(validateAdvance({...advance,activity:''}).activity);assert.ok(validateAdvance({...advance,narrative:'   '}).narrative);
  assert.ok(validateAdvance({...advance,narrative:'x'.repeat(4001)}).narrative);
  for(const value of ['', ' 2026-Q4','2026-Q4 ', 'x'.repeat(129),'abc\u0000','\ud800'])assert.ok(validatePeriod(value).period);
});
test('workspace reference: valid declaration is accepted without claiming file verification',()=>{
  const original=structuredClone(evidence);assert.deepEqual(validateEvidence(evidence),{});assert.deepEqual(evidence,original);
  assert.deepEqual(validateEvidence({...evidence,bytes:'0'}),{});assert.deepEqual(validateEvidence({...evidence,bytes:String(Number.MAX_SAFE_INTEGER)}),{});
});
test('workspace reference: URLs, paths, bad MIME, missing report and unsafe byte counts are rejected by field',()=>{
  for(const storageReference of ['https://example.invalid/file?token=secret','D:\\private\\file','', 'demo/object'])assert.ok(validateEvidence({...evidence,storageReference}).storageReference);
  for(const name of ['../file.pdf','folder/file.pdf','.', ' padded.pdf','bad\u0000.pdf','\ud800'])assert.ok(validateEvidence({...evidence,name}).name);
  for(const mediaType of ['PDF','Application/PDF','application/pdf; charset=utf-8'])assert.ok(validateEvidence({...evidence,mediaType}).mediaType);
  for(const bytes of ['', ' ', '-1','1.5','not-a-number','9007199254740992'])assert.ok(validateEvidence({...evidence,bytes}).bytes);
  assert.ok(validateEvidence({...evidence,reportId:''}).reportId);
});
test('workspace labels never invent an institutional state or a ficha title for unknown entities',()=>{
  assert.equal(technicalState('poc-draft'),'Borrador técnico');assert.equal(technicalState('poc-blocked'),'Bloqueado técnico');assert.equal(technicalState('Enviado'),'Estado técnico no reconocido');
  assert.equal(fichaTitle('synthetic-ficha-other'),'Ficha synthetic-ficha-other');
});
test('workspace has one shared implementation; institutional access remains gated and demo activation explicit',async()=>{
  const wrapper=await readFile(new URL('demo/DemoApp.tsx',root),'utf8');assert.match(wrapper,/export \{default\} from '..\/features\/planning-workspace\/PlanningWorkspace'/);assert.doesNotMatch(wrapper,/function|useState/);
  const entry=await readFile(new URL('features/planning-workspace/WorkspaceEntry.tsx',root),'utf8');assert.match(entry,/lazy\(\(\)=>import\('.\/PlanningWorkspace'\)\)/);assert.match(entry,/import\.meta\.env\.DEV/);assert.match(entry,/disabled=\{!accepted\}/);assert.match(entry,/<Workspace embedded/);
  const app=await readFile(new URL('App.tsx',root),'utf8');assert.match(app,/if \(!isAuthenticated\)/);assert.match(app,/<LoginPage/);
  const client=await readFile(new URL('demo/api.ts',root),'utf8');assert.doesNotMatch(client,/acquireToken|loginRedirect|createLocalQueryHandlers/);
});
test('workspace keeps query, draft and loaded periods separate, clears the empty report selection and exposes inline errors',async()=>{
  const view=await readFile(new URL('features/planning-workspace/PlanningWorkspace.tsx',root),'utf8');
  assert.match(view,/\[periodFilter,setPeriodFilter\]/);assert.match(view,/\[draftPeriod,setDraftPeriod\]/);assert.match(view,/period:draftPeriod/);assert.match(view,/else startNew\(activity\)/);
  assert.match(view,/aria-invalid/);assert.match(view,/FieldError/);assert.match(view,/noValidate/);
});
test('main modules reuse the gated workspace with their corresponding view, without duplicating controllers or forms',async()=>{
  for(const [path,page] of [['gestionar-pai/GestionarPaiPage','Fichas'],['reporte-trimestral/ReporteTrimestralPage','Avances'],['evidencias/EvidenciasPage','Evidencias'],['validacion-avances/ValidacionAvancesPage','Seguimiento'],['dashboard/DashboardPage','Inicio']]){
    const wrapper=await readFile(new URL('features/'+path+'.tsx',root),'utf8');assert.match(wrapper,/import WorkspaceEntry/);assert.ok(wrapper.includes('initialPage="'+page+'"'));assert.doesNotMatch(wrapper,/fetch\(|<form|MemoryUnitOfWork|acquireToken/);
  }
});
test('conflict review reads the current report without replacing unsaved fields; adoption is an explicit separate action',async()=>{
  const view=await readFile(new URL('features/planning-workspace/PlanningWorkspace.tsx',root),'utf8');
  const review=view.slice(view.indexOf('const reviewLatest='),view.indexOf('const adoptLatest='));assert.match(review,/setConflictSnapshot\(await request<Report>/);assert.doesNotMatch(review,/setNarrative|setQuantity|loadReport\(|method:'(?:POST|PATCH)'/);
  assert.match(view,/Cargar esta versión y descartar mis cambios/);assert.match(view,/errorStatus===409/);
});
test('primary navigation has exactly six modules; a report detail belongs to Seguimiento, not a ficha type',async()=>{
  const source=await readFile(new URL('features/planning-workspace/PlanningWorkspace.tsx',root),'utf8');const navigation=source.slice(source.indexOf('const pages:'),source.indexOf('const navigationLabel='));
  assert.deepEqual([...navigation.matchAll(/name:'([^']+)'/g)].map(x=>x[1]),['Inicio','Fichas','Detalle','Avances','Evidencias','Seguimiento']);
  assert.match(source,/name==='Inicio'\?'Dashboard'/);assert.match(source,/name==='Reporte'\?'Seguimiento'/);assert.match(source,/activeModule\(page\)===name/);assert.doesNotMatch(source,/Ficha de reporte|Abrir ficha de reporte/);
  assert.match(source,/readOnly onEdit=.*openReport\(report,'Avances'\)/);assert.match(source,/onEvidence=.*navigate\('Evidencias'\)/);
});
