# Bloque 6 — preparación de lectura positiva, NO aplicada

`read-catalog.ps1` es el único archivo ejecutado en este bloque. Usa una conexión
System.Data.SqlClient Windows integrada, Shared Memory, sin pooling, conexión 5 s
y consultas 10 s. Solo devuelve conteos, indicadores de catálogo y códigos técnicos.
No inicia el host ni accede a tokens. Ejecutar desde la identidad observadora ya
autorizada: `powershell.exe -NoProfile -File api/scripts/sql/bloque6/read-catalog.ps1`.

`prepare-or-reverse.sql` contiene DML pendiente de autorización. No se ejecuta por
build, pruebas, arranque ni por el lector. Sus pruebas son estáticas y con memoria;
no constituyen validación del script contra SQL Server.

## Vínculo y restricciones

`SqlUserRepository.findByIdentity` compara TenantId y DirectoryObjectId mediante
parámetros uniqueidentifier. Id es un identificador PAI varchar(64) independiente.
Alias es texto Unicode de presentación: no autentica. En 0001, la pareja tiene
UNIQUE; ambos GUID rechazan cero, pero el CHECK **no fija el tenant institucional**.
Esa pertenencia la imponen el validador Entra, FichaAuthorizationService y el tenant
fijo del procedimiento propuesto. Un registro Entra por sí solo no crea usuario PAI.

No se encontró un caso de uso administrativo general de alta/vinculación:
UserRepository expone lecturas y setEnabled, no create. El precedente es la
preparación administrativa L8-E4. No ejecutarla ni reutilizar su excepción de POST:
esa excepción no permite listar fichas/actividades. La preparación del login
PAIPOC_Test tampoco vincula al usuario FUMC de la aplicación.

AccessAssignments tiene FK a usuario y ficha, capability limitada a poc:read o
poc:edit-report, Enabled, ValidFrom, ValidUntil nullable y RV. No hay UNIQUE de
usuario/ficha/capacidad ni CHECK de orden temporal; no suponerlos. La aplicación
exige coincidencias, usuario habilitado y política temporal confiable. La composición
normal `createLocalAuthorization()` siempre deniega. Insertar asignaciones no basta.

## Inventario futuro exacto: seis filas, prefijo b6-20261027-r01

| Tabla | Sufijo de Id | Contenido y relación |
|---|---|---|
| InstitutionalUsers | -user | Tenant aprobado, object ID real validado privado, alias de ensayo, habilitado |
| Dependencies | -dep | Etiqueta explícitamente sintética |
| Fichas | -ficha | DependencyId = ...-dep; ciclo sintético |
| Fichas | -denied | Misma dependencia, sin asignaciones: control negativo de un recurso existente |
| Activities | -activity | FichaId = ...-ficha; descripción sintética Unicode |
| AccessAssignments | -read | UserId = ...-user, FichaId = ...-ficha, solo poc:read, Enabled=1, ventana UTC interior <=1 h |

No se preparan reportes, auditorías, idempotencia, metas ni permisos de edición.
0001 no contiene metas. 0002 no se aplica. No existe un catálogo de periodos en los
endpoints revisados: GET reportes exige `?period=...`. Se puede probar una clave
claramente sintética y esperar [], pero no declarar «periodos institucionales
disponibles» con esa respuesta. Se requiere un contrato/catálogo aprobado para ello.

## Parámetros privados y ejecución futura (requiere autorización)

Una captura interactiva futura debe validar el access token real con el validador
Entra existente, incluida firma, issuer, audience, expiración, scope y cliente.
Tomar únicamente tid/oid de la identidad ya validada, nunca de decodificación sin
validación, correo, ID token o parámetros HTTP. No repetir esa captura en este
bloque. No inventar el object ID. Transferirlo exclusivamente en memoria al proceso
administrativo y al guard temporal mediante el mecanismo privado revisado; no
registrarlo en consola, archivo, historial SQL/PowerShell, chat ni Git. Si ese
handoff no está disponible/verificado, detenerse; este SQL no valida JWT por sí mismo.

Usar una sesión administrativa autorizada distinta de PAIPOC_Test, sin elevar ni
conceder permisos. Este borrador exige el sysadmin ya disponible como precedente
local; no es una petición de concederlo. Cargar el archivo como comando, con valores
parametrizados de sp_set_session_context en **esa misma conexión**:

| Clave SESSION_CONTEXT | Valor requerido |
|---|---|
| pai.b6.action | PREPARE o REVERSE, autorización separada de la acción |
| pai.b6.approval | B6_SINGLE_IDENTITY_READ_ONLY |
| pai.b6.validated_object_id | GUID real canónico minúsculo mantenido privado |
| pai.b6.valid_from / pai.b6.valid_until | UTC canónico yyyy-MM-ddTHH:mm:ss.fffZ; conservar exactamente la misma pareja para reversión |

No se incluye un comando con datos personales. Limpiar el SESSION_CONTEXT y cerrar
la conexión al terminar; no activar trazas con valores de parámetros.

