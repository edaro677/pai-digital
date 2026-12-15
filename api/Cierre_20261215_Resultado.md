# Versión candidata y estabilización — 15/12/2026

## Consolidación autorizada para la entrega del 16/12

El responsable autorizó revisar y publicar los 70 archivos pendientes y los cambios legítimos posteriores exclusivamente en `origin/feature/arquitectura-persistencia-pai`. Commit de consolidación: **`feat(pai): completar integracion documental SQL y consolidar version candidata`**. Consultar su identificador con `git log -1 --format="%H %s"` y contrastarlo con `git ls-remote origin refs/heads/feature/arquitectura-persistencia-pai`. Este documento forma parte del propio commit; los estados de Git posteriores en este informe son cortes históricos. No merge, force push ni despliegue.

Revisión de los 70 archivos: fuentes de aplicación y React, scripts operativos, pruebas, documentación y verificador de seguridad versionado. Excluidos `.env`, recibos privados, perfiles de navegador, logs, respaldos, compilados y dependencias. Los scripts administrativos exigen activación explícita; el panel documental exige DEV/loopback/parámetro y el backend autorización privada vigente. Recibos cerrados rechazados. El arranque institucional ordinario conserva solo lectura, sin fallback a memoria ni envío. Se mantienen las 1.218 pruebas y builds aprobados; comprobación adicional de publicación: 15 pruebas de controles, entorno, piloto y cliente correctas, sin conexiones SQL/Graph reales.

### Matriz privada requerida a Planeación

La aprobación de la matriz fue confirmada por el responsable; faltan los valores exactos y la aprobación del aprovisionamiento concreto. Recogerlos por el canal privado institucional autorizado; no incorporarlos a Git, chat, argumentos ni historial del shell.

| Dato | Contenido requerido |
| --- | --- |
| Aprobación | Responsable funcional, referencia de aprobación y operaciones permitidas. |
| Administrador funcional | Identidad Entra validada, tenant/object ID, usuario PAI y perfil existente `planeacion`; no sustituir por Sistemas. |
| Gestor | Identidad Entra validada, tenant/object ID, usuario PAI y perfil existente `gestor`. |
| Dependencia | Identificador y denominación institucional, con relación aprobada a la ficha. |
| Ficha | Identificador, ciclo/vigencia y dependencia; alcance explícito por actor. |
| Meta y actividad | Identificadores, relación ActivityGoals, pertenencia a ficha, programación y fuente única para metas compartidas. |
| Vigencia y trimestre | Año y periodo canónico. El preparador de formulación acepta 2027–2036; un piloto 2026 requiere resolver expresamente esa compatibilidad. |
| Ventana de acceso | Inicio y fin UTC, estado inicialmente desactivado y responsable de revocación. |
| Referencia documental | Biblioteca autorizada; equivalencia aprobada entre actividad SQL opaca y `ActividadId` numérico SharePoint si se requiere poblar esa columna. |

Una fila privada por actor: identidad validada/usuario PAI/perfil/dependencia/ficha/meta/actividad/vigencia/trimestre/inicio UTC/fin UTC/aprobación/estado desactivado. Se reutilizan los ocho perfiles existentes; el piloto inicial requiere solo Planeación y gestor. `planning-pilot-proposal.mjs` valida su subconjunto de identidades, perfiles, ficha/meta/actividad/periodo y vigencia, sin activar ni escribir. Dependencia, catálogo, aprobación y equivalencia documental se contrastan administrativamente; no son campos nuevos del preparador.

Procedimiento único: captura privada → validación de identidad y relaciones existentes → propuesta desactivada e inventario exacto de registros faltantes → aprobación expresa del aprovisionamiento y operaciones → aplicación por el procedimiento autorizado → lectura positiva/negativa y caducidad → habilitación exclusiva de capacidades aprobadas. Cierre: desactivar o dejar caducar solo los vínculos propios aprobados y conservar historial. No reutilizar la limpieza sintética sobre datos del piloto.

### Entrega y operación

Conservar los comandos y el recorrido de diez minutos de las secciones de arranque siguientes. Laboratorio: `node api/scripts/demo-http.mjs` y `npm.cmd run demo:ui`, URL `http://localhost:5186/demo.html`; no iniciar otro backend si 7072 ya sirve el laboratorio. Lectura institucional: PAIPOC_Test, `start-institutional-read-host.ps1` y Vite con base URL/scope explícitos indicados abajo; URL `http://localhost:5173/`, inicio Microsoft con cuenta FUMC y cancelación ante consentimiento nuevo. La base limpia aún no contiene asignaciones del piloto: una lista vacía antes del aprovisionamiento es esperada.

