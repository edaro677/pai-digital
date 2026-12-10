import test from 'node:test';
import assert from 'node:assert/strict';
import {frontendModule} from './helpers/frontend-module.mjs';
import {harness} from './helpers/b8-harness.mjs';
const {prepareDraftCreation,prepareDraftUpdate,draftTrialPlan:p}=await import(await frontendModule(new URL('../../src/features/institutional/draftTrialPlan.ts',import.meta.url)));
const {MutationJournal}=await import(await frontendModule(new URL('../../src/features/planning-workspace/workspaceData.ts',import.meta.url)));
const {createInstitutionalClient,institutionalConfiguration,approvedApiScope}=await import(await frontendModule(new URL('../../src/api/institutional.ts',import.meta.url)));
const {ApiError}=await import(await frontendModule(new URL('../../src/api/errors.ts',import.meta.url)));
const report=()=>({id:'synthetic-generated-report',activityId:p.activityId,period:p.period,state:'poc-draft',version:'valid-opaque-token',quantity:p.quantity,narrative:p.narrative,createdAt:'2000-01-01T00:00:00.000Z',updatedAt:'2000-01-01T00:00:00.000Z'});
test('descriptores B8 preservan DecimalText/Unicode, clave fija, versión y recibo existente',()=>{
 const create=prepareDraftCreation(),update=prepareDraftUpdate(report());
 assert.equal(create.body.quantity,'9007199254740993.000100');assert.equal(create.body.narrative,p.narrative);assert.equal(create.receipt,'id');
 assert.equal(update.method,'PATCH');assert.equal(update.body.expectedVersion,report().version);assert.equal(update.body.quantity,p.nextQuantity);
 for(const change of [{activityId:'other'},{period:'other'},{state:'Enviado'}])assert.throws(()=>prepareDraftUpdate({...report(),...change}));
});
test('cliente institucional real sigue bloqueando ambos comandos antes de obtener token o hacer red',async()=>{
 let tokens=0,network=0;
 const client=createInstitutionalClient(institutionalConfiguration('http://localhost:5173',approvedApiScope,true),async()=>{tokens++;return 'not-used';},async()=>{network++;throw new Error();});
 for(const command of [prepareDraftCreation(),prepareDraftUpdate(report())])await assert.rejects(client(command.path,command),e=>e.status===403);
 assert.equal(tokens,0);assert.equal(network,0);
});
test('diario existente conserva clave/cuerpo tras resultado ambiguo y exige recuperación manual',async()=>{
 const journal=new MutationJournal(),command=prepareDraftCreation();journal.begin(command);command.body.narrative='later UI changes';
 let calls=0;
 await assert.rejects(journal.run(async()=>{calls++;throw new ApiError(0,'NETWORK_UNAVAILABLE');},async()=>{}));
 assert.equal(calls,1);assert.equal(journal.pending,true);
 let confirmation=0;
 await journal.run(async attempt=>{calls++;assert.equal(attempt.key,p.createKey);assert.equal(attempt.body.narrative,p.narrative);return {id:'synthetic-generated-report'};},async id=>{confirmation++;assert.equal(id,'synthetic-generated-report');});
 assert.equal(calls,2);assert.equal(confirmation,1);assert.equal(journal.pending,false);
});
test('descriptores React recorren los controladores/servicios existentes con dobles y sin transporte de red',async()=>{
 const h=harness(),create=prepareDraftCreation();
 const created=await h.dispatch('create',{body:create.body,key:create.key});assert.equal(created.status,201);
 const dto=(await h.dispatch('get',{id:created.jsonBody.data.id})).jsonBody.data;
 const update=prepareDraftUpdate(dto);h.advance();
 const modified=await h.dispatch('update',{id:dto.id,body:update.body,key:update.key});assert.equal(modified.status,200);
 assert.equal((await h.dispatch('get',{id:dto.id})).jsonBody.data.quantity,p.nextQuantity);
});
