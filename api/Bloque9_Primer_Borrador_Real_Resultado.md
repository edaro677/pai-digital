# Bloque 9 — primer borrador institucional real: resultados y continuidad

## Estado definitivo — 10 de diciembre de 2026, cierre posterior

**B9 VALIDADO.** Recorrido real React → access token FUMC validado → API bajo PAIPOC_Test → SqlUnitOfWork → PAIPOC/pai_poc_dev, con Shared Memory, loopback y sql-local temporal. POST201 de contexto, PATCH200, replay de actualización200 y versión obsoleta409. No se repitió el replay de creación ya validado anteriormente. Ninguna operación de resultado ambiguo se repitió.

INSPECT UPDATED e historial, desde conexiones SQL independientes con el host detenido, confirmaron exactamente12 filas: siete padres, un reporte, dos auditorías y dos idempotencias. Narración modificada Unicode y cantidad DecimalText9007199254740993.000200 conservadas, versiones de creación/modificación distintas y snapshots originales comprobados. La comparación de huella exacta antes/después del replay y del409 confirmó ausencia de cambios y duplicados.

La API se reinició dos veces conservando la ventana original. React recuperó el mismo reporte mediante GET200; el usuario confirmó cantidad, narración y versión rv1:0000000000015034. Negativas reales: ficha, actividades, reportes y reporte fuera de alcance404; candidatos200 con cero filas. Health200 y401 sin Bearer/inválido ya comprobados. No hay fallback a memoria en las rutas observadas. La auditoría se verificó por SQL; no se afirma que exista un endpoint institucional de historial.

**Cierre real:** INDEPENDENT_PRECLEANUP12, REPLAY_CONFLICT_INVENTORY_UNCHANGED12, INDEPENDENT_AUDIT_IDEMPOTENCY_HISTORY2, CLEANUP12 y FINAL_INTEGRITY_CONFIRMED0 satisfactorios. pai_poc_dev ONLINE, ocho tablas vacías, historial0001 y catálogo original íntegros, sin solicitudes/transacciones incompatibles en el preflight final. Guard/configuración temporal retirados al salir del host; observador, captura, Vite y Azurite propios cerrados. No0002, cambios de permisos/Entra/configuración del motor ni publicación.

Corrección adicional de coordinación: admisión lectora acotada a tres comprobaciones, con dos pausas máximas de20s, únicamente cuando una lectura válida demuestra presupuesto insuficiente. No reintenta errores SQL nativos, timeouts ni DML ambiguo; no reduce umbrales ni amplía la ventana. El checkpoint UPDATED verifica ambos historiales antes de avanzar; los reinicios y el cierre exigen la misma huella independiente. La desconexión de React se recuperó mediante Reconectar/lecturas200 y apertura del borrador existente, sin segundo POST.

Calidad de este cierre:11/11 pruebas dirigidas del coordinador, TypeScript/compilaciones API y React, contratos y fronteras correctos. Se conserva la validación previa de60 pruebas dirigidas; no se suma como pruebas nuevas ni se repite la suite general. Aviso conocido de bundle React557kB. Preparación posterior: [Bloque10](Bloque10_Integracion_Progreso_Preparacion.md), sin activación SQL ni envío.

Git: rama feature/arquitectura-persistencia-pai, HEAD c7172e5606e848a3ddfecfc23db72c1e4bc56a40. Los122 pendientes anteriores se preservan; se añade únicamente el documento B10 a ese inventario. Staging0. Propuesta sin ejecutar: `feat(pai): integrar lectura institucional y borradores SQL controlados`. Incluir código, pruebas, scripts/manifiestos y documentación revisables; excluir .test-tmp, .local-build, dist, node_modules, logs, respaldos, perfiles y configuración local. No se guardaron tokens ni object IDs en documentación/Git.

## Corte anterior, superado por el cierre definitivo anterior

**B9 NO VALIDADO COMPLETAMENTE.** POST/replay201 y lecturas200 reales desde React con Entra/PAIPOC_Test/SqlUnitOfWork. Inspección SQL independiente confirmó commit, un reporte, una auditoría y una idempotencia, valores/Unicode/versión inicial y siete padres sin cambios desde la creación autenticada. La captura de reanudación no se completó y la ventana original venció; no se amplió. No se ejecutaron PATCH,409 obsoleto real ni GET autenticado tras reiniciar API.

**Estado final:** limpieza selectiva de diez filas confirmada; pai_poc_dev ONLINE, ocho tablas vacías, solo0001, catálogo/manifiestos intactos y cero transacciones incompatibles en el preflight final. Procesos propios cerrados y cero listeners5173/5174/7071/10000–10002. No0002, cambios de permisos/Entra/configuración del motor, staging ni publicación. Los estados «en curso» y «registros conservados» de las notas anteriores quedan superados por este cierre.

Guard OS B9 ahora asíncrono/serializado sin caché, diagnóstico nativo numérico saneado y coordinación que conserva contexto ante fallos lectores sin reintentar DML ambiguo; reanudación conserva la versión original.60 pruebas dirigidas finales, TypeScript/compilaciones API/React, contratos/fronteras y diff check correctos. Rama feature/arquitectura-persistencia-pai, HEAD c7172e5606e848a3ddfecfc23db72c1e4bc56a40;122 archivos pendientes preservados, staging0. Propuesta de commit al final, no ejecutada. Falta una captura Microsoft vigente y completar PATCH/reinicio/negativas, sin nueva autorización de escritura adicional.

## Historial conservado

Fechas: 2026-10-28/29. Rama `feature/arquitectura-persistencia-pai`.

## Resultado del corte histórico 28/29 de octubre

**BLOQUE 9 NO VALIDADO.** Se localizó una espera real RESOURCE_SEMAPHORE en la
sentencia de generación JSON del catálogo R1 (líneas194–212), antes de HASHBYTES.
Por la instrucción de detenerse ante contención real del motor, no se reanudan
escrituras. No se modificaron timeouts, configuración, permisos ni artefactos0001.

El primer POST institucional y su replay devolvieron201; SQL independiente verificó
reporte, auditoría e idempotencia. Sus diez filas se limpiaron selectivamente.
Estado final: ocho tablas vacías, solo0001, catálogo verificado, sin transacciones
incompatibles. PATCH y GET tras reiniciar la API no se completaron.

