# Evolución de producto, interfaz y estabilización — 30/12/2026

## Dictamen y alcance

Interfaz institucional revisada e implementada desde la base publicada `d438634bf9b8cb7bb4a416ceb18081ad83f34f4c`. Se conservan los servicios, contratos funcionales, persistencia y autorización existentes. La intervención modifica presentación, navegación, carga de módulos, mensajes y notificación de renovación de sesión; no implementa el circuito institucional pendiente.

Código publicado: [ee67bcfe7004a4f43d6a1ff70007e18cc77ee3ed](https://github.com/edaro677/pai-digital/commit/ee67bcfe7004a4f43d6a1ff70007e18cc77ee3ed). Commit de código publicado y remoto verificado. Las capturas, el inventario y esta memoria se publican en un commit documental posterior; no se introduce un hash autorreferencial en su propio contenido. Rama exclusiva: `feature/arquitectura-persistencia-pai`.

La aceptación real del 29/12 sigue vigente como antecedente: C002-M01, once reportes, evidencia, auditoría e idempotencias y 55 % anual. Esta intervención no consulta ni modifica sus filas, archivos o asignaciones. No se repite la aceptación 8/8. Las nuevas capturas y escrituras de navegador son exclusivamente sintéticas y desechables.

## Diagnóstico inicial y respuesta

| Hallazgo | Corrección |
|---|---|
| Navegación principal y secundaria repetidas; nombres diferentes para el mismo módulo | Un menú con Inicio, Fichas, Actividades y metas, Registro de avances, Evidencias, Seguimiento y Dashboard. Se conservan alias de navegación antiguos |
| Textos de laboratorio y arquitectura entre las tareas del usuario | Mensajes funcionales; diagnóstico explícito separado del recorrido habitual |
| UUID, versiones, huellas y referencias internas visibles | Se mantienen en peticiones y trazabilidad; se retiran del contenido habitual y solo se muestran en diagnóstico deliberadamente habilitado |
| Formulación extensa y repetitiva | Secciones desplegables para formulación, actividades, asignación e historial; campos agrupados, programación T1–T4 y meta junto a la actividad |
| Contexto insuficiente al reportar | Actividad, meta, periodo, cantidad programada, unidad y peso acompañan el formulario |
| Verificador marcado como no disponible pese a estar integrado | Documentos asociados y comprobación individual; se retira el formulario heredado de metadatos deshabilitado en la modalidad institucional |
| Indicadores vacíos que podían confundirse con resultados | Conteos de registros separados del cálculo trimestral y anual; cero, ausencia de reporte y falta de programación distintos |
| Autonomía no notificaba un 401 como las demás conexiones | Notificación uniforme de renovación, conservando el error original y sin reintentos automáticos |
| Tipografía pequeña, fuente externa y foco desigual | Fuentes locales, contraste, escala legible, controles y foco consistentes, teclado y adaptación de pantalla |
| Paquete inicial monolítico superior a 500 kB | Carga diferida del espacio institucional y reparto de React/autenticación en fragmentos independientes |

## Revisión por módulo y perfil

| Módulo | Resultado |
|---|---|
| Acceso | Botón Microsoft 365 y mensajes comprensibles. Flujo Entra, cuentas y scopes conservados |
| Inicio | Accesos a tareas existentes y distinción Planeación/gestor. Se retiran fases y cifras ilustrativas |
| Fichas | Búsqueda, selección por nombre/ciclo y creación desplegable para quien ya tenga autorización. Sin creación para el gestor |
| Actividades y metas | Meta, indicador, actividades, pesos, producto, fuente, presupuesto y programación preservados. Planeación edita; gestor consulta. No se pierden responsables guardados: selección legible entre cuentas previamente habilitadas, sin conceder acceso ni permitir reasignación de responsables ya fijados |
| Asignación | Propuesta y aprobación existentes; ventana en hora de Colombia. Confirmación expresa y autorización del servidor conservadas |
| Registro de avances | Consulta de combinación actividad/periodo, continuación del borrador, ejecución, logros y dificultades. Se mantienen versión esperada, diario de intento e idempotencia sin exponerlos como tareas |
| Evidencias | Adjuntar, recuperar intento interrumpido cuando corresponda y comprobar contenido. Tipo/tamaño legibles. Una consulta fallida no invalida falsamente la referencia persistida; nunca se carga de nuevo automáticamente |
| Seguimiento e historial | Detalle funcional, fechas, cantidades exactas, documentos e historial; edición delegada al módulo existente. Verificación documental y política de envío se distinguen |
| Dashboard | Conteos autorizados, programación/ejecución por actividad y cumplimiento trimestral/anual con denominaciones diferentes. No se agrega cumplimiento institucional ni se transforma falta de información en cero |
| Metas e indicadores / Mis metas | Capacidades existentes integradas en Actividades y metas y en la ficha autorizada; no se inventa un módulo ni un alcance adicional |

«Comprobar archivo» comprueba integridad con el verificador existente; esta intervención no incorpora un visor de PDF ni una descarga nueva.

Se revisaron en navegador los dos perfiles del ámbito. Los seis perfiles adicionales conservan sus controles de backend y asignaciones existentes; no se crean cuentas ni se declaran accesos reales nuevos para fotografiarlos. La matriz de capacidades de referencia no concede permisos.

## Sistema visual y accesibilidad

Se reutilizan la paleta y los iconos existentes. No se encontró un recurso oficial de logotipo en el repositorio: se utiliza el nombre institucional tipográfico y se retira el monograma inventado, sin crear un logotipo sustituto. Fuentes locales Segoe UI/sistema, bordes y espaciado uniformes, prioridad de acciones y estados de consulta/edición claros.

`styles/base.css` conserva la base previa para los recorridos existentes; `styles/institutional.css` aplica el sistema institucional de forma delimitada. Se elimina la petición a Google Fonts. Los componentes de contexto y presentación evitan repetir formatos o publicar metadatos internos.

Hay enlace de salto, título principal único, menú activo accesible, foco visible, menús móviles con fondo inerte, ciclo de Tab, Escape y restitución del foco. La búsqueda tiene etiqueta, estado vacío y devolución del foco. Se respeta movimiento reducido. Las tablas anchas se desplazan dentro de su región; no fuerzan el desplazamiento horizontal del documento.

Pruebas de navegador en anchos 320, 390, 720, 768, 1024 y 1440 px, para representar móvil, tableta, escritorio y ancho equivalente a zoom. Esto no equivale a probar todos los navegadores ni todos los niveles de zoom. La auditoría focalizada de contraste se limita a textos y fondos computados opacos; no certifica WCAG 2.2 AA completa ni reemplaza lectores de pantalla y usuarios reales.

## Capturas y reproducibilidad

[Galería interactiva antes/después](../docs/uiux/20261230/comparativa.html). Contiene ocho pares, Inicio actualizado, avance móvil, menú móvil, consulta del gestor y consulta documental: 21 imágenes revisadas. Las imágenes anteriores corresponden a componentes de la base publicada; las posteriores al candidato. El encabezado incorrecto del arnés anterior de Inicio se declara en la galería y se excluye de la comparación.

El arnés de `api/tests/visual/` se genera únicamente en una copia separada, sin configuración privada. Usa los componentes y servicios reales con el doble transaccional de pruebas existente; nunca SQL, Graph o identidad Entra simulada dentro del producto. El navegador tiene perfil nuevo y bloquea cualquier destino ajeno a 5194, incluido el host institucional 7072. La prueba de consulta documental usa un verificador de prueba, no se presenta como una nueva aceptación SharePoint. El escritor de prueba rechaza cargas positivas.

La captura y el arnés de navegador se verificaron con perfil desechable. Se corrigió además su cierre: ahora solicitan Browser.close antes de terminar el proceso. Una ejecución intermedia encontró un hijo Node terminado con código 134 y un módulo PowerShell que no pudo cargarse; coexistían 103 procesos Edge residuales de estos perfiles de prueba. Se retiraron exclusivamente esos procesos, recuperando aproximadamente 1,5 GiB, y se repitió la regresión secuencial sin navegador. No se atribuye por ese hecho toda intermitencia histórica a la memoria. Los archivos raíz del arnés, perfiles, registros y compilados no se publican. Las plantillas viven bajo pruebas y no añaden una ruta de simulación a React institucional. [Instrucciones](tests/visual/README.md).

## Pruebas y rendimiento

| Comprobación | Resultado |
|---|---|
| Regresión integral aislada API/frontend | **1.326/1.326**, sin omisiones, sobre la materialización del índice definitivo |
| Contratos, fronteras, TypeScript API/React y compilaciones | Aprobados |
| Pruebas de navegador | 36 comprobaciones aprobadas; 13 auditorías de etiquetas/ancho y cero excepciones o solicitudes externas |
| Capturas finales | 10 pantallas, sin desbordamiento del documento; 21 imágenes comparativas/publicadas |
| Contraste focalizado | 322 textos de cinco pantallas; cero fallos en los casos inspeccionados |
| Renovación de sesión | 9 casos aislados; sin ampliar autorizaciones ni reintentar escrituras |
| Presentación/contexto/documentos | 7 casos focalizados, incluidos en la regresión |
| Tamaño del paquete principal Vite | Antes 557,41 kB; ahora 22,49 kB de entrada + React 223,21 kB + autenticación 292,83 kB; mayor archivo 292,83 kB; espacio de trabajo diferido 128,40 kB |

La revisión automatizada de navegador cubre perfiles, errores 401/403/500, listas vacías, etiquetas, ausencia de desbordamiento, foco, navegación, cancelación de abandono con cambios, comprobación documental de prueba y creación desde formularios vacíos de ficha, meta y cuatro actividades con programación. El resultado no acredita escrituras reales nuevas ni reabre la aceptación ya realizada.

El reparto de paquetes mejora el tamaño y la caché de cada archivo; no se afirma una reducción equivalente del tiempo de acceso o de todos los bytes iniciales: React y MSAL siguen siendo necesarios. No se añadieron dependencias ni se cambió la política de autenticación. La fuente externa eliminada evita peticiones de tipografía en el recorrido.

## Seguridad y preservación

Sin cambios en `api/src`, migraciones, SQL de seguridad, fórmulas, políticas de ventana, validadores Entra o permisos. El código HTTP sigue verificando identidad, perfil, ficha, actividad y periodo. Los cambios de UI no habilitan derechos. El diagnóstico visible requiere modo desarrollo y `VITE_PAI_TECHNICAL_DIAGNOSTICS=1`; producción y el recorrido normal quedan cerrados por defecto.

Se preservan control de concurrencia, auditoría, idempotencia y los bloqueos de operaciones inciertas. Un 401 solicita renovación; un 403 no renueva ni amplía el ámbito. Los errores no exponen mensajes nativos, tokens ni respuestas privadas. El registro de intentos documentales y su recuperación permanecen.

No se modifican los dos Word privados, `.env.local`, matrices, diarios, credenciales, artefactos activos de backend ni la copia de autonomía. Capturas solo sintéticas. El inventario de publicación distingue pruebas y plantillas de la aplicación institucional.

## Preparación conceptual del circuito institucional

No se añaden cabecera, endpoints, tablas, estados ni botones de transición. El diseño siguiente es una propuesta para ratificar con Planeación:

| Decisión pendiente | Adaptación técnica prevista después de aprobarla |
|---|---|
| Unidad del informe: ficha, dependencia, vigencia y trimestre | Identidad estable de agregado y consulta de resumen independiente de cada avance |
| Quién envía, revisa, devuelve, valida, socializa y cierra | Capacidades resueltas en servidor por identidad y alcance, sin inferirlas de los botones o del catálogo de perfiles |
| Evidencias obligatorias y excepciones | Resultado estructurado de elegibilidad: documentos comprobados, requisitos faltantes y motivos; la verificación de contenido sola no habilita envío |
| Ventanas y correcciones/reenvíos | Política temporal explícita con historial y control de versión; sin reutilizar la autorización anticipada sintética como regla institucional |
| Unidad de devolución y observación | Observaciones independientes de logros/dificultades, actor y fecha reales; conservar versiones presentadas |
| Efecto de validación, socialización y cierre | Registro de transición con estado origen/destino, motivo, autorización efectiva y auditoría atómica; semántica pendiente |

El futuro contrato de lectura debería separar estado actual, acciones permitidas, razones de bloqueo e historial. Un comando de transición debería incluir identidad del agregado, acción, versión esperada, clave de operación y motivo cuando la política lo exija. El servidor decide la transición y registra su evidencia; la UI muestra el resultado confirmado. Estos son conceptos, no contratos API aprobados ni una decisión de que se necesite una migración concreta.

## Operación, riesgos y recuperación

React actualizado en la principal, puerto 5173. API institucional conservada, mismo proceso 46492, puerto 7072. Control de assets y health del 30/12 a las 08:16 Colombia: cinco respuestas 200 (raíz, tres módulos y health). No se consultaron reportes ni documentos reales. El health no invoca SQL y no acredita su conectividad. La nueva interfaz autenticada se validó con el doble aislado; no se repitió el recorrido real Microsoft/SQL/SharePoint.

Se reinició exclusivamente el Vite propio anterior, manteniendo la configuración pública aprobada obtenida del mecanismo local existente, el origen Microsoft y sin indicadores de laboratorio o diagnóstico habilitados. No se tocó el compilado de la API.

Respaldo selectivo verificado: D:/PAI/backups/pai-consolidation-20261229T182637Z-2f0434bf/uiux-20261230. Su manifest.json tiene SHA-256 2c4efc31b92a2956881906d95a970bcbc4e90da72e76c59453d3523e79ff9e3a; publication.json registra las huellas finales después de normalizar exclusivamente finales de línea/espacios de los fuentes modificados. Hereda protección para operador, SYSTEM y administradores, sin otros sujetos autorizados. Se conservan todos los respaldos anteriores.

[Inventario de publicación](../docs/seguimiento/UIUX_20261230_Publicacion.json): 52 archivos de código y pruebas, blobs Git y huellas de trabajo; no cambia ningún archivo histórico de migración o seguridad. git diff --check y diff del índice aprobados. Pruebas finales en D:/PAI/validation/pai-uiux-publication-20261230, sin .env ni matrices privadas y con bloqueo de transportes reales.

Acceso habitual: `http://localhost:5173/`, cuenta Microsoft institucional; después, Fichas → «Acceder a mis fichas». Se requiere la API local aprobada en 7072, configuración pública existente y consola restringida con la matriz privada; no ejecutar Receive, Initialize o aprovisionamiento para una reconexión.

El nuevo menú sustituye «Gestionar PAI» por «Fichas». «Consultar formulación SQL» pasa a «Consultar formulación»; «Conectar API institucional», a «Acceder a mis fichas»; «Consultar verificación SharePoint», a «Comprobar archivo». Planeación continúa formulando y aprobando asignaciones; gestor, registrando avances y evidencias. Expandir «Formulación y programación» para editar; «Asignación del gestor» para proponer/activar. Consultar no guarda.

Control operativo adicional del 30/12 a las 08:20 Colombia: React PID 22644, API PID 46492 y servicio PAIPOC Running; unos 1.646 MiB físicos libres. No quedan procesos de navegador del arnés. Es una medición puntual, con margen limitado, y no una admisión SQL ni garantía de estabilidad.

La ventana vence **30/12/2026 a las 18:00 de Colombia**, sin extensión. Después, solo desarrollo y pruebas aisladas. El envío, revisión, devolución, validación, socialización, cierre y reapertura permanecen sin habilitar.

Los episodios históricos de presión de memoria SQL siguen siendo un riesgo operativo; no se afirma resolución permanente ni causa única para los timeouts. Ante una respuesta incierta de escritura, conservar los datos y consultar el resultado antes de otra operación. Si reaparece timeout o presión crítica, detener nuevas escrituras y recoger hora, operación y señales de memoria; no aumentar timeouts ni reiniciar el motor automáticamente. Health HTTP no acredita salud SQL o disponibilidad Graph.

El relevo afecta solo el frontend. Reversión: detener exclusivamente su Vite identificado, restaurar los archivos propios desde el respaldo y su manifiesto con guardas de huella, y arrancar desde la principal con la configuración pública existente. No usar reset/clean ni sobrescribir cambios ajenos. La API y los datos no requieren reversión porque no se modifican.


## Arranque y continuidad del operador

Con SQL y la API ya disponibles, el frontend se mantiene en http://localhost:5173/. Para un arranque posterior desde la consola operadora separada, el comando existente es `& 'D:/PAI/pai-digital-react/api/scripts/start-formulation-autonomy-ui.ps1'`: realiza su admisión de lectura SQL y toma la configuración pública ya aprobada. No ejecutarlo dentro de PAIPOC_Test ni abrir otro Vite si 5173 ya está ocupado. El relevo de esta intervención reutilizó la configuración pública directamente y no repitió esa lectura SQL.

Para la API, conservar la consola PAIPOC_Test y la matriz privada. Si el host se detuvo dentro de la ventana autorizada, utilizar el lanzador de autonomía ya cargado y aprobado, nunca Receive/Initialize para reconectar ni un script de aprovisionamiento. Si la configuración se perdió, recuperarla por el procedimiento privado existente antes de arrancar. No pegar secretos o identidades en el chat. Después del vencimiento no reactivar acceso funcional sin autorización separada.

Cierre: cerrar sesión en PAI; detener únicamente el Vite propio si se desea terminar la sesión local. Conservar la consola restringida mientras sea necesaria. No limpiar fichas, reportes o documentos, reiniciar SQL ni extender ventanas automáticamente.
