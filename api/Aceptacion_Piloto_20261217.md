# Aceptación previa a la presentación de PAI Digital

Fecha de revisión: 16 de diciembre de 2026. Presentación: jueves 17 de diciembre. Horas de Bogotá.

## Actualización: extensión aplicada y API renovada

**Cierre de consulta confirmado por el operador:** tras renovar y reiniciar la API, React mostró «Contenido verificado en SharePoint · versión 1.0» con SHA-256 `889534b3cfe9d0e38562323bcae0433600028734e791bce2f16aecdcb0c0d2c9`, sin habilitar envío. Esta confirmación resuelve la comprobación documental pendiente indicada en los párrafos de preparación; no equivale a revisión visual completa de los seis módulos ni elimina el riesgo histórico SQL.

El responsable respondió «Si autorizo» a la propuesta de extensión hasta el 17/12 a las 18:00 Bogotá, con huella `8cede038951490795d797018619aaffcdf95611440495b17d65a924ad24184e9`. La aprobación cubre únicamente tres asignaciones nuevas para las mismas cuentas/ficha, preservación de las 27 filas y renovación privada/reinicio de la API. No autoriza nuevas facultades institucionales ni permisos de infraestructura.

Lectura independiente de las 20:34:32 UTC del 16/12: 27 filas y huella inicial intactas. Se ejecutó la extensión en transacción serializable con comparación de las 27 filas originales y verificación independiente posterior. Resultado: **30 filas**, seis asignaciones totales; las tres originales y las otras 24 filas conservaron exactamente su contenido. Nueva huella `dad3dfaa0050b52cbd68882d92704f6e22e5b7a5345e5e2945a5ce6ed70033e1`, confirmada nuevamente a las 20:35:52 UTC. Ventana SQL y configuración privada renovadas hasta **2026-12-17T23:00:00.000Z (18:00 Bogotá)**. El operador confirmó `INSTITUTIONAL_PILOT_READY` a las 20:35:39 UTC con autenticación institucional, SqlUnitOfWork y verificación documental habilitados; envío bloqueado. Health real OK. Pendiente confirmación final de consulta React/SharePoint después de este reinicio, sin escrituras.

Cuatro pruebas Node y siete casos de transacción con dobles, ejecutados en PowerShell 5.1 y 7, aprobados; cero conexiones SQL reales en esas pruebas. Sintaxis de ambos PowerShell y `git diff --check` correctos. No se repitieron ensayos de integración. No hubo limpieza, reprovisionamiento, nuevas identidades, permisos de infraestructura, migraciones ni cambios del motor. Se reinició exclusivamente la API con captura oculta del secreto en la consola restringida.

## Dictamen

**Apto condicionado para presentar el piloto real, con revisión visual interactiva pendiente.** El recorrido funcional ya validado se conserva. No se repitió el ensayo de integración ni se guardaron datos funcionales. No se introdujeron cambios de funcionalidad, diseño, permisos o configuración durante esta revisión.

La limitación de horario quedó atendida con la extensión autorizada hasta las **18:00 del 17/12**. Siguen pendientes la revisión visual autenticada completa y el riesgo de intermitencia SQL; la ampliación de ventana no demuestra una solución permanente de conectividad.

## Evidencia actual y preservación

- Instancia PAIPOC, base pai_poc_dev; servicio Running. React HTTP 200 y API health OK, modalidad institutional-pilot y envío deshabilitado. Health no equivale a conexión SQL satisfactoria.
- Consulta independiente correcta a las 15:08:18 del 16/12: **27 filas**, misma huella `5397d9122857812e8dbc1276ce56106c3a1788d0be60b22dd1653404cf1c3437`.
- Dos usuarios vinculados privadamente, una dependencia, una ficha, dos actividades, tres asignaciones, dos vínculos de meta, un catálogo y un portfolio conservados.
- Un reporte con cantidad `2.000`, versión `rv1:000000000001bda1`, una evidencia, tres auditorías, tres idempotencias, cinco comandos y un detalle de dificultades. Cero envíos, revisiones y reportes ajenos.
- Recibo documental existente: 80 bytes, versión `1.0`, SHA-256 `889534b3cfe9d0e38562323bcae0433600028734e791bce2f16aecdcb0c0d2c9`. La verificación fresca tras reinicio fue confirmada previamente por el operador. Una nueva lectura de disponibilidad se solicitó al operador y queda pendiente de respuesta al redactar este informe. La consulta puntual del mismo item mediante el conector delegado devolvió `FORBIDDEN`; no se obtuvo metadato, no se ampliaron permisos y no se confunde esa identidad con la aplicación del piloto.
- No limpieza, reinicialización, carga, asociación, replay, migración ni reinicio de servicios. Las tres migraciones esperadas siguen registradas. No se aplicó extensión ni se modificó ninguna de las 27 filas.

