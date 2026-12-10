# Bloque 4 — preparación real de lectura y autorizaciones pendientes

## Resultado posterior del Bloque 5

La interacción real se completó siguiendo este procedimiento: health 200, fichas sin Bearer/inválido 401 y listado autenticado 200 con 0 resultados. La observación real confirmó SqlUnitOfWork y SELECT users.findByIdentity correcto con 0 filas. Se corrigió un desmontaje de App durante AcquireToken. Las lecturas positivas de ficha/periodo permanecen bloqueadas por falta de un vínculo y acceso aplicable; no se crearon datos o asignaciones. Ver `Bloque5_Lectura_Institucional.md` para evidencia, alcance y cierre. Los resultados «pendiente» siguientes se conservan como registro del Bloque 4, no como estado posterior a la ejecución B5.


## Resultado comprobado el 27 de octubre de 2026

| Comprobación | Resultado y alcance |
|---|---|
| SPA local | Tenant coincide con FUMC; Client ID existente con formato válido. No se inventó ni publicó su valor |
| Entra público | GET de metadatos HTTP 200, issuer y JWKS esperados. No demuestra sesión, consentimiento vigente ni acceso de un usuario |
| Configuración inicial | Faltaban origen/scope de API y configuración de identidad del servidor en este proceso |
| Preparación temporal | Configuración construida con los IDs públicos existentes, validada y descartada del proceso. Sin cambios en `.env`, Entra o archivos locales de configuración |
| Host 7071 | No disponible. No se inició bajo otra identidad ni se pidieron credenciales. Health y 401 reales quedan pendientes |
| Migraciones actuales | SqlClient confirmó PAIPOC/pai_poc_dev ONLINE, Shared Memory, 0001 presente, 0002 ausente del historial, ninguna otra migración, cierre confirmado y cero escrituras |
| Incidencia de lectura | El primer cliente nativo conectó, pero `MIGRATION_METADATA_READ` terminó HYT00 y cerró. Una comprobación mínima con SqlClient funcionó. No se atribuye causa ni se cambia timeout/pooling/configuración |
| React/Entra real | Pendiente de la interacción de un usuario FUMC. No se presenta un doble como prueba institucional |

No se volvió a ejecutar la integración SQL, el ensayo desechable, un respaldo ni
la restauración. El catálogo completo y los datos funcionales no se revalidaron en
esta comprobación de historial; antes de aplicar 0002 será obligatorio ejecutar
los verificadores del esquema y datos previstos por su procedimiento revisado.

## Comprobaciones reutilizables sin credenciales

```powershell
node api/scripts/institutional-readiness.mjs
node api/scripts/institutional-readiness.mjs --public-metadata --local-host
```

Requieren el build API existente (`npm --prefix api run build` si falta). El primer
comando solo revisa configuración pública y SHA-256 de los artefactos 0001/0002;
el segundo añade un GET al endpoint público fijo de Microsoft y, si el host local
responde, GET de health y fichas sin Bearer/con Bearer deliberadamente inválido.
No adquiere tokens ni abre SQL. El JSON contiene flags/estados, no configuración
original, headers, contraseñas, tokens u object IDs. `configurationReady` debe
examinarse; terminar el comando no significa que el host o una sesión estén listos.

## Recorrido interactivo pendiente, exclusivamente GET

### 1. Host: consola ya abierta como PAIPOC_Test

Utilizar el método seguro de apertura de consola ya aprobado. No introducir su
contraseña en comandos, chat o archivos. No ejecutar el host desde la cuenta
observadora/administrativa. Si `PAI_L8E4_TRIAL` está presente, detenerse: este
recorrido no activa ni reutiliza silenciosamente una excepción de escritura.

En `D:\PAI\pai-digital-react`, con herramientas independientes ya validadas:

```powershell
$previousB4Identity = [Environment]::GetEnvironmentVariable('PAI_API_IDENTITY_CONFIG')
try {
  if (-not [string]::IsNullOrWhiteSpace([Environment]::GetEnvironmentVariable('PAI_L8E4_TRIAL'))) { throw 'Ensayo previo activo: detener.' }
  $publicB4Configuration = & 'D:/PAI/tools/pai-local-24.22.0-4.16.0/node.exe' 'api/scripts/institutional-readiness.mjs' --session-configuration
  if ($LASTEXITCODE -ne 0) { throw 'Configuración pública no confirmada.' }
  $env:PAI_API_IDENTITY_CONFIG = $publicB4Configuration
  & 'api/scripts/start-http-sql-local.ps1' -ToolsDirectory 'D:/PAI/tools/pai-local-24.22.0-4.16.0'
} finally {
  [Environment]::SetEnvironmentVariable('PAI_API_IDENTITY_CONFIG', $previousB4Identity, 'Process')
  Remove-Variable publicB4Configuration -ErrorAction SilentlyContinue
}
```