## SQL aislado realmente ejecutado

Base fija `pai_poc_b9_draft_test`, inexistente antes de crear; propietario aleatorio
en propiedad de base, identidad administrativa ya autorizada, PAIPOC/Shared Memory.
0001 original/manifiestos verificados, sin 0002 ni acceso a pai_poc_dev desde el arnés.

- PREPARE idempotente: exactamente siete padres.
- Controladores y repositorios SQL existentes: creación, replay y diez filas;
  actualización, replay y doce filas. Un reporte, dos auditorías y dos idempotencias.
- Versiones diferentes, rechazo 409 de versión obsoleta; DecimalText y Unicode
  conservados. Recibos y snapshots completos comprobados por INSPECT.
- Recuperación desde otro proceso Node/conexión y replay histórico V1 frente a V2.
- Error terminal tras UPDATE real: rollback comprobado por lectura de V2 original.
- Colisión rechazada sin sobrescribir. Fila sintética extra impidió CLEANUP y se
  conservó; hash incorrecto también rechazado (SQL 52811/52819).
- CLEANUP exacto, cero filas. Conexiones cerradas; DB_ID/fecha/propietario comprobados
  antes de DROP exclusivamente de la base creada. Eliminación confirmada.

Identidad de prueba y verificador Entra fueron dobles **solo en esa base aislada**.
Esto valida SQL/procedimientos; no acredita autenticación institucional ni React.

## Primer preflight de pai_poc_dev (histórico)

Una ejecución; conexión nativa SqlClient, administrador preexistente separado de
PAIPOC_Test, sin cambios de configuración ni permisos.

| Comprobación | Resultado observado |
|---|---|
| Manifiestos 0001/r1 | Coinciden |
| Puerto 7071 | Libre |
| Conexión | 40,76 ms |
| Destino | PAIPOC/pai_poc_dev, ONLINE, Shared Memory |
| Identidad observadora | Administrador separado confirmado |
| Memoria | physicalLow=true admitido como advertencia previamente autorizada; virtualLow=false |
| Interferencias | Cero solicitudes ajenas y transacciones de usuario |
| Ocho tablas originales | Todas vacías |
| Historial | Únicamente 0001_initial |
| Catálogo/verificador r1 | **Timeout SQL -2 a los 10027,15 ms** |
| Cierre | Conexión cerrada; writes=0 |

Punto exacto: CATALOG_VERIFIER_R1, al ejecutar sin cambios
`api/migrations/verifiers/0001_initial/r1/verify.sql` desde el preflight B7.
No se demuestra la causa del timeout ni se atribuye a memoria o pooling. Se conservó
el límite original de consulta 10 s. No se repitió la comprobación ni se eludió.
**La huella de catálogo actual no está confirmada.**

## Implementación temporal preparada

Se reutilizan ReportService, reportes HTTP, SqlReportRepository, Audit/Idempotency y
SqlUnitOfWork sin modificar sus contratos o implementaciones. No usa SqlProgressRepository.

- `localDraftTrial.ts`/`queries.ts`: B9 explícito y excluyente con otros ensayos;
  identidad/JWT original, ventana UTC <=1h, host real PAIPOC_Test, OS/loopback,
  sql-local y asignaciones exactas. Denegación normal conservada. Solo crear,
  consultar y modificar el borrador fijado; sin envío, evidencias o nuevas fichas.
  Observación técnica sin cuerpos, identificadores personales ni tokens.
- `b9-draft-session.ps1`: canal privado B7 reutilizado, ACL de pipe exacta y SID del
  cliente comprobado. Preflight restringido antes de insertar padres; host detenido
  durante PREPARE; INSPECT desde nueva conexión; historial observador; reinicio y
  CLEANUP con digest independiente, sin repetir escrituras ambiguas.
- Cliente React normal: solo lectura. Cliente temporal distinto, habilitado solo
  en desarrollo/origen local5173 después de negociar el guard real. POST/PATCH
  limitados al contenido/actividad/claves del ensayo y al reporte vinculado por
  servidor. Marca en memoria, sin capability inferida de parámetros HTTP.
- Formulario existente/MutationJournal: claves originales, carga explícita de valores
  sintéticos, edición/replay y prueba deliberada de versión obsoleta. No reintentos
  automáticos; recibo inválido de escritura queda como resultado ambiguo.
- Proxy normal: GET. Opt-in B9 temporal limita método/ruta/origen/tamaño y PATCH
  al ID ligado mediante respuesta real del guard. Backend conserva comprobaciones.

No se activaron variables permanentes, host, cliente de escritura ni captura FUMC.
Los comentarios originales de preparación B8 son históricos; autorización B9 y
estado vigente se distinguen en su README.

## Matriz institucional pendiente

| Evidencia requerida | Estado B9 en pai_poc_dev |
|---|---|
| Guard positivo con identidad FUMC | Validado: cliente B9, consultas autorizadas HTTP200 |
| PREPARE / inventario7 | OK; siete padres confirmados independientemente |
| POST y replay / inventario10 | Ambos HTTP201; INSPECT10/historial/hash completos y limpieza confirmados |
| PATCH y replay / inventario12 | No ejecutado |
| Auditoría/idempotencia independientes | Creación institucional: un evento y una idempotencia completada verificados |
| Versión obsoleta | SQL aislado y dobles; no HTTP institucional B9 |
| GET tras reiniciar API | Pendiente |
| Negativas de seguridad B9 | Dobles; no nueva ejecución institucional |
| Limpieza dev | Primer ensayo: diez filas verificadas y eliminadas; integridad vacía confirmada |
| Catálogo final dev | R1 terminó verified en observación final; contención de recursos impide reanudar |

## Calidad y estado Git

190 pruebas dirigidas aprobadas: guard, borradores, HTTP, autorización, repositorios,
UnitOfWork, idempotencia, rollback, cliente/proxy, diario de mutaciones y coordinador.
Pruebas SQL reales aisladas descritas arriba, diferenciadas de dobles.
TypeScript/compilación API y React, contratos, fronteras y diff check verificados.
Advertencia conocida de bundle React >500 kB; no impide compilar.