## Aceptación de los seis módulos y contraste con el manual

Se contrastaron componentes actuales, controles HTTP, pruebas dirigidas y resultados reales aportados previamente por el operador. No se afirma una nueva sesión visual autenticada de ambos perfiles: las herramientas no encontraron una ventana local de PAI accesible para automatización y no hay navegador autenticado controlable. No se fabricaron sesiones ni capturas.

| Módulo | Administrador funcional de Planeación | Gestor | Observaciones de aceptación |
|---|---|---|---|
| Dashboard | Consulta de ficha, programación y cumplimiento | Mismas consultas dentro de su alcance | Conteos y cálculo SQL confirmados previamente. El resumen superior cuenta registros; no es un consolidado institucional. Los paneles inferiores requieren sus propios botones de consulta. |
| Fichas | Consulta de ficha asignada | Consulta de ficha asignada | Buscar y filtrar no conceden acceso. Ver ficha abre actividades; no crea dependencias ni fichas. |
| Actividades y metas | Consulta y guardado de formulación con versión/justificación; propuestas sin concesión | Consulta; no escritura de formulación | Guardado real anterior confirmado. El formulario requiere consultar SQL antes de editar. La matriz de ocho perfiles es de referencia; el piloto solo activa los dos aprobados. |
| Registro de avances | Consulta; edición bloqueada | Borradores y modificaciones dentro de ventana, actividad y periodo | La denegación a Planeación fue observada. El piloto conserva creación/actualización reales; no se repitieron en esta revisión. Cargar actividad y periodo no crea datos. |
| Evidencias | Consulta autorizada; sin carga | Carga acotada y consulta de verificación | Un archivo ya conservado, con recibo y replay validados. No usar cargar/recuperar/replay en esta aceptación. El bloque manual de metadatos continúa deshabilitado. |
| Seguimiento | Consulta de reporte, evidencias e historial | Consulta y acceso a edición según permiso | Tres eventos conservados. El detalle es por actividad/periodo, no una cabecera institucional consolidada ni un envío aprobado. |

El manual es correcto al diferenciar roles, consultas y escrituras. Debe remarcar que **administrador funcional no es administrador de infraestructura**, que 2027-Q1 es el único periodo del piloto y que ningún botón técnico de replay/recuperación forma parte del recorrido habitual. La presentación será solo de consulta mientras no exista autorización para nuevas modificaciones.

## Hallazgos clasificados antes de modificar