No iniciar recibos cerrados ni usar el arnés temporal como servicio institucional ordinario. Cierre de presentación: Ctrl+C solo en procesos propios, cerrar sesión institucional desde la interfaz cuando corresponda y descartar sesiones Graph con `Stop-PaiSharePointSession`; conservar SQL Server. Los datos reales que se creen posteriormente requieren su propio inventario y cierre aprobado.

Dictamen vigente: candidata con integración documental sintética real completa y limpia y laboratorio conservado. Pendientes: valores privados, aprovisionamiento y validación del piloto autorizado. Envío, carga documental institucional general y reglas pendientes de ratificación siguen deshabilitados. Se conserva la presión de memoria como antecedente demostrado; no se afirma resolución permanente de todos los timeouts.

## Resultado final — integración documental controlada completa y limpia

Git final: rama `feature/arquitectura-persistencia-pai`, HEAD `2ecd2943fd200987df7aa13b2727230a7a9daf1c`; **70 archivos pendientes y cero preparados en staging**. Cambios anteriores preservados; sin commit ni push. Propuesta: `feat(pai): integrar evidencias SharePoint y estabilizar version candidata`. El Vite propio del ensayo se detuvo y se retiró únicamente el archivo de control de finalización; sin listeners del ensayo en 5173, 5174 o 7071. El laboratorio previo permanece intacto.

**Confirmación final:** React recuperó tras reinicio el mismo reporte, referencia, archivo de 83 bytes/versión1.0/SHA-256 y los dos eventos originales de historial en 2027-Q1. El periodo 2026-Q1 mostrado inicialmente no correspondía al ensayo; al consultar2027-Q1 aparecieron datos e historial sin recrearlos. No nueva escritura funcional. La pantalla general sigue distinguiendo declaración de evidencia de la verificación técnica del panel; ninguna equivale a validez para envío institucional.

Con el host detenido, el coordinador volvió a comprobar las14 filas y el hash `2476c4e8f0d0181220beed3be5321882e02ff850576a5895667956e69a2adfcd`. Limpieza selectiva transaccional correcta y conexión independiente final a las14:06:14 Bogotá:17tablas vacías, catálogo/historial intactos y hash inicial `98743ec5214d84b196ae8bbd680461a50a5787357ae79706c0b8b77d1e48fdac`. La posterior limpieza SharePoint verificó el mismo archivo, eliminó solo archivo/carpeta propios y confirmó cleanup=true/activeResidues=0/recycleBinPurged=false. STOPPED/credentialDiscarded=true. **El tercer recibo está cerrado y no debe reanudarse.**

Suite integral final **1.218/1.218**, sin fallos/omitidas; API build incluye TypeScript/contratos/fronteras correctos y React build correcto. Sin repetición del laboratorio ni nuevos respaldos/migraciones/permisos. Bundle principal557,28kB, aviso previo sin ocultarlo. Candidata comprobada para el recorrido documental sintético real; activación institucional general/piloto y envío permanecen condicionados. La matriz de roles fue aprobada según el responsable, pero no se recibieron aún valores privados para configurar actores/alcances reales.

**Recuperación realizada:** autorización explícita recibida. Preflight con 3.426.516 KB físicos disponibles confirmó la misma huella original de14 filas. Nueva captura FUMC y verificación del mismo archivo, sin nueva subida. Renovación de una sola asignación sintética lectora confirmada independientemente a las 13:57:54 Bogotá; edición no renovada, comprobación SQL activeRead=1/activeEdit=0. Datos funcionales por tabla idénticos, nuevo hash global `2476c4e8f0d0181220beed3be5321882e02ff850576a5895667956e69a2adfcd` por el cambio exclusivo de AccessAssignments. API nueva READY mediante SqlUnitOfWork, health200 y solicitudes sin token/inválido401. Otra conexión confirmó nuevamente14 filas, recibo durable y versión del reporte `rv1:000000000001bd65`. Confirmación React y limpieza completadas según el resultado final anterior.

Se aceptó el diagnóstico y la recuperación de recursos comunicados por el administrador, sin repetir las diez conexiones, respaldos o diagnóstico general. Preflight inmediato con React preparado confirmó catálogo y17tablas vacías. Se usó el tercer recibo `pai-document-trial-3dc11de7-91bb-4357-ba22-d0e415b6346f.json`, ahora **cerrado**: carga201, archivo `pai-71afdafb-fae5-4209-a950-6d37230dedc5.txt`, item `01IFMP3MCP4WBDUZ5RINEKQ3FBKMIAZEFH`,83bytes, versión1.0, SHA-256 `fdbf3b7770f511e45c9b3d0becfd50b1ac9c46f09f65220ae4c4c7c397c23c48` y EvidenceVerifier reales correctos.

