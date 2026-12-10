# Paso 276 — Demostración funcional del backend PAI

## Integración institucional posterior — Bloque 2

La demostración de este documento sigue disponible y aislada en `/demo.html` o Espacio funcional. Los módulos principales de React ahora seleccionan el cliente institucional **de solo lectura** cuando existe configuración explícita y acceso MSAL a la API; no abren el laboratorio como fallback. La configuración ausente se muestra como pendiente. No se cambia el recorrido memory ni se habilita el envío. Los comandos temporales, endpoints conectados, pruebas con dobles, ensayo SQL desechable y bloqueos de escritura se documentan en `React_API_Institucional.md`. La nueva conexión React/Entra real y la escritura HTTP duradera no se declaran validadas.


## Bloque 1 — consolidación funcional, 27 de octubre de 2026

Se conserva React → HTTP local → controladores/servicios existentes → MemoryUnitOfWork. No se cambia la composición institucional, la autenticación Entra ni la política de denegación. El recorrido de laboratorio usa identidades sintéticas explícitas y no demuestra escritura institucional ni SQL duradero.

### Funcionalidades y límites revisados

| Módulo | Operativo en laboratorio | Pendiente y motivo |
|---|---|---|
| Fichas | Listado, búsqueda, dependencia, detalle y comprobación de acceso; respuestas cruzadas se rechazan | Catálogo institucional, nombres/tipos y relaciones adicionales no se inventan |
| Actividades y metas | Consulta autorizada, búsqueda, meta ilustrativa identificada y continuidad de borradores existentes | Crear/editar indicadores, responsables, programación y metas institucionales requiere contratos aprobados; no hay endpoints de catálogo para esas escrituras |
| Avances | Carga explícita por actividad/periodo; crear, consultar, editar; DecimalText exacto, versión e idempotencia | Logros/dificultades se conservan en una única narración. Campos separados y observaciones de revisión no existen en el contrato actual |
| Evidencias | Declaración, consulta y búsqueda; verificación de pertenencia a reporte/actividad/ficha/periodo mediante el contexto y controles API | Referencias opacas no demuestran archivo existente; no hay carga real ni verificador institucional. Asociación a metas depende de una política institucional de objetivos |
| Seguimiento | Filtros, detalle interno, estado técnico, versión, auditoría consultable y búsqueda de historial | No se activan envío, aprobación, devolución ni cierre; falta política aprobada y evidencia verificada |
| Dashboard | Conteos operativos por contexto, filtros y señales de registro; actualización tras operaciones confirmadas | Fórmulas institucionales, catálogo de líneas, ponderaciones y evidencia válida siguen pendientes |

### Recorrido reproducible

1. Backend: `npm --prefix api run demo:http` (127.0.0.1:7072). Frontend: `npm run demo:ui` (127.0.0.1:5186/demo.html). No requiere SQL ni credenciales institucionales para el laboratorio.
2. **Fichas → Ver ficha → Actividades y metas**. Seleccionar **Registrar avance** o **Continuar borrador** si ya existe en el periodo consultado.
3. En **Registro de avances**, usar **Cargar actividad y periodo** para consultar antes de escribir: se abre el borrador existente o se limpia el formulario para un periodo sin registro. Completar descripción y cantidad exacta y guardar.
4. En **Evidencias**, seleccionar el reporte, declarar metadatos sintéticos y consultar/filtrar sus referencias. El reporte conserva versión y auditoría; no se carga un archivo.
5. En **Seguimiento**, consultar el detalle, filtrar historial y editar desde Registro de avances. En **Dashboard**, consultar el mismo periodo para observar conteos confirmados.

### Correcciones técnicas

- Se comprueban IDs, relaciones y periodo antes de aplicar respuestas HTTP a la vista; la auditoría se limita a los reportes cargados. Los endpoints conservan la responsabilidad de autorizar cada solicitud.
- Al cambiar de ficha se limpian campos de avance del contexto anterior. Una actividad con reporte existente ofrece continuar el borrador.
- Se muestra **Cambios sin guardar** y se permite cancelar la sustitución del avance al cargar otro registro/periodo. El cierre/recarga de página avisa si hay un avance modificado u operación ambigua; no se persisten formularios ni claves en almacenamiento del navegador. El aviso no sustituye guardar el borrador y no garantiza conservarlo tras cerrar la página o desmontar el módulo principal.
- Una respuesta de escritura o lectura de confirmación ambigua retiene la solicitud original exclusivamente en memoria. **Recuperar operación original** es manual, con la misma clave, payload e identificador de evidencia; no hay reintentos automáticos ni nuevas claves para ocultar el resultado incierto. El contexto y los formularios de escritura quedan protegidos mientras se resuelve. Un rechazo HTTP definitivo libera la operación; un conflicto no sobrescribe los campos del usuario.
- Evidencias e historial incorporan búsqueda y contexto visible. Los formularios de actividad/periodo se adaptan a móvil. «Ficha de reporte» permanece fuera de la navegación.

### Validación del bloque

- 40 pruebas dirigidas de presentación, cliente, Dashboard y consistencia/recuperación; 13 HTTP de laboratorio (incluyen asociación fuera de periodo/actividad, versión obsoleta y replay de evidencia sin cambios parciales).
- Una única ejecución integral de cierre: **973/973 pruebas API**, sin fallos ni omitidas. Incluye compilación API, contratos y fronteras. Compilación frontend/TypeScript correcta; advertencia conocida del bundle principal >500 kB.
- Dos comprobaciones de Chrome automatizadas: **16 verificaciones** en total, sin excepciones JS. Creación/edición/evidencia, pérdida simulada de respuesta tras escritura en memoria y recuperación sin duplicados, conflicto, consulta de periodos, cancelación de descarte, detalle, Dashboard y móvil sin desbordamiento. Resultados/capturas ignorados en `api/.test-tmp/block1/`.
- No se ejecutan migraciones, SQL, cambios de permisos, autenticación institucional ni envío. Sin commit, push, merge o despliegue.

