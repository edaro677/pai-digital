import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {frontendModule} from './helpers/frontend-module.mjs';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
const root=new URL('../../src/features/planning-workspace/',import.meta.url);
async function compile(name){return frontendModule(new URL(name,root));}
const model=await compile('dashboardModel.ts'),viewModel=await compile('viewModel.ts'),api=await compile('../../demo/api.ts');
const {dashboardSummary,readDashboardEvidence}=await import(model);
const {default:Dashboard}=await import(await compile('DashboardPanel.tsx',{'./dashboardModel':model,'./viewModel':viewModel,'../../demo/api':api}));
const ficha={id:'authorized',dependencyId:'DEP-A',cycleLabel:'Ciclo sintético 2026',version:'1'};
const activities=[{id:'a',fichaId:'authorized',description:'Actividad á',version:'1'},{id:'b',fichaId:'authorized',description:'Sin reporte',version:'1'},{id:'private',fichaId:'other',description:'PRIVATE',version:'1'}];
const report={id:'r',activityId:'a',period:'2026-Q4',state:'poc-draft',quantity:'9007199254740993.001'};
test('Dashboard counts only selected authorized ficha and exact period; does not interpret quantity as percent',()=>{
  const result=dashboardSummary(ficha.id,'2026-Q4',activities,[report,{...report,id:'old',period:'2025-Q4'},{...report,id:'secret',activityId:'private'}]);
  assert.equal(result.activities.length,2);assert.equal(result.reportedActivities,1);assert.equal(result.drafts,1);assert.deepEqual(result.reports,[report]);assert.equal(result.reports[0].quantity,report.quantity);
  assert.equal(dashboardSummary(ficha.id,'2026-Q1',activities,[report]).reports.length,0);
  assert.equal(dashboardSummary('',report.period,activities,[report]).activities.length,0);
});
test('evidence aggregation reads every scoped report, preserves zero and rejects failure rather than inventing zero',async()=>{
  const calls=[];
  const rows=await readDashboardEvidence([report,{...report,id:'r2'}],async path=>{calls.push(path);return path.includes('/r2/')?[]:[{id:'e',reportId:'r',status:'declared',target:{kind:'activity',activityId:report.activityId}}];});
  assert.equal(calls.length,2);assert.equal(rows.length,1);
  assert.deepEqual(await readDashboardEvidence([],()=>{throw Error();}),[]);
  await assert.rejects(readDashboardEvidence([report],async()=>{throw Error('unavailable');}));
  await assert.rejects(readDashboardEvidence([report],async()=>[{reportId:'private',status:'declared'}]));
  await assert.rejects(readDashboardEvidence([report],async()=>[{reportId:'r',status:'verified'}]));
});
test('Dashboard exposes pending institutional indicators and accessible record signals, without simulated percentages',()=>{
  const html=renderToStaticMarkup(createElement(Dashboard,{fichas:[ficha],selected:ficha,activities,reports:[report],period:'2026-Q4',busy:false,onQuery(){}}));
  for(const text of ['Avance institucional','Avance por líneas estratégicas','Seguimiento por dependencia','Referencias declaradas','Pendiente de fórmula aprobada','Sin reporte','Borrador registrado','DATOS SINTÉTICOS'])assert.ok(html.includes(text),text);
  assert.ok(!html.includes('PRIVATE'));assert.doesNotMatch(html,/64%|62%|71%|58%|Ficha de reporte/);
  for(const filter of ['Dependencia del Dashboard','Vigencia del Dashboard','Trimestre del Dashboard','Línea estratégica del Dashboard'])assert.ok(html.includes(filter));
  assert.ok(html.includes('disabled="" aria-label="Línea estratégica'));
});
test('Dashboard menu and existing composition stay available without a standalone report module',async()=>{
  const navigation=await readFile(new URL('../../src/app/navigation.ts',import.meta.url),'utf8');
  const composition=await readFile(new URL('../../src/app/ModuleContent.tsx',import.meta.url),'utf8');
  const view=await readFile(new URL('PlanningWorkspace.tsx',root),'utf8');
  assert.match(navigation,/name:'Dashboard'/);assert.match(composition,/case 'Dashboard':/);assert.match(view,/<DashboardPanel /);
  assert.doesNotMatch(navigation,/Ficha de reporte/);assert.doesNotMatch(view,/Ficha de reporte/);
});
