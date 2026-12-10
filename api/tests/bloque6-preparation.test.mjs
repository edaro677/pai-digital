// Preparación exclusivamente sintética. No conecta con SQL, Entra o el host institucional.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {HttpRequest} from '@azure/functions';
import {fixtures} from './fixtures/memory.mjs';
import {harness, configuration, signedToken} from './fixtures/identity.mjs';
import {MemoryUnitOfWork} from '../.local-build/infrastructure/memory/unitOfWork.js';
import {FichaAuthorizationService} from '../.local-build/application/authorization/service.js';
import {ReadFichaQueries} from '../.local-build/application/queries/readFicha.js';
import {createFichaHandlers} from '../.local-build/http/fichas.js';
import {createLocalAuthorization} from '../.local-build/composition/queries.js';

async function setup({defaultPolicy=false, change=()=>{}}={}) {
  const f=fixtures(), h=harness();
  // El doble tiene exclusivamente una asignación de lectura, nunca de edición.
  f.seed.assignments=[{...f.seed.assignments[0], validFrom:'1999-12-31T23:59:00.000Z', validUntil:'2000-01-01T00:01:00.000Z'}];
  const expected={...f.seed.assignments[0]};
  change(f);
  // Propuesta de convención INTERIOR, solo en pruebas: no se compone en producción.
  const proposed={isApplicable:(a,at)=>a.id===expected.id && a.userId===expected.userId
    && a.fichaId===expected.fichaId && a.capability==='poc:read' && a.enabled===true
    && a.validFrom===expected.validFrom && a.validUntil===expected.validUntil
    && expected.validFrom<at && at<expected.validUntil};
  const policy=defaultPolicy?createLocalAuthorization(configuration.tenantId,h.clock)
    :new FichaAuthorizationService(configuration.tenantId,h.clock,proposed);
  const memory=new MemoryUnitOfWork(f.seed);
  const handlers=createFichaHandlers(h.validator,new ReadFichaQueries(memory,policy));
  const token=await signedToken({oid:f.seed.users[0].directoryObjectId});
  const get=(name,path,params={},credential=token)=>handlers[name](new HttpRequest({
    url:'http://localhost/api/poc/'+path,method:'GET',params,
    headers:credential?{authorization:'Bearer '+credential}:{},
  }));
  return {f,h,memory,get};
}

test('propuesta acotada: lista autorizada, ficha y actividades pasan por controladores existentes',async()=>{
  const {f,get}=await setup();
  const list=await get('fichas','fichas');
  assert.equal(list.status,200);assert.deepEqual(list.jsonBody.data.map(x=>x.id),[f.fichaAlpha]);
  const ficha=await get('ficha','fichas/'+f.fichaAlpha,{fichaId:f.fichaAlpha});
  assert.equal(ficha.status,200);assert.equal(ficha.jsonBody.data.id,f.fichaAlpha);
  const activities=await get('actividades','fichas/'+f.fichaAlpha+'/actividades',{fichaId:f.fichaAlpha});
  assert.equal(activities.status,200);assert.ok(activities.jsonBody.data.every(x=>x.fichaId===f.fichaAlpha));
});

test('periodo solicitado sin reportes devuelve vacío, no crea un catálogo de periodos',async()=>{
  const {f,get}=await setup();
  const response=await get('reportes','fichas/'+f.fichaAlpha+'/reportes?period=b6-periodo-sintetico',{fichaId:f.fichaAlpha});
  assert.equal(response.status,200);assert.deepEqual(response.jsonBody.data,[]);
});

test('otra ficha no se expone ni ampliando candidatos HTTP',async()=>{
  const {f,get}=await setup();
  assert.deepEqual((await get('fichas','fichas?id='+f.fichaBeta)).jsonBody.data,[]);
  for(const name of ['ficha','actividades','reportes']){
    const path='fichas/'+f.fichaBeta+(name==='reportes'?'/reportes?period=b6-periodo-sintetico':name==='actividades'?'/actividades':'');
    const response=await get(name,path,{fichaId:f.fichaBeta});
    assert.equal(response.status,404);assert.equal(response.jsonBody.error.code,'NOT_FOUND');
    assert.ok(!JSON.stringify(response.jsonBody).includes(f.fichaBeta));
  }
});

test('vínculo y asignación no cambian la denegación predeterminada',async()=>{
  const {f,get}=await setup({defaultPolicy:true});
  assert.deepEqual((await get('fichas','fichas')).jsonBody.data,[]);
  assert.equal((await get('ficha','fichas/'+f.fichaAlpha,{fichaId:f.fichaAlpha})).status,404);
});