Identidad FUMC validada privadamente y Windows/SQL PAIPOC_Test verificado sin privilegios administrativos. Siete padres confirmados independientemente a las 09:31:50 Bogotá. API SqlUnitOfWork READY y transacción lectora correcta; health200, sin Bearer/inválido401. React creó el borrador, comprobó replay, asoció el archivo ya verificado y comprobó replay de asociación. Mensajes confirmados por el operador y POST201 observado a las 09:35:48.442. No se presenta este arnés HTTP de controladores existentes como un despliegue de Functions.

Conexiones independientes confirmaron primero 10 filas y luego 14: un reporte, una evidencia, un recibo durable en PlanningCommands, dos auditorías y dos operaciones idempotentes; sin duplicados y sin crear un envío para satisfacer FK. Auditorías `poc:report-created` / `poc:evidence-declared`, con versiones `rv1:000000000001bd61` / `rv1:000000000001bd65`. Huella de las 14 filas `f4fb9cdf5b44fd25252e76e9b5d1c9789ea3c9280b57cd45d5cec6c05e93a985`. La relación ActivityGoals sintética existe; la evidencia tiene destino actividad, no se afirma una evidencia específica de meta ni se convierte su ID opaco a la columna numérica de SharePoint.

**Interrupción intermedia:** la pausa superó el vencimiento de la ventana, a las09:58:58.544 Bogotá. Coordinador salió con DOCUMENT_LEASE_EXPIRED, prepared=true. Al reanudar a las13:08 el puerto7071 estaba cerrado y el intento lector de inventario volvió a agotar el tiempo; Windows reportó881.936KB disponibles. En ese momento se conservaron los registros y no se repitieron escrituras. Posteriormente se verificó de nuevo la huella, se autorizó la recuperación lectora y se completaron reinicio/consulta/limpieza, sin ignorar la caducidad.

Recuperación adicional preparada con autorización obligatoria: `document-trial-coordinator.ps1 -Run -ResumeReceipt <recibo-propio> -ExpectedDigest <hash-confirmado> -ReadRecoveryAuthorized`. Valida memoria/catálogo/inventario, captura nueva identidad FUMC y verifica el mismo archivo. Solo después de autorización, una transacción puede renovar ValidFrom/ValidUntil de `synthetic-document-trial-read`; conserva la edición caducada, los 14 registros, datos funcionales y hashes por tabla. API/React bloquean POST/PATCH/DELETE y replay en recuperación. Solo GET para verificar persistencia y cerrar. No otro PREPARE, subida o modificación de reporte/auditoría/idempotencia. Discrepancias de identidad, huella, conteos o datos provocan rollback. Alternativa `Close-DocumentRecovery` reutiliza la reversión selectiva con huella y propiedad exactas, sin renovar accesos. La autorización fue solicitada y posteriormente recibida/aplicada exclusivamente para esta renovación lectora, como indica la actualización anterior.

Defecto del observador demostrado/corregido: `CONVERT(varchar(16),RV,2)` devolvió 8 bytes de control; `CONVERT(varchar(16),CONVERT(varbinary(8),RV),2)` devolvió 16 caracteres hexadecimales y coincidió con las versiones JSON de auditoría. El lector valida ese formato y registra UTC/operación exacta/memoria física ante timeout. Esto no cambió la rowversion, el modelo o la configuración SQL. Trece pruebas dirigidas de recuperación, aislamiento, HTTP/cliente y reversión correctas; TypeScript correcto. La aprobación de la matriz de perfiles fue confirmada por el responsable; faltan sus valores privados y no se han activado asignaciones institucionales.

## Continuación: diagnóstico integral y piloto, 15/12/2026

**Condición al comenzar: escritura documental no admitida por presión de memoria; recuperación puntual al terminar las lecturas.** Se conserva la demostración ya comprobada; no nuevas cargas SharePoint, capturas Entra, migraciones, respaldos ni DML en esta continuación. La muestra final sana no acredita estabilidad durante toda una sesión React.

