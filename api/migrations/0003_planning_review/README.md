# 0003_planning_review — aplicada el 14/12/2026

## Estado real vigente

Aplicada exclusivamente a PAIPOC/pai_poc_dev, después del ensayo SQL aislado satisfactorio y de un respaldo recuperable del estado 0001+0002. El responsable ratificó directamente la aplicación y las 17 concesiones faltantes. Se conservan los SQL/manifiestos aplicados sin modificaciones posteriores.

- Ensayo nativo: 0001+0002+0003, verificación independiente, rollback, persistencia sintética de los agregados, snapshots/propuestas, lectura independiente, reasignación/revocación, rechazo de down con datos y reversión vacía. Limpieza exacta y eliminación de la base desechable confirmadas.
- Protección previa: COPY_ONLY/CHECKSUM, VERIFYONLY/HEADERONLY/FILELISTONLY, restauración aislada con MOVE y sin REPLACE, CHECKDB y catálogo/historial/inventario concordantes. Backup retenido; copia restaurada eliminada. Misma unidad D:, riesgo de pérdida de volumen documentado.
- Verificación independiente de desarrollo: cinco tablas nuevas; 17 tablas funcionales vacías; historial 0001+0002+0003 y registros anteriores intactos. Catálogo `0db783484cf9126114ffe8a2198bd92d9a78d1bace3607591dbc1dbc24eb3816`.
- Autorización PLANNING_RUNTIME_R1: 17 permisos nuevos, 18 efectivos del núcleo porque SELECT(MigrationId) ya existía. INSERT Activities también existía y no se repitió; UPDATE(Description) opcional permanece ausente. Sin roles, DELETE, DDL ni privilegios generales. [Revisión y huellas](../../security/planning-runtime/r1/README.md).
- Windows PAIPOC_Test real: PLANNING_READ_ONLY, SqlUnitOfWork, progreso/formulación habilitados, consultas vacías y writes=0. No equivale a una nueva prueba HTTP institucional ni a habilitación de envío.

[Resultado consolidado](../../Cierre_20261214_Resultado.md). Las siguientes secciones conservan el diseño y preparación anteriores; sus expresiones «no aplicada» describen ese corte histórico, no el estado vigente. Las nuevas rutas institucionales siguen condicionadas al mapeo privado de roles y asignaciones aprobadas.

## Contraste de las siete respuestas — 14/12/2026

Propuesta sin aplicar. Se conservan las cinco tablas y los18 permisos propuestos; no se necesitan nuevas concesiones ni columnas para esta preparación JSON. No se ejecutó SQL.

- `PlanningCatalogs.DocumentJson.activities[]` incorpora `budget` decimal textual exacto opcional/nulo y `source` opcional. Ausencia significa no informado, nunca cero. Productos, compromisos, indicador, pesos y programación ya existían.
- `PlanningReviews.DocumentJson.quarterHistory` conserva arrays append-only de `snapshots`, `adjustments` y `reopenings`. El CHECK de la propuesta0003 exige objeto y tres arrays cuando se incluye esa propiedad; ambos adaptadores además validan contratos y prefijos inmutables. Cada fotografía conserva reporte completo/versionado, dificultades, IDs de referencias (sin afirmar verificación), versión de formulación, actor/fecha/estado y SHA-256. No se reconstruyen informes históricos ni se sustituye el snapshot de envío0002.
- Ajustes T1–T3: propuesta vinculada a una fotografía y al reporte de la misma actividad en el trimestre inmediato siguiente/año idéntico; no altera el informe anterior ni aplica cantidades al Dashboard. El cálculo acumulado y su aprobación están pendientes de ratificación.
- Reaperturas: propuestas de Planeación con solicitante existente, referencia de solicitud, motivo y ventana UTC de máximo60min. La referencia NO acredita por sí sola una solicitud de Vicerrectoría. El reloj del servidor determina vencimiento, pero una propuesta nunca concede edición. No se conectó una excepción al guard de guardado y T4/Sistemas permanecen bloqueados.
- Reasignación preparada: usa responsables/asignaciones existentes y revoca con CAS en la misma transacción del catálogo y ledger; conserva autores e historia. Opt-in exclusivamente para pruebas sintéticas, sin ruta institucional ni creación/habilitación de asignaciones. Datos personales de identidad no se copian en documentación ni se duplican en el historial; una política de captura de nombres/correos históricos necesita aprobación de minimización y retención.
- `PlanningPortfolios.ConfigurationJson.retentionPolicy`:10años, `pending-institutional-and-TRD-ratification`, `automaticDeletion:false`. Sin eliminación documental ni cambios de políticas SharePoint.

