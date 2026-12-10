// Local diagnostic only: SELECT through the production session runner, ALWAYS rollback.
// Never imported by HTTP. No Entra identifiers, returned rows or native messages logged.
import {createRequire} from 'node:module';
import {userInfo} from 'node:os';
import {pathToFileURL} from 'node:url';
import {LocalOdbcTransport} from '../.local-build/infrastructure/sql/odbc.js';
import {SqlSessionRunner} from '../.local-build/infrastructure/sql/session.js';

const statement = Object.freeze({text: `SELECT
  CASE WHEN ORIGINAL_LOGIN()=CONVERT(sysname,SERVERPROPERTY('MachineName'))+N'\\PAIPOC_Test'
    AND SUSER_SNAME()=ORIGINAL_LOGIN() THEN 1 ELSE 0 END AS expectedIdentity,
  CASE WHEN DB_NAME()='pai_poc_dev' AND SERVERPROPERTY('InstanceName')='PAIPOC' THEN 1 ELSE 0 END AS expectedTarget,
  CASE WHEN CONNECTIONPROPERTY('net_transport')='Shared memory' THEN 1 ELSE 0 END AS sharedMemory,
  IS_SRVROLEMEMBER('sysadmin') AS sysadmin, IS_MEMBER('db_owner') AS dbOwner,
  HAS_PERMS_BY_NAME(NULL,NULL,'CONTROL SERVER') AS controlServer,
  HAS_PERMS_BY_NAME(DB_NAME(),'DATABASE','CONTROL') AS controlDatabase,
  @@TRANCOUNT AS transactions;`, parameters: []});

export async function checkReadOnlySession(transport, traces) {
  let verified = false;
  let category = null;
  try {
    await new SqlSessionRunner(transport).run('rollback', async session => {
      const rows = await session.execute(statement);
      const row = rows[0];
      verified = rows.length === 1 && !!row
        && ['expectedIdentity','expectedTarget','sharedMemory','transactions'].every(key => row[key] === 1)
        && ['sysadmin','dbOwner','controlServer','controlDatabase'].every(key => row[key] === 0);
      if (!verified) throw new Error('IDENTITY_NOT_VERIFIED');
    });
  } catch (error) {
    category = ['SQL_CONNECT_FAILED','SQL_BEGIN_FAILED','SQL_QUERY_FAILED','SQL_WORK_FAILED',
      'SQL_ROLLBACK_FAILED','SQL_CLOSE_FAILED'].includes(error?.code) ? error.code : 'SQL_CHECK_FAILED';
  }
  const rollbackSucceeded = traces.some(row => row.stage === 'ROLLBACK' && row.result === 'ok');
  const closeSucceeded = traces.some(row => row.stage === 'CLOSE' && row.result === 'ok');
  return {stage:'B9_READ_ONLY_SESSION', status: !category && verified && rollbackSucceeded && closeSucceeded ? 'OK' : 'FAILED',
    category, identityAndTargetVerified:verified, rollbackSucceeded, closeSucceeded,
    commitAttempts:traces.filter(row => row.stage === 'COMMIT').length, writes:0};
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    if (process.argv[2] !== '--check' || process.platform !== 'win32'
      || userInfo().username.toLowerCase() !== 'paipoc_test') throw new Error('LOCAL_IDENTITY_REQUIRED');
    const traces = [];
    const load = createRequire(import.meta.url);
    const transport = new LocalOdbcTransport({loadDriver:async () => load('mssql/msnodesqlv8.js'), trace:true,
      onTrace:record => {traces.push(record); console.log(JSON.stringify({probe:'B9_READ_ONLY_SESSION', ...record}));}});
    const result = await checkReadOnlySession(transport, traces);
    console.log(JSON.stringify(result));
    process.exitCode = result.status === 'OK' ? 0 : 1;
  } catch {
    console.log(JSON.stringify({stage:'B9_READ_ONLY_SESSION', status:'FAILED', category:'LOCAL_CHECK_FAILED', writes:0}));
    process.exitCode = 1;
  }
}