| ID / nivel | Hallazgo y evidencia | Recomendación |
|---|---|---|
| C01 / crítico, atendido | La ventana original vencía el 17 a las 15:01:23.265. Se renovaron SQL y configuración privada hasta las 18:00, con autorización directa y preservación de datos. | Confirmar lectura final desde React y observar la nueva caducidad; no basta health para demostrar acceso funcional. |
| C02 / crítico de disponibilidad | Dos CONNECT fallaron el 16 a las 13:46 con Win32 258, mientras el observador respondió en 38 ms. Lectura de esta revisión correcta, pero no demuestra estabilidad permanente. Memoria libre actual: 1.317.900 KiB, aproximadamente 1,26 GiB. | Validar acceso real antes de presentar; reducir aplicaciones ajenas por el operador. Ante fallo, conservar trazas y datos. No aumentar timeouts ni modificar el motor. |
| M01 / medio, límite de aceptación | No fue posible inspeccionar visualmente las doce combinaciones de seis módulos por dos perfiles en un navegador autenticado. | Revisión humana breve de los módulos a 100 % de zoom y resolución de proyección. El resto del informe no certifica alineación/contraste visual en pantalla. |
| M02 / medio, terminología | ReportSheet todavía contiene mensajes de catálogo/programación pendientes y «archivo no verificado», aunque catálogo SQL y verificación individual existen en otros paneles. | Alinear textos con el alcance de cada consulta, sin marcar una referencia como verificada por inferencia ni cambiar el modelo. |
| M03 / medio, terminología | En Evidencias, el bloque heredado de declaración manual dice que no hay carga/verificación; encima existe el flujo real. | Distinguir «declaración manual deshabilitada» de «carga/verificación disponible en el panel correspondiente». |
| M04 / medio, coherencia de perfiles | La consulta de borrador inexistente invita a completar el avance incluso cuando Planeación tiene el editor deshabilitado. | Explicar la restricción por perfil junto al editor. No habilitar permisos para resolver el mensaje. |
| M05 / medio, filtros | Algunos selectores permiten solicitar otros años/trimestres, mientras la API del piloto solo acepta 2027-Q1. | Mantener el alcance visible y explicar que el filtro no abre periodos ni permisos. |
| M06 / medio, controles técnicos | Replay y recuperación son visibles y pueden confundirse con acciones habituales. Tras recargar, el estado local de carga no es un inventario remoto. | Omitirlos del recorrido de asistentes. Cualquier ajuste posterior debe conservar el diario y la prohibición de otro PUT. |
| m01 / menor, legibilidad | CSS contiene etiquetas de 9–11 px y tablas extensas con desplazamiento horizontal. La legibilidad en proyector no está medida. | Revisar a resolución de presentación; preferir zoom del navegador antes de cambios de diseño. |
| m02 / menor, vocabulario | Persisten códigos técnicos, versiones opacas y rótulos heredados en vistas de detalle. | Explicar cantidad exacta, referencia y estado técnico; no presentarlos como aprobaciones. |
| m03 / menor, tamaño | Compilación anterior correcta con advertencia de bundle principal de 557,40 kB. | Mantener como observación; no reconstruir el frontend para esta entrega. |

**No se aplicaron estas recomendaciones al código durante la revisión.** Se conservan los cambios funcionales previamente aprobados y probados.

## Cálculos: reglas implementadas y límites

Referencia: [fórmulas versionadas del Excel 2026](references/pai2026-formulas.json), libro identificado por SHA-256 `eeecf07a7f19557ae32901144c4a192927575bd235f796e785032eacf31173f9`; no se reimportó ni recalculó el libro. Contraste institucional: [respuestas del 11/12](../docs/02-requisitos/PAI-010_Respuestas_20261211.md) y [siete respuestas](../docs/02-requisitos/PAI-011_Contraste_Siete_Respuestas.md).

| Aspecto | Comportamiento revisado |
|---|---|
| Trimestre general | Alcanzado/programado × peso porcentual; aritmética decimal/racional exacta. No se impone un nuevo tope a esta regla. |
| Comparación Excel | Razón trimestral limitada al 100 %; promedio de trimestres programados × peso/100 para el aporte anual observado. Incluye futuros programados sin logro; no se etiqueta acumulado oficial al corte. |
| Datos faltantes | Sin programación, cero programado y sin reporte se distinguen. El aporte general ausente es no calculable; Excel conserva su tratamiento documentado de cero. |
| Pesos | Deben sumar exactamente 100 % por meta; no se normalizan silenciosamente. |
| Meta compartida | Identidad única y fuente seleccionada conservadas; no se inventa un promedio entre dependencias. |
| Semáforos | Cuatro intervalos de Planeación: 0–20, 20–70, 70–80 y 80–100. La asignación exacta de 20/70/80 al superior es provisional y visible; sobre 100 queda pendiente, no recibe color inventado. |
| Totales pendientes | Indicador de resultado de meta, porcentaje de línea/institucional, acumulado oficial al corte y tratamiento definitivo de sobrecumplimiento requieren ratificación/fórmula recuperable. Sistemas no adquiere facultades sobre resultados T4. |

El piloto observado es coherente: primera actividad 2/2 = 100 %, aporte 50 %; segunda sin reporte; aporte general no calculable y comparación anual Excel 50 %. No es correcto convertir ese 50 % en «avance institucional».

Se ejecutaron **13 pruebas unitarias seleccionadas** de cálculo, metas compartidas, datos faltantes, límites, cliente y restricciones del backend: todas aprobadas. Sin SQL/Graph reales, sin repetir integración ni la suite histórica completa. Las compilaciones y pruebas amplias aprobadas anteriormente conservan su evidencia; no se ejecutaron de nuevo sin un cambio que lo justificara.

