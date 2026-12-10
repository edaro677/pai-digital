import {test} from 'node:test';
import assert from 'node:assert/strict';
import {checkReadOnlySession} from '../scripts/check-b9-sql-session.mjs';

function double({failure, invalidIdentity=false} = {}) {
  const traces = [];
  let commits = 0;
  const mark = (stage, result='ok') => traces.push({stage,result});
  const transport = {async connect() {
    mark('CONNECT');
    return {async begin(isolation) {
      assert.equal(isolation, 'SERIALIZABLE');
      if (failure === 'BEGIN') throw new Error('private native message');
      mark('BEGIN');
      return {async execute(statement) {
        assert.match(statement.text, /^SELECT\s/);
        assert.doesNotMatch(statement.text, /\b(INSERT|UPDATE|DELETE|MERGE|EXEC)\b/i);
        assert.deepEqual(statement.parameters, []);
        if (failure === 'QUERY') throw new Error('private token and identity');
        mark('QUERY');
        return [{expectedIdentity:invalidIdentity ? 0 : 1, expectedTarget:1, sharedMemory:1,
          sysadmin:0, dbOwner:0, controlServer:0, controlDatabase:0, transactions:1}];
      }, async rollback() {mark('ROLLBACK');}, async commit() {commits++;mark('COMMIT');}};
    }, async close() {mark('CLOSE');}};
  }};
  return {transport,traces,commits:() => commits};
}

test('read-only probe forces rollback even on success and exposes no identity', async () => {
  const probe = double();
  const result = await checkReadOnlySession(probe.transport,probe.traces);
  assert.equal(result.status,'OK');
  assert.equal(result.rollbackSucceeded,true);
  assert.equal(result.closeSucceeded,true);
  assert.equal(probe.commits(),0);
  assert.equal(result.writes,0);
});
for (const failure of ['BEGIN','QUERY','IDENTITY']) {
  test(`read-only probe closes on ${failure} failure without commit or native details`, async () => {
    const probe = double({failure,invalidIdentity:failure === 'IDENTITY'});
    const result = await checkReadOnlySession(probe.transport,probe.traces);
    assert.equal(result.status,'FAILED');
    assert.equal(result.closeSucceeded,true);
    assert.equal(result.rollbackSucceeded,failure !== 'BEGIN');
    assert.equal(probe.commits(),0);
    assert.doesNotMatch(JSON.stringify(result), /private|token/);
  });
}