### Bloque 2 propuesto y criterios de aceptación

1. Integrar el cliente institucional React con los endpoints usando access token Entra y configuración explícita del entorno; mantener separado el laboratorio, sin fallback. Requiere identidad de prueba y asignaciones institucionales autorizadas, sin sustituir la política actual. Aceptación: 401/404 coherentes, consultas limitadas por ficha y ninguna ruta de laboratorio disponible como fallback de producción.
2. Precisar con Planeación contratos de indicadores/responsables/programación, dificultades separadas, observaciones y política de revisión. Aceptación: contratos y reglas aprobados antes de formularios de administración o nuevas transiciones.
3. SQL: aplicar 0002 únicamente con autorización posterior y condiciones de respaldo acordadas. L8-E4 HTTP duradero sigue pendiente; estas pruebas memory no lo cierran. Aceptación: migración/verificador e integración autorizada sin datos residuales y sin ampliar permisos.
4. SharePoint/archivos: seleccionar proveedor y permisos, contrato de referencia opaca y verificador confiable ligado al reporte/usuario. Aceptación: existencia, autorización, tipo, tamaño y vigencia comprobados por servidor; referencias declaradas solas nunca habilitan envío.


## Dashboard revisado — 27 de octubre de 2026

Acceso principal: **Dashboard** (composición existente `ModuleContent` → `DashboardPage`). En desarrollo local, aceptar explícitamente el uso de datos sintéticos para abrir el panel compartido. Acceso directo de laboratorio: `http://127.0.0.1:5186/demo.html` → **Dashboard**. Iniciar con `npm --prefix api run demo:http` y `npm run demo:ui` en dos consolas. No hay nueva ruta de módulo ni cambios en autenticación.

Se revisaron los dos prototipos originales `spfx_webpart_pai_ciclo_completo.html` y `spfx_webpart_pai_mockup_menus_funcionales.html`: orientan la distribución de indicadores, líneas y semáforos; sus cifras ilustrativas y umbrales no se trasladan como datos o reglas institucionales.

- Funcional: conteo de actividades con reporte y borradores por ficha/periodo; referencias declaradas consultadas para todos los reportes de ese alcance; señales de ausencia de reporte, borrador y otro estado técnico. No son porcentajes de cumplimiento.
- Filtros: ficha/dependencia autorizada, vigencia y trimestre para periodos `AAAA-QN`. Se aplican mediante consulta HTTP explícita a los endpoints existentes. Periodos opacos no se reinterpretan. No se agregan datos de otras fichas.
- Pendiente: avance institucional, ponderaciones y programación; avance por líneas y su catálogo/relaciones; cumplimiento por dependencia y umbrales institucionales; archivos verificados/evidencias válidas para envío. Línea estratégica aparece deshabilitada, con motivo visible.
- Fallo de consulta de evidencias: resultado no disponible, nunca cero inventado ni fallback local. El Dashboard principal explica la integración institucional pendiente; el laboratorio conserva su acceso explícito y aislamiento local.
- Validación: 33 pruebas de Dashboard/cliente/vistas/reporte y 11 HTTP de laboratorio; contratos, fronteras y compilación frontend correctos. Cinco comprobaciones de navegador, escritorio/móvil, sin excepciones JS. Capturas ignoradas en `api/.test-tmp/dashboard/`. Advertencia de tamaño de bundle principal superior a 500 kB, sin fallo de compilación.
- No se modifican SQL, permisos, autenticación, envíos ni contratos backend. No existe módulo «Ficha de reporte»; el detalle continúa dentro de Seguimiento.


## Corrección de arquitectura funcional vigente

«Ficha de reporte» no es un módulo ni un tipo de ficha institucional. Se retiró
del menú lateral, pestañas y accesos principales; el recorrido conserva Dashboard,
Fichas, Actividades y metas, Registro de avances, Evidencias y Seguimiento.
Consultar un reporte abre un detalle interno de Seguimiento con ese módulo activo;
editar lleva a Registro de avances y las referencias se gestionan en Evidencias.
Los enlaces históricos de reporte siguen funcionando como detalle interno o
abren Registro de avances si todavía no existe un borrador. No se elimina ningún
controlador, repositorio, contrato o registro del backend.

Los apartados del Paso 288 se conservan como evidencia histórica de la
interpretación corregida, no como definición funcional vigente. El formulario y
las consultas se reutilizan; no se crea otra clase de ficha.

### Estructuras originales encontradas, sin modificar su modelo

- PAI-006 §2: **40 fichas visibles que combinan formulación y seguimiento**, por
  dependencia/unidad. No documenta un catálogo aprobado de tipos independientes
  «académica», «administrativa» o «ficha de reporte».
- PAI-005 §2: **FichaPAI**, con id, vigencia, dependencia/unidad responsable,
  versión de formulación y estado, como modelo conceptual propuesto. Contiene
  metas, actividades, indicadores y programación. El ReporteTrimestral de §3 es
  una entidad distinta vinculada a ficha/periodo, no una tipología de ficha.
- PAI-006 §3: formulación A:O (iniciativa, compromisos, fuente, código/meta,
  actividades, indicador, peso, programación T1–T4, producto y presupuesto);
  seguimiento P:AO (avance trimestral, totales/porcentajes, logros, dificultades,
  evidencias y anotaciones de Planeación). Las fórmulas y reglas pendientes no
  se convierten en funcionalidades aprobadas por esta revisión.
