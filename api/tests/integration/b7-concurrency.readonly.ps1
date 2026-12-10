param([switch]$Run)
$ErrorActionPreference='Stop'
if(-not $Run){throw 'Explicit read-only execution required'}
. (Join-Path $PSScriptRoot '../../scripts/b7-read-session.ps1') -Mode Check
$observer=$null;$other=$null;$transaction=$null;$command=$null;$reader=$null
try{
 $observer=Open-B7Sql;$other=Open-B7Sql
 Assert-B7Target $observer;Assert-B7Target $other
 Assert-B7NoInterference $observer
 $idleAllowed=$true
 $command=$other.CreateCommand();$command.CommandTimeout=10
 $command.CommandText="WAITFOR DELAY '00:00:04'; SELECT 1 AS completed;"
 $task=$command.ExecuteReaderAsync()
 $blocked=$false
 # Coordination only: no retry of PREPARE, DML or a failed functional operation.
 for($i=0;$i -lt 10;$i++){
  try{Assert-B7NoInterference $observer}catch{
   if($_.FullyQualifiedErrorId -cne 'CONCURRENT_REQUEST'){throw}
   $blocked=$true;break
  }
  Start-Sleep -Milliseconds 50
 }
 if(-not $blocked){throw 'ACTIVE_REQUEST_NOT_BLOCKED'}
 $reader=$task.GetAwaiter().GetResult();$reader.Dispose();$reader=$null;$command.Dispose();$command=$null
 Assert-B7NoInterference $observer
 $transaction=$other.BeginTransaction()
 $command=$other.CreateCommand();$command.Transaction=$transaction;$command.CommandTimeout=10
 $command.CommandText='SELECT COUNT_BIG(*) FROM pai.InstitutionalUsers;'
 [void]$command.ExecuteScalar();$command.Dispose();$command=$null
 $transactionBlocked=$false
 try{Assert-B7NoInterference $observer}catch{
  if($_.FullyQualifiedErrorId -cne 'CONCURRENT_TRANSACTION'){throw}
  $transactionBlocked=$true
 }
 if(-not $transactionBlocked){throw 'OPEN_TRANSACTION_NOT_BLOCKED'}
 $transaction.Rollback();$transaction.Dispose();$transaction=$null
 Assert-B7NoInterference $observer
 [pscustomobject]@{status='OK';idleSessionAllowed=$idleAllowed;activeRequestBlocked=$blocked;openReadTransactionBlocked=$transactionBlocked;finalInterferenceAbsent=$true;writes=0}|ConvertTo-Json -Compress
}finally{
 if($reader){$reader.Dispose()};if($command){$command.Dispose()}
 if($transaction){$transaction.Rollback();$transaction.Dispose()}
 if($other){$other.Dispose()};if($observer){$observer.Dispose()}
}
