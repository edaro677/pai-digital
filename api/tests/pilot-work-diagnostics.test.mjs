import test from 'node:test';
import assert from 'node:assert/strict';
import {diagnosePilotWork} from '../scripts/pilot-work-diagnostics.mjs';
import {SqlInfrastructureError} from '../.local-build/infrastructure/sql/errors.js';
test('local pilot diagnostics identify repository failure without parameters, result data or exception contents',async()=>{
 const events=[],failure=new SqlInfrastructureError('SQL_CODEC_INVALID');
 const work=diagnosePilotWork({runAtomic:async fn=>fn({formulation:Object.freeze({getCatalog:async()=>({private:'must not be logged'}),saveCatalog:async()=>{throw failure;}})})},event=>events.push(event));
 await assert.rejects(work.runAtomic(async c=>{await c.formulation.getCatalog('private-ficha',2027);await c.formulation.saveCatalog({private:'private-body'});}),error=>error===failure);
 assert.deepEqual(events.map(e=>[e.stage,e.operation,e.result,e.category]),[
  ['PILOT_REPOSITORY','formulation.getCatalog','ok',undefined],
  ['PILOT_REPOSITORY','formulation.saveCatalog','failed','SQL_CODEC_INVALID'],
  ['PILOT_UOW_REJECTED',undefined,undefined,'SQL_CODEC_INVALID']
 ]);assert.ok(!JSON.stringify(events).includes('private'));
});
test('diagnostics never retry work or change original errors when the sink fails',async()=>{
 let calls=0;const failure=new Error('private driver failure');
 const work=diagnosePilotWork({runAtomic:async fn=>fn({users:{findById:async()=>{calls++;throw failure;}}})},()=>{throw Error('sink');});
 await assert.rejects(work.runAtomic(c=>c.users.findById('private-user')),error=>error===failure);assert.equal(calls,1);
});
