import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {SqlAutonomyRepository,requireAutonomyCompatibility} from '../.local-build/infrastructure/sql/repositories/autonomy.js';
import {SqlFormulationRepository} from '../.local-build/infrastructure/sql/repositories/formulation.js';
import ts from 'typescript';
import {createRequire} from 'node:module';
import {pathToFileURL} from 'node:url';
import {renderToStaticMarkup} from 'react-dom/server';
import {createElement} from 'react';
const require=createRequire(import.meta.url);
const transpile=source=>ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.ESNext,jsx:ts.JsxEmit.ReactJSX}}).outputText;
const moduleUrl=source=>'data:text/javascript;base64,'+Buffer.from(source).toString('base64');
const errorsUrl=moduleUrl(transpile(await readFile(new URL('../../src/api/errors.ts',import.meta.url),'utf8')));
const clientSource=transpile(await readFile(new URL('../../src/api/formulationAutonomy.ts',import.meta.url),'utf8')).replace("'./errors'",JSON.stringify(errorsUrl));
const {createFormulationAutonomyRuntime}=await import(moduleUrl(clientSource));

const rv=Buffer.from('0000000000000001','hex');
test('SQL ficha creation is parameterized and returns the stored rowversion; runtime values never enter SQL text',async()=>{
 const statements=[],input={id:'autotest-sql',dependencyId:'DEP-ALFA',cycleLabel:"Unicode á 漢字 ' ; --"};
 const session={execute:async s=>{statements.push(s);return s.text.startsWith('INSERT')?[{Id:input.id}]:[{Id:input.id,DependencyId:input.dependencyId,CycleLabel:input.cycleLabel,RV:rv}];}};
 const result=await new SqlAutonomyRepository(session).createFicha(input);assert.equal(result.cycleLabel,input.cycleLabel);assert.equal(result.version,'rv1:0000000000000001');assert.equal(statements.length,2);
 assert.ok(statements.every(s=>!s.text.includes(input.cycleLabel)));assert.ok(statements[0].parameters.some(p=>p.value===input.cycleLabel));
});
test('SQL scope and assignment writes cannot issue a grant, delete or update',async()=>{
 const statements=[],session={execute:async s=>{statements.push(s);return [{RV:rv,Id:'assignment'}];}},repo=new SqlAutonomyRepository(session);
 await repo.createScope({fichaId:'autotest-sql',year:2027,createdBy:'test-user',approvalReference:'a'.repeat(64),validFrom:'2026-12-17T12:00:00.000Z',validUntil:'2026-12-18T18:00:00.000Z'});
 await repo.createAssignment({id:'assignment',userId:'test-user',fichaId:'autotest-sql',capability:'poc:read',enabled:true,validFrom:'2026-12-17T12:00:00.000Z',validUntil:'2026-12-18T18:00:00.000Z'});
 assert.equal(statements.length,2);assert.ok(statements.every(s=>/^INSERT /.test(s.text)&&!/\b(GRANT|DELETE|UPDATE|ALTER|DROP)\b/i.test(s.text)));
});
test('SQL feature compatibility fails closed on absent schema or any missing permission',async()=>{
 let calls=0;await assert.rejects(requireAutonomyCompatibility({execute:async()=>{calls++;return [{compatible:0}];}}));assert.equal(calls,1);
 calls=0;await assert.rejects(requireAutonomyCompatibility({execute:async()=>{calls++;return [{compatible:calls===4?0:1}];}}));assert.equal(calls,4);
 calls=0;await requireAutonomyCompatibility({execute:async()=>{calls++;return [{compatible:1}];}});assert.equal(calls,10);
});
test('ficha-specific portfolios are read only from the new scoped table and never overwrite annual PlanningPortfolios',async()=>{
 const statements=[],repo=new SqlFormulationRepository({execute:async s=>{statements.push(s);return [];}});
 assert.equal(await repo.getPortfolio(2027,'autotest-sql'),null);assert.ok(statements[0].text.includes('FROM pai.PlanningFichaPortfolios WHERE FichaId=@ficha'));assert.equal(statements[0].parameters.find(p=>p.name==='ficha').value,'autotest-sql');
});
test('client requires isolated API and institutional SQL session; redirects, lab paths and workflow transitions are blocked',async()=>{
 let calls=0;const session={mode:'institutional-api',autonomy:true,pilot:false,sql:true,institutionalAuthentication:true,submissionEnabled:false,permissions:[],period:'2027-Q1'};
 const fetcher=async(url,options)=>{calls++;assert.equal(new URL(url).origin,'http://127.0.0.1:7072');assert.equal(options.redirect,'error');assert.equal(options.credentials,'omit');return new Response(JSON.stringify({data:session}),{status:200});};
 await assert.rejects(createFormulationAutonomyRuntime({origin:'http://127.0.0.1:7071',scope:'scope'},async()=>'token',fetcher));assert.equal(calls,0);
 const runtime=await createFormulationAutonomyRuntime({origin:'http://127.0.0.1:7072',scope:'scope'},async()=>'access-token',fetcher);assert.equal(calls,1);
 for(const path of ['/session','/api/poc/planning/action/test','/api/poc/reportes/test/enviar','//evil.test/api/poc/fichas','/api/poc/%2e%2e/fichas'])await assert.rejects(runtime.request(path));assert.equal(calls,1);
 await runtime.refreshSession();assert.equal(calls,2);
 const memory=async()=>new Response(JSON.stringify({data:{...session,sql:false}}));await assert.rejects(createFormulationAutonomyRuntime({origin:'http://127.0.0.1:7072',scope:'scope'},async()=>'token',memory));
});
test('React form renders real creation controls only for the autonomous mode without preloading the reference case',async()=>{
 const {frontendModule}=await import('./helpers/frontend-module.mjs');
 let source=transpile(await readFile(new URL('../../src/features/planning-workspace/FormulationPanel.tsx',import.meta.url),'utf8'));
 source=source.replaceAll("'./presentation'",JSON.stringify(await frontendModule(new URL('../../src/features/planning-workspace/presentation.ts',import.meta.url))));
 source=source.replaceAll('"react/jsx-runtime"',JSON.stringify(pathToFileURL(require.resolve('react/jsx-runtime')).href)).replaceAll("'react'",JSON.stringify(pathToFileURL(require.resolve('react')).href)).replaceAll("'../../api/errors'",JSON.stringify(errorsUrl));
 const {default:Form,autonomyCatalogIssue}=await import(moduleUrl(source));
 const props={fichaId:'autotest-render',activities:[],read:async()=>null,onPeriod:()=>{},onActivitySaved:async()=>{},institutional:true,canWrite:true,period:'2027-Q1',responsibleId:'admin-user',namespace:'autotest'};
 const html=renderToStaticMarkup(createElement(Form,{...props,autonomous:true}));
 assert.match(html,/>Crear actividad<\/summary>/);assert.ok(html.includes('Agregar meta e indicador'));assert.ok(html.includes('Justificaci'));assert.ok(!html.includes('C002-M01'));assert.ok(!html.includes('<fieldset disabled'));
 const readOnly=renderToStaticMarkup(createElement(Form,{...props,autonomous:true,canWrite:false}));assert.ok(readOnly.includes('<fieldset disabled'));assert.ok(!readOnly.includes('>Crear actividad</summary>'));
 const legacy=renderToStaticMarkup(createElement(Form,{...props,autonomous:false}));assert.ok(!legacy.includes('>Crear actividad</summary>'));assert.ok(!legacy.includes('Agregar meta e indicador'));
 const input={initiativeKind:'plan',goals:[{id:'g'}],activities:[{goalId:'g',weight:'33.333'},{goalId:'g',weight:'33.333'},{goalId:'g',weight:'33.334'}]};assert.equal(autonomyCatalogIssue(input),null);assert.match(autonomyCatalogIssue({...input,activities:input.activities.slice(0,2)}),/100/);assert.ok(autonomyCatalogIssue({...input,activities:[]}));
});
