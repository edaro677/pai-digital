# Integración real de autonomía — 21/12/2026

## Reanudación autorizada — 21/12/2026, 10:24 Colombia

- La comprobación administrativa inicial pasó: Windows ~2,2 GiB disponibles, base ONLINE, flags SQL físico/virtual en cero, sin Memory Grants Pending y admisión de consultas satisfactoria. ERRORLOG registra un 701 a las 09:37:41; no se interpreta la recuperación temporal como solución permanente.
- El operador ejecutó `check-planning-runtime.mjs --check` en PAIPOC_Test: SqlUnitOfWork, identidad restringida verificada y cero escrituras.
- **B completado**: exactamente cinco GRANT directos nuevos: PlanningFichaScopes SELECT/INSERT; PlanningFichaPortfolios SELECT/INSERT/UPDATE(ConfigurationJson). Los otros cuatro candidatos ya eran efectivos. Nueva conexión verificó los nueve efectivos, delta exacto, concesiones previas intactas, ausencia de DELETE/DDL/CONTROL/roles administrativos y la misma huella de las 30 filas originales. Recibo ignorado `permissions-verified.json`. No se repitieron respaldo, CHECKDB o migración 0004.
- **C aprobado expresamente y preparado**: huella `694427532fe1527b4d14ef6cf9e670edb5a504153115a1b7e605efd3adacfee1`, sustituye la propuesta anterior. Dependencia independiente `autonomia-2027-dep`; namespace `autonomia2027`; vigencia 2027; Q1–Q4; vencimiento **30/12/2026 18:00 Colombia**, equivalente a `2026-12-30T23:00:00.000Z`. Dos cuentas existentes vinculadas por tenant/object ID preservados; nunca por correo. Administrador funcional y gestor elegible; la asignación a cada ficha nueva requiere propuesta/aprobación expresa desde la interfaz.
- Se insertó **solo una fila Dependencies**. Verificación dentro de transacción y otra conexión confirmaron **31 filas = 30 originales preservadas + 1 dependencia**; dos tablas de autonomía vacías. Cero fichas, metas, actividades, catálogos, programación, asignaciones o reportes funcionales precargados. Sin modificaciones de la evidencia existente. Recibo `scope-verified.json`, sin identidades privadas.
- **D arrancó técnicamente**: React aislado en `http://localhost:5173/`, API institucional 7072 bajo PAIPOC_Test; misma configuración pública Microsoft, entrada oculta Graph. Operador confirmó AUTONOMY_READ_ONLY y FORMULATION_AUTONOMY_READY con SqlUnitOfWork, carga documental disponible y envío bloqueado. Salud HTTP 200; sesión sin Bearer y Bearer inválido 401; OPTIONS del origen aprobado 204. No se ejecutó un recorrido funcional de escritura en sustitución del usuario. Falta confirmar la pantalla autenticada de alta vacía.
- **Bloqueo reaparecido tras el arranque**: a `2026-12-21T15:24:06Z` (10:24:06 Colombia), SQL `process_physical_memory_low=1`, `process_virtual_memory_low=0`; Windows `system_low_memory_signal_state=1`, 1.876.764 KiB libres (~1,79 GiB). Se comunicó detener escrituras y se pidió Ctrl+C en PAIPOC_Test hasta PS, conservando consola/matriz. No se solicitan nuevas aprobaciones de A/B/C ni se repetirá aprovisionamiento. La interfaz no se declara habilitada para pruebas mientras persista esta señal.

### Relevo y recuperación sin reprovisionar

Código anterior conservado en `D:\PAI\pai-digital-react`; código nuevo en `D:\PAI\pai-digital-react-autonomy`. Sin commit/push. Origen Microsoft autorizado `http://localhost:5173/`; API nueva `http://127.0.0.1:7072`. El código anterior y los datos originales no se eliminaron; su ventana antigua no fue ampliada.