## Seguridad y estabilidad

- React servido tiene `VITE_PAI_INSTITUTIONAL_PILOT=1`, base/scope configurados y sin bandera B9 activa. No se detectaron nombres de variables públicas de secreto/password/access-token/private-key. Esto no implica que el navegador carezca de sus tokens Microsoft de sesión legítimos.
- GET de sesión sin token y con token inválido: HTTP 401. La cabecera de laboratorio no autoriza la ficha: HTTP 401. Preflight desde origen no autorizado: HTTP 403.
- Backend exige identidad Entra validada, rol, asignación SQL, ficha, actividad, periodo, ventana y operación. SQL obligatorio, sin fallback. Envío y operaciones destructivas no están habilitados. Los paneles de ensayo existentes en el repositorio no forman una ruta de escritura institucional autorizada.
- Permisos efectivos, por impersonación SQL lectora del principal resuelto por SID: sysadmin/control server/alter login/alter database = 0; db_owner/db_ddladmin/db_securityadmin/db_datawriter/control database/create table/alter user = 0. DELETE = 0 en las 17 tablas. UPDATE del catálogo limitado a DocumentJson; UPDATE de PlanYear y de descripción de Activities = 0.
- Grant, verificador histórico R1 y migración 0003 conservan hashes del manifiesto. No hay cambios Git en migraciones ni huellas históricas de seguridad.
- La comprobación de permisos no reemplaza una nueva autenticación Windows/Graph. No se pidieron nuevas capturas Microsoft ni secretos durante esta revisión.
- No se reiniciaron SQL, API, Vite, Azurite ni Windows; no se cambiaron parámetros, energía o servicios.

## Manifiesto de la extensión autorizada y aplicada

Acceso autorizado hasta el **17/12/2026 a las 18:00 Bogotá**. Renovación de 27 horas desde el 16/12 a las 15:00, dentro del máximo de 48 h + 1 min del guard existente. El solapamiento cae dentro de la ventana ya aprobada; la ampliación efectiva es después de la expiración original.

| Nuevo ID de asignación | Usuario PAI existente | Capacidad |
|---|---|---|
| pilot-2027-t1-ext17-planeacion-read | pilot-2027-t1-planeacion | poc:read |
| pilot-2027-t1-ext17-gestor-read | pilot-2027-t1-gestor | poc:read |
| pilot-2027-t1-ext17-gestor-edit | pilot-2027-t1-gestor | poc:edit-report |

Todos limitados a pilot-2027-t1-ficha/2027-Q1, mismas dos identidades privadas. UTC: `2026-12-16T20:00:00.000Z` a `2026-12-17T23:00:00.000Z`. Antes del INSERT se comprobó que esos tres IDs no existían. **Conservadas las 27 filas originales; total actual 30**, sin UPDATE/DELETE de filas históricas ni nuevos GRANT, roles, migraciones o cambios de Entra/Graph.

Huella del manifiesto público autorizado: `8cede038951490795d797018619aaffcdf95611440495b17d65a924ad24184e9`. Vincula aprobación original e inventario conservado. Autorización directa recibida y ejecución confirmada arriba.

Procedimiento aplicado tras la autorización única, conservado para trazabilidad (no repetir):

1. Confirmar hora final y huella. Si cambia el horario o inventario, preparar nueva vista previa y no aplicar este manifiesto.
2. Verificar bajo identidad administrativa separada destino, 27 filas/huella, tres IDs ausentes y correspondencia privada con las dos cuentas aprobadas.
3. Transacción serializable: insertar exclusivamente las tres asignaciones de aplicación propuestas; verificar inventario y conservar todas las filas originales. No usar el aprovisionador inicial ni inicializar el piloto otra vez.
4. Verificar por conexión independiente 30 filas y que excluir solo esas tres reproduce la huella original.
5. Renovar en la misma consola privada únicamente aprobación/ventana y ventanas de los dos bindings, conservando ficha, roles, actividades, periodo, capacidades y cuentas. Nueva referencia de aprobación; no reutilizar la huella de aprobación inicial para encubrir un cambio.
6. Cargar esa configuración solo con autorización del reinicio de API, y consultar ambas cuentas y el archivo. SQL por sí solo no extiende el guard del servidor. No cambiar el límite máximo del guard.
7. Registrar autorización y hashes sin datos personales. Si hay ambigüedad, detener sin repetir INSERT. La retirada posterior, si se autoriza, debe revocar exclusivamente esas tres asignaciones conservando su historial, sin borrar documentos ni reportes.

