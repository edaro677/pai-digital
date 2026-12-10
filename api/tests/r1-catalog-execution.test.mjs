import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
const helper=fileURLToPath(new URL('../scripts/sql/r1-catalog-execution.ps1',import.meta.url)).replaceAll("'","''");
const original=fileURLToPath(new URL('../migrations/verifiers/0001_initial/r1/verify.sql',import.meta.url)).replaceAll("'","''");
test('R1 staged execution retains every original fragment/guard and rejects changed source without SQL',()=>{
 const script=`. '${helper}'; $source=Get-Content '${original}' -Raw -Encoding UTF8; $p=Get-R1CatalogExecution $source; if($p.componentCount -ne 8){exit 2}; foreach($c in $p.components){if(-not $p.sql.Contains($c.expression)){exit 3};if(-not $p.sql.Contains(('JSON_QUERY(@R1Part_'+$c.name+') AS ['+$c.name+']'))){exit 4}}; if($p.sql.Replace($p.stagedAssignment,$p.originalAssignment) -cne $source){exit 5}; $rejected=$false;try{Get-R1CatalogExecution ($source+' ')|Out-Null}catch{$rejected=$true};if(-not $rejected){exit 6}; 'R1_EXECUTION_OK'`;
 const p=spawnSync('powershell.exe',['-NoProfile','-Command',script],{encoding:'utf8',windowsHide:true,timeout:10000});assert.equal(p.status,0,p.stderr);assert.match(p.stdout,/R1_EXECUTION_OK/);
});

test('restricted console validation cannot prompt or launch when invoked under another identity',()=>{
 const file=new URL('../scripts/open-b9-restricted-console.ps1',import.meta.url).pathname.replace(/^\//,'');
 const p=spawnSync('powershell.exe',['-NoProfile','-File',file,'-Restricted'],{encoding:'utf8',windowsHide:true,timeout:10000});assert.equal(p.status,0,p.stderr);const e=JSON.parse(p.stdout.trim());assert.equal(e.stage,'IDENTITY');assert.equal(e.status,'FAILED');assert.equal(e.writes,0);
});

test('R1 admission checks only the verified session pool and rejects insufficient/mixed budgets',()=>{
 const script=`. '${helper}'; $valid=@(@{pool_id=2;resource_semaphore_id=0;available_memory_kb=24792L},@{pool_id=2;resource_semaphore_id=1;available_memory_kb=1024L}); if(-not (Test-R1QueryMemoryBudget $valid)){exit 2}; foreach($i in 0..1){$changed=@();foreach($r in $valid){$changed+=,$r.Clone()};$changed[$i].available_memory_kb=if($i -eq 0){7560L}else{0L};if(Test-R1QueryMemoryBudget $changed){exit 3}}; if(Test-R1QueryMemoryBudget @()){exit 4};$bad=@($valid[0],$valid[0]);if(Test-R1QueryMemoryBudget $bad){exit 5};$bad=@($valid[0],$valid[1].Clone());$bad[1].pool_id=1;if(Test-R1QueryMemoryBudget $bad){exit 6};$valid[0].available_memory_kb='24792';if(Test-R1QueryMemoryBudget $valid){exit 7};'R1_BUDGET_OK'`;
 const p=spawnSync('powershell.exe',['-NoProfile','-Command',script],{encoding:'utf8',windowsHide:true,timeout:10000});assert.equal(p.status,0,p.stderr);assert.match(p.stdout,/R1_BUDGET_OK/);
});

test('memory mapping reads own session, exact group and pool separately; rejects races and failed reads',()=>{
 const script=`. '${helper}';
 $script:stages=@();$script:scenario='valid';$script:sessionReads=0;
 $read={param($stage,$sql)
  $script:stages+=,$stage;if($sql -match '\\bJOIN\\b'){throw 'JOIN_NOT_ALLOWED'};
  switch($stage){
   'QUERY_MEMORY_SESSION' {return ,@(@{session_id=[int16]71;group_id=2})}
   'QUERY_MEMORY_GROUP' {if($sql -cne 'SELECT group_id,pool_id FROM sys.resource_governor_workload_groups WHERE group_id=2;'){throw 'GROUP_NOT_EXACT'};if($script:scenario -eq 'missing'){return ,@()};return ,@(@{group_id=2;pool_id=5})}
   'QUERY_MEMORY_BUDGET' {if($sql -cne 'SELECT pool_id,resource_semaphore_id,available_memory_kb FROM sys.dm_exec_query_resource_semaphores WHERE pool_id=5;'){throw 'POOL_NOT_EXACT'};if($script:scenario -eq 'timeout'){throw 'SYNTHETIC_TIMEOUT'};return ,@(@{pool_id=$(if($script:scenario -eq 'foreign'){2}else{5});resource_semaphore_id=0;available_memory_kb=24792L},@{pool_id=5;resource_semaphore_id=1;available_memory_kb=1024L})}
   'QUERY_MEMORY_SESSION_CONFIRM' {return ,@(@{session_id=71;group_id=$(if($script:scenario -eq 'changed'){3}else{2})})}
   default {throw 'UNEXPECTED_READ'}
  }
 };
 $rows=Read-R1QueryMemoryBudget $read;if(-not (Test-R1QueryMemoryBudget $rows)){exit 2};
 if(($script:stages -join ',') -cne 'QUERY_MEMORY_SESSION,QUERY_MEMORY_GROUP,QUERY_MEMORY_BUDGET,QUERY_MEMORY_SESSION_CONFIRM'){exit 3};
 foreach($case in @('missing','foreign','changed','timeout')){$script:scenario=$case;$rejected=$false;try{Read-R1QueryMemoryBudget $read|Out-Null}catch{$rejected=$true};if(-not $rejected){exit 4}};
 'R1_MAPPING_OK'`;
 const p=spawnSync('powershell.exe',['-NoProfile','-Command',script],{encoding:'utf8',windowsHide:true,timeout:10000});
 assert.equal(p.status,0,p.stderr);assert.match(p.stdout,/R1_MAPPING_OK/);
});