- **Resumen** es el índice; **Consolidado** la agregación. No son tipos nuevos de
  ficha ni módulos adicionales. Las hojas ocultas `Plan de acción L1 CA`,
  `Plan de acción L2 RE  ` y `Plan de acción L3 GI` son referencias por línea cuyo
  uso activo no está confirmado; no se promueven a módulos o categorías aprobadas.

Los 40 nombres/códigos de hoja, conservando la escritura del inventario:

```text
VA01 FCS02 FI03 FISP04 FISN05 FISC06 Fo07 FoSP08 FoSN09 PS011
TO12 ND013 NDSP14 CP15 ADM16 FIN17 PRA18 BB19 MCV20 LAB21 INV22 INN23
VE01 CO02 ME03 BI04 FC05 CI06 EG07 RI08 PE09 IPS10 CC11
SGE01 PLA02 FIN03 GH04 GTI05 ADQ06 INF07
```

Comprobación de solo lectura del Excel original, hoja Resumen, columnas A/B:

| Código | Nombre escrito en el índice | Celdas |
|---|---|---|
| VA01 | Vicerrectoría Académica | A6/B6 |
| FCS02 | Facultad de Ciencais de la Salud | A7/B7 |
| FI03 | Fisioterapia Medellín | A8/B8 |
| SGE01 | Secretaria General | A42/B42 |
| PLA02 | Planeación y Calidad | A43/B43 |
| GTI05 | Gestión TIC | A46/B46 |
| ADQ06 | Adquisiciones BS | A47/B47 |

Se conserva la grafía de origen, incluida «Ciencais»; no se homologan códigos ni
se corrigen nombres del catálogo sin validación de Planeación. No se infiere que
una unidad, sede o programa sea un tipo de ficha por su nombre o prefijo.

Validación de la corrección: 24 pruebas dirigidas y TypeScript/build correctos;
Chrome confirmó los seis módulos, consulta interna bajo Seguimiento, edición y
evidencias en sus módulos y navegación móvil, sin excepciones JavaScript.
No se ejecutaron migraciones, SQL, cambios de backend, commit, push o despliegue.

---

## Paso 288 — Ficha del reporte de seguimiento disponible

Ruta directa de laboratorio:
`http://127.0.0.1:5186/demo.html#reporte/nuevo?activity=synthetic-activity-alpha-1&period=2026-Q4`.
Si ya hay un borrador para esa actividad/periodo, se abre el guardado; si no,
presenta el formulario nuevo sin escribir. Al guardar, la URL pasa a
`#reporte/{id}` y permite consultar el mismo registro al recargar, mientras siga
vivo el backend de memoria. No demuestra persistencia tras reiniciar ese backend.

Accesos: Inicio → Abrir ficha de reporte; Fichas → Ficha de reporte;
Actividad → Abrir ficha de reporte; Seguimiento → Ficha de reporte.
En el portal principal, Reporte trimestral reutiliza esta misma vista con la
aceptación de laboratorio y la autenticación existente, sin un segundo formulario.

Secciones: encabezado e identificador/estado; ficha/dependencia/ciclo; periodo y
consulta de otro periodo; actividad y meta ilustrativa; registro cuantitativo y
narración; observaciones pendientes; referencias declaradas; estado/historial;
acciones. Abrir otro periodo solo lee y no modifica la identidad del reporte
existente; se advierte que recargar reemplaza los campos no guardados.

| Campos funcionales | Campos pendientes, no persistidos ficticiamente |
|---|---|
| Ficha, dependencia por ID, ciclo, actividad y periodo | Cabecera trimestral consolidada y versiones institucionales de PAI-005 |
| quantity como DecimalText exacto, narrative, versión opaca y fechas UTC | Cantidad prevista, unidad, ponderaciones, fórmula y porcentaje de cumplimiento |
| Referencia opaca, nombre, MIME, tamaño y estado declarado | Archivo real, verificación confiable y validez para envío |
| Eventos de creación/edición/declaración y estado técnico | Observaciones independientes de Planeación, dificultades, decisiones y transiciones |

La revisión de PAI-005 §3 y domain/entities confirma que Report es actualmente
un detalle técnico por actividad/periodo, no su cabecera consolidada propuesta.
La vista declara ese límite y no convierte narrative en observación de Planeación.
No inventa aprobaciones, responsables o campos nuevos de backend.

ReportSheet reutiliza como slots los únicos formularios save/associate existentes.
El modelo de vista carga los recursos mediante los GET actuales y comprueba su
coherencia ficha/actividad/reporte antes de mostrarlos; ante ruta ajena o error
no conserva visible una ficha anterior. Los permisos visibles proceden del
servicio de autorización de laboratorio validando su JWT sintético y se cierran
si faltan; todos los comandos conservan validación de autorización en el backend.
No se concede acceso por URL. El endpoint `/session` sigue siendo metadatos del
arnés local, no una nueva autoridad institucional.

Endpoints reutilizados: GET fichas, ficha, actividades, reportes por periodo,
reporte por ID y evidencias; POST reporte y referencia; PATCH reporte con versión
esperada; inspección de auditoría exclusiva de laboratorio. No hay nuevos
contratos de escritura. El borrador debe guardarse antes de asociar referencias;
cada operación se confirma por separado. No se presenta ese recorrido como una
única transacción que agrupe varios clics HTTP.

