# PAI-009 — conciliación de respuestas de Planeación

11/12/2026. Se recuperaron las respuestas de `PAI_Digital_Preguntas_Pendientes_Planeacion (1).docx` y `PAI_Digital_Revision_Requisitos_Planeacion cuetionario resuelto..docx`, contrastadas con PAI-002/003/004/005/006, estructura y fórmulas del Excel V1 (6), y los prototipos originales. Los documentos fuente permanecen fuera de Git; no se copiaron nombres personales ni filas institucionales. El complemento de trece respuestas sustituye las marcas generales de pendiente anteriores, solo para los puntos que resuelve.

| Decisión | Respuesta recuperada | Implementación / límite |
|---|---|---|
| D01 Estados | Abierto, Enviado, En revisión, Devuelto con observación, Validado, Socializado, Cierre del informe | Máquina de revisión probada en memoria; no existe Aprobado ni envío institucional habilitado. |
| D02 Roles | Gestor formula/reporta/corrige; líderes consultan, observan/devuelven y solicitan reapertura; Planeación configura, valida/socializa/cierra; Sistemas administra técnicamente | Autoridad de rol confiable como puerto; perfiles ficticios solo en laboratorio. No se asignaron roles reales. |
| D03 Validación | Actividad y meta; evidencias obligatorias según programación | Dos validaciones independientes. Declaración no equivale a archivo verificado; envío sigue bloqueado. |
| D04 Devolución | Observación con actividad/meta; corrección a más tardar al día siguiente y retorno a revisión | Exige actualización real del borrador antes de presentar corrección. Sin vencimiento automático ni regla inventada de días hábiles. |
| D05 Cierre | Fechas de cargue configurables por Planeación; trimestre congelado al cierre | Fechas UTC por trimestre y bloqueo de escritura fuera de programación/ventana. No se infiere fecha institucional. |
| D06 Reapertura | Justificada y con nuevo cargue/revisión/socialización | Se registra solicitud con meta y motivo; ejecución bloqueada hasta precisar ventana y condiciones. |
| D07 Edición | Gestor trabaja trimestre vigente; restricciones por ficha | Se conserva autorización servidor y concurrencia; reasignación posterior bloqueada por política pendiente. |
| D08 Formulación | Productos, pesos y programación; cambios justificados | Catálogo 2027–2036 y creación/edición de actividades sintéticas, historial/CAS/idempotencia. No se sobrescriben metas de vigencia iniciada. |
| D09 Retroactividad | Solicitudes para T1–T3; tratamiento particular T4 | Solicitud registrada; preservación histórica, reapertura efectiva y excepciones T4 pendientes. |
| D10 Unidades | Cantidad, porcentaje, moneda; enteros y decimales | Cadenas decimales exactas; sin porcentajes de cumplimiento calculados por inferencia. |
| D11 Retención | Definición documental con Sistemas | No se fijan plazos de retención ni eliminación automática. |
| D12 Horizonte/visibilidad | 2027–2036; consultas abiertas y restringidas según rol | Horizonte aplicado. Abierta no significa anónima: servidor conserva asignaciones. Mapeo institucional de roles/consolidados pendiente. |
| D13 Carga inicial | Planeación carga metas 2027 y gestores validan excepciones | Vista previa JSON detecta duplicados/errores/excepciones sin motivo; no importa datos ni declara plantilla definitiva. |

Las fórmulas observadas en Excel no resuelven por sí solas las diferencias señaladas en PAI-003. Dashboard muestra conteos operativos; no inventa acumulados, umbrales ni cumplimiento ponderado. Pendientes indispensables: plantilla/catálogo definitivo, fórmulas y semáforos, retroactividad/T4, reasignación, retención, sitio/biblioteca/acceso SharePoint y mapeo técnico de roles. No volver a preguntar por los siete estados ni por las responsabilidades generales ya respondidas.
