import test from 'node:test';
import assert from 'node:assert/strict';
import {documentTrialEnvironment} from '../scripts/local-process-config.mjs';
import {assertLocalEnvironment} from '../.local-build/infrastructure/localOnly.js';
import {assertLocalSqlEnvironment} from '../.local-build/infrastructure/sql/odbc.js';
test('document harness supplies all local SQL markers; incomplete launcher configuration fails before a connection',{skip:process.platform!=='win32'||!process.versions.node.startsWith('24.')},()=>{
 const partial={PAI_POC_LOCAL_ONLY:'1',AZURE_FUNCTIONS_ENVIRONMENT:'Development',AzureWebJobsStorage:'UseDevelopmentStorage=true'};
 assert.doesNotThrow(()=>assertLocalEnvironment(partial));assert.throws(()=>assertLocalSqlEnvironment(partial),e=>e.code==='SQL_CONNECT_FAILED');
 const ready=documentTrialEnvironment(partial);assert.doesNotThrow(()=>assertLocalEnvironment(ready));assert.doesNotThrow(()=>assertLocalSqlEnvironment(ready));
 assert.equal(ready.PAI_API_PERSISTENCE,'sql-local');assert.equal(ready.WEBSITE_HOSTNAME,'127.0.0.1:7071');assert.equal(ready.FUNCTIONS_WORKER_RUNTIME,'node');
 for(const extra of [{WEBSITE_INSTANCE_ID:'hosted'},{IDENTITY_ENDPOINT:'hosted'},{NODE_ENV:'production'}])assert.throws(()=>assertLocalSqlEnvironment(documentTrialEnvironment({...partial,...extra})));
 assert.throws(()=>documentTrialEnvironment({...partial,WEBSITE_HOSTNAME:'cloud.example'}));
});
