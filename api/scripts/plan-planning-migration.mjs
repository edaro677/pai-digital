// Files only. Never imports a SQL driver, opens a connection, grants permissions or executes SQL.
import {readFile} from 'node:fs/promises';import {createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
export async function verifyPlanningArtifacts(){
 const root=new URL('../migrations/',import.meta.url),hash=bytes=>createHash('sha256').update(bytes).digest('hex');
 const initial=JSON.parse(await readFile(new URL('manifest.json',root),'utf8'));
 for(const file of Object.values(initial.files))if(hash(await readFile(new URL(file.path,root)))!==file.sha256)throw Error('HISTORICAL_HASH_MISMATCH');
 for(const name of ['0002_report_progress','0003_planning_review']){const manifest=JSON.parse(await readFile(new URL(name+'/sha256.json',root),'utf8'));for(const file of ['up.sql','verify.sql','down.sql',...(name==='0003_planning_review'?['trial-rollback.sql']:[])])if(hash(await readFile(new URL(name+'/'+file,root)))!==manifest[file])throw Error('MIGRATION_HASH_MISMATCH');}
 const proposed=JSON.parse(await readFile(new URL('0003_planning_review/permissions.proposed.json',root),'utf8'));
 if(proposed.core.length!==18||proposed.optionalActivityAdministration.length!==2||JSON.stringify([...proposed.core,...proposed.optionalActivityAdministration]).includes('DELETE'))throw Error('PERMISSION_PROPOSAL_INVALID');
 return {status:'FILES_VERIFIED',databaseState:'NOT_QUERIED',migration:'0003_planning_review',tables:['PlanningCatalogs','PlanningReviews','PlanningCommands','PlanningPortfolios','PlanningReportDetails'],corePermissionEntries:18,optionalActivityPermissions:2,sqlConnections:0,writes:0};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){try{if(process.argv.length!==3||process.argv[2]!=='--check')throw Error();console.log(JSON.stringify(await verifyPlanningArtifacts()));}catch{console.log(JSON.stringify({status:'FAILED',category:'ARTIFACTS_NOT_CONFIRMED',sqlConnections:0,writes:0}));process.exitCode=1;}}
