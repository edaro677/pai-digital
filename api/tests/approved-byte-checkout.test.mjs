import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const root=fileURLToPath(new URL('../../',import.meta.url));
function attributes(file){const data=execFileSync('git',['-c','core.autocrlf=true','check-attr','-z','text','eol','--',file],{cwd:root,encoding:'utf8',windowsHide:true}).split('\0');return {text:data[2],eol:data[5]};}
test('historical 0003 preserves the approved CRLF checkout without modifying its SQL source',()=>{
 assert.deepEqual(attributes('api/migrations/0003_planning_review/up.sql'),{text:'set',eol:'crlf'});
});
test('new byte-signed SQL sources opt out of automatic text conversion',()=>{
 for(const path of ['api/migrations/0004_formulation_autonomy/up.sql','api/migrations/0004_formulation_autonomy/verify.sql','api/security/formulation-autonomy/r1/grant.proposed.sql'])assert.equal(attributes(path).text,'unset',path);
 assert.deepEqual(attributes('api/security/planning-runtime/r1/grant.proposed.sql'),{text:'set',eol:'lf'});
});
test('approved migration hashes remain exact in this materialized working tree',async()=>{
 for(const dir of ['0003_planning_review','0004_formulation_autonomy']){
  const base=new URL('../migrations/'+dir+'/',import.meta.url),manifest=JSON.parse(await readFile(new URL('sha256.json',base),'utf8'));
  for(const [file,expected]of Object.entries(manifest)){const bytes=await readFile(new URL(file,base));assert.equal(createHash('sha256').update(bytes).digest('hex'),expected,dir+'/'+file);}
 }
});
