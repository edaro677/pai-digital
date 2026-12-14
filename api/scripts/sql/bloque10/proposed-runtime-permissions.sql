-- PROPUESTA EXACTA. NO AUTORIZADA PARA EJECUCION. No se ejecutó en B10.
-- Las ocho comprobaciones efectivas bajo PAIPOC_Test devolvieron 0.
-- Requiere autorización separada y revisión del verificador/huella de permisos:
-- la huella 0002 actual incluye pai_api_runtime y cambiaría con estos GRANT.
-- No actualizar silenciosamente SchemaMigrations.CatalogSha256.
THROW 52400, 'Propuesta de permisos: requiere autorizacion y verificacion revisada.', 1;
/*
GRANT SELECT ON OBJECT::pai.ActivityGoals TO pai_api_runtime;
GRANT SELECT ON OBJECT::pai.ReportEvidence TO pai_api_runtime;
GRANT SELECT ON OBJECT::pai.ReportSubmissions TO pai_api_runtime;
GRANT SELECT ON OBJECT::pai.EvidenceVerifications TO pai_api_runtime;
GRANT INSERT ON OBJECT::pai.ReportEvidence TO pai_api_runtime;
GRANT INSERT ON OBJECT::pai.ReportSubmissions TO pai_api_runtime;
GRANT INSERT ON OBJECT::pai.EvidenceVerifications TO pai_api_runtime;
GRANT UPDATE (OutcomeProgressJson) ON OBJECT::pai.IdempotencyRecords TO pai_api_runtime;
*/
-- Sin DELETE, DDL, permisos de servidor ni escritura runtime sobre ActivityGoals.
-- Para un alcance futuro solo de lectura: revisar únicamente los cuatro SELECT,
-- sin considerar con ello habilitada la capacidad completa de progreso/escritura.
