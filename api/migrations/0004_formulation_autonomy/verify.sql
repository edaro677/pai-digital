-- Read-only verification; does not apply migration or grant permissions.
SET NOCOUNT ON;
IF DB_NAME() NOT IN(N'pai_poc_dev',N'pai_poc_migration_test') OR CONVERT(nvarchar(128),SERVERPROPERTY('InstanceName'))<>N'PAIPOC'
 THROW 53110,'Unexpected database or instance.',1;
IF NOT EXISTS(SELECT 1 FROM pai_meta.SchemaMigrations WHERE MigrationId='0004_formulation_autonomy')
 OR ISNULL(COL_LENGTH(N'pai.PlanningFichaScopes',N'RV'),0)<>8 OR ISNULL(COL_LENGTH(N'pai.PlanningFichaPortfolios',N'RV'),0)<>8
 OR ISNULL(COL_LENGTH(N'pai.PlanningFichaPortfolios',N'ConfigurationJson'),0)<>-1
 OR (SELECT COUNT(*) FROM sys.foreign_keys WHERE name IN('FK_PlanningFichaScopes_Ficha','FK_PlanningFichaScopes_User','FK_PlanningFichaPortfolios_Scope') AND is_disabled=0 AND is_not_trusted=0)<>3
 OR (SELECT COUNT(*) FROM sys.check_constraints WHERE parent_object_id IN(OBJECT_ID('pai.PlanningFichaScopes'),OBJECT_ID('pai.PlanningFichaPortfolios')) AND is_disabled=0 AND is_not_trusted=0)<>5
 THROW 53111,'Autonomy schema incompatible.',1;
SELECT '0004_formulation_autonomy' MigrationId,CAST(0 AS int) Writes;