La consola PAIPOC_Test conserva la configuración privada únicamente en la memoria del módulo PaiFormulationAutonomy. Después de recuperar recursos y verificar otra vez flags/budget SQL satisfactorios, reanudar exclusivamente con `Start-PaiApprovedAutonomy`; pedirá el secreto Graph en entrada oculta. **No ejecutar Receive-PaiApprovedAutonomy de nuevo ni usar -Force sobre ese módulo**, pues perdería la configuración retenida. Si se cierra la consola, detenerse y preparar una recuperación privada de la configuración contra el inventario existente; no reiniciar ni duplicar datos. No limpieza automática. No aumentar timeouts ni modificar/reiniciar SQL Server.

Procedimientos nuevos: AutonomyScopeRelease.psm1, approve-formulation-autonomy-scope.ps1 y Receive/Start-PaiApprovedAutonomy en PaiFormulationAutonomy.psm1. Canal local protegido por ACL y validación SID. Vista previa e importación sin SQL; aprobación de huella incorrecta rechazada antes de conectar; sintaxis/importación y fechas comprobadas en PowerShell 5.1 y 7. La identidad privada nunca se imprime ni se escribe en Git/disco. El secreto Graph se entrega únicamente al hijo restringido mediante stdin privado y se conserva en memoria de proceso.

### Recorrido manual pendiente

1. Planeación inicia sesión Microsoft y conecta la API. En Fichas: seleccionar dependencia y 2027, escribir nombre/justificación y Crear ficha; seleccionar la ficha creada.
2. En Actividades y metas: diligenciar iniciativa/compromiso, meta e indicador; crear cuatro actividades, productos/fuente/presupuesto y T1–T4; pesos exactos 100 % por meta; guardar con justificación/versionado.
3. Proponer el gestor elegible y aprobar explícitamente su activación para esa ficha y ventana.
4. Gestor vuelve a iniciar sesión/conectar: avances trimestrales, cantidades/logros/dificultades, borradores y evidencias nuevas. Consultar seguimiento y Dashboard. No envío ni transiciones institucionales.
5. C002-M01: pesos 40/20/20/20; programación a1 y a2 T1–T4, a3 T3–T4, a4 T4. Cantidades ejecutadas 100 % en trimestres programados T1–T3 y 0 % en T4: aportes anuales Excel 30/15/10/0 = 55 %. El usuario diligencia todos los valores; no fueron precargados y no se cambian las reglas actuales.

## Antecedente: estado anterior a esta reanudación (superado por el registro anterior)

Autorización A–D vigente; el responsable retiró expresamente la condición de esperar a la presentación. La aprobación del inventario del nuevo ámbito C sigue siendo un requisito separado antes de activar accesos. No commit, push, merge o despliegue.

## Estado real

| Etapa | Resultado |
|---|---|
| Herramientas | Disponibles de nuevo. La revisión automática por créditos ya no bloquea las operaciones. |
| Respaldo previo | COPY_ONLY, CHECKSUM, archivo nuevo, VERIFYONLY y cabecera correctos. Restaurado en una copia aislada nueva y CHECKDB satisfactorio. |
| Ensayo 0004 | Aprobado tras dos correcciones demostradas; misma copia y mismo respaldo, sin repetir aprovisionamientos. Copia retirada únicamente tras comprobar propiedad y rutas exactas. |
| Aplicación real | **0004 aplicada**, dos tablas nuevas vacías y restricciones verificadas por conexión independiente. Historial 0001–0003 intacto. |
| Piloto original | **30 filas**, huella `dad3dfaa0050b52cbd68882d92704f6e22e5b7a5345e5e2945a5ce6ed70033e1`, confirmada después de aplicar 0004. Sin DML funcional. |
| Permisos | Una lectura efectiva encontró **cinco candidatos faltantes** de los nueve. **Cero permisos concedidos** hasta este cierre parcial. Falta completar el detalle, delta y verificación bajo identidad Windows restringida. |
| Matriz C | Propuesta pública preparada y solicitada al responsable; **sin aprobar ni activar**. Dos cuentas anteriores, dependencia independiente, 2027/T1–T4, hasta 23/12 a las 18:00 Bogotá. |
| Servicios nuevos | Sin iniciar. No hay URL operativa nueva que se pueda dar por validada. |
| Recorrido manual | No ejecutado por el asistente. No fichas/metas/actividades/programación/reportes precargados. |

