param([switch]$Stages,[switch]$CheckOnly)
# B9: one read-only verifier execution, observed from a second native connection.
# No migration artifacts, settings, isolation or original query timeout are changed.
$ErrorActionPreference='Stop'
Import-Module (Join-Path $PSHOME 'Modules/Microsoft.PowerShell.Utility/Microsoft.PowerShell.Utility.psd1') -ErrorAction Stop
. (Join-Path $PSScriptRoot '../../b7-read-session.ps1') -Mode Check
$connection=$null;$observer=$null;$command=$null;$reader=$null;$task=$null;$stage='MANIFESTS'
$evidence=[ordered]@{status='FAILED';writes=0;originalArtifactUnchanged=$false;samples=@();closed=$false}
function Read-Diagnostic($c,[string]$text,[hashtable]$parameters=@{}){return Invoke-B7Sql $c $text $parameters}
try{
 $migrationRoot=Join-Path $api 'migrations';$root=Join-Path $migrationRoot 'verifiers/0001_initial/r1'
 $manifest=Get-Content (Join-Path $migrationRoot 'manifest.json') -Raw|ConvertFrom-Json
 $r1=Get-Content (Join-Path $root 'manifest.json') -Raw|ConvertFrom-Json
 foreach($file in $manifest.files.PSObject.Properties){if((Get-FileHash (Join-Path $migrationRoot $file.Value.path) -Algorithm SHA256).Hash.ToLowerInvariant() -cne $file.Value.sha256){throw 'MANIFEST_CHANGED'}}
 foreach($file in $r1.files.PSObject.Properties){if((Get-FileHash (Join-Path $root $file.Value.path) -Algorithm SHA256).Hash.ToLowerInvariant() -cne $file.Value.sha256){throw 'VERIFIER_CHANGED'}}
 $sql=Get-Content (Join-Path $root 'verify.sql') -Raw -Encoding UTF8
 $original=$sql
 if($original.Contains('@B9DiagnosticAt')){throw 'DIAGNOSTIC_VARIABLE_COLLISION'}
 if($Stages){
  $anchors=[ordered]@{
   GUARDS='DECLARE @ExpectedColumns TABLE';
   EXPECTED_COLUMNS="IF EXISTS (`n SELECT SchemaName,TableName,ColumnName,TypeName";
   COLUMNS_COMPARE="IF (SELECT COUNT(*) FROM sys.tables WHERE schema_id=SCHEMA_ID(N'pai'))";
   BASIC_CONSTRAINTS='DECLARE @ExpectedConstraints TABLE';
   EXPECTED_CONSTRAINTS='IF EXISTS (SELECT SchemaName,TableName,ConstraintName,Kind COLLATE';
   CONSTRAINTS_COMPARE='DECLARE @ExpectedIndexes TABLE';
   EXPECTED_INDEXES='IF EXISTS (SELECT TableName,IndexName FROM @ExpectedIndexes';
   INDEXES_COMPARE='-- Firma del catalogo real;';
   CATALOG_JSON='SET @CatalogHash=';
   CATALOG_HASH='IF (SELECT COUNT(*) FROM pai_meta.SchemaMigrations)';
   HISTORY_HASH_COMPARE=' COMMIT TRANSACTION;'
  }
  $markers=@();$prefix="DECLARE @B9DiagnosticAt datetime2(7)=SYSUTCDATETIME();`n"
  foreach($key in $anchors.Keys){
   $anchor=$anchors[$key];if(-not $sql.Contains($anchor)){$anchor=$anchor.Replace("`n","`r`n")}
   if(($sql.Split(@($anchor),[StringSplitOptions]::None)).Count -ne 2){throw 'DIAGNOSTIC_ANCHOR_CHANGED'}
   $marker="SELECT N'"+$key+"' AS B9DiagnosticStage,DATEDIFF_BIG(microsecond,@B9DiagnosticAt,SYSUTCDATETIME()) AS ServerMicroseconds; SET @B9DiagnosticAt=SYSUTCDATETIME();`n"
   $markers+=,$marker;$sql=$sql.Replace($anchor,$marker+$anchor)
  }
  $restored=$sql;foreach($marker in $markers){$restored=$restored.Replace($marker,'')}
  if($restored -cne $original){throw 'DIAGNOSTIC_NOT_EQUIVALENT'}
  $sql=$prefix+$sql;$evidence.originalStatementsPreserved=$true;$evidence.stageMeasurements=@()
 }
 $evidence.originalArtifactUnchanged=$true;$evidence.verifierSha256=$r1.files.'verify.sql'.sha256
 if($CheckOnly){$evidence.status='OK';$evidence.stage='LOCAL_CHECK';$evidence.instrumentationStages=if($Stages){$anchors.Count}else{0};return}
 $stage='CONNECT';$connection=Open-B7Sql;$observer=Open-B7Sql;Assert-B7Target $connection;Assert-B7Target $observer
 $evidence.sameApprovedNativeTransport=$true;$evidence.separateExistingAdministrator=$true
 $id=(Read-Diagnostic $connection 'SELECT @@SPID AS id;')[0].id
 $contexts=@{'pai.migration.database'='pai_poc_dev';'pai.migration.approval'='LOCAL_SYNTHETIC_ONLY';'pai.migration.upSha256'=$manifest.files.'up.sql'.sha256;'pai.migration.verifySha256'=$manifest.files.'verify.sql'.sha256;'pai.migration.downSha256'=$manifest.files.'down.development.sql'.sha256;'pai.verifier.revision'='r1';'pai.verifier.verifySha256'=$r1.files.'verify.sql'.sha256;'pai.verifier.downSha256'=$r1.files.'down.development.sql'.sha256}
 foreach($key in $contexts.Keys){[void](Read-Diagnostic $connection 'EXEC sys.sp_set_session_context @key=@k,@value=@v;' @{k=$key;v=$contexts[$key]})}
 $stage='ORIGINAL_VERIFIER';$command=$connection.CreateCommand();$command.CommandTimeout=10;$command.CommandText=$sql
 $clock=[Diagnostics.Stopwatch]::StartNew();$task=$command.ExecuteReaderAsync()
 while(-not $task.IsCompleted){
  $sample=(Read-Diagnostic $observer 'SELECT r.status,r.command,r.wait_type,r.last_wait_type,r.wait_time,r.blocking_session_id,r.cpu_time,r.total_elapsed_time,r.logical_reads,r.reads,r.writes,r.granted_query_memory,r.statement_start_offset,r.statement_end_offset,m.requested_memory_kb,m.required_memory_kb,m.granted_memory_kb,m.wait_time_ms AS grant_wait_ms FROM sys.dm_exec_requests r LEFT JOIN sys.dm_exec_query_memory_grants m ON m.session_id=r.session_id AND m.request_id=r.request_id WHERE r.session_id=CONVERT(int,@id);' @{id=$id})
  if($sample.Count -eq 1){
   $r=$sample[0];$offset=[Math]::Max(0,[int]$r.statement_start_offset/2);$end=if([int]$r.statement_end_offset -lt 0){$sql.Length}else{[Math]::Min($sql.Length,[int]$r.statement_end_offset/2)}
   $part=if($end -gt $offset){$sql.Substring($offset,$end-$offset)}else{''}
   $operation=if($offset -eq 0 -and $end -eq $sql.Length){'BATCH_NOT_LOCALIZED'}elseif($part -match 'SELECT @Catalog='){'CATALOG_JSON'}elseif($part -match 'SET @CatalogHash='){'CATALOG_HASH'}elseif($part -match '@ExpectedColumns' -and $part -match 'sys.columns'){'COLUMNS_COMPARE'}elseif($part -match 'THROW 51014'){'CONSTRAINTS_COMPARE'}elseif($part -match 'THROW 51015'){'INDEXES_COMPARE'}elseif($part -match 'THROW 51016'){'HISTORY_HASH_COMPARE'}else{'OTHER_VERIFIER_STATEMENT'}
   $safe=@{elapsedClientMs=[math]::Round($clock.Elapsed.TotalMilliseconds,2);operation=$operation;startLine=($sql.Substring(0,$offset).Split("`n").Length);endLine=($sql.Substring(0,$end).Split("`n").Length)}
   foreach($key in @('status','command','wait_type','last_wait_type','wait_time','blocking_session_id','cpu_time','total_elapsed_time','logical_reads','reads','writes','granted_query_memory','requested_memory_kb','required_memory_kb','granted_memory_kb','grant_wait_ms')){$safe[$key]=if($r[$key] -is [DBNull]){$null}else{$r[$key]}}
   $evidence.samples+=,$safe
  }
  if(-not $task.IsCompleted){Start-Sleep -Milliseconds 300}
 }
 $reader=$task.GetAwaiter().GetResult();$evidence.executeReaderMs=[math]::Round($clock.Elapsed.TotalMilliseconds,2)
 $results=@();do{while($reader.Read()){
  if($reader.FieldCount -ne 2){throw 'RESULT_NOT_CONFIRMED'}
  if($Stages -and $reader.GetName(0) -ceq 'B9DiagnosticStage'){$evidence.stageMeasurements+=,@{stage=$reader.GetValue(0);serverMicroseconds=$reader.GetValue(1)}}else{$results+=,@{MigrationId=$reader.GetValue(0);Status=$reader.GetValue(1)}}
 }}while($reader.NextResult())
 $clock.Stop();$evidence.totalClientMs=[math]::Round($clock.Elapsed.TotalMilliseconds,2)
 if($results.Count -ne 1 -or $results[0].MigrationId -cne '0001_initial' -or $results[0].Status -cne 'verified'){throw 'RESULT_NOT_CONFIRMED'}
 $evidence.status='OK';$evidence.catalogVerified=$true
}catch{
 $failure=$_.Exception;$number=$null;while($failure){if($failure -is [Data.SqlClient.SqlException]){$number=$failure.Number;break};if(-not $failure.InnerException){break};$failure=$failure.InnerException}
 $evidence.stage=$stage;$evidence.sqlNumber=$number;$evidence.errorClass=$failure.GetType().Name
 if($clock){$evidence.totalClientMs=[math]::Round($clock.Elapsed.TotalMilliseconds,2)}
}finally{
 if($reader){$reader.Dispose()};if($command){$command.Dispose()};if($connection){$connection.Dispose()};if($observer){$observer.Dispose()};$evidence.closed=$true
 $evidence|ConvertTo-Json -Depth 6 -Compress
}
