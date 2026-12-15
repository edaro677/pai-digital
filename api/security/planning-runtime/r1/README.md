# Autorización PLANNING_RUNTIME_R1 — 14/12/2026

**Aplicada con autorización expresa directa:** 17 concesiones mínimas directas al usuario Windows restringido resuelto por SID de PAIPOC_Test, sin roles ni privilegios generales. El archivo grant.proposed.sql conserva su nombre de revisión; no se ejecuta por defecto y no debe repetirse ahora que sus 17 entradas son efectivas. No se aplicó el permiso opcional UPDATE(Activities.Description).

El catálogo de permisos de 0003 contiene 18 entradas de núcleo: SELECT(MigrationId) ya existía. INSERT Activities también era efectivo y no se volvió a conceder. El inventario posterior confirma 18/18 del núcleo. No se alteraron los verificadores progress-runtime/r1 o r2.

El ejecutor scripts/authorize-planning-runtime.ps1 requiere -Grant, valida SHA y evidencia 0003, PAIPOC/pai_poc_dev, Shared Memory, administrador separado, catálogo, memoria y ausencia de interferencias. El SQL comprueba el principal por SID/nombre Windows exactos y ausencia de db_owner/sysadmin, rechaza un inventario parcial o ya concedido, aplica 17 tuplas objeto/columna dentro de una transacción y valida permisos directos/efectivos. El resto de permisos y membresías de base/servidor debe coincidir exactamente al excluir esas 17 tuplas.

Huella versionada de esta revisión, que incluye catálogo 0003 y el conjunto de permisos/membresías:

- Catálogo: `0db783484cf9126114ffe8a2198bd92d9a78d1bace3607591dbc1dbc24eb3816`.
- Antes: `514bc761018b4d3295f288e84bfc6ac8001057dfbea611a9a735298ab4eca80a`.
- Después: `650f5a11e3f1696a0a654e6c6fbddf460ce7c0bc8715d79cdbc711359edce9d0`.
- El hash posterior excluyendo las 17 concesiones coincide con el anterior. verify.sql lo comprobó desde otra conexión con permisos efectivos completos. Esta receta versionada no se presenta como igualdad con la huella histórica B11/R2.

Una primera ejecución encontró SQL 468 por intercalación de permission_name; la inspección independiente confirmó 17 faltantes y ninguna concesión nueva. Se corrigieron exclusivamente comparaciones COLLATE Latin1_General_100_BIN2, actualizando SHA y conservando transacción/controles. La ejecución posterior y la verificación independiente fueron satisfactorias.

La comprobación final negó DELETE sobre las cinco tablas nuevas, CREATE TABLE, ALTER/CONTROL de base y db_owner. El usuario confirmó además PLANNING_READ_ONLY desde Windows PAIPOC_Test real: SqlUnitOfWork, progreso/formulación habilitados, consultas vacías, writes=0. No hubo DML funcional, cambios Windows/Entra ni activación de envío o rutas de escritura.

Los modos predeterminados del ejecutor y del inspector solo verifican archivos; no infieren el estado de la base. Los permisos no reemplazan el mapeo privado de roles ni las asignaciones funcionales aprobadas.
