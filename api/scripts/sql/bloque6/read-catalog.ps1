# Solo SELECT. No devuelve identidades, alias ni contenido institucional.
$ErrorActionPreference = 'Stop'
$connection = $null
$stage = 'CONNECT'
$result = [ordered]@{ status='FAILED'; writes=0; closed=$false }
function Read-Rows([string]$sql) {
    $command = $connection.CreateCommand()
    $command.CommandTimeout = 10
    $command.CommandText = $sql
    $reader = $null
    try {
        $reader = $command.ExecuteReader()
        $rows = @()
        while ($reader.Read()) {
            $row = [ordered]@{}
            for ($i=0; $i -lt $reader.FieldCount; $i++) { $row[$reader.GetName($i)] = $reader.GetValue($i) }
            $rows += [pscustomobject]$row
        }
        return ,$rows
    } finally { if ($reader) { $reader.Dispose() }; $command.Dispose() }
}
try {
    $connection = [Data.SqlClient.SqlConnection]::new('Data Source=lpc:.\PAIPOC;Initial Catalog=pai_poc_dev;Integrated Security=True;Encrypt=True;TrustServerCertificate=True;Connect Timeout=5;Application Name=PAI-B6-ReadOnly;Pooling=False')
    $connection.Open()
    $stage = 'TARGET'
    $target = (Read-Rows "SELECT DB_NAME() AS db, CONVERT(nvarchar(128),SERVERPROPERTY('InstanceName')) AS instance, CONVERT(varchar(20),DATABASEPROPERTYEX(DB_NAME(),'Status')) AS state, CONVERT(varchar(30),CONNECTIONPROPERTY('net_transport')) AS transport, @@TRANCOUNT AS ownTransactions;")[0]
    if ($target.db -cne 'pai_poc_dev' -or $target.instance -cne 'PAIPOC' -or $target.state -cne 'ONLINE' -or $target.transport -cne 'Shared memory' -or $target.ownTransactions -ne 0) { throw 'TARGET_NOT_CONFIRMED' }
    $result.targetConfirmed = $true
    $stage = 'INVENTORY'
    $result.inventory = Read-Rows @'
SELECT 'InstitutionalUsers' AS tableName, COUNT_BIG(*) AS [rowCount] FROM pai.InstitutionalUsers
UNION ALL SELECT 'Dependencies', COUNT_BIG(*) FROM pai.Dependencies
UNION ALL SELECT 'Fichas', COUNT_BIG(*) FROM pai.Fichas
UNION ALL SELECT 'Activities', COUNT_BIG(*) FROM pai.Activities
UNION ALL SELECT 'AccessAssignments', COUNT_BIG(*) FROM pai.AccessAssignments
UNION ALL SELECT 'Reports', COUNT_BIG(*) FROM pai.Reports
UNION ALL SELECT 'AuditEvents', COUNT_BIG(*) FROM pai.AuditEvents
UNION ALL SELECT 'IdempotencyRecords', COUNT_BIG(*) FROM pai.IdempotencyRecords;
'@
    $stage = 'SCHEMA'
    $result.schema = (Read-Rows @'
SELECT
 (SELECT COUNT(*) FROM pai_meta.SchemaMigrations WHERE MigrationId='0001_initial') AS initialMigration,
 (SELECT COUNT(*) FROM pai_meta.SchemaMigrations WHERE MigrationId='0002_report_progress') AS progressMigration,
 (SELECT COUNT(*) FROM sys.tables WHERE schema_id=SCHEMA_ID('pai') AND name='ActivityGoals') AS goalTable,
 (SELECT COUNT(*) FROM sys.key_constraints WHERE parent_object_id=OBJECT_ID('pai.InstitutionalUsers') AND name='UQ_InstitutionalUsers_Identity') AS identityUniqueConstraint,
 (SELECT COUNT(*) FROM sys.foreign_keys WHERE parent_object_id=OBJECT_ID('pai.AccessAssignments') AND is_disabled=0 AND is_not_trusted=0) AS trustedAssignmentForeignKeys,
 (SELECT COUNT(*) FROM sys.check_constraints WHERE parent_object_id IN (OBJECT_ID('pai.InstitutionalUsers'),OBJECT_ID('pai.AccessAssignments')) AND (is_disabled=1 OR is_not_trusted=1)) AS unsafeChecks;
'@)[0]
    $result.status = 'OK'
} catch {
    $failure = $_.Exception
    $result.stage = $stage
    $result.category = 'READ_NOT_CONFIRMED'
    $result.sqlNumber = $null
    while ($failure) {
        if ($failure -is [Data.SqlClient.SqlException]) { $result.sqlNumber = $failure.Number; break }
        if (-not $failure.InnerException) { break }
        $failure = $failure.InnerException
    }
    $result.errorClass = $failure.GetType().Name
} finally {
    if ($connection) { $connection.Dispose(); $result.closed = $true }
    $result | ConvertTo-Json -Depth 5 -Compress
}
