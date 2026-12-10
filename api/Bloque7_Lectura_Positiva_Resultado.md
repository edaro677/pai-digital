# Bloque 7 — primera lectura institucional positiva real

**Estado vigente, 28 de octubre de 2026: BLOQUE 7 VALIDADO en el alcance local
autorizado.** Lecturas positivas y negativas reales aprobadas desde React con
Entra y SQL; seis registros retirados mediante REVERSE e integridad final
confirmada. Véase «Cierre definitivo» al final. Los apartados anteriores se
conservan como historia y no sustituyen este dictamen vigente.

**Dictamen histórico: BLOQUEADO por precondición de memoria SQL.** No se declara lectura
institucional positiva ni se reemplaza la comprobación fallida por resultados con
dobles. Se revisaron Bloques 5/6, README, SQL y lector del Bloque 6, composición,
verificador 0001 r1 y mecanismo privado de sesión existente.

## Comprobación ejecutada realmente

`scripts/sql/bloque6/preflight-block7.ps1` reutiliza System.Data.SqlClient con
Windows integrada, lpc:.\PAIPOC, pai_poc_dev, sin pooling, conexión 5 s y consulta
10 s. Solo SELECT y el verificador 0001 r1 existente con contexto de sesión; no
incorpora DML funcional, migraciones ni recuperación. El verificador no se alcanzó.

| Operación | Resultado |
|---|---|
| SHA-256 exacto de 0001 y artefactos r1 | Coinciden; referencia del manifiesto original también coincide |
| Puerto 7071 | Libre; no se intervino Vite |
| Apertura de conexión observadora | Correcta, 48,25 ms |
| Identificación del destino | PAIPOC/pai_poc_dev ONLINE, Shared Memory, cero transacciones propias; 13,38 ms |
| Identidad administrativa | Privilegio sysadmin preexistente confirmado, distinta de PAIPOC_Test; no se cambió identidad ni permisos |
| Lectura de memoria SQL | Correcta, 67,24 ms; process_physical_memory_low=true y process_virtual_memory_low=false |
| Decisión de seguridad | B7_PRECONDITION_FAILED en MEMORY_FLAGS; detención controlada |
| Cierre | Conexión cerrada; cero escrituras |

Consulta exacta que detectó el bloqueo:

```sql
SELECT process_physical_memory_low AS physicalLow,
       process_virtual_memory_low AS virtualLow
FROM sys.dm_os_process_memory;
```

No hubo un nuevo error SQL durante esas lecturas: sqlNumber=null. La detención es
la validación de memoria, no un timeout de conexión. La señal demuestra presión de
memoria física reportada por SQL Server en esta ejecución; **no demuestra por sí
sola la causa del timeout -2 anterior** ni su resolución estable. No se consultaron
mensajes originales, identidades personales, tokens o valores de parámetros.

## No ejecutado / no comprobado en Bloque 7

- No se alcanzaron interferencias DMV, conteos actuales, historial 0001/ausencia de
  0002 ni verificación de catálogo, restricciones/relaciones/huella. Los resultados
  vacíos anteriores del Bloque 6 no sustituyen estas precondiciones actuales.
- No se implementó ni activó el guard B6_READ_R01: se respetó la condición de
  detener la secuencia ante una precondición obligatoria fallida. La denegación
  normal y la preparación del Bloque 6 quedan intactas.
- No se capturó identidad FUMC nueva ni se transfirieron oid/tokens. No se abrió
  host, solicitó contraseña o inicio de sesión ni se hicieron peticiones HTTP.
- **Cero de los seis registros fueron creados.** PREPARE y REVERSE no se ejecutaron;
  no corresponde afirmar una reversión. No se modificó información institucional,
  esquema, Entra, permisos, memoria/configuración del motor ni respaldos.

## Calidad, archivos y continuidad

Se agregaron preflight lector, pruebas locales del preflight y este informe; se
actualizó continuidad. Las pruebas comprueban orden de precondiciones, memoria
insuficiente/flags ausentes, parser PowerShell, cierre, límites y proyección
sanitizada sin conectar con SQL: tres pruebas aprobadas. `git diff --check`
correcto. No se repitió compilación ni la suite general porque no se modificaron
fuentes TypeScript y la secuencia quedó detenida por precondición. No validan el
guard aún no implementado.