Primero confirmar destino, salud, historial y manifiesto/huella de 0001 mediante
verificador existente y ausencia de 0002; esta precondición independiente no queda
sustituida por el conteo del lector B6. Comprobar ausencia de host/ensayos concurrentes.
El script exige inventario original totalmente vacío o exactamente las seis filas
esperadas; no adopta usuarios existentes ni repara colisiones. Si aparece un usuario
PAI previo con ese vínculo, detenerse y diseñar su reutilización sin modificarlo.

PREPARE inserta las seis filas en una transacción SERIALIZABLE. Repetir con idénticos
parámetros e inventario es no-op; otro OID, ventana, contenido o fila adicional
provoca rollback. No genera RV ni InsertionOrder: los produce SQL. Las comparaciones
binarias de texto distinguen Unicode y espacios finales. Ventana expirada impide
PREPARE pero permite REVERSE con los parámetros originales. No se promete recuperar
una secuencia/rowversion anterior tras borrar datos.

## Diseño de acceso temporal mínimo, todavía NO implementado ni activo

Propuesta de configuración privada, cerrada y de proceso: habilitación explícita
`B6_READ_R01`, tenant aprobado, object ID validado, userId ...-user, fichaId ...-ficha,
assignmentId ...-read, capability poc:read y los mismos extremos UTC. Rechazar campos
adicionales, desconocidos, GUID cero, ventanas >1 h, no vigentes y coincidencias
parciales. Ningún valor se recibe de HTTP ni se guarda en .env/local.settings.

Archivos futuros sujetos a aprobación: `api/src/composition/localReadTrial.ts`
(nuevo guard), `api/src/composition/queries.ts` (selección cerrada opcional) y un
lanzador de lectura basado en `start-institutional-read-host.ps1`. No cambiar
servicios, repositorios, validador Entra o política institucional predeterminada.

Reutilizar comprobaciones OS del lanzador y `check-l8e4-host.ps1`: PAIPOC_Test real
sin token administrativo, Core Tools/herramientas verificadas, dueño de listener
únicamente loopback, sql-local y señales locales existentes, sin alojamiento ni
producción. Una variable de entorno no debe reemplazar la comprobación de proceso.
Rechazar simultaneidad con PAI_L8E4_TRIAL y preloads no aprobados; cualquier observador
debe mantener su integridad y no relajar el guard. Verificar antes de despachar
cada petición el JWT original, tid/oid exactos, entorno y vigencia.

Permitir solo GET de listado de fichas y detalle/actividades/reportes de ...-ficha.
Listado debe seguir pasando por ReadFichaQueries/FichaAuthorizationService, nunca
inyectar una respuesta. Candidatos `id` y filtro `period` no conceden acceso. El
guard temporal solo acepta la asignación exacta, habilitada, capability poc:read,
misma ventana y `ValidFrom < ahora < ValidUntil` (convención exclusiva del ensayo,
no definición institucional). Todo otro handler/método debe quedar denegado,
incluidos POST/PATCH, envío, evidencias y acceso directo a reportes fuera del alcance.
La segunda ficha se prueba con 404 sanitizado, no se expone información.

## Secuencia futura y reversión selectiva

1. Autorizar por separado los seis registros, el desarrollo/activación del guard
   temporal y la reversión. Este bloque no autoriza ninguna ejecución de DML.
2. Revalidar catálogo/0001, inventario vacío y separación observador/host. Capturar
   privadamente la identidad real y los extremos UTC; confirmar vínculo exacto.
3. Ejecutar PREPARE con administrador; comprobar inventario y relaciones desde otra
   conexión, mostrando solo cantidades/coincidencias. No ampliar permisos de PAIPOC_Test.
4. Arrancar host restringido mediante mecanismo aprobado y React en el origen Entra
   registrado, proxy GET. Autenticación interactiva solo en Microsoft. Validar 200
   listado con una ficha, detalle y una actividad; reportes del periodo sintético
   200 con []; ficha ...-denied y sus actividades/reportes 404; selección por id
   negativo [] y sin acceso. Sin Bearer/inválido 401. No solicitar escrituras.
5. Registrar solo estados, códigos, operaciones SQL y cantidades. Confirmar SQL_UOW_ENTER
   y SELECT reales; no inferir persistencia SQL de una respuesta HTTP aislada.
6. Detener host y quitar configuración privada. Ejecutar REVERSE solo con inventario
   exacto de seis filas, identidad/valores originales y cero Reports/AuditEvents/
   IdempotencyRecords. Borra asignación → actividad → dos fichas → dependencia → usuario.
   Cualquier discrepancia aborta; no borrar auditoría ni improvisar limpieza. Sin filas,
   REVERSE es no-op. Los bloqueos y FKs evitan eliminación parcial concurrente.
7. Revalidar ocho tablas vacías, historial y catálogo; cerrar conexiones y descartar
   parámetros privados. No eliminar ni modificar registros preexistentes.

Permisos futuros: administrador existente para preparación/reversión exactas;
PAIPOC_Test conserva SELECT existente, sin DELETE/GRANT nuevo; observador conserva
SELECT de tablas/metadatos. Ninguna operación requiere 0002, Entra o permisos nuevos.