El generador selecciona exclusivamente tenant, audience, scope, metadata/JWKS,
versión 2.0, tolerancia existente de 30 segundos y Client ID SPA desde la
configuración pública local. No captura identidad personal ni modifica el
registro Entra. Ante falta de acceso a archivos o fallo del preflight, detenerse
sin ampliar ACL/permisos. El lanzador conserva identidad restringida, aislamiento,
Shared Memory y selección sql-local temporal. No hubo arranque en este bloque.

### 2. React: consola habitual, sin alterar un Vite ya abierto

Usar el origen que **ya esté registrado** en Entra; el ejemplo reutiliza
`http://localhost:5173`. Si el puerto está ocupado, coordinar su uso, sin cerrar
ni reemplazar el proceso existente. Conservar/restaurar las variables del proceso
al terminar; no escribirlas a `.env`:

```powershell
$env:VITE_PAI_API_BASE_URL = 'http://localhost:5173'
$env:VITE_PAI_API_SCOPE = 'api://aca30f77-872a-4cc5-a540-0a7547d95f53/access_as_user'
$env:PAI_DEV_API_PROXY = 'http://127.0.0.1:7071'
npm run dev -- --host 127.0.0.1 --port 5173 --strictPort
```

El proxy sigue siendo GET, loopback y destino fijo. No se cambia CORS ni se
habilita POST/PATCH. No se modificaron loginRequest/msalConfig, el validador
Entra ni la caché MSAL preexistente. No se introdujo ningún almacén adicional de
tokens. No copiar Bearer, respuestas de MSAL o headers de DevTools a archivos/chat.

### 3. Interacción del usuario y matriz de resultados

1. Abrir el origen registrado e iniciar sesión FUMC únicamente en Microsoft.
   En un módulo principal, pulsar **Conectar API institucional**. Si pide un
   consentimiento nuevo o cambiar el registro, cancelar y reportar solo el código
   técnico; no concederlo en este ensayo.
2. Ejecutar el probe `--local-host`: health 200; ficha sin Bearer e inválido 401.
   Estas tres comprobaciones no sustituyen el token real.
3. Con token válido: consultar fichas y un periodo. Lista vacía/404 es resultado
   esperado cuando faltan datos/asignaciones o rige la denegación predeterminada;
   no activar fixtures ni fallback para obtener una respuesta positiva.
4. Para una lectura positiva se necesita un usuario habilitado ligado al tenant y
   object ID verificados, ficha/actividad existentes y una asignación `poc:read`
   habilitada bajo una política temporal **aprobada y aplicable**. Conservar estos
   identificadores solo en el contexto privado del ensayo, no en Git/documentación.
   No se crean ni se cambian asignaciones en este bloque.
5. Para la negativa, utilizar la ficha fuera de alcance que designe el responsable;
   comparar con un ID inexistente: mismo 404, sin detalles. La denegación de
   modificaciones se comprueba antes de red en el cliente y con dobles en los
   controladores: no enviar POST/PATCH reales para demostrarla.
6. Si caduca la sesión o la API devuelve 401, la vista retira datos y ofrece
   **Renovar autorización API**. Después de renovarla, pulsar **Reconectar**.
   No se envían ID tokens ni tokens de otra cuenta; no hay reintento automático.
   Un 403 retira contexto sin convertirlo en autorización nueva.
7. Conservar solo endpoint, HTTP/errorCode, cantidad de registros y booleanos de
   autorización/selección SQL observables. Una respuesta HTTP no demuestra SQL
   duradero. Cerrar el host con Ctrl+C al finalizar.

La política normal continúa `isApplicable: () => false`. Roles de JWT, scopes,
administración M365 y acceso de lectura no conceden `poc:edit-report`. La antigua
excepción L8-E4 admite POST/GET muy concretos y deniega descubrimiento de fichas y
actividades: **no permite validar el recorrido React completo sin otra aprobación
acotada**. No se flexibilizó en este bloque.

## 0002: procedimiento preparado, no ejecutado

Reutilizar `migrations/0002_report_progress/README.md`, up/verify y su manifiesto.
Los cuatro hashes revisados coincidieron. Secuencia autorizable:

1. Resolver explícitamente la condición pendiente de segunda copia independiente o
   su dispensa para este desarrollo. Reutilizar la evidencia del respaldo recuperable
   del Paso 284; no crear copias redundantes. Su restauración y CHECKDB quedaron
   documentados, no se repitieron ni se afirma lectura física actual del `.bak`.
2. Verificar salud/memoria, destino exacto, permisos administrativos existentes,
   esquema 0001, huella y ausencia de artefactos parciales de 0002. Detenerse si
   alguno falla, sin cambios de permisos ni configuración.
