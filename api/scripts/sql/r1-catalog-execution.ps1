# Exact R1 execution adapter: preserve the approved verifier and all guards.
# Materialize each existing JSON array before composing the canonical catalog.
function Get-R1CatalogExecution([string]$Source){
 $hash=[Security.Cryptography.SHA256]::Create()
 try{$sourceHash=[BitConverter]::ToString($hash.ComputeHash([Text.Encoding]::UTF8.GetBytes($Source))).Replace('-','').ToLowerInvariant()}finally{$hash.Dispose()}
 if($sourceHash -cne 'ba5087bc5770d926f51d8131e8d9df2217f7e4fc20cc5cd75b9aba33104851c0'){throw 'R1_EXECUTION_SOURCE_CHANGED'}
 $outer=[regex]::Match($Source,'(?s)SELECT @Catalog=\(SELECT\r?\n(?<members>.*?)\r?\n FOR JSON PATH, WITHOUT_ARRAY_WRAPPER\);')
 if(-not $outer.Success){throw 'R1_CATALOG_ASSIGNMENT_CHANGED'}
 $pattern='(?s)(?<expression>\(SELECT .*? FOR JSON PATH\)) AS \[(?<name>columns|checks|indexes|foreignKeys|permissions|role|owners|triggers)\](?:,|\s*$)'
 $parts=[regex]::Matches($outer.Groups['members'].Value,$pattern)
 $expected=@('columns','checks','indexes','foreignKeys','permissions','role','owners','triggers')
 if($parts.Count -ne 8 -or [regex]::Replace($outer.Groups['members'].Value,$pattern,'').Trim().Length -ne 0){throw 'R1_CATALOG_COMPONENTS_CHANGED'}
 $statements=@();$fields=@();$components=@()
 for($i=0;$i -lt 8;$i++){
  $name=$parts[$i].Groups['name'].Value;$expression=$parts[$i].Groups['expression'].Value
  if($name -cne $expected[$i]){throw 'R1_CATALOG_ORDER_CHANGED'}
  $variable='@R1Part_'+$name
  $statements+=('DECLARE '+$variable+' nvarchar(max); SELECT '+$variable+'='+$expression+';')
  # Nested FOR JSON is promoted to JSON in the original. JSON_QUERY preserves that,
  # unlike projecting a bare nvarchar variable (which would double-escape arrays).
  $fields+=('JSON_QUERY('+$variable+') AS ['+$name+']')
  $components+=,[pscustomobject]@{name=$name;expression=$expression}
 }
 $replacement=($statements -join "`n")+"`nSELECT @Catalog=(SELECT "+($fields -join ',')+' FOR JSON PATH, WITHOUT_ARRAY_WRAPPER);'
 $sql=$Source.Substring(0,$outer.Index)+$replacement+$Source.Substring($outer.Index+$outer.Length)
 if($sql.Substring(0,$outer.Index) -cne $Source.Substring(0,$outer.Index) -or $sql.Substring($outer.Index+$replacement.Length) -cne $Source.Substring($outer.Index+$outer.Length)){throw 'R1_OTHER_STATEMENTS_CHANGED'}
 return [pscustomobject]@{sql=$sql;sourceSha256=$sourceHash;componentCount=8;components=$components;originalAssignment=$outer.Value;stagedAssignment=$replacement}
}

# R1's observed largest regular grant was 24792 KB; each small request needs
# at least the existing 1024 KB minimum. Readiness is separate from low-memory flags.
function Read-R1QueryMemoryBudget([scriptblock]$Read){
 # Resolve the own-session mapping separately: do not join live DMVs to the
 # Resource Governor catalog merely to filter two semaphore rows. No fallback pool.
 $sessions=& $Read 'QUERY_MEMORY_SESSION' 'SELECT session_id,group_id FROM sys.dm_exec_sessions WHERE session_id=@@SPID;'
 if($sessions.Count -ne 1){throw 'QUERY_MEMORY_SESSION_NOT_CONFIRMED'}
 $session=$sessions[0];$group=$session.group_id;$id=$session.session_id
 if(($group -isnot [int] -and $group -isnot [long]) -or $group -lt 1 -or $group -gt [int]::MaxValue -or ($id -isnot [int16] -and $id -isnot [int] -and $id -isnot [long]) -or $id -lt 1 -or $id -gt [int16]::MaxValue){throw 'QUERY_MEMORY_SESSION_NOT_CONFIRMED'}
 $groups=& $Read 'QUERY_MEMORY_GROUP' ('SELECT group_id,pool_id FROM sys.resource_governor_workload_groups WHERE group_id='+$group+';')
 if($groups.Count -ne 1 -or $groups[0].group_id -ne $group){throw 'QUERY_MEMORY_POOL_NOT_CONFIRMED'}
 $pool=$groups[0].pool_id
 if(($pool -isnot [int] -and $pool -isnot [long]) -or $pool -lt 1 -or $pool -gt [int]::MaxValue){throw 'QUERY_MEMORY_POOL_NOT_CONFIRMED'}
 $budget=& $Read 'QUERY_MEMORY_BUDGET' ('SELECT pool_id,resource_semaphore_id,available_memory_kb FROM sys.dm_exec_query_resource_semaphores WHERE pool_id='+$pool+';')
 if($budget.Count -ne 2 -or @($budget|Where-Object {$_.pool_id -ne $pool}).Count -ne 0){throw 'QUERY_MEMORY_POOL_NOT_CONFIRMED'}
 $confirmed=& $Read 'QUERY_MEMORY_SESSION_CONFIRM' 'SELECT session_id,group_id FROM sys.dm_exec_sessions WHERE session_id=@@SPID;'
 if($confirmed.Count -ne 1 -or $confirmed[0].session_id -ne $id -or $confirmed[0].group_id -ne $group){throw 'QUERY_MEMORY_SESSION_CHANGED'}
 return ,$budget
}

function Test-R1QueryMemoryBudget($Rows){
 $required=@{'0'=24792L;'1'=1024L}
 if($Rows.Count -ne 2){return $false}
 $pool=$Rows[0].pool_id
 if(($pool -isnot [int] -and $pool -isnot [long]) -or $pool -lt 1){return $false}
 $seen=@{}
 foreach($row in $Rows){
  $key=[string]$row.resource_semaphore_id
  if($row.pool_id -ne $pool -or -not $required.ContainsKey($key) -or $seen.ContainsKey($key) -or $null -eq $row.available_memory_kb -or $row.available_memory_kb -is [DBNull]){return $false}
  if(($row.available_memory_kb -isnot [long] -and $row.available_memory_kb -isnot [int]) -or $row.available_memory_kb -lt $required[$key]){return $false}
  $seen[$key]=$true
 }
 return $true
}