| Medición real | Resultado |
| --- | --- |
| Instancia/motor | PAIPOC, Developer Edition 64-bit, versión 16.0.1230.4; servicio Running. |
| Transporte/destino | Shared Memory, pai_poc_dev; conexiones lectoras satisfactorias. |
| Windows, 08:58:49 Bogotá / 13:58:49 UTC | 16.438.772 KB físicos totales, 603.232 KB disponibles; system_low_memory_signal_state=true. |
| Proceso SQL | physical_memory_in_use_kb=117.020; process_physical_memory_low=true, process_virtual_memory_low=false; límite de compromiso disponible 9.546.212 KB. |
| Configuración vigente | min server memory=16 MiB, max server memory=2.048 MiB, max worker threads=0 (automático). Ninguno modificado. |
| Concesiones de consulta | Pool default: 18.520 KB disponibles regulares y 5.120 KB pequeños, inferiores a los 24.792 KB regulares exigidos por el preflight existente. Pool internal: 8.520 KB regulares, 0 pequeños. Cero esperadores en esa muestra. |
| Sesiones/bloqueos | Ninguna solicitud ajena activa; una sesión sleeping, sin transacción abierta; sin concesiones activas en dm_exec_query_memory_grants. No evidencia de bloqueo por otra sesión en la muestra. |
| Límites de pool | Resource Governor deshabilitado; pools internal/default min_memory_percent=0 y max_memory_percent=100. No límite porcentual personalizado detectado. |
| Memoria interna | Mayores clerks observados: SQLCLR 74.600 KB y SOSNODE 63.440/25.608 KB. No se demuestra una fuga interna con esta muestra. |
| Consumidores concurrentes | Chrome ~2.666 MiB, VS Code ~1.295 MiB, WebView2 ~736 MiB, Brave ~733 MiB, Power BI Gateway ~700 MiB, Edge ~612 MiB y SQL Developer ~452 MiB. Son working sets agregados, no memoria privada exclusiva sumable. No se cerraron. |