Validación: 38 pruebas dirigidas, TypeScript/build frontend correctos. Chrome
completó 14 comprobaciones del recorrido Ficha → Actividad → ficha de reporte →
registro → referencia → guardar → consultar/recargar URL → editar, replay sin
duplicados, accesos desde seguimiento/tablero y rechazo de actividad ajena o
reporte inexistente sin mostrar datos previos. Cero excepciones JavaScript.
Consulta de otro periodo comprobada sin escrituras. Vista móvil revisada y
encabezado corregido para que no comprima el título entre icono y estado.
Capturas locales: `api/.test-tmp/paso288/sheet-desktop-overview.png`,
`sheet-saved-desktop.png`, `sheet-mobile-overview.png` y `sheet-mobile.png`;
se mantienen ignoradas por Git y no incluyen identidades institucionales.

```powershell
# Dos consolas, desde la raíz (si los servidores de demo están detenidos).
npm --prefix api run demo:http
npm run demo:ui
```

No se ejecutaron SQL, migraciones o Entra real; no se habilitó envío institucional.
El alcance sigue siendo sintético y en memoria.

---

## Paso 287 — Versión consolidada para Planeación (27/10/2026)

El recorrido usa una sola implementación React:
`src/features/planning-workspace/PlanningWorkspace.tsx`. La entrada `demo.html`
reexporta ese componente; la aplicación principal lo carga de forma diferida a
través de `WorkspaceEntry`, sin copiar formularios, servicios o lógica de estado.
Comparte filtros, validaciones, badges y vocabulario de proceso. El adaptador de
datos sigue siendo el HTTP local en memoria explícitamente identificado.

En el portal principal, tras el inicio de sesión existente, los módulos Gestionar
PAI, Reporte trimestral, Evidencias, Validación de avances y Dashboard ofrecen el
espacio de laboratorio en su vista correspondiente; también existe Espacio
funcional para el recorrido completo. Requiere desarrollo local y marcar la
aceptación de datos sintéticos. No se reemplaza la sesión institucional por el
actor ALFA. No hay peticiones demo antes de la aceptación. En producción la puerta
de entrada queda cerrada; el código compartido se empaqueta como chunk diferido,
pero `demo.html` no se publica en el build predeterminado. No se modificó MSAL.

### Inicio

Desde la raíz, dos consolas:

```powershell
npm --prefix api run demo:http
```

```powershell
npm run demo:ui
```

Abrir `http://127.0.0.1:5186/demo.html`. El portal principal en `/` conserva su
autenticación y necesita el redirect URI institucional previamente autorizado;
no se modifican registros Entra para presentar la demo. El adaptador de laboratorio
acepta los orígenes locales explícitos 5173 y 5186, manteniendo loopback, Host,
cabecera de demostración y rechazo de credenciales del cliente. No iniciar ni
reiniciar Vite/5173 para este recorrido. Ctrl+C en las dos consolas termina la demo;
reiniciar únicamente el backend reinicia su memoria sintética.

### Guion de 7 minutos

| Tiempo | Recorrido | Qué mostrar |
|---|---|---|
| 0:00–1:00 | Inicio | Datos sintéticos, memoria temporal e indicadores calculados. No SQL ni autenticación institucional de ALFA. |
| 1:00–2:00 | Fichas | Buscar `acompanamiento` sin tilde, filtrar dependencia, limpiar búsqueda vacía y comprobar 404 de BETA sin revelar datos. |
| 2:00–3:00 | Actividades y metas | Buscar `seguimiento`, observar el orden original, limpiar y seleccionar una actividad. Metas rotuladas ilustrativas. |
| 3:00–4:15 | Avances | Probar cantidad `1,5`: error comprensible sin escritura. Guardar `1.500`, periodo `2026-Q4` y narración sintética. Repetir última solicitud con la misma clave: mismo resultado, sin duplicados. |
| 4:15–5:15 | Evidencias | Una URL como referencia se rechaza. Declarar `demo:objeto:287`, nombre `Acta sintética.pdf`, MIME PDF y 1024 bytes. No se carga ni verifica un archivo. |
| 5:15–6:15 | Seguimiento | Consultar reporte, cantidad exacta, referencias y auditoría. Buscar narración y filtrar actividad/estado técnico. Escribir otro periodo no relabela resultados hasta Consultar. |
| 6:15–7:00 | Estados y límites | Mostrar los siete nombres del dominio, sin transiciones habilitadas; borrador técnico no equivale a Abierto. Envío deshabilitado y decisiones institucionales pendientes. |

Si ya existe un borrador para actividad/periodo, abrirlo y editarlo; no presentarlo
como una creación nueva. Para comenzar el guion desde cero basta reiniciar el
backend de memoria; no hay limpieza ni consultas SQL.

### Mejoras y correcciones verificadas

Revisión del adjunto de integración completa: las capacidades anteriores se
reutilizaron. Se completaron mensajes específicos y sanitizados para 401/403,
además de 404/409/red. Un 409 ahora ofrece «Consultar versión actual (solo lectura)»:
no cambia los campos pendientes. Solo «Cargar esta versión y descartar mis cambios»
adopta explícitamente el contenido vigente; no repite el guardado ni escribe.
También permite inspeccionar un borrador ya existente al encontrar unicidad.

Chrome completó el recorrido de apertura/tablero, ficha, actividades, creación,
lectura, edición, referencia declarada, seguimiento/auditoría y denegación de BETA.
Una actualización intercalada por HTTP de laboratorio provocó versión obsoleta
y 409: revisión y adopción mantuvieron el número de eventos sin nuevas escrituras;
los campos pendientes se conservaron hasta la elección explícita. La prueba no
equivale a concurrencia SQL ni autenticación institucional real. Diez comprobaciones
correctas y cero excepciones JavaScript, incluido panel de conflicto móvil sin
desbordamiento. Quince pruebas dirigidas de cliente/modelo de vista aprobaron esta
ampliación y la compilación frontend terminó correctamente; no se repitió la suite
general ni pruebas HTTP backend sin cambios. Evidencia en el mismo paso287 local.

