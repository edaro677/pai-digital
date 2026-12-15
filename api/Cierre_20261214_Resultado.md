# Cierre técnico e integración del 14/12/2026 — resultado consolidado

## 1. GitHub

Publicado y verificado exclusivamente en origin/feature/arquitectura-persistencia-pai: **[2ecd2943fd200987df7aa13b2727230a7a9daf1c](https://github.com/edaro677/pai-digital/commit/2ecd2943fd200987df7aa13b2727230a7a9daf1c)**. Mensaje `feat(pai): integrar formulacion, flujo institucional, roles y dashboard`. Padre58fe2ac351c15c9be57332e52a7093d63793c1bb. Se incluyeron105archivos,3775inserciones/96eliminaciones; staging selectivo, revisión de diff cached, secretos/temporales/compilados y sincronización confirmados. Sin merge, PR, force push ni despliegue.

El push fue inicialmente rechazado por revisión automática al no aceptar la excepción del adjunto; el responsable lo autorizó directamente en el chat y después se publicó el hash exacto. Los18archivos posteriores permanecen sin staging/publicación; cero staged. Se corrigieron dobles CR en cuatro archivos de texto antes del commit; sin cambio funcional ni en hashes SQL.

## 2. Ensayo SQL aislado real

Arnés nativo existente extendido mediante `pwsh -NoProfile -File api/tests/integration/sql-migration-0002.ps1 -Run -Planning`. Solo master y pai_poc_migration_test; rechazo de base existente, identidad administrativa separada, SharedMemory, manifiestos, memoria/presupuesto y propiedad por id/fecha. No se accede a pai_poc_dev desde ese ensayo.

Aplicación/verificación de0001+0002+0003 satisfactorias; lectura independiente de catálogo/datos, padres sintéticos, referencias y verificación de archivo **sintética**, reporte/envío técnico, auditoría/idempotencia, concurrencia y rollback. La ampliación0003 persistió18filas sintéticas: catálogos/programación/presupuesto/fuente, meta compartida/fuente única, logros/dificultades, revisión/fotografía, propuestas de ajuste/reapertura y responsables/asignaciones. Reasignación/revocación conservaron autores/programación del snapshot. Inventario y hash exactos verificados dentro de transacción antes de borrar únicamente los registros previstos.

Down0003 rechazó datos con52706, funcionó tras limpieza; down0002 devolvió a0001 y su verificador pasó. **Base desechable eliminada** después de confirmar id/fecha. El fixture de ReportSubmissions es estructural/sintético, no un envío institucional ni verificación documental real. La inmutabilidad y autorización de aplicación se prueban además mediante servicios/repositorios con dobles; no se presenta SQL directo como HTTP institucional.

## 3. Respaldo recuperable del estado0001+0002

- Archivo conservado: `D:\PAI\SQLData\Backup\pai_poc_dev_0001_0002_20261214_46f8b41e6e25.bak`.
- Tamaño físico informado por SQL: **7,262,208bytes**.
- COPY_ONLY/CHECKSUM y VERIFYONLY/HEADERONLY/FILELISTONLY satisfactorios; BackupSetGUID `e371ba12-6db5-42e4-b903-7c2e1ac106f4`.
- Restauración solo en pai_poc_restore_test, archivos físicos nuevos con MOVE, sin REPLACE; CHECKDB sin errores.
- Catálogo/historial/inventario restaurados iguales al origen; hash0002 `7095e48df8901255e71c2a2704359b3e049f55d3a48a7707b99b2a670f138ac9`. Se reutilizó exactamente la expresión de catálogo del verificador histórico fijado por SHA; no se reescribió su guard de destino ni se modificó el archivo original.
- Copia restaurada identificada por id/fecha/archivos y eliminada. Origen intacto; backup previo conservado. El servicio confirmado es NT Service\MSSQL$PAIPOC; las operaciones autorizadas demostraron acceso efectivo a las rutas sin alterar ACL.
- **Riesgo:** respaldo y archivos SQL están en D:, sin protección frente a pérdida de ese volumen. No se inventó almacenamiento externo ni se generó una copia redundante.

La primera admisión detectó memoria física baja,787156KB libres; no escribió nada. Después ambos indicadores fueron saludables con2546532KB disponibles. Un primer preflight de respaldo se detuvo antes de BACKUP; su categoría original no quedó registrada y no se atribuye a pooling ni a una causa no demostrada. Se añadió diagnóstico por categoría, revalidó memoria/presupuesto/espacio/destinos y el intento autorizado posterior terminó correctamente. No se elevaron timeouts ni se modificó el motor. La intermitencia histórica de recursos no se declara resuelta definitivamente: se verificó admisión saludable para estas operaciones.

## 4. Aplicación0003 real

Tras rechazo automático por la prohibición anterior, el responsable ratificó directamente la aplicación. `apply-planning-migration.ps1 -Apply` vinculó evidencia aislada a SHA, respaldo recuperable/GUID, catálogo0002, doce tablas vacías, identidad/recursos/interferencias y ausencia de aplicación parcial. Aplicó0003 **una sola vez** y verificó desde otra conexión.

Resultado: catálogo **`0db783484cf9126114ffe8a2198bd92d9a78d1bace3607591dbc1dbc24eb3816`**, historial0001+0002+0003, registros históricos anteriores intactos y17tablas funcionales vacías. Cinco tablas nuevas, cinco PK, tres FK confiables, ocho CHECK confiables, cinco rowversion y cero índices secundarios. No se modificaron0001/0002, ejecutó down ni restauró automáticamente desarrollo.

## 5. Permisos aplicados y huellas

El responsable autorizó directamente los17faltantes exactos. Se concedieron en transacción al principal Windows PAIPOC_Test resuelto por SID, sin roles, DELETE, DDL, CONTROL, GRANT OPTION ni permisos opcionales. SELECT(MigrationId) y el INSERT opcional de Activities ya existían y no se repitieron. El resto de seguridad/membresías debía ser idéntico al excluir las17tuplas; comprobación e independencia satisfactorias. [Revisión y manifiesto](security/planning-runtime/r1/README.md).

| Principal | Objeto / columna | Operación | Tipo | Efectivo final | Acción de hoy |
|---|---|---|---|---|---|
| PAIPOC_Test | pai.PlanningCatalogs | SELECT | Núcleo | Sí | Concedido con autorización expresa |
| PAIPOC_Test | pai.PlanningCatalogs | INSERT | Núcleo | Sí | Concedido con autorización expresa |
| PAIPOC_Test | pai.PlanningCatalogs.DocumentJson | UPDATE | Núcleo | Sí | Concedido con autorización expresa |
| PAIPOC_Test | pai.PlanningReviews | SELECT | Núcleo | Sí | Concedido con autorización expresa |
| PAIPOC_Test | pai.PlanningReviews | INSERT | Núcleo | Sí | Concedido con autorización expresa |
| PAIPOC_Test | pai.PlanningReviews.DocumentJson | UPDATE | Núcleo | Sí | Concedido con autorización expresa |
| PAIPOC_Test | pai.PlanningCommands | SELECT | Núcleo | Sí | Concedido con autorización expresa |
| PAIPOC_Test | pai.PlanningCommands | INSERT | Núcleo | Sí | Concedido con autorización expresa |
| PAIPOC_Test | pai.ActivityGoals | INSERT | Núcleo | Sí | Concedido con autorización expresa |
| PAIPOC_Test | pai_meta.SchemaMigrations.MigrationId | SELECT | Núcleo | Sí | Ya existía; no se repitió |
| PAIPOC_Test | pai.PlanningPortfolios | SELECT | Núcleo | Sí | Concedido con autorización expresa |
| PAIPOC_Test | pai.PlanningPortfolios | INSERT | Núcleo | Sí | Concedido con autorización expresa |
| PAIPOC_Test | pai.PlanningPortfolios.ConfigurationJson | UPDATE | Núcleo | Sí | Concedido con autorización expresa |
| PAIPOC_Test | pai.PlanningReportDetails | SELECT | Núcleo | Sí | Concedido con autorización expresa |
| PAIPOC_Test | pai.PlanningReportDetails | INSERT | Núcleo | Sí | Concedido con autorización expresa |
| PAIPOC_Test | pai.PlanningReportDetails.ReportVersion | UPDATE | Núcleo | Sí | Concedido con autorización expresa |
| PAIPOC_Test | pai.PlanningReportDetails.Difficulties | UPDATE | Núcleo | Sí | Concedido con autorización expresa |
| PAIPOC_Test | pai.PlanningReportDetails.HistoryJson | UPDATE | Núcleo | Sí | Concedido con autorización expresa |
| PAIPOC_Test | pai.Activities | INSERT | Opcional | Sí | Ya existía; no se repitió |
| PAIPOC_Test | pai.Activities.Description | UPDATE | Opcional | No | No autorizado; no concedido |

PLANNING_RUNTIME_R1 incluye catálogo0003 y permisos/membresías: antes `514bc761018b4d3295f288e84bfc6ac8001057dfbea611a9a735298ab4eca80a`; después `650f5a11e3f1696a0a654e6c6fbddf460ce7c0bc8715d79cdbc711359edce9d0`. Después excluyendo17 coincide con antes. No se altera ni se confunde esta receta con la huella histórica B11/R2.

Primer despacho: SQL468 en comparación de intercalaciones de permission_name. Inspección independiente confirmó17faltantes/0concesiones nuevas; se corrigió COLLATE explícito y actualizaron SHA, conservando transacción/guardas. El segundo despacho fue inequívocamente satisfactorio y verificado desde otra conexión; no se reintentó una escritura de resultado ambiguo.

Comprobación final:18/18entradas del núcleo efectivas, UPDATE(Activities.Description) opcional ausente; DELETE sobre las cinco tablas, db_owner, CREATE TABLE, ALTER y CONTROL de base todos0. No se ejecutó DML funcional en desarrollo.

## 6. Integración React/API/SQL: clasificación exacta

| Nivel | Evidencia / límite |
|---|---|
| Institucional real, histórica | Entra y HTTP→SQL B9 validados previamente; no se repitieron B9/B11 ni se capturó otro token. |
| SQL real de esta intervención | Migración/respaldo/permisos verificados. Usuario confirmó PLANNING_READ_ONLY en Windows PAIPOC_Test real: SqlUnitOfWork, progressEnabled=true, formulationEnabled=true, getters de los agregados disponibles, resultados vacíos y writes=0. |
| SQL aislado | Pruebas sintéticas nativas y conexiones independientes detalladas arriba; no datos institucionales. |
| React+HTTP de laboratorio | Recorrido existente con dobles/memoria: formulación→programación→avance/edición→referencia declarada→revisión/devolución/corrección→validación doble→socialización/cierre/fotografía→Dashboard. No equivale a operación institucional. |
| Integración institucional pendiente | No hay catálogo ni asignaciones reales en las17tablas vacías, ni directorio privado de roles aprobado suministrado. Nuevas rutas/activaciones no se fuerzan; cliente institucional permanece sin nuevas escrituras. |

El comprobador nuevo usa la composición SQL existente con capacidades explícitas y valida esquema/permisos dentro de la transacción; no carga memoria sustitutiva. Requiere --check e identidad Windows real PAIPOC_Test antes de cargar el driver; no usa Entra ni imprime tokens/identificadores personales.

La revisión automática rechazó conectar PortfolioService al controlador/factoría HTTP antes del mapeo privado aprobado; **el parche no se aplicó**, ni se retiró la prueba de aislamiento. Alternativa segura completada: validación directa de repositorios SQL reales desde la identidad restringida. No se registraron nuevas Functions ni se habilitaron rutas de escritura.

## 7. Roles/asignaciones

Se conservan los ocho perfiles: gestor, Planeación, líder de línea, Vicerrectoría, Rectoría, consulta abierta, consulta restringida y Sistemas. Directorio aprobado privado: tenant/objectId validado, usuarioPAI, rol, fichas explícitas, enabled y ventana UTC. Sin comodines ni asignación por correo/alias/claims arbitrarios. Reasignación/revocación sintéticas conservan autores/historia y otras fichas; el sucesor requiere acceso previamente aprobado.

Falta suministrar ese mapeo y autorizar por separado su aprovisionamiento y las asignaciones/datos reales o un ensayo funcional acotado. No se crearon usuarios/asignaciones institucionales. Sistemas conserva diagnóstico técnico, sin validación funcional ni modificaciónT4.

## 8. SharePoint

Adaptador existente conservado: metadatos, versión concreta, contenido SHA256, registro opaco y autorización por actor/reporte/actividad/meta/periodo. Sin instanciar proveedor institucional/cargas. Consulta lectora del conector devolvió cuatro documentos en rutas personales; **no se adoptaron como biblioteca institucional ni se guardaron sus IDs/URLs o datos de autores en Git**. Tener acceso por conector no concede Graph a PAI.

Se necesitan URL/siteId del sitio aprobado, biblioteca/driveId, carpeta, hosts permitidos, límites de bytes/tipos, metadatos/versionado/conservación, identidad/modo delegado o aplicación, token destinado a Graph y autorización sobre el recurso concreto. Token PAI no se reutiliza para Graph. La [documentación Selected](https://learn.microsoft.com/en-us/graph/permissions-selected-overview) exige consentimiento y asignación explícita del recurso; no se solicita automáticamente acceso tenant-wide. La [descarga de versión](https://learn.microsoft.com/en-us/graph/api/driveitemversion-get-contents?view=graph-rest-1.0) tiene permisos generales mínimos propios y devuelve URL preautenticada; el adaptador no reenvía Bearer fuera de Graph. Sin creación de recursos, consentimiento, credenciales ni cargas reales.

## 9. Dashboard/reglas

Conservados los seis módulos y filtros, fórmula de Excel con tope/promedio programado/ponderación, metas compartidas/fuente única, prevención de duplicados, cuatro semáforos del11/12, snapshots y separación logros/dificultades. No se reconstruyó frontend ni se añadió Ficha de reporte. Promedio por dependencia/línea, ajustes efectivos, reapertura, T4 y retención10años/TRD permanecen pendientes/desactivados; no se inventó el tono fucsia oficial.

## 10. Calidad, errores y Git final

Regresión integral de apertura1159/1159; siete controles nuevos dirigidos aprobados, NativeSQL aislado y comprobación real restringida satisfactorios. **Cierre integral final:1166/1166, sin fallos ni omitidas.** TypeScript/contratos/fronteras y builds API/React correctos; aviso previo de chunk principal557kB permanece. Navegación/escritorio/móvil conservan evidencia previa porque no hubo rediseño ni nuevo frontend; no se consumió memoria abriendo otro navegador.

Correcciones: formato CR de cuatro archivos al consolidar, diagnóstico sanitizado más preciso del nuevo preflight y conflicto SQL468 en seguridad, además de eliminar la inferencia incorrecta «no aplicada/no concedidos» de los verificadores que solo leen archivos. Manifiestos/SQL históricos intactos; nuevos scripts requieren switches explícitos y sus modos predeterminados no conectan.

Commit inicial publicado; cambios legítimos de esta intervención posteriores al commit permanecen sin staging/publicar, tal como se ordenó. Logs/evidencia se conservan ignorados en .test-tmp/planning-release, sin tokens ni datos personales. Auditoría final de los18pendientes sin hallazgos de patrones sensibles, generados o formato; diff check correcto. Sin merge/PR/force push/despliegue, cambios de Entra/Windows/configuración del motor, escrituras funcionales adicionales o envío.

## 11. Candidata y acciones indispensables del martes15

La candidata **es demostrable en laboratorio y tiene base/seguridad/capacidad SQL0003 reales comprobadas**. No se declara integración institucional completa ni envío habilitado.

Martes15: (1) recibir catálogo/asignaciones y mapeo privado aprobados, sin publicar identidades; (2) aprobar y ejecutar únicamente el ensayo funcional adicional que corresponda y conectar las lecturas condicionadas; (3) suministrar recurso/configuración documental y probar con autorización, manteniendo referencia declarada distinta de archivo verificado; (4) recorrido integral, negativas y estabilización para el16. No repetir respaldos/0003/17GRANT ni B9/B11. Cualquier uso de datos institucionales o nueva escritura funcional exige autorización concreta; UPDATE Description opcional puede seguir pendiente.

Demostración aislada: `npm --prefix api run demo:http` y `npm run demo:ui`, abrir http://127.0.0.1:5186/demo.html. No se dejaron servicios propios adicionales ni sesiones SQL abiertas; la consola restringida del usuario sigue disponible en PS.