## Evidencia de respaldo, ensayo y migración

- Respaldo conservado: `D:\PAI\SQLData\Backup\pai_poc_dev_pre0004_20261221T142400_204a94b114de.bak`.
- BackupSetGUID: `348f442d-7e18-40fd-9ba2-3523b43235ec`.
- Pruebas sobre `pai_poc_migration_test`, restaurada exclusivamente en archivos con el mismo nonce. No se sobrescribió una base existente. Se comprobaron las 30 filas y el historial original antes y después del ensayo. La copia fue eliminada tras confirmar database_id, create_date y sus dos rutas físicas propias; no se eliminaron datos del piloto.
- 0004 `up.sql` revisada: SHA-256 `2ab4b99a0339009b5a09baba8cdbc5c2bd1467c6f4ebb98379f950d846cd9801`.
- Huella de catálogo resultante, coincidente en ensayo y origen: `49b538a21ef8c24709a02501fc8504e6c673dd7a25a6b02bcb4e2389b98b56f6`.
- Tablas añadidas: `pai.PlanningFichaScopes`, `pai.PlanningFichaPortfolios`; sin filas. Las 17 tablas anteriores y sus registros no se alteraron.
- Recibos técnicos sanitizados, ignorados por Git: `api/.test-tmp/autonomy-release/backup-trial-verified.json`, `migration-verified.json`, `permissions-last-result.json`. Los fallos previos se conservaron para trazabilidad. No contienen tokens, secretos ni matriz privada de identidades.

## Defectos corregidos antes de habilitar

1. El nuevo adaptador operativo enviaba parámetros cortos como NVARCHAR(MAX), incompatible con el valor sql_variant de sp_set_session_context; produjo SQL 15600 antes de ejecutar el esquema. Se ajustaron parámetros cortos a NVARCHAR(4000), conservando MAX solo para contenido que lo necesite. No se cambió ningún timeout.
2. El ensayo de 0004 detectó SQL 1757: la base usa Modern_Spanish_CI_AS, mientras las claves existentes son Latin1_General_100_BIN2. Se declararon explícitamente las colaciones compatibles en las dos FichaId nuevas y CreatedBy. Se verificó rollback sin artefactos parciales, se actualizó el manifiesto de 0004 y se reanudó el mismo ensayo. Las migraciones históricas y los nueve candidatos de permisos no cambiaron.
3. El nuevo preflight operativo utilizaba COL_ID, que no es una función SQL Server válida (SQL 195). Se sustituyó por COLUMNPROPERTY(OBJECT_ID(...),...,'ColumnId'). El fallo ocurrió antes del despacho de concesiones. El siguiente preflight se detuvo por presión de memoria, también antes de conceder permisos.

Los guardas de importación/revisión sin SQL y rechazo por memoria pasaron con dobles en PowerShell 5.1 y 7; no se presentan como prueba nativa de permisos. Las 1.275 pruebas de aplicación y 18 dirigidas del desarrollo anterior siguen como antecedente. Falta ejecutar la comprobación nativa de los repositorios nuevos desde PAIPOC_Test cuando los permisos y recursos estén listos. El comprobador prepara sus marcadores locales únicamente dentro de la CLI restringida; importar el módulo no los activa.

## Bloqueo actual: memoria

La primera lectura SQL del día señaló process_physical_memory_low=1 con aproximadamente 0,99 GiB libres. Hubo una recuperación temporal que permitió el respaldo, ensayo y aplicación. Más tarde volvió la señal de presión; la última observación de Windows fue aproximadamente **0,29 GiB libres**, y una lectura básica SQL agotó su plazo. No se iniciaron nuevas escrituras tras esa señal.

No se cerraron aplicaciones ajenas, modificaron parámetros/servicios SQL, aumentaron timeouts de conexión/consulta ni ocultaron errores mediante reintentos automáticos. Las tareas de respaldo/restauración/CHECKDB usan el presupuesto operativo ya establecido de 120 segundos; las consultas mantienen 10 segundos y la conexión administrativa 5. El código de la aplicación conserva sus plazos anteriores. Estos episodios no demuestran que todos los fallos históricos tengan una sola causa.

