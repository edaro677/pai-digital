param([switch]$Read,[switch]$Comprehensive)
# Read-only, bounded observer. Never prints SQL text from other sessions or identities.
$ErrorActionPreference='Stop'
if(-not $Read){[pscustomobject]@{status='NOT_EXECUTED';sqlConnections=0;writes=0}|ConvertTo-Json -Compress;return}
Import-Module (Join-Path $PSScriptRoot 'DocumentSqlTrial.psm1') -Force -DisableNameChecking
$c=$null;$stage='CONNECT';$watch=[Diagnostics.Stopwatch]::StartNew()
function Emit-Diagnostic($Name,$Value){[pscustomobject]@{probe='DOCUMENT_CONNECTIVITY';stage=$Name;observedUtc=[DateTime]::UtcNow.ToString('o');elapsedMs=[math]::Round($watch.Elapsed.TotalMilliseconds,2);result=$Value;writes=0}|ConvertTo-Json -Depth 6 -Compress}
try{
 $os=Get-CimInstance Win32_OperatingSystem
 Emit-Diagnostic 'WINDOWS' @{serviceRunning=((Get-Service 'MSSQL$PAIPOC').Status -eq 'Running');availablePhysicalKb=[long]$os.FreePhysicalMemory;totalPhysicalKb=[long]$os.TotalVisibleMemorySize}
 $c=Open-DocumentSql
 Emit-Diagnostic 'CONNECT_AND_TARGET' @{ok=$true;transport='Shared memory';connectTimeoutSeconds=5;queryTimeoutSeconds=10;pooling=$false}
 $queries=[ordered]@{
  MEMORY_SYSTEM='SELECT available_physical_memory_kb,total_physical_memory_kb,system_low_memory_signal_state,system_high_memory_signal_state FROM sys.dm_os_sys_memory;'
  MEMORY_PROCESS='SELECT physical_memory_in_use_kb,available_commit_limit_kb,process_physical_memory_low,process_virtual_memory_low FROM sys.dm_os_process_memory;'
  MEMORY_SEMAPHORES='SELECT pool_id,resource_semaphore_id,available_memory_kb,target_memory_kb,granted_memory_kb,grantee_count,waiter_count FROM sys.dm_exec_query_resource_semaphores;'
  REQUESTS='SELECT r.status,r.wait_type,r.last_wait_type,r.wait_time,r.blocking_session_id,r.cpu_time,r.total_elapsed_time,r.granted_query_memory FROM sys.dm_exec_requests r JOIN sys.dm_exec_sessions s ON s.session_id=r.session_id WHERE s.is_user_process=1 AND r.session_id<>@@SPID;'
  TRANSACTIONS='SELECT COUNT_BIG(*) AS otherUserTransactions FROM sys.dm_tran_session_transactions t JOIN sys.dm_exec_sessions s ON s.session_id=t.session_id WHERE s.is_user_process=1 AND t.session_id<>@@SPID AND t.is_user_transaction=1;'
 }
 if($Comprehensive){
  # Independent read operations. No query text or account from other sessions is returned.
  $queries=[ordered]@{
   VERSION="SELECT CONVERT(varchar(50),SERVERPROPERTY('ProductVersion')) version,CONVERT(varchar(80),SERVERPROPERTY('Edition')) edition,CONVERT(varchar(30),CONNECTIONPROPERTY('net_transport')) transport,SYSUTCDATETIME() utcTime,SYSDATETIMEOFFSET() serverTime;"
   CONFIGURATION="SELECT name,value_in_use FROM sys.configurations WHERE name IN('min server memory (MB)','max server memory (MB)','max worker threads');"
   MEMORY_SYSTEM=$queries.MEMORY_SYSTEM
   MEMORY_PROCESS=$queries.MEMORY_PROCESS
   MEMORY_SEMAPHORES=$queries.MEMORY_SEMAPHORES
   REQUESTS=$queries.REQUESTS
   TRANSACTIONS=$queries.TRANSACTIONS
   SESSIONS='SELECT status,COUNT_BIG(*) sessionCount,SUM(CASE WHEN open_transaction_count>0 THEN 1 ELSE 0 END) withOpenTransaction FROM sys.dm_exec_sessions WHERE is_user_process=1 AND session_id<>@@SPID GROUP BY status;'
   QUERY_GRANTS='SELECT requested_memory_kb,required_memory_kb,granted_memory_kb,used_memory_kb,wait_time_ms FROM sys.dm_exec_query_memory_grants;'
   POOL_LIMITS='SELECT pool_id,name,min_memory_percent,max_memory_percent FROM sys.resource_governor_resource_pools;'
  }
 }
 foreach($entry in $queries.GetEnumerator()){$stage=$entry.Key;$rows=Invoke-DocumentSql $c $entry.Value;Emit-Diagnostic $stage @($rows)}
 $stage='COMPLETE';Emit-Diagnostic $stage @{ok=$true;functionalDml=$false}
}catch{
 $e=$_.Exception;$sqlNumber=$null;$native=$null;$specific=$stage
 while($e){if($null -ne $e.Number){$sqlNumber=$e.Number};if($null -ne $e.NativeErrorCode){$native=$e.NativeErrorCode};if($e.Data['documentStage']){$specific=$e.Data['documentStage']};$e=$e.InnerException}
 Emit-Diagnostic 'STOPPED' @{failedStage=$specific;sqlNumber=$sqlNumber;nativeCode=$native;automaticRetry=$false}
 exit 1
}finally{if($c){$c.Dispose()}}
