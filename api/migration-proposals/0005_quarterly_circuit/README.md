# Propuesta 0005: agregado de informe trimestral

**No aplicada. No registrada en la cadena de migraciones. No ensayada en un motor SQL en esta intervención.** La demostración usa persistencia transaccional desechable y no necesita estas tablas.

El borrador rechaza explícitamente `pai_poc_dev`. Solo admite una base sandbox independiente, con esquema histórico 0001–0004 previamente revisado, sesión administrativa de preparación y confirmación específica del borrador. No existe conexión ni ejecución automática desde los scripts de demostración. No se modifica ningún SQL histórico, permiso existente o historial de migraciones.

## Modelo propuesto

El manifiesto `model.json` enumera quince tablas nuevas bajo `pai_circuit`. Las claves externas reutilizan usuarios institucionales, fichas, actividades, vínculos de meta, avances y declaraciones documentales existentes. La dependencia se obtiene de la ficha; no se duplica una dependencia ni un avance para cada entrega.

- `PolicyVersions`: política tipada, versionada, por ficha y vigencia.
- `FunctionalAssignments`: concesiones explícitas de capacidad por identidad interna, ficha, vigencia, trimestre, actividad y ventana; no roles administrativos de Microsoft o SQL.
- `Reports`: cabecera única por ficha/vigencia/trimestre y revisión optimista.
- `DeliveryVersions`, `DeliveryActivities` y `DeliveryEvidenceProofs`: entregas formales inmutables, referencias a los avances originales, relación de meta y comprobantes documentales de cada versión.
- `ReviewEntries`: observaciones, respuestas, resoluciones, revisiones individuales y solicitudes/aprobaciones de excepción. Admite entrega nula para solicitudes previas al primer envío; las relaciones de respuesta quedan dentro del mismo informe.
- `CorrectionAuthorizations` y `CorrectionFields`: plazo, motivo y campos autorizados por actividad.
- `WorkingChanges`: cambios antes/después vinculados al avance y a la autorización correspondiente, sin sobrescribir entregas.
- `Socializations`: fecha, responsable, observaciones y snapshot del soporte verificado cuando corresponda.
- `ReopeningAuthorizations` y `ReopeningUses`: autorización específica y uso único, conservados por separado.
- `Transitions` y `Commands`: auditoría e idempotencia dentro de la misma transacción que la mutación.

Se proponen unicidad de cabecera y entrega, checks de representación, claves externas sin cascadas destructivas, integridad de actividad/periodo y política mediante triggers de inserción, y rechazo de UPDATE/DELETE sobre historia inmutable. Las pruebas de esta entrega verifican estructura y guardas textuales; **no sustituyen la compilación, ensayo transaccional ni verificación efectiva del DDL en SQL Server 2022**.

## Permisos mínimos a evaluar, no concedidos

| Grupo de objetos | Propuesta para la identidad técnica restringida |
|---|---|
| `Reports` | SELECT, INSERT y UPDATE limitado a estado/revisión mediante comparación optimista |
| Políticas, entregas, revisiones, autorizaciones, cambios, socialización, transiciones y comandos | SELECT e INSERT; sin UPDATE/DELETE de historia |
| Asignaciones funcionales | Lectura para ejecución. Aprovisionamiento por procedimiento controlado separado; sin facultad de ampliarlas por el token del gestor |
| Tablas históricas de ficha, dependencia, usuarios, metas, catálogo y asignaciones | Reutilizar lectura efectiva existente; comprobar permisos antes de proponer cualquier ampliación |
| Avances y declaraciones documentales actuales | Reutilizar operaciones existentes únicamente tras integrar el bloqueo del agregado y la autorización de corrección en **todos** los caminos de escritura |
| DDL, DELETE, CONTROL, db_owner, permisos Entra/Graph | No propuestos para la identidad de ejecución |

No se consultaron permisos SQL reales para preparar esta propuesta. Ningún GRANT, DENY, rol o procedimiento se ejecutó. El perfil funcional de Planeación opera a través del servidor y no recibe permisos administrativos de base de datos.

## Requisitos antes de una migración real futura

Ratificar reglas con Planeación; revisar el adaptador SQL del nuevo puerto transaccional; ensayar backup/restauración y DDL en una base aislada; verificar catálogo, manifiesto e historia de 0001–0004; medir concurrencia y rollback; aprobar el inventario y los permisos faltantes; integrar las comprobaciones documentales reales y el bloqueo del agregado en los endpoints históricos de edición/evidencia; registrar una migración formal solo tras esas verificaciones.

La tabla histórica `pai.ReportSubmissions` conserva su clave única y semántica original. Las nuevas entregas pertenecen a `DeliveryVersions`; no se cambia esa tabla ni se fuerza el viejo servicio de envío para permitir múltiples entregas. El adaptador futuro debe preservar las declaraciones previas y sus versiones de documento, sin mutar documentos existentes. No hay adaptador SQL del circuito activado en esta entrega.

Recuperación propuesta: ante fallo de DDL, rollback de la transacción; ante una migración posteriormente ratificada con datos, utilizar el respaldo verificado y un procedimiento selectivo revisado. No se incluye un borrado general de historia ni un down automático con pérdida de entregas.
