import type {CircuitLegacyWriteGuard} from '../../application/ports/circuitEnterprise.js';
import type {SqlSession} from '../sql/session.js';
import {IncompatibleStateError} from '../../domain/errors.js';
/** Trusted opt-in, not selected by current institutional startup. All enrolled old writes
 * must move to the aggregate endpoint: even an allowed correction cannot skip its audit. */
export class SqlCircuitLegacyGuard implements CircuitLegacyWriteGuard {
 constructor(private readonly session:SqlSession){}
 async assertFicha(fichaId:string,year?:number){
  const rows=await this.session.execute({text:`/* circuit:legacy-ficha */ SELECT TOP(1) a.Id FROM pai_circuit.ActivationApprovals a WITH(HOLDLOCK) WHERE a.FichaId=@ficha AND (@year IS NULL OR a.PlanYear=@year);`,parameters:[{name:'ficha',type:'varchar',length:64,value:fichaId},{name:'year',type:'nvarchar',length:4,value:year===undefined?null:String(year)}]});
  // Expired enrollment still protects closed/delivered history; no time-based bypass.
  if(rows.length)throw new IncompatibleStateError();
 }
 async assertActivity(activityId:string,period?:string){
  const rows=await this.session.execute({text:`/* circuit:legacy-activity */ SELECT TOP(1) a.Id FROM pai_circuit.ActivationApprovals a WITH(HOLDLOCK) JOIN pai.Activities x ON x.FichaId=a.FichaId WHERE x.Id=@activity AND (@period IS NULL OR a.PlanYear=TRY_CONVERT(smallint,LEFT(@period,4)));`,parameters:[{name:'activity',type:'varchar',length:64,value:activityId},{name:'period',type:'nvarchar',length:128,value:period??null}]});
  if(rows.length)throw new IncompatibleStateError();
 }
}