Para reanudar: disponer de memoria suficiente y volver a confirmar el preflight
acotado. Si cualquier condición falla, no ejecutar DML. Si todas pasan, continuar
con el guard y sus pruebas, captura FUMC privada, seis registros exactos, lectura
real y reversión autorizadas. No ampliar timeouts ni cambiar configuración para
ocultar el problema. No se requiere volver a autorizar las actividades ya incluidas
en Bloque 7; cualquier intervención adicional sobre recursos/configuración no
autorizados requiere revisión separada.

Rama feature/arquitectura-persistencia-pai. Sin staging, commit, push, merge o
despliegue; se mantienen los cambios acumulados anteriores.

## Reintento solicitado — 28 de octubre de 2026

Se ejecutó una vez el mismo preflight, sin cambios al código o timeouts. Manifiestos
correctos y puerto 7071 libre. Conexión abierta en 55,46 ms; TARGET correcto en
18,76 ms: PAIPOC/pai_poc_dev ONLINE, Shared Memory, administrador existente separado.
MEMORY_FLAGS terminó en 36,73 ms: physicalLow=true, virtualLow=false. Persiste
B7_PRECONDITION_FAILED en MEMORY_FLAGS, sin error SQL (sqlNumber=null).

Se detuvo antes del catálogo, inventario y cualquier DML. Conexión cerrada,
escrituras=0; sin registros creados, guard activo, HTTP o reversión. El bloqueo
sigue vigente: no se alteraron memoria/configuración ni permisos para superarlo.

## Continuación autorizada — memoria como advertencia, 28 de octubre de 2026

El responsable indicó continuar aunque la memoria física se reporte baja. Se
agregó `-AllowLowPhysicalMemory` al preflight: exclusivamente esa señal conocida
puede ser advertencia explícita; sin el switch se conserva el rechazo anterior.
Memoria virtual baja, flags desconocidos, errores SQL y las demás precondiciones
siguen bloqueando. No se cambió memoria del motor, pooling, permisos ni timeouts.

### Ejecutado realmente

El preflight completo pasó: PAIPOC/pai_poc_dev ONLINE, Shared Memory, observador
administrativo existente separado, manifiestos originales/r1 correctos, ocho
tablas vacías, solo 0001, catálogo validado por verify.sql r1, cero solicitudes y
transacciones de usuario ajenas. En esta ejecución ambas señales de memoria eran
false. Se recuperó una comprobación inicial completa; no demuestra una causa
definitiva para la intermitencia histórica.

Se implementó `localReadTrial.ts` y su composición opcional `PAI_B6_READ_TRIAL`,
habilitación exacta B6_READ_R01, tenant/oid validados, ventana estricta <=1 h y
asignación única poc:read. Los IDs de usuario/ficha/asignación son los del B6.
El guard reutiliza comprobación real de PAIPOC_Test, hash/ruta de herramientas,
ascendencia Core Tools y dueño del único listener loopback. Rechaza hospedaje,
producción, preloads y simultaneidad con L8-E4. Una variable o parámetro HTTP no
sustituye esos controles. Cada petición revalida JWT, coincidencia y vigencia;
los servicios existentes siguen resolviendo usuario/ficha/asignaciones dentro
de UnitOfWork. Todos los handlers de escritura y los demás handlers quedan
denegados. La política normal permanece sin cambios cuando no hay ensayo.

Observación opcional propia de este guard: puertos de lectura envueltos en la
misma UoW, resultados originales y solo operación/adapter/cantidad en stdout.
La envoltura además rechaza métodos no previstos sin llamar al repositorio.
No cambia SqlSession, ODBC, repositorios, validador Entra ni servicios de negocio.
No se observaron aún lecturas funcionales reales de este guard.

