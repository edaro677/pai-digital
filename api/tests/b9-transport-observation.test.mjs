import {test} from 'node:test';
import assert from 'node:assert/strict';
import Module from 'node:module';
import {createLocalSqlUnitOfWork} from '../.local-build/composition/sql.js';

test('trusted composition traces native BEGIN failure without exposing original error or committing',
  {skip:process.platform !== 'win32' || !process.versions.node.startsWith('24.')}, async () => {
    const original = Module._load;
    const traces = [];
    let commits = 0, closed = 0;
    class Pool {
      on() {}
      async connect() {}
      async close() {closed++;}
    }
    class Transaction {
      async begin() {throw Object.assign(new Error('private identity token connection details'), {code:'ETIMEOUT'});}
      async commit() {commits++;}
    }
    Module._load = function(name,...args) {
      if (name === 'mssql/msnodesqlv8.js') return {ConnectionPool:Pool,Transaction,ISOLATION_LEVEL:{SERIALIZABLE:4}};
      return original.call(this,name,...args);
    };
    try {
      const work = createLocalSqlUnitOfWork(undefined,record => traces.push(record));
      await assert.rejects(work.runAtomic(async () => {assert.fail('callback must not run');}),
        error => error.code === 'SQL_BEGIN_FAILED');
      assert.deepEqual(traces.map(row => row.stage),['LOAD','CONNECT','BEGIN','CLOSE']);
      assert.equal(traces[2].technicalCode,'ETIMEOUT');
      assert.equal(traces[2].category,'SQL_BEGIN_FAILED');
      assert.equal(traces[2].result,'failed');
      assert.equal(closed,1);
      assert.equal(commits,0);
      assert.doesNotMatch(JSON.stringify(traces),/private|identity|token|connection details/);
    } finally {Module._load = original;}
  });

test('B9 projects native SQL numbers before sanitization, never mutates driver or exposes messages',
 {skip:process.platform!=='win32'||!process.versions.node.startsWith('24.')},async()=>{
 const original=Module._load,events=[],traces=[];let commits=0,closed=0;
 const native=Object.assign(new Error('private identity connection credentials'),{code:'EREQUEST',number:701,state:'42000'});
 class Pool{on(){}async connect(){}async close(){closed++;}}
 class Request{input(){return this;}async query(){throw native;}}
 class Transaction{async begin(){}async rollback(){}async commit(){commits++;}}
 const driver={ConnectionPool:Pool,Request,Transaction,ISOLATION_LEVEL:{SERIALIZABLE:4},VarChar:()=>({})};
 Module._load=function(name,...args){return name==='mssql/msnodesqlv8.js'?driver:original.call(this,name,...args);};
 try{
  const work=createLocalSqlUnitOfWork(undefined,record=>traces.push(record),record=>events.push(record));
  await assert.rejects(work.runAtomic(c=>c.users.findById('b8-20261028-r01-user')),error=>error.code==='SQL_QUERY_FAILED');
  assert.deepEqual(events,[{operation:'QUERY',code:'EREQUEST',sqlNumber:701,sqlState:'42000'}]);
  assert.equal(driver.Request,Request);assert.equal(driver.Transaction,Transaction);assert.equal(commits,0);assert.equal(closed,1);
  assert.ok(traces.some(row=>row.stage==='ROLLBACK'&&row.result==='ok'));
  assert.doesNotMatch(JSON.stringify({events,traces}),/private|identity|credentials/);
 }finally{Module._load=original;}
});