Archivos B9: coordinador, arneses `b9-isolated.ps1`/`b9-isolated-worker.mjs`, pruebas
B9, composición/guard, cliente institucional y formulario existentes, proxy/Vite,
verificador/manifiesto/guard de destino B8 y documentación. Repositorios, ODBC,
SqlSession, SqlUnitOfWork, Entra, permisos y 0001/0002 sin cambios por B9.
Se conserva el trabajo acumulado anterior; staging vacío, sin commit/push/merge.

## Siguiente acción

Reanudar el preflight bajo la autorización vigente cuando el catálogo pueda
verificarse correctamente. Solo después: captura FUMC vigente, consola restringida,
PREPARE7, POST/PATCH reales y verificación independiente, reinicio/GET y limpieza
exacta. No declarar primer guardado real ni habilitar envío institucional.

## Reanudación: diagnóstico puntual del catálogo (2026-10-28)

La comprobación original, sin editar verify.sql ni sus hashes, terminó correctamente
con una conexión SqlClient observada por otra conexión nativa independiente.
Resultado original: verified; lectura/cierre de resultados 360,56 ms (incluye sondeo
cliente de 300 ms). Única muestra: sentencia de comparación de columnas, sin espera
activa ni blocking_session_id; grant 1056 KB concedido, sin espera de grant observada.
No se deduce causalidad de last_wait_type=MEMORY_ALLOCATION_EXT.

Una segunda ejecución diagnóstica insertó solo marcadores SELECT de etapa y reloj
servidor. Al retirar los marcadores, todas las sentencias originales coinciden
exactamente; mismo resultado verified. Etapas servidor: tabla de columnas 6,769 ms,
restricciones básicas 8,720 ms, generación JSON de catálogo 21,301 ms, contraste
historial/hash 1,002 ms; otras etapas por debajo de la resolución de reloj observada.
No hubo bloqueo ni espera activa en las muestras. Los contadores writes de DMV
incluyen actividad interna de las tablas variables del verificador, no DML funcional.

Preflight B7 completo posterior OK sin modificación: conexión 23,91 ms, catálogo
19,70 ms, target ONLINE/Shared Memory, ocho tablas vacías, únicamente0001,
manifiestos/huella correctos, cero interferencias, physicalLow=false/virtualLow=false.
La causa histórica de -2 NO quedó determinada ni reproducida. No se requiere ni se
aplicó un workaround al verificador. Verificador/manifiestos 0001 originales intactos;
no se cambian configuración, aislamiento, timeouts o permisos. El mismo archivo R1
(ba5087bc5770d926f51d8131e8d9df2217f7e4fc20cc5cd75b9aba33104851c0) fue
usado en aislado y dev; solo difieren destino, catálogo almacenado de su propia base
y sus parámetros de contexto, no controles.

Diagnóstico nuevo diagnose-catalog.ps1 y dos pruebas: equivalencia exacta de todas las
sentencias tras retirar marcadores, manifiesto y ejecución CheckOnly sin conexión.
Se corrigió únicamente la carga explícita del módulo Utility estándar del PSHOME
actual para que el diagnóstico local funcione también iniciado desde Node.
Siete pruebas dirigidas del diagnóstico/coordinador/preflight pasaron. No se repitió
la suite general. Se reanuda B9 desde captura institucional vigente; no está validado
hasta terminar las escrituras HTTP, reinicio, verificación y limpieza reales.

## Ensayo institucional iniciado y recuperación (2026-10-28/29)

Después del preflight satisfactorio, captura FUMC real validada, sin tokens/oid en
archivos o salida. Host PAIPOC_Test confirmó dos veces preflight OK (una lectura
antes de PREPARE y otra antes de iniciar Core Tools): token Windows no administrativo,
identidad SQL restringida, Shared Memory. PREPARE=7 e INSPECT independiente=7.
Health200; fichas/ficha negativa/reporte sin Bearer e inválido401 (seis pruebas).
React obtuvo listado/detalle/actividades/reportes200 mediante el cliente institucional
B9. El usuario guardó el borrador y repitió deliberadamente la solicitud original.
Proxy real B9_DRAFT_HTTP: POST201 y replay201; GET del reporte200. El usuario confirmó
el mensaje de replay, sin duplicar. No se ejecutó PATCH antes de la revisión SQL.

El observador falló en Read-B9Versions con RECEIPTS_NOT_CONFIRMED. Causa demostrada,
acotada al arnés: convertir directamente la columna timestamp mediante
CONVERT(varchar(16),RV,2) produjo ocho caracteres binarios, no dieciséis dígitos hex.
La versión calculada resultaba de longitud12 con prefijo; la versión histórica de
AfterJson sí era canónica. Lectura real de RV como byte[8] y BitConverter hexadecimal
produjo rv1:16hex y coincidió exactamente con el snapshot de creación. Se corrigió
solo el lector PowerShell, sin modificar repositorios, esquemas ni códigos HTTP.
Regresión local verifica byte[8], ceros iniciales y rechazo de texto/longitud incorrecta.

El coordinador cerró su contexto al fallar, sin repetir POST ni eliminar datos.
El usuario confirmó Core Tools detenido; 7071 libre comprobado posteriormente.
La ventana original había expirado (-1053 min en la comprobación del 29); no se
extiende ni se actualiza ningún padre. Se prepara recuperación explícita:
identidad Entra nueva debe coincidir con el oid/tenant originales, ventanas de las
dos asignaciones idénticas originales, INSPECT CREATED10 e historial exactos,
limpieza con su digest desde otra conexión y preflight vacío. Solo después se
podrá preparar de nuevo el ensayo en una ventana fresca ya validada. Ningún POST
se repite automáticamente. Discrepancia retiene datos y detiene.

Un primer preflight de recuperación volvió a devolver -2 antes de captura o DML,
etapa inicial sin sentencia localizada. El diagnóstico lector existente verificó
R1 original en373,49 ms sin espera activa ni bloqueador. Ejecución separada exacta
B9: catálogo121,67 ms, concurrencia449,11 ms, memoria4,57 ms, ambas flagslow=false.
La siguiente entrada del coordinador pasó catálogo/concurrencia/memoria y quedó
esperando captura. No hay prueba de la causa histórica ni se atribuye a pooling,
memoria o motor. Se añadieron etiquetas de etapa al lector de contexto/catálogo
para localizar un próximo fallo, sin cambiar consultas o sus límites.

