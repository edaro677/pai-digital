import {runCircuitSql} from './sqlOutcome.js';
import type {CircuitEnterpriseAuthority,CircuitPartition} from '../../application/ports/circuitEnterprise.js';
import type {AuthenticatedIdentity} from '../../application/ports/identity.js';
import type {ReportTools} from '../../application/ports/reportTools.js';
import {CircuitError,assertPolicy,canonical} from '../../domain/quarterlyCircuit.js';
import type {CircuitScope,CircuitBinding,CircuitPolicy} from '../../domain/quarterlyCircuit.js';
import {SqlSessionRunner} from '../sql/session.js';
import {circuitDefinitionHash,circuitSchemaVersion} from './schema.js';
const selectTables=['SchemaMetadata','FunctionalAssignments','PolicyVersions','Reports','DeliveryVersions','Transitions','Commands','ActivationApprovals'];
export const circuitSqlPermissions=[...selectTables.map(table=>({table,operation:'SELECT',column:null})),...['Reports','PolicyVersions','DeliveryVersions','Transitions','Commands'].map(table=>({table,operation:'INSERT',column:null})),...['State','Revision','WorkingJson'].map(column=>({table:'Reports',operation:'UPDATE',column}))] as const;
const sqlTime=(v:unknown)=>v instanceof Date?v.getTime():typeof v==='string'?Date.parse(v):NaN;
const permissions=circuitSqlPermissions.map(p=>`HAS_PERMS_BY_NAME(N'pai_circuit.${p.table}',N'OBJECT',N'${p.operation}'${p.column?`,N'${p.column}',N'COLUMN'`:''})=1`).join(' AND ');
/** SQL-only authority. No module-level transport or identity configuration exists here. */
export class SqlCircuitAuthority implements CircuitEnterpriseAuthority {
 constructor(private readonly runner:SqlSessionRunner,private readonly tools:ReportTools,private readonly documentReadiness:()=>Promise<boolean>){}
 async resolve(identity:AuthenticatedIdentity,p:CircuitPartition){
  // External readiness is checked before opening a SQL transaction.
  const documentsVerified=await this.documentReadiness();
  return runCircuitSql(this.runner,'rollback',async s=>{
   const parameters=[{name:'ficha',type:'nvarchar' as const,length:64,value:p.fichaId},{name:'year',type:'nvarchar' as const,length:4,value:p.period.slice(0,4)}];
   const meta=await s.execute({text:`/* circuit:readiness */ SELECT SchemaVersion,DefinitionHash,CASE WHEN ${permissions} AND IS_MEMBER(N'db_owner')=0 AND IS_MEMBER(N'db_securityadmin')=0 AND ISNULL(HAS_PERMS_BY_NAME(DB_NAME(),N'DATABASE',N'CONTROL'),0)=0 AND ISNULL(HAS_PERMS_BY_NAME(DB_NAME(),N'DATABASE',N'ALTER'),0)=0 AND ISNULL(HAS_PERMS_BY_NAME(N'pai_circuit.Reports',N'OBJECT',N'DELETE'),0)=0 THEN 1 ELSE 0 END AS PermissionsVerified,CASE WHEN (SELECT COUNT(*) FROM sys.tables WHERE schema_id=SCHEMA_ID(N'pai_circuit'))=8 AND (SELECT COUNT(*) FROM sys.triggers t JOIN sys.objects o ON o.object_id=t.object_id WHERE o.schema_id=SCHEMA_ID(N'pai_circuit') AND t.is_disabled=0)=9 AND COL_LENGTH('pai_circuit.Reports','RV')=8 AND (SELECT COUNT(*) FROM sys.foreign_keys WHERE schema_id=SCHEMA_ID(N'pai_circuit') AND is_disabled=0 AND is_not_trusted=0)=12 AND (SELECT COUNT(*) FROM sys.check_constraints WHERE schema_id=SCHEMA_ID(N'pai_circuit') AND is_disabled=0 AND is_not_trusted=0)=26 AND NOT EXISTS(SELECT 1 FROM sys.foreign_keys WHERE schema_id=SCHEMA_ID(N'pai_circuit') AND (is_disabled=1 OR is_not_trusted=1)) THEN 1 ELSE 0 END AS SchemaVerified FROM pai_circuit.SchemaMetadata WHERE Id=1;`,parameters:[]});
   const approvals=await s.execute({text:`/* circuit:approval */ SELECT TOP(1) Reference,ScopeFingerprint,PolicyFingerprint,ScopeJson,Enabled,CONVERT(varchar(24),ValidFrom,126)+'Z' AS ValidFrom,CONVERT(varchar(24),ValidUntil,126)+'Z' AS ValidUntil FROM pai_circuit.ActivationApprovals WHERE FichaId=@ficha AND PlanYear=CONVERT(smallint,@year) ORDER BY SequenceNumber DESC;`,parameters});
   const bindings=await s.execute({text:`/* circuit:bindings */ WITH b AS(SELECT *,ROW_NUMBER() OVER(PARTITION BY UserId ORDER BY SequenceNumber DESC) AS n FROM pai_circuit.FunctionalAssignments WHERE FichaId=@ficha AND PlanYear=CONVERT(smallint,@year)) SELECT TOP(101) b.UserId,b.BindingJson,b.Enabled,b.ValidFrom,b.ValidUntil,u.TenantId,u.DirectoryObjectId,u.Enabled AS UserEnabled FROM b JOIN pai.InstitutionalUsers u ON u.Id=b.UserId WHERE b.n=1 ORDER BY b.UserId;`,parameters});
   const policies=await s.execute({text:`/* circuit:ratified-policy */ SELECT TOP(1) PolicyJson FROM pai_circuit.PolicyVersions WHERE FichaId=@ficha AND PlanYear=CONVERT(smallint,@year) ORDER BY PolicyVersion DESC;`,parameters});
   if(meta.length!==1||approvals.length!==1||approvals[0]!.Enabled!==true&&approvals[0]!.Enabled!==1||bindings.length>100||policies.length!==1)throw new CircuitError('DISABLED');
   const a=approvals[0]!,m=meta[0]!,scope=JSON.parse(String(a.ScopeJson)) as CircuitScope,policy=JSON.parse(String(policies[0]!.PolicyJson)) as CircuitPolicy;assertPolicy(policy);
   const approvedOrder=scope.bindings.map(b=>b.userId);
   const liveBindings=bindings.filter(r=>r.Enabled===true||r.Enabled===1).map(r=>{const b=JSON.parse(String(r.BindingJson)) as CircuitBinding;if((r.UserEnabled!==true&&r.UserEnabled!==1)||b.userId!==r.UserId||b.objectId!==String(r.DirectoryObjectId).toLowerCase()||scope.tenantId!==String(r.TenantId).toLowerCase()||Date.parse(b.window.from)!==sqlTime(r.ValidFrom)||Date.parse(b.window.until)!==sqlTime(r.ValidUntil))throw new CircuitError('DENIED');return b;});
   if(liveBindings.length!==approvedOrder.length)throw new CircuitError('DENIED');
   scope.bindings=approvedOrder.map(id=>{const b=liveBindings.find(b=>b.userId===id);if(!b)throw new CircuitError('DENIED');return b;});
   if(identity.tenantId!==scope.tenantId||!scope.bindings.some(b=>b.objectId===identity.objectId)||this.tools.fingerprint(canonical(scope))!==a.ScopeFingerprint||this.tools.fingerprint(canonical(policy))!==a.PolicyFingerprint)throw new CircuitError('DENIED');
   return{scope,policy,readiness:{schema:circuitSchemaVersion,schemaVerified:m.SchemaVerified===1&&m.SchemaVersion===circuitSchemaVersion&&m.DefinitionHash===circuitDefinitionHash,permissionsVerified:m.PermissionsVerified===1,auditVerified:m.SchemaVerified===1,documentsVerified,adapter:'sql-server' as const,approvalReference:String(a.Reference),scopeFingerprint:String(a.ScopeFingerprint),ratifiedPolicyFingerprint:String(a.PolicyFingerprint),validFrom:String(a.ValidFrom),validUntil:String(a.ValidUntil)}};
  });
 }
}
