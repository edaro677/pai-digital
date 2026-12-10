# Bloque 8 — primer borrador SQL: preparación sin activación

28 de octubre de 2026. Referencia: `Bloque7_Lectura_Positiva_Resultado.md`, cerrado
para lectura institucional positiva local. **B8 preparado para revisión; no se
autorizaron ni ejecutaron escrituras funcionales reales.**

## Reutilización y contratos exactos

Se reutilizan ReportService/createReportHandlers, SqlReportRepository,
SqlAuditRepository, SqlIdempotencyRepository y SqlUnitOfWork. El borrador de 0001
no usa SqlProgressRepository, metas, evidencias o envío. No cambia ningún contrato,
servicio, repositorio, transporte, autenticación Entra o esquema.

| Tabla 0001 | Campos y comportamiento relevantes |
|---|---|
| Reports | Id varchar64 PK; ActivityId FK; PeriodKey nvarchar128, UNIQUE con ActivityId; QuantityText varchar(max) nullable; Narrative nvarchar(max); State poc-draft/poc-blocked; CreatedBy/UpdatedBy FK; CreatedAt/UpdatedAt datetime2(3); RV rowversion |
| AuditEvents | Id PK; ActorId FK; OccurredAt; CorrelationId; Action; BeforeJson/AfterJson nvarchar(max). Append-only en repositorio; snapshots históricos completos |
| IdempotencyRecords | Id PK; UNIQUE ActorId+Operation+IdempotencyKey; RequestFingerprint64hex; reserved/completed; CreatedAt/CompletedAt; OutcomeReportId/OutcomeAuditEventId FK; OutcomeReportJson completo; RV |

POST `/api/poc/actividades/{id}/reportes`: period, quantity (texto decimal o null),
narrative obligatorios; Idempotency-Key. Recibo 201: id/activityId/period/version.
PATCH `/api/poc/reportes/{id}`: expectedVersion y quantity y/o narrative; recibo200.
GET del reporte: también devuelve cantidad, narración, estado y fechas. No acepta
cambiar identidad, actividad, periodo, autores o fecha de creación desde el cuerpo.

Límites existentes HTTP: cuerpo UTF-8 16.384 bytes, JSON application/json sin
encoding comprimido; IDs64 ASCII según contrato; key128; periodo128 unidades UTF-16
canónicas; quantity128 caracteres con gramática DecimalText; narrative4000;
version128 ASCII visible opaco. No se inventa rango/escala institucional ni una
regla de narrativa no vacía. El guard preparado restringe además a datos fijos del
ensayo. SQL conserva cantidad como texto, Unicode y UTC, sin convertir a Number.

ReportService crea reporte+auditoría+idempotencia atómicamente. Actualizar compara
RV esperada y solo permite poc-draft. Rollback ante fallos, sin commit individual.
Misma clave/contenido devuelve snapshot histórico original, incluso si el reporte
actual cambió. Otra huella con la misma clave, versión obsoleta o estado incompatible
dan409; no se reconstruye el resultado desde el reporte actual. Versiones opacas
válidas llegan al conflicto permitido, sin rechazarlas por no tener formato SQL.

## Guard y React preparados, no conectados

`src/composition/localDraftTrial.ts` prepara un wrapper sobre los handlers actuales:
una identidad tid/oid validada, una ficha/actividad, dos asignaciones exactas de
lectura/edición y ventana UTC interior <=1 h. Hereda la comprobación OS de B7;
una verificación completa por petición antes de delegar, política temporal pura,
sin alojamiento/producción/preloads ni ensayos simultáneos. La futura ejecución
debe conservar preflight SQL restringido/Shared Memory y host PAIPOC_Test real.

**No está importado en queries.ts/Functions, no hay selector de entorno B8 y
executionAuthorized es falso por defecto.** Su callback verdadero solo se inyectó
en dobles aislados. La activación real exige aprobación y composición confiable
nueva; un parámetro HTTP/variable no concede ejecución. No se amplió la denegación
normal ni el cliente/proxy GET actuales.

Solo se preparan GET de ficha/actividad/reportes y reporte ligado al recibo, POST
del único activityId y PATCH del mismo reportId. Claves y payloads fijos; no hay
handler de envío/evidencias/DELETE. El reporte se liga al recibo del servidor;
tras reiniciar se requiere un reportId ya verificado independientemente. El test
stale solo se habilita después de una actualización confirmada en esa ejecución.

`src/features/institutional/draftTrialPlan.ts` construye descriptores tipados de
POST/PATCH para el **MutationJournal existente**, sin transporte propio, token,
selector o botón nuevo. La recuperación manual conserva clave/cuerpo originales
ante resultados ambiguos; no hay retry automático. El cliente institucional real
rechaza ambos comandos403 **antes de adquirir token o llamar fetch**. No se mezcla
la identidad institucional con laboratorio. Los formularios actuales siguen
bloqueados para escritura institucional.

No existe endpoint institucional de historial: no se añadió `/audit` ficticio.
Se preparó `history.sql` para observador independiente, con eventos/versiones/hash
del reporte exacto. Un historial visible desde React requiere después un contrato
HTTP autorizado; no se presenta como disponible hoy.

## Preparación, inventario y limpieza

