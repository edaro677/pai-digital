// Process-only observer adapted from the previously validated L8-E3 probe.
// It never reads request headers, SQL parameters, records, tokens or identities.
import Module from 'node:module';
import {userInfo} from 'node:os';
const known=new Map([
  ['SELECT Id, TenantId, DirectoryObjectId, Alias, Enabled, RV FROM pai.InstitutionalUsers WHERE TenantId = @tenantId AND DirectoryObjectId = @directoryObjectId;','users.findByIdentity'],
  ['SELECT Id, ActivityId, PeriodKey, QuantityText, Narrative, State, CreatedBy, CreatedAt, UpdatedBy, UpdatedAt, RV FROM pai.Reports WHERE Id = @id;','reports.findById'],
]);
export function installReadObservation(moduleLoader,UnitOfWork,emit){
  const event=record=>{try{emit({probe:'INSTITUTIONAL_READ_SQL',...record});}catch{/* Preserve application behavior. */}};
  const run=UnitOfWork.prototype.runAtomic;
  UnitOfWork.prototype.runAtomic=function(...args){event({stage:'SQL_UOW_ENTER',adapter:'SqlUnitOfWork'});return run.apply(this,args);};
  const load=moduleLoader._load,installed=new WeakSet();
  moduleLoader._load=function(name,...args){
    const driver=load.call(this,name,...args);
    if(name==='mssql/msnodesqlv8.js'&&driver?.Request&&!installed.has(driver.Request)){
      installed.add(driver.Request);const query=driver.Request.prototype.query;
      driver.Request.prototype.query=function(text,...rest){
        const operation=known.get(text),start=performance.now();let result;
        try{result=query.call(this,text,...rest);}catch(error){if(operation)event({stage:'SELECT',operation,result:'failed'});throw error;}
        if(!operation||!result?.then)return result;
        return result.then(value=>{event({stage:'SELECT',operation,result:'ok',rowCount:Array.isArray(value.recordset)?value.recordset.length:null,durationMs:Math.round((performance.now()-start)*100)/100});return value;},error=>{event({stage:'SELECT',operation,result:'failed'});throw error;});
      };
    }
    return driver;
  };
}
if(process.platform==='win32'&&userInfo().username.toLowerCase()==='paipoc_test'){
  const {SqlUnitOfWork}=await import('../.local-build/infrastructure/sql/unitOfWork.js');
  installReadObservation(Module,SqlUnitOfWork,record=>console.log(JSON.stringify(record)));
}
