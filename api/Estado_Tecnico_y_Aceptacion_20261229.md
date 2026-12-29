# Informe técnico y aceptación documental — 29/12/2026

## Resultado

**Lista de aceptación documental del nuevo escenario C002-M01: 8/8 aprobados.** La comprobación combina operaciones manuales del responsable en React, verificación real de contenido mediante la API/Graph y lecturas SQL independientes. No sustituye una aceptación de transiciones institucionales no habilitadas ni una garantía de estabilidad permanente.

Último control de disponibilidad: 2026-12-29T14:11:16Z (09:11 Colombia), React5173 HTTP200 y API7072 health HTTP200. Sin escrituras en ese control.

## Aceptación: evidencia por paso

| Paso | Resultado y evidencia |
|---|---|
|1. Ingreso como gestor| Aprobado: carga por identidad institucional con permiso de edición de la ficha; lectura nativa PAIPOC_Test y arranque institucional confirmados por separado |
|2. Actividad con ejecución| Aprobado: primera actividad, reporte2027-Q1 existente con cantidad1.000; no se creó otro borrador para adjuntar |
|3. Documento de prueba| Aprobado: una carga manual confirmada de autonomy-evidence-20261229.txt, text/plain,275bytes |
|4. AlmacenamientoSharePoint| Aprobado: mensaje Contenido verificado en SharePoint, versión1.0 ySHA coincidente, mediante consulta del mismo archivo |
|5. Referencia/SHA enSQL| Aprobado: una referencia y un recibo vinculados al reporte/evidencia; SHA esperado, versión1.0, proofverified; auditoría e idempotencia de asociación completadas |
|6. Persistencia al recargar| Aprobado: el responsable recargó la aplicación y recuperó el mismo nombre, tamaño y referencia |
|7. Acceso desdePlaneación| Aprobado: el responsable cambió de cuenta y confirmó Contenido verificado en SharePoint, versión1.0 y el mismoSHA desdePlaneación |
|8. Cálculoanual55 %| Aprobado: después de asociar el documento, el panel conservó55 % anual. La última consulta compartida fueT1, cuyo aporte60 % corresponde a pesos40+20 de las dos actividades programadas |

Esto comprueba consulta/verificación del archivo desde ambos perfiles mediante el backend autorizado. **No se afirma un visor de contenido o permisos SharePoint directos de usuario** por este resultado.

### Documento y referencia

- Archivo: autonomy-evidence-20261229.txt;275bytes; versión1.0.
- SHA-256: `49eb48a01d29a32c3b75782712b2e04c26b212e85c253c923d007e1ba311f9c3`.
- Referencia: `document:0da92e98cbacaa00af618859a313428b01733a0051b99f8d12288a18053d6c92`.
- Ficha: `autonomia2027-6f9161eb-c00a-4554-abc9-56fae0eca166`.
- Reporte: `c717c926-6324-41f4-9ba1-cfc27e60d75e`, primera actividad,2027-Q1.
- ReciboSQL verificado a las13:59UTC; prueba de contenido conservada en el recibo a las13:58:30.828UTC y luego consultada por ambos perfiles desde la interfaz.
- Sin segunda carga, recuperación, replay o limpieza ejecutados para esta aceptación.

## Persistencia, integridad y auditoría

Después del inicio del motor del29/12, la lectura independiente recuperó4 actividades y11 reportes creados manualmente:2/T1,2/T2,3/T3 y4/T4; siete cantidades1.000 y cuatro0.000. Se observaron11 eventos de creación y11 idempotencias de creación completadas. Esto verifica la recuperación de esos avances después de la parada/inicio del motor, sin repetir las altas.

Después de adjuntar el documento se confirmó una sola ReportEvidence y un documentReceipt con IDs/referencia, tamaño, SHA y versión coherentes; una auditoría poc:evidence-declared y una idempotencia poc:associate-evidence completada sobre el reporte. El escenario seguía con11 reportes y el reporte seleccionado mantenía cantidad1.000 y estado borrador. Los estados append-only intent/dispatched/uploaded corresponden al mismo intento documental, no a tres cargas distintas.

**Límite:** se comprobó recarga del navegador y lectura durable enSQL. No se hizo un nuevo reinicio de la API después de esta carga; no se presenta como prueba ejecutada. Las30 filas del piloto anterior fueron preservadas y comprobadas en la liberación inicial; el conteo31 es histórico, previo a las altas manuales. No se declara una huella actual de esas30 filas ni un conteo global actual a partir de esta aceptación. No se modificaron documentos preexistentes ni se limpiaron datos.

## Permisos SQL

El21/12 se concedieron exactamente cinco permisos faltantes dentro de nueve candidatos autorizados. El29/12 se releyeron los nueve: **todos efectivos**, sin otra concesión.

| Objeto | Permiso | Estado |
|---|---|---|
|pai.Dependencies|SELECT|Ya efectivo; revalidado |
|pai.Fichas|INSERT|Ya efectivo; revalidado |
|pai.Activities|INSERT|Ya efectivo; revalidado |
|pai.AccessAssignments|INSERT|Ya efectivo; revalidado |
|pai.PlanningFichaScopes|SELECT|Concedido21/12; revalidado |
|pai.PlanningFichaScopes|INSERT|Concedido21/12; revalidado |
|pai.PlanningFichaPortfolios|SELECT|Concedido21/12; revalidado |
|pai.PlanningFichaPortfolios|INSERT|Concedido21/12; revalidado |
|pai.PlanningFichaPortfolios|UPDATE(ConfigurationJson)|Concedido21/12; revalidado |