Se recuperó acceso a herramientas tras una revisión automática fallida por falta
de créditos: aquella llamada no se ejecutó. No se eludió la revisión ni se hicieron
operaciones SQL durante ese bloqueo. Nueve pruebas dirigidas actuales aprobadas;
190 previas permanecen como evidencia anterior, no se repitió la batería general.

Existe otro Vite de panel-compras en ::1:5173; no se modifica ni detiene por cuenta
propia. PAI B9 está en127.0.0.1:5173. Se solicita cerrar temporalmente el Vite ajeno
para evitar que localhost dirija al proyecto equivocado. No se cambia Entra ni el
origen registrado para solucionar esa colisión.

## Cierre selectivo de la primera creación (2026-10-29)

La nueva captura Entra coincidió con el vínculo original: RESUME_CREATED_INSPECT=10
confirmó el inventario completo, incluidos reporte, auditoría e idempotencia. El
lector histórico se detuvo antes de cualquier DML con SQL52822. Se comprobó mediante
SELECT que el patrón NVARCHAR rechazaba el UUID ASCII válido y el patrón VARCHAR
no lo rechazaba. history.sql ahora exige conversión ASCII con igualdad binaria de
ida y vuelta, longitud <=64 y primer carácter alfanumérico antes del patrón VARCHAR.
No amplía los IDs aceptados; rechaza Unicode convertido, rutas, espacios y exceso
de longitud. Consulta histórica real=1 y siete casos técnicos de identificador OK,
solo lectura. SHA-256 B8 actualizado; 0001/manifiestos R1 no modificados.

El contexto fallido se descartó. Para limpieza administrativa únicamente se
reconstruyeron en memoria los parámetros originales de las mismas filas que acababan
de coincidir con Entra; no se usó esa reconstrucción para autenticar HTTP ni extender
la ventana. Se reutilizaron Read-B9ExistingBinding, INSPECT CREATED y CLEANUP B8
existentes: INDEPENDENT_AUDIT_IDEMPOTENCY_HISTORY=1, RECOVERY_CREATED_INVENTORY=10,
RECOVERY_CREATED_CLEANUP=10, RECOVERY_FINAL_EMPTY_INTEGRITY=OK. Hash y conteos
sanitizados preservados antes de borrar; sin oid/token/credencial en evidencia.

Primera creación duradera y replay institucionales demostrados, incluso después
de detener el host y transcurrir la ventana. No demuestra PATCH ni GET después de
reiniciar la API. Ocho tablas vacías, solo0001 y catálogo intacto confirmados desde
conexión nueva tras limpiar. No se modificaron datos ajenos ni asignaciones vigentes.
La instancia de Vite ajena fue detenida por el usuario; solo PAI queda en5173.

Para completar B9, preflight vacío nuevo=OK y captura vigente solicitada para una
nueva ventana. No se repite automáticamente el POST previo: sus resultados están
confirmados y sus filas eliminadas; el próximo guardado será deliberado por React.
Se añadió comprobador de alcance GET fijo al cliente B9 autenticado; no maneja tokens
ni permite nuevas rutas de escritura. 28 pruebas dirigidas actuales y build React/
TypeScript correctos; advertencia conocida bundle >500kB. El backend no se recompila
ni modifica en caliente. B9 sigue incompleto hasta actualizar/reiniciar/verificar/
limpiar el recorrido completo.

## Evidencia definitiva de la espera y detención (2026-10-29)

El siguiente arranque restringido volvió a verificar Windows/SQL/Test/Shared Memory,
pero el observador se detuvo con sqlNumber=-2 exactamente en CATALOG_VERIFIER_R1,
antes de PREPARE: prepared=false y ambiguous=false. No se insertaron nuevos padres.
El fallo del canal mostrado después en PAIPOC_Test fue consecuencia del cierre del
observador, no un fallo de sus permisos. No se volvió a pedir autenticación ni se
repitió un POST.

Lecturas acotadas del motor: 1380MB físicos disponibles de16053MB; systemLow=false,
physicalLow=false, virtualLow=false. Sin errores802/17300 en los últimos30min; esos
eventos antiguos no prueban la causa actual. Una lectura instantánea no mostró
esperas, por lo que se instrumentó la ejecución que falla, no se sustituyó.

Se agregó b9-catalog-watch.ps1: segundo proceso/conexión SqlClient observador del
SPID exacto. Assert-B9Catalog conserva Invoke-B7Sql síncrono y CommandTimeout=10,
SQL/manifiesto R1 originales y SERIALIZABLE. El observador solo devuelve campos
DMV técnicos; no texto SQL de otras sesiones, identidades, parámetros ni datos.
Muestreo acotado, conexión cerrada y archivos de control propios eliminados.

La ejecución observada reprodujo la contención, aunque acabó en verified al límite:

| Campo observado durante la suspensión | Valor |
|---|---|
| Operación | SELECT @Catalog: ocho subconsultas de metadatos FOR JSON |
| Artefacto/líneas | verifiers/0001_initial/r1/verify.sql,194–212 |
| Estado | suspended |
| Espera activa | RESOURCE_SEMAPHORE |
| Memoria solicitada | 24792KB |
| Memoria mínima requerida | 8832KB |
| Memoria concedida durante la espera | NULL |
| Última espera muestreada | 9338ms |
| Tiempo SQL en esa muestra | 9368ms |
| CPU SQL | 19ms, sin crecimiento durante la espera |
| Lecturas lógicas | 3206, sin crecimiento durante la espera |
| blocking_session_id | 0 |
| Resultado de esa ejecución | verified |

Queda demostrada una espera real por concesión de memoria de ejecución en SQL
Server, durante generación de catálogo; no bloqueo por sesión ni cálculo de hash
ni procesamiento cliente. Esta espera consume prácticamente el límite10s y explica
el riesgo de agotarlo. No se afirma que cada timeout histórico tuviera idéntica
causa, ni que baste aumentar RAM física: no se determinó la política/carga interna
que dejó la concesión sin disponibilidad. Las flags low=false no excluyen esta
contención de memoria de trabajo.

No se aplican hints, cambios de aislamiento, fragmentación del verificador ni
configuración para esconderla. Conforme a la orden, se detienen nuevas escrituras
ante este problema real de recursos. Requiere revisión/intervención autorizada de
los recursos del motor antes de volver al ensayo institucional, no otra ronda de
inicios de sesión.

