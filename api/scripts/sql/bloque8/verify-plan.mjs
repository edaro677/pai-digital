// Static preparation check only. Never invokes SQL, a host, credentials or a token.
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
export async function verifyDraftPlan(){
 const manifest=JSON.parse(await readFile(new URL('./sha256.json',import.meta.url),'utf8'));
 const files=['draft-trial.sql','history.sql'];
 if(Object.keys(manifest).length!==files.length||Object.keys(manifest).some(k=>!files.includes(k)))throw new Error('B8_PLAN_CHANGED');
 for(const file of files){const bytes=await readFile(new URL('./'+file,import.meta.url));
  if(createHash('sha256').update(bytes).digest('hex')!==manifest[file])throw new Error('B8_PLAN_CHANGED');}
 const composition=await readFile(new URL('../../../src/composition/queries.ts',import.meta.url),'utf8');
 if(!composition.includes('rawDraftTrial: string | undefined = process.env.PAI_B9_DRAFT_TRIAL')
   ||!composition.includes('rawDraftTrial===undefined?undefined:prepareDraftTrial')
   ||!composition.includes("rawPersistence!=='sql-local'"))throw new Error('B9_COMPOSITION_CHANGED');
 return {status:'OK',planHashMatches:true,defaultGuardAbsent:true,b9ExplicitOptIn:true,writes:0};
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
 verifyDraftPlan().then(r=>console.log(JSON.stringify(r))).catch(()=>{console.log(JSON.stringify({status:'FAILED',category:'B8_PLAN_NOT_VERIFIED',writes:0}));process.exitCode=1;});
}