Para mostrar la recuperación de versiones (opcional, hasta 10 minutos), abrir el
mismo borrador en dos pestañas de la demo; guardar una edición en la primera y
luego intentar guardar desde la segunda sin recargarla. Mostrar el 409 y consultar
la versión actual antes de elegir descartar cambios. Son dos vistas del mismo
actor sintético, no dos identidades institucionales ni conexiones SQL comprobadas.

- Búsqueda por palabras, sin distinción de mayúsculas/tildes, sobre datos ya
  autorizados. Fichas por texto/dependencia; actividades por descripción, ID o
  meta ilustrativa; reportes por narración, ID, cantidad, actividad y estado técnico.
- Conteos visibles/total, resultados vacíos con limpieza de filtros, contexto
  persistente de ficha/periodo, tablas con encabezados y estados técnicos explícitos.
- Errores por campo con foco/ARIA, contador de descripción, ayuda de formato,
  DecimalText sin conversión numérica, referencia opaca sin URL/ruta y bytes seguros.
  Son validaciones de presentación: el backend sigue validando cada comando.
- Periodo del borrador, periodo escrito del filtro y periodo realmente consultado
  separados. Selección vacía de reporte limpia detalle y evidencias. La numeración
  de actividad conserva el orden original incluso al filtrar.
- Los nombres Abierto, Enviado, En revisión, Devuelto con observación, Validado,
  Socializado y Cierre del informe proceden de `domain/planning`, mediante metadatos
  del arnés; no hay un catálogo distinto inventado en React ni acciones nuevas.
- La tarjeta móvil de ficha usa una distribución que mantiene legible el título;
  pestañas internas al incrustar el componente evitan duplicar barras laterales.

Validaciones del Paso 287: **24 pruebas dirigidas** del modelo de vista, cliente y
HTTP local; frontend TypeScript/build, contratos y fronteras correctos. Se
reutilizaron las pruebas HTTP afectadas por los metadatos nuevos sin repetir la
suite general. Chrome completó 13 comprobaciones nuevas y una comprobación visual
móvil posterior, con cero excepciones JavaScript. Evidencia en
`api/.test-tmp/paso287/`, ignorada por Git. La verificación incrustada se hizo sobre
el componente aislado; no se repitió el inicio de sesión Entra ni se declara una
nueva validación institucional positiva. Persiste el aviso de bundle principal
superior a 500 kB, sin impedir la compilación.

```powershell
node --test api/tests/workspace-view.test.mjs api/tests/demo-client.test.mjs api/tests/demo-http.test.mjs
npm run build
npm --prefix api run check:contracts
npm --prefix api run check:boundaries
```

Para SQL real siguen pendientes la autorización específica de 0002 en
`pai_poc_dev` sin segunda copia externa, su aplicación/verificación, los permisos
runtime que se aprueben por separado y una composición institucional positiva
con reglas/proveedores confiables. El adaptador de laboratorio no se convierte
en institucional cambiando una variable. L8-E4 duradero, almacenamiento y envío
institucional permanecen pendientes; no se aplicaron migraciones ni permisos.

---

## Paso 286 — Recorrido React + HTTP local disponible (27/10/2026)

Se añadió una demostración visual separada en `/demo.html`. No modifica el acceso
Entra de `/`, las Azure Functions ni la composición institucional predeterminada.
La interfaz usa los mismos controladores, servicios, codecs, autorización y
MemoryUnitOfWork del backend mediante un adaptador HTTP exclusivo de laboratorio.
Se reutilizan JWT firmados efímeros y asignaciones sintéticas de los fixtures
aprobados; no se presentan como autenticación institucional real.

### Arranque reproducible, sin SQL ni credenciales

Desde la raíz, en **dos consolas** con las dependencias existentes:

```powershell
# Consola 1: compila/verifica el backend y lo inicia solo en 127.0.0.1:7072.
npm --prefix api run demo:http

# Consola 2: inicia React solo en 127.0.0.1:5186 y abre la demostración.
npm run demo:ui
```

Abrir `http://127.0.0.1:5186/demo.html`. No iniciar Core Tools, Azurite, SQL Server,
Entra ni el arnés L8-E4. No se requieren cambios de `.env` ni configuración SQL.
Los puertos son distintos del Vite previamente utilizado en 5173. Si están
ocupados, resolver el proceso propio; no seleccionar otro destino automáticamente.
Para terminar, Ctrl+C en ambas consolas. Reiniciar el backend crea memoria vacía;
recargar React conserva la memoria mientras ese proceso siga activo.

### Recorrido de presentación

1. **Inicio:** tablero calculado a partir de fichas, actividades, reportes y
   auditoría de la instancia en memoria. Todos los datos se identifican como
   sintéticos; no son cifras institucionales.
2. **Fichas:** ALFA aparece para la identidad de laboratorio. «Probar acceso a
   otra ficha» comprueba el 404 de BETA sin revelar sus datos.
3. **Actividades y metas:** detalle de ALFA, dos actividades y metas claramente
   ilustrativas, sin convertirlas en catálogo institucional o reglas de medición.
4. **Registro de avances:** crear borrador, cantidad decimal conservada como
   texto, narración Unicode y periodo; editar con versión esperada. «Repetir
   última solicitud» reutiliza exactamente clave/cuerpo y recupera el resultado
   original sin duplicar reporte ni auditoría. No hay reintentos automáticos.