Cierre lector final: PAIPOC/pai_poc_dev ONLINE/Shared Memory, ocho conteos0, historial
solo0001; catálogo inmediatamente anterior verified, sin cambios DDL posteriores.
Detector B7 confirmó cero solicitudes/transacciones incompatibles. Conexiones del
ensayo cerradas y configuración privada descartada. Vite PAI/Azurite propios detenidos
verificando sus PID/ejecutable/comando; el Vite ajeno fue cerrado por su usuario,
no por herramientas. Cero listeners del ensayo en5173/5174/7071/10000–10002.

Estado funcional: POST/replay/GET de creación, auditoría e idempotencia y limpieza
selectiva reales demostrados. PATCH, replay de actualización, conflicto HTTP B9 y
GET tras reinicio permanecen pendientes. Concurrencia/negativas no ejecutadas con
identidad real se mantienen diferenciadas de dobles y SQL aislado. **No validar B9.**

### Validaciones y Git al cerrar esta intervención

29 pruebas dirigidas finales aprobadas (sin repetir la suite general). TypeScript
API sin emisión, contratos y fronteras correctos; React TypeScript/build correctos
tras el comprobador GET B9, con advertencia conocida >500kB. git diff --check correcto.
Rama feature/arquitectura-persistencia-pai, HEAD
c7172e5606e848a3ddfecfc23db72c1e4bc56a40;110 archivos pendientes acumulados,
staging0. Ningún artefacto api/migrations modificado. Sin commit/push/merge/despliegue.

## Reanudación del desarrollo — 2026-12-10 (en curso)

Estado recuperado: rama feature/arquitectura-persistencia-pai y HEAD c7172e5606e848a3ddfecfc23db72c1e4bc56a40 coinciden;110 pendientes iniciales, staging0, todos preservados. No se encontraron informes posteriores a octubre que acrediten B9 validado. B7 cerrado, B8 preparado/ensayo aislado aprobado; B9 conserva POST/replay201 y limpieza10 reales, pero faltan PATCH y GET tras reinicio. No se repiten esos ensayos aislados ni respaldos.

PAIPOC estaba detenida. El token Windows estándar no pudo iniciarla; el usuario la inició con permisos del servicio, sin cambios de configuración. Diagnóstico lector actual reprodujo RESOURCE_SEMAPHORE en generación JSON R1: mínimo8832KB requerido y7560KB disponibles; espera9257ms y CPU586ms al aproximarse a10s. No nuevas escrituras.

Se implementó r1-catalog-execution.ps1 fuera de api/migrations. Acepta solo el SHA original exacto R1, materializa secuencialmente sus ocho expresiones originales y recompone los arrays con JSON_QUERY (evita doble escape). El resto de guardas/comparaciones, SERIALIZABLE, transacción y errores se conserva textualmente. Migración0001/manifiestos originales intactos; timeout10s y configuración SQL sin cambios. R1 completo secuencial verified en495,84ms, catálogo70838bytes, SHA822fb17b1d66a55e97217c30829d045b03de808d890972078f35f45516764720 igual al almacenado por el original. Comparación real original/secuencial en la misma transacción lectora confirmó igualdad binaria y hash (2798,78ms); otra prueba derivada sin tablas funcionales confirmó Unicode/comillas/arrays vacíos/nulos/booleanos.

Wiring acotado en preflight B7 utilizado por B9 y Assert-B9Catalog. Una ejecución completa confirmó ocho tablas vacías/solo0001/catálogo y cero interferencias en402,69ms para R1. Compilaciones API/React, contratos/fronteras y57 pruebas dirigidas correctos, sin suite general. Consola restringida preparada por mecanismo seguro nuevo que reutiliza el host B9; contraseña solo SecureString en consola del usuario, sin almacenamiento.

Captura FUMC vigente y preflight PAIPOC_Test correctos; el observador volvió a -2 antes de PREPARE, prepared=false/ambiguous=false. No padres, POST ni PATCH nuevos. La ejecución secuencial reduce reserva conjunta, pero la presión real del motor sigue intermitente: presupuesto osciló desde más de1GB hasta pocosMB, a veces con low=false. Se añadió admisión lectora de memoria de consulta, por el pool real de @@SPID (group2/pool2 confirmado), comprobando regular>=24792KB (mayor petición observada) y small>=1024KB (mínimo vigente). No se confunde falta de presupuesto con simple flaglow ni se concede acceso por ella; si falta, se detiene antes de identidad/escritura. Regresión rechaza pools mezclados/duplicados/ausentes, valores no numéricos y presupuestos insuficientes. Se ajustó la observación para leer requests sin join pesado y mapear fuentes secuenciales; no altera contratos/repositorios/SQLSession/UoW.

Preflights que pasaron en438–440ms alternaron con QUERY_MEMORY_BUDGET insuficiente (pool propio16960KB). Se solicitó al usuario liberar memoria cerrando aplicaciones ajenas tras guardar trabajo; ninguna fue cerrada por herramientas. No se pide otra autenticación hasta comprobar presupuesto estable. No0002, permisos/Entra, envío, staging, commit/push/merge/despliegue. El resultado final de B9 queda pendiente de las verificaciones reales de esta intervención.

### Actualización de ejecución — 2026-12-10: GET B9 rechazado antes del callback

La coordinación nueva completó preflight restringido, catálogo posterior, captura FUMC privada, PREPARE7 e INSPECT7 independiente, y host PAIPOC_Test con Shared Memory/no privilegios administrativos. Health200 y GET sin Bearer/inválido401. React recibió500 en fichas.list; Core Tools emitió ATOMIC_REJECTED sin UOW_ENTER en11822ms/13014ms. No hubo POST ni PATCH nuevos. Esos registros no identifican todavía LOAD/CONNECT/BEGIN como causa individual.

El usuario detuvo Core Tools. El observador conservó los parámetros originales: INDEPENDENT_PRECLEANUP7, CLEANUP7 y FINAL_INTEGRITY_CONFIRMED0 correctos. No se improvisó limpieza ni se dejaron padres de ese intento. Historial0001/catálogo e inventario vacío verificados por el procedimiento existente.

