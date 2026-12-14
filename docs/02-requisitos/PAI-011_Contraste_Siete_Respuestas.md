# PAI-011 — Contraste de las siete respuestas, 14/12/2026

Fuente nueva: `PAI_Digital_Respuesta_Preguntas_Pendientes.docx`, documento de trabajo con aprobación institucional sin diligenciar; SHA256 `7d6d6dc08da90737db814f405d5620a230a5bddd2541fc461d16dee5d6314126`. Se contrasta con [decisiones originales](PAI-009_Decisiones_Complementarias.md), [respuestas directas del11/12 y fórmulas verificadas](PAI-010_Respuestas_20261211.md), el Excel2026 original y la implementación actual. Sus afirmaciones de «resuelto» no constituyen aprobación ni prueba de una fórmula. No se importaron nombres, correos, identificadores personales ni filas del catálogo institucional.

| Respuesta | Ya disponible | Incorporado / decisión de contraste |
|---|---|---|
| 1. Plantilla2027 | Ficha/dependencia, línea, iniciativa, compromisos, metas/indicadores/unidades, pesos, cuatro programaciones, productos, responsables, logros y dificultades separados. | Presupuesto decimal exacto opcional/nulo y fuente por actividad, guardados en el mismo catálogo versionado; campos visibles en React. Datos ausentes no se convierten en cero ni en un catálogo aprobado. Se conservan cuatro líneas iniciales del11/12, ampliables; no se sustituyen por las tres históricas del adjunto ni se fija su conteo de metas/actividades como catálogo2027. |
| 2. Fórmulas | Aritmética racional exacta, razón alcanzado/programado, comparación Excel con MIN1 y promedio de trimestres programados. | Consolidación anual ponderada de actividades por meta/fuente y presentación en Dashboard de laboratorio. El promedio de metas por ficha/línea del adjunto sigue siendo propuesta: no se encontró fórmula inequívoca correspondiente en el Excel. No se activa como porcentaje institucional. |
| 3. Semáforo | Cuatro intervalos confirmados directamente el11/12. | Se conservan rojo0–20, amarillo20–70, verde claro70–80 y verde oscuro80–100. Se descarta la propuesta85/60 y tres colores. Límites20/70/80 asignados al intervalo superior como convención provisional ya documentada. |
| 4. Ajustes T1/T2/T3 | Solicitudes justificadas, versiones e historial. | Fotografías append-only al socializar/cerrar: reporte, cantidad exacta, narración, dificultades, formulación/programación del corte, referencias declaradas, actor/fecha/versiones y huella. Propuesta de ajuste ligada a la fotografía y reporte del trimestre inmediato siguiente, misma actividad/año; nunca sobrescribe ninguno. Aplicación del ajuste al acumulado pendiente de ratificación. |
| 5. Reapertura | Solicitud auditada; edición cerrada denegada. | Contrato y servicio de preparación con Planeación, solicitante existente, referencia, justificación, ventana UTC>0 y≤60min, CAS e idempotencia. Evaluación automática de vencimiento por reloj del servidor. Toda propuesta conserva editingAllowed=false: falta confirmación funcional y verificación confiable de la solicitud de Vicerrectoría. Sistemas no obtiene facultades T4; toda reapertura T4 se rechaza. |
| 6. Reasignación | Fichas separadas de personas, asignaciones por usuario/ficha, propuestas de rol sin concesión. | Servicio opt-in para pruebas sintéticas: reemplazo de responsable por usuario ya autorizado, revocación de todas las asignaciones de la ficha saliente, CAS, ledger e historial atómicos. No crea/habilita asignaciones; otras fichas y autores previos quedan intactos. Denegado por defecto y sin endpoint institucional. Traslado de metas entre dependencias y la regla exacta de2–3responsables requieren ratificación. |
| 7. Conservación | Sin eliminación automática ni proveedor documental activado. | Política versionada de10años, pendiente de ratificación institucional/TRD; automaticDeletion=false. No configura por sí sola retención, papelera, backups, legal hold ni conservación de versiones de SharePoint. |

## Contraste matemático concreto

Se reutiliza la evidencia de once fórmulas del Excel, sin repetir el ensayo SQL ni las pruebas integrales ya aprobadas. [Referencia de coordenadas y expresiones](../../api/references/pai2026-formulas.json), SHA256 del libro `eeecf07a7f19557ae32901144c4a192927575bd235f796e785032eacf31173f9`.

