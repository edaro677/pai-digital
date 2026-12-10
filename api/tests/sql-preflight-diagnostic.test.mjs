import {test} from 'node:test';
import assert from 'node:assert/strict';
import {sqlPreflightDiagnostic} from '../scripts/check-http-sql-identity.mjs';
test('restricted preflight preserves native numeric connection codes without native messages',()=>{
 for(const number of [701,802,17300,18456,258]){
  const error=Object.assign(new Error('private credentials and identity'),{name:'ConnectionError',code:number});
  assert.deepEqual(sqlPreflightDiagnostic(error),{technicalCode:null,sqlNumber:number,sqlState:null,errorClass:'ConnectionError'});
 }
 assert.deepEqual(sqlPreflightDiagnostic({name:'RequestError',code:'EREQUEST',number:701,state:'42000',message:'private'}),
  {technicalCode:'EREQUEST',sqlNumber:701,sqlState:'42000',errorClass:'RequestError'});
 const safe=sqlPreflightDiagnostic({code:'private-identity',number:Infinity,sqlstate:'private-token',name:'private-class'});
 assert.equal(JSON.stringify(safe).includes('private'),false);assert.equal(safe.sqlNumber,null);
});