El usuario completó una captura Entra real usando el capturador existente y su
validador backend. Resultado compartido: validatedIdentityCaptured=true,
personalIdentifiersDisplayed=false; token descartado. El coordinador no guarda
oid o token en archivos, argumentos o salida. Una named pipe de una sola instancia,
ACL solo observador/PAIPOC_Test, verificación del cliente Windows y acuse privado
entregó la configuración en memoria a la consola restringida existente; sin
contraseña ni cambio de permisos persistente. Las variables se restauran al cerrar.

Host real: PRIVATE_CONFIGURATION_RECEIVED y HOST_PREFLIGHT OK; cuenta Windows
esperada no administrativa, identidad SQL restringida, Shared Memory, Core Tools
4.16.0. El observador comprobó listener únicamente 127.0.0.1:7071, dueño restringido
y ejecutable Core Tools aprobado antes de llamar a la preparación.

### Fallo concreto y ausencia de DML

El coordinador se detuvo en PREPARE con prepared=false, ambiguous=false y
sqlNumber=null, **antes de despachar prepare-or-reverse.sql**. Una reproducción
limitada a sus instrucciones lectoras, cortada incondicionalmente antes del límite
DML, reprodujo CONCURRENT_REQUEST: el conteo de otras solicitudes de la base no
era cero tras revalidar el catálogo. Una consulta posterior de clasificación
(solo comando/estado/espera/cantidad, sin usuarios ni SQL crudo) devolvió []: no
permite identificar la solicitud transitoria ni atribuirla a pooling o al host.
Se mantuvo el control; no se relajó ni se reintentó DML automáticamente.

Se mejoró la proyección sanitizada del error para conservar una causa técnica de
lista cerrada en futuros intentos. No se expone mensaje/stack original. Los seis
registros no se crearon, por lo que no corresponde ejecutar ni simular REVERSE.
No hubo pruebas HTTP funcionales positivas/negativas nuevas: las pruebas del guard
y matriz React fueron con dobles, no evidencia FUMC → SQL positiva.

### Integridad final y calidad

El usuario detuvo Core Tools y confirmó retorno a PS. El preflight independiente
final pasó: puerto 7071 libre, ocho tablas vacías, solo 0001 y huella/estructura,
constraints, relaciones, permisos de runtime y manifiestos según verificador r1
correctos; cero solicitudes ajenas y cero transacciones de usuario detectadas.
Conexión final cerrada. Se detuvo el Azurite iniciado para este intento; Vite no
se intervino. Los valores privados del coordinador se descartaron al terminar.

78 pruebas dirigidas aprobadas (guard, preflight, coordinador, matriz React,
autorización, composición y cliente/controladores con dobles), compilaciones API
y React, TypeScript, contratos/fronteras y diff check correctos. Se corrigieron
tipos explícitos y una envoltura Proxy sobre puertos congelados detectados por
las pruebas. Advertencia conocida de bundle >500 kB, sin repetir la suite general.

El comprobador React de desarrollo queda preparado en
`http://localhost:5173/?b7-read-check=1` → Gestionar PAI → Conectar API institucional
→ Comprobar lectura B7. Usa exclusivamente el cliente institucional existente,
sin tokens propios ni concesión de permisos. Valida ficha/actividad autorizadas,
periodo sintético vacío, ficha negativa/inexistente y filtros. No se ejecutó con
datos reales en este intento. La query de interfaz solo muestra diagnósticos:
no activa la política backend ni sustituye su configuración privada.

Archivos de este alcance: composición localReadTrial/queries, check-boundaries,
preflight-block7, b7-read-session, tres pruebas nuevas, InstitutionalWorkspace y
readTrialCheck, este informe y continuidad. Los procedimientos SQL B6 no se
modificaron. Rama feature/arquitectura-persistencia-pai, sin staging/commit/push,
merge, despliegue, migración 0002 o permisos nuevos.

**Dictamen: B7 no validado todavía.** El bloqueo de memoria se superó y el guard
está preparado/probado; el ensayo real se detuvo por la barrera de concurrencia
antes del INSERT. Un próximo intento requiere identidad real privada vigente y
ausencia comprobada de interferencias, conservando las autorizaciones recibidas.