5. **Evidencias:** seleccionar el borrador y declarar una referencia opaca,
   nombre, MIME y tamaño. Se muestra «Declarada · archivo no verificado».
   No hay carga, descarga ni prueba ficticia de existencia del archivo.
6. **Seguimiento:** consultar reportes por periodo, detalle, edición y eventos
   reales de auditoría en memoria. Estado técnico `poc-draft` rotulado Borrador;
   no se interpreta como aprobación o estado institucional Abierto. Envío a
   Planeación deshabilitado; devoluciones y demás transiciones no implementadas.

### Endpoints y niveles de evidencia

React llama por el proxy local `/demo-api` a los controladores existentes:

- GET `/api/poc/fichas`, `/fichas/{id}`, `/fichas/{id}/actividades` y
  `/fichas/{id}/reportes?period=2026-Q4`.
- POST `/api/poc/actividades/{id}/reportes`; GET/PATCH `/api/poc/reportes/{id}`.
- POST/GET `/api/poc/reportes/{id}/evidencias`; GET `/api/poc/reportes/{id}/envio`.
- POST `/api/poc/reportes/{id}/enviar` permanece bloqueado (409 en la prueba).
- Health reutiliza el controlador existente. `/demo-api/session` devuelve solo
  metadatos sintéticos y metas ilustrativas; `/demo-api/audit` es una inspección
  exclusiva del arnés, no un nuevo endpoint institucional de auditoría.

**HTTP real local con identidad de laboratorio**, diferente de las pruebas de
controladores en proceso del Paso 276 y de HTTP con Entra real de L8-E3. Tokens y
claves efímeras quedan en RAM del backend; el navegador no recibe tokens. No
acepta credenciales Bearer de clientes. Backend ligado a loopback, guard de Host,
origen y cabecera explícita; proxy restringido a clientes/Host locales. El CLI
rechaza entornos alojados/producción y bloquea carga del controlador SQL.
La demostración no se incluye en el build de producción por defecto y su entrada
exige desarrollo local; no hay variable que altere el validador institucional.

### Resultado comprobado

TypeScript frontend/backend, contratos y fronteras correctos. **199 pruebas
dirigidas aprobadas**, incluidas 15 nuevas de HTTP/cliente de demostración.
Verifican lecturas positivas, denegación, actualización/versiones obsoletas,
idempotencia, auditoría, referencias no verificadas, reglas ausentes, rechazo de
URL como referencia, errores sanitizados, precisión decimal y Unicode fragmentado
entre paquetes HTTP. El cliente no reintenta ni sustituye errores por datos locales.

Prueba real en Chrome de escritorio y móvil: ocho comprobaciones correctas,
creación de borrador y referencia por HTTP, replay sin duplicación, dos eventos
de auditoría, envío deshabilitado, menú móvil sin desbordamiento y cero excepciones
JavaScript. Capturas/resultados locales en `api/.test-tmp/paso286/`, ignorados por
Git. Se corrigió EBUSY del watcher de Vite excluyendo temporales y compilados del
backend, sin intervenir el Vite existente de 5173.

```powershell
node --test api/tests/demo-client.test.mjs api/tests/demo-http.test.mjs api/tests/backend-demo.test.mjs api/tests/report-progress.test.mjs api/tests/http-fichas.test.mjs api/tests/http-reportes.test.mjs api/tests/authorization.test.mjs api/tests/functions-registration.test.mjs
```

Pendientes: reglas/catálogo de metas y revisión institucional, almacenamiento y
verificación confiables, integración positiva con identidad institucional y
persistencia SQL duradera desde HTTP. 0002 no se aplica: su procedimiento revisado
permanece en `migrations/0002_report_progress/README.md` y
`scripts/sql/paso283-backup/README.md`, pendiente de autorización específica para
continuar sin segunda copia externa. No repetir respaldos ni bloquear la demo.

---

Preparada y ejecutada el 26/10/2026 para la presentación del 27/10/2026.
Datos sintéticos, persistencia en memoria y dobles de identidad ya existentes.
No requiere navegador, Core Tools, SQL Server, object ID institucional ni contraseña.

## Comando único

Desde `D:\PAI\pai-digital-react`, con Node.js 24 y las dependencias existentes:

```powershell
npm --prefix api run demo:backend
```

El comando verifica fronteras y contratos, compila TypeScript y ejecuta
`scripts/demo-backend.mjs`. Resultado esperado: ExitCode 0, `status: OK`,
`mode: memory-only`, 16 respuestas de controladores HTTP y nueve comprobaciones
funcionales. Cada ejecución empieza con una memoria nueva; no deja registros
persistentes, tokens, servidor ni procesos de demostración activos.

El ejecutor bloquea la carga del controlador nativo y las solicitudes externas.
Debe mostrar `nativeDriverLoads: 0` y `externalNetworkRequests: 0`. Aunque el
operador tenga sql-local en su entorno, esta herramienta está definida
exclusivamente como demo en memoria; no cambia el selector de la aplicación.

## Recorrido y resultados comprobados