El valor del flag de SQL significa que el proceso está respondiendo a una notificación de memoria física baja ([documentación de Microsoft](https://learn.microsoft.com/en-us/sql/relational-databases/system-dynamic-management-views/sys-dm-os-process-memory-transact-sql?view=sql-server-ver16)). **La presión física externa y el presupuesto insuficiente para admitir el ensayo están demostrados.** Esto no permite asignar una espera exacta a cada HYT00 histórico. No hay evidencia de que pooling, Entra o una ruta TCP causen el problema; no se modifican protocolos ni controladores.

ERRORLOG se consultó mediante xp_readerrorlog tras denegación lectora del registro de parámetros Windows, sin modificar ACL. Contiene 11 entradas 701, 5 de 802 y 11 de 17300 desde el arranque retenido. El 15/12 aparecen 701 a las 07:40:57, 07:42:03, 07:42:28 y 07:44:12, y 802/17300 en la franja 07:42–07:44. La entrada SQL 07:44:12.13 coincide con el evento Windows 701 de 12:44:12.135 UTC: se confirmó la zona -05:00 del servidor. Son la jornada de fallos ya documentada, aunque las trazas HTTP anteriores no incluyen hora suficiente para emparejar cada petición individual. ERRORLOG también registra paginación del working set, último evento retenido a la 01:33:54 del 15/12. No se imprimieron mensajes completos, rutas personales o identidades.

Los errores de asignación 701/802 y la presión externa están descritos por [Microsoft](https://learn.microsoft.com/en-us/troubleshoot/sql/database-engine/performance/troubleshoot-memory-issues). No se atribuye la causa a un error de aplicación por el mero lugar donde vence la consulta. La versión observadora usa System.Data.SqlClient (ensamblado 4.6.1.6), conexión 5 s y sin pooling; el backend usa mssql/msnodesqlv8 y ODBC Driver 17 (archivo 2017.1710.0006.01), conexión 10 s y pool máximo 1 por arrendamiento. Ambos usan Windows/Shared Memory y consulta 10 s; sus errores independientes apuntan a una condición común del servidor, sin probar la ausencia absoluta de defectos del controlador.

### Acción correctiva propuesta, sin aplicar cambios sensibles

Conservar min=16 MiB, max=2.048 MiB y workers=0. El motor está usando unos 114 MiB residentes y responde a poca RAM; elevar el máximo no crea memoria física. Tampoco se proponen LPIM, vaciado de cachés, nuevo pagefile o reinicios como arreglo sin diagnóstico/autorización.

Preparar una ventana de uso exclusivo: guardar trabajo y cerrar aplicaciones/pestañas ajenas al ensayo, conservando VS Code/chat y PAIPOC_Test. Objetivo operativo recomendado: **al menos 3 GiB físicos disponibles antes de Microsoft/React**, manteniendo margen durante su uso; no es un umbral oficial ni una nueva guarda del motor. Revalidar las guardas originales: señales físicas/virtuales sanas, presupuesto 24.792/1.024 KB, catálogo y ausencia de interferencias, con servicios previstos ya preparados. Impacto: cierre temporal de sesiones de usuario; reversión: reabrirlas después del cierre del ensayo. No detener Power BI Gateway ni otros servicios sin autorización específica. Si el margen no puede sostenerse, reservar recursos de otra forma requiere una decisión de administración; no ejecutar más ensayos parciales.

Se agrupó la solicitud humana de recursos y aprobación de la matriz privada. La persistencia documental sigue **pendiente**, no validada; requiere la ventana sostenida y la intervención privada del operador. A las 09:09:48 Bogotá (14:09:48 UTC) la muestra volvió a estar sana: 1.688.100 KB físicos disponibles, flags de memoria baja de sistema/proceso falsos, pool default regular 758.672 KB y pequeño 39.928 KB. No se había modificado configuración del motor. Es evidencia de recuperación/intermitencia, no de estabilidad sostenida; el objetivo operativo previo de 3 GiB no se convierte en un nuevo umbral de software. Ambos recibos anteriores continúan cerrados y no se reutilizan. Esta continuación no creó nuevos documentos o filas SQL.

### Procedimiento único de piloto, preparado y desactivado

1. Planeación aprueba por canal privado: tenant/object ID validado y usuario PAI de cada actor, perfil planeacion o gestor; ficha, meta/actividad, periodo canónico, inicio y fin UTC. No correo/alias como vínculo, ni credenciales/tokens en archivos o chat.
2. `node api/scripts/planning-pilot-proposal.mjs` enumera los campos requeridos sin SQL. El modo `--stdin` admite la propuesta solo por entrada de proceso protegida, no argumentos ni variables de entorno, y devuelve únicamente cantidades/estado. No pegar la propuesta real en el historial del shell; usar el canal privado institucional aprobado. El resultado solo certifica estructura, **nunca autenticación Entra ni aprobación funcional**.
   Se reutiliza canonicalQuarter del modelo de formulación actual (2027–2036). Si el piloto institucional requiere vigencia 2026, se debe resolver expresamente esa compatibilidad; no se la fuerza ni se equipara la lectura histórica de reportes con un catálogo de formulación admitido.
3. Contrastar por lectura con InstitutionalUsers (tenant+object ID únicos y habilitado), Fichas/Activities/ActivityGoals y catálogo/programación/periodo existentes. Si faltan registros, preparar el inventario exacto y obtener aprobación de aprovisionamiento; no inventar ni insertar un catálogo institucional.
4. Reutilizar ApprovedRoleBinding/ScopedPlanningAuthority y RoleAwareFichaAuthorization. La propuesta genera bindings con enabled=false y alcance de una ficha. Planeación propone solo poc:read; gestor poc:read y poc:edit-report, sin duplicar entradas comunes. No roles SQL ni privilegios de Sistemas. Los dos perfiles pueden corresponder a la misma identidad solo si el mapeo explícito lo aprueba; no se presume una regla nueva de separación de personas.
5. Antes de activar, obtener autorización expresa sobre vínculos y asignaciones exactos, verificar de nuevo las identidades FUMC y los registros, y aplicar mediante la composición y procedimiento administrativo autorizado. La propuesta no expone un comando de activación ni ejecuta DML.
6. Validar primero GET positivo/negativo desde React, capacidad por ficha y caducidad. Escritura funcional institucional general y envío siguen bloqueados; cualquier ensayo de escritura debe tener guard, inventario y reversión autorizados.
7. Cierre/revocación: caducidad y desactivación de los vínculos propios aprobados; conservar identidad, historia y asignaciones preexistentes. Cualquier reversión SQL requiere inventario/huella/versiones exactos del aprovisionamiento y autorización; no reutilizar el REVERSE sintético para datos del piloto.

Preparación idempotente/determinista en memoria, sin almacenamiento ni concesiones. Pruebas nuevas: propuesta desactivada no concede acceso al autorizador existente; rechazo de tenant/rol/alias/token/alcance/vigencia inválidos y de vínculos incompatibles; CLI no imprime valores privados. Ocho pruebas dirigidas de piloto/roles, nueve de diagnóstico/HTTP/entorno y contratos/fronteras aprobados. Comprobación adicional en PowerShell 5.1 y 7: UTC exacto y duración conservados, campos no aprobados eliminados y diagnóstico de salida rápida preservado. Se conserva la suite integral previa de 1.212 y sus builds; no se repite ni se amplía el laboratorio ya aprobado. Trazas del coordinador/API y diagnóstico lector incorporan observado UTC y duración por operación, sin SQL/parametrización sensible, para correlacionar futuros errores.

### Git y arranque de aquella continuación diagnóstica

69 archivos pendientes: 67 anteriores preservados y dos nuevos (preparador del piloto y sus pruebas); 11 fuentes, 22 pruebas/fixtures, 6 SQL/seguridad, 26 scripts y 4 documentos. Rama/HEAD sin cambios; cero staging, commit o push. Auditoría automatizada sin patrones de claves privadas/tokens ni rutas privadas/generadas; `git diff --check` correcto. Mensaje consolidado propuesto sin ejecutarlo: `feat(pai): integrar evidencias SharePoint y estabilizar version candidata`. Publicación exclusivamente en feature/arquitectura-persistencia-pai cuando exista autorización expresa y revisión del diff final.

Los comandos de laboratorio e institucionales se conservan abajo. Listener ya existente en7072 respondió health200 y x-pai-demo:synthetic-memory, sin reiniciarlo ni modificar su proceso. No iniciar un segundo backend sobre ese puerto. El puerto5186 requiere ejecutar demo:ui; no se lanzó otro navegador durante la presión de RAM. La lectura institucional requiere la consola restringida, configuración pública explícita y, para la integración funcional, la matriz privada aprobada. En esa etapa la integración documental seguía pendiente; **posteriormente se completó el ensayo controlado**, como registra el resultado final al inicio de este documento. El piloto sigue pendiente de sus valores privados.

## Evidencia histórica del intento anterior

El diagnóstico lector nativo conectó y confirmó PAIPOC/pai_poc_dev/ONLINE/Shared Memory en unos 97 ms; diagnóstico total 315 ms. Windows tenía 1.585.620 KB físicos disponibles al comenzar; SQL no señalaba memoria física o virtual baja. Pool 2: 722.760 KB disponibles en semáforo regular, 38.040 KB en pequeño, cero esperadores. No solicitudes ajenas ni transacciones de usuario ajenas. El preflight 0003 confirmó catálogo y 17 tablas vacías, hash de inventario `98743ec5214d84b196ae8bbd680461a50a5787357ae79706c0b8b77d1e48fdac`. Esto acredita disponibilidad puntual; **no demuestra la causa ni una solución permanente del timeout histórico -2/258**. No configuración, permisos, aislamiento ni timeouts modificados.

Nuevo ensayo documental autorizado: recibo `pai-document-trial-babdbbcf-e90f-499e-9dd4-0e8d14d8eca7.json`, diferente del recibo cerrado anterior. Carga HTTP 201, 83 bytes, versión 1.0, recuperación y SHA-256/EvidenceVerifier reales satisfactorios. **Cerrado y limpio:** archivo y carpeta propios eliminados con verificación previa y cero residuos activos; papelera sin purgar, credencial descartada (STOPPED). No reutilizar tampoco este recibo. No confundir la verificación técnica con autorización funcional de envío.

Defecto reproducido y corregido: GetImpersonationUserName devuelve un nombre local sin dominio; comparar su texto con equipo\usuario rechazaba el cliente válido. Ahora se resuelve y compara el SID Windows exacto, igual que B7/B9. Prueba nativa confirma aceptación del SID correcto y rechazo del diferente o no resoluble. ACL cerrada, identidad restringida y controles SQL se conservan. Se prepararon y verificaron independientemente exactamente siete padres; no se repite PREPARE al reiniciar el proceso.

Lanzador mejorado: salida/error del hijo redirigidos, proyección de campos técnicos sanitizados, drenaje hasta EOF para no perder un error de salida rápida y obligación de READY. Prueba de hijo efímero confirma conservación de su evento de fallo. No se imprimen mensajes nativos, parámetros SQL, secretos o identidades.

**Causa demostrada del rechazo de la API en esta jornada:** el lanzador activaba parcialmente el contexto local de Functions, sin WEBSITE_HOSTNAME, FUNCTIONS_WORKER_RUNTIME y PAI_API_PERSISTENCE. `assertLocalSqlEnvironment` lo rechazaba antes de LOAD/CONNECT; era SQL_CONNECT_FAILED de admisión, no un timeout nativo. Se completa la configuración del hijo usando el constructor de entorno local existente y valores fijos loopback/node/sql-local. Guardas intactas; rechazo de producción, hostname hospedado y marcadores de alojamiento probado. Después de corregir: LOAD/CONNECT/BEGIN/QUERY/COMMIT/CLOSE reales OK y DOCUMENT_API_READY bajo PAIPOC_Test. Health=200, sin Bearer=401 y Bearer inválido=401. El timeout histórico -2/258 no queda explicado por este defecto distinto.

React se inició inicialmente sin base URL y scope explícitos. Se añadieron únicamente al entorno del Vite propio, con los valores públicos ya aprobados; no archivos privados ni cambios de Entra. Los comandos reproducibles de abajo incluyen ambos para evitar repetir esa omisión.

## Resultado real y cierre SQL del intento anterior

La ficha se consultó desde React con la cuenta FUMC real. Al pulsar la consulta del panel documental reapareció un error nativo de ejecución: EREQUEST / HYT00 / sqlNumber 0; rollback nativo también falló y la conexión cerró. No POST, reporte, evidencia SQL, recibo durable, auditoría ni idempotencia funcional creados. No se declaró persistencia documental ni recuperación tras reinicio comprobadas.

Diagnóstico independiente inmediato: conexión/identidad/destino confirmados en 479 ms, pero `SELECT available_physical_memory_kb,total_physical_memory_kb,system_low_memory_signal_state,system_high_memory_signal_state FROM sys.dm_os_sys_memory` agotó el tiempo (-2 / Win32 258). Windows tenía 966.340 KB físicos disponibles. No resultados de espera/bloqueo del momento del fallo; no se atribuye la causa a memoria, pooling, bloqueo de metadatos o Core Tools. Los indicadores saludables del comienzo no prueban estabilidad durante toda la sesión. No se elevaron timeouts ni alteró el motor.

Se detuvo la operación afectada y, con el host detenido, el observador conservó los parámetros originales y confirmó los mismos siete padres y hash `5e75420beccd3d047968c0903e3260c03cf03035f4af423ff979a138f8177180`. Reversión selectiva transaccional correcta. Conexión independiente final: 17 tablas vacías, catálogo/historial 0001+0002+0003 íntegros y hash inicial `98743ec5214d84b196ae8bbd680461a50a5787357ae79706c0b8b77d1e48fdac`. Ningún dato preexistente alterado. Control local propio retirado tras cierre confirmado; sin restos de configuración privada ni procesos del ensayo.

El registro de OPTIONS mostraba erróneamente 500 al responder realmente 204, porque no actualizaba la variable de diagnóstico. Corregido y probado con preflight HTTP real: origen exacto permitido, origen ajeno/DELETE rechazados. No era el origen del GET500 nativo. El panel ahora distingue consulta HTTP500, falta de respuesta y resultado de escritura ambiguo; conserva el bloqueo de repetición ante ambigüedad.

## Piloto mínimo y autorización pendiente

Los ocho perfiles y la integración por ficha ya existen en `capabilities.ts`, `ScopedPlanningAuthority` y `RoleAwareFichaAuthorization`: gestor, Planeación, líder de línea, Vicerrectoría, Rectoría, consulta abierta, consulta restringida y Sistemas. Se reutilizan, sin nuevos roles ni directorio paralelo. Sistemas solo tiene diagnóstico técnico; no valida resultados ni modifica T4. Correo, alias o roles arbitrarios del JWT no conceden acceso.

Falta una aprobación privada única de Planeación con dos vínculos: administrador funcional (`planeacion`) y gestor (`gestor`). Cada vínculo requiere tenant y object ID validados, usuario PAI, ficha explícita, enabled y ventana UTC canónica de inicio/fin. Además se deben identificar meta/actividad, periodo y asignaciones existentes o aprobar su aprovisionamiento. Los identificadores se capturan por canal privado, no en este documento/Git/logs. No se suministró todavía esa matriz aprobada; **no se crean roles ni asignaciones reales por inferencia**. El ensayo sintético no la sustituye.

## Arranque reproducible

Desde `D:\PAI\pai-digital-react`, con dependencias ya instaladas:

```powershell
npm.cmd --prefix api run build
npm.cmd run build
```

Alternativa de presentación con aislamiento y datos sintéticos, en dos terminales:

```powershell
# Terminal A: HTTP local y memoria; bloquea carga de drivers SQL.
node api/scripts/demo-http.mjs
# Terminal B: interfaz compartida, sin autenticación institucional.
npm.cmd run demo:ui
```

URL de laboratorio: http://localhost:5186/demo.html. No usar sus dobles para afirmar autenticación FUMC, persistencia SQL o verificación institucional de documentos. La memoria se pierde al detener el servidor. `npm.cmd run test:forms` ofrece formularios con doble cerrado en http://localhost:5187/forms-test.html.

Lectura institucional, únicamente desde la consola PAIPOC_Test aprobada:

```powershell
& 'D:/PAI/pai-digital-react/api/scripts/start-institutional-read-host.ps1'
```

En la consola habitual, frontend en el origen registrado:

```powershell
$env:PAI_DEV_API_PROXY='http://127.0.0.1:7071'
$env:VITE_PAI_API_BASE_URL='http://localhost:5173'
$env:VITE_PAI_API_SCOPE='api://aca30f77-872a-4cc5-a540-0a7547d95f53/access_as_user'
node node_modules/vite/bin/vite.js --host 127.0.0.1 --port 5173 --strictPort
```

Abrir http://localhost:5173/ e iniciar Microsoft interactivamente. Proxy común GET; sin activación de escrituras generales. El piloto institucional requiere el mapeo aprobado descrito arriba. No copiar bearer PAI a Graph. El secreto documental solo se introduce con Read-Host -AsSecureString en PAIPOC_Test y se conserva en memoria del proceso; nunca en .env, código, argumentos o frontend. La sesión se cierra con `Stop-PaiSharePointSession`.

El arnés documental HTTP temporal reutiliza controladores/servicios y SqlUnitOfWork; **no equivale a un despliegue de Azure Functions ni habilita carga institucional general**. Solo se inicia para un recibo propio vigente y una identidad FUMC validada por el coordinador; no utilizar recibos ya limpiados. API 7071 exclusiva, React `?document-trial=1`; guard local, plazo y alcance fijo. No ejecutar este modo como arranque ordinario de presentación.

## Recorrido de diez minutos

| Minutos | Acción y clasificación |
| --- | --- |
| 0–1 | Identificar el modo de datos y presentar Dashboard y filtros. |
| 1–3 | Ficha → actividades/metas → formulación y programación; catálogo sintético. |
| 3–5 | Crear y editar borrador; cantidad exacta, logros/dificultades, versión e idempotencia. |
| 5–6 | Referencias de evidencia: distinguir declaración, archivo verificado y validez para envío. |
| 6–8 | Revisión → devolución con observación → corrección → validación, exclusivamente fixture de laboratorio. |
| 8–9 | Seguimiento, historial y resultados ponderados; cuatro intervalos de Planeación. |
| 9–10 | Presentar evidencia real de Entra/SQL/SharePoint y límites actuales sin equipararlos con dobles. |

No envío institucional general. Reapertura efectiva, cambios T4, ratificación TRD/retención y reglas aún pendientes permanecen condicionados. No Ficha de reporte como módulo independiente. Para cerrar, Ctrl+C solo en procesos iniciados para la demostración; no cerrar SQL Server ni procesos ajenos. Confirmar la limpieza selectiva de cualquier ensayo real antes de detener su observador.

## Calidad y propuesta Git

Suite integral inicial: 1.207/1.207. **Suite final tras las correcciones: 1.212/1.212, cero fallos u omitidas**; TypeScript, contratos y fronteras incluidos en build API. Compilación React correcta; aviso conocido de bundle principal 557,28 kB, sin cambiar límites para ocultarlo. Pruebas nativas locales de SID y salida del hijo, entorno/host, CORS y mensajes correctas. Las pruebas con repositorios SQL dobles no se presentan como SQL real.

Navegador Edge headless real con perfil nuevo sin credenciales: escritorio 1440×900 y móvil 390×844, seis módulos navegables y sin desbordamiento horizontal. Creación/edición de borrador, replay, declaración de referencia y lectura en Seguimiento correctos usando React + HTTP real de laboratorio + memoria. Conservó el decimal exacto `9007199254740993.000200`. Capturas en `.test-tmp/release-20261215/desktop.png` y `mobile.png`, excluidas de Git. No se equipara a Entra/SQL/SharePoint. Formulación/programación, roles, devolución/corrección/validación, ponderación, metas compartidas, snapshots e historial cubiertos además por la suite de servicios/controladores/React; esas pruebas usan dobles, no un piloto institucional. Procesos del navegador y servidores propios cerrados.

Propuesta de commit, **sin ejecutar staging/commit/push**: `feat(pai): integrar evidencias SharePoint y estabilizar version candidata`. Conjunto final: **67 archivos** (11 fuentes, 21 pruebas/fixtures, 6 SQL/seguridad, 25 scripts y 4 documentos); cero en staging. Preservados los 56 pendientes iniciales. Incluir esos cambios revisables; excluir .test-tmp, perfiles/capturas de navegador, dist, .local-build, .env, respaldos, recibos privados, tokens y credenciales. Auditoría automatizada final sin patrones de token/clave privada ni rutas generadas/privadas y sin archivos de categoría desconocida; no sustituye una revisión del diff exacto al autorizar publicación. `git diff --check` correcto. Rama feature/arquitectura-persistencia-pai; HEAD sin cambios: 2ecd2943fd200987df7aa13b2727230a7a9daf1c. Sin commit, push, merge o despliegue.

**Dictamen para el miércoles 16:** candidata de laboratorio reproducible y comprobada, con diseño conservado y modos sintéticos identificados. Integración documental institucional completa todavía no aprobada: pendiente superar la intermitencia SQL durante la sesión React y completar asociación/reinicio/auditoría/idempotencia reales. Antes de otro ensayo, comprobar recursos y esperas con el navegador ya preparado, no solo un preflight aislado; cualquier cambio de configuración del motor o de permisos requiere autorización específica y no se propone como ocultamiento del fallo. Pendientes agrupados: matriz privada de piloto aprobada por Planeación y autorización expresa para publicar el commit propuesto. No se habilita envío institucional ni se afirma validación real de operaciones que solo pasaron con dobles.