Nueva comprobación localizada check-b9-sql-session.mjs: SELECT por LocalOdbcTransport/SqlSessionRunner con finalización rollback obligatoria y diagnóstico técnico seguro. Ejecución real bajo PAIPOC_Test: LOAD57,61ms, CONNECT36,54ms, BEGIN10,23ms, QUERY2,59ms, ROLLBACK1,39ms y CLOSE0,50ms; identidad/destino/Shared Memory/no privilegios correctos, commits0/writes0. El500 de Core Tools no se reprodujo en esta sesión independiente; no se atribuye a permisos, pooling o memoria por inferencia.

Composición SQL admite un sink de trazas existente del transporte; únicamente la composición B9 validada y la fábrica predeterminada lo activan, con etapa, duración, estado, categoría y código ya saneados. Sin cambios en ODBC/SqlSession/SqlUnitOfWork/repositorios, tiempos de espera o autenticación. Cuatro pruebas de la comprobación y una de fallo BEGIN simulado garantizan rollback/cierre/sin commit y ausencia de mensajes originales. TypeScript, contratos y fronteras correctos;17 pruebas de coordinación/preflight/diagnóstico y38 de composición/guard/cliente aprobadas. No suite general.

B9 permanece NO VALIDADO: pendiente resultado del siguiente arranque instrumentado, POST/PATCH y GET tras reinicio reales. Los resultados históricos de creación no equivalen a cierre integral de B9.

### Cierre de la intervención — 2026-12-10

El arranque instrumentado no alcanzó Core Tools: INITIAL_PREFLIGHT y RESTRICTED_PREFLIGHT_VERIFIED correctos; tras la nueva captura FUMC válida, Assert-B9Catalog agotó10s en QUERY_MEMORY_BUDGET, SqlException/sqlNumber=-2, prepared=false y ambiguous=false. SQL exacto:

```sql
SELECT pool_id,resource_semaphore_id,available_memory_kb
FROM sys.dm_exec_query_resource_semaphores
WHERE pool_id=(SELECT g.pool_id FROM sys.dm_exec_sessions s
JOIN sys.resource_governor_workload_groups g ON g.group_id=s.group_id
WHERE s.session_id=@@SPID);
```

No hubo segundo PREPARE ni nuevo DML. La causa del timeout de esta consulta no fue muestreada; no se afirma que sea la misma espera del JSON ni un defecto de pooling. El fallo previo HTTP500/ATOMIC_REJECTED continúa sin etapa nativa demostrada: la sesión independiente pasó, y la instrumentación nueva no llegó a ejecutarse dentro del host. No se omite el presupuesto ni se aumentan límites para continuar. Se detiene el ensayo por precondición fallida, sin nuevos inicios de sesión solicitados.

Estado de datos final: inventario vacío/solo0001/catálogo confirmado por FINAL_INTEGRITY_CONFIRMED después de CLEANUP7; desde entonces solo comprobación SELECT con rollback y preflights sin PREPARE. No se repitió un catálogo después del último timeout ni se presenta una verificación adicional inexistente. Los siete padres de esta intervención fueron retirados selectivamente; cero borradores/auditorías/idempotencias funcionales nuevos. No se modifica información preexistente.

Cierre de procesos propios: observador terminado, canal privado liberado, Core Tools detenido, Vite/Azurite propios finalizados. PAIPOC se mantiene disponible como la inició el usuario; consola PAIPOC_Test permanece abierta para su uso. Sin0002, permisos/configuración, Entra, envío, staging, commit/push/merge/despliegue. **B9 BLOQUEADO/NO VALIDADO**: pendientes POST/PATCH de este recorrido, replay de actualización, conflicto y GET posterior a reinicio. Próxima acción: resolver el timeout concreto de admisión lectora con recursos estables antes de activar otra ventana de escritura; trazas B9 preparadas para el500 si vuelve a reproducirse.

### Recuperación puntual de QUERY_MEMORY_BUDGET — 2026-12-10

Lectura original observada: consulta combinada finalizó correctamente en347,77ms; no se reprodujo el -2 en esa ejecución. Plan real posterior: Nested Loops/Assert/Stream Aggregate y accesos a catálogo, GrantedMemory=0/SerialRequiredMemory=0. Por tanto NO se atribuye el timeout de QUERY_MEMORY_BUDGET a una concesión de memoria de ese plan; la espera RESOURCE_SEMAPHORE demostrada del JSON R1 es un hallazgo distinto. No se capturó una espera activa que explique el -2 histórico de esta DMV.

Corrección de ejecución del diagnóstico: helper compartido Read-R1QueryMemoryBudget resuelve sesión propia → grupo exacto → pool exacto → dos semáforos, con lecturas separadas sin JOIN y confirmación final de sesión/grupo. Se usa en preflight B7 y Assert-B9Catalog. Identificadores solo enteros validados, sin pool predeterminado; errores/filas ausentes/pool ajeno/cambio de sesión bloquean. Se mantienen presupuesto24792KB/1024KB, restantes barreras y CommandTimeout10s por sentencia. No se cambia motor/permisos/aislamiento, ni se afirma que la simplificación demuestre por sí sola la causa histórica.

La primera validación detectó una incompatibilidad del helper nuevo: session_id SQL smallint llega como System.Int16, no Int32. Corregido el tipo permitido con rango positivo Int16 y regresión específica. Ese rechazo fue local, sin timeout ni escrituras.

Dos preflights completos posteriores al ajuste, con conexiones independientes y cerradas, dieron statusOK:

| Operación (ms) | Primera | Segunda |
|---|---:|---:|
| QUERY_MEMORY_SESSION |4,36|0,69|
| QUERY_MEMORY_GROUP |15,56|0,94|
| QUERY_MEMORY_BUDGET |10,60|2,75|
| QUERY_MEMORY_SESSION_CONFIRM |0,64|0,58|
| CATALOG_VERIFIER_R1 |510,89|33,32|

Ambos confirmaron PAIPOC/pai_poc_dev ONLINE/Shared Memory, administrador separado, ocho tablas vacías, solo0001, manifiestos/huella correctos, flags físicas/virtualesfalse y cero solicitudes/transacciones incompatibles. Pools propios2 con presupuesto regular669864/705432KB y small35256/37128KB; umbrales intactos. Writes0 y conexiones cerradas. No se reejecutó B9, captura Entra, host ni POST/PATCH.