## Cierre definitivo — 28 de octubre de 2026

### Causa demostrada de CONCURRENT_REQUEST y corrección

Una reproducción **solo lectora**, justo después del verificador de catálogo y
sin host en ejecución, devolvió una solicitud con is_user_process=false,
sessionStatus=sleeping, command=BRKR TASK, requestStatus=background, blocked=0.
El detector anterior la contaba como activeRequests=1: falso positivo por contar
cualquier request del motor como interferencia de aplicación. No se atribuye a
pooling, memoria o Core Tools.

`scripts/sql/bloque6/concurrency.sql` se comparte entre preflight y coordinador.
Solo clasifica como inactiva esa combinación exacta de tarea interna, siempre
sin bloqueo, transacción de usuario ni locks incompatibles sobre pai_poc_dev.
Todo otro request relevante bloquea; también se detectan transacciones de usuario
abiertas y requests con locks incompatibles sobre la base. Solo se excluye la
propia sesión @@SPID. Nombre de programa/login/PID no otorga excepciones.
Sesiones sleeping sin request ni transacción no son actividad incompatible.

Prueba real de solo lectura con dos conexiones: sesión inactiva admitida, consulta
WAITFOR activa rechazada con CONCURRENT_REQUEST, transacción explícita que solo
leyó COUNT rechazada con CONCURRENT_TRANSACTION, rollback y estado final sin
interferencias. No insertó datos. Esto conserva el bloqueo de interferencias reales,
incluidas consultas de otro observador: no se autoriza por etiqueta de aplicación.
El catálogo se revalida en la conexión administrativa antes de PREPARE/REVERSE;
los inventarios y bloqueos SERIALIZABLE del SQL B6 siguen siendo obligatorios.

### Ejecución real y recuperación del intento interrumpido

Preflight completo satisfactorio: PAIPOC/pai_poc_dev ONLINE, Shared Memory,
observador administrativo separado, manifiestos originales/r1 y catálogo correctos,
solo 0001 y ocho tablas vacías. Memoria conserva el tratamiento expresamente
autorizado; no se modificó configuración del motor ni se amplió un timeout.

PREPARE B6 creó exactamente las seis filas y una conexión independiente verificó
sus valores y relaciones. El primer recorrido se interrumpió con errores de espera
y posterior ausencia del proceso/listener Core Tools. Se detectaron verificaciones
OS repetidas dentro de cada petición; ahora se ejecuta **una verificación completa
por petición antes del controlador**, manteniendo JWT/identidad/vigencia y dejando
pura la política temporal de asignación. No se cambia el límite de espera.
La compilación elimina .local-build: recompilar/tocar archivos del host en marcha
no era una estrategia segura de recarga. Se evitó en la ejecución final. No se
afirma una causa única demostrada para el cierre de aquel proceso; se agregó un
código de salida sanitizado al coordinador del host.

Antes de reanudar, el inventario exacto de seis filas se verificó y REVERSE lo
retiró; snapshot final correcto. Después se capturó una identidad institucional
vigente nueva, se inició el host ya compilado y se ejecutó PREPARE una vez en ese
coordinador. No hubo resultado ambiguo ni repetición automática de una escritura
incierta; ambos conjuntos temporales usaron los mismos seis IDs y fueron revertidos
por separado. Nunca se mezclaron con datos preexistentes.

Captura real mediante Microsoft/validador backend existente y entrega privada por
pipe verificada. Host bajo PAIPOC_Test, sin token Windows/SQL administrativo,
Core Tools 4.16.0, listener solo loopback y Shared Memory. No se pidieron contraseñas
ni se almacenaron tokens u object IDs personales en archivos, Git o informes.

### HTTP y React reales, ejecución final

El usuario compartió el comprobador React con **status=OK, writes=0**. Sus
aserciones validan IDs, relación dependencia/ficha/actividad y descripción Unicode;
no son respuestas inventadas por el guard. El proxy GET registró los mismos estados.