Procedimiento revisable: `scripts/sql/bloque8/README.md`; script único
`draft-trial.sql` con acciones PREPARE/INSPECT/CLEANUP y consulta `history.sql`.
Manifiesto SHA-256 LF y comprobador de archivos `verify-plan.mjs`; ninguno ejecutado
contra SQL. No se reusa B6 REVERSE para resultados nuevos.

Siete padres `b8-20261028-r01-*`: usuario, dependencia, ficha positiva, ficha
negativa, actividad, asignación read y asignación edit. El oid real no está fijado,
capturado ni escrito en este bloque: se suministrará privadamente tras validación
backend real y coincidencia exacta. No se puede adoptar un usuario preexistente.

Inventarios exactos: PARENTS7; CREATED10 (reporte1/auditoría1/idempotencia1);
UPDATED12 (mismo reporte1/auditoría2/idempotencia2). Los IDs de resultados los genera
el servidor y se relacionan mediante recibo, actividad/periodo/actor, no por un
prefijo supuesto. PREPARE es no-op solo para los mismos siete padres sin resultados;
no reparar etapas parciales ni repetirlo tras un resultado incierto.

`b8-inventory.mjs` valida snapshots de las ocho tablas normalizados a los contratos
existentes, incluida la cadena before/after y el resultado histórico de idempotencia.
Su manifiesto canónico no incluye oid/tenant personales en el material de evidencia.
Rechaza filas extra, contenido distinto, cambios de RV, falta de campos, reservas
incompletas, otra identidad o manifiesto ajeno con error genérico sanitizado.

El SQL exige administrador existente separado, destino exacto/Shared Memory,
0001 sin0002, aprobación explícita y host detenido para DML. SERIALIZABLE, locks,
conteos y comparaciones exactas; rollback ante discrepancias. CLEANUP requiere
hash SQL de INSPECT obtenido previamente en **otra conexión**, aprobación de borrar
exclusivamente auditoría sintética y recibos originales. Hash SQL UTF-16LE y hash
canónico JS UTF-8 son distintos y no se intercambian. Se conserva evidencia antes
de borrar. Orden FK: idempotencia → auditoría → reporte → asignaciones → actividad
→ fichas → dependencia → usuario. Admite limpieza7/10/12 según etapa exacta; sobre
base vacía es no-op. Inventario inesperado: detenerse y conservar, sin improvisar.

Tras limpiar, preflight independiente B7 verifica ocho tablas vacías e historial/
catálogo originales. PAIPOC_Test no recibe DELETE ni permisos adicionales.

## Pruebas y límites de evidencia

**171 pruebas dirigidas aprobadas**: B8, HTTP reportes, autorización, cliente
institucional, repositorios SQL de escritura y SqlUnitOfWork simulados. Incluyen
doble clic/idempotencia, modificación y RV, replays históricos, rollback de todo
si falla auditoría/idempotencia, datos inválidos/protegidos, otro ámbito/identidad,
caducidad, no activación, recepción de claves/cuerpos inmutables y rechazo de
limpieza discrepante. La prueba cliente confirma cero llamadas a token/red en
POST/PATCH reales bloqueados. Manifiesto verificado: planHashMatches/guardNotWired.

La recomposición usa servicios nuevos sobre memory retenida: prueba recuperación
del contrato y replays, **no un reinicio real de proceso ni persistencia SQL**.
No se abrió conexión SQL ni se repitieron preflights, migraciones, respaldos,
fixtures o pruebas Entra. No se revalidó el estado actual de pai_poc_dev en B8;
la última integridad real pertenece al cierre de B7. SQL nuevo solo tiene revisión
estática/estructural; su sintaxis/comportamiento contra motor queda pendiente.

TypeScript, compilaciones API/React, contratos y fronteras correctos. El plan React
no importado no cambia el bundle funcional; advertencia conocida >500 kB. Diff check
correcto. Se conserva el trabajo previo; sin staging/commit/push/merge/despliegue.

## Autorizaciones y condiciones para el ensayo real posterior

1. Revisar/autorizar los scripts y validar su ejecución en motor aislado antes de
   pai_poc_dev; confirmar manifiestos, 0001, inventario vacío y concurrencia B7.
2. Autorizar siete padres temporales con tid/oid real validado y canal privado B7,
   usando administrador separado. No crear asignaciones permanentes.
3. Autorizar wiring del guard y cliente/proxy de escritura **acotados al ensayo**,
   conservando default solo lectura/denegación y aislamiento de laboratorio.
4. Autorizar POST y PATCH específicos, recuperación/replays deliberados de las
   claves originales y prueba de versión obsoleta sin nuevas filas. No repetir
   automáticamente ante respuesta ambigua ni cambiar claves para eludirla.
5. Verificar commit por conexión nueva, historial y snapshots completos; reiniciar
   host ya compilado y recuperar mismo borrador/V2 por GET, sin otro POST ni semillas
   memory. Mantener ventana/identidad vigentes; no renovar asignaciones por UPDATE.
6. Autorizar limpieza selectiva7/10/12 según resultado, incluida únicamente auditoría
   sintética respaldada por evidencia/hash; comprobar integridad final independiente.

Nada autoriza envío, almacenamiento documental, metas, 0002, cambios Entra/permisos
o publicación. **Preparación B8 completada; ejecución institucional real pendiente.**
