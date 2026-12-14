# Bloque10 — integración de progreso, preparada sin activación

**Preparación histórica superada parcialmente:**0002 ya se aplicó y verificó el10/12/2026 con autorización expresa y dispensa de segunda copia. Progreso runtime continúa sin activación por permisos ausentes. Véase [resultado real B10](Bloque10_Resultado.md); no ejecutar este plan como si la base siguiera en0001.

10 de diciembre de2026. B9 cerrado con evidencia real; base nuevamente vacía y solo0001. Esta preparación no aplica0002, concede permisos ni habilita envío institucional. Reutiliza el ensayo0002 en base desechable y el respaldo restaurado/CHECKDB del Paso284; no se repitieron.

## Componentes existentes y dependencias

| Capacidad | Implementación reutilizable | Condición pendiente |
|---|---|---|
| Borradores básicos | Reports/AuditEvents/IdempotencyRecords0001; controladores POST/PATCH/GET actuales | B9 prueba un alcance sintético temporal; no concede edición institucional general |
| Referencias de evidencia | application/reports/progress.ts, http/progress.ts, repositories/progress.ts y progressCodecs.ts |0002 y composición confiable con capacidad progress; referencia declarada no demuestra archivo existente |
| Metas por actividad | ActivityGoals0002 y destino EvidenceTarget de actividad/meta | Catálogo aprobado y procedimiento de aprovisionamiento; no hay modelo completo de metas cuantitativas ni responsables en esa tabla |
| Envío y pruebas de archivo | ReportSubmissions/EvidenceVerifications; SubmissionPolicy/EvidenceVerifier | Política institucional completa y proveedor confiable; continúan deshabilitados |
| Atomicidad, replay y concurrencia | SqlUnitOfWork, report RV, auditoría e idempotencia existentes | Activación coordinada, sin escritores mixtos0001/0002 después de crear envíos |

La migración conserva0001; añade cuatro tablas, ProgressJson en auditoría y OutcomeProgressJson en idempotencia. SqlUnitOfWork admite `{progress:true}` explícito y verifica esquema antes del callback. La composición HTTP actual no activa esa opción. Ausencia/invisibilidad de metadatos produce SQL_SCHEMA_INCOMPATIBLE; no se sustituye SQL por memoria.

## Permisos mínimos a revisar, sin conceder

- Runtime: SELECT de ActivityGoals, ReportEvidence, ReportSubmissions y EvidenceVerifications; INSERT en las tres últimas para las operaciones autorizadas. Sin DELETE ni DDL.
- Se reutilizan los permisos existentes de Reports, AuditEvents e IdempotencyRecords; revisar UPDATE de OutcomeProgressJson al completar idempotencia. ProgressJson se inserta con el evento, sin habilitar modificación del historial.
- No dar INSERT/UPDATE runtime sobre ActivityGoals ni pai_meta. Aprovisionamiento de metas y migración corresponden a una identidad administrativa separada. El guard up/down existente exige db_owner efectivo; no elevar automáticamente.
- La huella incluye pai_api_runtime: cualquier autorización futura de permisos requiere definir su relación con la verificación del catálogo; no reescribir huellas históricas silenciosamente.

## Secuencia de implementación agrupada

1. **Preparación SQL y composición:** resolver autorización de0002, incluida segunda copia independiente o dispensa explícita pendiente; reutilizar respaldo validado sin generarlo de nuevo. Comprobar manifiestos/estado inmediato, ejecutar up una sola vez con contexto aprobado y verify independiente. Recuperación destructiva solo con autorización separada; no down/restauración automática. Revisar permisos y activar progress desde composición confiable únicamente después de verificar esquema.
2. **Actividades, metas y responsables:** Planeación debe aprobar catálogo/identificadores, pertenencia a actividades, unidades, periodos, obligatoriedad de evidencias y responsables. Reutilizar Activity/Ficha/AccessAssignment; una asignación de capacidad no define por sí sola un responsable funcional. ActivityGoals solo vincula IDs; cualquier dato adicional exige diseño aprobado, no columnas ficticias ni metas ilustrativas como oficiales. Preparar consultas autorizadas y su integración React sobre contratos existentes cuando ese catálogo esté definido.
3. **Evidencias y experiencia React:** conectar declaración/consulta con el repositorio SQL y los controladores existentes tras activación aprobada; conservar separación laboratorio/institucional y bloqueo de escrituras reales hasta autorización. Mantener estados declarada/verificada/válida distintos. SharePoint requiere sitio/biblioteca aprobados, referencia opaca, versión inmutable, digest y comprobación del derecho del actor sobre ese archivo/reporte. Implementar EvidenceVerifier real solo con esas decisiones; no tratar una URL o eTag como prueba suficiente.
4. **Reglas de envío:** definir con Planeación estado de origen, periodos, alcance completo actividad/meta, evidencias obligatorias, vigencia de verificación y facultad del actor. SubmissionPolicy devuelve null mientras falten reglas; no convertir poc-draft en Abierto automáticamente. No habilitar envío, devolución, cierre o reapertura como consecuencia de aplicar0002.
5. **Validación posterior autorizada:** ampliar pruebas dirigidas de repositorios/contratos/React y un ensayo acotado de declaraciones con usuario real, idempotencia/RV/rollback, SQL independiente y limpieza exacta. Reutilizar evidencia previa de migración; no repetir ensayos completos sin cambio técnico. El envío permanece bloqueado hasta proveedor y política aprobados.

## Criterios de entrada y siguiente acción

Revisar y aprobar conjuntamente catálogo/relaciones/responsables y destino documental; resolver autorización de migración y permisos por separado. Se puede implementar el adaptador documental contra el contrato existente cuando se identifique el recurso autorizado, sin cambiar Entra ni simular verificación institucional. No hay autorización implícita para aplicar0002, crear asignaciones o habilitar nuevas escrituras por haber validado B9.