Se solicitó al operador guardar/cerrar aplicaciones innecesarias, conservar el chat y confirmar si mantiene la consola PAIPOC_Test. No continuar operaciones SQL hasta que la comprobación inmediata de recursos sea satisfactoria.

## Propuesta C pendiente

Archivo público ignorado por Git: `api/.test-tmp/autonomy-release/proposed-scope-public.json`.

Huella: `e383f1c48cced144633c7b1bb0313945681ba096fc83b0f562b5000a9dab17a9`.

Inventario inicial exacto: **una fila Dependencies**, ID `autonomia-2027-dep`, para una dependencia sintética independiente. Cero usuarios, fichas, asignaciones SQL, metas, actividades, catálogos o reportes nuevos antes de la captura manual. Dos perfiles privados sobre las cuentas anteriores, vinculados al inventario original preservado y sujetos a autenticación Microsoft vigente. Namespace `autonomia2027`, vigencia 2027, periodos Q1–Q4, ventana propuesta `2026-12-21T14:00:00.000Z` a `2026-12-23T23:00:00.000Z`.

La aprobación incluye la excepción anticipada de reporte solo para los cuatro periodos dentro de ese ámbito, con reloj real. El administrador crea desde la interfaz y aprueba al gestor; no se ejecuta ese recorrido automáticamente. Archivos nuevos en el Drive ya autorizado, máximo 4 MiB y un intento por reporte. Sin cambios Entra/Graph, envío o transiciones institucionales; no se amplía la ventana caducada del piloto anterior. La configuración real con object IDs no se almacenará en Git ni se pedirá por chat.

## Reanudación y recuperación

1. Recuperar margen de memoria y confirmar flags/budget SQL sin repetir el diagnóstico general. Comprobar el estado de los permisos antes de cualquier concesión: los fallos registrados no despacharon GRANT.
2. Ejecutar `Invoke-AutonomyPermissions -ExecutionAuthorized` solo con preflight satisfactorio. El procedimiento conserva las concesiones existentes, aplica solo faltantes y comprueba por conexión independiente el delta exacto y la ausencia de DDL/DELETE/CONTROL/roles administrativos. No alterar denegaciones.
3. Comprobar lectura con la identidad Windows restringida real usando `check-autonomy-runtime.mjs --check`; no ejecutarlo como administrador ni presentar impersonación SQL como identidad Windows real.
4. Tras aprobar C, validar nuevamente las dos identidades contra el inventario preservado, preparar su configuración privada y aprovisionar solo la dependencia aprobada. No ejecutar antiguos Initialize/PREPARE del piloto.
5. Hacer el relevo de componentes conservando http://localhost:5173 y la API nueva 7072, con entrada oculta del secreto Graph, exclusivamente después de que las precondiciones pasen. URL esperada todavía **no validada como disponible**. El usuario hará la captura manual del documento `docs/Autonomia_Formulacion_Implementacion.md`.
6. No ejecutar `down.sql`, limpieza del piloto o RESTORE de producción automáticamente. El respaldo pre0004 está comprobado y conservado. Cualquier recuperación destructiva de producción exige revisar el inventario que exista entonces y obtener aprobación específica, evitando perder datos nuevos de la prueba manual.
7. La copia de código anterior permanece en `D:\PAI\pai-digital-react`, HEAD `cb1489e740207a27a1f8107a3edf629fb4f70f67`, sin commit ni publicación. Volver al código no revierte 0004. Además, su ventana de acceso venció el 17/12: no afirmar retorno funcional con acceso sin resolver esa autorización y comprobar compatibilidad de arranque. Sus datos no fueron eliminados.

### Pausa preventiva confirmada del frontend

Se detuvo exclusivamente el proceso Vite 5173 iniciado por esta intervención, verificando PID, propietario Windows y línea de comando. No se cerraron aplicaciones ajenas ni se reinició SQL Server. La API 7072 aún esperaba que el operador ejecutara Ctrl+C; no afirmar su detención hasta confirmarla. No hay interfaz de captura disponible mientras dura la pausa.

