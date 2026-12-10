import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
const source=readFileSync(new URL('../scripts/b9-draft-session.ps1',import.meta.url),'utf8');
test('B9 coordinator parses in PowerShell 5.1, Check performs no SQL/capture/host operation',()=>{
 if(process.platform!=='win32')return;
 const p=spawnSync('C:/Windows/System32/WindowsPowerShell/v1.0/powershell.exe',['-NoProfile','-File',new URL('../scripts/b9-draft-session.ps1',import.meta.url).pathname.replace(/^\//,''),'-Mode','Check'],{encoding:'utf8',windowsHide:true});
 assert.equal(p.status,0,p.stderr);const lines=p.stdout.trim().split(/\r?\n/).map(s=>JSON.parse(s));assert.equal(lines.at(-1).stage,'LOCAL_CHECK');assert.ok(lines.every(s=>s.status==='OK'));
});
test('B9 separates restricted preflight, prepare and host start; retains exact scoped cleanup and independent connections',()=>{
 assert.ok(source.indexOf("$ack.Result -cne 'RESTRICTED_PREFLIGHT_VERIFIED'")<source.indexOf("Invoke-B9Action 'PREPARE'"));
 assert.ok(source.indexOf("Invoke-B9Action 'PREPARE'")<source.indexOf("$writer.WriteLine('INVENTORY_VERIFIED_START_HOST')"));
 assert.match(source,/Invoke-B9Action 'INSPECT' \$inventoryStage/);assert.match(source,/Invoke-B9Action 'CLEANUP' \$inventoryStage \$r.SqlInventorySha256/);
 assert.match(source,/Assert-B7NoInterference \$connection/);assert.match(source,/\$connection.Dispose\(\)/);assert.match(source,/PIPE_CLIENT_NOT_RESTRICTED/);
 assert.match(source,/SetAccessRuleProtection\(\$true,\$false\)/);assert.match(source,/Read-B7PrivateJson/);assert.match(source,/FINAL_INTEGRITY_NOT_CONFIRMED/);
 assert.doesNotMatch(source,/\b(?:GRANT|CREATE LOGIN|ALTER DATABASE|CREATE USER)\b/);
});

test('B9 native rowversion reader encodes exactly eight bytes and rejects text/truncation without SQL',()=>{
 const path=new URL('../scripts/b9-draft-session.ps1',import.meta.url).pathname.replace(/^\//,'').replaceAll("'","''");
 const code=`. '${path}' -Mode Check; if((Convert-B9Rowversion ([byte[]](0,0,0,0,0,0,226,187))) -cne 'rv1:000000000000e2bb'){exit 2}; foreach($bad in @('rv1:000000000000e2bb',([byte[]](1,2)),@{a=1})){ $rejected=$false;try{Convert-B9Rowversion $bad|Out-Null}catch{$rejected=$true};if(-not $rejected){exit 3}}; 'ROWVERSION_OK'`;
 const p=spawnSync('powershell.exe',['-NoProfile','-Command',code],{encoding:'utf8',windowsHide:true,timeout:10000});assert.equal(p.status,0,p.stderr);assert.match(p.stdout,/ROWVERSION_OK/);
 assert.match(source,/r.RV AS currentRowversion/);assert.doesNotMatch(source,/CONVERT\(varchar\(16\),r.RV,2\)/);
});
test('B9 expired-window recovery only cleans an exact committed creation before fresh empty preflight',()=>{
 assert.match(source,/Read-B9ExistingBinding -ForCleanup:\$RecoverCreatedAndRestart/);
 assert.match(source,/Invoke-B9Action 'CLEANUP' 'CREATED' \$r.SqlInventorySha256/);
 assert.ok(source.indexOf("'RECOVERY_EMPTY_INTEGRITY_CONFIRMED'")<source.indexOf("$stage='HOST_HANDOFF'"));
 assert.match(source,/\$row.DirectoryObjectId.ToString\('D'\) -cne \$private.objectId/);
 assert.doesNotMatch(source,/UPDATE pai.AccessAssignments/);
});

test('B9 history guard validates canonical ASCII before varchar pattern matching',()=>{
 const history=readFileSync(new URL('../scripts/sql/bloque8/history.sql',import.meta.url),'utf8');
 assert.match(history,/CONVERT\(varbinary\(max\),@ReportId\)<>CONVERT\(varbinary\(max\),CONVERT\(nvarchar\(64\),CONVERT\(varchar\(64\),@ReportId\)\)\)/);
 assert.match(history,/CONVERT\(varchar\(64\),@ReportId\) COLLATE Latin1_General_100_BIN2 LIKE '%\[\^A-Za-z0-9._-\]%'/);
 assert.doesNotMatch(history,/LIKE N'%\[\^A-Za-z0-9._-\]%'/);
});

test('catalog watcher rejects invalid sessions before connecting and never projects SQL text',()=>{
 const watcher=new URL('../scripts/sql/b9-catalog-watch.ps1',import.meta.url),path=watcher.pathname.replace(/^\//,'');
 const p=spawnSync('powershell.exe',['-NoProfile','-File',path,'-SessionId','0'],{encoding:'utf8',windowsHide:true,timeout:10000});
 assert.equal(p.status,0,p.stderr);const e=JSON.parse(p.stdout.trim());assert.equal(e.status,'FAILED');assert.equal(e.stage,'CONNECT');assert.equal(e.closed,true);assert.deepEqual(e.samples,[]);
 const script=readFileSync(watcher,'utf8');assert.match(script,/WHERE r.session_id=@id/);assert.doesNotMatch(script,/dm_exec_sql_text|\.Message|StackTrace/);
 assert.match(source,/return ,\(Invoke-B7Sql \$connection \$sql\)/);assert.match(source,/B9-Catalog-Watch|sql\/b9-catalog-watch.ps1/);
});

test('B9 delays Entra capture and private handoff until restricted SQL and catalog preflight pass',()=>{
 const send=source.slice(source.indexOf('function Send-B9Host {'),source.indexOf("try{\n if($Mode",source.indexOf('function Send-B9Host {'))>0?source.indexOf("try{\n if($Mode",source.indexOf('function Send-B9Host {')):source.indexOf(" if($Mode -eq 'Check')"));
 assert.ok(send.indexOf("$ack.Result -cne 'RESTRICTED_PREFLIGHT_VERIFIED'")<send.indexOf('$script:private=Receive-B9Identity'));
 assert.ok(send.indexOf('Assert-B9Catalog $connection')<send.indexOf('$script:private=Receive-B9Identity'));
 assert.ok(send.indexOf('$script:private=Receive-B9Identity')<send.indexOf("Invoke-B9Action 'PREPARE'"));
 assert.ok(send.indexOf("Invoke-B9Action 'INSPECT' 'PARENTS'")<send.indexOf('$writer.WriteLine((@{trial=$trial;identity=$public}'));
 const host=source.slice(source.indexOf(" if($Mode -eq 'Host')"),source.indexOf(" $stage='INITIAL_PREFLIGHT'"));
 assert.ok(host.indexOf('-CheckOnly')<host.indexOf("$env:PAI_API_IDENTITY_CONFIG=$payload.identity"));
 assert.match(host,/ReadLineAsync\(\);if\(-not \$configuration.Wait\(620000\)\)/);
});

test('B9 restart before POST retains original private window and verifies inventory without preparing again',()=>{
 const restart=source.slice(source.indexOf("   'Restart' {"),source.indexOf("   'Finish' {"));
 assert.match(restart,/\$inventoryStage -cnotin @\('PARENTS','CREATED','UPDATED'\)/);
 assert.match(restart,/if\(Test-B7HostReady\)/);
 assert.ok(restart.indexOf("Invoke-B9Action 'INSPECT' $inventoryStage")<restart.indexOf('Send-B9Host'));
 assert.doesNotMatch(restart,/PREPARE'|Receive-B9Identity|validUntil\s*=/);
});

test('read checkpoint failures keep original context but never retry an ambiguous mutation',()=>{
 const path=new URL('../scripts/b9-draft-session.ps1',import.meta.url).pathname.replace(/^\//,'').replaceAll("'","''");
 const code=`. '${path}' -Mode Check;foreach($action in @('Created','Updated','Restart','Finish')){if(-not (Test-B9ReadCheckCanPause $true $false $action)){exit 2};if(Test-B9ReadCheckCanPause $true $true $action){exit 3};if(Test-B9ReadCheckCanPause $false $false $action){exit 4}};if(Test-B9ReadCheckCanPause $true $false 'PREPARE'){exit 5};'PAUSE_OK'`;
 const p=spawnSync('powershell.exe',['-NoProfile','-Command',code],{encoding:'utf8',windowsHide:true,timeout:10000});assert.equal(p.status,0,p.stderr);assert.match(p.stdout,/PAUSE_OK/);
 assert.match(source,/automaticRetry=\$false/);assert.match(source,/\$trial.createdVersion=\$ctx\['pai.b8.created_version'\]/);
});

test('context creation can go directly to full UPDATED inspection; replay/conflict must preserve SQL digest',()=>{
 const branch=source.slice(source.indexOf("   'Updated' {"),source.indexOf("   'Restart' {"));
 assert.match(branch,/\$inventoryStage -cnotin @\('PARENTS','CREATED'\)/);
 assert.match(branch,/Read-B9Versions 'UPDATED'/);assert.match(branch,/Invoke-B9Action 'INSPECT' 'UPDATED'/);
 assert.ok(branch.indexOf("Assert-B9History 'UPDATED'")<branch.indexOf("$inventoryStage='UPDATED'"));
 assert.doesNotMatch(branch,/PREPARE'|CLEANUP'/);
 const path=new URL('../scripts/b9-draft-session.ps1',import.meta.url).pathname.replace(/^\//,'').replaceAll("'","''");
 const code=`. '${path}' -Mode Check; $script:updatedSqlDigest='a'*64; Assert-B9StableUpdatedInventory 'UPDATED' ('a'*64); foreach($digest in @(('b'*64),('a'*63),'')){$rejected=$false;try{Assert-B9StableUpdatedInventory 'UPDATED' $digest}catch{$rejected=$true};if(-not $rejected){exit 2}}; Assert-B9StableUpdatedInventory 'PARENTS' ''; 'DIGEST_OK'`;
 const p=spawnSync('powershell.exe',['-NoProfile','-Command',code],{encoding:'utf8',windowsHide:true,timeout:10000});assert.equal(p.status,0,p.stderr);assert.match(p.stdout,/DIGEST_OK/);
 assert.equal((source.match(/Assert-B9StableUpdatedInventory \$inventoryStage \$r.SqlInventorySha256/g)??[]).length,2);
});

test('bounded admission retries only insufficient-budget reads, never native timeouts or ambiguous writes',()=>{
 const path=new URL('../scripts/b9-draft-session.ps1',import.meta.url).pathname.replace(/^\//,'').replaceAll("'","''");
 const code=`. '${path}' -Mode Check; $script:tries=0;$script:waits=0;Wait-B9ReadAdmission {$script:tries++;if($script:tries -lt 3){throw 'QUERY_MEMORY_NOT_READY'}} {param($seconds)if($seconds -ne 20){exit 2};$script:waits++};if($script:tries -ne 3 -or $script:waits -ne 2){exit 3};foreach($reason in @('SQL_TIMEOUT','QUERY_MEMORY_NOT_READY')){$script:tries=0;$script:waits=0;$rejected=$false;try{Wait-B9ReadAdmission {$script:tries++;throw $reason} {param($seconds)$script:waits++}}catch{$rejected=$true};$expected=if($reason -eq 'SQL_TIMEOUT'){1}else{3};if(-not $rejected -or $script:tries -ne $expected -or $script:waits -ne ($expected-1)){exit 4}};$script:ambiguous=$true;$rejected=$false;try{Wait-B9ReadAdmission {exit 5} {exit 6}}catch{$rejected=$true};if(-not $rejected){exit 7};'ADMISSION_OK'`;
 const p=spawnSync('powershell.exe',['-NoProfile','-Command',code],{encoding:'utf8',windowsHide:true,timeout:10000});assert.equal(p.status,0,p.stderr);assert.match(p.stdout,/ADMISSION_OK/);
 const fn=source.slice(source.indexOf('function Wait-B9ReadAdmission('),source.indexOf('function Set-B9Context('));
 assert.doesNotMatch(fn,/Invoke-B9Action|ExecuteNonQuery|PREPARE'/);
 assert.match(source,/if\(\$action -ceq 'PREPARE'\)\{\s+Wait-B9ReadAdmission/);
});