- Consolidado!W2: `IF(K2="","",IFERROR(MIN(R2/K2,1),0))`; X/Y/Z equivalen a los demás trimestres. Celda vacía excluida del promedio; sobrecumplimiento limitado a100% en esta comparación.
- Consolidado!AA2: `IFERROR(IF(AVERAGE(W2:Z2)/AVERAGE(W2:Z2),AVERAGE(W2:Z2)*J2,0),0)`. GTI05!Y9 también promedia razones trimestrales y multiplica por peso. Pesos Excel fraccionarios; API porcentuales, convertidos exactamente al multiplicar por peso/100.
- La suma de contribuciones anuales ponderadas exige pesos exactos100por meta. Ejemplo sintético: actividad10% con cumplimiento trimestral100%/0% y actividad90% cumplida100% aportan5+90=95%. Razón trimestral bruta200% se conserva para diagnóstico, pero aporta como máximo100% en el patrón Excel.
- No se inventa programación ante blancos. Programado futuro sin reporte entra como0 en el anual observado del Excel, advertido expresamente; no equivale a cumplimiento oficial al corte. Programación cero/negativos sin regla institucional bloquea el agregado seguro aunque IFERROR del Excel pueda producir0.
- FCS02, BB19, FC05 y ME03 contienen otras familias de fórmulas, como registra PAI-010. La regla general del11/12 se conserva identificada por separado. El promedio de metas por ficha/línea y la consolidación institucional requieren ratificación; no se deducen de pivotes de pesos o conteos.
- Una meta compartida conserva ID estable y todas sus fuentes/reportes. Fuente única selecciona exactamente un par ficha/meta; nunca se promedian automáticamente dependencias ni se vuelve a contar una meta compartida.

## Campos y límites del formulario

Presupuesto/fuente/productos pertenecen a la actividad de formulación; compromiso, iniciativa, dependencia y línea a su contexto. Logros se conservan en Reports.Narrative y dificultades en el detalle versionado existente. Programación T1–T4 y reportes por periodo son funcionales en memoria. Los totales son cálculos, no nuevas columnas de captura; no se presenta updatedAt como fecha de corte institucional. Los snapshots conservan la formulación original del corte. Referencias declaradas no prueban existencia ni validez de archivos. Falta catálogo2027 oficial, no definición ficticia de sus campos.

## Persistencia y activación

[0003 revisada](../../api/migrations/0003_planning_review/README.md): mismas cinco tablas y18permisos propuestos más dos opcionales, ninguno concedido. Catálogos/portfolio guardan metadatos y retención; revisión guarda snapshots, propuestas de ajustes/ventanas; PlanningCommands conserva resultado idempotente/auditoría de los comandos. El CHECK propuesto verifica estructura de arrays y ambos adaptadores impiden su reemplazo. Manifiesto actualizado. No se modificó0001/0002 ni se ejecutó0003. La persistencia SQL nueva se prueba con dobles; no se declara validada contra SQL Server real.

No se introduce excepción en assertPlannedWrite ni se conecta el nuevo servicio de gobernanza a Functions, React institucional o autorización de producción. Reasignar no concede acceso al sucesor: exige asignaciones previamente aprobadas. No se habilita envío, reapertura ni carga documental institucional.

## Confirmaciones agrupadas y continuidad hacia el16/12

Planeación debe ratificar agregación ficha/línea, acumulación de ajustes, autoridad/flujo de reapertura y límitesT4; confirmar catálogo2027, responsables y reglas de traslado. Secretaría General/Seguridad deben ratificar10años/TRD y tratamiento de identidades históricas. Sistemas debe suministrar configuración documental aprobada y mecanismo confiable de solicitudes/roles, sin recibir facultades funcionales por inferencia.

Lunes14: código y contratos preparados sin operaciones institucionales sensibles. Martes15: integración autorizada y pruebas integrales de lo efectivamente habilitado, estabilización y presentación. Miércoles16: entrega con límites explícitos. La ejecución de0003 y cualquier permiso adicional siguen sujetos a autorización específica y validación aislada previa; no se publican cambios Git sin autorización.

## Calidad y estado observado

- 45/45 pruebas dirigidas aprobadas: gobernanza trimestral, formulación/revisión, portfolio/cálculos, roles y seguridad, adaptador SQL con conexiones simuladas independientes. Incluyen rollback de captura de fotografía y de reasignación; rechazo de omisión/reescritura de snapshots; datos del corte preservados tras cambiar programación; expiración auditada idempotente; T4/Sistemas denegados; acceso del saliente revocado únicamente en su ficha. No son pruebas SQL reales ni autenticación institucional nueva.
- `npm --prefix api run build`: fronteras, contratos y TypeScript correctos. `npm run build`: React/TypeScript y Vite correctos; permanece aviso previo de chunk principal>500kB.
- `node api/scripts/plan-planning-migration.mjs --check`: manifiestos correctos, PREPARED_NOT_APPLIED, cinco tablas,18permisos mínimos propuestos/dos opcionales,0conexionesSQL/0escrituras.
- `git diff --check` correcto. Rama feature/arquitectura-persistencia-pai, HEAD58fe2ac351c15c9be57332e52a7093d63793c1bb,105archivos pendientes acumulados preservados y0staged. Revisión de patrones de claves privadas/JWT/SAS sin hallazgos; sin archivos generados pendientes ni UTF8 inválido.0001/0002 SQL/manifiestos sin cambios.
- No se repitieron B9, respaldos ni suite completa. No se ejecutaron SQL real, GRANT, captura de identidad, llamadas Graph, migración, commit, push ni despliegue. El adaptador documental y las integraciones institucionales mantienen sus bloqueos previos.

Comando de las45pruebas:

```powershell
node --test api/tests/quarter-governance.test.mjs api/tests/planning-workflow.test.mjs api/tests/compliance-portfolio.test.mjs api/tests/sql-planning-repository.test.mjs api/tests/planning-roles-integration.test.mjs api/tests/intensive-security.test.mjs
```