| Comprobación | HTTP / resultado |
|---|---|
| Health | 200 |
| Fichas sin Bearer / Bearer inválido | 401 UNAUTHENTICATED / 401 UNAUTHENTICATED |
| Listado autorizado | 200, exactamente 1 ficha |
| Detalle autorizado | 200, 1 ficha |
| Actividades autorizadas | 200, exactamente 1 actividad |
| Reportes por periodo explícitamente sintético | 200, [] |
| Ficha existente sin asignación | 404 |
| Actividades / reportes de esa ficha | 404 / 404 |
| Ficha inexistente | 404 |
| Candidatos manipulados hacia la ficha denegada | 200, [] |

El periodo sintético no prueba un catálogo institucional de periodos. Los bloqueos
de escritura de cliente/proxy/guard se conservan y se probaron con dobles; **no se
enviaron POST, PATCH ni DELETE funcionales reales** ni se habilitó envío.

Evidencia sanitizada compartida desde el proceso restringido, correspondiente a
consultas reales de autorización (la asignación cero pertenece al caso negativo):

```json
{"probe":"B7_READ_SQL","stage":"UOW_ENTER","adapter":"SqlUnitOfWork"}
{"probe":"B7_READ_SQL","stage":"READ","operation":"users.findByIdentity","result":"ok","rowCount":1}
{"probe":"B7_READ_SQL","stage":"READ","operation":"fichas.findById","result":"ok","rowCount":1}
{"probe":"B7_READ_SQL","stage":"READ","operation":"assignments.listByUserAndFicha","result":"ok","rowCount":0}
```

No se reproducen identificadores de invocación ni logs crudos. El lookup de usuario
que antes devolvía cero ahora devolvió uno en SQL. La composición seleccionó el
adaptador real; el guard delega y la memoria institucional predeterminada está vacía,
sin fallback ni fixtures en cliente.

### Reversión, estado final y calidad

Usuario confirmó PS tras Esc/Ctrl+C; se comprobó 7071 cerrado antes de solicitar
limpieza. Resultado del coordinador: PRE_REVERSE_INDEPENDENT_INVENTORY=OK,
REVERSE=OK, FINAL_INTEGRITY_CONFIRMED=OK. Se eliminaron exclusivamente las seis
filas exactas, sin reportes, auditoría o idempotencia adicionales. Una conexión
nueva confirmó las ocho tablas vacías, solo 0001, manifiestos/huella/estructura
originales y cero solicitudes/transacciones incompatibles. No se aplicó 0002.
Conexiones cerradas y parámetros privados descartados; se cerraron únicamente
Core Tools, capturador, React y Azurite iniciados para el ensayo. Comprobación:
cero listeners en 7071/5173/5174/10000–10002 y cero procesos Core Tools aprobados.

**81 pruebas dirigidas aprobadas**, además de la prueba SQL real de concurrencia
solo lectora. TypeScript, compilaciones API/React, contratos, fronteras y diff check
correctos. Se conserva advertencia conocida de bundle >500 kB, sin repetir toda
la suite. Nuevos archivos de esta reanudación: concurrency.sql,
tests/b7-concurrency.test.mjs y tests/integration/b7-concurrency.readonly.ps1.
Cambios acotados en preflight-block7.ps1, b7-read-session.ps1, localReadTrial.ts y
su prueba, este informe y continuidad. No cambió el SQL preparado B6 ni repositorios,
SqlUnitOfWork, ODBC, validador Entra, permisos o políticas institucionales normales.

Git: feature/arquitectura-persistencia-pai; HEAD
c7172e5606e848a3ddfecfc23db72c1e4bc56a40; cambios acumulados conservados, staging
vacío. Sin commit/push/merge/despliegue ni respaldos nuevos.

**Dictamen definitivo: BLOQUE 7 VALIDADO — lectura institucional positiva local.**
No habilita escritura institucional. Siguiente acción: revisar y autorizar un
ensayo independiente del primer borrador HTTP duradero, con capacidad de edición
exacta, cliente/guard de escritura específicos, concurrencia, idempotencia,
auditoría e inventario/limpieza revisados. B6 REVERSE exige cero resultados y no
debe reutilizarse sin cambios para borrar reportes/auditorías/idempotencia.