Entrada reproducible preparada: `api/scripts/start-formulation-autonomy-ui.ps1`, desde la identidad administrativa observadora; realiza admisión SQL de lectura antes de iniciar React, toma solo la configuración pública institucional ya aprobada y usa http://localhost:5173 con API7072. Sintaxis comprobada; no se ejecutó un segundo arranque tras detectar presión. Arranque del backend: `Start-PaiApprovedAutonomy` en la misma consola PAIPOC_Test, solo tras admisión satisfactoria. No requiere un nuevo Receive ni otra inserción. Estos pasos no cambian permisos, esquema, datos ni política institucional.
Confirmación de pausa: la comprobación local posterior no encontró listeners en 5173 ni 7072. React y la escucha HTTP de la API están detenidos; no se realizaron nuevas consultas ni escrituras SQL tras esta comprobación. La consola privada debe conservarse para reanudar sin reprovisionar.

### Reintento de arranque solicitado por el operador — 21/12, 10:31 Colombia

El operador conservó correctamente la matriz y ejecutó solo Start-PaiApprovedAutonomy; confirmó FORMULATION_AUTONOMY_READY en 7072. Ejecutar el frontend desde PAIPOC_Test produjo SEPARATE_ADMINISTRATIVE_TARGET_REQUIRED: la comprobación administrativa exige la identidad observadora, no nuevos permisos para PAIPOC_Test.

La sesión observadora comprobó a las 15:31:34 UTC: flags SQL físico/virtual cero, señal Windows cero, 2.400.652 KiB libres (~2,29 GiB), admisión satisfactoria. Al ejecutar inmediatamente después el arranque reproducible de React, su propia admisión volvió a fallar con SQL_MEMORY_PRESSURE, antes de iniciar Vite. No se anuló el control ni se repitieron escrituras, aprovisionamiento o permisos. Esto demuestra fluctuación de la señal; una sola lectura favorable no basta para declarar estabilidad. API arrancada por el operador; se requiere detenerla con Ctrl+C mientras persista el bloqueo. React 5173 no arrancó en este intento. No modificar SQL Server ni aumentar timeouts.
### Reanudación controlada — 21/12/2026, 10:35 Colombia

La lectura de las 15:34:47 UTC confirmó Windows sin señal baja, ~1,97 GiB físicos disponibles y ~13,42 GiB de capacidad de compromiso disponible; flags SQL físico/virtual cero, Memory Grants Pending cero. Configuración observada: min server memory 16 MB y max 2048 MB; solo lectura, sin modificación por esta intervención. No se presupone un mínimo programado de 2 GiB libres.

Pasaron tres admisiones SQL consecutivas separadas tres segundos y la admisión propia del arranque. React aislado arrancó correctamente en 5173; GET http://localhost:5173 respondió 200. No nuevos permisos, esquema, aprovisionamiento ni datos funcionales. Se pidió ejecutar únicamente Start-PaiApprovedAutonomy en la consola restringida existente y confirmar por consulta la pantalla Crear ficha PAI vacía. Pendientes: READY del reinicio backend, confirmación visual autenticada y control final de presión después del arranque. El éxito transitorio no resuelve por sí solo la intermitencia histórica.
### Interfaz confirmada para iniciar la prueba manual — 21/12/2026, 10:48 Colombia

El operador confirmó FORMULATION_AUTONOMY_READY (SqlUnitOfWork, 7072, cargas documentales disponibles, envío bloqueado) y, autenticado como Planeación, vio Crear ficha PAI con dependencia autonomia-2027-dep, vigencia 2027 y nombre/justificación vacíos.

Control posterior a autenticación, 2026-12-21T15:48:39Z: process_physical_memory_low=0, process_virtual_memory_low=0, Windows low_signal=0; 1.834.496 KiB libres (~1,75 GiB). Admisión SQL satisfactoria y React/API health HTTP200. Esto confirma que el control no impone 2 GiB físicos libres como umbral fijo. No afirma resolución permanente de la intermitencia. No se modificaron configuración SQL, servicios, timeouts o reglas de cálculo.