3. Con aprobación explícita de migración, ejecutar una vez up con el contexto y
   hashes exigidos por el script; drenar resultados, cerrar y no reintentar ante
   resultados ambiguos. No usar el arnés desechable sobre pai_poc_dev.
4. Ejecutar verify en conexión independiente y comprobar cuatro tablas, relaciones,
   restricciones/índices, columnas de auditoría/idempotencia, historial 0001+0002 y
   huella correspondiente a 0002. Conservar los hashes originales de 0001.
5. Revisar permisos mínimos de tablas/columnas nuevas bajo autorización separada;
   habilitar `progress:true` solo desde composición confiable tras verificar esquema.
   No instalar una política de envío ni un verificador ficticio.
6. Ante fallo, detener y conservar evidencia. No ejecutar down ni restaurar sobre
   pai_poc_dev automáticamente. La recuperación destructiva exige autorización
   separada y revisión del destino/respaldo. El respaldo no se borra.

Un borrador básico usa Reports/AuditEvents/IdempotencyRecords de **0001**; 0002 no
es un requisito técnico para el primer POST de borrador. Sí lo es para progreso
SQL con evidencias/metas/verificaciones/envíos. Se puede aprobar un primer ensayo
de borrador sin acoplarlo a la migración, pero sus escrituras siguen prohibidas
hasta autorización específica y preparación de identidad/datos/limpieza.

## Proveedor documental: requisitos concretos aún pendientes

Se conserva `EvidenceVerifier` y la distinción referencia declarada/archivo
verificado/evidencia válida. El responsable debe identificar sitio, biblioteca
(drive/list IDs), metadatos, límites y vínculo con ficha/actividad/meta/reporte.
No hay repositorio SharePoint aprobado configurado en el proyecto.

Elegir acceso delegado del usuario o identidad de aplicación. Los permisos
Selected permiten acotar recursos, pero requieren consentimiento, asignación
explícita al recurso y token adecuado; no son acceso automático. No se propone
conceder acceso global ni se realizan grants. Véase la [documentación oficial de
permisos Selected](https://learn.microsoft.com/en-us/graph/permissions-selected-overview).

Un adaptador futuro debe comprobar archivo, tipo/tamaño, versión inmutable,
digest SHA-256 verificable y derecho del usuario a usarlo en ese reporte. El modelo
Graph expone identidades y versiones de [driveItem](https://learn.microsoft.com/en-us/graph/api/resources/driveitem?view=graph-rest-1.0);
no se considera un eTag sustituto del digest ni una referencia prueba de existencia.
No almacenar enlaces firmados como referencia opaca.

Si se usa delegación desde la API a Graph, se requiere el token destinado al
servicio posterior y la configuración aprobada correspondiente; el Bearer de PAI
no se reenvía como si fuera de Graph. La alternativa [On-Behalf-Of de Microsoft](https://learn.microsoft.com/en-us/entra/identity-platform/v2-oauth2-on-behalf-of-flow)
requiere decisiones y configuración adicionales; no se implementó ni se creó una
credencial. Acceso de aplicación no prueba por sí solo el permiso del usuario.

Dashboard y referencias existentes permanecen conectados a consultas autorizadas.
No se obtuvieron datos de un usuario real en este bloque, por lo que no se declaran
indicadores institucionales positivos, porcentajes ni nuevos umbrales.

## Mínimo para el siguiente ensayo extremo a extremo

- **Acción del usuario, sin nueva concesión:** sesión interactiva FUMC y arranque
  restringido con configuración temporal; no entregar credenciales al agente.
- **Aprobación funcional acotada:** identidad validada, ficha/actividad y política
  positiva local de lectura/edición, con asignaciones exactas y vigencia aprobada.
  El flujo normal denegado no se cambia implícitamente.
- **Autorización de escritura real:** habilitar exclusivamente los métodos/rutas del
  ensayo, preparar padres sintéticos y permitir un único POST con clave fija;
  verificar commit independiente y GET tras reinicio. Definir inventario exacto,
  limpieza administrativa selectiva y detención ante inventario inesperado.
- **0002 y almacenamiento, por separado:** solo si el alcance incluye progreso SQL
  o archivos; requieren las aprobaciones y precondiciones anteriores. El envío
  institucional permanece fuera del ensayo.

Validación de código: 279 pruebas dirigidas aprobadas, TypeScript, compilación API
y frontend, contratos y fronteras correctos. Cinco comprobaciones nuevas de
navegador validaron caducidad/renovación/reconexión y conservación de periodo con un doble MSAL, no con Entra
real. Sin solicitudes repetidas automáticamente ni pérdida de aislamiento.
Advertencia conocida de bundle principal >500 kB. Sin migraciones, escrituras SQL,
cambios de permisos/Entra, respaldos nuevos, commit, push ni despliegue.