| Paso | Operación | Resultado esperado |
|---|---|---|
| 1 | GET fichas sin Bearer / con Bearer inválido | 401 / 401 |
| 2 | GET fichas del actor sintético ALFA | 200; solo ALFA |
| 3 | GET detalle de ALFA | 200; dependencia, ciclo y versión |
| 4 | GET ficha BETA no autorizada / inexistente | 404 / 404 con el mismo cuerpo |
| 5 | GET actividades de ALFA | 200; dos actividades de esa ficha |
| 6 | GET reportes del periodo antes de crear | 200; lista vacía |
| 7 | GET reportes de BETA con identidad ALFA | 404 |
| 8 | Precondición de envío programado sin referencias de evidencia | INVALID_VALUE, sin escrituras; solo dominio |
| 9 | Misma precondición con una referencia sintética | Aceptada; no valida un archivo ni ejecuta envío |
| 10 | POST de borrador sin periodo obligatorio | 400 |
| 11 | POST de avance válido en borrador | 201 |
| 12 | Repetir el POST con la misma clave y contenido | 201; mismo ID y versión originales |
| 13 | Reutilizar la clave con contenido diferente | 409 |
| 14 | GET reportes del periodo después de crear | 200; un solo reporte |
| 15 | GET reporte por ID | 200; mismos valores, Unicode y decimal exacto |
| 16 | GET del reporte con identidad BETA | 404 |
| 17 | Inspección directa de auditoría e idempotencia | Un evento de creación, una reserva completada y snapshot histórico coincidente |

La salida separa las 16 respuestas HTTP de las comprobaciones de contenido,
precondiciones de dominio e inspección directa. Los contadores finales deben ser:

```json
{"reports":1,"audit":1,"reservations":1,"completions":1}
```

Esto verifica que la repetición idempotente no vuelve a invocar creación de
reporte, append de auditoría ni reserva/finalización. También se comprueban los
registros resultantes en memoria, el actor de auditoría, before=null y el snapshot
completo, no solamente los códigos HTTP.

## Endpoints ejercitados

Todos se invocan mediante `HttpRequest` sobre los controladores existentes,
compuestos con los servicios reales y MemoryUnitOfWork:

- GET `/api/poc/fichas`
- GET `/api/poc/fichas/{fichaId}`
- GET `/api/poc/fichas/{fichaId}/actividades`
- GET `/api/poc/fichas/{fichaId}/reportes?period=2026-Q4`
- GET `/api/poc/reportes/{reportId}`
- POST `/api/poc/actividades/{activityId}/reportes` — únicamente memoria

No se crea un router o servicio alternativo. Las pruebas de registro Functions
comprueban adicionalmente que las rutas reales conservan sus métodos y handlers.

## Niveles de evidencia para la presentación

| Nivel | Evidencia | Alcance |
|---|---|---|
| HTTP real con autenticación institucional | Antecedente L8-E3, no reejecutado en Paso 276 | JWT institucional validado, health 200, rechazo 401 y lecturas 404 sobre recursos ausentes. No demuestra acceso positivo a fixtures ni escritura duradera. |
| Controladores HTTP con dobles, en proceso | Ejecutado por esta demo y pruebas dirigidas | HttpRequest y respuestas de los handlers reales; sin servidor, sockets ni sesión institucional real. |
| Dominio / repositorios invocados directamente | Ejecutado por esta demo | Precondición de evidencia y lectura de auditoría/idempotencia en MemoryUnitOfWork. No son endpoints HTTP. |

La identidad de laboratorio utiliza el validador original, JWT firmado con claves
efímeras, metadata/JWKS de prueba y reloj controlado. La política de vigencia es un
doble exclusivo del arnés. No se modifica el validador Entra, la política
institucional predeterminada de denegación ni la excepción local L8-E4.

Repetir HTTP institucional requiere un host autorizado y un access token real
vigente obtenido interactivamente. Esa dependencia se registra y no bloquea este
recorrido automatizado. No se solicita una nueva captura ni se inicia el host.

## Ejemplos sintéticos

Ficha visible: `synthetic-ficha-alpha`, dependencia `DEP-ALFA`, ciclo
`Ciclo sintético 2026`. La ficha `synthetic-ficha-beta` no se expone a ALFA.
Actividad: `synthetic-activity-alpha-1`, descripción `Actividad sintética alpha-1`.

Comando de registro de borrador, con `Idempotency-Key: demo:advance:276`:

```json
{
  "period": "2026-Q4",
  "quantity": "9007199254740993.000100",
  "narrative": "Avance sintético trimestral: á 😀 漢字"
}
```

Reporte generado por el arnés: `demo-report-2`, actividad anterior, estado técnico
`poc-draft` y fecha del reloj de laboratorio `2026-10-27T13:00:00.000Z`.
La cantidad es texto exacto ficticio; no es un dato financiero institucional.
Las versiones opacas se verifican internamente y se omiten del ejemplo de reporte
para mantener estable la salida entre ejecuciones.

## Validaciones reproducibles

El comando único ya incluye TypeScript, contratos y fronteras. Pruebas dirigidas:

```powershell
node --test api/tests/backend-demo.test.mjs api/tests/http-fichas.test.mjs api/tests/http-reportes.test.mjs api/tests/authorization.test.mjs api/tests/identity.test.mjs api/tests/planning.test.mjs api/tests/functions-registration.test.mjs
```

Resultado del Paso 276: 184 pruebas aprobadas, cero fallidas. Incluyen aislamiento
entre ejecuciones, no exposición de tokens/claves, ausencia de controlador SQL y
red externa, autorización, validación de reportes e idempotencia. La prueba DEMO
anterior se reutilizó en el helper común; no se duplicaron servicios o contratos.

## Limitaciones y siguiente implementación

- La escritura SQL duradera desde HTTP continúa pendiente de L8-E4. Este paso no
  ejecuta SQL ni retoma sus diagnósticos.
- El POST de creación conserva su contrato de borradores. El Paso 277 añade
  asociación de referencias y envío condicionado en memoria (ver abajo); no
  implementa carga de archivos ni habilita un envío institucional real.