Los nuevos comandos se auditan en el ledger inmutable existente; no se inventan acciones incompatibles en AuditEvents0001. No hay endpoint institucional nuevo. Ver [contraste funcional](../../../docs/02-requisitos/PAI-011_Contraste_Siete_Respuestas.md).


## Revisión vigente tras respuestas del11/12, completada el14/12/2026

Esta revisión **sigue sin aplicar** y sustituye el alcance de tres tablas/diez permisos descrito históricamente más abajo. Se mantienen las tres raíces anteriores y se agregan dos estructuras, sin tocar0001/0002:

| Tabla nueva adicional | Columnas | Propósito / integridad |
|---|---|---|
| PlanningPortfolios | PlanYear smallint PK, ConfigurationJson nvarchar(max) BIN2, RV rowversion | Jerarquía por vigencia: líneas sin límite permanente de cuatro, planes/programas/proyectos, metas institucionales estables, fuentes por ficha/meta, modalidad/fuente única, versión de fórmulas y semáforos. Dos CHECK: horizonte2027–2036 y correspondencia año/JSON. |
| PlanningReportDetails | ReportId varchar64 BIN2 PK/FK a Reports, ReportVersion binary8, Difficulties nvarchar4000 BIN2, HistoryJson nvarchar(max) BIN2, RV rowversion | Observaciones/dificultades del gestor separadas de Reports.Narrative. CHECK de historia JSON array. El servicio conserva ambos datos, auditoría e idempotencia en la misma transacción y controla RV del reporte y del detalle. |

Total vigente: **cinco tablas, cinco PK, tres FK, ocho CHECK y cinco rowversion**. Sin índices secundarios. Las metas compartidas se guardan una vez en la configuración global de vigencia y enlazan fuentes locales por IDs exactos; las relaciones internas JSON se validan en aplicación. No se deduplica por nombre ni se borran reportes de otras dependencias. La modalidad source-only selecciona una fuente; pending-definition conserva indefinición de fórmula múltiple. No hay promedio automático.

El runtime preparado exige las cinco estructuras, el registro0003 y sus permisos antes de exponer la capacidad; **permanece desactivado en el arranque institucional**. Los nuevos GET/POST de portfolio solo están en el servidor de laboratorio7072 con MemoryUnitOfWork. No se conectó PortfolioService a las rutas institucionales ni a Azure Functions. Un cliente que envíe dificultades cuando falta la capacidad obtiene rechazo antes de escrituras; clientes anteriores conservan sus contratos y huellas de idempotencia.

`permissions.proposed.json` ahora contiene **18 entradas mínimas objeto/columna**, no concedidas: las diez previas, SELECT/INSERT/UPDATE solo ConfigurationJson de PlanningPortfolios y SELECT/INSERT/UPDATE solo ReportVersion, Difficulties e HistoryJson de PlanningReportDetails. Siguen separados dos permisos opcionales de Activities. No hay DELETE, DDL ni nuevas membresías. La aprobación de los ocho B11 no cubre estas entradas; se necesita revisión de huella versionada y comprobación de permisos faltantes antes de cualquier concesión.

Up/verify/down y trial-rollback.sql tienen SHA-256 actualizado. Down rechaza datos en cualquiera de las cinco tablas y comprueba retorno al catálogo0002. El ensayo aislado preparado exige **17 tablas funcionales vacías**; sus nueve filas transitorias quedan dentro de una transacción que provoca duplicado y rollback. No se ejecutó ese ensayo ni se aplicó la migración en esta intervención. El procedimiento inferior se reutiliza con estas cantidades actualizadas; su prueba de down con datos persistentes sigue requiriendo arnés de inventario/limpieza revisado antes de ejecutarse.

