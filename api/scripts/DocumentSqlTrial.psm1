# Administrative preparation/observation/reversal ONLY. Functional writes run as PAIPOC_Test.
$ErrorActionPreference='Stop'
$script:Api=Split-Path $PSScriptRoot -Parent
$script:Tables=[ordered]@{InstitutionalUsers='Id';Dependencies='Id';Fichas='Id';AccessAssignments='Id';Activities='Id';Reports='Id';AuditEvents='Id';IdempotencyRecords='Id';ActivityGoals='ActivityId,GoalId';ReportEvidence='Id';ReportSubmissions='ReportId';EvidenceVerifications='ReportId,EvidenceId';PlanningCatalogs='FichaId,PlanYear';PlanningReviews='ReportId';PlanningCommands='ScopeSha256';PlanningPortfolios='PlanYear';PlanningReportDetails='ReportId'}
function Invoke-DocumentSql($Connection,[string]$Sql,[hashtable]$Parameters=@{},$Transaction=$null){
 $cmd=$Connection.CreateCommand();$cmd.CommandText=$Sql;$cmd.CommandTimeout=10;if($Transaction){$cmd.Transaction=$Transaction};$reader=$null
 try{foreach($key in $Parameters.Keys){$p=$cmd.Parameters.Add('@'+$key,[Data.SqlDbType]::NVarChar,4000);$p.Value=[string]$Parameters[$key]};$reader=$cmd.ExecuteReader();$rows=@();do{while($reader.Read()){$r=@{};for($i=0;$i -lt $reader.FieldCount;$i++){$r[$reader.GetName($i)]=$reader.GetValue($i)};$rows+=,$r}}while($reader.NextResult());return ,$rows}catch{if($script:DocumentSqlReadStage){$_.Exception.Data['documentStage']=$script:DocumentSqlReadStage};throw}finally{if($reader){$reader.Dispose()};$cmd.Dispose()}
}
function Open-DocumentSql {
 $c=[Data.SqlClient.SqlConnection]::new('Data Source=lpc:.\PAIPOC;Initial Catalog=pai_poc_dev;Integrated Security=True;Encrypt=True;TrustServerCertificate=True;Connect Timeout=5;Application Name=PAI-Document-Trial-Observer;Pooling=False')
 $step='SQL_CONNECT';try{$c.Open();$step='SQL_TARGET';$row=(Invoke-DocumentSql $c "SELECT CASE WHEN SERVERPROPERTY('InstanceName')='PAIPOC' AND DB_NAME()='pai_poc_dev' AND DATABASEPROPERTYEX(DB_NAME(),'Status')='ONLINE' AND CONNECTIONPROPERTY('net_transport')='Shared memory' AND IS_SRVROLEMEMBER('sysadmin')=1 AND ORIGINAL_LOGIN() NOT LIKE N'%\PAIPOC[_]Test' AND @@TRANCOUNT=0 THEN 1 ELSE 0 END ok;")[0];if($row.ok -ne 1){throw 'DOCUMENT_SQL_TARGET_REJECTED'};return $c}catch{$_.Exception.Data['documentStage']=$step;$c.Dispose();throw}
}
function Get-DocumentInventory($Connection,$Transaction=$null){
 $items=[ordered]@{};$lines=@();$tableDigests=[ordered]@{}
 foreach($table in $script:Tables.Keys){$script:DocumentSqlReadStage='INVENTORY_'+$table;$sql='SELECT COUNT_BIG(*) n,CONVERT(varchar(64),HASHBYTES(''SHA2_256'',(SELECT * FROM pai.['+$table+'] ORDER BY '+$script:Tables[$table]+' FOR JSON PATH,INCLUDE_NULL_VALUES)),2) h FROM pai.['+$table+'] WITH(HOLDLOCK);';$r=(Invoke-DocumentSql $Connection $sql @{} $Transaction)[0];$items[$table]=[long]$r.n;$tableDigests[$table]=[string]$r.h;$lines+=($table+':'+$r.n+':'+$r.h)}
 $script:DocumentSqlReadStage=$null
 $hash=[Security.Cryptography.SHA256]::Create();try{$digest=[BitConverter]::ToString($hash.ComputeHash([Text.Encoding]::UTF8.GetBytes(($lines -join "`n")))).Replace('-','').ToLowerInvariant()}finally{$hash.Dispose()}
 return @{counts=$items;digest=$digest;tableDigests=$tableDigests;total=[long](($items.Values|Measure-Object -Sum).Sum)}
}
function Assert-DocumentSchema($Connection){
 $script:DocumentSqlReadStage='CATALOG_MANIFEST'
 $root=Join-Path $script:Api 'migrations/0003_planning_review';$manifest=Get-Content (Join-Path $root 'sha256.json') -Raw -Encoding UTF8|ConvertFrom-Json
 foreach($entry in $manifest.PSObject.Properties){if((Get-FileHash (Join-Path $root $entry.Name) -Algorithm SHA256).Hash.ToLowerInvariant() -cne $entry.Value){throw 'DOCUMENT_MIGRATION_MANIFEST_CHANGED'}}
 $script:DocumentSqlReadStage='SQL_MEMORY_STATE'
 $memory=(Invoke-DocumentSql $Connection 'SELECT process_physical_memory_low p,process_virtual_memory_low v FROM sys.dm_os_process_memory;')[0];if($memory.p -or $memory.v){throw 'DOCUMENT_SQL_MEMORY_PRESSURE'}
 . (Join-Path $PSScriptRoot 'sql/r1-catalog-execution.ps1')
 $script:DocumentSqlReadStage='SQL_QUERY_BUDGET'
 $budget=Read-R1QueryMemoryBudget {param($name,$sql) Invoke-DocumentSql $Connection $sql};if(-not(Test-R1QueryMemoryBudget $budget)){throw 'DOCUMENT_QUERY_MEMORY_NOT_READY'}
 $script:DocumentSqlReadStage='SQL_CONCURRENCY'
 $activity=(Invoke-DocumentSql $Connection (Get-Content (Join-Path $PSScriptRoot 'sql/bloque6/concurrency.sql') -Raw -Encoding UTF8))[0];if($activity.otherRequests -ne 0 -or $activity.otherUserTransactions -ne 0){throw 'DOCUMENT_SQL_INTERFERENCE'}
 $script:DocumentSqlReadStage='CATALOG_SESSION_CONTEXT'
 foreach($pair in @(@('pai.migration.database','pai_poc_dev'),@('pai.migration.approval','LOCAL_PLANNING_0003'),@('pai.migration.upSha256',$manifest.'up.sql'),@('pai.migration.verifySha256',$manifest.'verify.sql'),@('pai.migration.downSha256',$manifest.'down.sql'))){Invoke-DocumentSql $Connection 'EXEC sys.sp_set_session_context @key=@k,@value=@v;' @{k=$pair[0];v=$pair[1]}|Out-Null}
 $script:DocumentSqlReadStage='CATALOG_0003'
 $verified=Invoke-DocumentSql $Connection (Get-Content (Join-Path $root 'verify.sql') -Raw -Encoding UTF8)
 if($verified.Count -ne 1 -or $verified[0].CatalogSha256 -cne '0db783484cf9126114ffe8a2198bd92d9a78d1bace3607591dbc1dbc24eb3816'){throw 'DOCUMENT_CATALOG_MISMATCH'}
 $script:DocumentSqlReadStage=$null
}
function Assert-DocumentOwnership($Connection,$Inventory,[hashtable]$Private,$Transaction=$null){
 if($Inventory.total -notin @(7,10,14)){throw 'DOCUMENT_UNEXPECTED_INVENTORY'}
 $expected=@{InstitutionalUsers=1;Dependencies=1;Fichas=1;Activities=1;AccessAssignments=2;ActivityGoals=1;Reports=0;AuditEvents=0;IdempotencyRecords=0;ReportEvidence=0;PlanningCommands=0}
 if($Inventory.total -ge 10){$expected.Reports=1;$expected.AuditEvents=1;$expected.IdempotencyRecords=1}
 if($Inventory.total -eq 14){$expected.ReportEvidence=1;$expected.PlanningCommands=1;$expected.AuditEvents=2;$expected.IdempotencyRecords=2}
 foreach($table in $script:Tables.Keys){$n=if($expected.ContainsKey($table)){$expected[$table]}else{0};if($Inventory.counts[$table] -ne $n){throw 'DOCUMENT_UNEXPECTED_TABLE_COUNTS'}}
 if($Private.reference -cnotmatch '^trial:[a-f0-9-]{36}$' -or $Private.itemId -cnotmatch '^[A-Za-z0-9!.,_-]{1,256}$' -or $Private.versionId -cnotmatch '^[A-Za-z0-9!.,_-]{1,256}$'){throw 'DOCUMENT_DESCRIPTOR_REQUIRED'}
 $parameters=@{oid=$Private.objectId;tenant=$Private.tenantId;from=$Private.validFrom;until=$Private.validUntil;reference=$Private.reference;itemId=$Private.itemId;versionId=$Private.versionId}
 $parameters.editFrom=if($Private.ContainsKey('editValidFrom')){$Private.editValidFrom}else{$Private.validFrom}
 $parameters.editUntil=if($Private.ContainsKey('editValidUntil')){$Private.editValidUntil}else{$Private.validUntil}
 $where=@{
 InstitutionalUsers="Id='synthetic-document-trial-actor' AND TenantId=CONVERT(uniqueidentifier,@tenant) AND DirectoryObjectId=CONVERT(uniqueidentifier,@oid) AND Alias=N'Synthetic document trial' AND Enabled=1"
 Dependencies="Id='synthetic-document-trial-dependency' AND Label=N'Synthetic document trial'"
 Fichas="Id='synthetic-document-trial-ficha' AND DependencyId='synthetic-document-trial-dependency' AND CycleLabel=N'Synthetic document trial'"
 Activities="Id='synthetic-document-trial-activity' AND FichaId='synthetic-document-trial-ficha' AND Description=N'Synthetic document trial'"
 AccessAssignments="Id IN('synthetic-document-trial-read','synthetic-document-trial-edit') AND UserId='synthetic-document-trial-actor' AND FichaId='synthetic-document-trial-ficha' AND Enabled=1 AND ((Id='synthetic-document-trial-read' AND Capability='poc:read' AND ValidFrom=CONVERT(datetime2(3),@from,127) AND ValidUntil=CONVERT(datetime2(3),@until,127)) OR (Id='synthetic-document-trial-edit' AND Capability='poc:edit-report' AND ValidFrom=CONVERT(datetime2(3),@editFrom,127) AND ValidUntil=CONVERT(datetime2(3),@editUntil,127)))"
 ActivityGoals="ActivityId='synthetic-document-trial-activity' AND GoalId='synthetic-document-trial-goal'"
 Reports="Id='synthetic-document-trial-report' AND ActivityId='synthetic-document-trial-activity' AND CreatedBy='synthetic-document-trial-actor' AND UpdatedBy=CreatedBy AND PeriodKey=N'2027-Q1' AND State='poc-draft' AND QuantityText IS NULL AND Narrative=N'Synthetic document trial'"
 AuditEvents="Id IN('synthetic-document-trial-audit-1','synthetic-document-trial-audit-2') AND ActorId='synthetic-document-trial-actor' AND JSON_VALUE(AfterJson,'$.id')='synthetic-document-trial-report' AND Action IN('poc:report-created','poc:evidence-declared')"
 IdempotencyRecords="Id IN('synthetic-document-trial-op-1','synthetic-document-trial-op-2') AND ActorId='synthetic-document-trial-actor' AND OutcomeReportId='synthetic-document-trial-report' AND State='poc:completed' AND ((Operation='poc:create-report' AND IdempotencyKey='document-trial:create') OR (Operation='poc:associate-evidence' AND IdempotencyKey='document-trial:associate'))"
 ReportEvidence="Id='synthetic-document-trial-evidence' AND ReportId='synthetic-document-trial-report' AND ActivityId='synthetic-document-trial-activity' AND TargetKind='activity' AND GoalId IS NULL AND StorageReference=@reference AND DeclaredBy='synthetic-document-trial-actor' AND SizeBytes=83 AND MediaType='text/plain'"
 PlanningCommands="JSON_VALUE(ResultJson,'$.documentReceipt.reference')=@reference AND JSON_VALUE(ResultJson,'$.documentReceipt.format')='document-receipt-v1' AND JSON_VALUE(ResultJson,'$.documentReceipt.reportId')='synthetic-document-trial-report' AND JSON_VALUE(ResultJson,'$.documentReceipt.actorId')='synthetic-document-trial-actor' AND JSON_VALUE(ResultJson,'$.documentReceipt.itemId')=@itemId AND JSON_VALUE(ResultJson,'$.documentReceipt.versionId')=@versionId AND JSON_VALUE(ResultJson,'$.documentReceipt.proof.sha256')='fdbf3b7770f511e45c9b3d0becfd50b1ac9c46f09f65220ae4c4c7c397c23c48'"
 }
 foreach($table in $expected.Keys){if($expected[$table] -gt 0){$owned=(Invoke-DocumentSql $Connection ('SELECT COUNT_BIG(*) n FROM pai.['+$table+'] WHERE '+$where[$table]+';') $parameters $Transaction)[0];if($owned.n -ne $expected[$table]){throw 'DOCUMENT_FOREIGN_OR_CHANGED_ROWS'}}}
 return @{where=$where;parameters=$parameters;expected=$expected}
}
function Initialize-DocumentParents([hashtable]$Private){
 if($Private.tenantId -cne '9c6cb0e9-1c0e-4137-ac54-6ba138984ef2' -or $Private.objectId -cnotmatch '^[a-f0-9-]{36}$' -or [DateTime]::Parse($Private.validUntil).ToUniversalTime() -le [DateTime]::UtcNow){throw 'VALIDATED_DOCUMENT_IDENTITY_REQUIRED'}
 $c=Open-DocumentSql;$tx=$null
 try{Assert-DocumentSchema $c;$tx=$c.BeginTransaction([Data.IsolationLevel]::Serializable);$before=Get-DocumentInventory $c $tx;if($before.total -ne 0){throw 'DOCUMENT_INITIAL_DATABASE_NOT_EMPTY'}
 $sql=@'
INSERT pai.InstitutionalUsers(Id,TenantId,DirectoryObjectId,Alias,Enabled) VALUES('synthetic-document-trial-actor',CONVERT(uniqueidentifier,@tenant),CONVERT(uniqueidentifier,@oid),N'Synthetic document trial',1);
INSERT pai.Dependencies(Id,Label) VALUES('synthetic-document-trial-dependency',N'Synthetic document trial');
INSERT pai.Fichas(Id,DependencyId,CycleLabel) VALUES('synthetic-document-trial-ficha','synthetic-document-trial-dependency',N'Synthetic document trial');
INSERT pai.Activities(Id,FichaId,Description) VALUES('synthetic-document-trial-activity','synthetic-document-trial-ficha',N'Synthetic document trial');
INSERT pai.AccessAssignments(Id,UserId,FichaId,Capability,Enabled,ValidFrom,ValidUntil) VALUES
('synthetic-document-trial-read','synthetic-document-trial-actor','synthetic-document-trial-ficha','poc:read',1,CONVERT(datetime2(3),@from,127),CONVERT(datetime2(3),@until,127)),
('synthetic-document-trial-edit','synthetic-document-trial-actor','synthetic-document-trial-ficha','poc:edit-report',1,CONVERT(datetime2(3),@from,127),CONVERT(datetime2(3),@until,127));
INSERT pai.ActivityGoals(ActivityId,GoalId) VALUES('synthetic-document-trial-activity','synthetic-document-trial-goal');
'@
 Invoke-DocumentSql $c $sql @{tenant=$Private.tenantId;oid=$Private.objectId;from=$Private.validFrom;until=$Private.validUntil} $tx|Out-Null
 $after=Get-DocumentInventory $c $tx;Assert-DocumentOwnership $c $after $Private $tx|Out-Null;if($after.total -ne 7){throw 'DOCUMENT_PARENT_COUNT_MISMATCH'};$tx.Commit();$tx=$null
 }finally{if($tx){$tx.Rollback();$tx.Dispose()};$c.Dispose()}
 $observer=Open-DocumentSql;try{$independent=Get-DocumentInventory $observer;Assert-DocumentOwnership $observer $independent $Private|Out-Null;if($independent.digest -cne $after.digest){throw 'DOCUMENT_PARENT_INDEPENDENT_MISMATCH'};return $independent}finally{$observer.Dispose()}
}
function Inspect-DocumentSql([hashtable]$Private){$c=Open-DocumentSql;try{$inventory=Get-DocumentInventory $c;Assert-DocumentOwnership $c $inventory $Private|Out-Null;return $inventory}finally{$c.Dispose()}}
function Get-DocumentRecoveryContext($Connection,[hashtable]$Descriptor,[string]$ExpectedDigest,$Transaction=$null){
 $inventory=Get-DocumentInventory $Connection $Transaction
 if($inventory.total -ne 14 -or $inventory.digest -cne $ExpectedDigest){throw 'DOCUMENT_RECOVERY_INVENTORY_CHANGED'}
 $users=Invoke-DocumentSql $Connection "SELECT CONVERT(varchar(36),TenantId) tenant,CONVERT(varchar(36),DirectoryObjectId) oid FROM pai.InstitutionalUsers WHERE Id='synthetic-document-trial-actor';" @{} $Transaction
 $assignments=Invoke-DocumentSql $Connection "SELECT Id,ValidFrom,ValidUntil FROM pai.AccessAssignments WHERE Id IN('synthetic-document-trial-read','synthetic-document-trial-edit') ORDER BY Id;" @{} $Transaction
 if($users.Count -ne 1 -or $assignments.Count -ne 2){throw 'DOCUMENT_RECOVERY_IDENTITY_MISMATCH'}
 $read=@($assignments|Where-Object {$_.Id -ceq 'synthetic-document-trial-read'});$edit=@($assignments|Where-Object {$_.Id -ceq 'synthetic-document-trial-edit'})
 if($read.Count -ne 1 -or $edit.Count -ne 1){throw 'DOCUMENT_RECOVERY_ASSIGNMENTS_CHANGED'}
 $private=@{tenantId=([guid]$users[0].tenant).ToString('D');objectId=([guid]$users[0].oid).ToString('D');reference=$Descriptor.reference;itemId=$Descriptor.itemId;versionId=$Descriptor.versionId}
 if($private.tenantId -cne '9c6cb0e9-1c0e-4137-ac54-6ba138984ef2'){throw 'DOCUMENT_RECOVERY_IDENTITY_MISMATCH'}
 foreach($p in @(@('validFrom',$read[0].ValidFrom),@('validUntil',$read[0].ValidUntil),@('editValidFrom',$edit[0].ValidFrom),@('editValidUntil',$edit[0].ValidUntil))){$private[$p[0]]=[DateTime]::SpecifyKind([DateTime]$p[1],[DateTimeKind]::Utc).ToString('yyyy-MM-ddTHH:mm:ss.fffZ')}
 $owned=Assert-DocumentOwnership $Connection $inventory $private $Transaction
 return @{private=$private;inventory=$inventory;owned=$owned}
}
function Close-DocumentRecovery([hashtable]$Descriptor,[string]$ExpectedDigest){
 # Uses the previously confirmed hash; never renews access or repeats functional writes.
 if($ExpectedDigest -cnotmatch '^[a-f0-9]{64}$'){throw 'DOCUMENT_EXPECTED_DIGEST_REQUIRED'}
 if(@(Get-NetTCPConnection -State Listen -LocalPort 7071 -ErrorAction SilentlyContinue).Count){throw 'DOCUMENT_API_MUST_STOP_BEFORE_REVERSE'}
 $c=Open-DocumentSql
 try{Assert-DocumentSchema $c;$recovery=Get-DocumentRecoveryContext $c $Descriptor $ExpectedDigest}finally{$c.Dispose()}
 return Reverse-DocumentSql $recovery.private $ExpectedDigest
}
function Resume-DocumentReadOnly([hashtable]$FreshIdentity,[hashtable]$Descriptor,[string]$ExpectedDigest){
 # Explicitly authorized recovery: renew ONLY the own read assignment. Edit stays expired.
 if($ExpectedDigest -cnotmatch '^[a-f0-9]{64}$' -or $FreshIdentity.tenantId -cne '9c6cb0e9-1c0e-4137-ac54-6ba138984ef2'){throw 'DOCUMENT_RECOVERY_APPROVAL_REQUIRED'}
 $from=[DateTimeOffset]::ParseExact($FreshIdentity.validFrom,'yyyy-MM-ddTHH:mm:ss.fffZ',[Globalization.CultureInfo]::InvariantCulture,[Globalization.DateTimeStyles]::AssumeUniversal)
 $until=[DateTimeOffset]::ParseExact($FreshIdentity.validUntil,'yyyy-MM-ddTHH:mm:ss.fffZ',[Globalization.CultureInfo]::InvariantCulture,[Globalization.DateTimeStyles]::AssumeUniversal)
 if($from.UtcDateTime -gt [DateTime]::UtcNow -or $until.UtcDateTime -le [DateTime]::UtcNow -or ($until-$from).TotalMinutes -gt 31){throw 'DOCUMENT_RECOVERY_FRESH_IDENTITY_REQUIRED'}
 if(@(Get-NetTCPConnection -State Listen -LocalPort 7071 -ErrorAction SilentlyContinue).Count){throw 'DOCUMENT_API_MUST_STOP_BEFORE_RECOVERY'}
 $c=Open-DocumentSql;$tx=$null
 try{
  Assert-DocumentSchema $c;$tx=$c.BeginTransaction([Data.IsolationLevel]::Serializable)
  $recovery=Get-DocumentRecoveryContext $c $Descriptor $ExpectedDigest $tx;$old=$recovery.private;$before=$recovery.inventory;$owned=$recovery.owned
  if($old.tenantId -cne $FreshIdentity.tenantId -or $old.objectId -cne $FreshIdentity.objectId){throw 'DOCUMENT_RECOVERY_IDENTITY_MISMATCH'}
  if([DateTime]::Parse($old.validUntil).ToUniversalTime() -gt [DateTime]::UtcNow -or [DateTime]::Parse($old.editValidUntil).ToUniversalTime() -gt [DateTime]::UtcNow){throw 'DOCUMENT_RECOVERY_ORIGINAL_WINDOW_NOT_EXPIRED'}
  $parameters=$owned.parameters.Clone();$parameters.newFrom=$FreshIdentity.validFrom;$parameters.newUntil=$FreshIdentity.validUntil
  $sql="UPDATE pai.AccessAssignments SET ValidFrom=CONVERT(datetime2(3),@newFrom,127),ValidUntil=CONVERT(datetime2(3),@newUntil,127) WHERE ("+$owned.where.AccessAssignments+") AND Id='synthetic-document-trial-read'; SELECT @@ROWCOUNT n;"
  if((Invoke-DocumentSql $c $sql $parameters $tx)[0].n -ne 1){throw 'DOCUMENT_RECOVERY_UPDATE_COUNT_MISMATCH'}
  $private=$old.Clone();$private.validFrom=$FreshIdentity.validFrom;$private.validUntil=$FreshIdentity.validUntil;$private.recoveryReadOnly=$true
  $after=Get-DocumentInventory $c $tx;Assert-DocumentOwnership $c $after $private $tx|Out-Null
  foreach($table in $script:Tables.Keys){if($table -ne 'AccessAssignments' -and ($null -eq $before.tableDigests[$table] -or $before.tableDigests[$table] -cne $after.tableDigests[$table])){throw 'DOCUMENT_RECOVERY_FUNCTIONAL_DATA_CHANGED'}}
  $tx.Commit();$tx=$null
 }finally{if($tx){$tx.Rollback();$tx.Dispose()};$c.Dispose()}
 $observer=Open-DocumentSql
 try{$independent=Get-DocumentInventory $observer;Assert-DocumentOwnership $observer $independent $private|Out-Null;if($independent.digest -cne $after.digest){throw 'DOCUMENT_RECOVERY_INDEPENDENT_MISMATCH'};return @{private=$private;inventory=$independent}}
 finally{$observer.Dispose()}
}
function Reverse-DocumentSql([hashtable]$Private,[string]$ExpectedDigest){
 if($ExpectedDigest -cnotmatch '^[a-f0-9]{64}$'){throw 'DOCUMENT_EXPECTED_DIGEST_REQUIRED'}
 $c=Open-DocumentSql;$tx=$null
 try{Assert-DocumentSchema $c;$tx=$c.BeginTransaction([Data.IsolationLevel]::Serializable);$inventory=Get-DocumentInventory $c $tx;if($inventory.digest -cne $ExpectedDigest){throw 'DOCUMENT_INVENTORY_CHANGED'};$owned=Assert-DocumentOwnership $c $inventory $Private $tx
 foreach($table in @('IdempotencyRecords','ReportEvidence','PlanningCommands','AuditEvents','Reports','ActivityGoals','AccessAssignments','Activities','Fichas','Dependencies','InstitutionalUsers')){
  $expected=$owned.expected[$table];if($expected -gt 0){$sql='DELETE FROM pai.['+$table+'] WHERE '+$owned.where[$table]+'; SELECT @@ROWCOUNT n;';$r=(Invoke-DocumentSql $c $sql $owned.parameters $tx)[0];if($r.n -ne $expected){throw 'DOCUMENT_DELETE_COUNT_MISMATCH'}}
 }
 if((Get-DocumentInventory $c $tx).total -ne 0){throw 'DOCUMENT_FINAL_INVENTORY_NOT_EMPTY'};$tx.Commit();$tx=$null
 }finally{if($tx){$tx.Rollback();$tx.Dispose()};$c.Dispose()}
 $observer=Open-DocumentSql;try{Assert-DocumentSchema $observer;$final=Get-DocumentInventory $observer;if($final.total -ne 0){throw 'DOCUMENT_FINAL_INDEPENDENT_MISMATCH'};return $final}finally{$observer.Dispose()}
}
Export-ModuleMember -Function Open-DocumentSql,Invoke-DocumentSql,Get-DocumentInventory,Assert-DocumentSchema,Initialize-DocumentParents,Inspect-DocumentSql,Reverse-DocumentSql,Resume-DocumentReadOnly,Close-DocumentRecovery
