import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {frontendModule} from './helpers/frontend-module.mjs';
const root=new URL('../../src/features/planning-workspace/',import.meta.url);
async function compile(url){return frontendModule(url);}
const modelUrl=await compile(new URL('viewModel.ts',root)),apiUrl=await compile(new URL('../../demo/api.ts',root));
const {parseSheetRoute,sheetHash,loadSheetContext}=await import(await compile(new URL('reportSheetModel.ts',root),{'../../demo/api':apiUrl,'./viewModel':modelUrl}));
const partsUrl=await compile(new URL('WorkspaceParts.tsx',root),{'./viewModel':modelUrl});
const {default:ReportSheet}=await import(await compile(new URL('ReportSheet.tsx',root),{'./WorkspaceParts':partsUrl,'./viewModel':modelUrl}));
const ficha={id:'synthetic-ficha-alpha',dependencyId:'DEP-ALFA',cycleLabel:'Ciclo sintético 2026',version:'v1'};
const activity={id:'synthetic-activity-alpha-1',fichaId:ficha.id,description:'Actividad sintética á',version:'v1'};
const report={id:'synthetic-report',activityId:activity.id,period:'2026-Q4',quantity:'9007199254740993.000100',narrative:'Avance sintético á 😀',state:'poc-draft',version:'rv-opaque',createdAt:'2026-10-27T13:00:00.000Z',updatedAt:'2026-10-27T13:00:00.000Z'};
const calls=[];
function read(overrides={}){return async path=>{calls.push(path);if(Object.hasOwn(overrides,path)){const value=overrides[path];if(value instanceof Error)throw value;return value;}if(path==='/api/poc/reportes/'+report.id)return report;if(path.endsWith('/actividades'))return [activity];if(path==='/api/poc/fichas/'+ficha.id)return ficha;if(path.includes('/reportes?period='))return [report];if(path.endsWith('/evidencias'))return [];if(path==='/audit')return [{id:'audit-demo',action:'poc:report-created',reportId:report.id,occurredAt:report.createdAt}];throw new Error('UNEXPECTED_READ');};}
test('sheet routes: new/existing round trip without storing any unsupported field',()=>{
  const route={kind:'new',activityId:activity.id,period:'2026-Q4'};assert.deepEqual(parseSheetRoute(sheetHash(route)),route);assert.deepEqual(parseSheetRoute('#reporte/'+report.id),{kind:'existing',id:report.id});assert.equal(parseSheetRoute('#unrelated'),null);
});
test('sheet routes reject duplicate keys, paths, invalid periods and malformed escapes',()=>{
  for(const hash of ['#reporte/nuevo?activity=a&activity=b','#reporte/../private','#reporte/%ZZ','#reporte/nuevo?period=%20Q4','#reporte/nuevo?canEdit=true','#reporte/nuevo?period=Q4&period=Q1'])assert.deepEqual(parseSheetRoute(hash),{kind:'invalid'});
});
test('sheet context joins authorized ficha/activity/report/evidence/history using only reads',async()=>{
  calls.length=0;const context=await loadSheetContext({kind:'existing',id:report.id},[ficha],'2025-Q1',read());assert.equal(context.ficha.id,ficha.id);assert.equal(context.period,'2026-Q4');assert.equal(context.activityId,activity.id);assert.deepEqual(context.report,report);assert.equal(context.audit.length,1);assert.ok(calls.includes('/api/poc/reportes/'+report.id+'/evidencias'));
});
test('new sheet resolves only an authorized activity; no report is created by opening it',async()=>{
  calls.length=0;const context=await loadSheetContext({kind:'new',activityId:activity.id,period:'2026-Q4'},[ficha],'2025-Q1',read({['/api/poc/fichas/'+ficha.id+'/reportes?period=2026-Q4']:[]}));assert.equal(context.report,null);assert.deepEqual(context.evidence,[]);assert.ok(calls.every(path=>!path.startsWith('/api/poc/reportes/')));
});
test('opening an activity-period with an existing draft reads that draft instead of presenting a duplicate creation',async()=>{
  const context=await loadSheetContext({kind:'new',activityId:activity.id,period:'2026-Q4'},[ficha],'2026-Q4',read());assert.equal(context.report.id,report.id);assert.deepEqual(context.report,report);
});
test('missing or unauthorized report errors stop context loading before unrelated data is read',async()=>{
  calls.length=0;const failure=new Error('NOT_FOUND');await assert.rejects(loadSheetContext({kind:'existing',id:report.id},[ficha],'2026-Q4',read({['/api/poc/reportes/'+report.id]:failure})),error=>error===failure);assert.deepEqual(calls,['/api/poc/reportes/'+report.id]);
});
test('cross-ficha response or unknown activity cannot reuse the previous sheet context',async()=>{
  await assert.rejects(loadSheetContext({kind:'new',activityId:'synthetic-beta-activity'},[ficha],'2026-Q4',read()),error=>error.status===404);
  await assert.rejects(loadSheetContext({kind:'existing',id:report.id},[ficha],'2026-Q4',read({['/api/poc/fichas/'+ficha.id+'/actividades']:[{...activity,fichaId:'synthetic-ficha-beta'}]})),error=>error.status===404);
});
test('invalid sheet route fails before any HTTP operation',async()=>{
  calls.length=0;await assert.rejects(loadSheetContext({kind:'invalid'},[ficha],'2026-Q4',read()),error=>error.status===400);assert.deepEqual(calls,[]);
});
function render(canEdit=true,overrides={}){return renderToStaticMarkup(createElement(ReportSheet,{ficha,activity,period:'2026-Q4',report,evidence:[],audit:[],session:{goals:[{activityId:activity.id,label:'Meta ilustrativa: 4 jornadas'}]},editor:createElement('div',{'data-editor':'shared'},'Shared form'),evidenceEditor:createElement('div',null,'Shared reference form'),busy:false,canEdit,onBack(){},onRefresh(){},...overrides}));}
test('sheet renders all required sections and explicitly pending observations/programming without fake fields',()=>{
  const html=render();for(const text of ['Detalle del avance trimestral','Información de la ficha institucional','Periodo de seguimiento','ACTIVIDAD RELACIONADA','Registro de cumplimiento','Observaciones de Planeación','Evidencias declaradas','Estado e historial disponible','Acciones disponibles'])assert.ok(html.includes(text));assert.match(html,/Campo independiente pendiente de contrato/);assert.match(html,/Meta ilustrativa/);assert.match(html,/data-editor="shared"/);assert.doesNotMatch(html,/<input[^>]*observ/i);
});
test('read-only permission removes the editor; exact decimal and Unicode remain visible',()=>{
  const html=render(false);assert.doesNotMatch(html,/data-editor="shared"/);assert.ok(html.includes(report.quantity));assert.ok(html.includes(report.narrative));assert.match(html,/Edición no disponible/);assert.match(html,/disabled=""[^>]*>Enviar a Planeación/);
});
test('sheet escapes narrative content instead of rendering markup as trusted evidence',()=>{
  const html=render(false,{report:{...report,narrative:'<script>synthetic()</script>'}});assert.doesNotMatch(html,/<script>/);assert.match(html,/&lt;script&gt;/);
});
test('internal Seguimiento detail is read-only and delegates edits/evidence to their existing modules',()=>{
  const html=render(true,{readOnly:true,onEdit(){},onEvidence(){}});assert.doesNotMatch(html,/data-editor="shared"|Shared reference form|Ficha de reporte/);assert.match(html,/Editar en Registro de avances/);assert.match(html,/Consultar o asociar en Evidencias/);assert.ok(html.includes(report.quantity));
});
test('one existing save/associate form is reused by the report sheet instead of duplicated business logic',async()=>{
  const source=await readFile(new URL('PlanningWorkspace.tsx',root),'utf8');assert.equal((source.match(/<form onSubmit=\{save\}/g)??[]).length,1);assert.equal((source.match(/<form onSubmit=\{associate\}/g)??[]).length,1);assert.match(source,/editor=\{advanceEditor\}/);assert.match(source,/evidenceEditor=\{evidenceEditor\}/);assert.match(source,/canEdit=\{canEditSheet\}/);
});