14 pruebas dirigidas aprobadas: equivalencia de fragmentos R1, admisión, mapeo exacto y rechazo de pool ajeno/datos ausentes/cambio/timeout, parser/coordinación B9 y preflight. Fronteras y diff check correctos; no cambios TS de esta recuperación ni suite general. Revisión automática de ejecución inicialmente bloqueada por créditos; reintento por el mismo mecanismo autorizado funcionó, sin eludirla.

Dictamen: **comprobación inicial recuperada en dos ejecuciones completas; causa histórica de esta DMV no determinada**. No garantiza ausencia futura de presión del motor. B9 sigue NO VALIDADO; permanece pendiente reproducir/localizar el500 del host con trazas preparadas y completar PATCH/reinicio/GET. Ante nueva precondición fallida se mantiene la detención, sin reintento automático de escrituras.

## Ejecución y cierre solicitado — 2026-12-10 (en curso)

Primer arranque de esta orden: preflight/captura Entra/PAIPOC_Test/Shared Memory correctos; PREPARE7 e INSPECT7 independientes. Health200, sin Bearer/inválido401; fichas/detalle/actividades200. Carga paralela de reportes devolvió500; Guardar permaneció deshabilitado y NO hubo POST/PATCH. Traza exacta del10dic16:12:48–16:13:18UTC: LOAD/CONNECT/BEGIN correctos, UOW_ENTER y lecturas de usuario/ficha/asignaciones correctas; una QUERY falló en30022ms, SQL_QUERY_FAILED/EREQUEST, rollback también EREQUEST, CLOSE correcto. El número SQL de esa QUERY todavía no estaba proyectado; no se afirma por inferencia que fuera701. Reproducción directa posterior, solo lectora/SERIALIZABLE de asignaciones, actividades y búsqueda de reporte, pasó en9,92/2,99/4,23ms con rollback; eso no valida por sí solo HTTP.

Durante Finish, el observador confirmó SqlException701, prepared=true/ambiguous=false, antes de inspección/DELETE. Windows tenía861MB libres/16GB; luego SQL estuvo en presión e intermitencia. Solo se cerraron Vite/Azurite propios, sin cambiar configuración ni permisos. Recuperación administrativa acotada reconstruyó privadamente el vínculo original desde las filas sintéticas SOLO para limpieza, nunca para autenticar HTTP: reutilizó manifiesto/SQL original, nueva conexión e inspección7 exacta, hash independiente y CLEANUP7; RECOVERY_FINAL_INTEGRITY_CONFIRMED0 correcto. No se dejaron padres ni resultados de este intento y no se requirió inventar identidad o extender asignaciones. Helper temporal ignorado, sin valores personales guardados.

Defecto de ejecución local corregido: B9 invocaba PowerShell síncrono por cada solicitud y React inicia tres lecturas concurrentes; se observó CONNECT3704ms coincidente con otra comprobación. Nuevo assertLocalTrialHostAsync usa el mismo script, argumentos y controles OS/hashes/ascendencia/propietario/listener, timeout10s, sin caché. Cola acotada8 ejecuta un único verificador OS por vez y permite callbacks SQL. B9 espera la aprobación OS y vuelve a comprobar ventana y autorización antes del despacho. Legacy B7/L8E4 mantienen su API síncrona. Este defecto y SQL701 son hallazgos distintos; no se declara que corregirlo elimine la presión del motor.

Diagnóstico B9 amplía únicamente composición confiable: facade por fábrica Request/Transaction registra número/SQLSTATE nativos antes del saneamiento y vuelve a lanzar el mismo error, sin modificar driver compartido, ODBC/SqlSession/UoW/repositorios ni errores HTTP. OPERATION_REJECTED identifica el método fallido sin argumentos. Pruebas con número701 simulado verifican proyección cerrada y rollback/sin commit. Coordinador permite Restart en PARENTS o UPDATED solo con host cerrado e inspección independiente exacta; conserva identidad/ventana/filas originales, sin otro PREPARE. No otorga más permisos ni amplía el ámbito HTTP.

Después de liberar recursos, una admisión falló correctamente por presupuesto7920KB/0KB. Se separó el nombre de etapa QUERY_MEMORY_BUDGET_VALIDATE para no atribuir ese rechazo a SESSION_CONFIRM. El usuario volvió a liberar recursos y otro preflight completo pasó, pero el preflight restringido siguiente falló CONNECT antes de nueva captura/PREPARE. Se identificó además un defecto diagnóstico: mssql/msnodesqlv8 ConnectionError conserva números nativos en code; el filtro de cadenas los descartaba. Corregida la proyección numérica en check-http-sql-identity y su salida sanitizada en launcher; comprobación restringida puntual pendiente, sin host ni Entra.

Calidad hasta aquí:83 pruebas dirigidas de guardas legacy/B8,56 de coordinación/cliente/composición/diagnóstico,5 últimas pruebas de guarda asíncrona/errores nativos y12 de proyección de fallo de repositorio aprobadas (hay solapamiento; no son suma de casos únicos). TypeScript/API, contratos/fronteras y compilación React correctos; advertencia conocida bundle557kB. No suite general.117 cambios iniciales preservados, revisión de patrones de secretos sin hallazgos; temporales/localsettings/build/dist siguen ignorados. Sin0002, configuraciónSQL/Windows/permisos/Entra, envío, staging, commit/push/merge/despliegue.

### Propuesta de respaldo Git (NO ejecutada)

Mensaje propuesto: feat(pai): integrar lectura institucional y borradores SQL controlados

Incluir, tras revisión y autorización posterior: React/cliente institucional y laboratorio aislado ya pendientes; composición/guardas locales B7/B9 y diagnósticos saneados; coordinadores/procedimientos SQL sintéticos y manifiestos correspondientes; pruebas dirigidas y documentos de continuidad/resultados. No declarar en el mensaje B9 validado hasta completar evidencia real.

Excluir .test-tmp (capturas/diagnóstico/recuperación local), .local-build, dist, node_modules, .azurite, logs, respaldos, local.settings.json, perfiles y cualquier configuración privada. git check-ignore confirmó temporales/build/dist/local.settings fuera del versionado. Revisión de los117 archivos iniciales por patrones de JWT/claves privadas/secretos y nombres locales sensibles: sin hallazgos, staging vacío. Conservar todos los cambios acumulados; no se realizó staging, commit, push, merge o despliegue.

### Avance real posterior: creación y ventana vencida (2026-12-10)