El control actual de privilegios pasó: sin DELETE efectivo sobre las tablas pai; sin db_owner/db_securityadmin, CONTROL de base, CREATE TABLE, ALTER ANY ROLE, ALTER SCHEMA o pertenencia/privilegios administrativos de servidor en la identidad restringida. No se añadieron roles ni permisos SQL/Entra/Graph durante esta intervención. La lectura nativa AUTONOMY_READ_ONLY desdePAIPOC_Test confirmó la identidad restringida Windows real, distinta de la impersonación SQL del observador.

## Servicio y estabilidad

Al inicio del29/12, MSSQL$PAIPOC estaba detenido; la conexiónSharedMemory fallaba y React/API no escuchaban. El responsable autorizó un inicio. Windows denegó el control al proceso del asistente sin elevación; el administrador ejecutó Start-Service en otra consola y confirmóRunning. No se reinició un servicio activo ni se cambió su configuración.

Tras iniciar, la base quedóONLINE pero SQL yWindows indicaron presión física, con ~0,54GiB disponibles. Se suspendió el avance antes de permisos/cargas. El responsable liberó recursos; a las13:50UTC había ~2,42GiB y flagsSQL/Windows en cero, sinMemoryGrantsPending. Pasaron admisión, revisión de permisos y lecturas del escenario. Después del arranqueAPI, a las13:53UTC, la admisión volvió a pasar con ~1,93GiB y flags en cero. No existe un mínimo fijo programado de2GiB; se verifican señales reales y presupuesto de consultas.

La disponibilidad final HTTP200 y la verificación documental exitosa confirman funcionamiento durante esta aceptación. **La intermitencia histórica de memoria no se declara resuelta permanentemente.** No se modificaron parámetros de memoria, cuentas del servicio o timeouts. Ante presión crítica nueva o resultado SQL ambiguo, detener escrituras y revisar; no reintentos automáticos.

## Ámbito y restricciones vigentes

- Huella aprobada: `694427532fe1527b4d14ef6cf9e670edb5a504153115a1b7e605efd3adacfee1`.
- Dependenciaautonomia-2027-dep; namespaceautonomia2027; vigencia2027; T1–T4.
- Vencimiento confirmado enSQL: **30/12/2026,18:00 Colombia**, equivalente a2026-12-30T23:00:00Z. No hay extensión automática ni limpieza por vencer.
- Las dos cuentasEntra previas, vinculadas por tenant/objectID privados. El correo no concede acceso. Administrador funcional y gestor limitado a la ficha con asignación aprobada.
- Tres asignacionesSQL activas de la ficha al revisar: dos lecturas y una edición de reportes. El resto de facultades de formulación está limitado por la política privada de autonomía.
- Reporte anticipado solo para los periodos del ámbito aprobado; no se cambió la política general ni las fórmulas.
- Documentos nuevos en el Drive autorizado, máximo4MiB, un intento por reporte; sin documentos preexistentes alterados.
- **Envío, validación, socialización, cierre y reapertura institucionales siguen bloqueados.** Integridad documental no equivale a aprobación funcional para envío.
- No migración, respaldo oCHECKDB repetidos; no nuevo aprovisionamiento, concesión, limpieza, commit, push, merge o despliegue definitivo.

## Arranque y conservación

URL: http://localhost:5173/. API: http://127.0.0.1:7072. Ambas disponibles en el control final. Mantener abiertas la consola del frontend yPAIPOC_Test; cerrar sesión web no requiereCtrl+C. La consola restringida conserva la configuración privada en memoria.

Si es necesario reanudar, comprobar antes servicio, ventana y admisión. Backend: `Start-PaiApprovedAutonomy` en la misma consola; secretoGraph solo en entrada oculta. No repetirReceive,Initialize o importar con-Force. Frontend: api/scripts/start-formulation-autonomy-ui.ps1 desde la identidad observadora autorizada. Si se pierde la consola privada, preparar recuperación desde los registros existentes sin duplicar usuarios/asignaciones. El vencimiento requiere otra aprobación para ampliar acceso; no se elude cambiando el reloj.

## Evidencia técnica local

Recibos ignorados porGit en D:/PAI/pai-digital-react-autonomy/api/.test-tmp/autonomy-release/: permissions-verified.json(histórico), permissions-readonly-20261229.json, acceptance-baseline-20261229.json ydocument-sql-20261229.json. No contienen secretos/tokens ni tenant/objectIDs privados en los recibos nuevos de aceptación. Las consultas del observador no escribieron datosSQL.

Durante la aceptación se corrigió el texto institucional fijo Declarada · archivo no verificado deReportSheet: esta vista solo muestra la referencia y remite la verificación aEvidencias. Ahora indica Referencia guardada · verificación enEvidencias, sin fingir una nueva verificación. TypeScript-b y13/13 pruebas existentes de la vista pasaron; sin cambios a registros o fórmulas.