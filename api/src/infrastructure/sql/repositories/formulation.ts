import {preserveQuarterHistory} from '../../../domain/quarterHistory.js';
import type {FormulationRepository} from '../../../application/ports/formulation.js';
import type {Formulation,ReviewCase,PlanningResult} from '../../../domain/formulation.js';
import type {AssignmentProposal} from '../../../domain/capabilities.js';
import {validateCatalog,text,validatePlanningHistory,validateReview} from '../../../domain/formulation.js';
import type {ActivityId,FichaId,ReportId,Version} from '../../../domain/types.js';
import {entityId} from '../../../domain/types.js';
import {canonicalQuarter} from '../../../domain/formulation.js';
import type {Portfolio,ReportDetail} from '../../../domain/portfolio.js';
import {validatePortfolio,validateDetail} from '../../../domain/portfolio.js';
import {SqlReportRepository} from './report.js';
import type {SqlParameter,SqlSession} from '../session.js';
import {identifier,rowversion} from '../codecs.js';
import {SqlInfrastructureError} from '../errors.js';
import {conflict,incompatible,mapped,queryRows,single} from './shared.js';

export async function requireFormulationSchema(session:SqlSession):Promise<void>{
  const rows=await queryRows(session,{text:`SELECT CASE WHEN
    EXISTS(SELECT 1 FROM pai_meta.SchemaMigrations WHERE MigrationId='0003_planning_review')
    AND COL_LENGTH('pai.PlanningCatalogs','DocumentJson')=-1 AND COL_LENGTH('pai.PlanningCatalogs','RV')=8
    AND COL_LENGTH('pai.PlanningReviews','DocumentJson')=-1 AND COL_LENGTH('pai.PlanningReviews','RV')=8
    AND COL_LENGTH('pai.PlanningCommands','ResultJson')=-1 AND COL_LENGTH('pai.PlanningCommands','RV')=8
    AND COL_LENGTH('pai.PlanningPortfolios','ConfigurationJson')=-1 AND COL_LENGTH('pai.PlanningPortfolios','RV')=8
    AND COL_LENGTH('pai.PlanningReportDetails','Difficulties')=8000 AND COL_LENGTH('pai.PlanningReportDetails','ReportVersion')=8 AND COL_LENGTH('pai.PlanningReportDetails','RV')=8
    AND EXISTS(SELECT 1 FROM sys.foreign_keys WHERE name='FK_PlanningCatalogs_Ficha' AND parent_object_id=OBJECT_ID('pai.PlanningCatalogs') AND referenced_object_id=OBJECT_ID('pai.Fichas') AND is_disabled=0 AND is_not_trusted=0)
    AND EXISTS(SELECT 1 FROM sys.foreign_keys WHERE name='FK_PlanningReviews_Report' AND parent_object_id=OBJECT_ID('pai.PlanningReviews') AND referenced_object_id=OBJECT_ID('pai.ReportSubmissions') AND is_disabled=0 AND is_not_trusted=0)
    AND EXISTS(SELECT 1 FROM sys.foreign_keys WHERE name='FK_PlanningReportDetails_Report' AND parent_object_id=OBJECT_ID('pai.PlanningReportDetails') AND referenced_object_id=OBJECT_ID('pai.Reports') AND is_disabled=0 AND is_not_trusted=0)
    AND (SELECT COUNT(*) FROM sys.check_constraints WHERE parent_object_id IN(OBJECT_ID('pai.PlanningCatalogs'),OBJECT_ID('pai.PlanningReviews'),OBJECT_ID('pai.PlanningCommands'),OBJECT_ID('pai.PlanningPortfolios'),OBJECT_ID('pai.PlanningReportDetails')) AND is_disabled=0 AND is_not_trusted=0)=8
    THEN 1 ELSE 0 END AS FormulationSchemaCompatible;`,parameters:[]});
  if(rows.length!==1||rows[0].FormulationSchemaCompatible!==1)throw new SqlInfrastructureError('SQL_SCHEMA_INCOMPATIBLE');
}
export async function requireFormulationPermissions(session:SqlSession):Promise<void>{
  const required=[['PlanningCatalogs','SELECT'],['PlanningCatalogs','INSERT'],['PlanningReviews','SELECT'],['PlanningReviews','INSERT'],['PlanningCommands','SELECT'],['PlanningCommands','INSERT'],['ActivityGoals','INSERT'],['PlanningPortfolios','SELECT'],['PlanningPortfolios','INSERT'],['PlanningReportDetails','SELECT'],['PlanningReportDetails','INSERT']] as const;
  const rows=await queryRows(session,{text:'SELECT CASE WHEN '+required.map(([table,p])=>`HAS_PERMS_BY_NAME(N'pai.${table}',N'OBJECT',N'${p}')=1`).join(' AND ')+" AND HAS_PERMS_BY_NAME(N'pai.PlanningCatalogs',N'OBJECT',N'UPDATE',N'DocumentJson',N'COLUMN')=1 AND HAS_PERMS_BY_NAME(N'pai.PlanningReviews',N'OBJECT',N'UPDATE',N'DocumentJson',N'COLUMN')=1 AND HAS_PERMS_BY_NAME(N'pai_meta.SchemaMigrations',N'OBJECT',N'SELECT',N'MigrationId',N'COLUMN')=1 THEN 1 ELSE 0 END AS FormulationPermissionsCompatible;",parameters:[]});
  if(rows.length!==1||rows[0].FormulationPermissionsCompatible!==1)throw new SqlInfrastructureError('SQL_PROGRESS_ACCESS_DENIED');
  const extra=await queryRows(session,{text:"SELECT CASE WHEN HAS_PERMS_BY_NAME(N'pai.PlanningPortfolios',N'OBJECT',N'UPDATE',N'ConfigurationJson',N'COLUMN')=1 AND HAS_PERMS_BY_NAME(N'pai.PlanningReportDetails',N'OBJECT',N'UPDATE',N'Difficulties',N'COLUMN')=1 AND HAS_PERMS_BY_NAME(N'pai.PlanningReportDetails',N'OBJECT',N'UPDATE',N'ReportVersion',N'COLUMN')=1 AND HAS_PERMS_BY_NAME(N'pai.PlanningReportDetails',N'OBJECT',N'UPDATE',N'HistoryJson',N'COLUMN')=1 THEN 1 ELSE 0 END AS FormulationPermissionsCompatible;",parameters:[]});
  if(extra.length!==1||extra[0].FormulationPermissionsCompatible!==1)throw new SqlInfrastructureError('SQL_PROGRESS_ACCESS_DENIED');
}
const str=(name:string,value:string,length:number|'max'=64):SqlParameter=>({name,type:'nvarchar',length,value});
const encode=(input:object)=>{const {version:_,...value}=input as Record<string,unknown>;return JSON.stringify(value);};
function catalog(row:Readonly<Record<string,unknown>>):Formulation{
  return mapped(()=>{const doc=JSON.parse(row.DocumentJson as string) as Formulation;const {fichaId,history,version:_,...input}=doc;validateCatalog(input);validatePlanningHistory(history);if(fichaId!==row.FichaId||input.year!==Number(row.PlanYear))throw new Error();return {...input,fichaId:identifier('ficha').decode(fichaId),history,version:rowversion.decode(row.RV)};});
}
function review(row:Readonly<Record<string,unknown>>):ReviewCase{
  return mapped(()=>{const doc=JSON.parse(row.DocumentJson as string) as ReviewCase;validateReview(doc);if(doc.reportId!==row.ReportId||doc.origin!=='verified-submission')throw new Error();return {...doc,version:rowversion.decode(row.RV)};});
}
/** Prepared for 0003; never selected by default or by an HTTP parameter. */
export class SqlFormulationRepository implements FormulationRepository {
  constructor(private readonly session:SqlSession){}
  async getPortfolio(year:number,fichaId?:FichaId):Promise<Portfolio|null>{
    if(fichaId)return single(await queryRows(this.session,{text:'SELECT PlanYear,ConfigurationJson,RV FROM pai.PlanningFichaPortfolios WHERE FichaId=@ficha AND PlanYear=CONVERT(smallint,@year);',parameters:[str('ficha',fichaId),str('year',String(year),4)]}),row=>mapped(()=>{const doc=JSON.parse(row.ConfigurationJson as string),{history,...input}=doc;validatePortfolio(input);validatePlanningHistory(history);if(doc.year!==Number(row.PlanYear))throw Error();return {...doc,version:rowversion.decode(row.RV)};}));return single(await queryRows(this.session,{text:'SELECT PlanYear,ConfigurationJson,RV FROM pai.PlanningPortfolios WHERE PlanYear=CONVERT(smallint,@year);',parameters:[str('year',String(year),4)]}),row=>mapped(()=>{const doc=JSON.parse(row.ConfigurationJson as string),{history,...input}=doc;validatePortfolio(input);validatePlanningHistory(history);if(doc.year!==Number(row.PlanYear))throw Error();return {...doc,version:rowversion.decode(row.RV)};}));}
  async savePortfolio(value:Omit<Portfolio,'version'>,expected:Version|null,fichaId?:FichaId):Promise<Portfolio>{
    if(fichaId){
      const {history,...input}=value;validatePortfolio(input);validatePlanningHistory(history);const before=await this.getPortfolio(value.year,fichaId);if((before?.version??null)!==expected)return conflict();this.history(before?.history??[],history);
      const parameters=[str('ficha',fichaId),str('year',String(value.year),4),str('document',encode(value),'max')];if(expected!==null)parameters.push({name:'expected',type:'binary',length:8,value:rowversion.encode(expected)});
      const rows=await queryRows(this.session,{text:before?'UPDATE pai.PlanningFichaPortfolios SET ConfigurationJson=@document OUTPUT INSERTED.RV WHERE FichaId=@ficha AND PlanYear=CONVERT(smallint,@year) AND RV=@expected;':'INSERT pai.PlanningFichaPortfolios(FichaId,PlanYear,ConfigurationJson) OUTPUT INSERTED.RV VALUES(@ficha,CONVERT(smallint,@year),@document);',parameters});
      return {...value,version:single(rows,r=>rowversion.decode(r.RV))??conflict()};
    }

    const {history,...input}=value;validatePortfolio(input);validatePlanningHistory(history);const before=await this.getPortfolio(value.year);if((before?.version??null)!==expected)return conflict();this.history(before?.history??[],history);
    const parameters=[str('year',String(value.year),4),str('document',encode(value),'max')];if(expected!==null)parameters.push({name:'expected',type:'binary',length:8,value:rowversion.encode(expected)});
    const rows=await queryRows(this.session,{text:before?'UPDATE pai.PlanningPortfolios SET ConfigurationJson=@document OUTPUT INSERTED.RV WHERE PlanYear=CONVERT(smallint,@year) AND RV=@expected;':'INSERT pai.PlanningPortfolios(PlanYear,ConfigurationJson) OUTPUT INSERTED.RV VALUES(CONVERT(smallint,@year),@document);',parameters});
    const rv=single(rows,r=>rowversion.decode(r.RV));if(!rv)return conflict();return {...value,version:rv};
  }
  async getReportDetail(id:ReportId):Promise<ReportDetail|null>{return single(await queryRows(this.session,{text:'SELECT ReportId,ReportVersion,Difficulties,HistoryJson,RV FROM pai.PlanningReportDetails WHERE ReportId=@report;',parameters:[str('report',identifier('report').encode(id))]}),row=>mapped(()=>{const value={reportId:identifier('report').decode(row.ReportId),reportVersion:rowversion.decode(row.ReportVersion),difficulties:row.Difficulties as string,history:JSON.parse(row.HistoryJson as string)};validateDetail(value);return {...value,version:rowversion.decode(row.RV)};}));}
  async saveReportDetail(value:Omit<ReportDetail,'version'>,expected:Version|null):Promise<ReportDetail>{
    validateDetail(value);const report=await new SqlReportRepository(this.session).findById(value.reportId);if(!report||report.version!==value.reportVersion)return conflict();const before=await this.getReportDetail(value.reportId);if((before?.version??null)!==expected)return conflict();this.history(before?.history??[],value.history);
    const parameters=[str('report',identifier('report').encode(value.reportId)),{name:'reportVersion',type:'binary' as const,length:8,value:rowversion.encode(value.reportVersion)},str('difficulties',value.difficulties,4000),str('history',JSON.stringify(value.history),'max')];if(expected!==null)parameters.push({name:'expected',type:'binary',length:8,value:rowversion.encode(expected)});
    const rows=await queryRows(this.session,{text:before?'UPDATE pai.PlanningReportDetails SET ReportVersion=@reportVersion,Difficulties=@difficulties,HistoryJson=@history OUTPUT INSERTED.RV WHERE ReportId=@report AND RV=@expected;':'INSERT pai.PlanningReportDetails(ReportId,ReportVersion,Difficulties,HistoryJson) OUTPUT INSERTED.RV VALUES(@report,@reportVersion,@difficulties,@history);',parameters});const rv=single(rows,r=>rowversion.decode(r.RV));if(!rv)return conflict();return {...value,version:rv};
  }
  async getCatalog(fichaId:FichaId,year:number):Promise<Formulation|null>{
    if(!Number.isInteger(year)||year<2027||year>2036)return incompatible();
    return single(await queryRows(this.session,{text:'SELECT FichaId,PlanYear,DocumentJson,RV FROM pai.PlanningCatalogs WHERE FichaId=@ficha AND PlanYear=CONVERT(smallint,@year);',parameters:[str('ficha',identifier('ficha').encode(fichaId)),str('year',String(year),4)]}),catalog);
  }
  async forActivity(id:ActivityId,period:string):Promise<Formulation|null>{
    const p=canonicalQuarter(period);
    return single(await queryRows(this.session,{text:`SELECT c.FichaId,c.PlanYear,c.DocumentJson,c.RV FROM pai.PlanningCatalogs c WHERE c.PlanYear=CONVERT(smallint,@year) AND EXISTS(SELECT 1 FROM OPENJSON(c.DocumentJson,'$.activities') WITH(activityId varchar(64) '$.activityId') a WHERE a.activityId=@activity);`,parameters:[str('year',String(p.year),4),str('activity',identifier('activity').encode(id))]}),catalog);
  }
  private history(before:readonly unknown[],after:readonly unknown[]){if(!Array.isArray(after)||after.length<before.length||JSON.stringify(after.slice(0,before.length))!==JSON.stringify(before))return incompatible();}
  async saveCatalog(value:Omit<Formulation,'version'>,expected:Version|null):Promise<Formulation>{
    const {fichaId,history,...input}=value;validateCatalog(input);validatePlanningHistory(history);const before=await this.getCatalog(fichaId,value.year);
    if((before?.version??null)!==expected)return conflict();this.history(before?.history??[],history);
    const params=[str('ficha',identifier('ficha').encode(fichaId)),str('year',String(value.year),4),str('document',encode(value),'max')];
    const text=before?'UPDATE pai.PlanningCatalogs SET DocumentJson=@document OUTPUT INSERTED.FichaId,INSERTED.PlanYear,INSERTED.DocumentJson,INSERTED.RV WHERE FichaId=@ficha AND PlanYear=CONVERT(smallint,@year) AND RV=@expected;':'INSERT pai.PlanningCatalogs(FichaId,PlanYear,DocumentJson) OUTPUT INSERTED.FichaId,INSERTED.PlanYear,INSERTED.DocumentJson,INSERTED.RV VALUES(@ficha,CONVERT(smallint,@year),@document);';
    if(expected!==null)params.push({name:'expected',type:'binary',length:8,value:rowversion.encode(expected)});
    const result=single(await queryRows(this.session,{text,parameters:params}),catalog)??conflict();
    // Append-only union of declared links, across years. Never delete historical 0002 links.
    // OUTPUT keeps the native result tabular even when the link already exists.
    for(const a of value.activities){await queryRows(this.session,{text:'INSERT INTO pai.ActivityGoals(ActivityId,GoalId) OUTPUT INSERTED.ActivityId, INSERTED.GoalId SELECT @activity,@goal WHERE NOT EXISTS(SELECT 1 FROM pai.ActivityGoals WHERE ActivityId=@activity AND GoalId=@goal);',parameters:[{name:'activity',type:'varchar',length:64,value:identifier('activity').encode(a.activityId)},{name:'goal',type:'varchar',length:64,value:identifier('goal').encode(entityId('goal',a.goalId))}]});}
    return result;
  }
  async getReview(id:ReportId):Promise<ReviewCase|null>{return single(await queryRows(this.session,{text:'SELECT ReportId,DocumentJson,RV FROM pai.PlanningReviews WHERE ReportId=@report;',parameters:[str('report',identifier('report').encode(id))]}),review);}
  async saveReview(value:Omit<ReviewCase,'version'>,expected:Version|null):Promise<ReviewCase>{
    if(value.origin!=='verified-submission')return incompatible();validateReview(value);const before=await this.getReview(value.reportId);preserveQuarterHistory(before?.quarterHistory,value.quarterHistory);if((before?.version??null)!==expected)return conflict();this.history(before?.history??[],value.history);
    const params=[str('report',identifier('report').encode(value.reportId)),str('document',encode(value),'max')];if(expected!==null)params.push({name:'expected',type:'binary',length:8,value:rowversion.encode(expected)});
    const text=before?'UPDATE pai.PlanningReviews SET DocumentJson=@document OUTPUT INSERTED.ReportId,INSERTED.DocumentJson,INSERTED.RV WHERE ReportId=@report AND RV=@expected;':'INSERT pai.PlanningReviews(ReportId,DocumentJson) OUTPUT INSERTED.ReportId,INSERTED.DocumentJson,INSERTED.RV VALUES(@report,@document);';
    return single(await queryRows(this.session,{text,parameters:params}),review)??conflict();
  }
  async findCommand(scope:string){
    text(scope,512);
    const rows=await queryRows(this.session,{text:`SELECT ScopeJson,RequestFingerprint,ResultJson FROM pai.PlanningCommands WHERE ScopeSha256=LOWER(CONVERT(char(64),HASHBYTES('SHA2_256',@scope),2));`,parameters:[str('scope',scope,512)]});
    return single(rows,row=>mapped(()=>{if(row.ScopeJson!==scope)throw new Error();return {fingerprint:String(row.RequestFingerprint),result:JSON.parse(row.ResultJson as string) as PlanningResult};}));
  }
  async listAssignmentProposals(ficha:FichaId):Promise<readonly AssignmentProposal[]>{
    const rows=await queryRows(this.session,{text:"SELECT ResultJson FROM pai.PlanningCommands WHERE JSON_VALUE(ResultJson,'$.assignmentProposal.fichaId')=@ficha ORDER BY ScopeSha256;",parameters:[str('ficha',identifier('ficha').encode(ficha))]});
    return rows.map(row=>mapped(()=>{const p=(JSON.parse(row.ResultJson as string) as PlanningResult).assignmentProposal;if(!p||p.fichaId!==ficha||p.status!=='pending-approval'||p.grantsApplied!==false)throw new Error();return p;}));
  }
  async completeCommand(scope:string,fingerprint:string,result:PlanningResult):Promise<void>{
    text(scope,512);if(!/^[a-f0-9]{64}$/.test(fingerprint))return incompatible();
    const rows=await queryRows(this.session,{text:`INSERT pai.PlanningCommands(ScopeSha256,ScopeJson,RequestFingerprint,ResultJson) OUTPUT INSERTED.ScopeSha256 VALUES(LOWER(CONVERT(char(64),HASHBYTES('SHA2_256',@scope),2)),@scope,@fingerprint,@result);`,parameters:[str('scope',scope,512),str('fingerprint',fingerprint,64),str('result',JSON.stringify(result),'max')]});
    if(rows.length!==1)throw new SqlInfrastructureError('SQL_CODEC_INVALID');
  }
}
