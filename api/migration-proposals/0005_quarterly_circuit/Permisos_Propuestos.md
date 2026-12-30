# Permisos del circuito empresarial — propuesta no ejecutada

No se consultaron permisos efectivos reales. Los dieciséis permisos nuevos se verificarán en el sandbox autorizado antes de proponer concesiones. El adaptador no requiere permisos Graph o Entra adicionales.

| Objeto | Operación | Servicio consumidor | Existencia / propuesta | Restricción |
| --- | --- | --- | --- | --- |
| pai_circuit.SchemaMetadata | SELECT | SqlCircuitAuthority / LegacyCircuitGuard | Nuevo, sin conceder | Sin DELETE, DDL ni privilegios administrativos |
| pai_circuit.FunctionalAssignments | SELECT | SqlCircuitAuthority / LegacyCircuitGuard | Nuevo, sin conceder | Sin DELETE, DDL ni privilegios administrativos |
| pai_circuit.PolicyVersions | SELECT | SqlCircuitUnitOfWork / SqlCircuitAuthority | Nuevo, sin conceder | Sin DELETE, DDL ni privilegios administrativos |
| pai_circuit.Reports | SELECT | SqlCircuitUnitOfWork / SqlCircuitAuthority | Nuevo, sin conceder | Sin DELETE, DDL ni privilegios administrativos |
| pai_circuit.DeliveryVersions | SELECT | SqlCircuitUnitOfWork / SqlCircuitAuthority | Nuevo, sin conceder | Sin DELETE, DDL ni privilegios administrativos |
| pai_circuit.Transitions | SELECT | SqlCircuitUnitOfWork / SqlCircuitAuthority | Nuevo, sin conceder | Sin DELETE, DDL ni privilegios administrativos |
| pai_circuit.Commands | SELECT | SqlCircuitUnitOfWork / SqlCircuitAuthority | Nuevo, sin conceder | Sin DELETE, DDL ni privilegios administrativos |
| pai_circuit.ActivationApprovals | SELECT | SqlCircuitAuthority / LegacyCircuitGuard | Nuevo, sin conceder | Sin DELETE, DDL ni privilegios administrativos |
| pai_circuit.Reports | INSERT | SqlCircuitUnitOfWork / SqlCircuitAuthority | Nuevo, sin conceder | Sin DELETE, DDL ni privilegios administrativos |
| pai_circuit.PolicyVersions | INSERT | SqlCircuitUnitOfWork / SqlCircuitAuthority | Nuevo, sin conceder | Sin DELETE, DDL ni privilegios administrativos |
| pai_circuit.DeliveryVersions | INSERT | SqlCircuitUnitOfWork / SqlCircuitAuthority | Nuevo, sin conceder | Sin DELETE, DDL ni privilegios administrativos |
| pai_circuit.Transitions | INSERT | SqlCircuitUnitOfWork / SqlCircuitAuthority | Nuevo, sin conceder | Sin DELETE, DDL ni privilegios administrativos |
| pai_circuit.Commands | INSERT | SqlCircuitUnitOfWork / SqlCircuitAuthority | Nuevo, sin conceder | Sin DELETE, DDL ni privilegios administrativos |
| pai_circuit.Reports.State | UPDATE | SqlCircuitUnitOfWork / SqlCircuitAuthority | Nuevo, sin conceder | Solo columna indicada y CAS de revisión |
| pai_circuit.Reports.Revision | UPDATE | SqlCircuitUnitOfWork / SqlCircuitAuthority | Nuevo, sin conceder | Solo columna indicada y CAS de revisión |
| pai_circuit.Reports.WorkingJson | UPDATE | SqlCircuitUnitOfWork / SqlCircuitAuthority | Nuevo, sin conceder | Solo columna indicada y CAS de revisión |

## Permisos históricos reutilizados

La siguiente matriz describe operaciones de los repositorios existentes; no constituye una nueva concesión ni certifica sus permisos efectivos. Los chequeos históricos de composición permanecen intactos.

| Objeto | Operación reutilizada | Consumidor / finalidad |
| --- | --- | --- |
| pai.InstitutionalUsers | SELECT | Autoridad y pertenencia documental por tenant/object ID |
| pai.Fichas, pai.Activities, pai.AccessAssignments, pai.ActivityGoals | SELECT | Fuente y autorización histórica por ficha y actividad |
| pai.PlanningCatalogs, pai.PlanningPortfolios | SELECT | Catálogo y programación existentes |
| pai.Reports | SELECT, INSERT, UPDATE(QuantityText, Narrative, State, UpdatedBy, UpdatedAt) | SqlReportRepository; versión, logros y cantidad |
| pai.PlanningReportDetails | SELECT, INSERT, UPDATE(Difficulties, ReportVersion, HistoryJson) | Detalles e historial separados del avance |
| pai.ReportEvidence | SELECT, INSERT | Declaraciones documentales conservadas, sin DELETE |
| pai.PlanningCommands | SELECT, INSERT | Recibos originales y vinculación por propósito; sin sobrescritura |
| pai_meta.SchemaMigrations | SELECT(MigrationId) | Comprobaciones de compatibilidad existentes 0001–0004 |

No se solicita al runtime INSERT en ActivationApprovals, FunctionalAssignments o SchemaMetadata. Los metadatos de ratificación/asignación serán cargados por un procedimiento de liberación separado, privado y autorizado. Visibilidad de sys.* y COL_LENGTH debe verificarse con la identidad mínima en sandbox; si resulta insuficiente, se bloquea y se propone la alternativa concreta antes de ampliar facultades.

Concesión, verificación y revocación propuestas: `grant-missing.proposed.sql`, `verify-permissions.proposed.sql`, `revoke-receipt.proposed.sql`. La revocación utiliza únicamente el recibo de permisos efectivamente añadidos por esa liberación.
