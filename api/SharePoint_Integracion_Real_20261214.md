# Integración real de SharePoint — resultados del 14 y 15 de diciembre de 2026

Consolidación de entrega autorizada: commit `feat(pai): completar integracion documental SQL y consolidar version candidata`, rama `origin/feature/arquitectura-persistencia-pai`. Identificar el commit que contiene esta actualización mediante `git log -1 --format="%H %s"` y verificar su hash remoto; no hay despliegue ni nueva activación Graph. [Guía de entrega y matriz privada del piloto](Cierre_20261215_Resultado.md#consolidación-autorizada-para-la-entrega-del-1612). Los recibos de los tres ensayos permanecen cerrados; no repetir cargas ni limpiezas. La autorización de publicación no concede roles institucionales ni modifica permisos documentales.

**Resultado final del 15/12:** [cierre funcional y estabilización](Cierre_20261215_Resultado.md). El tercer ensayo3dc11de7 completó React/FUMC/API/SharePoint/SqlUnitOfWork real: referencia y recibo SQL, auditoría, idempotencia sin duplicados y recuperación tras reinicio. Posteriormente se revirtieron las14filas propias y se eliminó solo archivo/carpeta del ensayo;17tablas vacías, catálogo/historial intactos, cero residuos activos y credencial descartada. Los tres recibos están cerrados: no reutilizarlos. Suite final1.218pruebas correctas. Envío y activación institucional general siguen bloqueados. Las secciones siguientes conservan la evidencia histórica de los intentos previos.

## Primer ensayo al 15/12 — cerrado

La guía posterior autorizó expresamente carpeta/archivo sintéticos, recuperación, verificación y limpieza, además del ensayo SQL condicionado. Se ejecutó el ensayo remoto con la identidad de aplicación real bajo PAIPOC_Test, sin cambiar Entra, permisos o columnas.

| Comprobación | Resultado y nivel de evidencia |
| --- | --- |
| Carga real | HTTP 201 con un único PUT de creación, conflicto fail y condición de no sobrescritura. Misma carpeta propia durante la recuperación; no se duplicó la carga confirmada. |
| Archivo | TXT sintético de 83 bytes, versión 1.0. |
| Recuperación | Graph 302 a destino HTTPS permitido y contenido HTTP 200; sin reenviar bearer a la URL preautenticada. |
| SHA-256 real | `fdbf3b7770f511e45c9b3d0becfd50b1ac9c46f09f65220ae4c4c7c397c23c48`, igual al contenido original. |
| EvidenceVerifier | OK con archivo, tamaño, MIME, versión, referencia y contexto sintético exactos; versión/eTag comprobados antes y después de leer el contenido. No equivale a envío institucional. |
| Limpieza real | OK: archivo propio y carpeta propia eliminados con inventario exacto e If-Match; cero residuos activos confirmados. Papelera sin purgar; no se consultó ni se afirma el inventario de la papelera. |
| Credencial | STOPPED / credentialDiscarded:true confirmado por el operador. No tokens o secretos en repositorio, frontend, argumentos, archivos o logs. |
| SQL de desarrollo | Última lectura independiente: tres migraciones y 17 tablas vacías, permisos mínimos efectivos. Ningún PREPARE fue despachado y no se ejecutó DML funcional durante esta intervención. |
| Ensayo SQL real y GET tras reinicio | **No ejecutados.** Precondición de conectividad inestable: SQL -2 / Win32 258 en SQL_CONNECT o SQL_TARGET, antes de identidad/preparación. Una conexión aislada de PowerShell 7 sí pasó, pero no se asumió estabilidad por ese único éxito. Causa raíz no determinada; no se atribuye a pooling o memoria sin evidencia. |
| React/API | Panel de ensayo incorporado en Evidencias; HTTP real con memoria y dobles de identidad probado. **No validado todavía con SQL Server y una cuenta FUMC real en este ensayo documental.** |

El recibo del ensayo `97858b65-5bd7-46f0-947f-b23b1812ed1a` quedó cerrado. No se debe reanudar su carga, asociación o limpieza: sus elementos remotos ya fueron eliminados. Una futura ejecución debe usar el recibo nuevo de una carpeta/archivo nuevos, verificando primero la estabilidad SQL. El coordinador liga ese recibo y sus identificadores al contexto privado; no reutiliza los identificadores eliminados.

### Defectos resueltos durante la ejecución real

- TEMP heredado inaccesible (EPERM) bajo la cuenta restringida: recibo técnico movido al perfil nativo de PAIPOC_Test; prueba local de escritura/cierre correcta, sin modificar ACL. Ninguna credencial se escribe en ese recibo.
- `createUploadSession` devolvió HTTP 400 / invalidRequest antes de transmitir bytes. No se determinó su causa de servicio ni se afirmó un problema de permisos. Para el pequeño TXT se implementó la [carga simple documentada](https://learn.microsoft.com/en-us/graph/api/driveitem-put-content?view=graph-rest-1.0), escogida expresamente antes del intento; obtuvo 201. Sin fallback o reintento automático tras errores ambiguos.
- La descarga de la versión actual mediante `/versions/{id}/content` devolvió 400. Microsoft [excluye expresamente la versión actual de esa operación](https://learn.microsoft.com/en-us/graph/api/driveitemversion-get-contents?view=graph-rest-1.0). Ahora se determina la versión actual antes de descargar y se usa `/content` condicionado a eTag, con revalidación de versión/eTag/tamaño/MIME después. Las versiones históricas mantienen la ruta específica. Un cambio concurrente invalida la prueba.

### Persistencia e integración completadas en código

Se añadió el recibo tipado `StoredDocumentReceipt` y una fuente durable que reutiliza **PlanningCommands de 0003**. Conserva DriveItem ID, sitio/drive, versión, actividad/periodo/reporte/actor, nombre, MIME, tamaño y prueba de integridad. `ReportProgressService.associateDocument` confirma recibo, declaración, auditoría e idempotencia en la misma transacción, reutilizando el flujo existente; replay no crea filas y un fallo revierte todo. La ruta de declaración existente no acepta un recibo de verificación del cliente.

`EvidenceVerifications` de 0002 requiere un ReportSubmissions por clave foránea. No se creó un envío ficticio para cumplirla: la prueba documental previa al envío se guarda en el recibo de comando, mientras la declaración sigue siendo `declared`. El envío permanece deshabilitado.

ActividadId de SharePoint continúa opcional y sin convertir el ID opaco SQL a número. El modelo conserva la asociación inequívoca en ReportEvidence y en el recibo durable. Esto evita modificar SharePoint o inventar una correspondencia numérica. Solo sería necesario un mapeo adicional si se exige poblar esa columna numérica.

El arnés HTTP temporal reutiliza los controladores y servicios actuales, valida JWT Entra por petición, fija PAIPOC_Test/loopback/sql-local y el alcance temporal de una identidad/ficha/actividad. El proveedor Graph permanece en su proceso restringido; un canal local de operaciones cerradas devuelve únicamente la prueba del archivo propio, nunca el token o el secreto. No se presenta este arnés como un despliegue o una validación del host Core Tools.

El panel se abre, con un backend de ensayo vigente, en `http://localhost:5173/?document-trial=1`, sesión FUMC → Evidencias. Permite preparar el contenido sintético, crear el borrador, asociar el archivo ya cargado, consultar el resultado y hacer replay explícito. Identifica que la carga SharePoint previa fue realizada por el operador; no simula una nueva carga desde React. No habilita cargas institucionales generales o envío. El cliente institucional común y su proxy GET conservan sus bloqueos.

Preparación administrativa limitada a siete padres; inventarios admitidos: 7, 10 o 14 filas, según etapa. Reversión separada de PAIPOC_Test, transaccional y condicionada a huella, filas exactas y pertenencia, rechazando discrepancias antes de eliminar. Estos procedimientos pasaron pruebas con dobles; **no se ejecutaron en desarrollo porque falló el preflight**. Fuente privada de identidad no se conserva entre ejecuciones.

### Calidad y siguiente acción

127 pruebas dirigidas aprobadas (adaptador/autenticación/recuperación, concurrencia, autorización, recibos, reversión, HTTP con dobles, cliente React y regresión de progreso/SQL con dobles). TypeScript, contratos, fronteras y compilación API correctos; compilación React correcta con aviso preexistente de tamaño de bundle. No se repitió la suite completa ni migraciones/B9/B11. Vite y observadores propios cerrados; no quedan hosts del ensayo en 5173/5174/7071.

Pendiente concreto: restablecer conectividad SQL estable, repetir solo el preflight inmediato y ejecutar la asociación real y la recuperación después del reinicio con un nuevo recibo sintético y una identidad FUMC vigente. No se necesitan nuevos permisos, secretos o migraciones para el modelo preparado. No se amplía automáticamente este ensayo a datos o usuarios institucionales generales.

Las secciones siguientes describen el estado histórico de preparación anterior a la autorización y ejecución.

## Resultado real observado

El operador ejecutó `Start-PaiSharePointRead` bajo PAIPOC_Test y compartió exclusivamente el resultado sanitizado. OAuth Client Credentials completado y token de aplicación aceptado por Microsoft Graph. Coinciden Site ID, Drive ID, List ID, vínculo lista–drive y nombre Evidencias. No se descargaron documentos preexistentes y no se realizaron escrituras remotas ni SQL.

Configuración pública fija en `scripts/sharepoint-development-profile.mjs`: tenant y aplicación API aprobados; sitio `https://fumcc.sharepoint.com/sites/pai_planeacion`, biblioteca Evidencias. La consulta delegada del conector había devuelto 403; ese resultado no representa el acceso de aplicación, ahora confirmado mediante Client Credentials.

| Nombre interno | Tipo confirmado | Obligatorio | Predeterminado |
| --- | --- | --- | --- |
| CodigoMeta | texto | No | Ninguno |
| Trimestre | elección T1/T2/T3/T4 | No | T1 |
| Periodo | texto | No | Ninguno |
| ActividadId | número | No | Ninguno |

ActividadId de SQL es un identificador opaco de texto. No se convierte a número ni se presume equivalente al campo de SharePoint. Se necesita un vínculo institucional aprobado o una decisión de modelado autorizada antes de asociar ese metadato en producción. El ensayo técnico no lo rellenará.

## Credencial y correcciones

El administrador introduce el valor solamente mediante Read-Host -AsSecureString. Se transmite al hijo Node por un canal privado UTF-8 y permanece en memoria; no se usa en argumentos, variables VITE, archivos, Git o logs. El proveedor solicita `.default` al tenant fijo, conserva caché en memoria y renueva antes de expirar. Se descarta al cerrar, al fallar la inicialización o al vencer 15 minutos de inactividad. Los claims son comprobaciones de consistencia del token obtenido del endpoint TLS; la aceptación del token por Graph confirma el acceso al recurso. No se afirma validación local de firma de un token de Graph ni autenticación de un usuario PAI mediante ese token técnico.

Defectos resueltos: propiedad StandardInputEncoding no disponible en PowerShell 5.1; Buffer.slice compartía la memoria borrada por la sesión y enviaba una credencial vaciada. Copia independiente con Uint8Array.from, conservando el borrado seguro. La prueba de regresión falló antes y pasó después. No fue necesario cambiar el secreto o los permisos.

## Procedimiento histórico preparado antes de la autorización

Procedimiento implementado en `scripts/sharepoint-controlled-trial.mjs`, invocado exclusivamente desde la sesión local protegida:

1. Revalidar metadatos y columnas mediante GET; exigir aprobación explícita y una sola ejecución.
2. Conservar intención e inventario técnico en un recibo local temporal sin credenciales, tokens, URLs firmadas ni datos personales.
3. Crear únicamente `pai-document-trial-<UUID>` en la raíz de Evidencias, con conflicto fail.
4. Cargar un archivo TXT sintético generado en memoria, mediante GraphDocumentStore existente, con nombre único y sin sobrescritura. Límite técnico del ensayo 1 MiB, no una política institucional.
5. Confirmar biblioteca y carpeta padre, identificador, nombre, MIME, tamaño y una versión exacta. Resolver una referencia opaca en un registro privado de memoria vinculado solo al contexto sintético del ensayo.
6. Descargar exclusivamente esa versión, calcular SHA-256 y comparar con el original usando SharePointEvidenceVerifier existente. La prueba técnica no autentica usuarios ni genera asignaciones PAI.
7. Conservar evidencia técnica antes de limpiar. Exigir inventario exacto, pertenencia y eTags; eliminar únicamente el archivo propio con If-Match, comprobar carpeta vacía y eliminar únicamente esa carpeta con If-Match. Comprobar 404 en ambos identificadores. No purgar papelera.
8. Ante carga ambigua, discrepancia de hash, cambio de eTag, hijo inesperado o fallo parcial: detenerse, conservar el recibo y no repetir escrituras ni improvisar limpieza.

**Antes de ejecutar se requiere una única autorización específica para creación, carga, recuperación, verificación y limpieza de ese archivo y su carpeta.** No ejecutar todavía `Invoke-PaiSharePointTrial -Authorized`.

## Integración y límites vigentes

Se reutilizan GraphDocumentStore, SharePointEvidenceVerifier, contratos de referencias y servicios de evidencias existentes. Se refuerza la comprobación de que el recibo de carga pertenece a la carpeta configurada, además del drive. El origen documental nunca procede de una URL arbitraria del cliente; el bearer técnico no se reenvía a URLs de descarga/carga preautenticadas y sus hosts tienen lista cerrada.

Todavía no se activa la carga institucional React → API → SharePoint → referencia SQL. Falta concretar el vínculo numérico de actividad, el registro durable y confiable de referencias/recibos y la composición con autorización institucional por ficha/actividad/meta. No hay autorización para nuevas escrituras funcionales SQL. La asociación declarada existente no equivale a archivo verificado ni habilita envío. No se publican rutas generales DELETE o enlaces anónimos, ni se almacenan binarios en SQL. No se modifican Entra, SharePoint, permisos, columnas, frontend, migraciones o datos SQL.

### Continuación: solo capacidades faltantes

Se implementó `src/application/reports/documents.ts`, sin repetir la autenticación o lectura institucional ya confirmadas:

- `ReportDocumentAccess`: usa FichaAuthorizationService y UnitOfWork existentes, identidad Entra validada, usuario habilitado, asignaciones, actividad/periodo reales y vínculo de meta persistido. Comprueba vigencia de sesión; no conserva decisiones de acceso. La carga institucional continúa denegada.
- `ScopedDocumentReferenceRegistry`: exige una fuente confiable de referencias, fija sitio/drive y verifica reporte, actor y autorización. Una URL del cliente o una referencia de otra ficha no otorga acceso. No incorpora un registro volátil como sustituto del almacenamiento institucional durable.
- `PrepareDocumentAssociation`: prepara, mediante lecturas, el comando ya existente de ReportProgressService.associate; verifica permiso de edición, estado, ventana planificada cuando existe, versión y archivo mediante EvidenceVerifier. Revalida autorización y versión después de Graph. No persiste evidencia ni prueba de verificación, no genera auditoría y no reserva idempotencia. Un llamador futuro autorizado debe ejecutar el servicio existente, que vuelve a validar y confirma declaración, auditoría e idempotencia atómicamente. La preparación no garantiza un commit futuro ni habilita envío.
- `mappedSharePointActivity`: exige un mapeo explícito e inequívoco de configuración confiable; rechaza ausencia, duplicados, valores inválidos y conversiones implícitas. No se ha inventado ni activado un mapeo institucional.
- El adaptador de carga ahora toma también una copia independiente de los bytes: borrar/modificar el Buffer de entrada mientras espera autorización no cambia el archivo que se va a transmitir. Sigue deshabilitado por defecto.

Integración comprobada únicamente con persistencia memory y transporte Graph con dobles: identidad validada con claves efímeras de prueba → autorización existente → registro confiable → GraphDocumentStore → SharePointEvidenceVerifier → preparación del comando existente → asociación/auditoría/replay del servicio existente en memoria. Se distingue de la lectura real de Graph ya observada. No se publica un nuevo endpoint institucional ni se conecta una escritura desde React; el modo de laboratorio y el cliente institucional siguen separados.

No se ejecutó el ensayo de creación/carga/eliminación remota: la guía mantiene el requisito de autorización específica y todavía no se ha concedido. No se volvió a solicitar el secreto. Tampoco se ejecutó DML funcional SQL, se cambiaron permisos ni se repitieron migraciones o B9/B11.

## Validación

29 pruebas documentales dirigidas aprobadas, más 71 de regresión de progreso y repositorio SQL con dobles. Incluyen autenticación, independencia de memoria, renovación, errores sanitizados, consistencia de claims, metadatos, autorización, integridad, límites de destino, rechazo de limpieza inesperada, procesos de protocolo sintético en PowerShell 5.1/7, versión obsoleta, revocación y expiración durante verificación, meta ajena, mapeo explícito y reutilización de asociación/auditoría/idempotencia en memoria. TypeScript, contratos, fronteras, compilación API y git diff --check satisfactorios. No se ejecutó SQL Server real en estas pruebas ni se presentan los dobles como carga real. No se repitió la suite completa anterior.

Se preservan los cambios anteriores. Sin staging, commit, push, merge o despliegue durante esta integración.