for(const [name,change] of [
  ['asignación deshabilitada',f=>{f.seed.assignments[0].enabled=false;}],
  ['ventana alterada',f=>{f.seed.assignments[0].validUntil='2000-01-01T00:00:00.000Z';}],
  ['usuario deshabilitado',f=>{f.seed.users[0].enabled=false;}],
  ['capacidad de edición no concede lectura',f=>{f.seed.assignments[0].capability='poc:edit-report';}],
]) test(name,async()=>{
  const {get}=await setup({change});assert.deepEqual((await get('fichas','fichas')).jsonBody.data,[]);
});

test('otra identidad y expiración de asignación se rechazan sin cambiar políticas',async()=>{
  const {f,h,get}=await setup();
  const other=await signedToken({oid:f.seed.users[1].directoryObjectId});
  assert.deepEqual((await get('fichas','fichas',{},other)).jsonBody.data,[]);
  h.advance(60000);
  assert.deepEqual((await get('fichas','fichas')).jsonBody.data,[]);
});

test('JWT ausente o inválido no alcanza las consultas',async()=>{
  const {get}=await setup();
  for(const credential of [null,'invalid-test-only']) assert.equal((await get('fichas','fichas',{},credential)).status,401);
});

const sql=readFileSync(new URL('../scripts/sql/bloque6/prepare-or-reverse.sql',import.meta.url),'utf8');
test('SQL preparado: acciones explícitas, identidad privada y destino separado; nunca permisos o esquema',()=>{
  assert.match(sql,/SESSION_CONTEXT\(N'pai.b6.validated_object_id'\)/);
  assert.match(sql,/OR ORIGINAL_LOGIN\(\) LIKE N'%\\PAIPOC\[_\]Test'/);
  assert.match(sql,/DATALENGTH\(@Approval\)<>56/);
  assert.equal('B6_SINGLE_IDENTITY_READ_ONLY'.length*2,56);
  assert.match(sql,/@Action=N'PREPARE'/);assert.match(sql,/@Action=N'REVERSE'/);
  assert.match(sql,/Shared memory/);assert.match(sql,/pai_poc_dev/);
  assert.doesNotMatch(sql,/\b(?:GRANT|DENY|ALTER|CREATE|MERGE|UPDATE|TRUNCATE)\b/i);
  assert.doesNotMatch(sql,/poc:edit-report/);
});
test('SQL preparado: vacío o conjunto exacto; colisiones fallan cerrado y reversión en orden FK',()=>{
  assert.match(sql,/IF @Rows=0/);assert.match(sql,/IF @Rows<>6 THROW/);
  assert.equal((sql.match(/EXCEPT SELECT/g)||[]).length,5);
  assert.match(sql,/CONVERT\(varbinary\(max\),Alias\)/);
  assert.match(sql,/EXISTS\(SELECT 1 FROM pai.Reports\)/);
  assert.match(sql,/EXISTS\(SELECT 1 FROM pai.AuditEvents\)/);
  assert.match(sql,/EXISTS\(SELECT 1 FROM pai.IdempotencyRecords\)/);
  assert.ok(sql.indexOf('DELETE FROM pai.AccessAssignments')<sql.indexOf('DELETE FROM pai.Fichas'));
  assert.ok(sql.indexOf('DELETE FROM pai.Fichas')<sql.indexOf('DELETE FROM pai.Dependencies'));
  assert.equal((sql.match(/INSERT pai\./g)||[]).length,5);
  assert.match(sql,/SET TRANSACTION ISOLATION LEVEL SERIALIZABLE/);
  assert.match(sql,/IF XACT_STATE\(\)<>0 ROLLBACK TRANSACTION/);
});
test('lector no contiene DML/DDL y conserva timeout técnico, cierre y proyección sin datos personales',()=>{
  const reader=readFileSync(new URL('../scripts/sql/bloque6/read-catalog.ps1',import.meta.url),'utf8');
  assert.doesNotMatch(reader,/\b(?:INSERT|UPDATE|DELETE|ALTER|CREATE|DROP|GRANT)\b/i);
  assert.match(reader,/CommandTimeout = 10/);assert.match(reader,/Pooling=False/);
  assert.match(reader,/\$failure -is \[Data.SqlClient.SqlException\]/);
  assert.match(reader,/\$connection.Dispose\(\)/);
  assert.doesNotMatch(reader,/SELECT \*|SELECT (?:Alias|DirectoryObjectId|TenantId)/i);
});