Manifiesto público reproducible; las identidades Entra no se incluyen:

```json
{
  "revision": "PILOT_EXTENSION_20261217_R1",
  "instance": "PAIPOC",
  "database": "pai_poc_dev",
  "baseApprovalDigest": "6bdb330c2fb7faf273e084e5ab5673517db41acd7f769e26a97a1a194ef9d3cc",
  "baselineRows": 27,
  "baselineDigest": "5397d9122857812e8dbc1276ce56106c3a1788d0be60b22dd1653404cf1c3437",
  "fichaId": "pilot-2027-t1-ficha",
  "period": "2027-Q1",
  "validFrom": "2026-12-16T20:00:00.000Z",
  "validUntil": "2026-12-17T23:00:00.000Z",
  "assignments": [
    {
      "id": "pilot-2027-t1-ext17-planeacion-read",
      "userId": "pilot-2027-t1-planeacion",
      "capability": "poc:read"
    },
    {
      "id": "pilot-2027-t1-ext17-gestor-read",
      "userId": "pilot-2027-t1-gestor",
      "capability": "poc:read"
    },
    {
      "id": "pilot-2027-t1-ext17-gestor-edit",
      "userId": "pilot-2027-t1-gestor",
      "capability": "poc:edit-report"
    }
  ],
  "expectedRowsAfter": 30,
  "preserveExistingRows": true,
  "newIdentities": false,
  "newInstitutionalRoles": false,
  "sqlGrants": false,
  "graphPermissions": false,
  "entraChanges": false,
  "submissionEnabled": false,
  "automaticCleanup": false
}
```

## Consolidación Git preparada, sin publicar

Base `cb1489e740207a27a1f8107a3edf629fb4f70f67`, rama feature/arquitectura-persistencia-pai. Se inventariaron y clasificaron los **53 archivos pendientes iniciales**: 24 de código, 13 operativos, 11 de pruebas, 3 de documentación y 2 Word; se contrastaron los controles de los archivos relevantes. No equivale a una auditoría formal línea por línea de todo el código. Sin staging, commit, push, merge o despliegue.

- Candidato: código funcional, scripts y pruebas coherentes del piloto, los tres documentos actualizados y este informe. Revisar el diff completo del candidato antes del staging selectivo.
- Excluir por ahora ambos Word: `docs/PAI_Digital_Preguntas_Pendientes_Planeacion (1).docx` y `docs/PAI_Digital_Respuesta_Preguntas_Pendientes.docx`. Ambos contienen metadatos de autor y uno de modificación; no se mostraron sus valores ni se alteraron. Requieren decisión de publicación/depuración del responsable.
- No se hallaron literales de JWT o claves privadas en la búsqueda acotada de texto. No equivale a una auditoría de todos los binarios. Secretos/configuración privada permanecen fuera del candidato.
- dist, api/.local-build y api/.test-tmp se mantienen excluidos. El archivo sintético local y los recibos privados no se incorporan a Git.
- La revisión inicial dejó 54 archivos pendientes; los siete archivos operativos y de pruebas de la extensión autorizada elevan el total detallado (`-uall`) a 61, de los cuales 59 son candidatos al excluir los dos Word. Sin staging ni commits nuevos.
- Mensaje propuesto: `feat(pai): habilitar piloto institucional SQL y evidencias SharePoint`. Publicación futura solo en la rama actual y previa autorización explícita; sin force push, merge o despliegue.

## Checklist de arranque del jueves 17

