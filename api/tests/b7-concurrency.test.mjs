import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const sql=readFileSync(new URL('../scripts/sql/bloque6/concurrency.sql',import.meta.url),'utf8');
test('solo la tarea Broker interna, dormida, background y sin conflicto es clasificable como inactiva',()=>{
 for(const term of ['s.is_user_process=0',"s.status=N'sleeping'","r.command=N'BRKR TASK'","r.status=N'background'",'COALESCE(r.blocking_session_id,0)=0','t.is_user_transaction=1','sys.dm_tran_locks'])assert.ok(sql.includes(term));
 assert.match(sql,/request_mode IN \(N'X',N'IX',N'SIX',N'Sch-M'/);
 assert.match(sql,/WHERE idleBroker=0/);assert.match(sql,/WHERE idleBroker=1/);
 assert.doesNotMatch(sql,/program_name|host_process_id|login_name|INSERT|UPDATE|DELETE|GRANT/);
});
test('se excluye solo la propia sesión y se preserva la detección de transacciones abiertas',()=>{
 assert.match(sql,/r.session_id<>@@SPID/);assert.match(sql,/t.session_id<>@@SPID/);
 assert.match(sql,/COUNT\(DISTINCT t.session_id\)/);
 const coordinator=readFileSync(new URL('../scripts/b7-read-session.ps1',import.meta.url),'utf8');
 const preflight=readFileSync(new URL('../scripts/sql/bloque6/preflight-block7.ps1',import.meta.url),'utf8');
 for(const source of [coordinator,preflight])assert.match(source,/concurrency.sql/);
 assert.ok(coordinator.indexOf('Assert-B7NoInterference $connection')<coordinator.indexOf('$script:ambiguous=$true'));
 assert.match(coordinator,/otherRequests -ne 0/);assert.match(coordinator,/otherUserTransactions -ne 0/);
 assert.match(coordinator,/throw 'CONCURRENT_TRANSACTION'/);
});