- Los siete nombres de estados están definidos, pero no su máquina de
  transiciones institucionales. No existe una etapa independiente de aprobación.
- Cierres trimestrales configurables, validación por actividad/meta, responsables
  y reglas de medición todavía requieren contratos y decisiones funcionales.
  El periodo sigue siendo una clave opaca; 2026-Q4 es el ejemplo del arnés.
- No se demuestra concurrencia entre conexiones, persistencia tras reinicio,
  despliegue ni funcionamiento institucional completo mediante esta demo.

Siguiente implementación recomendada: conectar un verificador institucional de
archivos y una política completa de periodo, actividad y metas a los puertos del
Paso 277. La demostración del Paso 276 no ejercita ese nuevo flujo.

## Paso 277 — Referencias de evidencia y envío condicionado

Implementado y probado exclusivamente en memoria, con identidad y dependencias
confiables de laboratorio. No se ejecutó SQL, HTTP sobre un host real ni Entra
interactivo en este paso. El validador institucional permanece intacto.

| Ruta | Operación y requisitos |
|---|---|
| POST `/api/poc/reportes/{reportId}/evidencias` | Declarar referencia, con autorización de edición, versión vigente e Idempotency-Key. Responde 201. |
| GET `/api/poc/reportes/{reportId}/evidencias` | Listar declaraciones con autorización de lectura. Responde 200. |
| POST `/api/poc/reportes/{reportId}/enviar` | Envío condicionado a reglas completas y verificación confiable. Responde 200 al completarse; 409 si faltan precondiciones. |
| GET `/api/poc/reportes/{reportId}/envio` | Consultar el snapshot institucional Enviado; null antes del envío. Requiere autorización de lectura. |

Los cuatro controladores exigen JWT validado; no aceptan identidad, estado de
verificación ni permisos aportados por el cliente. La falta de acceso se presenta
como 404 y las credenciales ausentes o inválidas como 401. Todas las rutas previas
conservan sus contratos. La excepción local L8-E4 deniega las cuatro rutas nuevas.

Ejemplo sintético del cuerpo de asociación (usar la versión vigente, no este
literal de ejemplo, y una clave Idempotency-Key exclusiva):

```json
{
  "period": "2026-Q4",
  "expectedVersion": "version-vigente",
  "evidence": {
    "id": "synthetic-evidence-277",
    "target": {"kind": "activity", "activityId": "synthetic-activity-alpha-1"},
    "storageReference": "synthetic-object-277",
    "name": "Avance sintético.pdf",
    "mediaType": "application/pdf",
    "sizeBytes": 123
  }
}
```

Para una meta, target contiene kind=goal, activityId y goalId; su pertenencia debe
constar en la política confiable. La referencia es un identificador opaco, no una
URL, ruta local, credencial ni prueba de existencia. Nombre Unicode, tipo MIME y
tamaño son metadatos declarados. No se almacena ningún archivo.

El cuerpo de envío contiene únicamente period y expectedVersion; la clave de
idempotencia sigue en la cabecera. Una declaración permanece **declared**.
Solo EvidenceVerifier puede certificar **verified** con versión inmutable, SHA-256,
tipo/tamaño, instante y permiso del actor para usar el objeto en ese reporte.
Únicamente después de todas las comprobaciones se conserva el snapshot
**valid-for-submission**. La prueba describe el objeto verificado en ese instante;
no garantiza su retención futura en un almacenamiento aún no implementado.

SubmissionPolicy debe suministrar reglas completas: periodo aprobado, actor
permitido, estado Abierto, actividad y metas aplicables, obligatoriedad y frescura
de verificación. No se interpreta automáticamente poc-draft como Abierto.
Se valida cada evidencia adjunta, incluyendo las opcionales. No hay política ni
verificador reales instalados: el envío permanece bloqueado por defecto y no
existe una variable de entorno que los habilite.

La verificación externa de archivos ocurre fuera de la transacción. Antes de
escribir se revalidan autorización, versión, inventario, política y frescura de
las pruebas. El envío, actualización de versión, auditoría y finalización de
idempotencia se confirman juntos en MemoryUnitOfWork o se revierten juntos.
El replay devuelve el snapshot histórico, no una reconstrucción posterior.
Después del envío se rechazan nuevas asociaciones y modificaciones del borrador.

El esquema 0001_initial no contiene evidencias/metas, estados institucionales ni
los nuevos eventos/operaciones. Se conserva sin cambios: TransactionContext
expone una capacidad progress opcional, implementada solo en memoria. El registro
Enviado es un snapshot separado consultable en /envio; Report.state conserva su
estado técnico PoC. En el Paso 277 SQL rechazaba las nuevas variantes. El Paso 278
prepara SqlProgressRepository y una opción explícita de SqlUnitOfWork para el
esquema 0002: siguen desactivados en HTTP y la migración no se ejecutó.
No existe fallback a memoria.

Validación reproducible sin SQL:

```powershell
npm --prefix api run build
node --test api/tests/report-progress.test.mjs
```

Resultado: 47 pruebas dirigidas aprobadas; suite API ordinaria 890/890, TypeScript,
contratos y fronteras correctos. Incluye actividad/meta, Unicode, estados/periodos,
autorización, evidencia ausente/no verificada, expiración de prueba, concurrencia,
idempotencia histórica, sanitización y rollback ante fallos de auditoría o
finalización. Los positivos usan dobles de política y almacenamiento, no archivos
institucionales. Pendientes: proveedor confiable, catálogo/reglas institucionales
y diseño aprobado de persistencia SQL; no se implementan devoluciones, revisión,
socialización, reaperturas ni cierres trimestrales.