Con el guard asíncrono compilado y tras liberar aplicaciones ajenas por el usuario, un arranque nuevo completó PREPARE7/INSPECT7/host restringido. Carga completa React: fichas/detalle/actividades/reportes200. POST real201, GET200 y replay del mismo POST201; la UI confirmó recuperación del resultado original. No se ejecutó PATCH. El control Created alcanzó Read-B9Versions desde otra conexión SQL (reporte/auditoría y versiones canónicas), pero la inspección integral se detuvo en presupuesto7800KB/0KB; no se declara completada la verificación total de diez filas por ese evento.

Host detenido mediante Ctrl+C dirigido solo a la consola de func.exe verificado por SID PAIPOC_Test, ruta/hash y listener127.0.0.1:7071. No se usaron contraseñas ni se ampliaron privilegios. Windows aceptó la interrupción y7071 quedó libre; el usuario confirmó PS. Se mantuvo intacto el borrador201. La ventana original venció mientras faltaba la captura de reanudación; no se modificaron fechas ni asignaciones.

Defecto de coordinación corregido/probado: un fallo de comprobación lectora con prepared=true y ambiguous=false ahora conserva el contexto original en memoria y espera una acción explícita; no reintenta DML ni borra filas. Los resultados ambiguos siguen siendo terminales. Restart exige host cerrado e INSPECT independiente, también en CREATED. Se transmite privadamente la versión original obtenida de auditoría; guard/cliente la restauran para el409 obsoleto sin permitir usar la versión actual y ampliar escrituras.29 pruebas dirigidas de esa reanudación aprobadas; TypeScript/API/React, compilación React, contratos/fronteras y diff check correctos.

La recuperación existente RecoverCreatedAndRestart está esperando captura FUMC para comparar el vínculo original, verificar INSPECT CREATED10 e historial1, limpiar exactamente10, confirmar vacío y solo entonces abrir una ventana nueva. No se amplía la anterior ni se repite una escritura de resultado ambiguo. **Estado actual de datos: borrador creado y registros del ensayo conservados; limpieza pendiente de esa recuperación. B9 todavía NO VALIDADO.**

## Cierre consolidado de esta intervención — 2026-12-10

Resultado real: POST201/replay201 y GET200, sin fallback observado. El500 inicial se reprodujo como QUERY SQL_QUERY_FAILED/EREQUEST en30022ms; su número nativo no se conservó en aquella traza. SQL701 sí quedó demostrado en el observador y hubo presupuesto insuficiente real. Son observaciones distintas, no se atribuye automáticamente todo EREQUEST a701. Se corrigió el bloqueo síncrono del worker y la pérdida de diagnóstico numérico, además del descarte del contexto en comprobaciones lectoras. Las consultas y creación posteriores funcionaron realmente. No se cambiaron timeouts ni configuración de SQL Server.

La reanudación Entra no entregó una identidad validada antes de finalizar y la ventana de las asignaciones expiró. No se prolongó ni se activó un guard vencido. Para cerrar con seguridad, se reconstruyó privadamente el contexto original exclusivamente para inspección/limpieza administrativa, nunca para autenticar HTTP o reactivar permisos. Se añadió una prueba lectora de continuidad: las siete RV padre son anteriores a la versión original del reporte creado mediante JWT válido; el vínculo no cambió después de ese POST. INSPECT CREATED del SQL aprobado verificó exactamente10 filas, contenido/Unicode/versión/relaciones; historial independiente comprobó un evento de creación y una idempotencia completada con resultado histórico original. La comparación con la versión de creación se mantuvo; no hubo PATCH.

Evidencia saneada anterior a la limpieza:7 padres inalterados,1 reporte,1 auditoría,1 idempotencia. SQLInventorySha256=43ff46457029f53b9b372341c00a28a6ca88cf8ec92a1c6b7d0e972757e13db3. El mismo hash independiente se pasó a CLEANUP CREATED, sin SQL de eliminación improvisado. RECOVERY_CLEANUP_CREATED10 y RECOVERY_FINAL_INTEGRITY_CONFIRMED0 correctos: ocho tablas vacías, ONLINE, solo0001/manifiestos/catálogo original y cero solicitudes/transacciones incompatibles. Se conserva evidencia técnica local ignorada, sin tokens, object IDs o contenido institucional.

No se ejecutó otro POST después de ese201/replay, ni otro PREPARE tras la recuperación fallida. La verificación SQL demuestra commit duradero con API detenida; no sustituye al GET HTTP tras reinicio que sigue pendiente. PATCH/replay de actualización,409 obsoleto y negativas completas B9 con identidad real permanecen pendientes (cubiertas con dobles, no presentadas como reales).401 sin token/inválido y health200 sí fueron reales en este intento. **Dictamen definitivo: B9 NO VALIDADO INTEGRALMENTE.** La siguiente ejecución requiere captura Microsoft vigente y completar los pasos pendientes dentro de la ventana; no falta una nueva autorización de escritura para el alcance ya concedido.

Calidad final:60 pruebas dirigidas únicas del último comando correctas; además guardas legacy comprobadas en83 casos anteriores, con solapamiento B8. API/React TypeScript y compilaciones, contratos/fronteras y diff check correctos. Advertencia conocida del bundle React557kB. La interfaz distingue ahora fallos de disponibilidad500/red de los fallos de autorización utilizando solo mensajes ApiError saneados. Revisión actual de122 pendientes: sin patrones de JWT, claves privadas, secretos asignados, perfiles privados o archivos locales sensibles en los cambios versionables; no se considera garantía de análisis exhaustivo. Temporales/.local-build/dist/local.settings y logs siguen excluidos, sin identificadores personales almacenados por este ensayo.

Git final:feature/arquitectura-persistencia-pai, HEAD c7172e5606e848a3ddfecfc23db72c1e4bc56a40,122 pendientes, staging0.117 originales preservados y5 cambios legítimos nuevos; sin archivos borrados. Propuesta de commit anterior conservada, no ejecutada. Sin0002, cambios de permisos/configuración SQL o Windows, autenticación institucional, backups nuevos, envío, merge o despliegue. Observadores/capturas y Vite/Azurite propios cerrados, API detenida y cero listeners del ensayo; consola PAIPOC_Test abierta y PAIPOC mantenida como la inició el usuario.