1. Extensión aplicada: confirmar fecha/hora del equipo y acceso dentro de la ventana que vence el 17/12 a las 18:00 Bogotá. Después debe denegar; no eludirla.
2. Conservar la misma consola PAIPOC_Test y su matriz privada. Guardar trabajo ajeno y liberar aplicaciones innecesarias por el operador; no cerrar este chat ni tocar configuración SQL. El margen cercano a 3 GiB observado previamente es una referencia operativa, no garantía de estabilidad.
3. Comprobar PAIPOC Running, base ONLINE, lectura del inventario/huella y accesos reales. Health solo no basta. No realizar una prueba de carga ni respaldos/restauraciones redundantes.
4. Si React está detenido, en la raíz del proyecto configurar solo variables públicas y ejecutar el comando inferior. Si ya responde, no abrir otro Vite.
5. Si API está detenida o un reinicio está justificado y autorizado, usar la misma consola y `restart-institutional-pilot.ps1`; secreto Graph solo por entrada oculta. No Initialize, PREPARE ni aprovisionamiento.
6. Acceder a http://localhost:5173/ en el equipo de presentación. Comprobar las dos cuentas autorizadas y el periodo 2027-Q1. No pegar tokens/identidades privadas en el chat.
7. Consultar el avance existente, tres eventos y la verificación de SharePoint de 80 bytes/versión 1.0/SHA indicado. Sin guardar, cargar, recuperar o replay.
8. Comprobar pantalla/proyector a 100 % de zoom, tablas y mensajes; ajustar zoom si hace falta. La validación visual completa permanece pendiente.
9. Ante SQL_CONNECT_FAILED/258, detener nuevas acciones, conservar la traza y realizar la comparación lectora restringida prevista. No repetir escrituras inciertas, aumentar timeouts, reiniciar el motor o ampliar permisos. Reiniciar solo API con justificación y autorización.
10. Al finalizar, conservar datos y archivo. No limpiar. El cierre autorizado de API/Vite propios descarta credenciales del proceso, no elimina el piloto.

React, únicamente si está detenido:

```powershell
Set-Location 'D:/PAI/pai-digital-react'
$env:VITE_PAI_API_BASE_URL='http://127.0.0.1:7071'
$env:VITE_PAI_API_SCOPE='api://aca30f77-872a-4cc5-a540-0a7547d95f53/access_as_user'
$env:VITE_PAI_INSTITUTIONAL_PILOT='1'
& 'D:/PAI/tools/pai-local-24.22.0-4.16.0/node.exe' node_modules/vite/bin/vite.js --host 127.0.0.1 --port 5173 --strictPort
```

API, solo cuando corresponda y desde la consola privada preservada:

```powershell
& 'D:/PAI/pai-digital-react/api/scripts/restart-institutional-pilot.ps1'
```

## Recorrido de presentación de quince minutos: solo consulta

| Minutos | Cuenta / módulo | Qué mostrar |
|---|---|---|
| 0–1 | Introducción | Piloto sintético sobre autenticación, SQL y SharePoint reales; dos perfiles y envío bloqueado. |
| 1–3 | Planeación / Fichas y Actividades y metas | Abrir ficha, consultar formulación, meta, dos actividades, pesos 50/50 y programación T1=2. No guardar. |
| 3–5 | Planeación / Dashboard | Consultar indicadores y cumplimiento; explicar 1/2 reportadas, 50 % Excel y no calculable general. |
| 5–6 | Cambio de cuenta | Cerrar sesión y entrar con gestor ya autorizado. Validar ambas cuentas antes de que ingrese el público, sin mostrar credenciales. |
| 6–9 | Gestor / Registro de avances | Cargar borrador existente; cantidad 2.000, logros y dificultades. Explicar edición/versiones sin guardar. |
| 9–12 | Gestor / Evidencias | Seleccionar referencia existente, consultar verificación, versión 1.0 y SHA. No cargar ni recuperar. |
| 12–14 | Gestor / Seguimiento | Consultar 2027-Q1, detalle y tres eventos. Explicar persistencia ya probada tras reinicio sin repetirlo ante el público. |
| 14–15 | Cierre | Diferenciar integridad documental de aprobación; restricciones, ventanas y decisiones funcionales pendientes. |

## Decisiones agrupadas

1. Extensión autorizada y ejecutada hasta el 17/12 a las 18:00, con tres nuevas asignaciones y renovación privada/reinicio acotado. No requiere otra aprobación para este alcance.
2. Confirmar visualmente los seis módulos con ambos perfiles, o aceptar expresamente esa limitación para una presentación guiada de solo consulta.
3. Commit/push siguen pendientes de autorización y no son requisito técnico para utilizar el piloto ya abierto. Los hallazgos de texto/diseño son recomendaciones; no se ejecutaron cambios funcionales para ocultarlos.
