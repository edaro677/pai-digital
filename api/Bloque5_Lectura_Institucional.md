# Bloque 5 — lectura institucional real, 27 de octubre de 2026

**Dictamen:** recorrido React → Entra → Azure Functions → SqlUnitOfWork → SQL
Server validado con resultado vacío. No se validó lectura positiva de una ficha,
actividad o periodo ni escritura duradera.

| Solicitud real por el proxy GET | HTTP | Resultado observado |
|---|---:|---|
| Health sin credenciales | 200 | Host accesible |
| Listado de fichas sin Bearer | 401 | UNAUTHENTICATED |
| Listado de fichas con Bearer inválido | 401 | UNAUTHENTICATED |
| Listado de fichas desde React con sesión FUMC | 200 | 0 fichas para la identidad activa |

El frontend se inició en el origen registrado `http://localhost:5173`, con origen,
scope y proxy solo en el proceso. No se cambiaron archivos de entorno. El usuario
completó la interacción Microsoft; no se solicitaron ni capturaron contraseñas,
access tokens, object IDs o headers. El cliente real no usa identidades sintéticas.
Las pruebas automatizadas con dobles se mantienen separadas de esta evidencia.

## Host y SQL reales

El preflight del mecanismo aprobado confirmó PAIPOC_Test, token Windows no
administrativo, identidad SQL esperada sin privilegios administrativos y Shared
Memory. El listener real fue verificado en loopback y bajo la cuenta restringida.
La configuración pública se generó con el Client ID SPA ya existente, sin mostrarlo.
No había configuración de una excepción L8-E4 activa.

Observación del proceso real, compartida por el operador y sanitizada:

```json
{"probe":"INSTITUTIONAL_READ_SQL","stage":"SQL_UOW_ENTER","adapter":"SqlUnitOfWork"}
{"probe":"INSTITUTIONAL_READ_SQL","stage":"SELECT","operation":"users.findByIdentity","result":"ok","rowCount":0,"durationMs":117.25}
```

El servidor aceptó la autenticación de la solicitud, seleccionó el adaptador SQL y
ejecutó correctamente el lookup de usuario por la identidad validada. Ese lookup
no devolvió filas; la pantalla mostró «0 de 0» y «No hay fichas disponibles para
esta identidad». No se infiere que el usuario disponga de asignaciones ni que el
resto de tablas estén vacías a partir de ese dato.

La consulta de actividades/reportes por periodo quedó **no alcanzada**: sin una
ficha accesible no hay selección autorizada. La política normal de denegación
permanece intacta; tampoco se creó el vínculo de usuario, una ficha o asignaciones.
No se ejecutaron POST/PATCH/DELETE funcionales, DML SQL ni migraciones.

## Correcciones imprescindibles y observación

- Se corrigió el desmontaje de la interfaz durante `InteractionStatus.AcquireToken`.
  Antes, App reemplazaba el árbol por AuthLoading y perdía el resultado de conectar
  la API. Ahora conserva únicamente la vista de una cuenta ya autenticada durante
  esa adquisición; inicio/cierre de sesión, redirecciones y ausencia de cuenta
  mantienen sus barreras. No cambia MSAL, Entra ni la autorización del servidor.
- `start-institutional-read-host.ps1` encapsula el procedimiento existente y delega
  al lanzador aprobado. No pide credenciales, rechaza otra identidad/un ensayo
  previo y restaura configuración y NODE_OPTIONS al cerrar. La observación SQL
  está activada por defecto para este lanzador específico de lectura.
- La observación SQL reutiliza el enfoque L8-E3: solo operación conocida, resultado,
  cantidad de filas y duración; sin SQL crudo, parámetros, filas, tokens ni errores
  originales. Es instrumentación temporal de proceso, sin cambios a repositorios
  ni transporte. El proxy registra solo operación genérica y estado HTTP; no lee
  headers, cuerpo, query ni identificadores para su registro.
- El aviso AzureWebJobsStorage se resolvió iniciando el Azurite aprobado en
  127.0.0.1:10000–10002. Solo almacenó metadatos locales del runtime, no documentos
  ni datos SQL funcionales. No se cambió configuración o permisos de almacenamiento.

No caducó la sesión durante esta lectura. La renovación explícita y sus barreras
se comprobaron con pruebas dirigidas/dobles; no se fuerza la caducidad de un token
real ni se presenta ese escenario como observado con la cuenta FUMC.

## Validación y cierre

41 pruebas dirigidas aprobadas, cuatro comprobaciones de navegador de la regresión
del popup con App/contexto MSAL simulado, TypeScript/compilación correctos,
contratos/fronteras y `git diff --check` correctos. Advertencia conocida de bundle
principal >500 kB. No se repitió toda la suite ni la integración SQL.

Core Tools fue cerrado por el operador y el cierre del puerto 7071 se confirmó.
Se detuvo únicamente el Azurite iniciado por esta tarea tras comprobar su proceso
exacto. React queda disponible en 5173. Para nuevas lecturas, iniciar primero
`npm --prefix api run storage:start` en una consola local y después ejecutar
`api/scripts/start-institutional-read-host.ps1` desde PAIPOC_Test. Conservar ambas
consolas abiertas durante la prueba. Los laboratorios preexistentes no se detuvieron.
Evidencia exclusivamente sanitizada en el directorio ignorado
`api/.test-tmp/block5/`; no se almacenan allí tokens o datos personales.

## Siguiente paso mínimo

Revisar y aprobar de forma acotada el vínculo del usuario PAI con la identidad
institucional, los datos de una ficha/actividad, sus asignaciones y la política
positiva local aplicable. No basta con autenticar la cuenta ni con cambiar filtros.
No se requiere habilitar escrituras del cliente, cambiar permisos Entra o aplicar
0002 para preparar una lectura positiva de las estructuras 0001. La creación de
datos/asignaciones o una excepción local requiere autorización posterior expresa;
no se realiza como efecto de esta validación.

Sin commit, push, merge ni despliegue; sin cambios de permisos o políticas.
