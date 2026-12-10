param([int]$SessionId,[string]$ReadyFile,[string]$StopFile,[string]$SourceFile)
# Own-session technical DMV sampling. No SQL text, identity, parameter or data logging.
$ErrorActionPreference='Stop'
Import-Module (Join-Path $PSHOME 'Modules/Microsoft.PowerShell.Utility/Microsoft.PowerShell.Utility.psd1') -ErrorAction Stop
$c=$null;$samples=@();$stage='CONNECT';$status='OK'
try{
 if($SessionId -le 0){throw 'INVALID_SESSION'}
 $trialRoot=[IO.Path]::GetFullPath((Join-Path $PSScriptRoot '../../.test-tmp/block9'))+[IO.Path]::DirectorySeparatorChar
 foreach($file in @($ReadyFile,$StopFile)){if(-not [IO.Path]::GetFullPath($file).StartsWith($trialRoot,[StringComparison]::OrdinalIgnoreCase)){throw 'INVALID_CONTROL_PATH'}}
 if($SourceFile){
  if(-not [IO.Path]::GetFullPath($SourceFile).StartsWith($trialRoot,[StringComparison]::OrdinalIgnoreCase)){throw 'INVALID_SOURCE_PATH'}
  $source=Get-Content -LiteralPath $SourceFile -Raw -Encoding UTF8
 }else{$source=Get-Content (Join-Path $PSScriptRoot '../../migrations/verifiers/0001_initial/r1/verify.sql') -Raw -Encoding UTF8}
 $c=[Data.SqlClient.SqlConnection]::new('Data Source=lpc:.\PAIPOC;Initial Catalog=pai_poc_dev;Integrated Security=True;Encrypt=True;TrustServerCertificate=True;Connect Timeout=5;Application Name=PAI-B9-Catalog-Watch;Pooling=False');$c.Open()
 $check=$c.CreateCommand();$check.CommandTimeout=2;$check.CommandText="SELECT CASE WHEN DB_NAME()='pai_poc_dev' AND CONVERT(nvarchar(128),SERVERPROPERTY('InstanceName'))='PAIPOC' AND CONVERT(varchar(30),CONNECTIONPROPERTY('net_transport'))='Shared memory' AND IS_SRVROLEMEMBER('sysadmin')=1 THEN 1 ELSE 0 END;"
 try{if($check.ExecuteScalar() -ne 1){throw 'TARGET_REQUIRED'}}finally{$check.Dispose()}
 [IO.File]::WriteAllText($ReadyFile,'READY',[Text.UTF8Encoding]::new($false))
 $stage='REQUEST_SAMPLE';$clock=[Diagnostics.Stopwatch]::StartNew()
 while(-not [IO.File]::Exists($StopFile) -and $clock.Elapsed.TotalSeconds -lt 15){
  $q=$c.CreateCommand();$q.CommandTimeout=2;$q.CommandText='SELECT r.status,r.command,r.wait_type,r.last_wait_type,r.wait_time,r.blocking_session_id,r.cpu_time,r.total_elapsed_time,r.logical_reads,r.statement_start_offset,r.statement_end_offset,r.granted_query_memory FROM sys.dm_exec_requests r WHERE r.session_id=@id;'
  [void]$q.Parameters.Add('@id',[Data.SqlDbType]::Int);$q.Parameters['@id'].Value=$SessionId;$reader=$null
  try{$reader=$q.ExecuteReader();if($reader.Read()){
   $s=@{};for($i=0;$i -lt $reader.FieldCount;$i++){$s[$reader.GetName($i)]=if($reader.IsDBNull($i)){$null}else{$reader.GetValue($i)}}
   $offset=[Math]::Max(0,[int]$s.statement_start_offset/2);$end=if([int]$s.statement_end_offset -lt 0){$source.Length}else{[Math]::Min($source.Length,[int]$s.statement_end_offset/2)}
   if($offset -gt $source.Length){$offset=$source.Length}
   $part=if($end -gt $offset){$source.Substring($offset,$end-$offset)}else{''}
   $component=[regex]::Match($part,'SELECT @R1Part_(columns|checks|indexes|foreignKeys|permissions|role|owners|triggers)=')
   $s.operation=if($offset -eq 0 -and $end -eq $source.Length){'BATCH_NOT_LOCALIZED'}elseif($component.Success){'CATALOG_PART_'+$component.Groups[1].Value}elseif($part -match 'SELECT @Catalog='){'CATALOG_JSON'}elseif($part -match 'SET @CatalogHash='){'CATALOG_HASH'}elseif($part -match '@ExpectedColumns' -and $part -match 'sys.columns'){'COLUMNS_COMPARE'}elseif($part -match '@ExpectedConstraints'){'CONSTRAINTS_COMPARE'}elseif($part -match '@ExpectedIndexes'){'INDEXES_COMPARE'}elseif($part -match '51016'){'HISTORY_HASH_COMPARE'}else{'OTHER_VERIFIER_STATEMENT'}
   $s.startLine=$source.Substring(0,$offset).Split("`n").Length;$s.endLine=$source.Substring(0,$end).Split("`n").Length;$samples+=,$s
  }}finally{if($reader){$reader.Dispose()};$q.Dispose()}
  if(-not [IO.File]::Exists($StopFile)){Start-Sleep -Milliseconds 200}
 }
}catch{$status='FAILED';$failure=$_.Exception;while($failure.InnerException){$failure=$failure.InnerException};$errorType=$failure.GetType().Name;$number=if($failure -is [Data.SqlClient.SqlException]){$failure.Number}else{$null}}
finally{if($c){$c.Dispose()};[pscustomobject]@{probe='B9_CATALOG_WATCH';status=$status;stage=$stage;samples=$samples;errorType=$errorType;sqlNumber=$number;closed=$true}|ConvertTo-Json -Depth 5 -Compress}