La aplicación queda disponible para iniciar la captura manual desde cero en http://localhost:5173/. Administrador: crear ficha, diligenciar catálogo/meta/indicador y cuatro actividades, pesos/programación, proponer y aprobar al gestor. Gestor: conectar de nuevo después de la activación y registrar avances/evidencias. Se conservan las 30 filas originales más la única dependencia estructural autorizada; el asistente no precargó ni ejecutó el recorrido funcional. No repetir Receive, permisos, migración, respaldo o aprovisionamiento. Mantener las dos consolas abiertas. Ante respuesta ambigua no repetir escrituras; ante presión crítica detenerlas y revisar condiciones antes de reanudar.

Estado de autorización: ámbito C aprobado hasta 30/12/2026 18:00 Colombia. Sin envío, validación, socialización, cierre o reapertura institucionales, limpieza automática, commit, push, merge ni despliegue definitivo. Historial de pausas anteriores conservado como antecedente; esta entrada refleja la disponibilidad comprobada más reciente.
### Prueba manual: catálogo guardado, gestor activado y lista de actividades — 21/12/2026

El usuario creó manualmente la ficha autonomia2027-6f9161eb-c00a-4554-abc9-56fae0eca166 y cuatro actividades, guardó C002-M01 con versión rv1:000000000001bdba y confirmó Asignación aprobada y activada para el gestor. Son operaciones realizadas por el usuario dentro del ámbito aprobado, no precarga del asistente. El total 31 de la preparación inicial ya no representa el inventario actual; no se han contado ni alterado los nuevos registros durante esta revisión.

Defecto de interfaz demostrado: PlanningWorkspace pasaba a FormulationPanel un callback onActivitySaved vacío en el recorrido institucional. El alta SQL y el catálogo podían confirmar cuatro actividades mientras el listado conservaba el estado inicial cero y el formulario mostraba IDs por no recibir descripciones actualizadas. Corregido en la copia aislada: lectura autenticada de actividades de la ficha al confirmar creación, actualización de estado sin recargar ni borrar los campos de formulación, descarte de respuesta si cambió el contexto. FormulationPanel conserva la creación confirmada y distingue un fallo posterior de refresco, indicando no repetir el alta. Sin cambios de API, SQL, permisos o reglas.

TypeScript -b satisfactorio; 18/18 pruebas existentes dirigidas (autonomy-sql-client, workspace-view y formulation-error-message) pasaron sin SQL/Graph. Pendiente confirmación visual del usuario tras recargar, seleccionar la misma ficha y Consultar formulación SQL: cuatro actividades y catálogo guardado. No recrear actividades ni repetir propuesta/activación. Continuar como gestor después de confirmar el listado.
### Confirmación visual de la corrección de actividades

El texto compartido por el usuario confirma 4 de 4 actividades con sus descripciones, catálogo C002-M01 consultado desde SQL con versión rv1:000000000001bdba, pesos 40/20/20/20 y programación [1,1,1,1], [1,1,1,1], [vacío,vacío,1,1], [vacío,vacío,vacío,1]. El gestor figura con Acceso activado. Se cierra la discrepancia visual 0 de 0; no se recrearon actividades para resolverla. La pantalla muestra aún Sin borrador registrado en 2027-Q1. Siguiente paso manual: entrar con la segunda cuenta (gestor), reconectar y registrar avances únicamente en los trimestres programados. No se ha comprobado todavía el 55 % sobre este nuevo escenario: faltan los reportes manuales.
### C002-M01: resultado anual confirmado por el usuario en la aplicación real

El usuario completó manualmente el registro de avances y compartió el resultado de Cumplimiento ponderado y metas compartidas para 2027-Q4 en la ficha autonomia2027-6f9161eb-c00a-4554-abc9-56fae0eca166, meta C002-M01 (goal-b057dbf0-c292-414e-987b-8ef60cb93b55). La interfaz muestra fuente única y Consolidación anual ponderada de actividades · patrón Excel2026 = 55 %. Aportes anuales observados: actividad 1 peso40 aporta30; actividad2 peso20 aporta15; actividad3 peso20 aporta10; actividad4 peso20 aporta0. Cada actividad muestra programado1 y ejecutado0.000 en Q4, cumplimiento trimestral0 y aporte general0; fuente total trimestral0 % rojo. El resultado anual y el trimestral son coherentes y distintos.