Configuración de semáforos y fórmulas queda versionada en JSON. La fuente documental y los límites/ambigüedades están en [PAI-010](../../../docs/02-requisitos/PAI-010_Respuestas_20261211.md). No se materializan porcentajes institucionales inventados ni se modifican informes históricos.

Los tres agregados originales de la ampliación de 0001+0002 son: PlanningCatalogs (formulación por ficha/vigencia), PlanningReviews (revisión por reporte) y PlanningCommands (resultados inmutables de comandos idempotentes e historial). Reutiliza Fichas, Activities, Reports, ReportSubmissions, auditoría y referencias existentes; no altera migraciones históricas.

Las nuevas FK vinculan catálogo con Fichas y revisión con **ReportSubmissions**, no con un borrador sin envío. El CHECK de origen rechaza synthetic-review: el caso ilustrativo de revisión nunca debe persistirse como un envío verificado. JSON conserva metadatos tipados de metas, responsables propuestos, pesos exactos, programación, cierres, observaciones y versiones. Las claves de comando conservan scope y SHA-256 para detectar colisiones. RV implementa CAS.

`SqlFormulationRepository` ya tiene composición opcional en SqlUnitOfWork y controles de esquema, registro0003 y permisos. **La opción permanece desactivada en el arranque institucional** y no se activa mediante HTTP o variable de entorno. Si se solicita desde código confiable y falta una precondición, se rechaza antes del callback; no hay memoria sustitutiva. ActivityGoals se sincroniza por unión append-only en la misma transacción, sin borrar vínculos históricos. Las revisiones solo se originan en ReportSubmissions; envío, revisión, auditoría e idempotencia se conservan atómicamente.

| Tabla | Columnas | Integridad / índices |
|---|---|---|
| PlanningCatalogs | FichaId varchar64 BIN2, PlanYear smallint, DocumentJson nvarchar(max) BIN2, RV rowversion | PK(FichaId,PlanYear), FK a Fichas, CHECK horizonte2027–2036 y correspondencia de ficha/año JSON |
| PlanningReviews | ReportId varchar64 BIN2, DocumentJson nvarchar(max) BIN2, RV rowversion | PK(ReportId), FK a ReportSubmissions, CHECK origen verified-submission y reporte JSON |
| PlanningCommands | ScopeSha256 char64 BIN2, ScopeJson nvarchar512 BIN2, RequestFingerprint char64 BIN2, ResultJson nvarchar(max) BIN2, RV rowversion | PK del hash, CHECK JSON array/objeto y caracteres hexadecimales; ledger inmutable mediante repositorio |

No hay índices secundarios ni tablas oficiales de líneas/dependencias inventadas. Las metas, programación, productos, responsables propuestos, cierres y eventos viven en el agregado validado. Las relaciones internas del JSON y las pertenencias de actividades se comprueban en el servicio/repositorio; no se presentan como FK relacionales adicionales. Fichas y dependencias existentes siguen siendo las fuentes canónicas, no se recrean.

`permissions.proposed.json` enumera actualmente **18 entradas mínimas adicionales**, no concedidas. Diez corresponden al núcleo anterior: SELECT/INSERT de las tres tablas, UPDATE solo DocumentJson de las dos raíces, INSERT de ActivityGoals y SELECT solo MigrationId de SchemaMigrations. Esa última lectura conserva la comprobación obligatoria del registro0003. Ocho entradas adicionales cubren PlanningPortfolios y PlanningReportDetails, como se detalla arriba. Dos permisos separados son opcionales para administrar actividades: INSERT y UPDATE solo Description. No hay DELETE, DDL ni membresías. Requieren revisión de huella posterior a R2, comprobación efectiva y autorización específica; los ocho B11 no los autorizan.

## Aplicación futura, requiere autorización separada

