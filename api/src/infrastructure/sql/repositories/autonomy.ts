import type {AutonomyRepository,FormulationScope,AssignmentApproval} from '../../../application/ports/autonomy.js';
import type {AccessAssignment,Ficha} from '../../../domain/entities.js';
import type {DependencyId,FichaId} from '../../../domain/types.js';
import {identifier,instant,rowversion} from '../codecs.js';
import type {SqlSession,SqlParameter} from '../session.js';
import {queryRows,single,mapped,conflict} from './shared.js';
import {SqlFichaRepository} from './ficha.js';
import {SqlInfrastructureError} from '../errors.js';
const str=(name:string,value:string,length=64):SqlParameter=>({name,type:'nvarchar',length,value});
export async function requireAutonomyCompatibility(session:SqlSession){
 const rows=await queryRows(session,{text:`SELECT CASE WHEN EXISTS(SELECT 1 FROM pai_meta.SchemaMigrations WHERE MigrationId='0004_formulation_autonomy') AND OBJECT_ID(N'pai.PlanningFichaScopes',N'U') IS NOT NULL AND OBJECT_ID(N'pai.PlanningFichaPortfolios',N'U') IS NOT NULL AND COL_LENGTH(N'pai.PlanningFichaScopes',N'RV')=8 AND COL_LENGTH(N'pai.PlanningFichaPortfolios',N'RV')=8 AND COL_LENGTH(N'pai.PlanningFichaPortfolios',N'ConfigurationJson')=-1 AND (SELECT COUNT(*) FROM sys.foreign_keys WHERE name IN(N'FK_PlanningFichaScopes_Ficha',N'FK_PlanningFichaScopes_User',N'FK_PlanningFichaPortfolios_Scope') AND is_disabled=0 AND is_not_trusted=0)=3 AND (SELECT COUNT(*) FROM sys.check_constraints WHERE parent_object_id IN(OBJECT_ID(N'pai.PlanningFichaScopes'),OBJECT_ID(N'pai.PlanningFichaPortfolios')) AND is_disabled=0 AND is_not_trusted=0)=5 THEN 1 ELSE 0 END compatible;`,parameters:[]});
 if(rows.length!==1||rows[0].compatible!==1)throw new SqlInfrastructureError('SQL_SCHEMA_INCOMPATIBLE');
 for(const [table,permission,column] of [['Dependencies','SELECT'],['Fichas','INSERT'],['Activities','INSERT'],['AccessAssignments','INSERT'],['PlanningFichaScopes','SELECT'],['PlanningFichaScopes','INSERT'],['PlanningFichaPortfolios','SELECT'],['PlanningFichaPortfolios','INSERT'],['PlanningFichaPortfolios','UPDATE','ConfigurationJson']]){
  const found=await queryRows(session,{text:column?`SELECT HAS_PERMS_BY_NAME(@object,N'OBJECT',@permission,@column,N'COLUMN') compatible;`:`SELECT HAS_PERMS_BY_NAME(@object,N'OBJECT',@permission) compatible;`,parameters:[str('object','pai.'+table,128),str('permission',permission!),...(column?[str('column',column)]:[])]});
  if(found.length!==1||found[0].compatible!==1)throw new SqlInfrastructureError('SQL_PROGRESS_ACCESS_DENIED');
 }
}
export class SqlAutonomyRepository implements AutonomyRepository {
 constructor(private readonly session:SqlSession){}
 async dependencyExists(id:DependencyId){return (await queryRows(this.session,{text:'SELECT Id FROM pai.Dependencies WHERE Id=@id;',parameters:[str('id',id)]})).length===1;}
 async getScope(id:FichaId):Promise<FormulationScope|null>{return single(await queryRows(this.session,{text:'SELECT FichaId,PlanYear,CreatedBy,ApprovalReference,ValidFrom,ValidUntil,RV FROM pai.PlanningFichaScopes WHERE FichaId=@id;',parameters:[str('id',id)]}),r=>mapped(()=>({fichaId:identifier('ficha').decode(r.FichaId),year:Number(r.PlanYear),createdBy:identifier('user').decode(r.CreatedBy),approvalReference:String(r.ApprovalReference),validFrom:instant.decode(r.ValidFrom),validUntil:instant.decode(r.ValidUntil),version:rowversion.decode(r.RV)})));}
 async createFicha(input:Omit<Ficha,'version'>){
  const rows=await queryRows(this.session,{text:'INSERT pai.Fichas(Id,DependencyId,CycleLabel) OUTPUT INSERTED.Id VALUES(@id,@dependency,@cycle);',parameters:[str('id',input.id),str('dependency',input.dependencyId),str('cycle',input.cycleLabel,256)]});
  if(rows.length!==1)throw new SqlInfrastructureError('SQL_CODEC_INVALID');return (await new SqlFichaRepository(this.session).findById(input.id))??conflict();
 }
 async createScope(input:Omit<FormulationScope,'version'>){
  const rows=await queryRows(this.session,{text:'INSERT pai.PlanningFichaScopes(FichaId,PlanYear,CreatedBy,ApprovalReference,ValidFrom,ValidUntil) OUTPUT INSERTED.RV VALUES(@ficha,CONVERT(smallint,@year),@actor,@approval,CONVERT(datetime2(3),@from,127),CONVERT(datetime2(3),@until,127));',parameters:[str('ficha',input.fichaId),str('year',String(input.year),4),str('actor',input.createdBy),str('approval',input.approvalReference),str('from',input.validFrom,32),str('until',input.validUntil,32)]});
  return {...input,version:single(rows,r=>rowversion.decode(r.RV))??conflict()};
 }
 async createAssignment(input:Omit<AccessAssignment,'version'>){
  const rows=await queryRows(this.session,{text:'INSERT pai.AccessAssignments(Id,UserId,FichaId,Capability,Enabled,ValidFrom,ValidUntil) OUTPUT INSERTED.Id VALUES(@id,@user,@ficha,@capability,1,CONVERT(datetime2(3),@from,127),CONVERT(datetime2(3),@until,127));',parameters:[str('id',input.id),str('user',input.userId),str('ficha',input.fichaId),str('capability',input.capability),str('from',input.validFrom,32),str('until',input.validUntil!,32)]});
  if(rows.length!==1)throw new SqlInfrastructureError('SQL_CODEC_INVALID');
 }
 async findApproval(id:string):Promise<AssignmentApproval|null>{return single(await queryRows(this.session,{text:`SELECT ResultJson FROM pai.PlanningCommands WHERE JSON_VALUE(ResultJson,'$.assignmentApproval.proposalId')=@id;`,parameters:[str('id',id)]}),r=>mapped(()=>{const a=JSON.parse(String(r.ResultJson)).assignmentApproval as AssignmentApproval;if(a.proposalId!==id||!Array.isArray(a.assignmentIds)||a.assignmentIds.length!==2)throw Error();identifier('ficha').decode(a.fichaId);identifier('user').decode(a.userId);identifier('user').decode(a.approvedBy);instant.encode(a.approvedAt);return a;}));}
}
