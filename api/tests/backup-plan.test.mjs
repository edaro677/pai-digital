import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {execFileSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const root=new URL('../scripts/sql/paso283-backup/',import.meta.url);
const names=['01_backup.sql','02_verify_backup.sql','03_restore_test.sql','04_check_restored.sql','05_cleanup_restore_test.sql'];
test('backup plan: exact manifests, LF bytes, explicit phase approval and fixed local instance',async()=>{
  const manifest=JSON.parse(await readFile(new URL('sha256.json',root),'utf8'));
  assert.deepEqual(Object.keys(manifest).sort(),names);
  for(const name of names){
    const bytes=await readFile(new URL(name,root)),sql=bytes.toString('utf8');
    assert.equal(createHash('sha256').update(bytes).digest('hex'),manifest[name]);assert.equal(sql.includes('\r'),false);
    assert.match(sql,/SESSION_CONTEXT\(N'pai\.p283\.approval'\)/);assert.match(sql,/DATALENGTH/);
    assert.match(sql,/N'PAIPOC'/);assert.match(sql,/Shared memory/);assert.match(sql,/@@TRANCOUNT<>0/);
  }
});
test('backup plan: source cannot be restored/dropped; no overwrite, permission changes or SQL migration',async()=>{
  const scripts=await Promise.all(names.map(name=>readFile(new URL(name,root),'utf8')));
  for(const sql of scripts){
    const code=sql.replace(/--[^\r\n]*/g,'').replace(/N?'(?:''|[^'])*'/g,"''");
    assert.doesNotMatch(code,/\b(?:GRANT|DENY|REVOKE|REPLACE|INIT|FORMAT|KILL|sp_configure|RECONFIGURE|REPAIR_ALLOW_DATA_LOSS|REPAIR_REBUILD)\b/i);
    assert.doesNotMatch(code,/\b(?:INSERT|UPDATE|DELETE|CREATE\s+DATABASE)\b/i);
    assert.doesNotMatch(code,/(?:RESTORE|DROP)\s+DATABASE\s+\[pai_poc_dev\]/i);
  }
  assert.match(scripts[0],/BACKUP DATABASE \[pai_poc_dev\]/);assert.match(scripts[0],/COPY_ONLY, CHECKSUM, NOINIT, NOFORMAT, STOP_ON_ERROR/);
  assert.match(scripts[0],/backup_access_probe_authorized/);assert.match(scripts[2],/restore_access_probe_authorized/);
  assert.match(scripts[2],/RESTORE DATABASE \[pai_poc_restore_test\]/);assert.match(scripts[2],/DB_ID\(N'pai_poc_restore_test'\) IS NOT NULL THROW/);
  assert.match(scripts[3],/DBCC CHECKDB\(N'pai_poc_restore_test'\)/);
  assert.match(scripts[4],/DROP DATABASE \[pai_poc_restore_test\]/);assert.match(scripts[4],/create_date=@ExpectedCreated/);
  const runner=await readFile(new URL('run-backup.ps1',root),'utf8');
  assert.ok(runner.includes('Data Source=lpc:.\\PAIPOC;'));
  for(const path of ['D:\\PAI\\SQLData\\Backup\\pai_poc_dev_pre0002_p283_20261026_01.bak','D:\\PAI\\SQLData\\Data\\pai_poc_restore_test_p283_20261026_01.mdf','D:\\PAI\\SQLData\\Logs\\pai_poc_restore_test_p283_20261026_01.ldf']){
    assert.ok(runner.includes(path));assert.ok(scripts[2].includes(path));
  }
  assert.doesNotMatch(runner,/Set-BackupContext[^\r\n]+'pai\.p283\.ntfs_access_verified'/);
  assert.doesNotMatch(runner,/Invoke-BackupPhase[^\r\n]+0002|Remove-Item|DeleteFile|WITH REPLACE|sp_configure/);
});
test('backup runner: without explicit Run it exits before any SQL or file operation',()=>{
  let evidence;
  try{execFileSync('C:/Program Files/PowerShell/7/pwsh.exe',['-NoLogo','-NoProfile','-File',fileURLToPath(new URL('run-backup.ps1',root))],{encoding:'utf8',windowsHide:true,timeout:10000,stdio:['ignore','pipe','pipe']});}
  catch(error){assert.equal(error.status,1);evidence=JSON.parse(error.stdout);}
  assert.equal(evidence?.category,'EXPLICIT_BACKUP_AUTHORIZATION_REQUIRED');assert.equal(evidence.sqlConnections,0);
});