Esta es una confirmación funcional aportada por el usuario desde React sobre el nuevo escenario SQL, posterior a la antigua comparación aislada; el asistente no precargó ni escribió estos reportes. No se repitieron consultas administrativas ni ensayos de infraestructura para registrar esta evidencia. El 55 % corresponde a la comparación anual Excel, no a un indicador de resultado de meta medido explícitamente ni al acumulado institucional oficial al corte. La pantalla consultada muestra cero referencias documentales en Q4; no acredita carga de evidencia para este nuevo escenario, persistencia después de un reinicio nuevo ni habilitación de envío. Esos alcances no se dan por comprobados a partir del cálculo.

### Ajuste visual solicitado: semáforo sin nombre de color visible
Se retiraron los nombres visibles Rojo/Amarillo/Verde claro/Verde oscuro en CompliancePanel, conservando porcentaje e indicador circular con la paleta existente. El nombre sigue en aria-label para lectores de pantalla. Pendiente permanece textual cuando no hay clasificación calculable. Cambio exclusivo de presentación en la copia aislada; TypeScript -b aprobado, sin SQL, permisos, datos o fórmulas modificados. El usuario solicitó expresamente mostrar solo el color.

### Mejora visual del panel de cumplimiento solicitada por el responsable

Se reorganizó CompliancePanel en la copia de autonomía: encabezado de meta legible, código separado y tarjetas diferenciadas para aporte trimestral y anual Excel; el anual sigue identificado como comparación y no indicador/acumulado oficial. Tabla con cifras alineadas, columna anual destacada, encabezados más cortos y Excel trimestral conservado como dato secundario dentro de Cumplimiento trimestral. La explicación anual se muestra una sola vez por fuente, sin repetirse en cada fila. Ficha/meta/versión y reglas permanecen consultables en detalles desplegables; los IDs largos dejan de dominar los encabezados. Filtros adaptables y tabla con desplazamiento horizontal accesible en pantallas pequeñas. Los semáforos conservan solo el color visible y su etiqueta accesible.

Archivos: src/features/planning-workspace/CompliancePanel.tsx y compliance.css. TypeScript -b aprobado, CSS parseado y renderizado aislado comprobado con cuatro actividades, aportes30/15/10/0 y55 %; sin conexiones SQL, solicitudes remotas o persistencia de prueba. No se modificaron fórmulas, políticas, permisos ni registros. La revisión visual final en el navegador real corresponde al usuario después de recargar/consultar 2027-Q4. Sin commit ni push.

### Terminología funcional del panel
Por solicitud del responsable, se eliminaron las menciones visibles a Excel del panel, incluidos títulos, tabla, explicación y texto accesible. Nombres actuales: Cumplimiento anual ponderado y Aporte anual ponderado. El dato trimestral limitado se identifica como Con tope del 100 %. Se conserva la distinción respecto al indicador de resultado y acumulado oficial al corte. Referencia histórica a fórmulas Excel solo en documentación técnica/contratos internos, sin cambiar cálculos, datos o API. TypeScript -b aprobado; búsqueda de Excel en fuentes TS/TSX de React sin coincidencias. Sin commit ni push.


### API no disponible después de cierre informado por el operador
El operador compartió READY seguido de Ctrl+C y un nuevo READY que volvió a PS. Inspección local: React5173 responde200, sin listener7072. La aplicación no contiene una ruta de cierre del host vinculada al logout web; Ctrl+C sí finaliza el lanzador. La causa de la segunda finalización no quedó demostrada con el JSON compartido y no se atribuye automáticamente a SQL.
Antes de solicitar otro arranque, la admisión SQL observadora falló con SQL_MEMORY_PRESSURE. Se indicó no reiniciar de nuevo la API ni repetir escrituras mientras persista ese bloqueo. No DML, cambios de permisos, esquema, configuración SQL o nuevos aprovisionamientos. Conservar la consola privada y los datos manuales existentes; reanudar solo después de recuperar admisión satisfactoria. El READY acredita el inicio en ese momento, no la permanencia posterior del proceso.
