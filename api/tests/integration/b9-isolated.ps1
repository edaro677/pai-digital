param([switch]$Run)
$ErrorActionPreference='Stop'
if(-not $Run){throw 'Explicit -Run required'}
. (Join-Path $PSScriptRoot '../helpers/migration-sqlclient.ps1')
$database='pai_poc_b9_draft_test';$root=[IO.Path]::GetFullPath((Join-Path $PSScriptRoot '../..'))
$stage='PREFLIGHT';$created=$false;$master=$null;$connection=$null;$identity=$null;$owner=[Guid]::NewGuid().ToString('N')
$evidence=[ordered]@{status='FAILED';isolatedOnly=$true;devDatabaseAccessed=$false;stages=@();databaseRemoved=$false}
function Check($condition){if(-not $condition){throw 'B9_ISOLATED_ASSERTION'}}
function Sql($c,[string]$text,[hashtable]$parameters=@{}){
 $cmd=$c.CreateCommand();$cmd.CommandTimeout=10;$cmd.CommandText=$text;$reader=$null;$rows=[Collections.Generic.List[object]]::new()
 try{foreach($key in $parameters.Keys){[void]$cmd.Parameters.Add((New-TrialSqlParameter $key $parameters[$key]))}
  $reader=$cmd.ExecuteReader();do{while($reader.Read()){$row=@{};for($i=0;$i -lt $reader.FieldCount;$i++){$row[$reader.GetName($i)]=if($reader.IsDBNull($i)){$null}else{$reader.GetValue($i)}};$rows.Add([pscustomobject]$row)}}while($reader.NextResult());return ,$rows.ToArray()
 }finally{if($reader){$reader.Dispose()};$cmd.Dispose()}
}
function Open([string]$db){Check ($db -ceq 'master' -or $db -ceq $database);$c=[Data.SqlClient.SqlConnection]::new('Data Source=lpc:.\PAIPOC;Initial Catalog='+$db+';Integrated Security=True;Encrypt=True;TrustServerCertificate=True;Connect Timeout=5;Application Name=PAI-B9-Isolated-Admin;Pooling=False');$c.Open();return $c}
function Context($c,[string]$key,[string]$value){[void](Sql $c 'EXEC sys.sp_set_session_context @key=@k,@value=@v;' @{k=$key;v=$value})}
function Pass([string]$name){$evidence.stages+=@{stage=$name;status='OK'}}
function Action([string]$action,[string]$state,[string]$digest=''){
 $target=if($action -ceq 'CLEANUP'){Open $database}else{$connection}
 try{
  foreach($key in $ctx.Keys){Context $target $key $ctx[$key]}
  Context $target 'pai.b8.action' $action;Context $target 'pai.b8.stage' $state
  Context $target 'pai.b8.approval' (@{PREPARE='PREPARE_B8_SYNTHETIC_ONLY';INSPECT='INSPECT_B8_ONLY';CLEANUP='CLEAN_B8_SYNTHETIC_AUDIT_ONLY'}[$action])
  if($digest){Context $target 'pai.b8.independent_sql_digest' $digest}
  return Sql $target (Get-Content (Join-Path $root 'scripts/sql/bloque8/draft-trial.sql') -Raw -Encoding UTF8)
 }finally{if($target -ne $connection){$target.Dispose()}}
}
function Worker([string]$phase,[hashtable]$extra=@{}){
 $start=[Diagnostics.ProcessStartInfo]::new();$start.FileName='D:/PAI/tools/pai-local-24.22.0-4.16.0/node.exe';$start.Arguments='"'+(Join-Path $PSScriptRoot 'b9-isolated-worker.mjs')+'" --run';$start.UseShellExecute=$false;$start.CreateNoWindow=$true;$start.WindowStyle=[Diagnostics.ProcessWindowStyle]::Hidden
 $start.RedirectStandardInput=$true;$start.RedirectStandardOutput=$true;$start.RedirectStandardError=$true
 $p=[Diagnostics.Process]::Start($start)
 try{$inputData=@{database=$database;owner=$owner;phase=$phase};foreach($key in $extra.Keys){$inputData[$key]=$extra[$key]};$p.StandardInput.WriteLine(($inputData|ConvertTo-Json -Compress));$p.StandardInput.Close();$out=$p.StandardOutput.ReadToEndAsync();$err=$p.StandardError.ReadToEndAsync();if(-not $p.WaitForExit(60000)){$p.Kill();throw 'WORKER_TIMEOUT'};$r=($out.GetAwaiter().GetResult())|ConvertFrom-Json
  if($p.ExitCode -ne 0 -or $r.status -cne 'OK'){$evidence.workerFailure=@{stage=$r.stage;category=$r.category;technical=$r.technical};throw 'WORKER_FAILED'};return $r.receipt
 }finally{$p.Dispose();$inputData=$null}
}
try{
 $manifest=Get-Content (Join-Path $root 'migrations/manifest.json') -Raw|ConvertFrom-Json
 foreach($file in $manifest.files.PSObject.Properties){Check ((Get-TrialSha256 (Join-Path $root ('migrations/'+$file.Value.path))) -ceq $file.Value.sha256)}
 $plan=Get-Content (Join-Path $root 'scripts/sql/bloque8/sha256.json') -Raw|ConvertFrom-Json
 foreach($file in $plan.PSObject.Properties){Check ((Get-TrialSha256 (Join-Path $root ('scripts/sql/bloque8/'+$file.Name))) -ceq $file.Value)}
 $master=Open 'master';$check=(Sql $master "SELECT DB_ID(N'pai_poc_b9_draft_test') AS existing,IS_SRVROLEMEMBER('sysadmin') AS administrator,CASE WHEN CONVERT(nvarchar(128),SERVERPROPERTY('InstanceName'))='PAIPOC' AND CONVERT(varchar(30),CONNECTIONPROPERTY('net_transport'))='Shared memory' AND CONVERT(int,SERVERPROPERTY('ProductMajorVersion'))=16 AND CONVERT(nvarchar(128),SERVERPROPERTY('Edition')) LIKE '%Developer%' THEN 1 ELSE 0 END AS target;")[0]
 Check ($null -eq $check.existing -and $check.administrator -eq 1 -and $check.target -eq 1)
 $memory=(Sql $master 'SELECT process_physical_memory_low AS physicalLow,process_virtual_memory_low AS virtualLow FROM sys.dm_os_process_memory;')[0]
 Check ($memory.virtualLow -eq $false);$evidence.memoryPhysicalWarning=($memory.physicalLow -eq $true);Pass 'PREFLIGHT'
 $stage='CREATE_OWNED_DATABASE';[void](Sql $master 'CREATE DATABASE [pai_poc_b9_draft_test];');$created=$true
 $identity=(Sql $master "SELECT database_id,create_date FROM sys.databases WHERE name='pai_poc_b9_draft_test';")[0]
 $connection=Open $database;[void](Sql $connection "EXEC sys.sp_addextendedproperty @name=N'pai.b9.owner',@value=@owner;" @{owner=$owner})
 $ctx=@{'pai.migration.database'=$database;'pai.migration.approval'='LOCAL_SYNTHETIC_ONLY';'pai.migration.upSha256'=$manifest.files.'up.sql'.sha256;'pai.migration.verifySha256'=$manifest.files.'verify.sql'.sha256;'pai.migration.downSha256'=$manifest.files.'down.development.sql'.sha256}
 foreach($key in $ctx.Keys){Context $connection $key $ctx[$key]}
 $stage='APPLY_0001';[void](Sql $connection (Get-Content (Join-Path $root 'migrations/0001_initial/up.sql') -Raw -Encoding UTF8));Pass 'APPLY_0001'
 $r1=Get-Content (Join-Path $root 'migrations/verifiers/0001_initial/r1/manifest.json') -Raw|ConvertFrom-Json
 Context $connection 'pai.verifier.revision' 'r1';Context $connection 'pai.verifier.verifySha256' $r1.files.'verify.sql'.sha256;Context $connection 'pai.verifier.downSha256' $r1.files.'down.development.sql'.sha256
 $stage='VERIFY_0001';$verified=Sql $connection (Get-Content (Join-Path $root 'migrations/verifiers/0001_initial/r1/verify.sql') -Raw -Encoding UTF8);Check ($verified[0].Status -ceq 'verified');Pass 'VERIFY_0001'
 $from=[DateTime]::UtcNow.AddMinutes(-1).ToString("yyyy-MM-ddTHH:mm:ss.fff'Z'");$until=[DateTime]::UtcNow.AddMinutes(29).ToString("yyyy-MM-ddTHH:mm:ss.fff'Z'")
 $ctx=@{'pai.b9.isolated_approval'='B9_DISPOSABLE_ONLY';'pai.b9.owner'=$owner;'pai.b8.validated_object_id'='33333333-3333-4333-8333-333333333333';'pai.b8.valid_from'=$from;'pai.b8.valid_until'=$until;'pai.b8.host_stopped'='1'}
 foreach($key in $ctx.Keys){Context $connection $key $ctx[$key]}
 $stage='PREPARE_7';$r=Action 'PREPARE' 'PARENTS';Check ($r[0].VerifiedRows -eq 7);[void](Action 'PREPARE' 'PARENTS');Pass 'PREPARE_7_IDEMPOTENT'
 $stage='COLLISION';[void](Sql $connection "UPDATE pai.Dependencies SET Label=N'B9_COLLISION' WHERE Id='b8-20261028-r01-dep';")
 try{[void](Action 'PREPARE' 'PARENTS');throw 'COLLISION_ACCEPTED'}catch{$e=$_.Exception;while($e -and $e -isnot [Data.SqlClient.SqlException]){$e=$e.InnerException};Check ($null -ne $e -and $e.Number -eq 52811)}
 $kept=(Sql $connection "SELECT COUNT(*) AS kept FROM pai.Dependencies WHERE Id='b8-20261028-r01-dep' AND Label=N'B9_COLLISION';")[0];Check ($kept.kept -eq 1)
 [void](Sql $connection "UPDATE pai.Dependencies SET Label=N'Dependencia sintetica B8' WHERE Id='b8-20261028-r01-dep';");Pass 'COLLISION_REJECTED_NOT_OVERWRITTEN'
 $stage='CREATE_REAL_REPOSITORIES';$first=Worker 'create';$ctx['pai.b8.report_id']=$first.id;$ctx['pai.b8.created_version']=$first.version
 $r=Action 'INSPECT' 'CREATED';Check ($r[0].VerifiedRows -eq 10);Pass 'CREATE_10_AND_REPLAY'
 $stage='UPDATE_REAL_REPOSITORIES';$second=Worker 'update' @{reportId=$first.id;v1=$first.version};$ctx['pai.b8.updated_version']=$second.version
 $r=Action 'INSPECT' 'UPDATED';Check ($r[0].VerifiedRows -eq 12);Pass 'UPDATE_12_REPLAY_STALE'
 $stage='INDEPENDENT_RECOVERY';[void](Worker 'replay' @{reportId=$first.id;v1=$first.version;v2=$second.version});Pass 'NEW_PROCESS_RECOVERY_HISTORY'
 $stage='ROLLBACK';[void](Worker 'rollback' @{reportId=$first.id;v2=$second.version});Pass 'REAL_ROLLBACK'
 $stage='NEGATIVE_EXTRA_ROW';[void](Sql $connection "INSERT pai.Dependencies(Id,Label) VALUES('b9-foreign-negative',N'Sintetico ajeno al inventario B8');")
 try{[void](Action 'CLEANUP' 'UPDATED' $r[0].SqlInventorySha256);throw 'UNSAFE_CLEANUP_ACCEPTED'}catch{$e=$_.Exception;while($e -and $e -isnot [Data.SqlClient.SqlException]){$e=$e.InnerException};Check ($null -ne $e -and $e.Number -eq 52811)}
 $c=(Sql $connection "SELECT COUNT(*) AS present FROM pai.Dependencies WHERE Id='b9-foreign-negative';")[0];Check ($c.present -eq 1)
 [void](Sql $connection "DELETE FROM pai.Dependencies WHERE Id='b9-foreign-negative' AND Label=N'Sintetico ajeno al inventario B8';");Pass 'FOREIGN_ROW_PRESERVED'
 $stage='WRONG_DIGEST';try{[void](Action 'CLEANUP' 'UPDATED' ('0'*64));throw 'BAD_DIGEST_ACCEPTED'}catch{$e=$_.Exception;while($e -and $e -isnot [Data.SqlClient.SqlException]){$e=$e.InnerException};Check ($null -ne $e -and $e.Number -eq 52819)};Pass 'WRONG_DIGEST_REJECTED'
 $stage='CLEANUP';$r=Action 'INSPECT' 'UPDATED';[void](Action 'CLEANUP' 'UPDATED' $r[0].SqlInventorySha256)
 $total=0;foreach($t in $manifest.functionalTables){$c=(Sql $connection ('SELECT COUNT_BIG(*) AS total FROM pai.['+$t+'];'))[0];$total+=$c.total};Check ($total -eq 0);Pass 'CLEANUP_EMPTY'
 $evidence.status='OK'
}catch{
 $e=$_.Exception;$sqlFailure=$null;while($e){if($e -is [Data.SqlClient.SqlException]){$sqlFailure=$e};$last=$e;$e=$e.InnerException}
 $evidence.failure=@{stage=$stage;errorClass=$last.GetType().Name;sqlNumber=if($sqlFailure){$sqlFailure.Number}else{$null};sqlLine=if($sqlFailure){$sqlFailure.LineNumber}else{$null}}
}finally{
 if($connection){$connection.Dispose()}
 if($created -and $identity -and $master){try{
  $current=(Sql $master "SELECT database_id,create_date FROM sys.databases WHERE name='pai_poc_b9_draft_test';")[0];Check ($current.database_id -eq $identity.database_id -and $current.create_date -eq $identity.create_date)
  $owned=Open $database;try{$mark=(Sql $owned "SELECT CONVERT(nvarchar(128),value) AS tag FROM sys.extended_properties WHERE class=0 AND name='pai.b9.owner';")[0];Check ($mark.tag -ceq $owner)}finally{$owned.Dispose()}
  [void](Sql $master 'DROP DATABASE [pai_poc_b9_draft_test];');Check ($null -eq (Sql $master "SELECT DB_ID(N'pai_poc_b9_draft_test') AS remaining;")[0].remaining);$evidence.databaseRemoved=$true
 }catch{$evidence.cleanupFailed=$true}}
 if($master){$master.Dispose()};$evidence|ConvertTo-Json -Depth 6 -Compress
}
if($evidence.status -ne 'OK' -or -not $evidence.databaseRemoved){exit 1}