1. Revisar estos contratos y la política de roles con Planeación. Ensayar SQL en base desechable autorizada: este cambio aún no tiene validación de ejecución real.
2. Confirmar destino PAIPOC/pai_poc_dev, Shared Memory, ONLINE, administrador separado, historial exacto 0001+0002, catálogo y ausencia de artefactos parciales/interferencias. Verificar recuperación aprobada existente sin repetir respaldos innecesarios.
3. Comprobar SHA-256 de up.sql, verify.sql y down.sql contra sha256.json. Suministrar destino exacto en `pai.migration.database`, los tres hashes en `pai.migration.upSha256`, `pai.migration.verifySha256`, `pai.migration.downSha256` y aprobación explícita `pai.migration.approval=LOCAL_PLANNING_0003`. Solo se aceptan pai_poc_dev o la base aislada exacta pai_poc_migration_test, PAIPOC, Shared Memory y SQL Server2022 local; NULL de instancia/huella/historial no acredita una condición.
4. Aplicar up.sql en una sola transacción y ejecutar verify.sql desde otra conexión. Revisar tablas, FK, restricciones, RV, registro y huella. No activar si falla cualquier comprobación.
5. Autorizar por separado permisos mínimos y composición; primero solo lectura, luego ensayo acotado con inventario/limpieza aprobados.

`down.sql` rechaza datos en cualquiera de las cinco tablas. Solo revierte una ampliación vacía y comprueba retorno al catálogo 0002. No ejecutar sobre una base con datos ni restaurar automáticamente. Ninguno de estos scripts se ejecutó en esta intervención.

## Ensayo aislado preparado, no autorizado ni ejecutado

1. Autorizar por separado creación/uso/eliminación de pai_poc_migration_test, administrador existente separado e inventario sintético. Si existe una base desconocida con ese nombre, detenerse; no reutilizarla. Registrar ID y fecha de creación para comprobar su identidad antes de eliminarla.
2. Aplicar0001 y0002 originales con sus hashes/contextos, siguiendo el procedimiento aislado ya revisado, sin ejecutar el ensayo anterior que crea/elimina su propia base. Verificar catálogo e inventario vacío; no acceder a pai_poc_dev.
3. Aplicar up0003 y verify0003 con esta versión del manifiesto. Comprobar17 tablas funcionales, cinco PK nuevas, tres FK confiables, ocho CHECK activos y cinco RV. Mantener registros0001/0002 sin modificar.
4. Suministrar `pai.planning.trial.approval=ISOLATED_0003_APPROVED` únicamente en la conexión aislada y ejecutar `trial-rollback.sql`: nueve filas sintéticas transitorias, CAS, Unicode y duplicado de clave que provoca rollback de todos los cambios. Comprobar desde una conexión nueva ausencia de esas filas. Ese script está fijado en sha256.json; aún no tiene evidencia de ejecución real.
5. Ejercitar SqlFormulationRepository con la identidad autorizada para esa base: formulación/vínculos, ledger/replay, revisión nacida de un snapshot real del ensayo con verificador doble explícito, CAS y errores. Exigir recuperación exacta desde otro proceso/conexión. Las pruebas actuales de esos repositorios son dobles; no equivalen a este paso SQL pendiente.
6. Para probar rechazo de down con datos, autorizar primero el inventario sintético persistente exacto y su retirada selectiva en esa base. Exigir error52706, conservar evidencia y retirar solo ese inventario, sin SQL improvisado ante discrepancias. Después ejecutar down vacío y verificar el catálogo0002 original. Este subensayo persistente todavía requiere un arnés de inventario/limpieza revisado antes de ejecutarlo; trial-rollback.sql no lo sustituye.
7. Eliminar la base aislada únicamente si identidad e inventario finales coinciden con los registrados. Ante discrepancias o fallo de rollback, conservarla y detener la limpieza. No restaurar ni sobrescribir pai_poc_dev.

Chequeo reproducible **solo de archivos**, sin SQL:

```powershell
node api/scripts/plan-planning-migration.mjs --check
```

Antes de aplicar0003 a desarrollo se necesita recuperación del estado **0001+0002 actual**. El respaldo documentado pre0002 protege0001; no acredita por sí solo una copia del estado posterior. Revisar si existe ya un respaldo posterior recuperable y reutilizarlo; si no existe, solicitar un único respaldo actualizado y su validación, sin generarlo automáticamente ni repetir respaldos anteriores. Down vacío no sustituye esa protección.
