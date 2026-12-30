import { createRequire } from 'node:module';
import type { UnitOfWork } from '../application/ports/unitOfWork.js';
import { LocalOdbcTransport } from '../infrastructure/sql/odbc.js';
import type { OdbcDriver, OdbcTrace } from '../infrastructure/sql/odbc.js';
import { SqlSessionRunner } from '../infrastructure/sql/session.js';
import type { SqlTransport } from '../infrastructure/sql/session.js';
import { SqlUnitOfWork } from '../infrastructure/sql/unitOfWork.js';

// Creating this loader does not load mssql or its native driver.
const loadNative = createRequire(import.meta.url);

interface NativeFailure {
  readonly operation:'QUERY'|'ROLLBACK'; readonly code:string|null;
  readonly sqlNumber:number|null; readonly sqlState:string|null;
}
function nativeDiagnostic(driver:OdbcDriver,emit:(failure:NativeFailure)=>void):OdbcDriver {
  const failure=(operation:NativeFailure['operation'],error:unknown)=>{
    try{
      const item=error as {code?:unknown;number?:unknown;state?:unknown};
      emit({operation,code:typeof item?.code==='string'&&['EREQUEST','ETIMEOUT','EABORT','ENOTBEGUN','ECONNCLOSED'].includes(item.code)?item.code:null,
        sqlNumber:typeof item?.number==='number'&&Number.isSafeInteger(item.number)?item.number:null,
        sqlState:typeof item?.state==='string'&&/^[A-Z0-9]{5}$/.test(item.state)?item.state:null});
    }catch{/* A diagnostic must never replace the native outcome. */}
  };
  // Per-factory facade: no mutation of the shared driver or public error contract.
  return Object.assign(Object.create(driver) as OdbcDriver,{
    Request:class extends driver.Request {
      async query(text:string){try{return await super.query(text);}catch(error){failure('QUERY',error);throw error;}}
    },
    Transaction:class extends driver.Transaction {
      async rollback(){try{return await super.rollback();}catch(error){failure('ROLLBACK',error);throw error;}}
    },
  });
}

/** Trusted composition only. Construction never opens a connection.
 * Tests supply a transport double; production transport keeps all local guards. */
export function createLocalSqlUnitOfWork(transport?: SqlTransport,
  onTrace?: (record: Readonly<OdbcTrace>) => void,
  onNativeFailure?: (failure:NativeFailure)=>void,
  capabilities:Readonly<{progress?:boolean|'when-compatible';formulation?:boolean;autonomy?:boolean}>={}): UnitOfWork {
  return new SqlUnitOfWork(createLocalSqlSessionRunner(transport,onTrace,onNativeFailure),{
    ...(capabilities.progress===true||capabilities.progress==='when-compatible'?{progress:capabilities.progress,verifyProgressPermissions:true}:{}),
    formulation:capabilities.formulation===true,autonomy:capabilities.autonomy===true,
  });
}

/** Shared trusted local transport factory; no connection or native load at construction. */
export function createLocalSqlSessionRunner(transport?:SqlTransport,onTrace?:(record:Readonly<OdbcTrace>)=>void,onNativeFailure?:(failure:NativeFailure)=>void):SqlSessionRunner{
  const selected = transport ?? new LocalOdbcTransport({
    loadDriver: async () => {
      const driver=loadNative('mssql/msnodesqlv8.js') as OdbcDriver;
      return onNativeFailure?nativeDiagnostic(driver,onNativeFailure):driver;
    },
    ...(onTrace ? { trace: true, onTrace } : {}),
  });
  return new SqlSessionRunner(selected);
}
