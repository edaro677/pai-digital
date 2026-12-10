import test from 'node:test';
import assert from 'node:assert/strict';
import {installReadObservation} from '../scripts/observe-institutional-read.mjs';
const text='SELECT Id, TenantId, DirectoryObjectId, Alias, Enabled, RV FROM pai.InstitutionalUsers WHERE TenantId = @tenantId AND DirectoryObjectId = @directoryObjectId;';
test('read observation preserves results/errors and emits only fixed SQL operation and row count',async()=>{
  const events=[],result={recordset:[{privateField:'NEVER_RECORD'}]};let failure;
  class Request{query(){if(failure)return Promise.reject(failure);return Promise.resolve(result);}}
  class Work{runAtomic(callback){return callback();}}
  const loader={_load(){return {Request};}};
  installReadObservation(loader,Work,record=>events.push(record));loader._load('mssql/msnodesqlv8.js');
  assert.equal(await new Work().runAtomic(()=>new Request().query(text)),result);
  assert.equal(events[0].adapter,'SqlUnitOfWork');assert.equal(events[1].operation,'users.findByIdentity');assert.equal(events[1].rowCount,1);
  assert.ok(!JSON.stringify(events).includes('NEVER_RECORD'));assert.ok(!JSON.stringify(events).includes('SELECT Id'));
  failure=Error('PRIVATE_DRIVER_MESSAGE');await assert.rejects(new Request().query(text),error=>error===failure);
  assert.equal(events.at(-1).result,'failed');assert.ok(!JSON.stringify(events).includes('PRIVATE_DRIVER_MESSAGE'));
});
test('unrecognized SQL is not logged and observation failure cannot change a result',async()=>{
  class Request{query(){return Promise.resolve({recordset:[]});}}class Work{runAtomic(callback){return callback();}}
  const loader={_load(){return {Request};}};let count=0;
  installReadObservation(loader,Work,()=>{count++;throw Error('OBSERVATION_ONLY');});loader._load('mssql/msnodesqlv8.js');
  await new Request().query('unknown private SQL');assert.equal(count,0);
  await new Request().query(text);assert.equal(count,1);
});
