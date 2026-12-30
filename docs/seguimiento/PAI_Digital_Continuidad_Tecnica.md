# PAI Digital — Documento maestro de continuidad técnica

## Integración técnica empresarial preparada — 30/12/2026

[Informe consolidado](../../api/Circuito_Empresarial_Integracion_20261230.md), [activación y reversión futura](../../api/Circuito_Empresarial_Activacion_y_Reversion.md), [propuesta SQL v2](../../api/migration-proposals/0005_quarterly_circuit/README.md). Se implementaron SqlCircuitUnitOfWork, puente a repositorios existentes, autoridad Entra/SQL, registro/verificador documental, protección temprana y transaccional de rutas históricas y panel compartido integrado en Seguimiento. No hay segundo motor ni cambios de fórmulas. Auditoría enriquecida conserva socialización y revisiones tras reenvío/reapertura; un perfil parcial no recibe esos detalles.

**Circuito real deshabilitado. Cero conexiones SQL/Graph/Microsoft reales en esta fase.** No se aplicaron migraciones, permisos, cambios de servidor, extensiones de vigencia ni reinicios institucionales. C002-M01 real, once reportes, evidencia y 55 % preservados por no intervención. Continúa el vencimiento del 30/12/2026 a las 18:00 Colombia.

0005 se mantiene propuesta, no aplicada ni ensayada en motor: ocho tablas en lugar de quince, doce FK, 26 checks, nueve triggers y catorce índices previstos. Se propone matriz mínima de dieciséis permisos del esquema nuevo, sin concesión. Solo se identificó localmente MSSQL$PAIPOC; no se usa como sandbox. Ratificación, nueva matriz privada/ventana, ensayo SQL/restauración/permisos y enlace de transporte documental del host siguen como precondiciones expresas de activación. No se publica carga/vista de bytes empresarial como disponible sin ese enlace. La fábrica independiente permanece deshabilitada; el futuro host debe usar la composición integrada con guardas, incluso al revertir a solo lectura.

Pruebas finales: **1.475/1.475**, 70 focalizadas nuevas; diez controles de tipos/contratos/fronteras/compilación/regresión y quince comprobaciones de navegador aprobados, con siete capturas sintéticas. Código publicado en [`7686ce1`](https://github.com/edaro677/pai-digital/commit/7686ce1de67d3dcf030c8cdc6e5b4fcb35ae32a8), exclusivamente en la rama autorizada; hash remoto coincidente. Respaldo protegido y manifiesto de publicación: ver informe y galería empresarial. Los resultados SQL con dobles no son aceptación del motor. Los apartados posteriores son antecedentes conservados.

## Circuito trimestral implementado en simulación aislada — 30/12/2026

[Informe de cierre](../../api/Circuito_Institucional_Implementacion_20261230.md), [guía demostrable](../../api/Circuito_Trimestral_Guia_Demostracion.md), [arquitectura y matrices](../../api/Circuito_Trimestral_Arquitectura_y_Contratos.md), [capturas sintéticas](../circuito/20261230/galeria.html). Siete estados, elegibilidad, excepciones documentales, revisión, devolución por campos, corrección, reenvíos con entregas inmutables, validación individual/consolidada, socialización, cierre y reapertura excepcional explícita. Políticas tipadas, concurrencia, idempotencia y auditoría; 55 % anual conservado con cálculo existente.

**Solo demostración aislada: localhost:5195/7086.** Identidades, fuente y proveedor documental sintéticos; persistencia transaccional desechable. La composición institucional no incorpora el nuevo controlador ni el autenticador de prueba y rechaza sus rutas. No hubo conexiones SQL/Graph/SharePoint, migraciones, permisos, limpieza, extensión temporal ni modificación de los procesos institucionales 5173/7072. C002-M01 real, once reportes y aceptación documental 8/8 conservados por no intervención. La ventana histórica sigue venciendo el 30/12/2026 a las 18:00 Colombia.

Regresión final 1.405/1.405; contratos, tipos, fronteras y compilaciones aprobados. Galería con 28 capturas, recuperación tras reinicio y respuestas perdidas sin repetir escrituras. Propuesta 0005 no aplicada y sin ensayo de motor; antes de activar realmente faltan ratificación de Planeación, adaptador SQL, ensayo controlado, permisos aprobados y protección del agregado en todos los endpoints históricos. No se confunde el estado institucional con el cumplimiento ni se modifica ninguna fórmula. La demostración no sustituye una validación real futura.

Implementación publicada: 1f3409364b766eb592a9e4dcfade00c1c64fb268; remoto verificado en la rama autorizada. Demostración final lista en 5195 con informe Abierto y 55 %. Navegador: 78 comprobaciones del circuito y 36 previas aprobadas, 28 capturas. Publicación e inventario: véase el informe de cierre y Circuito_20261230_Publicacion.json. Los apartados anteriores conservados a continuación son antecedentes; su bloqueo de las transiciones **reales** continúa vigente.

## Evolución de producto e interfaz — 30/12/2026

[Informe consolidado](../../api/Evolucion_Producto_UIUX_20261230.md) y [capturas comparativas sintéticas](../uiux/20261230/comparativa.html). Navegación unificada, formularios por secciones, meta/programación junto al avance, documentos y consulta de contenido diferenciados de envío, Dashboard trimestral/anual e historial legible. Se retiran del recorrido habitual API, SQL, huellas, UUID y versiones internas; se conservan en contratos y diagnóstico deliberado.

Código publicado y remoto verificado: `ee67bcfe7004a4f43d6a1ff70007e18cc77ee3ed`. [Inventario de publicación](UIUX_20261230_Publicacion.json). Regresión aislada 1.326/1.326; 36 comprobaciones de navegador, 13 auditorías de etiquetas/ancho y 322 textos revisados por contraste. Capturas con componentes reales, cuentas sintéticas y doble de pruebas; ninguna escritura ni nueva aceptación en SQL o SharePoint. La materialización final del índice aprobó también 1.326/1.326, contratos, fronteras y compilaciones.

Relevo exclusivo de React en la principal; la API 7072 conserva su proceso y compilado. No cambios de fórmulas, permisos, migraciones, ámbito ni circuito institucional. C002-M01, once reportes, evidencia y 55 % se preservan por no intervención; la aceptación real 8/8 del 29/12 no se repite. Acceso en localhost:5173, menú Fichas → Acceder a mis fichas. Ámbito sin extensión: vence **hoy 30/12/2026 a las 18:00 Colombia**. Después, solo desarrollo y pruebas aisladas.

Continúa el riesgo histórico de memoria SQL. En una regresión intermedia falló el arranque de dos auxiliares coincidiendo con procesos residuales de los navegadores aislados; se corrigió su cierre, se retiraron únicamente esos procesos y volvió a pasar la suite. No se reinició ni reconfiguró el motor SQL. Planeación debe ratificar unidad de informe, roles, evidencias obligatorias, ventanas y transiciones antes de implementar el circuito.


## Cierre integral publicado y relevo activo — 29/12/2026

[Informe final](../../api/Cierre_Tecnico_Integral_20261229.md) e [inventario de publicación](Cierre_Tecnico_20261229_Publicacion.json). Publicados en la rama autorizada: privacidad `2bd605d` y consolidación `30d78de`, con hash remoto verificado. Los inventarios y estados anteriores se conservan como fotografías históricas previas al versionamiento.

**React5173 y API7072 ya usan la principal; refuerzo temporal activo.** PIDs5176/46492 y compilado comprobados. Health200, sin token/token inválido401; el responsable confirmó consulta Microsoft de ficha y55 %. C002-M01 conserva cuatro actividades, once reportes, evidencia/recibo1.0 ySHA original, auditoría11+1 y55 % anual; huella lectora antes/después idéntica. Cero escrituras funcionales y ninguna nueva aceptación/carga.

Materialización final desde Git: **1.308/1.308**; siete pruebas focalizadas posteriores del diagnóstico seguro, además de contratos, fronteras y compilaciones aprobados. Corregidos atributos de checkout preservando SQL aprobado, test B7 LF/CRLF y mensajes sanitizados del relevo. Prototipo anonimizado; versión antigua permanece en historia sin reescritura. Word y configuración privada continúan excluidos.

Hubo un preflight fallido coincidente con conectividad SQL intermitente y1,15GiB libres; tras liberar recursos pasó la lectura y el relevo. No se modificaron timeouts, SQL, permisos o servicios del motor. La estabilidad permanente no se presume. Mantener consolas y respaldo protegido; no reinicializar. Ventana sin cambios: **30/12/2026,18:00 Colombia**. Todas las transiciones institucionales siguen bloqueadas a la espera de Planeación.


## Consolidación selectiva ejecutada — 29/12/2026

[Informe de ejecución](../../api/Consolidacion_Local_20261229.md), [matriz por archivo](Consolidacion_Local_20261229_Decisiones.csv) e [inventario candidato](Consolidacion_Local_20261229_Candidatos.csv). La principal contiene ahora el desarrollo validado de autonomía: 48 archivos incorporados o sustituidos tras revisión individual y continuidad combinada de forma aditiva. Se preservaron los tres exclusivos de la principal; los dos Word quedan excluidos de publicación. La propuesta del apartado siguiente queda ejecutada solo en el fuente local.

Regresión aislada final: **1.300/1.300**, sin omisiones; fronteras, contratos, TypeScript API/React y compilaciones aprobados. Primera ejecución: 1.298/1.300 por interferencias del arnés externo, corregidas sin modificar el producto. Vite advierte de un paquete superior a 500 kB. Sin conexiones reales, cambios de datos, fórmulas, permisos, ventanas o transiciones; no se repitió la aceptación 8/8 ni C002-M01.

Respaldo protegido recuperable: `D:/PAI/backups/pai-consolidation-20261229T182637Z-2f0434bf`, manifiesto SHA-256 `844000db22993d298b2d7f7f09041b49f25d160411afc1bde30862fedfd39c49`. Rama e historial conservados: `feature/arquitectura-persistencia-pai`, HEAD `cb1489e740207a27a1f8107a3edf629fb4f70f67`. Sin staging, commit, push, merge, rebase, reset o limpieza.

El proceso API7072 y React5173 continúan en autonomía; no se reemplazaron sus artefactos ni se modificó esa copia. **El refuerzo temporal está consolidado en fuente, pendiente de relevo autorizado al proceso activo.** No importar módulos ni arrancar otro host automáticamente. Ámbito sin extensión: vence **30/12/2026, 18:00 Colombia**. C002-M01, sus once reportes, evidencia y 55 % anual se preservan por no intervención; no se hizo una lectura funcional nueva. Las decisiones de Planeación siguen pendientes.


## Refuerzo técnico independiente de Planeación — 29/12/2026

[Informe consolidado](../../api/Refuerzo_Tecnico_y_Consolidacion_20261229.md). En la copia aislada se corrigió AutonomyFichaAuthorization para exigir vigencia individual de cada asignación además de la global, con inicio inclusivo/fin exclusivo. Se aclaró Seguimiento: la disponibilidad del verificador no equivale a política institucional de envío aprobada. Nuevas pruebas focalizadas: **25/25**; tipos API/React con --noEmit aprobados. No se sustituyó el build activo ni se reinició la API: el refuerzo backend queda pendiente de relevo controlado, no se declara aplicado al proceso en memoria.

[Inventario CSV](Inventario_Consolidacion_20261229.csv) y [resumen de revisión](Inventario_Consolidacion_20261229.json): principal con historia y HEAD cb1489e; autonomía sin primer commit. Diferencias reales: 18 archivos distintos, 31 exclusivos de autonomía y 3 de la principal; no equiparar todos los no versionados de la aislada con trabajo nuevo. Configuración local/temporales excluidos; dos Word pendientes de revisión de publicación, dominios de correo de pruebas confirmados sintéticos y riesgo de LF en SQL de seguridad documentado. Propuesta de consolidación sobre la rama principal existente, sin ejecutar transferencia, staging, commit, push, merge o despliegue.

Planeación permanece pendiente de ratificar unidad del informe, roles, evidencias, ventanas, corrección/reenvío y transiciones. No cabecera nueva, fórmulas, estados o permisos modificados. No conexiones SQL/Graph, escrituras funcionales, aceptación repetida, migraciones o limpieza. C002-M01 y su aceptación 8/8 se conservan sin intervención. Vencimiento del ámbito sin cambios: **30/12/2026, 18:00 Colombia**.

## Cierre de aceptación documental — 29/12/2026: 8/8

[Informe técnico consolidado](../../api/Estado_Tecnico_y_Aceptacion_20261229.md). El responsable confirmó verificaciónSharePoint conPlaneación: versión1.0 ySHA49eb48a01d29a32c3b75782712b2e04c26b212e85c253c923d007e1ba311f9c3, igual al delgestor. Comprobados carga única, referencia/reciboSQL, auditoría e idempotencia, persistencia al recargar, lectura/verificación por ambos perfiles y55 % anual. T1=60 % coherente. Once reportes conservados; sin duplicación o nueva carga para verificar. Control final09:11Colombia: React/APIHTTP200.

Nueve permisos efectivos revalidados hoy, sin concesiones nuevas; ámbitoC vence **30/12/2026 a las18:00Colombia**. Memoria recuperada en controles puntuales, intermitencia histórica sigue como riesgo. No reinicioAPI posterior a la carga ni visor declarados como probados. Envío y transiciones institucionales bloqueados. Sin limpieza, migraciones, respaldo/CHECKDB repetidos, commit o push. La matriz privada permanece en la consola restringida.

**Aceptación documental29/12:7/8.** VerificaciónSharePoint versión1.0/SHA esperado, persistencia de referencia al recargar y anual55 % confirmados por el responsable; SQL/auditoría ya verificados. Planeación ve metadatos; falta verificar contenido con esa cuenta. T1=60 % es correcto (40+20). Corregida etiqueta fija engañosa de Seguimiento: ahora Referencia guardada · verificación en Evidencias; TypeScript y13 pruebas de vista pasaron, sin DML. [Detalle](../../api/Estado_Tecnico_y_Aceptacion_20261229.md).

**Aceptación documental29/12,4/8:** carga manual confirmada y lecturaSQL independiente de una referencia/recibo,275bytes,versión1.0,SHA49eb48a01d29a32c3b75782712b2e04c26b212e85c253c923d007e1ba311f9c3. Un evento e idempotencia de asociación;11 reportes conservados. Pendientes GET actualGraph, recarga, consultaPlaneación y55 % posterior. No otra carga, replay ni recuperación. [Evidencia](../../api/Estado_Tecnico_y_Aceptacion_20261229.md).

**Actualización29/12 08:53:** AUTONOMY_READ_ONLY nativo y READY API7072 confirmados. Control posterior sin flags de memoria baja (~1,93GiB), health200 y rechazo401; React5173 disponible. Se solicitó carga manual única sobre actividad1/T1 existente, sin modificar avances. Aceptación documental0/8 pendiente de resultados; permisos actuales y persistencia de11 reportes ya revalidados. No cambios de configuración/roles/Entra/Graph ni reaprovisionamiento.

**Actualización29/12 08:51:** admisión SQL satisfactoria tras liberar recursos (~2,42GiB, flags0). Nueve permisos efectivos y restricciones revalidados sin concesiones. Recuperados desde SQL4 actividades,11 reportes,11 auditorías de creación y11 idempotencias completadas; ámbitoC activo hasta30/12 18:00 Colombia. Cero evidencias/intentos nuevos. React reiniciado5173; lectura Windows restringida, READY API y aceptación documental pendientes. [Informe actualizado](../../api/Estado_Tecnico_y_Aceptacion_20261229.md).

**Actualización 29/12 08:43:** inicio del servicio autorizado y ejecutado por el responsable en PowerShell elevada; MSSQL$PAIPOC Running y base ONLINE. Admisión bloqueada por presión: SQLphysical_low=1, Windowslow=1 y ~0,54GiB libres. Sin DML, permisos nuevos, arranque React/API o cargas. Revisión efectiva actual y aceptación documental0/8 pendientes. Se solicitó liberar recursos conservando la consola privada. Ver informe fechado para evidencia y límites.

## Revisión al 29/12/2026 — servicio SQL detenido

[Informe técnico y aceptación documental](../../api/Estado_Tecnico_y_Aceptacion_20261229.md). C002-M01 al55 % confirmado previamente por el usuario. Recibo21/12: cinco permisos nuevos, nueve candidatos efectivos y límite de privilegios verificado; **verificación efectiva actual pendiente**, sin volver a conceder. MSSQL$PAIPOC Stopped, React/API sin listeners, ~1,50GiB físicos disponibles. No causa actual de memoria afirmada con motor detenido. ÁmbitoC vigente hasta30/12/2026 18:00 Colombia; misma consola privada abierta. Aceptación documental nueva **0/8**, archivo local preparado con hash, sin carga. Inicio del servicio pendiente de autorización específica; no se modificaron motor, permisos, esquema o datos ni se repitieron ensayos. Los conteos31/30 corresponden a la preparación histórica: existen altas manuales posteriores y no hay inventario actual leído.

**C002-M01 reproducido manualmente en la aplicación real:** el usuario compartió el Dashboard de 2027-Q4 con consolidación anual Excel **55 % = 30+15+10+0**, pesos40/20/20/20 y fuente única. T4 ejecutado0.000 en cada actividad: trimestral0 % rojo, coherente con los datos ingresados. Confirmación desde la interfaz del usuario; sin precarga o nuevas escrituras del asistente. No equivale al indicador de resultado de meta ni al acumulado institucional oficial. Evidencias del escenario y recuperación tras un nuevo reinicio no se deducen de este resultado.

**Prueba manual posterior:** usuario guardó C002-M01 (rv1:000000000001bdba) y activó al gestor. Corregido callback vacío que dejaba el listado institucional de actividades desactualizado; sin DML por el asistente. TypeScript y 18 pruebas dirigidas pasaron. Pendiente confirmar 4 de 4 al recargar/consultar. El inventario inicial de 31 filas es histórico: ya existen altas manuales posteriores.

## Disponible para captura manual — 21/12/2026, 10:48 Colombia

El responsable confirmó API real FORMULATION_AUTONOMY_READY y formulario **Crear ficha PAI** autenticado como Planeación, con dependencia autonomia-2027-dep, 2027 y campos vacíos. Control posterior: flags SQL físico/virtual=0, Windows low_signal=0, ~1,75 GiB libres y admisión satisfactoria; React/API HTTP200. **Disponible en http://localhost:5173/** para diligenciamiento personal. Cinco permisos aplicados/verificados y ámbito C aprobado hasta 30/12/2026 18:00 Colombia; 30 filas originales preservadas y solo una dependencia estructural nueva. Sin precarga funcional ni recorrido ejecutado por el asistente. Conservar consolas/matriz; no repetir Receive ni aprovisionamiento. La intermitencia de memoria sigue como riesgo operativo, sin cambios de configuración/timeouts. Sin transiciones institucionales, commit o push. [Evidencia y arranque](../../api/Autonomia_Integracion_Real_20261221.md).

**Actualización 10:35 Colombia:** tres admisiones SQL consecutivas y el control del lanzador pasaron; React 5173 reiniciado y HTTP200. Reinicio de API con la matriz existente y confirmación de la pantalla autenticada vacía pendientes. Sin nuevos registros ni cambios de configuración. La presión fue intermitente: comprobar después del arranque antes de permitir captura.

## Autonomía: permisos y ámbito C aplicados; pruebas detenidas por memoria — 21/12/2026

[Resultado y recuperación](../../api/Autonomia_Integracion_Real_20261221.md). PAIPOC_Test confirmó lectura real y después lectura de repositorios nuevos. **Cinco permisos faltantes concedidos y nueve candidatos efectivos**, sin privilegios administrativos/DDL/DELETE. **Ámbito C aprobado**, huella `694427532fe1527b4d14ef6cf9e670edb5a504153115a1b7e605efd3adacfee1`, 2027/Q1–Q4, hasta **30/12/2026 18:00 Colombia**. Solo una dependencia nueva: **31 filas, preservando las 30 originales**; ninguna ficha/meta/actividad/programación/avance/asignación precargada. No se repitieron respaldo/CHECKDB/0004.

React y API nueva 7072 arrancaron con SQL/Entra/Graph reales: health200, rechazo401 y CORS204. **A las 10:24 reapareció presión**: physical_low=1, Windows low_signal=1, ~1,79 GiB libres. Se suspendió la habilitación de escrituras, se pausó el Vite propio y se solicitó detener la API con Ctrl+C, conservando consola/matriz. No declarar listo para captura mientras no pase la admisión SQL. Reanudar desde esa consola con `Start-PaiApprovedAutonomy` solo tras recuperación; **no repetir Receive, aprovisionamiento ni importar el módulo con -Force**. Confirmación visual autenticada de campos vacíos aún pendiente. Sin cambios SQL de configuración/servicio/timeouts, limpieza, reglas de cálculo, commit o push.


## Integración real de autonomía — 21/12/2026

Resultado detallado en `D:\PAI\pai-digital-react-autonomy\api\Autonomia_Integracion_Real_20261221.md`. A–D autorizados y condición de presentación retirada expresamente. Respaldo COPY_ONLY/CHECKSUM restaurado y CHECKDB correcto. Ensayo 0004 aprobado tras corregir colaciones FK; copia propia retirada. **0004 aplicada**, dos tablas vacías y catálogo `49b538a21ef8c24709a02501fc8504e6c673dd7a25a6b02bcb4e2389b98b56f6`. Las **30 filas originales** mantienen huella `dad3dfaa0050b52cbd68882d92704f6e22e5b7a5345e5e2945a5ce6ed70033e1`; historial previo preservado y ningún DML funcional. Migraciones 0001–0003 intactas.

**Permisos pendientes:** cinco faltantes detectados de nueve candidatos; **ninguno concedido**. Memoria volvió a presión (última observación Windows ~0,29 GiB libres y timeout lector); no se incrementaron plazos ni se modificó motor/servicios. Propuesta C de una dependencia independiente, dos perfiles sobre las cuentas anteriores, 2027/Q1–Q4 y acceso hasta 23/12 a las 18:00 Bogotá pendiente de aprobación, huella `e383f1c48cced144633c7b1bb0313945681ba096fc83b0f562b5000a9dab17a9`. Ninguna ficha/meta/actividad/programación/reporte precargados; nuevo ámbito y servicios todavía sin activar. Código anterior conservado; su ventana caducada no se amplió. Envío y transiciones siguen bloqueados. Sin commit/push/merge/despliegue.

## Desarrollo aislado de autonomía funcional — 17/12/2026

Implementación nueva en `D:\PAI\pai-digital-react-autonomy`, fuera del árbol servido para la presentación. Incluye creación de fichas, metas/indicadores, actividades/programación y aprobación/activación controlada del gestor, reutilizando SQL, servicios y módulos existentes. Documento de entrega local: `D:\PAI\pai-digital-react-autonomy\docs\Autonomia_Formulacion_Implementacion.md`; manifiesto de archivos y hashes en esa misma carpeta. No se integró esta copia al frontend/API activos ni se accedió a SQL/Graph reales durante esta intervención. Las 30 filas, asignaciones y documentos no fueron objeto de operaciones. Migraciones históricas, permisos actuales, configuración del motor y reglas de cálculo sin cambios.

Compilación API/contratos/arquitectura y React/Vite correctas. Regresión aislada 1.275/1.275 y 18/18 pruebas dirigidas actuales aprobadas; son pruebas automatizadas con dobles, no prueba institucional real nueva. Propuesta 0004 (dos tablas adicionales) y nueve permisos candidatos exactos, concediendo solo los faltantes: no aplicados. Pendiente autorización agrupada del ensayo/aplicación de 0004, permisos efectivos, nuevo ámbito privado y relevo de frontend después de la presentación. Envío, revisión, socialización, cierre y reapertura permanecen bloqueados. Sin commit, push, merge o despliegue. Esta nota es la única modificación al árbol original realizada por este desarrollo; el código permanece aislado.

## Contraste de fórmulas proporcionadas — 17/12/2026

[Tabla de equivalencias Excel y caso C002-M01](../../api/Contraste_Excel_C002-M01_20261217.md). Once pruebas aisladas aprobadas contra una compilación separada, sin SQL/Graph/HTTP ni cambios de reglas o del build activo. `excelAnnual` reproduce 30/15/10/0 % y `excelGoalAnnual` suma 55 %. El modelo general mantiene `SIN_REPORTE`/`null` frente al cero de comparación Excel y no limita sobrecumplimiento. Identificadas validaciones de meta adicionales sobre pesos, programación cero, año no programado y negativos; T8 no tiene salida directa en el contrato de cumplimiento. Las 30 filas, asignaciones y evidencia del piloto no fueron consultadas ni modificadas por este contraste. Fuente: fórmulas y referencia suministradas directamente por el responsable, sin reabrir ni ejecutar el libro Excel. Sin nuevas reglas, commit o publicación.

## Recuperación de arranque — 17/12/2026, 07:42 Bogotá

Actualización: tras el comando solicitado al operador, health ya responde `OK`, modo `institutional-pilot`, `submissionEnabled:false`. Solicitada una única conexión/consulta desde React para comprobar acceso funcional; health por sí solo no acredita SQL ni la cuenta activa. Datos intactos comprobados previamente por lectura independiente.

React escucha en 127.0.0.1:5173; API ausente del puerto 7071 y health inaccesible. Ventana autorizada vigente hasta hoy a las 18:00. Servicio MSSQL$PAIPOC Running, aproximadamente 1,42 GiB disponibles; primera conexión observadora agotó tiempo (SQL -2) sin escrituras. Nueva lectura a las 12:43:37 UTC respondió y confirmó 30 filas con la huella `dad3dfaa0050b52cbd68882d92704f6e22e5b7a5345e5e2945a5ce6ed70033e1`, reporte/evidencia/tres auditorías/tres idempotencias conservados. No se atribuye una causa exclusiva al timeout ni se conoce el motivo de terminación de la API. Operador confirmó consola preservada; solicitado `restart-institutional-pilot.ps1`, sin reprovisionamiento ni nuevas capturas. Arranque y consulta posterior pendientes de confirmación. Sin cambios de servicios, motor, permisos, timeouts o datos.

## Extensión del piloto autorizada — 16/12/2026

**Consulta documental final confirmada:** el operador recibió desde React la verificación SharePoint versión 1.0/SHA-256 `889534b3cfe9d0e38562323bcae0433600028734e791bce2f16aecdcb0c0d2c9` después del reinicio renovado. La comprobación de lectura ya no está pendiente. Se conserva el riesgo histórico SQL y la revisión visual completa sigue limitada; no se repitieron escrituras funcionales ni ensayos de integración.

**Ejecutada y verificada.** Se añadieron exactamente tres asignaciones y se preservó la huella de las 27 filas originales. Total actual: 30; huella `dad3dfaa0050b52cbd68882d92704f6e22e5b7a5345e5e2945a5ce6ed70033e1`, confirmada independientemente a las 20:35:52 UTC. Configuración privada renovada hasta el **17/12 a las 18:00 Bogotá**. Operador confirmó `INSTITUTIONAL_PILOT_READY` a las 20:35:39 UTC y health OK. Solo API reiniciada; envío bloqueado y datos conservados. Consulta final React/SharePoint solicitada, pendiente de confirmación. Los párrafos siguientes conservan la preparación previa como antecedente; la extensión ya no está pendiente. Git: 61 archivos pendientes con `-uall`, cero staging/commit/push; dos Word excluidos del candidato propuesto.

El responsable autorizó explícitamente la propuesta `8cede038951490795d797018619aaffcdf95611440495b17d65a924ad24184e9`: acceso hasta el jueves 17 a las 18:00 Bogotá, tres asignaciones temporales adicionales y renovación privada/reinicio de API, conservando las 27 filas actuales. Implementados coordinador administrativo, transferencia privada y guard de inventario/transacción/verificación independiente. Cuatro pruebas Node y siete casos con dobles en PowerShell 5.1 y 7 aprobados. Lectura real a las 20:34:32 UTC: 27 filas, misma huella `5397d9122857812e8dbc1276ce56106c3a1788d0be60b22dd1653404cf1c3437`. Pendiente que el operador ejecute el comando único en su consola preservada; no afirmar extensión aplicada ni caducidad efectiva nueva hasta confirmar SQL y API. Sin commit/push ni cambios de Entra, permisos o motor.

## Aceptación previa al jueves 17/12/2026

[Informe consolidado: aceptación, hallazgos, extensión propuesta, checklist y recorrido de quince minutos](../../api/Aceptacion_Piloto_20261217.md).

Revisión no destructiva del 16/12: las **27 filas** conservan la huella `5397d9122857812e8dbc1276ce56106c3a1788d0be60b22dd1653404cf1c3437`, con evidencia, recibo, tres auditorías y tres idempotencias intactos. Envío bloqueado. React/API responden y SQL lector completa el inventario. Quedan cerca de 1,26 GiB libres; subsiste el riesgo de intermitencia histórica. Permisos efectivos sin sysadmin, control de servidor, DDL o DELETE; 17 tablas comprobadas y huellas históricas sin cambios. Trece pruebas unitarias de aceptación aprobadas; no se repitió integración ni escrituras funcionales.

**Dictamen: apto condicionado para presentación guiada de consulta.** El responsable confirmó que necesita acceso después del 17/12 a las 15:01. Propuesta **no aplicada**: renovar hasta el 17/12 a las 18:00 Bogotá con tres asignaciones nuevas acotadas, preservando las 27 filas existentes (total propuesto: 30), y renovar la ventana privada sin eludir el guard. Huella pública `8cede038951490795d797018619aaffcdf95611440495b17d65a924ad24184e9`; requiere aprobación explícita. No se reinició ningún proceso ni servicio.

La inspección individual de componentes y estilos encontró textos contradictorios, filtros fuera del periodo del piloto y controles técnicos que requieren mejor explicación. No se modificó código; los hallazgos están clasificados en el informe. No fue posible la revisión visual autenticada completa por falta de ventana/navegador accesible; no se sustituyó por autenticación simulada. Se solicitó al operador una lectura documental actual, pendiente de respuesta; la verificación real anterior permanece como evidencia histórica.

Git: 53 archivos pendientes iniciales clasificados (24 de código, 13 operativos, 11 pruebas, tres documentos y dos Word). El informe deja 54 pendientes. Los dos Word contienen metadatos de autor y se proponen fuera del candidato hasta autorización/depuración; no se mostraron sus valores. Candidato propuesto: 52 archivos, cero staging/commit/push. Sin cambios de migraciones, permisos, Entra, Graph, motor o datos existentes.

## Incidencia operativa de conexión — 16/12/2026, 13:46 Bogotá

El host del piloto rechazó dos conexiones antes de BEGIN: CONNECT de 10.013/10.022 ms, `SQL_CONNECT_FAILED`, código técnico Win32 258; CLOSE correcto. No se ejecutaron escrituras en esas solicitudes. Lectura independiente posterior: conexión Shared Memory 38 ms, PAIPOC Running, pai_poc_dev ONLINE, unos 1,3 GiB disponibles, memoria física/virtual SQL sin flags bajos, concesiones pendientes 0 y bloqueos 0. Chrome tenía aproximadamente 3,7 GiB de working set agregado; no se atribuye causalidad exclusiva a memoria ni a pooling/driver.

Inventario independiente 13:48:38 Bogotá: mismas 27 filas y huella `5397d9122857812e8dbc1276ce56106c3a1788d0be60b22dd1653404cf1c3437`; reporte, evidencia, recibo y auditorías conservados. Health de la API responde OK; ese endpoint no demuestra acceso SQL. Preparada comparación nativa lectora bajo PAIPOC_Test y reinicio solo de la API si las tres conexiones pasan, conservando matriz/datos/ventana. No nuevos permisos, migraciones, configuración del motor, timeouts, reprovisionamiento ni escrituras funcionales. Resultado de recuperación pendiente del operador.

## Cierre operativo del piloto — 16 de diciembre de 2026

**Piloto institucional real operativo en http://localhost:5173/**: React, Microsoft Entra, API restringida bajo PAIPOC_Test, SqlUnitOfWork/SQL Server y SharePoint real. No utiliza repositorios en memoria ni demo.html. Datos conservados para la presentación; no ejecutar aprovisionamiento ni limpieza automática.

- Dos cuentas distintas validadas privadamente. Planeación guardó formulación; el gestor creó y actualizó el avance. La edición de avances permanece bloqueada para Planeación conforme al inventario aprobado.
- Formulación guardada con compromiso y justificación aprobados, versión `rv1:000000000001bd8f`, un evento de historial y un comando. Dos actividades con pesos 50/50 y programación T1=2.
- Reporte de primera actividad `9d35c48c-d1dc-4d3a-982a-a0349635082c`, periodo `2027-Q1`, cantidad `2.000`, narración actualizada, dificultades separadas y versión final `rv1:000000000001bda1`.
- Un archivo nuevo de 80 bytes en SharePoint, versión `1.0`, SHA-256 `889534b3cfe9d0e38562323bcae0433600028734e791bce2f16aecdcb0c0d2c9`. Recuperado desde el diario del único PUT original; no se volvió a cargar. Referencia y recibo verificado persistidos atómicamente. Replay documental confirmado sin duplicados.
- Tras reiniciar la API, el operador confirmó la verificación fresca del mismo contenido en SharePoint. Conexión SQL independiente: **27 filas, una evidencia, tres auditorías y tres idempotencias**, misma huella antes/después `5397d9122857812e8dbc1276ce56106c3a1788d0be60b22dd1653404cf1c3437` (última comprobación 10:12:25 Bogotá). Cero envíos, revisiones y reportes fuera del piloto.
- Dashboard y consultas SQL confirmados por el operador: una meta, dos actividades programadas, una reportada, una sin reporte, una referencia, cero devoluciones/observaciones/validaciones. Primera actividad: 100 % y aporte 50 %. Segunda: sin reporte; el aporte general queda no calculable. Comparación anual ponderada Excel: 50 %. Fuente única conservada. No se inventa un porcentaje institucional o de línea.
- Corregidos cuatro defectos demostrados: INSERT de vínculos sin OUTPUT tabular; configuración completa entregada al verificador de alcance estricto; configuración extra copiada al recibo estricto; declaración SQL completa entregada al verificador en lugar de `evidenceInput`. Regresiones reproducidas y corregidas. Mensajes del piloto ajustados para distinguir referencias, recibos y verificación fresca, sin afirmar ausencia de proveedor ni modalidad de laboratorio.
- Validación dirigida: 130 pruebas del recorrido y 24 de Dashboard/cumplimiento/espacio funcional (con solapamientos; no sumar como pruebas únicas). TypeScript, contratos, fronteras y compilación React correctos. Advertencia existente de bundle principal de 557,40 kB; no bloquea la compilación. No se repitió la suite histórica completa de 1.218 pruebas.
- Git: rama `feature/arquitectura-persistencia-pai`, base publicada `cb1489e740207a27a1f8107a3edf629fb4f70f67`, 53 archivos pendientes y cero en staging al cierre. No commit, push, merge ni despliegue de los cambios del piloto. Dos Word nuevos en docs conservados sin modificar ni publicar. Dist, .local-build y .test-tmp ignorados. Revisión acotada de patrones de JWT/clave privada sin hallazgos; no equivale a una certificación de todo contenido binario.

**Operación:** mantener las consolas actuales y utilizar el gestor para avances/evidencias; Planeación para formulación. El reinicio existente `api/scripts/restart-institutional-pilot.ps1` requiere la misma consola PAIPOC_Test con matriz privada conservada y secreto Graph por entrada oculta. No repetir Initialize ni aprovisionar los datos existentes. Detener únicamente API/Vite propios con Ctrl+C al cerrar la presentación conserva SQL/SharePoint; no elimina el piloto.

**Restricciones vigentes:** ventana aprobada hasta **17/12/2026 15:01:23 Bogotá**. Envío institucional, operaciones destructivas y accesos ajenos bloqueados. Sin cambios de Entra, permisos, motor o migraciones. La intermitencia histórica y presión de memoria siguen como antecedentes operativos; los defectos de código corregidos no demuestran una solución permanente de infraestructura. El piloto no es un despliegue definitivo ni aprobación funcional institucional general.

Las notas siguientes conservan la cronología; sus estados «pendiente» anteriores quedan sustituidos únicamente por las evidencias de este cierre.

16/12/2026 09:46-09:49 Bogota - RECUPERACION Y REPLAY DOCUMENTALES REALES CONFIRMADOS. SQL independiente:27filas, huella5397d9122857812e8dbc1276ce56106c3a1788d0be60b22dd1653404cf1c3437; reporte9d35c48c-d1dc-4d3a-982a-a0349635082c rv1:000000000001bda1, cantidad2.000/narracion actualizada; evidencia1, auditorias3, idempotencias3; PlanningCommands5 (formulacion1, diario3, recibo1). Recibo durable validado privadamente contra dominio/huella/biblioteca/reporte/actor: todos correctos, proof.status=verified, version1.0,80bytes, SHA889534b3cfe9d0e38562323bcae0433600028734e791bce2f16aecdcb0c0d2c9. Sin duplicados ni submissions. Quedo un defecto de consulta fresca: endpoint pasaba DeclaredEvidence completa a validateEvidenceInput; la regresion completa reprodujo400 antes de Graph. Corregido con evidenceInput(ref), funcion existente del dominio.33pruebas dirigidas aprobadas y TypeScript/contratos/fronteras correctos. Mensaje de consulta corregido para no afirmar falsamente que solo existe declaracion cuando ya hay recibo. Pendiente reinicio final y lectura real contra SharePoint/Seguimiento/Dashboard, sin nuevas escrituras. Mantener datos y proceso para presentacion; no limpieza automatica ni commit/push.

16/12/2026 09:33 Bogota - primer intento de recuperacion no confirmado. Inventario independiente23filas y misma huella1496b519af55a7e228745c28f9b627783806dde59aa87f201a28d48073f2adc4; sin referencia/recibo ni nueva carga. Se amplio la prueba al GraphDocumentStore y EvidenceVerifier reales con configuracion completa (transporte simulado): reprodujo HTTP400 por otro exceso de campos en StoredDocumentReceipt, que copiaba toda UploadDependencies.library. Corregido proyectando explicitamente siteId/driveId en el recibo y en el objeto de recuperacion. Prueba verde y32pruebas dirigidas aprobadas; comprueba un solo PUT original, solo GET al recuperar, recibo sin campos de transporte y replay sin duplicados. Contratos/fronteras/compilacion correctos. No afirmar aun recuperacion real: requiere cargar el codigo corregido en la API restringida y una recuperacion explicita del mismo archivo.

16/12/2026 09:18 Bogota - gestor avanzo por HTTP real: reporte9d35c48c-d1dc-4d3a-982a-a0349635082c, cantidad2.000 y narracion actualizada correctas, actor esperado, dos auditorias/dos idempotencias y dificultades persistidas. Inventario23filas, huella1496b519af55a7e228745c28f9b627783806dde59aa87f201a28d48073f2adc4. Documento: un unico PUT registrado durablemente como uploaded, item01IFMP3MDFYMRQC47MONHK2XZQ2PW4VT7B, servidor pai-0ac40da4-155e-4c80-8594-b6a748ecd106.txt;80bytes/SHA889534b3cfe9d0e38562323bcae0433600028734e791bce2f16aecdcb0c0d2c9, sin evidencia/recibo final. Defecto demostrado: host pasaba configuracion completa de biblioteca al constructor estricto EvidenceVerifier, que solo permite siteId/driveId. Corregidas ambas fabricas mediante proyeccion de alcance. Preparada recuperacion explicita autenticada del item uploaded del diario, fingerprint/version/actor/periodo/bytes coincidentes, nombre remoto y carpeta exactos y SHA/verificacion reales; nunca llama upload ni permite resultado remoto ambiguo sin item durable. Conserva intento original, sin DELETE ni nueva carga; asociacion/recibo/auditoria/idempotencia atomicos existentes.31pruebas dirigidas aprobadas, TypeScript/contratos/fronteras correctos; recuperacion real aun pendiente. No activar otro archivo ni limpiar el piloto.

16/12/2026 09:04:25 Bogota - GUARDADO REAL DE FORMULACION CONFIRMADO tras la correccion OUTPUT. React mostro exito y evento formulacion-configurada / planeacion / Validacion del piloto autorizado. Conexion independiente confirma compromiso esperado, rv1:000000000001bd8f, historyEvents=1, PlanningCommands=1, ActivityGoals=2 sin duplicados; total14filas, huella79236b9c48c0891be63937eeb2d4542765c124e2ad9abcbf1632a2385cb52142. Reportes/evidencias/submissions/reviews siguen0. Se confirma resuelto el HTTP500 de este recorrido de formulacion; no equivale a resolver permanentemente los timeouts historicos. Continuan avances, documento y recuperacion del mismo piloto; conservar datos, no reprovisionar ni limpiar automaticamente.

16/12/2026 09:01 Bogota - defecto de saveCatalog demostrado y corregido: el INSERT condicional de ActivityGoals carecia de OUTPUT; mssql/msnodesqlv8 devuelve recordset ausente para ese DML, incluso con cero filas, y LocalOdbcTransport exige un arreglo. Reproduccion nativa con variable de tabla y WHERE1=0: sin OUTPUT recordsetIsArray=false, con OUTPUT=true/0filas, persistentWrites=0. La consulta ahora incluye OUTPUT INSERTED.ActivityId, INSERTED.GoalId; sin relajar el transporte, permisos, transacciones ni integridad. Doble SQL corregido para no fabricar un recordset: regresion roja antes (SQL_QUERY_FAILED), verde despues.78pruebas dirigidas aprobadas; compilacion TypeScript, contratos y fronteras correctos. Hubo dos timeouts lectores SQL-2 durante el diagnostico; no se atribuyen a este defecto. Medicion posterior: sin flags SQL bajos ni grants pendientes, solicitudes observadas eran tareas de fondo; ningun701 reciente en15min. Inventario independiente09:01:55 correcto:13filas y huella ae2a17243a57fabf10daceb9e9da793c8c0f3684dd017f61ba8bbef997792193, catalogo original rv1:000000000001bd74. Pendiente reinicio del mismo host y confirmacion del POST real corregido; no declarar todavia guardado funcional exitoso.

16/12 08:51 Bogota: nuevo intento de formulacion devolvio HTTP500; inventario independiente sigue13filas y huella original del piloto, catalogo sin cambios. Preparada instrumentacion local por repositorio con categoria sanitizada y rechazo de UOW, sin parametros/resultados/identidades ni reintentos.17pruebas dirigidas aprobadas con dobles. Requiere reiniciar solo el host restringido conservando matriz/configuracion/datos; no reprovisionar. Causa concreta aun pendiente de la nueva traza; no declarar correccion del fallo funcional.

16/12 08:46 Bogota: las trazas aportadas solo muestran ROLLBACK/CLOSE satisfactorios del intento de las08:15, sin causa nativa. Se corrigio la perdida de diagnostico en FormulationPanel: ahora distingue estados HTTP sin mostrar cuerpos de error, tokens o datos privados. Cuatro pruebas dirigidas, TypeScript y diff-check satisfactorios. SELECT independiente inmediato confirma las13filas/huella/version iniciales sin comandos ni cambios; React HTTP200. Pendiente un unico intento controlado con el nuevo mensaje; no se declara resuelta la causa del rechazo.

16/12/2026 08:40:47 Bogota: el operador intento guardar formulacion y React mostro rechazo generico. SELECT independiente confirma 13 filas y huella inicial del piloto intacta, catalogo rv1:000000000001bd74, compromiso sin modificar e historial cero. No se repitio POST. Preflight CORS de catalogo POST=204; 11 pruebas dirigidas institucional-pilot/client aprobadas (dobles, sin DML remoto). Causa de este intento pendiente del estado HTTP y/o trazas sanitizadas; no atribuirlo a memoria, perfil o validacion sin esa evidencia. Se restablecio solo Vite en 5173 con configuracion publica aprobada tras constatar ausencia del listener; API y matriz conservadas.

Comprobacion independiente del 16/12/2026 a las 08:14:38 Bogota: consulta institucional de ficha y formulacion confirmada por el operador; SQL conserva exactamente las 13 filas iniciales y la huella ae2a17243a57fabf10daceb9e9da793c8c0f3684dd017f61ba8bbef997792193. Catalogo rv1:000000000001bd74, sin cambios de compromiso ni historial; reportes, evidencias, comandos y auditorias en cero. No interpretar 'Formulacion consultada' como guardado. Se corrigio exclusivamente el observador lector para usar Reports.PeriodKey, conforme al esquema historico; su consulta corregida paso sin escrituras. Pendiente confirmacion del primer guardado por Planeacion antes de continuar con gestor/documentos.

## Piloto institucional — reanudación del 16/12/2026

Incidencia posterior al arranque: React no completó la conexión; traza del backend confirma CONNECT agotado en10s antes de cualquier escritura funcional. Observador a las07:50Bogotá:72ms, memoria SQL/sistema sin flags bajos y concesiones pendientes0; sin701/802/17300 recientes. No se diagnostica automáticamente como memoria o pooling. Se prepara comparación nativa secuencial de lectura y se corrige la espera bloqueante del lanzador para poder detener/reiniciar sin perder la matriz. Los13padres permanecen conservados; no repetir el aprovisionamiento.

Base publicada cb1489e740207a27a1f8107a3edf629fb4f70f67; cambios posteriores locales preservados. Dos cuentas reales distintas capturadas privadamente, perfiles Planeación/gestor; 13 filas sintéticas autorizadas para 2027-T1. Huella aprobada `6bdb330c2fb7faf273e084e5ab5673517db41acd7f769e26a97a1a194ef9d3cc`; ventana hasta 17/12/2026 15:01:23 Bogotá. **Aprovisionamiento real completado y verificado independientemente: 13 filas, huella `ae2a17243a57fabf10daceb9e9da793c8c0f3684dd017f61ba8bbef997792193`.** API restringida SqlUnitOfWork/Entra/Graph READY a las 07:42:06 Bogotá; React/health200 y sin token/inválido401. Conservación para la presentación, sin limpieza automática. Recorrido de ambas cuentas y recuperación tras reinicio todavía pendientes. No se repiten ensayos cerrados, permisos, migraciones o respaldos.

Preparados composición institucional SQL obligatoria, sesión/capacidades por cuenta, HTTP de formulación/programación/responsables, Dashboard, borradores y carga/verificación documental real; frontend sin rutas de laboratorio en este recorrido. Una posible ventana anticipada de reporte 2027-T1 durante diciembre de 2026 requiere aprobación explícita y acotada; sin ella la regla calendario conserva la denegación. Reloj/auditoría reales; envío y operaciones destructivas bloqueados. La presión de memoria sigue siendo antecedente operativo, no se declara resuelta permanentemente.

[Inventario único, condiciones de aprobación, código/pruebas, comandos exactos y reversión selectiva preparada](../../api/Cierre_20261215_Resultado.md#piloto-institucional--preparación-retomada-el-16122026). Conservar datos y archivos para la presentación; no limpieza automática. Matriz privada solo en la consola restringida; no tokens, credenciales ni identidades en Git. Validación institucional del piloto tras reinicio pendiente de aprobar/aprovisionar y ejecutarlo; la validación real anterior de SharePoint/SQL permanece cerrada y documentada.

## Consolidación de la candidata — entrega del 16/12/2026

Publicación autorizada de los 70 archivos revisados en `origin/feature/arquitectura-persistencia-pai`, con el commit `feat(pai): completar integracion documental SQL y consolidar version candidata`. El hash del commit que contiene esta actualización se obtiene con `git log -1 --format="%H %s"`; contrastar con la referencia remota. Sin merge, force push ni despliegue. Los conteos/HEAD y prohibiciones de publicación en los apartados históricos corresponden a momentos anteriores a esta autorización.

Ensayos cerrados preservados; revisión final sin credenciales/recibos privados/generados y 15 comprobaciones dirigidas adicionales correctas de controles, piloto, entorno y cliente. La suite integral ya aprobada sigue siendo 1.218. Ensayos desactivados por defecto; arranque institucional de solo lectura y envío bloqueado. [Matriz privada, aprovisionamiento, comandos, recorrido de diez minutos y cierre](../../api/Cierre_20261215_Resultado.md#consolidación-autorizada-para-la-entrega-del-1612). No crear asignaciones reales hasta aprobar los valores y el inventario concreto. No se afirma que la intermitencia histórica SQL esté resuelta permanentemente.

## Estado final del 15/12 — integración documental controlada validada y limpia

Git al cierre: `feature/arquitectura-persistencia-pai`, HEAD `2ecd2943fd200987df7aa13b2727230a7a9daf1c`, 70 archivos pendientes y cero en staging; sin commit/push. Procesos propios del ensayo cerrados, sin listeners en 5173/5174/7071; laboratorio existente preservado.

**Ensayo completo:** React con cuenta FUMC real → HTTP bajo PAIPOC_Test → SqlUnitOfWork/SQL Server y SharePoint real. Se cargó un archivo nuevo de 83 bytes, versión 1.0, con SHA-256/EvidenceVerifier correctos; se creó un reporte y persistieron su referencia y recibo durable. Creación/asociación y replays confirmados sin duplicados. Conexión independiente: siete padres + un reporte + una evidencia + un PlanningCommand + dos auditorías + dos registros de idempotencia = 14 filas propias. No envío institucional ni ReportSubmissions ficticio; evidencia con destino actividad y relación a meta sintética, sin afirmar catálogo o verificación específica de meta aprobados.

La pausa hizo caducar la primera ventana. Con autorización adicional expresa y nueva validación FUMC, se renovó únicamente la lectura sintética: activeRead=1/activeEdit=0, POST/PATCH/DELETE y replay bloqueados en API/cliente. Todas las tablas funcionales ajenas a AccessAssignments conservaron sus hashes. Nueva API arrancada a las 13:57:54 Bogotá. React recuperó el mismo archivo/referencia y reporte de 2027-Q1, y mostró los dos eventos originales de historial (09:33/09:35). Versiones auditadas: creación `rv1:000000000001bd61`, asociación/recuperación `rv1:000000000001bd65`. Sin nuevos PREPARE, cargas o escrituras funcionales durante recuperación. Health200 y ausencia/Bearer inválido401; arnés HTTP de controladores existentes, no despliegue Functions.

**Limpieza SQL final, 14:06:14 Bogotá:** inventario/propiedad/huella exactos, reversión selectiva transaccional de las 14 filas y otra conexión confirmó 17 tablas vacías, catálogo e historial 0001+0002+0003 intactos. Huella inicial recuperada `98743ec5214d84b196ae8bbd680461a50a5787357ae79706c0b8b77d1e48fdac`. **SharePoint:** archivo y carpeta propios eliminados tras nueva verificación; cleanup=true, activeResidues=0, recycleBinPurged=false, credencial descartada/STOPPED. Recibo `3dc11de7-91bb-4357-ba22-d0e415b6346f` cerrado, igual que los dos anteriores: no reutilizarlos ni ejecutar recuperación sobre ellos.

Corregido el formato de rowversion del observador mediante cast previo a varbinary(8) y validación de hexadecimal; pruebas SELECT reales y versiones JSON de auditoría coincidentes. Recuperación preparada con rechazo de huella/identidad/conteos, rollback y preservación por tabla; UTC/duración y proyección de campos probadas. **Suite integral final: 1.218/1.218, cero fallos u omitidas; TypeScript, contratos, fronteras y builds API/React correctos.** Aviso existente de bundle 557,28 kB conservado. Laboratorio validado preservado, sin repetirlo ni reconstruir módulos.

Los ocho perfiles y el procedimiento único del piloto están preparados. El responsable confirmó aprobación de la matriz, pero aún faltan sus valores privados exactos y el aprovisionamiento autorizado de datos/asignaciones reales. No inferir roles por correo, alias o identidad técnica; Sistemas no obtiene facultades de Planeación. No envío institucional general, nuevos permisos, migraciones o configuración del motor. Git pendiente de publicación autorizada; [informe consolidado y comandos](../../api/Cierre_20261215_Resultado.md).

## Antecedentes del 15/12 — presión física demostrada y piloto preparado

Diagnóstico integral lector, sin configuración/DML: SQL 16.0.1230.4 Developer Running/Shared Memory; min=16 MiB, max=2.048 MiB, workers=0. A las 08:58:49 Bogotá Windows reportó 603.232 KB físicos disponibles y memoria baja; SQL process_physical_memory_low=true, sin presión virtual. Pool default regular 18.520 KB, inferior al presupuesto existente de 24.792 KB. No solicitudes ajenas activas, transacciones abiertas ni concesiones activas; Resource Governor deshabilitado y pools sin límites porcentuales personalizados. Chrome/VS Code/WebView2/Brave/Gateway/Edge/SQL Developer consumen RAM concurrente; no se cerraron ni modificaron sus servicios.

ERRORLOG y eventos Windows corroboran 701/802/17300 en la jornada; SQL 07:44:12.13 corresponde al evento Windows 12:44:12.135 UTC. Presión física externa demostrada; no se adjudica una espera concreta a cada HYT00 sin captura coincidente. Se recomienda conservar min/max y liberar margen sostenido (objetivo operativo 3 GiB antes de abrir Microsoft/React), no elevar timeouts, privilegios o memoria por inferencia. Se agrupó la intervención humana de recursos y matriz privada; **no nuevo ensayo, documento ni filas mientras fallen las precondiciones**. Diagnóstico y trazas tienen UTC/duración para próximas correlaciones.

Muestra final 09:09:48 Bogotá: señales de memoria baja recuperadas, 1.688.100 KB físicos disponibles y 758.672/39.928 KB de presupuesto regular/pequeño en pool default. No se cambió configuración. Recuperación puntual, sin demostrar estabilidad durante el ensayo; falta intervención privada para reanudar. No se transforma el objetivo operativo de 3 GiB en una nueva guarda. CanonicalQuarter de formulación admite 2027–2036; si el piloto exige 2026, la compatibilidad requiere decisión explícita. UTC/duración y eliminación de campos no aprobados comprobados en PS5.1/7; sin nueva simulación de laboratorio.

Preparado `planning-pilot-proposal.mjs`: estructura privada validada con contratos existentes; bindings/asignaciones propuestos desactivados, sin SQL, directorio activo, aprobación implícita ni identidad inventada. Administrador funcional Planeación y gestor requieren tenant/object ID verificados, usuario PAI, ficha, meta/actividad, periodo y vigencia aprobados. Procedimiento único y revocación selectiva en [cierre vigente](../../api/Cierre_20261215_Resultado.md). Ocho pruebas dirigidas de piloto/roles y nueve de diagnóstico/HTTP/entorno aprobadas, contratos/fronteras correctos; suite previa 1.212 conservada sin repetición. Git: 69 pendientes, 0 staged, mismo HEAD/rama, sin commit/push/merge/despliegue. Laboratorio preservado y health existente 7072 confirmado, sin nuevas simulaciones.

## Antecedente de cierre del 15/12/2026 — primer intento de candidata

Continuación completa en [Cierre_20261215_Resultado.md](../../api/Cierre_20261215_Resultado.md), con comandos públicos de arranque y recorrido de diez minutos. Suite final **1.212/1.212**, sin fallos/omitidas; TypeScript, contratos, fronteras y builds API/React correctos. Edge real: seis módulos en escritorio 1440×900 y móvil 390×844, sin desbordamiento; creación/edición, replay, referencia declarada y Seguimiento mediante HTTP de laboratorio/memoria. No equivale a SQL/Entra/SharePoint institucional conjunto. Diseño y módulos conservados.

Dos defectos demostrados corregidos: comparación del nombre corto del cliente del pipe por **SID resuelto**, y entorno incompleto del hijo documental que provocaba SQL_CONNECT_FAILED **antes del driver**. Se mantienen las guardas del transporte; no Entra, permisos, motor ni timeouts modificados. Salida del hijo drenada hasta EOF, READY obligatorio; traza OPTIONS corregida de falso 500 a 204 y mensajes lectores más claros. API restringida real conectó y ejecutó consultas; health 200, ausencia/token inválido 401 y ficha FUMC consultada.

Después reapareció HYT00 nativo en el GET del panel documental; observador independiente conectó pero agotó la consulta a sys.dm_os_sys_memory con -2/258. Disponibles 966.340 KB físicos; sin evidencia suficiente para afirmar causa de memoria/bloqueo/pooling. **No POST ni asociación documental SQL**. Se crearon únicamente los siete padres autorizados, se mantuvo su hash, se revirtieron selectivamente y otra conexión confirmó 17 tablas vacías, catálogo/historial intactos y hash inicial `98743ec5214d84b196ae8bbd680461a50a5787357ae79706c0b8b77d1e48fdac`. No nuevas migraciones ni datos preexistentes alterados.

Nuevo archivo SharePoint real (recibo babdbbcf-e90f-499e-9dd4-0e8d14d8eca7): HTTP 201, 83 bytes, v1.0, SHA-256 y EvidenceVerifier correctos. **Limpieza final confirmada**, archivo/carpeta propios eliminados, cero residuos activos, papelera sin purgar, credencial descartada. Ese recibo y el anterior 97858b65 están cerrados; no reutilizarlos. Procesos propios cerrados y control local retirado tras reversión. Pendientes: estabilidad SQL con sesión React abierta, ensayo documental completo y matriz privada de roles/piloto aprobada; envío institucional permanece bloqueado.

Git: 67 pendientes (56 iniciales preservados), 0 en staging; rama feature/arquitectura-persistencia-pai y HEAD `2ecd2943fd200987df7aa13b2727230a7a9daf1c`. Auditoría sin patrones detectados de claves privadas/tokens o archivos generados/privados; capturas/logs/builds excluidos. Commit propuesto `feat(pai): integrar evidencias SharePoint y estabilizar version candidata`, sin ejecutarlo ni publicarlo. Candidata **apta para demostración de laboratorio; entrega institucional condicionada** a los pendientes reales.

## Estado anterior — primer ensayo documental cerrado, 15/12/2026

**SharePoint real validado y limpio:** autenticación de aplicación, sitio/biblioteca/lista y columnas confirmados; carga del TXT sintético de83bytes HTTP201, versión1.0, recuperación302/200 y SHA-256 `fdbf3b7770f511e45c9b3d0becfd50b1ac9c46f09f65220ae4c4c7c397c23c48` coincidente. EvidenceVerifier real correcto, con comprobación de versión/eTag antes/después. Limpieza selectiva de archivo/carpeta propios confirmada: cleanup:true, activeResidues:0, recycleBinPurged:false; papelera no inspeccionada ni purgada. Credencial descartada y proceso detenido. El recibo97858b65-5bd7-46f0-947f-b23b1812ed1a está cerrado y no debe reutilizarse.

**SQL documental todavía no validado realmente:** última lectura independiente confirmó17tablas vacías, historial0001+0002+0003 y permisos mínimos; todos los coordinadores terminaron con prepared:false/prepareDispatched:false. No DML funcional. Reanudación detenida en SQL_CONNECT/SQL_TARGET, SQL-2 y Win32-258; una conexión PS7 pasó pero la condición no fue estable. No se afirma causa de motor/memoria/pooling sin prueba. No se cambian protocolos, motor, permisos ni timeouts. Vite propio cerrado y nuevo intento acotado también falló; no hay más reintentos automáticos.

**Código e integración:** recibo tipado y fuente durable en PlanningCommands existente, asociado atómicamente con ReportEvidence/auditoría/idempotencia por el servicio actual. No envío ficticio para satisfacer la FK de EvidenceVerifications a ReportSubmissions. ID opaco de actividad preservado en SQL y recibo; columna numérica SharePoint opcional sin rellenar. Panel React de ensayo en Evidencias, cliente de alcance fijo, arnés HTTP local con JWT real configurado, proveedor Graph en proceso restringido y canal local que solo entrega prueba del archivo propio. Modelo y recorrido probados con memory/HTTP/dobles; no se confunden con SQL o React institucional real. Se preserva la denegación y el proxy común GET.

127pruebas dirigidas correctas; TypeScript, contratos, fronteras y compilaciones API/React aprobados. Sin suite completa, migraciones, Entra/permisos, nuevos respaldos, commit/push/merge o despliegue. Procesos propios cerrados. Próximo paso: conectividad SQL estable y ensayo real acotado con un nuevo recibo, identidad FUMC vigente y reversión exacta ya probada. [Informe consolidado de SharePoint](../../api/SharePoint_Integracion_Real_20261214.md).

### SharePoint — integración pendiente implementada sin activación, 14/12/2026

Se conservaron las comprobaciones reales ya aprobadas, sin repetir token, sitio, biblioteca o columnas. Implementados ReportDocumentAccess, ScopedDocumentReferenceRegistry y PrepareDocumentAssociation: autorización existente por ficha/actividad/meta y usuario real, sesión vigente, referencia de fuente confiable y biblioteca fija, verificación documental y revalidación de permisos/versión después de I/O. Preparan el comando del servicio de asociación existente sin DML ni nueva ruta HTTP. Probada su composición completa con GraphDocumentStore/EvidenceVerifier y asociación/auditoría/idempotencia existentes usando memory y dobles; no equivale a persistencia institucional real. Mapeo numérico exige configuración explícita; no se convierte el ID SQL. Corregida también copia de Buffer de carga para que cambios del llamador no alteren los bytes tras esperar autorización.

29 pruebas documentales y 71 de regresión de progreso/SQL con dobles aprobadas; TypeScript, contratos, fronteras y compilación API correctos. No suite completa, migraciones, permisos, DML SQL, cambios de React/Entra, B9/B11 ni publicación. Faltan autorización específica del ensayo remoto, mapeo institucional de ActividadId, fuente durable confiable de referencias y autorización/composición de escrituras funcionales. Envío institucional sigue bloqueado. Detalles y distinción de evidencias en [Integración SharePoint](../../api/SharePoint_Integracion_Real_20261214.md).

### SharePoint — lectura institucional real confirmada, 14/12/2026

El iniciador corregido bajo PAIPOC_Test completó APPLICATION_TOKEN/SITE/DRIVE/LIST/LIST_DRIVE/ROOT/COLUMNS y devolvió OK. Token de aplicación aceptado por Graph; sitio, biblioteca Evidencias y vínculo lista–drive coincidentes. Cuatro columnas confirmadas: CodigoMeta texto, Trimestre elección T1/T2/T3/T4 predeterminado T1, Periodo texto y ActividadId número; todas opcionales. SQL usa actividad opaca de texto: no se supone equivalencia numérica. Cero descargas de documentos existentes, cero escrituras SharePoint/SQL y sin exposición de tokens. Las notas siguientes sobre lectura pendiente son históricas, superadas por este resultado.

Ensayo de un TXT sintético en carpeta UUID implementado y probado con dobles: carga, versión exacta, SHA-256, EvidenceVerifier, recibo técnico previo y limpieza selectiva con If-Match/inventario. **Todavía requiere autorización específica antes de cualquier creación o eliminación remota.** Veinte pruebas dirigidas y compilación API/TypeScript/contratos/fronteras correctos. No se activa la asociación SQL ni envío institucional. Detalles, columnas, restricciones y procedimiento en [Integración SharePoint](../../api/SharePoint_Integracion_Real_20261214.md). Sin publicación ni modificaciones SQL/Entra/permisos.

### SharePoint — corrección del iniciador protegido, 14/12/2026

**Causa del 7000215 demostrada y corregida:** el usuario obtuvo un token real (sin mostrarlo) mediante Invoke-RestMethod, con los mismos identificadores públicos. En el iniciador Node, GraphClientCredentials utilizaba `secret.slice()` sobre un Buffer: compartía la memoria que la sesión borraba inmediatamente después del constructor. El formulario OAuth recibía los bytes borrados. La regresión con credencial sintética falló antes del cambio y pasó al sustituir la copia por `Uint8Array.from(secret)`. Se conserva el borrado del temporal y del almacenamiento propio al cerrar. Veinte pruebas dirigidas aprobadas, incluidas inicialización completa con dobles, caracteres especiales, independencia del búfer y canal UTF-8 en PowerShell 5.1/7; compilación API, TypeScript, contratos y fronteras satisfactorios. No fue necesario modificar secretos, permisos ni Entra. La siguiente comprobación pendiente es repetir únicamente la lectura institucional con el iniciador corregido; la obtención real del token en la prueba manual no demuestra todavía acceso al sitio o biblioteca. Las sospechas de copia o vigencia siguientes corresponden al diagnóstico anterior, superado por esta evidencia.

Resultado posterior real: el iniciador corregido alcanzó `APPLICATION_TOKEN`; Microsoft devolvió HTTP 401 / AADSTS7000215 / TOKEN_REJECTED. La credencial presentada no fue aceptada para la aplicación configurada. No acredita la causa concreta (valor equivocado, pertenencia, vigencia o copia); requiere comprobar privadamente el valor y su aplicación con el administrador, sin cambiar Entra desde el ensayo. No se alcanzó la lectura de sitio/biblioteca ni hubo escrituras. Inicialización fallida ahora descarta la credencial y cierra el hijo; pruebas adicionales comprueban ausencia de reintento/Graph y conservación exacta de caracteres especiales en el formulario OAuth.

Primer intento de lectura con credencial privada: `DOCUMENT_SESSION_NOT_CONFIRMED`. Defecto local demostrado: `ProcessStartInfo.StandardInputEncoding` no existe en .NET Framework / Windows PowerShell 5.1. La asignación fallaba antes de iniciar Node; este intento no llegó a Microsoft Graph ni realizó escrituras. Se sustituyó por un StreamWriter UTF-8 explícito sobre el canal privado, compatible con PowerShell 5.1 y 7. Diagnóstico del iniciador ahora conserva etapa y tipo técnico, sin mensajes de excepción, credenciales o tokens.

Validación: 16 pruebas dirigidas aprobadas, incluyendo procesos reales con dobles de protocolo en ambas versiones de PowerShell, Unicode, cierre del proceso propio, autenticación Graph con dobles, biblioteca, integridad y limpieza selectiva. Esas pruebas no acreditan acceso institucional real. `git diff --check` satisfactorio. Requiere recargar el módulo con `Import-Module -Force` y repetir únicamente la lectura protegida. Autenticación Graph real, correspondencia de biblioteca y columnas aún pendientes; ensayo remoto de carga/limpieza requiere autorización específica previa. Sin DML SQL, cambios de permisos, envío institucional ni publicación. Cambios existentes preservados; la cifra de 18 archivos siguiente corresponde al cierre anterior a esta integración.

## Estado vigente — cierre técnico del lunes 14/12/2026

**GitHub:** consolidación inicial de105archivos publicada y verificada en feature/arquitectura-persistencia-pai: [2ecd2943fd200987df7aa13b2727230a7a9daf1c](https://github.com/edaro677/pai-digital/commit/2ecd2943fd200987df7aa13b2727230a7a9daf1c). 18archivos posteriores legítimos se conservan locales, cero staged y sin nueva publicación. Sin merge, PR o despliegue. [Informe consolidado, permisos, respaldo, límites y martes15](../../api/Cierre_20261214_Resultado.md).

**0003 aplicada y verificada realmente**, después de completar el ensayo aislado y respaldo recuperable actuales, con ratificación directa del responsable. Catálogo0db783484cf9126114ffe8a2198bd92d9a78d1bace3607591dbc1dbc24eb3816; historial0001+0002+0003 con registros anteriores intactos;17tablas funcionales vacías. Cinco tablas nuevas, cinco PK, tres FK confiables, ocho CHECK, cinco rowversion, sin índices secundarios.0001/0002 históricos no modificados ni reaplicados a desarrollo. No se ejecutó down ni restauración automática de pai_poc_dev.

**Ensayo desechable:** arnés SqlClient existente extendido explícitamente con -Planning;0001+0002+0003, persistencia/lectura independiente de datos sintéticos, auditoría/idempotencia, concurrencia/rollback, snapshots/propuestas, reasignación/revocación, down rechazado con datos y reversión vacía satisfactorios. Limpieza exacta y base desechable eliminada con propiedad confirmada. No se confunde el fixture SQL de envío/verificación sintética con envío institucional real.

**Respaldo pre0003 recuperable** del estado0001+0002 conservado en `D:\PAI\SQLData\Backup\pai_poc_dev_0001_0002_20261214_46f8b41e6e25.bak`,7.262.208bytes. COPY_ONLY/CHECKSUM, VERIFYONLY/HEADERONLY/FILELISTONLY, restauración aislada con MOVE/sin REPLACE, CHECKDB y catálogo/historial/inventario concordantes. Copia restaurada eliminada, origen intacto y respaldo anterior conservado. Riesgo explícito: mismo volumen D:. No protege contra pérdida de ese volumen ni incorpora futuros datos0003. Servicio NT Service\MSSQL$PAIPOC confirmado; acceso efectivo demostrado por operaciones autorizadas, sin ACL/configuración nuevas.

**Permisos:** después de autorización directa se concedieron exactamente17faltantes a PAIPOC_Test por SID/nombre Windows exactos.18/18entradas del núcleo efectivas; SELECT(MigrationId) e INSERT Activities ya existían y no se repitieron. UPDATE(Activities.Description) opcional sigue ausente. PLANNING_RUNTIME_R1: antes514bc761018b4d3295f288e84bfc6ac8001057dfbea611a9a735298ab4eca80a; después650f5a11e3f1696a0a654e6c6fbddf460ce7c0bc8715d79cdbc711359edce9d0. Al excluir las17tuplas, seguridad/membresías anteriores coinciden. Verificación independiente y permisos efectivos correctos; DELETE/DDL/CONTROL/db_owner denegados. R1/R2 históricos de progreso intactos. Error468 de intercalación corregido después de confirmar cero concesiones parciales. [Revisión versionada](../../api/security/planning-runtime/r1/README.md).

**Capacidad SQL real bajo Windows PAIPOC_Test:** usuario confirmó PLANNING_READ_ONLY: SqlUnitOfWork, progreso/formulación habilitados, getters nuevos funcionales con resultados vacíos y writes=0. No se requirió otro token Entra, no se repitió B9/B11 y no se ejecutó DML funcional en desarrollo. Los nuevos GET/portfolio institucionales no se activaron: falta el mapeo privado de roles y asignaciones aprobadas; la revisión automática impidió conectar esa factoría prematuramente y el parche fue descartado. Se preservaron rutas, cliente de solo lectura y ausencia de fallback a memoria.

**SharePoint:** adaptador y pruebas disponibles, sin proveedor institucional/cargas. Descubrimiento lector del conector encontró cuatro documentos en rutas personales, no una biblioteca aprobada; IDs/URLs/autorías no se guardaron en Git ni se adoptaron como configuración. Faltan sitio/biblioteca/carpeta, identidad Graph y autorización específica del recurso, límites/versionado/metadatos. El token PAI no se reutiliza para Graph. Los ocho roles siguen requiriendo directorio privado aprobado; no se crearon usuarios/asignaciones ni se modificó Entra. Sistemas no valida ni modificaT4; envío y reglas no ratificadas siguen bloqueados.

**Calidad:**1166/1166 pruebas integrales finales; contratos/fronteras/TypeScript y buildsAPI/React correctos. Aviso previo del chunk557kB no bloqueante. Sin cambios funcionales de frontend, se reutiliza validación previa de navegación/escritorio/móvil. No se modificaron memoria/timeouts del motor; la presión inicial detuvo admisión sin escribir y luego se comprobó un estado saludable antes de operaciones sensibles. No se dejaron procesos/sesiones propios abiertos ni se intervino Vite5173.

**Dictamen:** candidata demostrable de laboratorio y base/capacidad SQL reales listas; integración institucional completa pendiente de catálogo/mapeos/asignaciones aprobados y proveedor documental. Martes15: integrar únicamente lo autorizado, ensayos funcionales acotados con aprobación, negativas y estabilización. Entrega miércoles16 con estos límites explícitos. No repetir0003, los17GRANT, respaldos o B9/B11. Los estados previos siguientes son trazabilidad histórica y quedan superados donde se indique no aplicada o no concedidos.


## Estado vigente — 14/12/2026, contraste de las siete respuestas

Revisado el DOCX de trabajo sin aprobación formal contra decisiones originales, respuestas directas del11/12, evidencia de fórmulas del Excel2026 y código existente. [Comparación de siete respuestas, cambios, fuentes y pendientes](../02-requisitos/PAI-011_Contraste_Siete_Respuestas.md). Este corte complementa y precisa el estado siguiente; no convierte propuestas del adjunto en decisiones institucionales.

Completados en código/laboratorio: presupuesto exacto y fuente en la plantilla por actividad; suma anual ponderada según patrón Excel con tope trimestral100% y promedio de trimestres programados; snapshots de socialización/cierre append-only, conservando también formulación y programación originales; propuestas de ajustes T1–T3 al trimestre inmediato siguiente sin sobrescribir reportes; preparación de ventanas UTC≤1hora, vencimiento evaluado por servidor y auditoría idempotente. Ninguna propuesta habilita edición. Reasignación sintética opt-in con revocación de accesos salientes, versiones/ledger/rollback e historial; sucesor debe contar ya con asignaciones aprobadas. Sin nuevo endpoint institucional ni concesiones. T4/Sistemas permanecen denegados.

Se mantienen cuatro semáforos del11/12 y la selección exacta de fuente única en metas compartidas. La propuesta de promedios por ficha/línea, aplicación acumulada de ajustes, autorización de reapertura y política10años/TRD requieren ratificación. Retención versionada pending-institutional-and-TRD-ratification, sin borrado automático. El indicador bruto general y la comparación limitada del Excel siguen diferenciados; no se presenta el anual observado como resultado oficial al corte.

0003 revisada, no aplicada: mismas cinco tablas/18permisos mínimos más dos opcionales propuestos. CHECK de estructura de historia trimestral y manifiesto actualizados; sin tocar0001/0002 históricos. Los adaptadores memory/SQL preservan prefijos de snapshots/propuestas; pruebas SQL con dobles, no contra servidor real. SharePoint real, envío y autorización institucional nuevos siguen sin activar.

Calidad45/45 dirigidas; builds API/React, TypeScript, contratos/fronteras, plan de migración sin conexiones y diff check correctos. No se repitió la suite integral1148 previa ni ensayos SQL/backups/autenticación. Git: feature/arquitectura-persistencia-pai, HEAD58fe2ac351c15c9be57332e52a7093d63793c1bb,105pendientes acumulados preservados,0staged; revisión acotada sin patrones secretos ni generados pendientes. Sin SQL real, permisos, Entra, migraciones, publicación o despliegue. Lunes14 deja código preparado; martes15 integración autorizada/estabilización; entrega miércoles16 con límites explícitos.

## Estado vigente — lunes14/12/2026, nuevas respuestas del11/12

**Cronograma obligatorio:** sábado12/domingo13 no laborables, sin tareas programadas. Jornadas autorizadas11,14 y15; entrega miércoles16. Los cambios iniciados el11 se retomaron y completaron en código el14; no se atribuye ejecución al fin de semana. Lunes prioriza integración institucional pendiente de autorizaciones y martes pruebas integrales/estabilización/presentación. No se aplaza código independiente ya realizable.

Implementados y comprobados en laboratorio: plantilla2027 con campos2026, jerarquía de líneas/planes/programas/proyectos, más de cuatro líneas por vigencia, metas institucionales compartidas por ID estable/fuentes exactas, fuente única sin borrar otros reportes, logros/dificultades separados, motor racional de avance ponderado y Dashboard ampliado. Semáforos centralizados y versionados con20/70/80 al intervalo superior provisional. Regla general sin tope silencioso frente a comparación Excel con MIN1 y promedio anual observado. Línea/institución/acumulado al corte sin fórmula inequívoca no se fabrican. [PAI-010: fuente, once fórmulas y límites](../02-requisitos/PAI-010_Respuestas_20261211.md).

0003 **no aplicada**: propuesta actual de cinco tablas (agrega PlanningPortfolios y PlanningReportDetails), cinco PK, tres FK, ocho CHECK y cinco RV; manifiesto actualizado. Runtime nuevo exige registro/esquema/permisos;18 entradas mínimas más dos opcionales propuestas, ninguna concedida.0001/0002 históricos intactos. Portfolio HTTP solo en servidor7072 de laboratorio con memoria; nueva composición institucional no conectada tras rechazo de revisión automática. Los ocho permisos B11 y su evidencia previa se conservan sin repetir ensayos.

Calidad:1148/1148 regresión integral y14 dirigidas finales, grupos solapados; TypeScript/contratos/fronteras/builds correctos; navegador escritorio/móvil390px y cálculo comprobados.101 archivos pendientes preservados, cero staged y diff check correcto. Cero SQL real, cambios Entra/privilegios, nuevos respaldos o escrituras institucionales. Sin commit/push. [Informe consolidado, comandos y única lista de autorizaciones/decisiones pendientes](../../api/Planeacion_20261211_Incorporacion.md). Candidata demostrable disponible; integración institucional completa no se declara validada sin las condiciones pendientes.

## Continuación intensiva — tarde del 11/12/2026

Persistencia0003 preparada y conectada opcionalmente a SqlUnitOfWork, **desactivada en el arranque actual**. Conserva comprobación de registro0003, estructura y permisos; ActivityGoals append-only, raíz/versiones/historial y ledger atómicos. Envío existente crea revisión únicamente desde snapshot admitido, en la misma transacción de auditoría/idempotencia. No se ejecutó SQL real ni se repitió B9/B11/0002.

Ocho perfiles PAI y resolución privada por tenant/object/user/fichas/vigencia; guard adicional de roles exige también asignación existente. Sistemas no valida ni recibe contenido automáticamente. React permite propuestas de asignación sin concesión de acceso. Controlador planning compartido; preparación institucional solo lectura, sin registrar nuevas rutas Functions. Dashboard añade metas, dependencia, observaciones y validaciones sin fórmulas inventadas.

Adaptador Graph implementado/pruebable para metadatos, versiones, contenido/huella y carga deshabilitada por defecto, con acceso por reporte/actividad/meta/periodo y errores sanitizados. Sin sitio/biblioteca/credenciales ni llamadas reales.0003 sigue sin aplicar: diez permisos nuevos de núcleo y dos opcionales propuestos, no concedidos; respaldo debe cubrir el estado0001+0002 antes de futura aplicación.

Calidad:1139/1139 pruebas integrales,26 dirigidas tras guard de roles,5 estáticas y6 finales de protocolo documental, grupos solapados; TypeScript/contratos/fronteras/builds y navegador escritorio/móvil correctos. HEAD58fe2ac351c15c9be57332e52a7093d63793c1bb;89 archivos pendientes y cero staged, sin commit/push. [Resultado, propuesta de commit y autorizaciones agrupadas](../../api/Continuacion_Intensiva_20261211_Resultado.md). El cierre de la mañana siguiente se conserva como evidencia histórica.

## Cierre del plan intensivo — 11/12/2026

**Estado vigente, sustituye el bloqueo B11 descrito más abajo:** se aplicaron con autorización exactamente ocho permisos directos a PAIPOC_Test, sin membresías/DDL/DELETE/elevación. R2 conserva verificadores históricos y R1; huella de autorización69b40e79371bbbd089a02cef620c01f677fd64ffc72898499ec283d675b19ccf; catálogo0002 sigue7095e48df8901255e71c2a2704359b3e049f55d3a48a7707b99b2a670f138ac9. Comprobación real bajo Windows restringido: PROGRESS_READ_ONLY, SqlUnitOfWork, progreso habilitado, tres consultas vacías y writes0. No hubo DML funcional, repetición de B9/0002 ni nuevos respaldos.

Implementados y comprobados en React+HTTP/memoria: formulación2027–2036, metas/unidades/pesos exactos, productos/programación/cierres, responsables propuestos sin concesión de acceso, actividades versionadas, borradores condicionados a programación, referencias por actividad/meta, devolución/corrección, validación doble, socialización/cierre y solicitudes justificadas sin reapertura efectiva. Dashboard conserva diseño y muestra conteos operativos. Trece respuestas de Planeación conciliadas en [PAI-009](../02-requisitos/PAI-009_Decisiones_Complementarias.md). No existe módulo independiente Ficha de reporte.

0003_planning_review y repositorio SQL preparados, **no aplicados ni activados**. Adaptador SharePoint preparado con límite de lectura confiable, sin proveedor/credenciales/configuración; envío institucional y escrituras React reales continúan denegados. Nuevas revisiones solo se demostraron como casos sintéticos explícitos, no como envíos verificados.

Calidad:1123/1123 pruebas, contratos/fronteras/TypeScript y buildsAPI/React; recorrido en navegador escritorio/móvil390px sin desbordamiento. Servicios propios de prueba cerrados. Sin staging/commit/push. [Resultado consolidado, comandos, evidencias, limitaciones y acciones siguientes](../../api/Plan_Intensivo_20261211_Resultado.md). HEAD58fe2ac351c15c9be57332e52a7093d63793c1bb. Una candidata demostrable del lunes14 es viable; uso institucional completo exige aprobar ampliación SQL, roles y proveedor documental.

**Corte:** 11 de diciembre de 2026

**Cierre B11:** código y verificador versionado preparados, activación real pendiente del destinatario inconsistente.166 pruebas dirigidas, compilaciones API/React, contratos/fronteras y diff check correctos.37 pendientes preservados, staging0, HEAD58fe2ac351c15c9be57332e52a7093d63793c1bb; sin publicación ni concesiones. Línea base de seguridad intacta y modo autorizado rechazado con52502. No solicitar permisos adicionales por inferencia: resolver el principal destinatario de los ocho GRANT ya delimitados.

**Estado B11:** activación real bloqueada por destinatario inconsistente: la propuesta concede ocho permisos a pai_api_runtime, pero el rol no tiene miembros y PAIPOC_Test no pertenece a él.0 concesiones,0 permisos nuevos efectivos; no se añadió membresía ni se cambió destinatario por inferencia. Catálogo0002 íntegro7095e48df8901255e71c2a2704359b3e049f55d3a48a7707b99b2a670f138ac9; autorización versionada observada7a15da5f97e76f389b8862eafb4cb9a7e18c44cad5e690c1ef9653b81f9591a3; doce tablas vacías. Código de activación condicional preparado: verifica esquema/permisos cada transacción; conserva lecturas SQL básicas y bloquea mutaciones antes de DML si progreso no está disponible. Sin fallback a memoria, Entra/permisos/roles/configuración del motor ni envío. Requiere decisión explícita sobre el destinatario correcto de los mismos ocho permisos, sin privilegios adicionales. [Resultado B11](../../api/Bloque11_Resultado.md). Los estados B10/B9 siguientes son históricos y no declaran concesiones B11.

**Calidad final B10:**244 pruebas dirigidas aprobadas, TypeScript/compilaciones API y React, contratos/fronteras y diff check correctos.31 cambios posteriores a la consolidación permanecen sin staging/publicar; las175 pruebas iniciales se solapan y no se suman. Sin procesos de ensayo residuales. Próximo trabajo: autorización específica de permisos nuevos junto con verificador de huella revisado; catálogo y proveedor documental aprobados por Planeación. No se habilitaron escrituras institucionales ni envío.

**Estado posterior B10:** consolidación de123 archivos publicada en feature/arquitectura-persistencia-pai, commit [58fe2ac351c15c9be57332e52a7093d63793c1bb](https://github.com/edaro677/pai-digital/commit/58fe2ac351c15c9be57332e52a7093d63793c1bb), hash remoto verificado.0002_report_progress aplicada con autorización/dispensa expresa de segunda copia; respaldo existente disponible por SQL, sin repetir restauración/CHECKDB. Verify independiente satisfactorio; huella7095e48df8901255e71c2a2704359b3e049f55d3a48a7707b99b2a670f138ac9; doce tablas vacías, ONLINE, historial0001+0002. Sin cambios de permisos/configuración. Ocho permisos runtime nuevos comprobados y ausentes: progreso SQL no activado. Nuevos GET autorizados de historial y vínculos de metas, integración React y puerta de permisos implementados/pruebables sin nuevas escrituras SQL funcionales. Cambios posteriores al commit inicial sin publicar. B9 permanece validado históricamente sobre0001; no se repitió. Estado completo y pendientes: [resultado B10](../../api/Bloque10_Resultado.md). Los preflights B6/B7/B9 que exigen0001 no deben reutilizarse sobre el esquema actual0002.

**Actualización definitiva posterior — B9 VALIDADO:** POST201 de contexto, PATCH200 real desde React, replay de actualización200, versión obsoleta409, commit independiente con12 filas exactas/dos auditorías/dos idempotencias y huella sin cambios tras replay/conflicto. GET200 del mismo borrador después de reiniciar API, contenido Unicode/decimal y versión confirmados por el usuario. Cuatro negativas404 y candidatos200/vacío. Limpieza selectiva12 y FINAL_INTEGRITY_CONFIRMED: ONLINE, ocho tablas vacías, solo0001/catálogo original íntegro y sin transacciones incompatibles. Configuración temporal retirada y procesos propios cerrados.11/11 pruebas dirigidas nuevas del coordinador; builds API/React, TypeScript, contratos/fronteras correctos. Sin0002, permisos, Entra, configuración SQL, staging ni publicación.122 pendientes preservados más documento B10. [Resultado B9](../../api/Bloque9_Primer_Borrador_Real_Resultado.md) y [B10 preparado](../../api/Bloque10_Integracion_Progreso_Preparacion.md). Los cortes anteriores siguientes son históricos, no describen pendientes actuales de B9.

**Corte anterior superado por el cierre definitivo:** rama feature/arquitectura-persistencia-pai, HEAD c7172e5606e848a3ddfecfc23db72c1e4bc56a40. B9 avanzó a POST/replay201 y commit SQL independiente de reporte/auditoría/idempotencia; entonces faltaban PATCH,409 real y GET autenticado tras reinicio. La ventana venció sin completar la captura de reanudación. Limpieza exacta10 y preflight final confirmaron pai_poc_dev ONLINE, ocho tablas vacías, solo0001/catálogo intacto y cero transacciones incompatibles. Procesos propios cerrados.60 pruebas dirigidas finales y compilaciones/contratos/fronteras correctos;122 pendientes preservados, staging0; sin0002, permisos/Entra/configuración del motor ni publicación. Detalle y propuesta de commit no ejecutada: [informe B9](../../api/Bloque9_Primer_Borrador_Real_Resultado.md). Las notas históricas «en curso» se conservan como trazabilidad y no describen el estado actual.

**Organización:** Fundación Universitaria María Cano (FUMC)

**Proyecto:** PAI Digital

**Estado histórico del corte 26/10/2026:** F2 en ejecución, respaldo 9ae77eb3b55084b8620c21aa1efb75811271120c. L8-C2 y L8-D aprobadas; L8-E3 cerrada en autenticación y lecturas HTTP/SQL. L8-E4: observador recuperado el 26/10/2026, una conexión nativa, 787,96 ms, ocho tablas vacías, historial/catálogo coincidentes y cero transacciones de prueba observadas. Procedimiento duradero preparado y todavía no ejecutado; sin escrituras nuevas, sin cambios en autorización positiva o Vite y sin publicación.

**Fuente de estado:** antecedentes de conversación, reportes y documentación contrastados por Codex mediante inspección local. Los resultados L1–L4-B se conservan como cierres históricos; la ejecución L5 descrita al final incluye compilación y pruebas locales nuevas, sin validar Entra real.

## 1. Propósito y reglas de actualización

Documento de traspaso para continuar el desarrollo en nuevas conversaciones sin perder contexto, decisiones, restricciones, riesgos ni trazabilidad. Revisarlo al finalizar cada etapa técnica, después de cada commit relevante y cuando se produzca una decisión arquitectónica importante. Como pauta adicional, revisarlo aproximadamente cada tres interacciones sustantivas de desarrollo cuando el usuario o ChatGPT soliciten sincronización.

Esta periodicidad es una **convención operativa, no una automatización del chat**. En el flujo de planificación descrito aquí, ChatGPT trabaja con la evidencia compartida por el usuario; Codex puede inspeccionar y actualizar el repositorio cuando reciba una instrucción explícita y disponga de acceso local.

**Ruta local sugerida:** `D:\PAI\pai-digital-react\docs\seguimiento\PAI_Digital_Continuidad_Tecnica.md`.

Reglas: no modificar datos institucionales originales; no agregar secretos; registrar solo estados confirmados; separar hechos, decisiones pendientes e hipótesis; no hacer commit, push, PR o merge sin autorización expresa; no crear recursos Azure ni desplegar sin autorización.

## 2. Flujo de colaboración y roles

1. **Usuario (responsable de ejecución):** comparte necesidad y resultados de consola, ejecuta comandos PowerShell, verifica el entorno y autoriza commits o despliegues.
2. **ChatGPT (revisión y planificación):** delimita etapas, prepara prompts precisos para Codex, revisa los informes y evidencia que el usuario comparte, identifica riesgos y propone validaciones. No tiene acceso directo a `D:\`.
3. **Codex (agente local de implementación):** inspecciona el repositorio, desarrolla solo el alcance autorizado, ejecuta pruebas, documenta cambios y presenta informe. No hace commit salvo autorización posterior.
4. **Ciclo habitual:** alcance → instrucciones para Codex → ejecución local → informe y resultados PowerShell → revisión → autorización de commit → commit del usuario e identificador → actualización del maestro → preparación de la siguiente etapa. Incluye revisión de Git (`git status --short`, `git diff --check`, `git diff --stat`, `git ls-files --others --exclude-standard`).
5. **Criterio de evidencia:** un reporte de Codex describe resultados declarados; las salidas Git y de pruebas aportadas por el usuario permiten verificar parcialmente. No confundirlas con auditoría de código fuente realizada por ChatGPT.

### Ciclo operativo acordado

1. ChatGPT define el alcance técnico de una etapa y prepara instrucciones para Codex.
2. El usuario ejecuta las instrucciones en Codex dentro del repositorio local.
3. Codex inspecciona los archivos existentes, implementa los cambios y ejecuta las pruebas.
4. Codex entrega un informe con archivos modificados, resultados, limitaciones y estado de Git.
5. El usuario comparte el informe y los resultados de PowerShell con ChatGPT.
6. ChatGPT revisa el alcance, identifica riesgos y solicita correcciones cuando corresponde.
7. ChatGPT autoriza el commit únicamente después de las verificaciones, dentro del flujo acordado por el usuario. Esta revisión no habilita por sí sola a Codex a ejecutar comandos Git sin autorización expresa del usuario.
8. El usuario registra el commit y comparte su identificador.
9. Se actualiza el documento maestro y se prepara la siguiente etapa.

Restricciones del ciclo: no hacer commits, push, Pull Requests ni merge sin autorización;
no crear ni desplegar recursos Azure sin autorización; no modificar etapas anteriores sin
justificación y revisión; no registrar secretos, tokens ni datos institucionales sensibles;
diferenciar siempre lo implementado, lo probado, lo pendiente y los supuestos.

## 3. Repositorio y entorno

- Repositorio local: `D:\PAI\pai-digital-react`.
- GitHub: `https://github.com/edaro677/pai-digital`.
- Rama de trabajo actual: `feature/arquitectura-persistencia-pai`.
- HEAD confirmado al iniciar L8-C1: `90e160eaa3dcfe0104c402bb00e5558b614ecb8e` — `feat(api): incorpora diagnostico SQL local con trazabilidad sanitizada`. Git inicialmente limpio. Los cortes de commit pendiente de L8-B conservados debajo son históricos.
- Estrategia de ramas: `main` estable, `develop` integración, `feature/*` implementación.
- Frontend: React 19.3, TypeScript 5.7.3, Vite 6.4.4; MSAL browser 4.30 y MSAL React 3.0.29.
- API PoC: Azure Functions Node v4 y TypeScript, `api/` aislado; Node 24.22.0, npm 11.19.1, Core Tools 4.16.0; Azurite 3.37.0 en loopback.
- Login SPA Entra ID single tenant en desarrollo, sin acceso real de frontend a backend; no hay API PAI registrada/configurada aún.
- Datos originales en `insumos/planeacion`, ignorados por Git (`/insumos/`).
- Endpoints: `GET /api/poc/health` conserva diagnóstico local anónimo; L5 añade las consultas GET de ficha y actividades con L4-A/L4-B y persistencia L3, completadas en alcance local y verificadas también sobre HTTP real, sin datos operativos precargados.
- Frontend de seis módulos demostrativos: Inicio, Gestionar PAI, Reporte trimestral, Validación de avances, Evidencias y Dashboard.

## 4. Hitos confirmados y commits

| Hito | Estado | Commit | Evidencia conocida |
|---|---|---|---|
| F1 modularización frontend | Cerrada, integrada en develop | `2262904` (merge PR #5) | Build y 20 verificaciones manuales reportadas |
| L0 prerrequisitos F2 | Completada | — | Entorno Node/Functions/Azurite preparado |
| L1 — API local y Azurite | Completada | `b6f9233` | 16 pruebas aprobadas según antecedente; health y almacenamiento local documentados en README |
| L2 — Dominio y contratos | Completada | `5fd769c` | 22 pruebas aprobadas; 14 archivos, según reporte histórico |
| L3 — Persistencia transaccional en memoria | Completada | `d68cca8` | 53 pruebas aprobadas; 10 archivos; Git limpio tras commit según cierre |
| L4-A — Identidad Microsoft Entra ID | Completada | `131cab7` | 94 pruebas aprobadas; 16 archivos; Git limpio tras commit según cierre |
| L4-B — Autorización por ficha y capacidades | Completada | `8914e94` | 132 pruebas aprobadas según cierre; commit verificado localmente, 6 archivos |
| L5 — Consultas HTTP autenticadas | Completada en alcance técnico local | `f287707` | Dos GET; 182 pruebas aprobadas; Functions/Azurite y nueve peticiones HTTP reales validados |
| L6-A — Diseño de escrituras | Aprobado como diseño técnico | — | Sin cambios de código en esa etapa |
| L6-B — Escrituras HTTP seguras | **Completada en alcance técnico local** | `2543c0a` | POST/PATCH/GET de reporte; 214 pruebas aprobadas; Functions/Azurite, seis operaciones registradas y 18 peticiones HTTP reales validadas |
| L7-A — Diseño de persistencia duradera | Diseño concluido; recomendación preliminar | — | Informe de alternativas y estrategia SQL, sin implementación |
| L7-B1 — Preparación técnica SQL | Análisis y sincronización documental; pendiente de revisión | — | Decisiones de representación, compatibilidad L2 y esquema preliminar; sin migraciones |
| L7-B2 — Representaciones acotadas | Completada y registrada | `ba6c2b6` | 248 pruebas; alternativa B aprobada y contratos ajustados |
| L7-B3 — Diseño SQL | Diseño concluido | — | Ocho tablas y estrategia revisadas en conversación; sin ejecución |
| L7-B4 — Migración inicial en archivos | Registrada | `dc72d99` | up/verify/down originales y manifiesto inmutables; validación estática histórica |
| L7-B5-B2-R2/R3 — Verificador auxiliar R1 | Completado y registrado | `bade509` | 269 pruebas; verify R1 correcto; historial y datos intactos; down no ejecutado |
| L8-B — Conectividad SQL local y observabilidad sanitizada | Completada y registrada en alcance técnico local | `90e160e` | 298 pruebas; integración real de lectura satisfactoria en R4; 16 etapas sanitizadas; intermitencia pendiente |
| L8-C1/R1 — Codecs y sesión SQL aislada | Completada y registrada | `c59b392` | 348 pruebas aprobadas; dobles de transporte; sin SQL real ni repositorios funcionales |
| L8-C2-R1 — Descriptor y barrera de enlace | Implementada para revisión, sin commit | — | 371 pruebas; sin transporte ODBC real, decimales/binarios null bloqueados para enlace |
| L8-D — Repositorios SQL y UnitOfWork | Cerrada en alcance de PoC local; pendiente de commit | — | Integración real L8-D5: 7 repositorios, 19 métodos, 52 consultas; rollback conjunto y verificación independiente de integridad |
| L8-E1 — Composición y selección de persistencia | Implementada con dobles, pendiente de revisión/commit | — | 131 pruebas dirigidas; memoria predeterminada, sql-local explícito, sin carga nativa ni conexiones SQL en las pruebas; L8-E2 pendiente |
| Regresión integral L1–L6-B | Requisito de aceptación transversal para L7 | — | Debe conservarse al incorporar y validar el adaptador SQL |

**Último `git log -5 --oneline` confirmado localmente:**

Referencia histórica de la sincronización tras L4-B; el nuevo HEAD se registra en la
entrada L5 al final, sin reemplazar este antecedente.

```text
8914e94 feat(api): implementa autorizacion por ficha y capacidades
131cab7 feat(api): implementa validacion segura de identidad Entra ID
d68cca8 feat(api): implementa persistencia transaccional en memoria
5fd769c feat(api): define modelo de dominio y contratos de persistencia
b6f9233 feat(api): inicializa PoC local de Azure Functions con Azurite
```

**Estado Git confirmado tras L4-A:** `git status --short` vacío; no se reportó push, PR ni merge de la rama actual.

**Inspección al actualizar el maestro tras L4-B:** rama y HEAD coinciden con lo solicitado.
`git status --short` muestra únicamente `?? docs/seguimiento/`; su único archivo sin
seguimiento es este documento, preexistente a la actualización. No hay cambios pendientes
en archivos versionados. No describir el árbol completo como limpio mientras el maestro
siga sin seguimiento. Esta intervención no hace commit, push, PR ni merge.

## 5. Arquitectura implementada

### L1
- Azure Functions Node v4 local y endpoint `/api/poc/health`.
- Azurite local, sin recursos Azure ni credenciales institucionales.
- Comprobaciones de límites arquitectónicos y pruebas.

### L2
- Entidades técnicas: `InstitutionalUser`, `Dependency`, `Ficha`, `AccessAssignment`, `Activity`, `Report`, `AuditEvent`, `IdempotencyRecord`.
- Repositorios: usuario, asignaciones, fichas, actividades, reportes, auditoría, idempotencia.
- `UnitOfWork.runAtomic()`, reloj inyectable, versiones opacas y errores de dominio.
- Capacidades sintéticas `poc:read` y `poc:edit-report`; estados técnicos no institucionales.

### L3
- Adaptadores de los siete repositorios exclusivamente en memoria.
- Cola transaccional por instancia, copia privada del estado y commit/rollback conjunto.
- Versiones opacas, auditoría append-only, copias defensivas, invalidación de contextos, prohibición de transacciones anidadas.
- Límites: estado volátil; copias completas; una operación que no termine puede retener la cola; sin autorización.

### L4-A
- Biblioteca aislada para validar access tokens de Microsoft Entra ID v2.0.
- `jose@6.2.12` como única dependencia nueva reportada.
- Verifica RS256/JWKS, `iss`, `aud`, `tid`, `exp`, `nbf`, `oid`, `azp`, `scp`, versión 2.0; identidad basada en `tid+oid`.
- Rechaza Graph access tokens, ID tokens de SPA, app-only basado solo en roles y credenciales inválidas.
- Pruebas locales con claves efímeras; caché JWKS de 10 min y cooldown de 30 s reportados.
- Al cierre L4-A no estaba integrada a HTTP ni frontend. L5 conecta el validador a consultas HTTP; siguen pendientes registro/configuración de API/scope en Entra, cambios MSAL y validación institucional real.
- Configuración futura de recurso API debe emitir tokens v2 (`requestedAccessTokenVersion=2`), sujeto a revisión de la configuración real.

### L4-B

- Servicio aislado `FichaAuthorizationService`, en `api/src/application/authorization/service.ts`, registrado en `8914e94`.
- Recibe identidad previamente validada por L4-A y resuelve el usuario con `tenantId + objectId`; comprueba tenant esperado, usuario habilitado, ficha existente y asignación habilitada con capacidad explícita.
- `poc:read` y `poc:edit-report` son capacidades sintéticas independientes; no se infieren entre sí ni de roles Microsoft 365, scopes OAuth, correo, UPN o pertenencia a la dependencia.
- Denegación por defecto, sin administrador universal, acceso cruzado ni escalamiento por datos enviados por el cliente. Las denegaciones no revelan detalles de otras fichas o usuarios.
- `decide()` devuelve una decisión explícita e inmutable; `requireAllowed()` deniega con el error de dominio existente. Ambos reciben TransactionContext y no abren transacciones propias.
- Autorización y escritura pueden evaluarse en una misma unidad de trabajo; se comprobó con una transacción sintética que incluye reporte, auditoría e idempotencia, así como rollback y revocación concurrente. No hay caso de uso de escritura ni endpoint de negocio implementado.
- Ausencia de caché de decisiones: se releen usuario y asignaciones en cada evaluación. Las revocaciones confirmadas se observan en transacciones posteriores; no se promete cancelación retroactiva de una transacción ya activa.
- Integración L4-A → L4-B probada mediante token sintético firmado, claves efímeras y transporte OIDC/JWKS local. No equivale a una prueba contra Entra ID institucional.
- **Probado según reporte de cierre:** 132 pruebas aprobadas, 0 fallidas (94 previas, 35 nuevas de autorización y 3 negativas de límites); API, contratos, límites y frontend compilan. Permanece el aviso previo del bundle frontend >500 kB. Esta actualización no vuelve a ejecutar esas pruebas.
- **Pendiente:** definición institucional de vigencia de asignaciones. L2 no prescribe extremos inclusivos/exclusivos; el servicio exige AssignmentValidityPolicy explícita y no ofrece una implementación predeterminada en src. Las pruebas asumen únicamente en laboratorio `validFrom <= instante < validUntil`, con null sin fin superior.
- **Pendiente al cierre L4-B:** pruebas con Entra ID real e integración HTTP. L5 añade controladores con datos sintéticos y verifica el host HTTP vivo sin token; siguen pendientes Entra real y HTTP con tokens reales/datos operativos. Health conserva su comportamiento local anónimo.

Los nombres Gestor ALFA, Gestor BETA y Consultor ALFA describen fixtures, no roles
institucionales aprobados. Los estados, capacidades y convenciones de PoC no sustituyen
las decisiones pendientes de Planeación. Detalle: [L4B_Autorizacion_Fichas.md](../../api/L4B_Autorizacion_Fichas.md).

## 6. Cierre local de L5 y L6-B

**Estado:** F2 en ejecución, respaldo 9ae77eb3b55084b8620c21aa1efb75811271120c. L8-C2 y L8-D aprobadas; L8-E3 cerrada en autenticación y lecturas HTTP/SQL. L8-E4: observador recuperado el 26/10/2026, una conexión nativa, 787,96 ms, ocho tablas vacías, historial/catálogo coincidentes y cero transacciones de prueba observadas. Procedimiento duradero preparado y todavía no ejecutado; sin escrituras nuevas, sin cambios en autorización positiva o Vite y sin publicación.
partiendo de `a251e2a` y registrada en `f287707`. L4-B permanece completada en `8914e94`.
L6-A fue aprobada como diseño. L6-B está completada en alcance técnico local y registrada
en `2543c0a`; integra identidad L4-A, autorización L4-B y persistencia transaccional L3.

Se implementan GET `/api/poc/fichas/{fichaId}` y `/api/poc/fichas/{fichaId}/actividades`,
con capacidad exacta poc:read, autorización/lectura en una misma transacción y DTO mínimos.
Se usa 404 idéntico para ficha inexistente/no visible. La identidad proviene del JWT L4-A,
nunca del cuerpo, query o encabezados de suplantación. L5 no incluía escrituras HTTP ni
lista global. L6-B añade POST de creación, PATCH de actualización y GET individual de
reportes, con auditoría, concurrencia optimista e idempotencia en una misma transacción.
Su validación registra 214 pruebas automatizadas y 18 peticiones reales sobre las seis
operaciones del host; el detalle operativo y sus limitaciones constan al final.

Se comunicó y corrigió el defecto azp de L4-A: configuración obligatoria allowedClientIds
y pertenencia tras verificar firma, con pruebas. No cambian contratos L2 ni criptografía.
La composición real empieza con memoria vacía y vigencia bloqueada; sin configuración
JWT devuelve 500 genérico. Las respuestas 200 se prueban por DI, no con fixtures en el host.

La suite automatizada aprobó 182 pruebas. La validación operativa posterior compiló la API,
inició Azure Functions/Azurite en loopback y ejecutó nueve peticiones HTTP: health 200 en
los tres escenarios; ambas consultas sin token 401 con configuración JWT estructural válida;
ambas consultas 500 genérico con configuración incompleta y con JSON inválido. Las respuestas
observadas no filtraron información sensible. Los procesos se detuvieron al terminar.

La vigencia institucional y la configuración/pruebas reales de Entra ID siguen pendientes.
Cualquier convención técnica temporal adicional para una PoC deberá identificarse como
supuesto y revisarse expresamente, sin convertirla en regla institucional. No habilitar
recursos Azure, Graph, SharePoint, SQL ni cambios MSAL sin autorización independiente.

## 7. Planeación institucional y Excel

- Se recibió cuestionario de Planeación del **16 de octubre de 2026**, 20 temas P-01 a P-20, con respuestas y aclaraciones aún pendientes; no equiparar respuestas con aprobación final de cada regla.
- Fórmula trimestral de referencia: `IF(programado="","",IFERROR(MIN(alcanzado/programado,1),0))`. Requiere validar vacíos, ceros, negativos, topes y agregaciones ponderadas.
- Pesos por meta deben sumar exactamente 100%; no corregir automáticamente sin validación funcional.
- Avance numérico sin evidencia no puede presentarse como reporte final; distinción entre borrador y envío.
- Planeación valida evidencia; cierres, reaperturas, auditoría y retención deben formalizarse.
- Respuestas describen 10 años mínimos de disponibilidad de PAI, pero tratamiento de historial de cambios requiere revisión jurídica/documental.
- Excel consolidado 2026 adjuntado en conversación: `01. Plan de Acción 2026 Consolidado V1 (6)(1).xlsx`.
- Se comunicaron resultados preliminares de revisión: 54 hojas, fórmulas con `#REF!`, casos de ponderación 50% y 120%, y complejidad del Consolidado. Estos hallazgos deben reproducirse y documentarse en auditoría formal antes de tomarlos como inventario exhaustivo.
- Auditoría Excel y actualización de reglas funcionales son trabajos paralelos; no bloquean el adaptador técnico L4-B, pero sí la lógica institucional definitiva, importación y cálculos de negocio.

Documentación existente en repositorio:
- `docs/02-requisitos/PAI-002_Matriz_Requisitos.md`
- `docs/02-requisitos/PAI-003_Reglas_Negocio.md`
- `docs/02-requisitos/PAI-004_Pendientes_Planeacion.md`
- `docs/03-arquitectura/PAI-005_Modelo_Datos_Conceptual.md`
- `docs/03-arquitectura/PAI-006_Diccionario_Excel.md`
- `docs/03-arquitectura/PAI-007_Alternativas_Persistencia.md`
- `docs/04-diseno/PAI-008_Plan_Implementacion.md`

## 8. Restricciones y decisiones pendientes

- No se ha aprobado una arquitectura productiva ni Azure SQL/SharePoint como implementación definitiva; son alternativas estudiadas.
- No desplegar ni crear recursos Azure, API registration o scopes institucionales sin autorización.
- No incorporar secretos ni datos reales en fixtures, tests o repositorio.
- No habilitar bypass de identidad en endpoints desplegables.
- No considerar los roles sintéticos como matriz de permisos institucional.
- No modificar etapas anteriores sin justificación y revisión; las limitaciones históricas de cada cierre no son autorizaciones para alterar sus contratos.
- No registrar secretos, tokens ni datos institucionales sensibles; mantener separados hechos implementados, pruebas reportadas/ejecutadas, pendientes y supuestos.
- No ejecutar push, PR, merge ni commit sin autorización explícita del usuario.
- Revisar más adelante los riesgos de auditoría, inmutabilidad tras cierre, reaperturas, importación masiva y cálculo de indicadores.

## 9. Protocolo de mantenimiento de este documento

Revisar al finalizar cada etapa técnica, después de cada commit relevante, ante decisiones
arquitectónicas importantes y aproximadamente cada tres interacciones sustantivas cuando
el usuario o ChatGPT soliciten sincronización. Es una convención operativa, no una tarea
automática del chat ni una autorización permanente para modificar archivos.

En cada actualización:
1. Leer este archivo completo y consultar `git status --short`, rama y últimos commits.
2. Registrar solo los cambios confirmados desde el último corte: hito, archivos, pruebas, commit y decisión.
3. Diferenciar `Implementado`, `Reportado por Codex`, `Verificado con Git` y `Pendiente`.
4. Añadir incidencias y próximos pasos sin borrar decisiones históricas relevantes.
5. Actualizar fecha y último commit. Conservar el documento como archivo Markdown legible y versionable.
6. No realizar commit por el solo hecho de actualizar la bitácora: pedir autorización y agruparlo con el commit de la etapa cuando corresponda.

**Plantilla mínima de nueva entrada:** fecha; etapa; objetivo; acciones ChatGPT/Codex/usuario; archivos; pruebas; resultado; commit (si existe); riesgos; siguiente acción.

## 10. Estado al corte y acción inmediata

**Corte actual:** L7-B4 registrada en dc72d99; up original aplicado en la base sintética
local pai_poc_dev. El verify original falló por colaciones; R2 incorpora auxiliares R1 y
su verify fue exitoso sin alterar historial ni datos. Pendiente de revisión/commit.
No hay adaptador SQL ni autorización para producción, nuevas bases o reversión.
Los registros siguientes conservan los hechos y pendientes de sus fechas históricas.

### Antecedente del corte tras L4-B

Último hecho confirmado localmente: L4-B registrada en `8914e94`, sobre
`feature/arquitectura-persistencia-pai`; L1–L4-B completadas. El único pendiente de Git
observado es el maestro preexistente sin seguimiento. La siguiente etapa es L5 — Consultas
HTTP autenticadas, todavía pendiente de alcance y autorización. No se inicia en esta intervención.

El párrafo anterior corresponde al corte histórico tras L4-B. La entrada siguiente L5
actualiza ese estado y registra los commits documentales intermedios.

### Registro de sincronización — 19/10/2026

- **Objetivo:** sincronizar el maestro con el cierre de L4-B sin alterar código ni otros documentos.
- **Acciones:** el usuario proporcionó el alcance y los commits; Codex leyó el maestro completo,
  contrastó README L1, documentos L2/L3/L4-A/L4-B, historial Git, servicio de autorización y
  versiones del lockfile. Se conserva el historial F1, las restricciones y los antecedentes de Planeación/Excel.
- **Archivo actualizado:** únicamente `docs/seguimiento/PAI_Digital_Continuidad_Tecnica.md`.
- **Pruebas históricas:** 132 aprobadas según cierre L4-B; no se ejecutan builds ni pruebas de aplicación por esta actualización documental.
- **Verificación documental:** `git diff --check` y revisión adicional del maestro sin seguimiento
  mediante `git diff --no-index --check`; estado Git revisado. No se hace commit.
- **Discrepancias registradas:** el maestro anterior aún indicaba L4-B pendiente y HEAD `131cab7`;
  se actualiza a `8914e94`. `api/README.md` todavía declara que L4-B no está implementada y su
  resumen de capas/límites llega hasta L4-A; el servicio, las pruebas, el documento L4-B y el
  commit demuestran que esa síntesis está desactualizada. No se modifica README por estar fuera del alcance.
- **Lectura histórica:** los pendientes descritos en los cierres L2/L3/L4-A corresponden al
  momento de cada etapa; no anulan las implementaciones posteriores. Los datos institucionales
  y hallazgos Excel de la sección 7 se conservan como antecedentes, sin revalidarlos en esta revisión.
- **Riesgos vigentes:** política temporal institucional sin definir, ausencia de pruebas Entra/HTTP
  reales y arquitectura productiva todavía no aprobada.
- **Siguiente acción:** revisión del usuario y autorización antes de versionar el maestro o iniciar L5.

### Registro L5 — Implementación y cierre técnico local

Actualización de trazabilidad: el cierre inicialmente pendiente de commit quedó registrado
en `f287707`. Las menciones a commit pendiente en el relato siguiente describen ese corte anterior.

- **Base:** rama feature/arquitectura-persistencia-pai, HEAD `a251e2a`, árbol inicial limpio.
  Entre L4-B y esta ejecución se registraron `7d22967` (maestro) y `a251e2a` (README).
  El estado sin seguimiento y la discrepancia README citados en la entrada histórica ya
  quedaron resueltos por esos commits; no describen el estado inicial de L5.
- **Implementado para revisión:** consultas de ficha/actividades, controlador reutilizado por
  Functions, composición explícita, registro GET y selección de las tres funciones en loopback.
  Corrección mínima previa azp mediante lista explícita de clientes permitidos.
- **Archivos:** cinco fuentes nuevas L5 bajo application/queries, http, composition y functions;
  cambios en configuración/normalización de identidad, entrypoint package.json, lanzador,
  guard y pruebas. Documentación en `api/L5_Consultas_HTTP.md` y secciones afectadas de README.
- **Probado localmente:** suite L1–L5, 182 aprobadas y 0 fallidas; API, contratos y límites
  correctos; frontend compila con aviso previo de bundle >500 kB. Controladores reales con
  HttpRequest, JWT sintéticos firmados, L4-A/L4-B y persistencia L3. Registro comprobado por
  AST y posteriormente mediante arranque real de Azure Functions Core Tools y Azurite.
- **Seguridad:** 401 por autenticación inválida; 400 por solicitud mal formada tras autenticar;
  404 uniforme por ausencia/falta de acceso; 403 reservado sin emitir para evitar enumeración;
  500 genérico. Se prueban revocación, concurrencia, GET sin escrituras y acceso cruzado.
- **Supuestos/límites:** política de intervalo solo en tests; composición del host bloquea
  vigencia y no precarga datos. No se modifica MSAL ni se instala dependencia. Sin configuración
  JWT explícita, nuevas rutas responden 500 y health permanece independiente.
- **Validación operativa:** nueve peticiones HTTP reales, tres rutas en tres configuraciones.
  Con configuración JWT estructural válida y ficticia: health 200 y consultas de ficha/
  actividades sin token 401. Con configuración incompleta y con JSON inválido: health 200
  y ambas consultas 500 genérico en cada escenario. Se confirmaron las tres rutas GET y
  listeners exclusivamente 127.0.0.1:7071/10000/10001/10002 antes de enviar HTTP.
- **Confidencialidad observada:** respuestas sin filtración de información sensible; marcador
  sintético de configuración ausente en respuestas/logs revisados. stderr vacíos, sin avisos
  de almacenamiento Unhealthy en la ventana observada. No es una prueba de tenant real.
- **Evidencia operativa:** `api/.test-tmp/l5-http-operational/`, ignorado por Git; resultados
  http-valid/incomplete/invalid-results.json y logs host-valid/incomplete/invalid y storage.
  No se cargaron fixtures ni se habilitó política temporal permisiva. Functions y Azurite
  quedaron detenidos, sin listeners en los cuatro puertos. La prueba conservó las huellas
  SHA-256 de los 19 archivos L5 existentes y no alteró código ni pruebas.
- **Cierre documental:** L5 completada en su alcance técnico local, pendiente de commit.
  Esta intervención actualiza solo el maestro y `api/L5_Consultas_HTTP.md`; no vuelve a
  ejecutar la suite ni el host y no inventa identificador de commit. El README conserva
  el estado previo de implementación hasta una sincronización expresamente autorizada.
- **Pendiente:** definición institucional de vigencia de asignaciones, memoria/composición
  operativa de datos y pruebas HTTP con tokens reales y datos operativos, además de Entra real.
  No existe aprobación de arquitectura productiva ni despliegue por este cierre.
- **Siguiente acción:** revisión y autorización del commit L5; L6 — Escrituras HTTP como
  siguiente etapa, todavía no iniciada. No se realizan commit, push, PR ni merge ni se avanza a L6/L7.

### Registro L6-B — Cierre técnico local y registro posterior

Actualización de trazabilidad L7-B1: L6-B quedó registrada en `2543c0a`, verificado
mediante Git. Las menciones siguientes a commit pendiente, HEAD `f287707` y siguiente
etapa todavía no autorizada describen el cierre histórico previo al registro de L6-B.

- **Base:** rama feature/arquitectura-persistencia-pai, HEAD `f287707`, árbol inicial limpio.
  Se contrastaron L2–L5, entidades, repositorios, versiones, errores, identidad, autorización
  y composición. Los contratos L2 y los adaptadores L3/L4-A/L4-B no se modifican.
- **Implementado para revisión:** POST `/api/poc/actividades/{activityId}/reportes`,
  PATCH y GET `/api/poc/reportes/{reportId}`. Escrituras poc:edit-report; consulta poc:read.
  Ficha derivada de actividad/reporte persistido, 404 uniforme sin permisos o sin recurso.
- **Contenido técnico:** POST acepta period/quantity/narrative, crea poc-draft y genera ID,
  actor y tiempo en servidor. PATCH exige expectedVersion y solo edita quantity/narrative;
  diferencia omisión/null y rechaza otros estados. No son transiciones institucionales.
- **Consistencia:** una misma instancia de memoria sirve lecturas y escrituras. Autorización,
  idempotencia, reporte y auditoría se ejecutan en un runAtomic. SHA-256 determinista con
  objetivo/operación/cliente/campos/versión, sin normalizar decimales. Replay tras autorización
  y antes de volver a comprobar versión; sin segunda escritura ni auditoría. Eventos con
  snapshots completos. Reservas y cambios se revierten ante fallos.
- **Pruebas:** 214 aprobadas, 0 fallidas en suite L1–L6-B; API, contratos, guard y frontend
  correctos. Se ejercitan controladores con JWT sintéticos, conflictos, carreras, replays,
  revocación, rollback y memoria independiente. Posteriormente se ejecutó el host HTTP vivo
  de L6-B: su evidencia se registra debajo, separada de las pruebas en proceso y de L5.
  Persiste aviso frontend de bundle >500 kB.
- **Documentos:** api/L6B_Escrituras_HTTP.md, README, este maestro y corrección de referencias
  de cierre/commit en api/L5_Consultas_HTTP.md. Sin cambios en frontend, MSAL o dependencias.
- **Límites:** memoria vacía y política temporal bloqueada en host; fixtures solo en tests;
  sin Entra real, SQL, Graph/SharePoint, recursos o despliegues. No implementar estados,
  aprobaciones, cierres ni reaperturas institucionales. L6-B queda completada solo en su
  alcance técnico local y no tiene commit propio.
- **Validación operativa L6-B:** rama y HEAD f287707 confirmados, nueve modificados y seis
  nuevos esperados, sin cambios ajenos; build API y git diff --check correctos. Functions
  Core Tools 4.16.0 y Azurite arrancaron correctamente en loopback. Se registraron GET
  health, GET ficha, GET actividades, GET reporte, POST creación y PATCH actualización.
- **HTTP real:** 18 peticiones, seis operaciones en tres escenarios. Configuración JWT
  estructural válida pero ficticia sin token: health 200 y cinco protegidas 401. Configuración
  incompleta y JSON inválido: health 200 y cinco protegidas 500 genérico en cada escenario.
  POST/PATCH usaron JSON válido sintético. No se cargaron fixtures ni se permitió vigencia.
- **Confidencialidad observada:** respuestas controladas UNAUTHENTICATED/INTERNAL_ERROR,
  sin divulgación sensible ni marcador sintético de configuración. stderr vacíos y sin
  errores de arranque/almacenamiento detectados; no equivale a validación productiva completa.
- **Parada e integridad:** Functions y Azurite detenidos, cero listeners en 7071/10000/10001/
  10002. SHA-256 de los 15 archivos y Git sin cambios durante la validación operativa.
  Logs/resultados en api/.test-tmp/l6b-http-operational-20261019/, ignorado por Git.
- **Cierre documental:** se actualizan únicamente api/L6B_Escrituras_HTTP.md y este maestro.
  No se inventa hash de L6-B; HEAD sigue en f287707 y el commit está pendiente. No se
  ejecuta de nuevo la suite o el host por esta actualización. El README conserva el estado
  anterior de implementación hasta una sincronización expresamente autorizada.
- **Pendientes funcionales/operativos:** memoria efímera sin persistencia operativa,
  política temporal de asignaciones bloqueada y sin pruebas HTTP exitosas con JWT válidos
  y datos operativos. Aprobación, devolución, cierre y reapertura institucionales requieren
  definiciones de Planeación; no se sustituyen por estados técnicos o fixtures de prueba.
- **Siguiente acción:** revisión y autorización del usuario; no avanzar a L7 ni realizar
  commit, push, PR o merge.

### Registro L7-A / L7-B1 — Diseño concluido y preparación técnica SQL

- **Fecha/base:** 19/10/2026; rama feature/arquitectura-persistencia-pai, HEAD `2543c0a`.
  Se verificó el commit L6-B y sus 15 archivos. No había modificaciones versionadas;
  existía únicamente el informe L7-A sin seguimiento, generado por solicitud del usuario:
  `docs/seguimiento/PAI_F2_L7A_Diseno_Persistencia_Duradera.txt`. Se conserva intacto;
  no se describe el árbol completo como limpio.
- **L7-A:** diseño preliminar concluido. Candidatos: SQL Server local para validación
  y Azure SQL posterior, manteniendo memoria para regresión. No es aprobación productiva.
- **L7-B1:** inspección de tipos, entidades, puertos, memoria y HTTP reales, y propuesta
  de decisiones en el informe de la conversación. Solo se sincronizan este maestro,
  `api/README.md` y `api/L6B_Escrituras_HTTP.md`; se conserva el historial de cierres.
- **Compatibilidad:** tokens L2 sin máximos declarados; no imponer 128 caracteres por
  extrapolación de HTTP. DecimalText conserva texto exacto, incluidos ceros y signo.
  UtcInstant usa ISO UTC canónico, pero admite año 0000 y años extendidos: datetime2(3)
  no cubre todo su rango. Version es opaca, no necesariamente UUID.
- **Propuesta pendiente de aprobación:** claves físicas internas bigint y representación
  exacta de claves de dominio, con búsqueda por digest no único y comparación completa;
  colación Latin1_General_100_BIN2 para texto técnico, sin normalización; versiones
  rowversion con codec canónico; fechas ISO originales y proyección SQL opcional;
  SQL Server 2022 Developer / compatibilidad 160 como línea base conservadora.
  No se crean nuevos límites públicos, permisos o estados institucionales.
- **Controlador candidato:** mssql con Tedious, sin componente nativo obligatorio;
  versión exacta y dependencias transitivas sujetas a comprobación del artefacto y prueba
  con Node 24 antes de instalar. La evidencia web consultada no constituye ejecución local.
- **Aceptación futura:** regresión integral L1–L6-B, round-trip de representaciones,
  persistencia tras reinicio, unicidad exacta, colisiones de digest forzadas, concurrencia
  entre conexiones, revocación, rollback, replay histórico y recuperación de fallos.
- **Pruebas en esta etapa:** no se repite la suite ni el host. Se confirma con Node que
  fechas canónicas año 0000 y +010000 satisfacen la condición temporal usada en L2.
  Las 214 pruebas y 18 peticiones siguen siendo evidencia histórica del cierre L6-B.
- **Límites:** sin cambios de código, pruebas, contratos, dependencias o insumos;
  sin SQL instalado/conectado, bases, contenedores, migraciones ni recursos Azure.
  Vigencia de asignaciones, retención y flujos institucionales siguen pendientes.
- **Siguiente acción:** revisar recomendaciones y aprobar explícitamente alcance,
  representación y entorno de L7-B2. No se realiza commit, push, PR, merge o despliegue.


### Corte vigente — L7-B2 implementada, pendiente de revisión/commit — 20/10/2026

Nota de trazabilidad posterior L7-B4: L7-B2 quedó registrada en `ba6c2b6`.
El encabezado y el relato siguiente conservan el corte previo al commit, no el estado actual.

Esta entrada actualiza el estado de los cortes anteriores sin borrar su historia.
Rama verificada: feature/arquitectura-persistencia-pai; HEAD sigue en 2543c0a (L6-B).
L7-A/L7-B1 concluyeron como análisis; L7-B2 implementa únicamente representaciones y pruebas.
No existe commit nuevo de L7-B2 y no se autoriza SQL, infraestructura o despliegue.

- **Decisión aprobada:** alternativa B, persistencia relacional convencional con límites
  técnicos explícitos. Se descartan las propuestas TokenValues, IDs varbinary(max) y
  bloqueos especiales SHA-256; nunca estuvieron implementadas. La huella idempotente
  SHA-256 de L6-B permanece. Las recomendaciones anteriores A/C quedan como antecedentes.
- **Cambios incompatibles L2:** IDs internos ASCII 1–64; tenant/objeto GUID canónico
  minúsculo no nulo; PeriodKey 1–128 unidades UTF-16 bien formadas; IdempotencyKey ASCII
  1–128; CorrelationId ASCII 1–64; huella 64 hexadecimales minúsculos; Version ASCII
  visible 1–128; UTC con milisegundos y años 0001–9999. Los alfabetos concretos constan
  en api/L7B2_Representacion_SQL.md. DecimalText no cambia. Sin truncamiento/normalización.
- **Contrato conservado:** mismas marcas nominales, firmas, entidades, puertos y errores;
  sin nuevos estados, roles, fórmulas, retención o reglas funcionales institucionales.
- **Memoria:** valida semillas y escrituras/snapshots en el contexto transaccional;
  conserva versiones, copias defensivas, atomicidad, rollback y contextos vencidos.
- **HTTP/seguridad:** IDs de ruta máximo 64, autenticación previa, autorización por ficha
  y capacidad, denegación por defecto, 404 uniforme y errores internos genéricos. No
  cambian los seis endpoints, la configuración JWT, MSAL o la política temporal bloqueada.
  Se preservan auditoría, idempotencia, replay histórico y tamaño de solicitudes.
- **Verificado localmente:** 248 pruebas aprobadas, 0 fallidas/omitidas: 214 históricas
  conservadas y 34 nuevas (28 representación/memoria y 6 HTTP). Build API, contratos
  TypeScript y fronteras aprobados mediante npm test; frontend build correcto, con aviso
  previo de bundle >500 kB. No se arranca Functions/Azurite ni se valida HTTP por sockets.
- **Documentación:** adiciones en README, L2, L3, L6-B y este maestro; nuevo documento
  api/L7B2_Representacion_SQL.md. Se conservan íntegros los textos preexistentes L7-B1
  y el informe L7-A sin seguimiento; no se reescriben como decisiones siempre vigentes.
- **Límites:** memoria efímera, sin Entra institucional real, SQL, conexiones, bases,
  migraciones, dependencias nuevas, recursos Azure, Graph o SharePoint. No cambia frontend.
  Vigencia de asignaciones, aprobaciones, devolución, cierre, reapertura y retención siguen
  pendientes de definición institucional. La regresión integral sigue siendo obligatoria.
- **Siguiente paso:** revisión del usuario y autorización posterior antes de commit o
  implementación del adaptador SQL. No se realiza commit, push, PR, merge ni despliegue.

### Registro L7-B3 / L7-B4 — Migración inicial, solo artefactos — 20/10/2026

- **Base verificada:** rama feature/arquitectura-persistencia-pai, HEAD `ba6c2b6`, árbol
  inicial limpio. L7-B2 está finalizada/registrada; se corrige la referencia del corte vigente
  conservando los relatos anteriores. L7-B3 es el diseño de la conversación, sin archivo
  L7-B3 adicional asumido ni migraciones ejecutadas en esa etapa.
- **Decisión vigente:** alternativa B, ocho tablas convencionales con representaciones
  L2 acotadas, PK/FK/UNIQUE/CHECK y versiones. No se implementa TokenValues ni bloqueo
  por digest. Los hashes son de artefactos/catálogo, no sustituyen igualdad de IDs.
- **Implementado L7-B4:** api/migrations/README.md, manifest.json, .gitattributes local
  y 0001_initial/up.sql, verify.sql, down.development.sql; pruebas estáticas en
  api/tests/migrations-static.test.mjs. No se cambia código de aplicación o contratos.
- **Modelo:** ocho tablas funcionales; siete RV; InsertionOrder en Activities y
  AccessAssignments; once FK NO ACTION; UNIQUE tenant/objeto, actividad/periodo y ámbito
  idempotente. Cantidades textuales, datetime2(3) y snapshots históricos JSON preservados.
  La validación completa Unicode/UTC/entidades y autorización seguirá en el futuro adaptador.
- **Historial técnico:** pai_meta.SchemaMigrations agrupa versión, fecha UTC y checksums
  de scripts/catálogo. Se prefiere a propiedades extendidas por simplicidad de consulta y
  verificación; no constituye entidad funcional adicional. LF se fija para hashes estables.
- **Seguridad:** rol técnico API sin usuarios/logins ni credenciales, SELECT acotado,
  INSERT y UPDATE por responsabilidad/columna, sin DELETE/ALTER ni acceso al historial.
  Principal de migración separado. Las guardas exigen contexto explícito, destino sintético
  local y loopback; Azure queda bloqueado aunque el DDL use características compatibles.
- **Reversión:** exige confirmación adicional, catálogo/historial íntegros, rol sin miembros
  y ocho tablas vacías. No hay override para borrar datos; errores revierten y se relanzan.
- **Validación estática:** 260 pruebas aprobadas, 0 fallidas/omitidas: 248 previas y 12
  nuevas. El pretest ejecuta build API, contratos TypeScript y fronteras. No es compilación
  T-SQL ni prueba de restricciones o permisos del motor. Frontend y git diff se verifican
  también al cierre; el aviso previo de bundle >500 kB no es un cambio de esta etapa.
- **Pendiente:** ejecutar scripts en entorno autorizado, comprobar restricciones/permisos,
  drift del catálogo, Unicode, fechas/RV, concurrencia, rollback/desconexión y recuperación;
  crear adaptador/controlador SQL solo con autorización posterior. Se mantienen pendientes
  funcionales de Planeación, Entra real, retención y evidencias.
- **Límites/cierre:** no se instala, conecta o ejecuta SQL, crea base, migra datos ni
  cambia frontend/MSAL/dependencias. No se realiza commit, push, PR, merge o despliegue.
  Esperar revisión y autorización antes de registrar o ampliar el alcance.

### Registro L7-B5-B2-R2 — Verificador auxiliar R1 — 20/10/2026

- **Base:** feature/arquitectura-persistencia-pai, HEAD dc72d99, Git inicialmente limpio.
  Instancia PAIPOC local observada operativa: Developer 16.0.1000.6, autenticación Windows
  y Shared Memory. Su instalación/configuración son antecedentes; R2 no los modifica.
- **Antecedente B2:** base pai_poc_dev y up original creados/aplicados por autorización
  previa. verify original falló con 468 al comparar Kind Modern_Spanish_CI_AS con
  sys.objects.type Latin1_General_CI_AS_KS_WS. R1 de diagnóstico concluyó como diseño.
- **Implementación R2:** api/migrations/verifiers/0001_initial/r1/{manifest.json,verify.sql,
  down.development.sql}; descriptor con hashes históricos y auxiliares. Solo se corrige
  Kind/o.type con COLLATE Latin1_General_100_BIN2; se agregan guardas R1 separadas del
  contexto histórico. Se conserva byte a byte el resto del algoritmo del verificador,
  incluida serialización, huella, transacción, restricciones y seguridad de down.
- **Compatibilidad:** no se edita manifiesto raíz ni originales 0001_initial. Las claves
  migration.* siguen representando la terna original, validada explícitamente y contra
  el historial. verifier.* identifica revisión/hashes auxiliares verificados externamente.
  No hay fila R1 ni actualización de SchemaMigrations; no es una nueva migración DDL.
- **Pruebas:** 269 API aprobadas, cero fallidas/omitidas (260 previas + nueve nuevas).
  Contratos, TypeScript y fronteras aprobados. Frontend compila con aviso previo >500 kB.
  Se ajustó un selector de una prueba nueva antes de ejecutar SQL; no un script del motor.
- **SQL real:** exclusivamente verify R1, tras pruebas estáticas y validación de archivos,
  mediante sqlcmd -S lpc:.\PAIPOC -E -d pai_poc_dev -b -V 11 -l 10 -t 60 -r 1,
  contexto y script en la misma conexión. Código 0, 0001_initial / verified, 494 ms;
  @@TRANCOUNT=0 y XACT_STATE()=0. No se reejecuta up ni ningún down.
- **Integridad antes/después:** snapshot idéntico de historial, catálogo y ocho recuentos
  funcionales, todos cero. Una fila 0001_initial con sus tres hashes y fecha original
  2026-10-20T21:13:22.747 UTC. Huella de catálogo conservada:
  822fb17b1d66a55e97217c30829d045b03de808d890972078f35f45516764720.
- **Documentación/pruebas:** README de migraciones y este maestro actualizados; prueba
  histórica de inmutabilidad y ocho pruebas R1. No cambia API README, frontend, contratos,
  MSAL, dependencias, SQL de aplicación ni configuración del motor.
- **Estado:** L7-B5-B2 supera creación/aplicación original y verificación local mediante R1;
  recomendar cierre de ese alcance sujeto a revisión. R2 pendiente de commit, sin inventar
  hash. No es validación productiva ni implementación de persistencia SQL de la API.
- **Pendiente:** down R1 solo preparado, sin ejecución; permisos efectivos, concurrencia,
  rollback, recuperación, instalación nueva y otras colaciones requieren etapas autorizadas.
  Conservados los pendientes institucionales de Planeación y la regresión integral.
- **Restricciones cumplidas:** sin nuevas bases o registros funcionales, alteración de
  historial, configuraciones, commit, push, PR, merge o despliegue. Esperar revisión.


### Registro L8-B — Consolidación de conectividad SQL y observabilidad — 21/10/2026

- **Base confirmada:** feature/arquitectura-persistencia-pai, HEAD
  `bade509ad6d4b3b4ae8c1b537eaa6b64101425f7`, nueve archivos pendientes de L8-B.
  El registro histórico R2 anterior conserva su estado previo al commit; Git confirma
  que el verificador R1 quedó registrado en ese HEAD. No se modifican los originales
  0001_initial, manifiestos, auxiliares R1 ni el historial SQL.
- **Implementación:** ejecutor independiente en api/scripts/sql-diagnostic.mjs y perfil
  fijo en sql-diagnostic-config.mjs, fuera de src, HTTP y composición de dependencias.
  Se incorporan mssql 12.7.10 y msnodesqlv8 5.6.0 como dependencias de desarrollo exactas,
  con lockfile; ODBC Driver 17 x64 17.10.6.1 ya estaba instalado. Node.js 24.22.0 x64.
- **Conectividad demostrada en L8-B/R4:** SQL Server 2022 Developer 16.0.1210.3,
  instancia PAIPOC, base sintética pai_poc_dev, Shared Memory y autenticación Windows
  integrada (NTLM observado). No se habilitan TCP/IP o Named Pipes ni se cambia el motor.
- **Seguridad:** no se publican identidades Windows, nombres de principales, cadenas
  de conexión, datos de resultados, mensajes originales ni stacks del controlador.
  Resultados y trazas se proyectan mediante listas positivas; errores con categorías
  y mensajes fijos. El perfil rechaza alojamiento Azure, otros runtimes y destinos.
  TrustServerCertificate=Yes es una excepción exclusiva del diagnóstico local.
- **Restricción administrativa:** la conexión observada tiene privilegios administrativos,
  expresados solo mediante un booleano. Está prohibido reutilizar sysadmin para escrituras
  funcionales de la API. Una identidad de aplicación con privilegios mínimos y su validación
  necesitan autorización e implementación posteriores; no se crean usuarios ni permisos.
- **Observabilidad R4:** desactivada por defecto; CLI --local --trace o configuración
  explícita del ejecutor local. stderr recibe etapa fija, duración monotónica, resultado,
  categoría/código permitido e indicadores del pool/transacción; stdout conserva el JSON
  de resultado. No se incorpora traza a respuestas HTTP. transactionActive es seguimiento
  del cliente, no prueba independiente del estado SQL tras un fallo de limpieza.
- **Limpieza:** rollback y cierre se intentan cuando corresponde. Fallos secundarios no
  sustituyen la categoría del error principal. La traza registra cada fallo de limpieza;
  fallos síncronos del destino de traza se descartan sin alterar el resultado SQL.
- **Pruebas automatizadas R4:** 298 aprobadas, ninguna fallida/omitida (288 anteriores
  y diez nuevas de trazabilidad). Las 29 dirigidas incluyen 23 de privacidad/trazabilidad
  y seis del diagnóstico; health funciona con carga nativa bloqueada. Pretest verifica
  compilación API, TypeScript, contratos y fronteras. Frontend compila con aviso previo
  de bundle superior a 500 kB. La revisión de cierre vuelve a ejecutar la regresión
  pertinente antes del commit; sus resultados finales constan en el informe de cierre.
- **SQL real R4, evidencia previa al cierre:** una integración optativa de solo lectura,
  16 etapas satisfactorias, 234 ms en el cuerpo de la prueba. Conexión 82 ms, catálogo
  43 ms, rollback 1 ms y cierre 1 ms; category y technicalCode null. Shared Memory,
  ocho tablas reconocidas, historial original, estado transaccional 0/1/0 y pool cerrado.
  Consulta independiente posterior: cero sesiones diagnósticas. Este cierre no necesita
  reejecutar SQL ni presenta los resultados anteriores como una ejecución nueva.
- **Intermitencia pendiente:** R2/R3 registraron SQL_QUERY_FAILED y fallos de conexión,
  incluido código 258 en 10240 ms; también hubo ejecuciones completas satisfactorias.
  No se confirmó la causa de consulta original. Disponibilidad transitoria, recursos
  o comportamiento del controlador son hipótesis, no conclusiones. R4 añade evidencia
  para futuras incidencias sin elevar timeouts, añadir reintentos o declarar resolución.
- **Límites conservados:** MemoryUnitOfWork, contratos HTTP, frontend/MSAL y migraciones
  intactos; no hay persistencia funcional SQL, escrituras de datos, recursos Azure,
  Graph/SharePoint ni despliegues. No se han probado durabilidad de reportes, autorización
  SQL, concurrencia, auditoría o idempotencia SQL. Reproducibilidad del binding nativo
  en otros equipos pendiente. Subsisten las decisiones funcionales de Planeación.
- **Cierre autorizado:** un único commit con mensaje
  `feat(api): incorpora diagnostico SQL local con trazabilidad sanitizada`, condicionado
  a revisión y pruebas satisfactorias. Este corte se prepara antes del commit y no
  inventa su hash. Sin push, PR, merge, despliegue ni avance automático a L8-C.
  Detalle: [L8B_Conectividad_SQL.md](../../api/L8B_Conectividad_SQL.md).


### Registro L8-C1 — Codecs y sesión SQL aislada — 21/10/2026

- **Base:** feature/arquitectura-persistencia-pai, HEAD 90e160eaa3dcfe0104c402bb00e5558b614ecb8e,
  Git limpio. L8-B quedó registrada en ese commit; se conservan sus relatos previos al commit.
- **Fuentes:** siete contratos de repositorio, UnitOfWork/MemoryUnitOfWork y sesiones,
  tipos/entidades L2, validadores de memoria, migración original y diagnóstico L8-B.
  No se encontró archivo de informe L8-A en el repositorio; no se presupone su contenido.
- **Implementado:** codecs, errores sanitizados y SqlSessionRunner con puertos de transporte
  internos, sin carga de controlador ni conexión real. La sesión no sustituye UnitOfWork ni
  crea repositorios. Contratos L2, SQL original/R1, HTTP, memoria y MSAL permanecen intactos.
- **Conversiones:** validadores L2 para IDs, GUID, periodo, claves y huellas; texto/booleanos
  estrictos; DecimalText textual exacto; ISO UTC/Date para datetime2(3); null explícito;
  enumeraciones existentes; ocho bytes RV/Version rv1:hex; snapshots tipados con versiones
  históricas opacas; InsertionOrder bigint sin Number. Se rechazan JSON duplicado, campos
  desconocidos o incompletos y valores inválidos sin exponer el contenido.
- **Vida transaccional:** transporte inyectable y conexión exclusiva; consultas ligadas a
  la misma transacción SERIALIZABLE; modo commit/rollback explícito. Rechazo de anidación,
  concurrencia y uso posterior al cierre. Drenaje de consultas pendientes antes de liberar;
  consultas no esperadas impiden confirmar. Primer error preservado ante fallos de limpieza.
  Errores de dominio conocidos del callback se conservan sin copiar mensajes contaminados.
- **Fronteras:** tres fuentes SQL permitidas, sin imports desde HTTP/composición/memoria
  ni dependencias SQL hacia Entra/Azure Functions. No hay nueva configuración o dependencia.
- **Límites:** todos los commits se prueban con dobles. No se ejecuta SQL real en L8-C1,
  ni escrituras, migraciones o cambios de servidor/permisos. La sesión no demuestra todavía
  cierre físico o transacciones del motor; requiere transporte con I/O acotado y descarte
  de conexiones inciertas. Un commit fallido puede ser ambiguo en un servidor real; no
  se reintenta ni se promete que rollback revierta un commit ya ocurrido. La intermitencia
  previa de L8-B continúa pendiente, así como mínimos privilegios para la API y Planeación.
- **Siguiente propuesta L8-C2:** binding de transporte y parámetros tipados, integración
  optativa de solo lectura/rollback en pai_poc_dev, verificación de formatos reales y
  liberación de recursos; mantener HTTP en memoria y pedir autorización antes de ampliar.
- **Documentación:** [L8C1_Codecs_Sesion_SQL.md](../../api/L8C1_Codecs_Sesion_SQL.md)
  detalla conversiones, responsabilidades, riesgos y alcance. Sin commit, push, PR,
  merge o despliegue; esperar revisión del usuario.

- **Validación L8-C1:** 338 pruebas API aprobadas, cero fallidas/omitidas: 298 anteriores
  y 40 nuevas (14 codecs, 21 sesión y cinco fronteras). Pruebas dirigidas 62 aprobadas,
  incluidas las fronteras anteriores. TypeScript, contratos y fronteras correctos;
  frontend compila con aviso previo >500 kB. Privacidad/traza L8-B y health sin carga
  nativa siguen aprobados. No se ejecutó integración SQL real. Git: seis nuevos y tres
  modificados del alcance, sin staging ni commit; git diff --check sin errores.


### Auditoría L8-C1-R1 y preparación de cierre — 21/10/2026

- **Base:** HEAD 90e160eaa3dcfe0104c402bb00e5558b614ecb8e y nueve archivos pendientes
  de L8-C1, coincidentes con lo esperado. Se conserva el relato anterior y sus 338 pruebas
  como corte histórico, sin presentarlo como resultado posterior a las correcciones R1.
- **Defectos demostrados:** el callback accedía a scope/transaction/finish por propiedades
  privadas solo en TypeScript; borrar un fallo permitía commit. También podía alterar
  la instancia de error retenida. Se corrigió con fachada runtime congelada, campos JS
  privados, errores internos independientes y sanitización final.
- **Codecs:** se corrigieron rowversion con iterador/byteLength sobrescritos y Date inválido
  con métodos sobrescritos. Se leen bytes y fechas mediante intrínsecos; snapshots toman
  valores de descriptores validados, sin una segunda lectura susceptible a Proxy.
- **Errores:** categorías controladas, sin propiedad stack ni errores originales. Commit
  sin respuesta fiable: SQL_COMMIT_OUTCOME_UNKNOWN y transactionOutcome=unknown;
  rollback posterior no elimina esa ambigüedad. Close fallido después de confirmación:
  SQL_CLOSE_FAILED y transactionOutcome=committed. Se conserva el primer error ante
  fallos secundarios. Errores de dominio conocidos conservan tipo/código sin contaminarse.
- **Garantías y límites:** unicidad de transacción, SERIALIZABLE solicitado, ausencia de
  anidación/concurrencia, drenaje, rollback y cierre se prueban solo con dobles. No se
  ejecuta integración SQL real, escrituras, migraciones ni cambios de servidor. I/O
  acotado, descarte/cierre físico, commit ambiguo del motor y formatos ODBC siguen
  pendientes de L8-C2. No usar sysadmin para escrituras funcionales. HTTP permanece
  en memoria; no cambian L2, migraciones, paquetes, permisos, usuarios ni MSAL.
- **Cierre autorizado:** un único commit con mensaje
  `feat(api): incorpora codecs y sesion SQL transaccional aislada`, condicionado a
  auditoría y pruebas satisfactorias. Este corte se prepara antes de registrar y no
  anticipa el hash. No realizar push, PR, merge o despliegue ni iniciar L8-C2.

- **Validación final R1:** 45 dirigidas aprobadas (18 codecs y 27 sesión), 348 pruebas API
  aprobadas y ninguna fallida/omitida; diez regresiones nuevas frente a las 338 iniciales.
  TypeScript, contratos y fronteras correctos. Frontend compila con aviso previo >500 kB.
  git diff --check y revisión de archivos nuevos sin errores. No se ejecutó test:sql ni
  integración SQL real. Se revisan y consolidan los mismos nueve archivos autorizados;
  el identificador del commit se entrega tras registrarlo, sin inventarlo en este corte.


### L8-C2-R1 — Descriptor de parámetros seguro — 21/10/2026

- **Base:** rama feature/arquitectura-persistencia-pai y HEAD
  c59b3928ab8e977a7668d82626f4063e10cefb7d, Git limpio. Se registra el commit real
  del cierre L8-C1/R1; los relatos anteriores previos al commit se conservan como historia.
- **Diagnóstico previo L8-C2:** no se modificaron archivos al detectar tipos insuficientes
  en SqlStatement y conversiones inseguras del controlador. La autorización R1 permite
  ampliar únicamente el descriptor y sus validaciones, sin cambiar L2 o el ciclo de sesión.
- **Implementación:** nuevo parameters.ts con unión discriminada, metadatos length/precision/
  scale y validación runtime. Session reexporta los tipos y valida la copia antes del
  transporte; se comparó el cuerpo con HEAD y permanece idéntico salvo esa validación.
  No se cambian transacciones, SERIALIZABLE, commit/rollback, drenaje, fachada, concurrencia,
  errores o clasificación del commit. Se amplía solo la lista de fuentes permitidas.
- **Tipos:** varchar/nvarchar, GUID, datetime2, bit, bigint textual, decimal/numeric
  textual con precisión/escala, binary y varbinary. Se distinguen null, vacío y undefined;
  rechaza longitud/precisión/escala incompatibles, pérdidas por redondeo, propiedades ajenas
  y nombres ambiguos. El uso existente nvarchar sin longitud se conserva con max explícito.
- **Precisión:** el cast instalado de mssql 12.7.10 transforma decimal/numeric string
  mediante parseFloat; no existe enlace exacto demostrado. DecimalText y QuantityText
  siguen textuales. La barrera pura para el futuro transporte rechaza esos enlaces,
  incluidos null, sin usar conversiones flotantes en código de aplicación.
- **Binarios:** la rama instalada convierte null/undefined a buffer vacío y puede convertir
  Uint8Array como texto. La barrera rechaza binario null y prepara Buffer para valores no
  nulos; varbinary vacío permanece distinto. Las pruebas ejercitan la función pura instalada
  en VM y dobles; no cargan el binding nativo ni prueban SQL NULL en el motor.
- **Alcance:** no se implementa todavía transporte real, repositorios o configuración SQL.
  La futura implementación deberá invocar la barrera antes de enlazar. No se ejecuta SQL,
  escrituras, migraciones o cambios de permisos; no se instalan paquetes ni cambian MSAL,
  HTTP, memoria o L2. La intermitencia sigue pendiente. Sin commit, push, PR o despliegue.
- **Siguiente paso propuesto:** transporte aislado con tipos admitidos, rechazo explícito de
  rutas bloqueadas e integración optativa de solo lectura/rollback bajo autorización.
  Referencia: [L8C2_Transporte_ODBC_SQL.md](../../api/L8C2_Transporte_ODBC_SQL.md).

- **Validación R1 del descriptor:** 50 dirigidas y 371 pruebas API completas aprobadas,
  ninguna fallida/omitida; las 348 anteriores se conservan y se agregan 23. TypeScript,
  contratos y fronteras correctos. Frontend compila con aviso previo >500 kB.
  git diff --check y revisión de nuevos sin errores. Sin integración SQL real.
  Seis archivos pendientes del alcance, sin staging ni commit. Esperar revisión.

### L8-C2-R2 — Transporte ODBC aislado — 21/10/2026

- **Base preservada:** misma rama y HEAD c59b3928ab8e977a7668d82626f4063e10cefb7d;
  seis archivos R1 pendientes sin staging. Se agregan transporte, prueba con dobles
  e integración optativa. Se conservan los antecedentes anteriores como historia.
- **Implementación pendiente de validación:** LocalOdbcTransport usa puertos C1,
  SERIALIZABLE y barrera R1 antes de cualquier input. Perfil local fijo Windows,
  PAIPOC/pai_poc_dev, Shared Memory, integrada y ODBC 17; mssql 12.7.10 y
  msnodesqlv8 5.6.0 existentes. Carga nativa inyectada solo por prueba local optativa.
  No cambia el ciclo de sesión, codecs, L2, migraciones, MemoryUnitOfWork o HTTP.
- **Seguridad:** errores sanitizados y traza desactivada por defecto, lista positiva
  de campos/códigos técnicos; sin credenciales, cuentas, cadenas completas o errores
  originales en la salida. Decimal/numeric y binarios null siguen rechazados. No se
  considera demostrado el enlace varbinary vacío. Timeouts de 10000 ms sin cambios,
  sin reintentos automáticos. Identidad administrativa exclusivamente diagnóstica.
- **Dobles y regresión:** 28 nuevas, 96 dirigidas y 399 API completas aprobadas;
  TypeScript, contratos y fronteras correctos. Frontend compila con aviso previo
  >500 kB. Health carga con binding nativo bloqueado. Integración omitida por defecto.
- **SQL real, resultado NO satisfactorio:** conexión, SERIALIZABLE, dos consultas y
  rollback exitosos. Se verifican formatos/contenido nvarchar, GUID, datetime2 UTC,
  bit, bigint exacto y binarios de ocho bytes. Se observa @@DBTS como bytes, sin
  alcanzar su comprobación de codec ni probar una fila con rowversion real.
- **Bloqueo:** SQL_CODEC_INVALID en comprobación agrupada null-empty; no se aisló
  todavía si falla vacío varbinary o nvarchar null. SQL_CLOSE_FAILED adicional en
  observador de cierre, sin aislar cuál precondición falló. No se modifica C1 para
  acomodarlo. El cierre físico se intenta en finally; consulta independiente final
  confirma ONLINE, ocho tablas vacías, cero sesiones residuales e historial/huella
  originales coincidentes. Normalización 0/0 en la misma sesión queda pendiente.
- **Trazabilidad:** dos errores iniciales del ejecutor (flags incompatibles sqlcmd y
  JSON anidado) corregidos; un diagnóstico posterior añadió el nombre fijo de la
  comprobación fallida. No hay repetición posterior al bloqueo null/vacío, aumento
  de timeouts, escrituras, migraciones o cambios de motor/permisos. No hubo timeout
  observado que permita confirmar o descartar la intermitencia previa.
- **Siguiente decisión:** revisar diagnóstico acotado de null/vacío y cierre antes
  de autorizar corrección/cierre. No declarar L8-C2 completada. Sin commit, push,
  PR, merge o despliegue. Detalles en
  [L8C2_Transporte_ODBC_SQL.md](../../api/L8C2_Transporte_ODBC_SQL.md).

### L8-C2-R3/R4/R5 — Sincronización de correcciones y diagnóstico inicial

- R3 aisló la conversión Buffer(0) a SQL NULL en la ruta de enlace. Texto NULL y
  controles positivos correctos. También distinguió el estado capturado previo 0/0
  del XACT_STATE=1 evaluado dentro del SELECT. Pool físicamente cerrado y sin sesiones
  residuales; el error del observador se confundía con SQL_CLOSE_FAILED.
- R4 implementa el rechazo preventivo en la barrera ODBC parameters.ts y las pruebas
  correspondientes, sin cambiar el descriptor general, codecs ni sesión C1. La prueba
  de integración captura estado antes del SELECT y separa observación/cierre/asserts.
- R4: 124 dirigidas incluidas privacidad, 404 API completas aprobadas; TypeScript,
  contratos, fronteras y frontend correctos (aviso previo >500 kB). Cinco pruebas
  nuevas frente a 399. Resultado histórico ejecutado en R4, no repetido en R5.
- Integración R4 no completada: sqlcmd inicial falló tras 15016.2791 ms, antes de LOAD
  del transporte Node. Error público SQL_QUERY_FAILED; test exit 1. Código original
  del proceso y etapa interna no conservados por el catch; no confundir con fallo
  ODBC Node. Límites sin cambios: login 5 s, consulta 5 s, proceso externo 15 s y
  test 60 s. Coincidencia con watchdog externo no demuestra causa de bloqueo/login.
- R5 inicial: rama y HEAD esperados, nueve archivos pendientes, sin staging ni sqlcmd
  residual; servicio PAIPOC Running. Se autoriza diagnóstico de lectura acotado y
  actualización de estos dos documentos, sin cambios de producción o timeouts.
  Resultados SQL R5 pendientes al registrar este corte; no anticipar integridad.
- No cerrar L8-C2: integración R4 pendiente e intermitencia histórica sin causa
  confirmada. Sin SQL DML/DDL, migraciones, protocolos nuevos, dependencias, HTTP,
  commit, push, PR, merge o despliegue. Detalle en api/L8C2_Transporte_ODBC_SQL.md.

### L8-C2-R6/R7 — Diagnóstico de la sesión contada tras el cierre

- **R6 real:** verificaciones previas correctas; una única integración, sin reintento,
  llegó al snapshot final. Pasaron transporte Shared Memory, SERIALIZABLE, parámetros,
  texto NULL/vacío, binarios no vacíos, rechazo preventivo de vacíos, rollback, estado
  capturado 0/0 en la misma sesión, cierre nativo y liberación de los tres pools.
  El rechazo de binarios NULL corresponde a pruebas con dobles. ERR_ASSERTION a los
  257.2994 ms: sessions=1 frente al 0 inicial; ONLINE, ocho tablas vacías e historial
  coincidentes. Suite completa 404 es histórica de R4, no nueva ejecución R7.
- **Criterio original:** sys.dm_exec_sessions WHERE program_name=N'PAI-L8C2-Transport',
  ejecutado por sqlcmd después de los cierres. Sin filtro de host, login, base, PID,
  identidad de conexión, estado o ejecución; sin excluir @@SPID expresamente.
  La base de conexión pai_poc_dev no limita esta vista a esa base. La etiqueta fija
  puede coincidir con otros procesos; el contador no identifica el lease de origen.
- **R7 inicial (86.61 ms):** cero coincidencias de transporte. Solo el observador SQLCMD,
  SPID 64, running, una lectura activa, Shared Memory, cero transacciones abiertas o
  asociadas, bloqueos y esperas. Login 2026-10-21T16:42:05.687 (hora reportada SQL).
- **R7 única posterior (39.41 ms):** también cero coincidencias. Solo otro observador
  SQLCMD, reutilizando SPID 64 con login 16:42:05.767 y otra conexión física. Se usaron
  tokens sanitizados de conexión, sin registrar host real, cuentas o login personal.
  No confundir reutilización del SPID con persistencia de la conexión anterior.
- **Atribución:** sesiones actuales B (observador). Sesión contada en R6 D (sin prueba
  de pertenencia): no se retuvieron session_id/login_time/connection_id originales.
  No se observa ya ninguna coincidencia; no se conoce el momento de desaparición ni
  se demuestra fuga, causa en el observador, pooling o retardo. Cierre informado por
  cliente y visibilidad DMV no son el mismo evento. Sin transacciones inesperadas.
- **Integridad final R7 (86.44 ms):** ONLINE, ocho recuentos individuales cero,
  0001_initial única, hashes y huella registrados coincidentes. No se ejecutaron
  verificadores ni recalculó la huella completa del catálogo actual. Cero procesos
  sqlcmd al finalizar. Sin escrituras, mantenimiento o intervención de sesiones.
- **Recomendación no implementada:** instrumentar la prueba para conservar identidad
  técnica de cada lease y del observador; correlacionar session_id + login_time +
  connection_id con detalle sanitizado si hay coincidencias. No debilitar el criterio,
  introducir sleeps o reintentos, ni asumir que excluir @@SPID soluciona este caso.
- Solo se actualizan api/L8C2_Transporte_ODBC_SQL.md y este maestro. Se conserva el
  historial anterior; se homogeneizan sus saltos de línea CRLF en el working tree sin
  reescribir contenidos históricos. Sin modificar código/pruebas o repetir integración.
  No cerrar L8-C2. Intermitencia histórica sin causa confirmada; sin commit/push/PR/merge.

### L8-C2-R8-A — Instrumentación de conexiones — 22/10/2026

- Solo pruebas y documentación; no cambian odbc.ts, parameters.ts, codecs, sesión C1,
  L2, migraciones, dependencias, timeouts, aislamiento o composición HTTP. La captura
  es viable con Request(transaction) en una subclase exclusiva de la prueba, después
  del begin real. No exige cambios del contrato o transporte de producción.
- Nuevos tests/helpers/sql-connection-observer.mjs y sql-connection-observer.test.mjs;
  integración optativa modificada para instrumentar el pool de lectura y los dos
  pools de rechazo de vacíos. Registro BEGIN/BEFORE_CLOSE con identidad compuesta,
  estados, contadores y timestamp UTC observado en SQL; login_time conserva su
  representación de servidor sin afirmar UTC. Falta de GUID/login => no identificable.
- Se reemplaza el contador amplio por program_name por consultas parametrizadas de
  session_id + login_time + connection_id, excluyendo @@SPID. Observador independiente
  efímero con cierre garantizado, sin fallback por host/login/programa, esperas o
  reintentos. Su conexión nunca se usa como identidad del transporte. Cambios de
  conexión entre begin y close impiden afirmar que se observó el mismo lease.
- Clasificaciones: error de observación, identidad incompleta, conexión todavía
  visible, transacción abierta y fallo nativo de cierre. Visibilidad inactiva no se
  llama transacción abierta, pero sigue fallando la prueba: no se relaja el criterio.
  La observación fallida no impide close ni se confunde con su fallo. Transacción
  inesperada correlacionada detiene las consultas posteriores y limpia el observador.
- Evidencia pública por lista positiva: SID/loginTime técnicos, huella abreviada de
  conexión, etapa, instante, estado, contadores y resultado del cierre. GUID completo
  solo en memoria; no se imprime SQL, host, cuentas, credenciales, errores crudos o
  stacks. Para otras sesiones XACT_STATE no se inventa: null con contadores DMV.
- 25 pruebas nuevas con dobles; 149 dirigidas y 429 API completas aprobadas (404+25),
  cero fallidas/omitidas. TypeScript, contratos y fronteras correctos. Frontend compila
  con aviso previo >500 kB; sintaxis de integración comprobada sin ejecutarla.
- Ninguna consulta SQL real, sqlcmd, modificación de servicio, permisos o servidor,
  integración o commit en R8-A. Quedan pendientes formatos/visibilidad DMV reales,
  correlación entre procesos, coste de instrumentar y cierre físico del observador.
  Se detecta identidad ausente/ambigua y no se inventa una sustituta. Las conexiones
  internas transitorias del driver anteriores al lease no quedan atribuidas por esta
  captura. Permisos de diagnóstico no definen permisos funcionales de la API.
- R7 observó SPID 64 reutilizado con distintos logins técnicos/conexiones; R6 solo
  conservó recuento 1. La nueva instrumentación no atribuye retroactivamente esa
  sesión. Intermitencia histórica sin causa confirmada. L8-C2 sigue abierta.
- Antes de R8-B: revisar diff y regresión, comprobar integridad/precondiciones y
  permisos diagnósticos existentes, y autorizar expresamente integración local de
  lectura/rollback. Detenerse ante identidad incierta, error o transacción inesperada;
  no reintentar ni cambiar código/configuración para forzar aprobación.

### L8-C2-R8-B/R9 — Aislamiento del timeout sqlcmd — 22/10/2026

- R8-B: once archivos pendientes sin staging y servicio Running. Primer precontrol
  DATABASE_CATALOG_INTEGRITY falló a los 15010.64 ms, ETIMEDOUT, watchdog de proceso
  15000 ms, exitCode null. No hubo respuesta SQL confirmada. No se llegaron a consultar
  permisos/metadatos DMV ni a cargar el driver del transporte: integración R8-B NO
  ejecutada. Conexión frente a consulta internas indeterminadas, sin atribuirlo a ODBC.
- R9: ejecutor temporal externo eliminado al finalizar, spawn asíncrono con marcadores
  sanitizados de inicio, respuesta SQL validada, exit y cierre de streams. Cada etapa
  una sola vez; sin reintentos o esperas. Límites conservados: login 5 s, consulta 5 s,
  proceso 15 s. A=-? local; B=SELECT 1 en master mediante lpc; C–E=pai_poc_dev.
- Resultados R9: A 39.19 ms; B 50.80 ms; C 51.12 ms; D ONLINE 56.28 ms; E consulta
  original de integridad 536.20 ms. Todas salida 0, señal/código técnico null, sin
  stderr. B–E con respuesta SQL validada. E respuesta a los 535.55 ms y exit a los
  535.79 ms; duraciones incluyen arranque/login/transferencia/validación, no SQL puro.
- Cinco etapas completadas, sin fallo nuevo. La consulta E se reconstruye del literal
  R8-B registrado y del mismo bloque de serialización R1, no se simplifica. SHA-256
  R9: 48f975450bdc41852ca2559a16e752dfeca2e1d617dc04b7efd5d915feff5cad.
  El temporal R8-B y un hash previo de consulta no se conservaron; no se afirma una
  comparación de hashes retroactiva inexistente. No se ejecutó el verificador completo.
- Integridad R9: ONLINE, ocho tablas con cero filas, 0001_initial única, hashes de
  historial y archivos originales coincidentes; huella actual recalculada con el
  algoritmo original coincide con el historial. Cero procesos sqlcmd residuales.
  R9 no valida identidades de transporte ni ejecuta integración ODBC.
- La consulta de integridad lee y ordena varios catálogos, serializa JSON, calcula
  SHA2_256 y hace ocho recuentos. Permisos, bloqueo o carga son riesgos posibles,
  no causas medidas del intento anterior. Ninguna ejecución satisfactoria aislada
  demuestra resuelta la intermitencia. No hay prueba para alterar consulta/timeouts.
- Propuesta no implementada: versionar por separado el diagnóstico local con marcadores
  seguros y preservar code/exitCode/signal en vez de perderlos en un error genérico.
  Requiere revisión antes de modificar scripts/pruebas versionados. R8-B pendiente de
  revisión/autorización posterior. L8-C2 sigue abierta; 429 tests es el resultado
  histórico R8-A, no una nueva suite ejecutada en R9.
- Solo se actualizan api/L8C2_Transporte_ODBC_SQL.md y este maestro. Sin modificar
  producción, pruebas, permisos, servidor, migraciones, paquetes, HTTP o timeouts.
  Sin commit, push, PR, merge ni despliegue. Intermitencia histórica sin causa confirmada.

### L8-C2-R10-A — Ejecutor local externo y pruebas sintéticas — 22/10/2026

- Ubicación: %TEMP%\pai-sqlcmd-r10a-20261022-a0ea5060\sqlcmd-diagnostic.mjs,
  con self-test.mjs, synthetic-child.mjs, synthetic-evidence.json y README.txt.
  Carpeta conservada para revisión/R10-B, fuera de Git y sujeta a limpieza de TEMP.
  SHA-256 del ejecutor: C03D73131641453E5079013F429C30DA9113C2B79598F67FEF1FE7579DC28695.
- Captura inicio/spawn, primera salida por stream, respuesta validada, exit/close,
  duración, exitCode, señal y código controlado. Salida recibida no equivale a salida
  validada, y datos posteriores inválidos impiden éxito final. Solo evidencia positiva
  por lista permitida; errores originales y buffers no se serializan ni persisten.
- Límites sin cambios: conexión 5 s, consulta 5 s, watchdog 15000 ms; 32 KiB por stream.
  Pipes se drenan incluso al truncar. spawn sin shell, proceso oculto; timeout/cancelación
  solicita SIGTERM y espera cierre del hijo directo. No se afirma limpieza de nietos.
- Se preparan CONNECTED/QUERY_STARTED/QUERY_COMPLETED mediante mensajes SQL severidad
  cero NOWAIT, sin log/escrituras. Solo simulados con Node: nada se ejecutó en SQL.
  El buffering puede retrasar u ocultar marcadores; ausencia no identifica una fase.
  Marcas de tiempo del cliente no representan el reloj de ejecución del servidor.
- 13 pruebas temporales aprobadas: éxito, exit 7, timeout real 15 s, señal, salida
  parcial/ausente, ENOENT previo, privacidad con valores ficticios, exceso de captura,
  marcador contaminado, basura posterior y excepción de validación/eventos. Watchdog
  15019.47 ms, ETIMEDOUT/SIGTERM; hijo terminado. Cancelación 11.74 ms/SIGTERM.
  Limpieza comprobada para los hijos creados; cero procesos sqlcmd al finalizar.
- No se ejecutó SQLCMD.EXE, SQL real, integración R8-B o R10-B. No se cambiaron código,
  pruebas versionadas, producción, ODBC, SQL Server, permisos, migraciones, consultas,
  timeouts o dependencias. Solo estos dos documentos en el repositorio. Las 429 API
  corresponden a R8-A, no se agregan las pruebas externas a la suite del proyecto.
- R10-B: requiere revisar/hash del ejecutor, cuerpo readonly y validador, y autorización
  explícita. El módulo no ejecuta SQL al importarse; localReadOnly es una declaración,
  no un parser de seguridad. El batch temporal agregará mensajes sin alterar archivos
  SQL versionados. No versionar el ejecutor sin una propuesta aprobada.
- Intermitencia histórica sin causa confirmada. L8-C2 abierta. Sin commit/push/PR/merge
  o despliegue. Detalle de límites/evidencia en api/L8C2_Transporte_ODBC_SQL.md.

## L8-C2-R10-B2 — Endurecimiento temporal de sqlcmd (22/10/2026)

Rama y HEAD confirmados: feature/arquitectura-persistencia-pai,
c59b3928ab8e977a7668d82626f4063e10cefb7d. Once archivos pendientes sin staging.
R10-B1 fue NO APTO; esta intervención implementa correcciones y pruebas sintéticas,
no ejecuta sqlcmd, SQL real, R8-B ni integración ODBC y no modifica SQL Server.

### Preservación y consulta exacta

Se verificaron los cinco SHA-256 de R10-B1 y se conservaron copias íntegras en
%TEMP%\pai-sqlcmd-r10b1-original-20261022-a0ea5060. Trabajo temporal en
%TEMP%\pai-sqlcmd-r10a-20261022-a0ea5060; cambios registrados en changes-r10b2.patch,
con rutas privadas sustituidas antes de escribir el archivo. Nada de ello se incorpora a Git.
La consulta DATABASE_CATALOG_INTEGRITY se recuperó del comando histórico R9
(registro local, línea 5566), incorporando exactamente el bloque del verificador R1.
Se confirmó identidad de los 4585 bytes UTF-8 mediante SHA-256:
48f975450bdc41852ca2559a16e752dfeca2e1d617dc04b7efd5d915feff5cad.
Se conserva como integrity-original.sql, sin cambiar columnas o serialización.

Revisión manual de todas sus expresiones: solo lecturas sys.*, SchemaMigrations,
COUNT/COUNT_BIG de las ocho tablas, funciones integradas de metadatos/conversión/hash,
JSON y variables locales; SET NOCOUNT ON afecta únicamente a la sesión. No hay
SQL dinámico, procedimientos, funciones de usuario, servidores vinculados, comandos
sqlcmd, tablas temporales ni DML/DDL. No se ejecuta el verificador R1 completo.
El wrapper separado añade mensajes RAISERROR severidad 0 NOWAIT y una variable
local DB_NAME para comprobar la base, dato que no existe en el JSON histórico.
Cuerpo y wrapper se fijan por hashes; se rechaza SQL arbitrario del llamador.
Esta revisión estática no equivale a ejecución satisfactoria en el motor.

### Controles implementados

- Binario absoluto SQLCMD.EXE ODBC 170, versión inspeccionada 16.0.1000.6 y hash
  fijado. Recursos instalados SQLCMD.rll confirman -X[1] y -x, sin ejecutar -?.
  Se emplean -X1 y -x. Sin shell, windowsHide:true y sin búsqueda por PATH.
- Entorno explícito de spawn: SystemRoot, WINDIR y SystemDrive. No se heredan
  SQLCMDINI, SQLCMD*, OSQL*, NODE_OPTIONS, credenciales o ajustes de conexión.
  La prueba con SQLCMDINI sintética en el padre confirma su exclusión en el hijo.
  Windows puede añadir variables estándar de perfil/PATH al proceso: se observó
  con Node sin conservar valores; no se garantiza ausencia de todas esas variables.
- Validación previa de ejecutable, argumentos, AbortSignal, callbacks y captura.
  Los callbacks son síncronos/de confianza; una promesa devuelta se rechaza y su
  rechazo se consume sin publicar errores originales. No se aísla código malicioso.
- Categorías diferenciadas: PROCESS_START_FAILED, PROCESS_RUNTIME_FAILED,
  EXTERNAL_TIMEOUT, PROCESS_TERMINATION_FAILED, SQL_ERROR_RECOGNIZED, EXIT_NONZERO,
  RESPONSE_INCOMPLETE, RESPONSE_INVALID y OBSERVER_FAILED. Códigos técnicos
  limitados por listas positivas; no se conservan mensajes/stacks del controlador.
- El timeout externo conserva su causa aunque falle la limpieza. Se distinguen
  solicitud, aceptación de terminación, exit observado y cierre de streams.
  Sin confirmación al vencer el watchdog se devuelve evidencia de cierre no
  confirmado en vez de esperar indefinidamente. No se declara limpio ese proceso.
- Solo se solicita terminar al hijo directo; no se incorpora terminación forzada
  de descendientes. Un fallo de kill no demuestra que el proceso haya finalizado.
  El límite requiere progreso del event loop y callbacks acotados de confianza.
- Se conservan 5/5/15 segundos y 32768 bytes por stream; cero reintentos SQL.

### Validador y procedencia

references.json procede de api/migrations/manifest.json, del verificador R1 y de
la evidencia documentada R9. Se fijan hashes de referencias, cuerpo, wrapper y
binario; modificar archivos/pins sigue requiriendo revisión de un inventario externo.
El validador exige estructura completa y campos exactos, ONLINE, base pai_poc_dev
confirmada por el wrapper, ocho nombres de tablas distintos, cero filas, una sola
migración 0001_initial y hashes históricos exactos de up/verify/down:

- up: 29634f596d609ea6b031ed50f1641180d4dd0f2d6fd40ff3357e60a184b1d35f
- verify: f78cd96c0f31f1b04d34e1b453d483a4433557c7651e41ec95be9faaef2bf9d5
- down: c059d2b65bd06aabb94826d04b0a54c9aa0223e074b6a65b93615bea0acb153e
- catálogo registrado y recalculado:
  822fb17b1d66a55e97217c30829d045b03de808d890972078f35f45516764720

Se rechazan datos omitidos/extra, duplicados (incluidas claves JSON escapadas),
JSON parcial/concatenado, tablas desconocidas, hashes incorrectos y recuentos
no numéricos, nulos o distintos de cero. ExitCode 0 no sustituye esa validación.
No se aceptan valores esperados ni validadores SQL suministrados por el llamador.

### Pruebas reales de esta intervención, exclusivamente sintéticas

Resultado final: 65 pruebas aprobadas, cero fallidas, sin omisiones; 15953.07 ms.
El fixture del watchdog ejercitó el límite real de 15000 ms (caso 15013.59 ms), no
un timeout SQL. Se cubren valores completos/incorrectos por pipes Node, privacidad,
fallo de arranque/runtime/observador, promesas no admitidas, señales, captura,
fallo de terminación y ausencia de close con dobles. No se prueban árboles de hijos.
Las primeras ejecuciones detectaron una comprobación incompatible con la ruta
canónica de Node y una aserción que confundía entorno enviado con variables
adicionales de Windows. Ambas se corrigieron sin eliminar los controles de seguridad.
La evidencia final conserva solo campos técnicos sanitizados; los valores de
identidad/ruta/contraseña de fixtures son ficticios y permanecen fuera de Git.

La suite API de 429 es histórica, NO se repitió ni se añadieron pruebas versionadas.
Solo se actualizan este documento y el maestro; producción, HTTP, codecs, sesión,
pruebas versionadas, migraciones y dependencias conservan sus archivos iniciales.

### Dictamen y límites

APTO para una nueva auditoría estática del conjunto temporal; no es aprobación
para ejecutar SQL real. El manifiesto temporal sha256.json identifica todos los
otros archivos definitivos y su propia huella se entrega por separado.
Antes de cualquier futura ejecución hay que reauditar SQL/wrapper/validador, verificar
hashes y obtener autorización explícita. Los hashes no son firmas ni protegen contra
un escritor que cambie también el código y los pins (riesgo TOCTOU).
La compatibilidad efectiva de salida SQL del nuevo wrapper, conectividad e integridad
actual de la base NO se comprobaron en R10-B2. Intermitencia histórica sin causa
confirmada. L8-C2 sigue abierta. Sin commit, push, PR, merge ni despliegue.

Comprobación adicional final: un artefacto local ausente produce error controlado
sin stack/ruta privada; prueba con copia sintética aislada. Total definitivo: 65/65.

## L8-C2-R10-B4 — Cierre de tres brechas del diagnóstico temporal (22/10/2026)

Rama/HEAD confirmados: feature/arquitectura-persistencia-pai,
c59b3928ab8e977a7668d82626f4063e10cefb7d. Once archivos pendientes sin staging.
Se verificaron los trece archivos contra el manifiesto R10-B2/R10-B3, cuya huella
es e4a5609b156d3073060fea2347176759f39cbc18226efa08a8398164607cb793.
Copia íntegra preservada fuera de Git en
%TEMP%\pai-sqlcmd-r10b3-original-20261022-a0ea5060. Ninguna evidencia histórica
se pierde: el manifiesto/evidencia anteriores están en ese respaldo; audit-summary.json
y changes-r10b2.patch se mantienen como antecedentes. El inventario actual se renueva
al finalizar y las diferencias quedan en changes-r10b4.patch, con rutas sanitizadas.

### Hallazgos R10-B3 y correcciones

1. Ruta SQL alternativa: createProcessRunner estaba exportado y permitía seleccionar
   kind sqlcmd, argumentos y validador. El motor del ciclo de vida pasa a ser privado
   y compartido. La utilidad exportada solo admite Node actual y la ruta exacta del
   fixture autorizado, validado por hash, con modos enumerados y dos argumentos.
   Se rechazan ejecutables ajenos, scripts distintos, -e, argumentos extra y kind.
   runSqlcmd es la única ruta SQL; mantiene destino/argumentos/cuerpo/referencias y
   validador fijos. prepareSqlcmd solo prepara datos. Los dobles son código local de
   confianza, no un sandbox contra JavaScript malicioso con privilegios del usuario.
2. Marcadores insuficientes: protocol.mjs exige exactamente una aparición global de
   CONNECTED, DATABASE de pai_poc_dev, QUERY_STARTED y QUERY_COMPLETED. Se conserva
   el orden definido por el wrapper dentro de cada canal (subsecuencia), sin suponer
   orden global de recepción stdout/stderr. En stdout se respeta la posición del JSON
   respecto a los marcadores de inicio/fin. Duplicados no se deduplican silenciosamente;
   marcadores desconocidos, contradictorios, alterados, sin terminador y secuencias
   inválidas impiden éxito. La ausencia sin otra corrupción es evidencia insuficiente,
   nunca una conclusión automática sobre fallo de login/conexión.
3. stderr no validado: gramática explícita limitada a líneas exactas de marcadores,
   terminadas en LF/CRLF, y líneas vacías. Cualquier contenido residual, encabezado,
   prefijo no autorizado, error desconocido o truncamiento impide SUCCESS. No se
   añaden excepciones para una salida de sqlcmd que todavía no se ha observado.
   Los errores SQL reconocidos pueden clasificarse como fallo con código permitido;
   no por ello se aceptan como salida válida. Nunca se persiste su mensaje original.

SUCCESS exige conjuntamente protocolo válido, JSON completo validado, exitCode 0,
sin truncamiento, exit observado y streams cerrados. La validación de integridad
conserva los mismos hashes, catálogo, ocho tablas vacías y migración 0001_initial.
No se cambia integrity.mjs ni references.json. El cuerpo de 4585 bytes y el wrapper
siguen intactos; SHA-256 del SQL original:
48f975450bdc41852ca2559a16e752dfeca2e1d617dc04b7efd5d915feff5cad.

### Validaciones efectivamente ejecutadas

88 pruebas sintéticas aprobadas, 0 fallidas: las 65 anteriores y 23 nuevas.
La prueba de privacidad de stderr contaminado ahora exige rechazo conservando
la comprobación de sanitización; no se elimina su intención original.
Cobertura nueva: kind SQL, binario SQL/ajeno, otro script, eval, argumentos extra,
modo no autorizado, cambio de validador, tres marcadores ausentes, repetidos,
desconocidos, contradictorios, fuera de orden, stderr residual/error desconocido,
stdout válido con stderr inválido, marcador sin terminador, cola parcial y truncamiento.
También pasa un protocolo válido repartido entre pipes; siguen aprobando los casos
anteriores de timeout parcial, limpieza de recursos y cierre no confirmado del hijo.
Duración de la suite: 16749.38 ms; watchdog sintético real: 15012.85 ms.
No se alteran los límites 5/5/15 ni la captura de 32768 bytes; cero reintentos SQL.
La suite API de 429 pruebas es histórica y no se repite en esta intervención.

Sintaxis JavaScript y evidencia sanitizada se comprueban al finalizar. El resultado
actual está en audit-summary-r10b4.json; el manifiesto sha256.json incluye todos los
otros archivos temporales definitivos y su propia huella se informa por separado.
No se incorporan estos artefactos a Git. Solo se actualizan los dos documentos
permitidos; los otros nueve archivos pendientes deben conservar sus hashes iniciales.

### Límites y dictamen preliminar

APTO para auditoría estática final, no para ejecución SQL automática. No se ejecutaron
sqlcmd, SQL real, R8-B o integración ODBC. El formato real de encabezados/prefijos y
marcadores de sqlcmd sigue pendiente; la política es rechazar, no inventar tolerancias.
No se garantiza terminación de árboles arbitrarios de descendientes. Si el cierre
no se confirma, la evidencia no declara recursos liberados. Los callbacks son de
confianza y deben permitir progreso del event loop. Persisten el riesgo TOCTOU y la
necesidad de revalidar hashes inmediatamente antes de una futura ejecución autorizada.
Intermitencia histórica sin causa confirmada. L8-C2 abierta. Sin cambios de servidor,
permisos, migraciones, producción, pruebas versionadas, dependencias o HTTP.
Sin commit, push, PR, merge ni despliegue.

## L8-C2-R10-C — Primera ejecución real del diagnóstico auditado (22/10/2026)

Resultado: SUCCESS en una sola invocación de runSqlcmd(), sin reintentos.
Rama feature/arquitectura-persistencia-pai y HEAD
c59b3928ab8e977a7668d82626f4063e10cefb7d confirmados; once archivos pendientes
sin staging. Servicio MSSQL$PAIPOC Running y cero procesos sqlcmd antes de ejecutar.
Los diecisiete archivos temporales coinciden con el manifiesto auditado R10-B4:
3702e14c8f961a517803fea55704cc34fce70deadeb3ac58f08daf733fe3b9b3.
El ejecutable conserva SHA-256
7220b526ab97b0a5b30ed7b09c497ab7fad39141090f8801d68691c38ff248da.
Todas las precondiciones se comprobaron antes de la única consulta, sin SQL preliminar.

### Ejecución y evidencia observada

Se utilizó exclusivamente runSqlcmd() del conjunto auditado, con destino configurado
lpc:.\PAIPOC, base pai_poc_dev y autenticación Windows integrada (-E). No se usaron
comandos SQL alternativos. Cuerpo DATABASE_CATALOG_INTEGRITY y wrapper aprobados,
con límites 5 s conexión, 5 s consulta y 15000 ms watchdog, sin cambios.
El importador local externo volvió a verificar hashes antes de cargar el ejecutor y
utilizó un archivo de inicio de creación exclusiva para evitar repetirlo por accidente.
Se persistieron únicamente eventos/resultados por lista positiva, nunca stdout/stderr
crudos, SQL de respuesta, mensajes originales, stacks, identidades o conexiones.

| Evidencia | Tiempo observado |
| --- | --- |
| Inicio de medición UTC | 2026-10-22T16:42:59.720Z |
| Proceso iniciado | 7.32 ms |
| Primera salida recibida | 694.55 ms |
| CONNECTED reconocido | 695.23 ms |
| DATABASE de pai_poc_dev reconocido | 695.26 ms |
| QUERY_STARTED reconocido | 695.28 ms |
| QUERY_COMPLETED reconocido | 695.32 ms |
| Respuesta SQL validada | 696.03 ms |
| Salida del proceso observada | 700.22 ms |
| Cierre de streams observado | 700.65 ms |
| Fin UTC / duración total | 2026-10-22T16:43:00.420Z / 700.70 ms |

ExitCode 0, señal null, código técnico null, clasificación SUCCESS y sin error de
limpieza. directChildExited=true y streamsClosed=true. No se solicitó terminación.
stdout observado y stderr no observado; sin truncamiento ni fallo del observador.
Los tiempos de marcadores son de recepción/reconocimiento en Node, no tiempos del
reloj SQL ni duración pura de cada etapa del servidor. Que aparezcan casi juntos
no demuestra que arranque, login o ejecución duraran esos intervalos individuales.

### Integridad confirmada por el validador en esa lectura

La respuesta completa y el marcador de base superaron validateIntegrity y el protocolo:
pai_poc_dev, ONLINE, exactamente ocho tablas funcionales con cero registros, una sola
migración 0001_initial, hashes históricos up/verify/down exactos y huella actual del
catálogo recalculada coincidente con el historial y las referencias aprobadas.
La huella de catálogo validada es
822fb17b1d66a55e97217c30829d045b03de808d890972078f35f45516764720.
No se conservaron las filas JSON crudas: estas conclusiones proceden del validador fijo
que solo permite SUCCESS si cumplen todos sus criterios. No hubo consultas posteriores
para volver a contar filas o inspeccionar sesiones SQL.

### Comprobaciones posteriores y alcance

Cero procesos sqlcmd residuales. Los diecisiete archivos auditados y el binario
conservan sus hashes. Antes de actualizar documentación se verificó que los once
archivos pendientes del repositorio conservaban exactamente sus hashes previos a la
invocación. Después se modifican exclusivamente este documento y el maestro.
Sin staging; git diff --check correcto. Sin cambios de código, pruebas versionadas,
migraciones, configuración SQL, permisos o dependencias. Sin consultas adicionales.

Evidencia temporal separada, fuera de Git y del directorio auditado:
%TEMP%\pai-sqlcmd-r10c-20261022-a0ea5060\execution-evidence.json y
post-execution-checks.json. El conjunto auditado de R10-B4 no se modifica ni se
regenera su manifiesto. No se ejecutan pruebas sintéticas ni se repite la suite API.
Las 88 pruebas sintéticas corresponden al cierre anterior, no a una nueva ejecución.

R10-C valida satisfactoriamente esta muestra de sqlcmd y su comprobación de integridad;
NO demuestra resuelta la intermitencia histórica ni valida msnodesqlv8/mssql desde Node.
No se ejecutó integración ODBC ni R8-B. La ausencia de procesos sqlcmd no equivale a
una nueva verificación DMV de sesiones físicas, que no estaba autorizada aquí.

Recomendación: solicitar autorización separada para retomar R8-B con sus precondiciones
revalidadas y una sola ejecución de la integración existente de lectura, observando
parametrización, transacción/rollback, identidad de leases y cierre. Ante un fallo,
detenerse sin reintentos ni cambios especulativos o atribuciones automáticas.
L8-C2 permanece abierta. Intermitencia histórica sin causa confirmada.
Sin commit, push, PR, merge ni despliegue.

## L8-C2-R8-B — Integración ODBC real: clase B, no aprobada (22/10/2026)

Resultado global: FAILED, clase B (CONNECTION_STILL_VISIBLE), una sola ejecución de
api/tests/integration/sql-transport.test.mjs; exitCode 1, 0 aprobadas y 1 fallida.
Duración del proceso de prueba: 367.35 ms. Sin reintentos, cambios para forzar éxito
ni consultas SQL después del fallo. Última etapa demostrada: observación POST_CLOSE.
L8-C2 no se cierra.

### Precondiciones y observador

Rama feature/arquitectura-persistencia-pai, HEAD
c59b3928ab8e977a7668d82626f4063e10cefb7d, once archivos pendientes sin staging,
git diff --check correcto y servicio MSSQL$PAIPOC Running. Los nueve archivos de
implementación/pruebas pendientes conservaban los hashes de R10-C. La evidencia
R10-C se verificó por hash y se utilizó como antecedente, no como garantía futura.
No se repitió DATABASE_CATALOG_INTEGRITY ni el cálculo completo del catálogo.
La prueba existente sí ejecutó su snapshot reducido de lectura inicial; el snapshot
reducido final no llegó a ejecutarse por el fallo del observador.

Se compiló la API con TypeScript, contratos y fronteras correctos (npm --prefix api
run build), sin cambiar fuentes. La comprobación previa del observador utilizó
una conexión ODBC efímera de lectura con la configuración local existente y confirmó
VIEW SERVER PERFORMANCE STATE y VIEW SERVER STATE. Se leyeron correctamente
sys.dm_exec_sessions, sys.dm_exec_connections, sys.dm_exec_requests y la dependencia
sys.dm_tran_session_transactions. session_id, login_time y connection_id disponibles
y completos; cero transacciones de usuario en esa lectura. Pool de precomprobación
cerrado. No se concedieron permisos ni se publicaron cuentas o GUID completos.

### Resultado funcional confirmado antes del fallo

- Conexión Shared Memory y autenticación Windows comprobadas por las aserciones del
  test. Dentro de la transacción: @@TRANCOUNT=1, XACT_STATE()=1 y aislamiento 4
  (SERIALIZABLE). Base pai_poc_dev.
- Parámetros y codecs comprobados: nvarchar con Unicode sintético, uniqueidentifier,
  datetime2(3), bit, bigint máximo como texto exacto, binary/varbinary no vacíos,
  binario corto y rowversion. NULL textual y cadena vacía se conservaron distintos.
- Ambas QUERY principales, ROLLBACK y CLOSE tuvieron trazas ok. Conexión principal
  24.43 ms, BEGIN 21.76 ms, consultas 6.92/7.93 ms, ROLLBACK 1.28 ms, CLOSE 2.34 ms.
- Los dos casos negativos binary/varbinary vacíos superaron las aserciones de rechazo
  antes de request.input() y query(): cero llamadas. Cada caso usó su propio lease
  rollback-only y pasó assertLeaseClean, igual que el principal.
- Los tres leases confirmaron invocación y resolución de cierre nativo y pool local
  cerrado. Las comprobaciones previas a close verificaron cero transacciones,
  XACT_STATE()=0, cero transacciones de usuario y ningún préstamo pendiente.
- Esto no se presenta como integración aprobada: la comprobación de ausencia de
  identidades después de close falló en el tercer lease.

### Identidades sanitizadas y correlación exacta

login_time se conserva en hora local del servidor, sin etiquetarlo como UTC.
connection_id completo solo se utilizó en memoria y en parámetros de correlación;
la salida pública contiene una huella SHA-256 abreviada a 16 caracteres.

| Lease | session_id | login_time | Huella abreviada | close invocado/resuelto | Correlación posterior |
| --- | ---: | --- | --- | --- | --- |
| 1 principal | 67 | 2026-10-22T11:53:54.563 | a3e3294ab7d8442c | sí/sí | Sin identidad coincidente visible |
| 2 binary vacío | 67 | 2026-10-22T11:53:54.607 | a3e3294ab7d8442c | sí/sí | Sin identidad coincidente visible |
| 3 varbinary vacío | 67 | 2026-10-22T11:53:54.613 | a3e3294ab7d8442c | sí/sí | CONNECTION_STILL_VISIBLE |

Observador independiente: session_id 68, login_time 2026-10-22T11:53:54.617,
huella a0fb48d620ebceea. Se excluyó al propio observador de las correlaciones.
No se usó program_name como identidad ni se asumieron tres conexiones físicas
independientes. Coinciden SID y huella entre leases, pero login_time difiere;
la correlación usó la identidad compuesta completa, no solo SID o huella pública.

La lectura POST_CLOSE del tercer lease, observada a las 2026-10-22T16:53:54.627Z,
conservaba exactamente session_id/login_time/connection_id capturados. Estado sleeping,
transactionCount=0, activeUserTransactions=0, activeRequests=0, blockedRequests=0 y
waitingRequests=0. transactionState es null en esta consulta por diseño: no se inventa
un XACT_STATE() de otra sesión. Clasificación global B, nunca A/SUCCESS.
La identidad estaba visible en esa observación, sin una transacción activa detectada;
no demuestra una fuga permanente. Tampoco se atribuye automáticamente a ODBC.
El cierre del observador concluyó antes de devolver el resultado a la prueba.

### Detención, persistencia y evidencia

La prueba lanzó CONNECTION_STILL_VISIBLE al evaluar los resultados del observador.
No ejecutó el snapshot final ni el mensaje final de éxito. No hubo timeout.
El snapshot inicial reducido había confirmado ONLINE, ocho tablas y cero registros,
además de la migración esperada; R10-C es el antecedente de integridad completa.
El flujo ejecutado utiliza SELECT y rollback, sin DML/DDL, pero NO se afirma una
comprobación posterior de cero filas o historial inalterado que no se ejecutó.
No se consultaron nuevamente las sesiones ni se repitió la integración tras fallar.

Evidencia fuera de Git:
%TEMP%\pai-r8b-20261022-final-a0ea5060\observer-precheck.json,
integration-evidence.json y result-summary.json. El ejecutor externo lanzó una sola
vez el archivo original con --test y opt-in local; filtró TAP en memoria por lista
positiva antes de conservar resultados. No se guardaron salidas crudas, mensajes
originales, stacks, cuentas Windows, hostnames, credenciales o GUID completos.
El registro de códigos TAP no añadió código, pero la categoría está demostrada
explícitamente en el resultado estructurado del tercer lease y en el flujo del test.

Tras finalizar, cero procesos Node de integración y cero procesos sqlcmd detectados.
Esto no constituye una nueva comprobación DMV ni demuestra cuándo desapareció la
identidad SQL observada. Antes de documentar se verificó que los once archivos
pendientes conservaban sus hashes previos. Solo se actualizan este documento y el
maestro; sin staging ni cambios de implementación, pruebas, timeouts o dependencias.

### Riesgos y recomendación

No cerrar L8-C2. Solicitar una etapa posterior de diagnóstico de lectura, sin repetir
la integración automáticamente, para distinguir visibilidad transitoria/pooling de
persistencia de la identidad observada. Cualquier observación debe conservar el filtro
compuesto exacto y separar sesión visible, solicitud activa y transacción abierta.
No debilitar aserciones, modificar pool/driver/protocolos ni introducir esperas o
reintentos para obtener éxito. La causa de esta visibilidad y de la intermitencia
histórica no está confirmada. Sin commit, push, PR, merge ni despliegue.

## L8-C2-R11-A — Identidad no correlacionable y revisión de pooling (22/10/2026)

Clasificación: D — identidad histórica no correlacionable con la evidencia conservada.
No se abrió ninguna conexión SQL, no se consultaron DMV ni tablas y no se repitió
R8-B. No es un resultado A ni un fallo de consulta E: la observación no se inició
porque falta un componente obligatorio de la identidad.

### Estado y evidencia

Rama feature/arquitectura-persistencia-pai, HEAD
c59b3928ab8e977a7668d82626f4063e10cefb7d, once archivos pendientes sin staging,
git diff --check correcto y servicio MSSQL$PAIPOC Running. Se verificaron por hash
los archivos de evidencia R8-B contra evidence-sha256.json, sin modificarlos.

La tercera captura conserva SID 67, login_time 2026-10-22T11:53:54.613 y la huella
abreviada a3e3294ab7d8442c. No conserva connection_id completo: publicObservation()
emite SHA-256(connection_id).slice(0,16), y el colector solo persiste esa proyección.
Se inspeccionaron los JSON del directorio R8-B; ninguno contiene GUID completos.
La identidad completa se usó en memoria durante R8-B para la correlación que dio B,
pero no se guardó para diagnósticos diferidos. No se reconstruye un GUID a partir de
una huella ni se sustituye la igualdad exacta por SID, programa o coincidencia parcial.

Por ello no se puede determinar ahora si aquella identidad sigue visible, desapareció
o fue reemplazada. Los valores sleeping, cero transacciones y cero solicitudes siguen
siendo observaciones históricas de R8-B, no resultados nuevos de R11-A.
La comprobación independiente de las ocho tablas no se ejecutó: dependía de completar
correctamente la observación exacta. No se afirma integridad funcional actual.

### Revisión estática de las versiones instaladas

Versiones confirmadas en paquetes/DLL: mssql 12.7.10, msnodesqlv8 5.6.0 y ODBC Driver
17.10.6.1. Se consultaron README y fuentes distribuidas localmente con los paquetes;
para Driver 17 se inspeccionó la información instalada de DLL/registro, no se dispone
con ello de una medición del estado del administrador ODBC durante R8-B.

| Nivel | Hecho inspeccionado | Límite de la conclusión |
| --- | --- | --- |
| Aplicación PAI | localOdbcConfig: max=1, min=0, idleTimeoutMillis=1000, acquireTimeoutMillis=10000; conexión/consulta 10000 ms. Cada connect crea un ConnectionPool explícito. | No se usa sql.connect() ni el pool global de mssql en el flujo revisado. No se modificó configuración. |
| Pool mssql/Tarn | ConnectionPool crea/destruye una conexión de comprobación y utiliza tarn.Pool. close espera pool.destroy(), pone this.pool=null y resuelve callbacks. | Destrucción del pool lógico no demuestra desaparición física inmediata en SQL Server. |
| Adaptador mssql/msnodesqlv8 | _poolCreate llama msnodesql.open; _poolDestroy llama tds.close y resuelve su callback. No utiliza msnodesqlv8.Pool. | El callback de destrucción no acredita por sí solo ausencia DMV; su implementación no propaga un argumento de error de tds.close. |
| Capa JS msnodesqlv8 | Tiene API Pool opcional; la ruta utilizada abre conexiones directamente. DriverMgr encola CLOSE; ConnectionWrapper cierra mediante callback y setImmediate. | Cola y callback son mecanismos asíncronos; no se midió un retraso causante del residual. |
| Capa nativa/administrador ODBC | Fuentes: entorno compartido estático; Initialize solicita SQL_ATTR_CONNECTION_POOLING=SQL_CP_ONE_PER_HENV y SQL_ATTR_CP_MATCH=SQL_CP_RELAXED_MATCH. | Son configuraciones de las fuentes instaladas; no se instrumentó el binario para demostrar su efecto exacto durante R8-B. |
| SQL Server físico | R8-B observó la identidad exacta del tercer lease sleeping, sin transacciones/solicitudes. | R11-A no puede volver a correlacionarla; no demuestra fuga permanente ni duración de retención. |

Referencias locales verificables:
- api/src/infrastructure/sql/odbc.ts: localOdbcConfig, connect y close.
- api/src/infrastructure/sql/session.ts: TransactionSession.finish y SqlSessionRunner.run.
- api/node_modules/mssql/README.md: Connection Pools y pool options.
- api/node_modules/mssql/lib/base/connection-pool.js: _connect, _close y tarn.Pool.
- api/node_modules/mssql/lib/msnodesqlv8/connection-pool.js: _poolCreate/_poolDestroy.
- api/node_modules/mssql/lib/msnodesqlv8/transaction.js: adquisición y liberación tras rollback.
- api/node_modules/msnodesqlv8/README.md y lib/sql.js: Pool opcional, distinto de open.
- api/node_modules/msnodesqlv8/lib/driver.js y lib/connection.js: CLOSE en cola y callback.
- api/node_modules/msnodesqlv8/cpp/src/odbc/odbc_environment.cpp: atributos de pooling.
- api/node_modules/msnodesqlv8/cpp/src/odbc/odbc_connection.cpp: sharedEnvironment_, Close.
- api/node_modules/msnodesqlv8/cpp/src/js/workers/close_worker.cpp: liberación nativa y callback.

En el registro local del Driver 17 se leyó CPTimeout='60'. No se cambia ni se interpreta
como una duración medida de la sesión R8-B, ni como el timeout del pool Tarn.
La capa nativa llama SQLDisconnect, libera handles y marca cierre local; en el Close
inspeccionado no se comprueba el retorno de SQLDisconnect. Esto es una limitación
estática de lo que acredita el callback, NO evidencia de que SQLDisconnect fallara.

### Requests, transacciones y referencias

Los requests del transporte reciben explícitamente la transacción; los del observador,
su pool. No se recurre a propietarios globales por omisión. El runner drena operaciones,
ejecuta rollback y luego close. mssql devuelve la conexión al pool tras rollback y
limpia la referencia adquirida. Los ledgers de instrumentación retienen objetos de pool
y snapshots para comprobarlos; retener el objeto JS cerrado no prueba retener una
conexión física. No se identificó un pool global de aplicación abandonado en esta ruta.

El código instalado hace compatible la hipótesis de pooling/reutilización por debajo
del pool mssql con la evidencia histórica: cierre lógico resuelto, estado sleeping y
cero transacciones. Los SID y huellas iguales, con login_time diferentes entre leases,
no acreditan tres conexiones físicas distintas. Cierre diferido o fallo no propagado
siguen siendo posibilidades no demostradas. No hay evidencia para atribuir causa única,
cuantificar retención o declarar resuelta la intermitencia.

### Recomendación y límites

No cambiar pooling, timeouts, permisos o aserciones para aceptar B automáticamente.
Primero aprobar un diseño de observabilidad que conserve connection_id completo solo
en memoria hasta terminar todas las observaciones autorizadas. Para una observación
diferida entre procesos haría falta autorizar expresamente un estado privado separado,
con acceso restringido y eliminación, manteniendo los logs públicos sanitizados.
La evidencia histórica actual no permite recuperar la identidad perdida; no se inventa
ni se repite la integración en esta etapa. Un criterio de cierre lógico frente a
sesión física bajo pooling requiere revisión técnica explícita y pruebas posteriores,
no relajación inmediata del test. R8-B mantiene su fallo histórico B; R11-A es D.
L8-C2 continúa abierta. Cero consultas SQL en R11-A. Sin cambios de código, servidor,
permisos, configuración, dependencias o pruebas; sin commit, push, PR, merge o despliegue.

## L8-C2-R11-B — Ciclo de vida de identidades del observador (22/10/2026)

Implementado para revisión, sin commit. R11-B corrige exclusivamente la observabilidad
sintética y el uso de identidades dentro del proceso de integración; no ejecuta SQL real,
sqlcmd ni integración ODBC. No recupera el GUID histórico perdido de R8-B/R11-A.

### Defecto y corrección acotada

La correlación anterior ya comparaba session_id, login_time y connection_id completos
durante la integración. Faltaba un ámbito explícito para conservar esas referencias
hasta consumir la observación posterior, descartarlas en todas las salidas y evitar
que la serialización accidental de los registros expusiera connection_id completo.
No se cambia la consulta DMV, sus parámetros ni la regla de correlación exacta.

createObservationScope conserva en memoria los registros de cada lease, del observador
y de las coincidencias posteriores. El GUID completo se guarda en un WeakMap privado,
accesible mediante un getter no enumerable; JSON y las proyecciones públicas no lo
incluyen. Los ledgers tienen una proyección JSON sanitizada que excluye el pool.
La integración pasa el mismo ámbito a todos los leases y a observeAfterClose.
La identidad sigue disponible después del cierre nativo, mientras se correlacionan
las DMV. Un ámbito ocupado no puede descartarse durante esa observación pendiente.

Un finally de la integración invoca dispose tanto en éxito como en error: revoca los
handles, elimina las referencias a registros y pools, vacía las colecciones y cierra
el ámbito. No crea archivos con GUID completos. La eliminación de referencias permite
la recolección de memoria de JavaScript; no garantiza borrado físico inmediato ni puede
revocar cadenas copiadas deliberadamente fuera del ámbito controlado. Tampoco permite
correlación diferida entre procesos: al terminar el proceso no se conserva la identidad.

### Garantías y pruebas realmente ejecutadas

- Compilación API correcta: TypeScript, contratos y fronteras arquitectónicas.
- 36 pruebas unitarias/sintéticas del observador aprobadas: 25 anteriores y 11 nuevas.
- Cobertura de identidad completa tras cierre, SID reutilizado con otro login_time,
  connection_id distinto, identidad incompleta, descarte y uso posterior rechazado.
- Cobertura de JSON/logs/errores sanitizados con GUID y errores exclusivamente sintéticos,
  observación pendiente, conexión residual y fallo del observador con limpieza.
- Se mantienen cierre nativo confirmado y correlación exacta; identidad incompleta,
  CONNECTION_STILL_VISIBLE, TRANSACTION_OPEN y fallo de observación siguen siendo fallos.
- Sin esperas, reintentos, cambios de pooling/timeouts, transporte, sesión o parámetros.
- No se ejecutó la suite completa ni integración real: esta etapa autoriza únicamente
  las pruebas dirigidas del observador y las verificaciones de compilación.

### Estado y próximo paso

APTO técnicamente para proponer una nueva ejecución controlada de R8-B, pendiente de
su autorización y de verificar sus precondiciones. No se ejecuta automáticamente.
La corrección no demuestra la causa de la conexión residual, no acepta conexiones
visibles como éxito y no resuelve la intermitencia histórica. L8-C2 permanece abierta.

## L8-C2-R11-C — Única ejecución real posterior a R11-B (22/10/2026)

### Precondiciones y ejecución

Rama feature/arquitectura-persistencia-pai y HEAD
c59b3928ab8e977a7668d82626f4063e10cefb7d confirmados. Once archivos pendientes,
sin staging y git diff --check correcto. Servicio MSSQL$PAIPOC Running. Compilación
API, TypeScript, contratos y fronteras correctos. Observador R11-B disponible.

Se ejecutó exactamente una vez la prueba existente tests/integration/sql-transport.test.mjs,
con PAI_SQL_TRANSPORT_INTEGRATION=1 y reporter TAP. No se modificó la prueba, el
transporte, sus aserciones, pooling ni timeouts. El ejecutor externo solo capturó en
memoria la salida y persistió una proyección de campos técnicos permitidos; no guardó
stdout/stderr crudos, mensajes originales, stacks ni GUID completos.

### Resultado real: fallo previo a las trazas ODBC

- ExitCode 1, sin señal; un test ejecutado, cero aprobados, uno fallido, cero omitidos.
- Categoría pública observada: SQL_QUERY_FAILED. Sin código nativo adicional disponible.
- Duración del test: 6107.3906 ms; proceso observado: 6170.2395 ms.
- Primera salida del proceso: 69.4206 ms; es salida del runner, no respuesta SQL validada.
- Cero registros técnicos de CONNECT/BEGIN/QUERY/ROLLBACK/CLOSE y cero identidades.
- Sin truncamiento y sin error de arranque del proceso.

La prueba llama primero a snapshot(), que ejecuta sqlcmd para verificar ONLINE,
recuento de tablas/datos e historial antes de cargar el controlador y abrir ODBC.
Ese helper transforma cualquier fallo de proceso o de interpretación JSON en
SQL_QUERY_FAILED. La ausencia de trazas y el flujo inspeccionado sitúan el fallo en
esa comprobación inicial, antes de demostrar una conexión ODBC. La categoría pública
no permite distinguir conexión, consulta, error SQL o parseo; la duración por sí sola
no demuestra un timeout. No se atribuye el fallo al transporte Node.js ni a SQL Server.

Clasificación operativa E: fallo técnico de la comprobación inicial. La observación
DMV posterior al cierre NO fue alcanzada; por tanto no existe una nueva clasificación
A/B/C/D sobre conexiones residuales. El antecedente R8-B clase B permanece histórico.

### Alcance no validado y cierre de la intervención

No se alcanzaron las aserciones de parametrización, Unicode/GUID, fechas/booleanos,
bigint, NULL/cadena vacía, binarios, SERIALIZABLE, rollback o cierre nativo del pool.
No se capturaron identidades de leases ni se ejecutó su correlación posterior. El
finally del ámbito permanece en el código existente; esta ejecución no ejerció su
comportamiento con conexiones reales capturadas. No se afirma éxito de esas garantías.

No pudo confirmarse en R11-C el estado ONLINE, las ocho tablas vacías ni el historial:
la comprobación inicial no entregó una respuesta validada y la final no se ejecutó.
No se realizaron consultas posteriores, reintentos, integración adicional, DML, DDL,
migraciones ni cambios del motor. Tras terminar, cero procesos sqlcmd y servicio SQL
Running. Los once hashes de archivos pendientes coincidían con los previos antes de
actualizar exclusivamente este documento y el maestro de continuidad.

Evidencia sanitizada local: %TEMP%\pai-r11c-sanitized-evidence.json. Contiene duraciones,
ExitCode, categoría y contadores del runner, sin salida SQL cruda ni identidades.
L8-C2 se mantiene abierta. La intermitencia histórica sigue sin causa confirmada.
Recomendación: revisar por separado, con autorización, la comprobación inicial
sqlcmd y su clasificación de fallos antes de otra integración ODBC. Sin commit.

## L8-C2-R11-E — Instrumentación mínima del snapshot (22/10/2026)

Implementado para revisión, sin SQL real ni commit. R11-D confirmó que el catch único
del snapshot inicial impedía distinguir fallos del proceso sqlcmd de JSON inválido.
R11-E separa esas etapas; no identifica retroactivamente la causa raíz de R11-C.

### Cambio y contrato conservado

El helper de pruebas tests/helpers/sql-snapshot.mjs recibe una función ejecutora y una
salida opcional de evidencia. No importa child_process, mssql ni msnodesqlv8 y no
contiene un ejecutor SQL. La integración conserva la única invocación execFileSync
existente, encerrada en una función, y pasa al helper su resultado sin alterar datos.
La inyección se utiliza con dobles sintéticos en tests/sql-snapshot.test.mjs; no se
introduce ninguna composición de producción, ruta HTTP o ejecutor SQL alternativo.

Se mantienen literalmente ruta, argumentos, snapshotSql, opciones de captura,
autenticación Windows, Shared Memory, base pai_poc_dev y límites 5/5/15 segundos.
No se añaden opciones sqlcmd, cambios de entorno, esperas ni reintentos. Permanecen
las aserciones de integridad iniciales y la comparación del snapshot final, además
de las condiciones estrictas del observador R11-B y su descarte mediante finally.

### Categorías y evidencia

- SQLCMD_SPAWN_FAILED: códigos ENOENT/EACCES/ENOEXEC compatibles con fallo de arranque,
  sin status, señal ni pid que acrediten ejecución.
- SQLCMD_PROCESS_FAILED: status no cero o señal permitida.
- SQLCMD_PROCESS_TIMEOUT: código técnico ETIMEDOUT, sin inferir timeout de conexión SQL.
- SQLCMD_OUTPUT_FAILED: código ENOBUFS.
- SQLCMD_JSON_INVALID: fallo de JSON.parse o de preparación de su entrada, después
  de retornar el ejecutor; incluye salida vacía.
- SQLCMD_DIAGNOSTIC_UNKNOWN: información insuficiente o no reconocida.

La evidencia contiene exclusivamente etapa PROCESS/JSON, duración, exitCode, señal
permitida, código técnico cerrado, indicadores de stdout/stderr, parseo alcanzado,
parseo satisfactorio y categoría. Las propiedades de excepciones se leen como datos
propios, sin invocar getters. Nunca se utilizan mensajes libres para clasificar.
Las proyecciones están congeladas y no incluyen stdout/stderr crudos, mensajes,
stacks, rutas privadas, GUID completos, resultados SQL ni excepciones originales.

Un dato desconocido se representa mediante null. En éxito, execFileSync devuelve
stdout pero no stderr: stderrReceived=null, sin afirmar que no hubo stderr. En fallo,
se inspecciona solo si stdout/stderr propios contienen bytes o texto, sin conservarlos
en la evidencia. El resultado JSON válido vuelve a las aserciones existentes en memoria.
Los fallos de ambas etapas conservan la excepción pública SQL_QUERY_FAILED, sin
cause, stack ni detalles originales. Un fallo del receptor opcional de evidencia no
sustituye el fallo principal ni cambia el resultado funcional del snapshot.

### Validación ejecutada y límites

21 pruebas sintéticas dirigidas aprobadas, cero fallidas. Incluyen arranque rechazado,
status no satisfactorio, ETIMEDOUT, señal, exceso de buffer, diagnóstico ausente,
propiedades/getters no confiables, salida vacía, JSON inválido/válido, privacidad,
receptor de evidencia fallido y conservación de opciones y aserciones de integración.
Compilación API, TypeScript, contratos y fronteras correctos. No se ejecutó integración
ODBC, sqlcmd, consultas SQL ni la suite completa. Los 36 casos del observador son el
antecedente R11-B y no una nueva ejecución en esta etapa.

APTO técnicamente para una única nueva integración controlada, previa autorización
y comprobación de precondiciones. No se ejecuta automáticamente ni se cierra L8-C2.
La clasificación describe el proceso o el parseo, no prueba por sí sola una causa de
conexión SQL. La intermitencia histórica y la conexión residual siguen sin causa
confirmada; esta instrumentación debe contrastarse en una ejecución real posterior.

## L8-C2-R11-F — Ejecución controlada y decisión técnica (22/10/2026)

### Precondiciones y alcance

Rama feature/arquitectura-persistencia-pai y HEAD
c59b3928ab8e977a7668d82626f4063e10cefb7d confirmados. Trece archivos pendientes,
sin staging, servicio MSSQL$PAIPOC Running y git diff --check correcto. Compilación
TypeScript de API, contratos y fronteras aprobados. Se ejecutó exactamente una vez
la integración existente con opt-in, sin cambiar código, SQL, argumentos, entorno de
sqlcmd, pooling, timeouts o aserciones. Sin reintentos ni consultas SQL posteriores.

### Resultado global

RESULTADO 3: CONNECTION_STILL_VISIBLE. Clasificación de observación B: una identidad
compuesta permanece visible sin transacción activa. Un test ejecutado, cero aprobados,
uno fallido, cero omitidos. ExitCode del runner 1, sin señal. No se convierte B en éxito.

Duración del test: 384.2152 ms. Proceso de pruebas observado: 443.1644 ms; primera salida
recibida del runner a 67.4360 ms (no es una medición de respuesta SQL). Sin truncamiento
ni fallo de arranque. Evidencia filtrada: %TEMP%\pai-r11f-sanitized-evidence.json.
El filtro externo dejó una etiqueta de etapa como REDACTED; no se reconstruye salida
cruda ni se cambia evidencia. Las etapas necesarias para el dictamen sí se conservaron.

### Snapshot y parametrización

Snapshot inicial aprobado y JSON interpretado: etapa JSON, duración 134.5032 ms,
ExitCode de sqlcmd 0, señal null, technicalCode null, categoría null,
stdoutReceived=true, stderrReceived=null (no observable en éxito con execFileSync),
parseReached=true y parseSucceeded=true. Las aserciones iniciales de ONLINE, ocho
tablas funcionales, cero registros y migración/hash UpSha256 esperado pasaron.
Esto no sustituye una nueva huella completa del catálogo como la de R10-C.

Conexión Shared Memory y autenticación integrada aprobadas por las aserciones del
archivo existente. Pasaron Unicode, GUID, fecha/milisegundos, bit, bigint máximo exacto,
binarios no vacíos, rowversion, NULL textual y cadena vacía. Los rechazos de binario
vacío binary/varbinary se ejecutaron con cero llamadas input y query en cada control.
No se ejecutó ni se añadió ningún DML, DDL o commit de escritura.

### Transacción y cierre

SERIALIZABLE comprobado, @@TRANCOUNT=1 y XACT_STATE()=1 durante la transacción principal.
Trazas principales aprobadas: CONNECT 30.6722 ms, BEGIN 29.6462 ms,
QUERY 10.3361 ms y 6.8181 ms, ROLLBACK 0.8087 ms y CLOSE 2.3577 ms.
assertLeaseClean pasó para los tres leases: cierre nativo invocado y resuelto,
rollback/estado transaccional limpio y pool local liberado según las aserciones.
La resolución del cierre nativo no se presenta como desaparición física inmediata.

### Correlación exacta y conexión residual

Las identidades completas se capturaron y compararon exclusivamente en memoria con
session_id + login_time + connection_id. Los logs solo contienen SID, hora local del
servidor y huella abreviada; la huella no sustituye la clave de consulta DMV.
El finally de R11-B descarta las referencias controladas al salir por el fallo.

- Lease 1: SID 67, login_time local 2026-10-22T15:28:50.547,
  huella e83f0d849d3fec92; sin coincidencia residual exacta.
- Leases 2 y 3: SID 67, login_time local 2026-10-22T15:28:50.597,
  huella e83f0d849d3fec92; ambos correlacionaron una identidad todavía visible.
- Observador independiente: SID 68, login_time local 2026-10-22T15:28:50.610,
  huella c9e563b8f276e7ca; no se confunde con la identidad buscada.

Los dos últimos leases compartieron la identidad observada; no se cuentan como dos
conexiones físicas residuales independientes. Las observaciones POST_CLOSE de esa
identidad fueron sleeping, transactionCount=0, activeUserTransactions=0,
activeRequests=0, blockedRequests=0 y waitingRequests=0. transactionState=null es el
valor deliberado de la consulta DMV, no una medición XACT_STATE()=0 en esa sesión.
La visibilidad está demostrada en esos instantes; su duración posterior y causa no.
No demuestra fuga permanente, ni confirma pooling ODBC como causa raíz.

### Estado final y decisión

El fallo por conexión visible ocurrió antes del snapshot final: NO quedó verificado
el estado final de las ocho tablas ni la comparación final del historial. Solo se
acredita su estado inicial vacío. No hubo cambios persistentes intencionales: la
prueba contiene lecturas y transacciones terminadas en rollback. No se hicieron
consultas adicionales para suplir la verificación final no alcanzada.

Tras terminar: cero procesos sqlcmd y cero procesos Node cuya línea de comandos
corresponda al archivo de integración. Esto no demuestra ausencia de sesiones SQL:
la última observación DMV mantuvo una identidad visible. Los trece hashes de archivos
pendientes coincidieron antes de actualizar exclusivamente los dos documentos.

Recomendación: mantener L8-C2 abierta. Bloqueo concreto: la condición estricta de
inexistencia de identidades visibles después del cierre no se cumple, aunque el cierre
nativo se resolvió y la conexión observada no tenía actividad ni transacciones. Para
continuar se necesita autorizar un diagnóstico acotado del cierre físico/pooling o
revisar explícitamente el criterio de aceptación con evidencia; no se relaja en esta
intervención. La intermitencia histórica de sqlcmd tampoco se declara resuelta por
este snapshot satisfactorio. Sin commit, push, PR, merge ni despliegue.

## Ajuste final de aceptación L8-C2 para la PoC (22/10/2026)

Cambio autorizado posterior a R11-G, implementado para revisión, sin SQL real ni commit.
No abre otra subfase de diagnóstico. Los fallos históricos de R8-B/R11-F conservan su
resultado original; el criterio descrito aquí rige la próxima validación autorizada.

La prueba conserva como obligatorios SERIALIZABLE, rollback, cierre lógico/nativo,
operaciones pendientes en cero, identidad completa y correlación exacta. El evaluador
assessResidual solo devuelve CONNECTION_STILL_VISIBLE como advertencia si todas las
coincidencias tienen estado sleeping, cero transacciones/solicitudes/bloqueos/esperas
y ausencia de estado transaccional incompatible. Cualquier identidad incompleta,
actividad incompatible, transacción abierta o fallo de observación sigue bloqueando.
Los controles previos assertLeaseClean y de pool cerrado no se han relajado.

withFinalSnapshot espera que el trabajo termine sus intentos de limpieza y después
intenta siempre una sola verificación final independiente, tanto con advertencia
como con fallo previo, incluso si falló el snapshot inicial. Comprueba ONLINE, ocho
tablas, cero registros, migración/hash inicial esperado y, si existe snapshot inicial,
igualdad completa del snapshot/historial. La consulta y sus argumentos no cambian.
Si no se obtiene o no se valida el snapshot final, finalIntegrityVerified=false y la
prueba falla. La excepción pública de ejecución/JSON sigue siendo SQL_QUERY_FAILED;
una discrepancia de integridad continúa bloqueando como SQL_WORK_FAILED sanitizado.

El reporte finalSnapshot conserva por separado priorFailureCode y finalFailureCode.
Un snapshot correcto no elimina el fallo previo. Si fallan ambos, se conserva el
error principal con finalSnapshotCode adicional; se conserva también cleanupCode
NATIVE_CLOSE_FAILED cuando lo aporta el observador. No se adjuntan errores originales,
stacks ni mensajes libres. No se cambia la política interna de errores del runner de
producción. Como cualquier finally, no garantiza ejecución si el proceso es terminado
externamente; sin evidencia de snapshot final no puede declararse integridad validada.

Las coincidencias inactivas se publican con severity=warning. El resumen de éxito solo
se publica después de pasar la verificación final y todos los controles bloqueantes;
conserva closureWarning y residualCapturedLeases, sin afirmar que las sesiones físicas
desaparecieron. No se confunde cantidad de leases con cantidad de conexiones físicas.
Los GUID completos permanecen en memoria hasta el finally de descarte ya existente.

Archivos ajustados: integración sql-transport, helpers existentes sql-connection-observer
y sql-snapshot, y sus dos pruebas sintéticas; además de este documento y el maestro.
No se modifican odbc.ts, session.ts, parámetros, migraciones ni configuración SQL.
No cambian pooling, timeouts, consultas, opciones, entorno o dependencias. Sin reintentos.

Validación: 81 pruebas sintéticas dirigidas aprobadas (48 observador y 33 snapshot;
57 casos previos y 24 nuevos). Compilación TypeScript, contratos y fronteras correctos.
Se cubren advertencias estrictas, actividad/transacciones rechazadas, identidad
incompleta, observación fallida, snapshot final tras fallo y errores simultáneos
sanitizados. No se ejecutó SQL, sqlcmd ni integración real. No se afirma integridad
actual de la base a partir de estas pruebas con dobles.

Dictamen: APTO para una única validación real final, previa autorización. L8-C2 sigue
abierta hasta revisar esa evidencia; ni la causa del pooling ni la intermitencia
histórica se declaran resueltas. No se implementaron repositorios ni conexión SQL HTTP.

## Validación real final de L8-C2 — 22/10/2026

Dictamen: APTO_PARA_CIERRE_L8C2, pendiente de revisión del usuario. No se cierra la
etapa automáticamente ni se inicia L8-D. Sin commit, push, PR, merge o despliegue.

### Precondiciones y ejecución única

Rama feature/arquitectura-persistencia-pai y HEAD
c59b3928ab8e977a7668d82626f4063e10cefb7d confirmados. Trece archivos pendientes,
staging vacío, servicio MSSQL$PAIPOC Running. Compilación API, TypeScript, contratos,
fronteras y git diff --check correctos. La disponibilidad de pai_poc_dev se confirmó
en el snapshot inicial de la única prueba, sin consultas preliminares adicionales.

Se ejecutó exactamente una vez la prueba existente tests/integration/sql-transport.test.mjs
con PAI_SQL_TRANSPORT_INTEGRATION=1. Un test aprobado, cero fallidos, cero omitidos.
ExitCode 0, señal null, sin fallo de arranque ni truncamiento. Duración del test
389.8778 ms; proceso observado 438.5527 ms. No se alteró código, SQL, configuración,
argumentos, pooling o timeouts. Sin reintentos ni modificaciones persistentes intencionales.

### Resultados obligatorios

- Snapshot inicial aprobado: ONLINE, ocho tablas funcionales, cero registros y
  migración/hash UpSha256 esperado. Duración 167.4168 ms, ExitCode de sqlcmd 0,
  etapa JSON, parseReached=true, parseSucceeded=true, categoría/código técnico null.
- Conexión Shared Memory y autenticación integrada aprobadas.
- Parametrización aprobada: Unicode, GUID, fecha con milisegundos, bit, bigint exacto,
  binarios no vacíos, rowversion, cadena vacía y NULL textual.
- Binarios vacíos binary y varbinary rechazados antes de input/query.
- SERIALIZABLE comprobado. Rollback correcto; antes del cierre @@TRANCOUNT=0 y
  XACT_STATE()=0. Sin operaciones pendientes/prestadas según assertLeaseClean.
- Cierre lógico/nativo invocado y resuelto en los tres leases; pools locales liberados.
- Observación independiente correcta mediante identidad compuesta completa en memoria.
- Snapshot final aprobado: duración 34.4683 ms, ExitCode de sqlcmd 0, etapa JSON,
  parseSucceeded=true. finalIntegrityVerified=true, priorFailureCode=null y
  finalFailureCode=null. Igualdad del snapshot completo e historial inicial/final.
- Confirmadas ocho tablas funcionales sin registros persistentes y base ONLINE al
  finalizar. Historial de migración sin cambios. No se recalculó una nueva huella
  completa del catálogo: esa comprobación pertenece al antecedente R10-C.

En ambos snapshots stdoutReceived=true; stderrReceived=null indica desconocido en
la interfaz exitosa execFileSync, no prueba ausencia de stderr. No se publicaron
salidas crudas, credenciales, mensajes originales, stacks ni connection_id completos.
Las categorías de fallo y errores públicos sanitizados se conservan; no hubo fallos
reales en esta ejecución para ejercitar esas ramas. Sus pruebas son las sintéticas.

### Advertencia física conservada

El lease 1 no tuvo coincidencias residuales. Los leases 2 y 3 compartieron la identidad
observada: SID 51, login_time local 2026-10-22T15:42:05.160, huella abreviada
d0ce3121d39fe475. Esta identidad permanecía sleeping, con transactionCount=0,
activeUserTransactions=0, activeRequests=0, blockedRequests=0 y waitingRequests=0.
transactionState=null corresponde al diseño de la consulta DMV; no se confunde con
una ejecución XACT_STATE() sobre esa sesión. No se cuentan dos conexiones físicas
por existir dos leases asociados a la misma identidad.

Se registró CONNECTION_STILL_VISIBLE con severity=warning y residualCapturedLeases=2,
conforme al criterio autorizado de la PoC. No se afirma desaparición física inmediata
ni se declara la advertencia un error de cierre lógico. Los GUID completos se usaron
solo en memoria para correlación exacta y sus referencias controladas se descartaron
en finally. La causa específica de la retención y su duración siguen sin demostrarse.

### Cierre de la intervención y límites

Cero procesos sqlcmd y cero procesos Node identificados con el archivo de integración
tras finalizar. Esto no es una consulta DMV posterior ni prueba desaparición física.
Los trece archivos pendientes conservaron sus hashes durante la ejecución; después
se actualizaron exclusivamente este documento y el maestro de continuidad.

No se realizaron escrituras funcionales, DDL, migraciones, cambios de permisos o
configuración, instalación de dependencias, conexiones Azure o integración SQL/HTTP.
Las 81 pruebas sintéticas corresponden al ajuste anterior; no se repitieron en esta
validación real. Evidencia sanitizada: %TEMP%\pai-l8c2-final-sanitized-evidence.json.

Recomendación: aprobar el cierre técnico local de L8-C2 bajo el alcance de la PoC,
conservando la advertencia física y los límites de propagación de errores del driver.
Una ejecución satisfactoria no resuelve la intermitencia histórica ni valida todavía
repositorios SQL, escrituras funcionales, identidad no administrativa o despliegue.
La decisión formal de cierre y cualquier siguiente etapa requieren autorización.

## L8-D1 — Cierre aprobado de L8-C2 y diseño del primer repositorio (22/10/2026)

Por autorización expresa del usuario, L8-C2 queda APROBADA para la PoC local.
La integración real final tuvo ExitCode 0 y duración de test 389.88 ms (389,88 ms).
Parametrización, SERIALIZABLE, rollback y los tres cierres lógicos fueron aprobados,
sin operaciones pendientes ni transacciones abandonadas detectadas. Snapshot final
correcto: ocho tablas funcionales vacías e historial conservado. La identidad sleeping
sin actividad ni transacciones se conserva como advertencia física no bloqueante
CONNECTION_STILL_VISIBLE. No se afirma que pooling sea la causa demostrada.
La intermitencia histórica de sqlcmd no está resuelta. Este cierre no incorpora
repositorios SQL, escrituras funcionales, despliegue ni conexión SQL a HTTP.

L8-D1 es preparación de diseño; no se implementa todavía un repositorio. Se contrastaron
application/ports/repositories.ts, unitOfWork.ts, domain/entities.ts, domain/types.ts,
el adaptador de memoria, los codecs/sesión SQL y la migración 0001_initial/up.sql.
Hay siete repositorios para ocho entidades: Dependency tiene tabla, pero no contrato
propio de repositorio; no se inventa uno.

Orden recomendado: ActivityRepository, FichaRepository, UserRepository,
AssignmentRepository, AuditRepository, ReportRepository e IdempotencyRepository.
AuditRepository precede al uso funcional de las escrituras de reportes. Los métodos
mutadores de usuarios/asignaciones tampoco se habilitarán operativamente sin el
contexto transaccional y la auditoría correspondiente. SQL UnitOfWork y la composición
completa son incrementos posteriores, no siete commits o transacciones independientes.
La selección es técnica: comenzar por lectura y mapeo, luego identidad/asignaciones,
y finalmente escrituras, auditoría y resultado histórico idempotente coordinados.

Primer repositorio propuesto: SqlActivityRepository implements ActivityRepository,
recibiendo solo SqlSession. Métodos findById(ActivityId) y listByFicha(FichaId).
Tabla pai.Activities: Id varchar(64) BIN2 PK, FichaId varchar(64) BIN2 FK a pai.Fichas,
Description nvarchar(max), RV rowversion e InsertionOrder bigint IDENTITY, no nulos.
Mapeo id/fichaId mediante identifier, description mediante unicodeText y version con
rowversion.decode: ocho bytes a token rv1 hexadecimal, sin convertir a number.
InsertionOrder conserva el orden de lista y no se incorpora a la entidad Activity.

SELECT de columnas explícitas con parámetro @id varchar(64), o @fichaId varchar(64)
y ORDER BY InsertionOrder ASC. Sin interpolación, SELECT *, filtros de autorización,
juicios de vigencia, joins innecesarios ni commits propios. Cero filas significa null
en findById y [] en listByFicha. La FK no obliga a consultar otro repositorio para
realizar estas lecturas. No se inventa un método de creación de actividades.

El runner existente mantiene SERIALIZABLE y la vida de la sesión; la prueba técnica
puede usar run('rollback', ...) y construir el repositorio dentro del callback.
El repositorio no abre/cierra pools, no inicia transacciones y no reemplaza UnitOfWork.
Lectura y rowversion no requieren expectedVersion; las escrituras posteriores sí
conservarán control optimista en la misma transacción, auditoría e idempotencia.

Archivos previstos, NO creados ni modificados en L8-D1:
- api/src/infrastructure/sql/repositories/activity.ts.
- api/tests/sql-activity-repository.test.mjs.
- api/tests/integration/sql-activity-repository.test.mjs (optativa).
- api/scripts/check-boundaries.mjs: alta explícita del nuevo archivo permitido,
  preservando la prohibición de activar SQL desde HTTP y sin abrir prefijos genéricos.
- api/tests/types/contracts.ts: comprobación de conformidad, si resulta necesaria.
- Documentación técnica/continuidad pertinente al incremento autorizado.

Pruebas propuestas: sesiones simuladas, parametrización y ausencia de interpolación,
null/[], mapeo exacto de rowversion/Unicode, orden de inserción, independencia de
resultados, errores sanitizados y rechazo al usar la sesión cerrada. El orden SQL se
validará también con varias filas reales cuando se autoricen fixtures. La base vacía
permite inicialmente solo validar lecturas vacías por ODBC. Una lectura positiva exige
autorización posterior de preparación sintética aislada; no se usará sysadmin para
habilitar escrituras funcionales ni se crearán fixtures en esta etapa.

Limitaciones a resolver en incrementos de escritura: el transporte actual convierte
fallos de consulta en SQL_QUERY_FAILED; no se asume disponible el número SQL original
para mapear duplicados. Deben diseñarse comprobaciones semánticas dentro de SERIALIZABLE
o una ampliación mínima autorizada, sin modificar hoy el transporte. Además, Version
sigue siendo opaca en L2: un token L2 válido que no corresponda a la RV actual no debe
convertirse accidentalmente en un error de codec en vez del conflicto esperado.
findByIds de fichas debe preservar deduplicación y orden de entrada; actividades y
asignaciones deben conservar InsertionOrder. Idempotencia conserva el resultado
histórico completo, no una nueva lectura del reporte actualizado.

En L8-D1 solo se actualizan este documento y el maestro, preservando el resto de los
trece archivos pendientes. Sin staging, commit, SQL real, DML/DDL, migraciones,
instalaciones, cambios de permisos o del motor. No se ejecutaron nuevamente pruebas;
81 pruebas sintéticas y la integración real aprobada corresponden al cierre anterior.
Implementación del primer repositorio pendiente de aprobación del diseño.

## L8-D1 — SqlActivityRepository implementado para revisión (22/10/2026)

Inicio desde rama feature/arquitectura-persistencia-pai, HEAD
c59b3928ab8e977a7668d82626f4063e10cefb7d, trece archivos pendientes y staging vacío.
L8-C2 permanece APROBADA para PoC local; no se reabre su diagnóstico.

Se creó api/src/infrastructure/sql/repositories/activity.ts. SqlActivityRepository
implements ActivityRepository recibe exclusivamente SqlSession. No construye pools,
no recibe credenciales, no abre transacciones, no confirma ni revierte operaciones.
No se conecta a HTTP ni sustituye MemoryUnitOfWork. No se inicia FichaRepository.

findById utiliza SELECT Id, FichaId, Description, RV FROM pai.Activities WHERE Id=@id;
con parámetro varchar(64) validado por identifier('activity'). Devuelve null si no hay
filas y una entidad si hay una. Un resultado inesperado de varias filas para una PK
se rechaza con SQL_CODEC_INVALID; no se escoge una arbitrariamente.

listByFicha usa la misma proyección, filtro FichaId=@fichaId y ORDER BY InsertionOrder ASC,
con parámetro varchar(64) validado por identifier('ficha'). Retorna [] si no hay filas
y conserva el orden devuelto por SQL. No ordena por ID ni expone InsertionOrder.

Los resultados se reconstruyen con identifier('activity'), identifier('ficha'),
unicodeText y rowversion. Se conserva Unicode y los ocho bytes de RV se convierten
al token opaco rv1 existente, sin generar versiones ni usar number. Cada resultado
es independiente de los objetos del transporte. Los campos inválidos fallan con
SQL_CODEC_INVALID. Errores SQL conocidos se sanitizan conservando categoría; errores
desconocidos de ejecución se convierten en SQL_QUERY_FAILED, sin mensajes/stack/cause.
El uso posterior al cierre se rechaza por la sesión existente sin nueva ejecución SQL.

Se creó api/tests/sql-activity-repository.test.mjs con 21 pruebas sintéticas dirigidas,
todas aprobadas. Cubren consultas exactas, parámetros/ausencia de interpolación,
mapeo, Unicode, RV, null/[], orden, independencia, sesión cerrada, errores sanitizados,
rollback del runner, datos inválidos y cardinalidad inesperada. Utilizan transporte
simulado y SqlSessionRunner; no conectan a SQL Server. El implements del código se
comprueba con TypeScript; no fue necesario modificar pruebas de tipos existentes.

api/scripts/check-boundaries.mjs solo añade el archivo exacto permitido al conjunto
de infraestructura SQL. No se abren prefijos genéricos ni importaciones desde HTTP,
composición u otras capas. No se modifican odbc.ts, session.ts, contratos L2,
autenticación, autorización, repositorios en memoria, dependencias o migraciones.

Resultados: npm --prefix api run build correcto, incluidos contratos y fronteras;
21 pruebas dirigidas aprobadas; npm --prefix api test correcto. La misma suite
ordinaria con reporter TAP confirmó 506 pruebas aprobadas, cero fallidas/omitidas.
El glob tests/*.test.mjs excluye las integraciones SQL de tests/integration. No se
ejecutó SQL real, sqlcmd, integración ODBC, DML/DDL, migraciones ni preparación de fixtures.

Dictamen: APTO para validación de integración posterior, previa autorización. La
lectura real del nuevo repositorio y el orden con varias filas siguen pendientes;
los dobles prueban la cláusula ORDER BY y preservación del orden devuelto. La base
vacía permite primero una lectura real sin coincidencias; los casos positivos
necesitan autorización específica de datos sintéticos. Este incremento no acredita
persistencia de escrituras ni implementa UnitOfWork SQL.

Cambios de esta intervención: dos archivos creados, check-boundaries.mjs y este
documento actualizados. Los otros cambios pendientes se preservan. Sin staging,
commit, push, PR, merge o despliegue. Implementación pendiente de revisión del usuario.

## L8-D1 — Integración real de solo lectura, no aprobada (22/10/2026)

Precondiciones correctas: rama feature/arquitectura-persistencia-pai, HEAD
c59b3928ab8e977a7668d82626f4063e10cefb7d, quince archivos pendientes y staging vacío.
Servicio MSSQL$PAIPOC Running; compilación TypeScript, contratos y fronteras aprobados.
La base pai_poc_dev se comprobó mediante el snapshot inicial de la única ejecución.

Se creó api/tests/integration/sql-activity-repository.test.mjs, optativa mediante
PAI_SQL_ACTIVITY_INTEGRATION=1. Reutiliza LocalOdbcTransport, SqlSessionRunner,
SqlActivityRepository y los helpers aprobados de snapshot y observación. No modifica
infraestructura de conexión, producción, permisos o timeouts. El archivo no carga
el driver nativo ni ejecuta SQL si no se activa expresamente. El runner usa rollback.

Se ejecutó exactamente una vez. Resultado: NO APTO para cerrar L8-D1; ExitCode del
runner 1, un test fallido, cero aprobados/omitidos. Duración del test 15338.6307 ms;
proceso observado 15390.9895 ms. No hubo reintentos ni consultas posteriores.

### Lecturas y limpieza observadas

Snapshot inicial correcto: ONLINE, ocho tablas funcionales, cero registros y una
migración 0001_initial con hash UpSha256 esperado. Etapa JSON aprobada en 92.9582 ms,
ExitCode sqlcmd 0, categoría/código técnico null. No es una nueva verificación completa
de catálogo equivalente a R10-C.

El transporte aprobó LOAD, CONNECT, BEGIN y tres QUERY. Las aserciones de la prueba
comprobaron Shared Memory, pai_poc_dev, SERIALIZABLE, @@TRANCOUNT=1 y XACT_STATE()=1.
SqlActivityRepository fue instanciado con la sesión existente: findById para un ID
inexistente devolvió null y listByFicha para ficha inexistente devolvió []. No se
insertaron fixtures ni datos. La prueba solo contiene lecturas y finalización rollback.

ROLLBACK terminó ok en 0.6521 ms y CLOSE ok en 9.9113 ms, con connected=false y
transactionActive=false. Eso confirma la finalización lógica reportada por el runner,
no la desaparición física ni todas las comprobaciones posteriores del observador.

### Fallos independientes y verificación final

La comprobación posterior de limpieza/observación no se aprobó: priorFailureCode fue
OBSERVATION_FAILED. La evidencia no contiene un resultado DMV validado ni una
clasificación física publicable. Esa categoría puede proceder de assertLeaseClean,
observeAfterClose o la evaluación estricta de observaciones; no se atribuye a un punto
más específico sin evidencia. No se confirma ausencia de transacciones residuales
mediante DMV y no se transforma este fallo en una advertencia de conexión inactiva.

El snapshot final se intentó pese al fallo previo. Falló en etapa PROCESS, categoría
SQLCMD_PROCESS_TIMEOUT, código técnico ETIMEDOUT, duración 15011.4475 ms,
ExitCode sqlcmd null y señal SIGTERM. stdoutReceived=false, stderrReceived=false,
parseReached=false y parseSucceeded=false. El error público fue SQL_QUERY_FAILED.
Es evidencia del timeout externo del proceso sqlcmd; no identifica causa de conexión,
consulta SQL ni de SQL Server. No se amplían límites ni se recupera salida cruda.

finalIntegrityVerified=false, priorFailureCode=OBSERVATION_FAILED y
finalFailureCode=SQL_QUERY_FAILED: ambos fallos quedaron conservados. NO pudo
confirmarse el estado final de las ocho tablas ni la igualdad final del historial.
Solo se acredita el estado inicial vacío. No se realizaron modificaciones persistentes
intencionales, DML, DDL, migraciones, cambios de permisos/configuración ni conexión HTTP.

### Pruebas y estado

Antes de la ejecución real se aprobaron 102 pruebas dirigidas sintéticas: repositorio,
observador y snapshot, cero fallidas/omitidas; además sintaxis del archivo de integración.
Las 506 pruebas ordinarias son el antecedente de implementación, no una nueva suite
completa en esta intervención. Evidencia real sanitizada, sin identificadores completos,
mensajes originales, stacks o salida SQL cruda:
%TEMP%\pai-activity-integration-sanitized-evidence.json.

Cero procesos sqlcmd y cero procesos Node identificados con esta integración tras
finalizar; no es una observación SQL posterior. Los quince archivos preexistentes
conservaron sus hashes durante la ejecución. Solo se crea la prueba de integración
y se actualiza este maestro: quedan dieciséis archivos pendientes, sin staging.

Se mantiene L8-D1 pendiente de cierre por observación no validada e integridad final
no verificada. No se aplica corrección ni se repite la ejecución. La causa específica
no está demostrada. L8-C2 permanece APROBADA dentro de su alcance y evidencia histórica.
No se inicia FichaRepository. Sin commit, push, PR, merge ni despliegue.

## L8-D2 — Repositorios de consulta y acceso implementados (22/10/2026)

### Cierre de L8-D1 en su alcance validado

Por autorización del usuario se cierra L8-D1 para el alcance validado: consultas reales
vacías findById=null y listByFicha=[], pruebas simuladas aprobadas e integridad actual
de la base confirmada mediante la comprobación independiente auditada (SUCCESS,
ExitCode 0, 552.17 ms). Esa consulta confirmó ONLINE, ocho tablas vacías, historial y
hashes esperados y huella del catálogo coincidente. No sustituye retrospectivamente
el snapshot final fallido de la integración anterior. OBSERVATION_FAILED queda como
antecedente histórico, sin defecto del repositorio demostrado. Las lecturas positivas
reales siguen pendientes. No se reabre L8-C2 ni se investiga transporte/pooling.

### Implementación L8-D2

Se crean SqlFichaRepository, SqlUserRepository y SqlAssignmentRepository en
api/src/infrastructure/sql/repositories/{ficha,user,assignment}.ts. Los tres implementan
sus interfaces L2, reciben solo SqlSession y usan los codecs existentes. No construyen
conexiones, no abren transacciones ni ejecutan commit/rollback propios. No se modifican
contratos, odbc.ts, session.ts, autorización, HTTP, migraciones o esquema.

Ficha: findById devuelve entidad/null. findByIds deduplica por identidad exacta,
consulta por parámetros varchar(64) y reconstruye el orden de entrada, omitiendo
inexistentes. Procesa lotes de hasta 500 parámetros sin imponer un máximo nuevo al
contrato. Para entrada vacía usa un SELECT sin coincidencias que también comprueba
la vida de la sesión; devuelve []. Mapea dependencia, Unicode y RV, sin nuevos campos.

User: findById y findByIdentity consultan por ID y por tenant/objeto respectivamente;
GUID de entrada canónicos y enlace uniqueidentifier. El mapeo conserva alias Unicode,
Enabled y RV, normalizando solo la representación GUID SQL mediante el codec existente.

Assignment: findById y listByUserAndFicha conservan capacidad, Enabled, fechas UTC y
ValidUntil nullable. La lista usa ORDER BY InsertionOrder ASC, sin filtrar deshabilitadas,
ventanas pasadas o futuras. No toma decisiones de autorización ni de vigencia.

setEnabled de User/Assignment lee el registro en la misma sesión, devuelve NOT_FOUND
si falta y compara la Version opaca L2 con la versión actual antes de codificar RV.
Una versión opaca válida pero distinta produce VERSION_CONFLICT, no SQL_CODEC_INVALID.
El UPDATE solo cambia Enabled, usa parámetros ID varchar(64), versión binary(8) y bit,
condición WHERE Id=@id AND RV=@expectedVersion y OUTPUT INSERTED para obtener la versión
generada por SQL. Cero filas actualizadas produce VERSION_CONFLICT; un error de ejecución
sigue siendo infraestructura SQL_QUERY_FAILED, no se disfraza de conflicto.
No se generan versiones ni se sobrescribe RV. El caller debe conservar la sesión
SERIALIZABLE y coordinar auditoría con sus escrituras cuando se integre el UnitOfWork.

Se crea shared.ts en el mismo directorio para lectura/sanitización, cardinalidad y
comparación de versiones comunes. Las excepciones públicas excluyen mensajes originales,
stacks y objetos del controlador. No se modifica ActivityRepository para adoptar este
helper. check-boundaries.mjs incorpora únicamente los cuatro archivos exactos nuevos,
sin ampliar importaciones desde otras capas.

### Pruebas y resultados

Se crea api/tests/sql-access-repositories.test.mjs, con 48 casos nuevos. Cubren los tres
contratos, SQL y enlaces, mapeos positivos/vacíos, Unicode/GUID/fechas/RV, independencia,
orden y deduplicación con múltiples lotes, sesiones cerradas, errores sanitizados y
concurrencia optimista de setEnabled. Incluyen dos escritores solapados simulados:
solo un UPDATE satisface el predicado y el otro conserva VERSION_CONFLICT; no son
pruebas de concurrencia real ni de persistencia/commit contra SQL Server.

48 casos nuevos + 21 de Activity = 69 pruebas dirigidas aprobadas. Suite API ordinaria:
554 aprobadas, cero fallidas, omitidas o canceladas. Variación respecto al cierre de
implementación anterior: 506 + 48. Compilación TypeScript, contratos y fronteras correctos;
las declaraciones implements comprueban conformidad sin modificar interfaces ni pruebas
de otros repositorios. Las integraciones optativas no forman parte del glob ordinario.

No se ejecutó SQL real, sqlcmd, DML/DDL, fixtures ni migraciones. No hubo instalaciones,
cambios de pooling/timeouts, permisos o conexión HTTP a SQL. No se identificó una
incompatibilidad real contrato/esquema que obligara a detener algún repositorio.

Dictamen: APTO como bloque de implementación y pruebas simuladas de L8-D2, pendiente
de revisión y autorización de integración real. Las lecturas positivas reales, UPDATE
con RV real y concurrencia entre conexiones SQL siguen sin comprobarse. No se habilitan
escrituras funcionales, auditoría o permisos institucionales por implementar estos tipos.

Archivos creados: cuatro fuentes SQL (tres repositorios y shared.ts), y una prueba
consolidada. Modificados: check-boundaries.mjs y este maestro. Se preservan íntegramente
los restantes cambios preexistentes. Sin staging, commit, push, PR, merge o despliegue.

## L8-D3 — Audit, Report e Idempotency SQL implementados (22/10/2026)

Inicio verificado: rama feature/arquitectura-persistencia-pai, HEAD
c59b3928ab8e977a7668d82626f4063e10cefb7d, veintiún archivos pendientes y staging vacío.
Se conservan los cierres aprobados de L8-C2/L8-D1 y el bloque L8-D2. Sin investigación
adicional de transporte, sqlcmd o pooling.

Se crean SqlAuditRepository, SqlReportRepository y SqlIdempotencyRepository en
api/src/infrastructure/sql/repositories/{audit,report,idempotency}.ts. Los siete
repositorios previstos quedan implementados a nivel de código y pruebas con dobles.
Los nuevos adaptadores reciben solo SqlSession, sin pools ni transacciones propias.
No existe conexión SQL/HTTP ni SqlUnitOfWork implementado por esta intervención.

### Operaciones y correspondencia con el esquema

Audit: append y findById, sin update/delete. Serializa los cuatro tipos de AuditChange
mediante reportSnapshot, userSnapshot y assignmentSnapshot existentes. Preserva las
Version históricas opacas: no se convierten a la RV actual. Valida el before nulo
solo en creación y utiliza parámetros nvarchar(max), datetime2(3) UTC e IDs acotados.
Comprueba duplicado por ID y existencia del actor en la misma sesión antes del INSERT.
OUTPUT INSERTED.Id permite confirmar cardinalidad sin necesitar recordset de un INSERT
sin salida. No hay commit independiente ni actualización del historial de auditoría.

Report: findById, findByActivityAndPeriod, create y update. La identidad de periodo
usa nvarchar(128) y codec period, sin normalización. QuantityText usa varchar(max),
nullable y codec DecimalText; no hay conversión numérica ni redondeo. Narrative Unicode,
fechas UTC y RV utilizan los codecs aprobados. create valida duplicados por ID y
actividad/periodo y referencias de actividad y autores. update toma el registro actual,
compara la Version esperada antes de codificarla y ejecuta UPDATE con Id + RV y OUTPUT.
Solo cambia quantity, narrative, state, updatedBy y updatedAt; ignora intentos de
modificar ID, actividad, periodo o creación. La RV devuelta la genera SQL, no JavaScript.

Idempotency: findByScope, reserve y complete. reserve comprueba ID y ámbito completo
(actor, operación, clave), valida fingerprint y actor, e inserta estado reservado sin
sobrescribir registros previos. complete exige existencia, versión actual y estado
reservado; comprueba referencias a reporte/auditoría y que el snapshot after del evento
sea exactamente el resultado de reporte suministrado, usando el codec histórico.
Esa comprobación de consistencia técnica explícita responde al alcance L8-D3: un
resultado incompatible con su evento se rechaza con INCOMPATIBLE_STATE. No define
roles, aprobaciones o flujos institucionales ni exige reconstruir la versión histórica
contra el reporte actual. El adaptador de memoria anterior solo comprobaba existencia
de esas referencias; no se modifica en esta etapa.

complete usa UPDATE condicionado por Id, RV y estado reservado; almacena el reporte
histórico completo en OutcomeReportJson y sus referencias en columnas independientes.
Las lecturas de idempotencia decodifican ese JSON, validan correspondencia del ID y
estado/campos nulos; no hacen JOIN ni reconstruyen el resultado desde Reports. Editar
posteriormente el reporte no cambia el replay almacenado.

Las entradas de escritura se capturan/serializan antes de las esperas para no retener
objetos mutables del caller. Los resultados se reconstruyen con codecs y no exponen
los objetos del transporte. Las sesiones cerradas siguen rechazando operaciones.

### Conflictos, consistencia y límites

Se reutiliza y amplía repositories/shared.ts para categorías sanitizadas y comprobación
de referencias a tablas constantes permitidas. NOT_FOUND, DUPLICATE, VERSION_CONFLICT,
INCOMPATIBLE_STATE y errores SQL conservan categorías separadas y sin stack, mensajes
originales o excepciones del controlador. Versiones opacas válidas pero distintas de
la RV actual son conflictos, no errores de codec. UPDATE con cero filas tras comprobar
la existencia/versión se trata como conflicto; un fallo de ejecución sigue siendo
SQL_QUERY_FAILED. JSON histórico inválido, duplicado o de estructura incoherente se
rechaza mediante los codecs existentes.

Las comprobaciones de ausencia/unicidad y referencias requieren la misma sesión
SERIALIZABLE y restricciones SQL existentes. No sustituyen esas restricciones ni
permiten transacciones por repositorio. El transporte actual no expone de forma segura
números SQL originales: el bloqueo específico de clasificación es que una violación
de unicidad/FK o deadlock originada exclusivamente en el motor no puede traducirse
fiablemente a un conflicto de dominio. Se conserva SQL_QUERY_FAILED y rollback, sin
interpretar texto libre ni inventar DUPLICATE/NOT_FOUND. La implementación dispone de
precomprobaciones semánticas; la traducción fina de errores del motor queda pendiente
de diseño autorizado si resulta necesaria. No se modifica odbc.ts para resolverlo.

No se identificó incompatibilidad estructural contrato/esquema que obligara a detener
un repositorio. Siguen pendientes validación SQL real, comportamiento entre conexiones,
permisos mínimos y SqlUnitOfWork. Este último deberá envolver el contexto y mantener
atomicidad de autorización, escrituras, auditoría e idempotencia, rechazar contextos
vencidos y evitar commits incluso si el callback captura un fallo de repositorio o
omite await. SqlSessionRunner por sí solo no constituye ese UnitOfWork completo.

### Pruebas y resultado

Se crea api/tests/sql-write-repositories.test.mjs: 57 pruebas nuevas aprobadas. Incluyen
contratos, SQL/enlaces, mapeos positivos/vacíos, Unicode/DecimalText/UTC/RV, duplicados,
referencias, campos inmutables, versiones opacas, conflicto de actualización, append-only,
las cuatro variantes de auditoría, JSON con claves duplicadas, reserva/finalización,
replay histórico tras edición, copias defensivas, rollback coordinado simulado, sesiones
cerradas y sanitización. El rollback multi-repositorio está probado con un transporte
doble, no como evidencia de una transacción SQL real ni como SqlUnitOfWork implementado.

Pruebas dirigidas de los siete repositorios: 126 aprobadas, cero fallidas/omitidas.
Suite API ordinaria: 611 aprobadas, cero fallidas, omitidas o canceladas (554 + 57).
Compilación TypeScript, contratos y fronteras correctos. check-boundaries.mjs solo
agrega los tres nombres exactos de repositorio, sin ampliar importaciones desde HTTP.
Durante revisión se corrigió una pérdida de marca nominal al pasar un ID ya validado;
no se alteraron firmas ni tipos públicos y la compilación final está aprobada.

Dictamen: APTO para implementar SqlUnitOfWork en una autorización posterior, con los
límites anteriores explícitos. No equivale a aprobación de integración SQL real ni
habilitación de escrituras operativas. No se comienza SqlUnitOfWork automáticamente.

Archivos creados: tres repositorios y una prueba consolidada. Modificados: shared.ts,
check-boundaries.mjs y este maestro. Los demás archivos preexistentes se conservan.
Sin SQL real, DML/DDL real, fixtures, migraciones, cambios de permisos o configuración,
instalación de dependencias, cambios HTTP/autenticación/autorización, staging, commit,
push, PR, merge o despliegue. L8-C2 no se reabre.

## L8-D4 — SqlUnitOfWork implementado (22/10/2026)

Inicio confirmado: rama feature/arquitectura-persistencia-pai, HEAD
c59b3928ab8e977a7668d82626f4063e10cefb7d, veinticinco archivos pendientes y staging vacío.
Se revisaron el puerto UnitOfWork/TransactionContext, MemoryUnitOfWork/MemorySession,
SqlSessionRunner/SqlSession, errores y constructores de los siete repositorios.

Se crea api/src/infrastructure/sql/unitOfWork.ts. SqlUnitOfWork implements UnitOfWork
recibe el SqlSessionRunner existente; cada runAtomic delega una sola vez en
runner.run('commit', ...). El runner crea la conexión/transacción SERIALIZABLE y
entrega una única SqlSession, compartida por los siete repositorios. El adaptador
no crea otro puerto UnitOfWork, pools, SQL de transacción, conexiones por repositorio
ni commits individuales. No se modifica session.ts ni odbc.ts.

El callback recibe exactamente TransactionContext con fachadas congeladas para sus
siete repositorios y diecinueve métodos. No se exponen repositorios concretos, sesión,
controles de cierre o commit. La misma sesión enlaza lecturas de usuario/asignaciones,
versiones, escritura, auditoría e idempotencia cuando el caller las solicita. El puerto
no ejecuta autorización ni exige auditoría automáticamente: eso continúa siendo
responsabilidad de la capa de aplicación; no se relaja la composición denegatoria.

Un ámbito privado sigue llamadas COMPLETAS de repositorio, incluidas validaciones y
mapeos fuera de session.execute(). Conserva un fallo sanitizado independiente del
objeto entregado al consumidor: capturarlo o mutarlo en el callback no permite commit.
El ámbito deja de aceptar operaciones al terminar el callback, drena las iniciadas
antes de devolver el control al runner y falla si había operaciones pendientes sin
await. Si una operación pendiente falla se conserva su error; si termina correctamente
sigue siendo SQL_SESSION_PENDING y se revierte. Retornar la promesa del repositorio
al callback sí la incorpora al await normal y puede confirmar si todo es correcto.

El contexto vencido devuelve INCOMPATIBLE_STATE sin ejecutar consultas, compatible con
el adaptador de memoria, incluso para findByIds([]) u operaciones que validan antes
de ejecutar SQL. Durante la operación se rechazan llamadas de repositorio solapadas
con SQL_SESSION_BUSY y quedan registradas como fallo; no se añade cola ni reintentos.
Esta restricción respeta el transporte SQL existente, que no admite consultas
concurrentes en una sesión. No se afirma equivalencia de temporización con memoria,
cuyas operaciones sobre mapas son síncronas aunque devuelvan promesas.

El runner existente mantiene la prohibición de transacciones anidadas, incluso si el
callback captura el rechazo. Confirma una sola vez tras el éxito del callback/ámbito,
o intenta rollback y close ante fallo; la promesa externa termina después de su
limpieza. Se preservan sus categorías sanitizadas y resultados ambiguos: un commit
fallido no se declara revertido de forma definitiva; un close fallido después de
commit conserva transactionOutcome='committed'. La limpieza mantiene el error
principal según la política existente, sin modificar el runner.

### Pruebas ejecutadas

Se crea api/tests/sql-unit-of-work.test.mjs con 24 pruebas sintéticas aprobadas.
Cubren siete repositorios/fachadas y sesión/transacción compartida, commit único,
Report+Audit+Idempotency confirmados conjuntamente, fallos de auditoría/idempotencia
que revierten escrituras previas, fallo del callback, conflicto de versión,
infraestructura y errores capturados por el caller. Incluyen validación fuera del
execute, mutación del error recibido, las diecinueve operaciones tras cierre,
operaciones sin await, drenaje de llamadas multiconsulta, solapamiento, anidamiento,
liberación de recursos antes de resolver y nueva operación deliberada tras un fallo.
Comprueban commit ambiguo y close posterior a commit con sus metadatos existentes.

La atomicidad usa un transporte doble con un borrador y confirmación/restauración
simulada. NO es evidencia de atomicidad real de SQL Server, aislamiento entre varias
conexiones, comportamiento de bloqueos o recuperación ante caídas.

Resultados: 24 pruebas nuevas; 150 pruebas dirigidas de UnitOfWork + siete repositorios
aprobadas; suite API ordinaria 635 aprobadas, cero fallidas/omitidas/canceladas
(611 + 24). Compilación TypeScript, contratos y fronteras correctos. No se ejecutan
los archivos optativos de tests/integration ni SQL real. No se cambian pruebas o
contratos públicos previos; implements comprueba el puerto existente al compilar.

### Alcance y dictamen

check-boundaries.mjs solo permite el archivo exacto infrastructure/sql/unitOfWork.ts.
Se mantienen las prohibiciones de importar SQL desde HTTP, composición y otras capas.
No se sustituyen repositorios en memoria ni se cambian autenticación, autorización,
reglas funcionales, versiones, decimales, snapshots o consultas de los repositorios.

Dictamen: APTO para una integración SQL real conjunta, previa autorización. Siguen
pendientes commits/rollbacks reales con datos sintéticos autorizados, concurrencia
entre conexiones y validación con identidad SQL de mínimo privilegio. Se conservan
los límites documentados de clasificación de errores del motor y cierre físico.
Los callers deben usar los repositorios del contexto vigente; el ámbito no coordina
efectos externos o repositorios construidos fuera de ese contexto.

Archivos creados: unitOfWork.ts y sql-unit-of-work.test.mjs. Modificados:
check-boundaries.mjs y este maestro. Los restantes cambios pendientes se preservan;
quedan veintisiete archivos pendientes, staging vacío. Sin SQL real, DML/DDL real,
fixtures, migraciones, cambios de pooling/timeouts/permisos o instalación de dependencias.
Sin conexión SQL/HTTP, staging, commit, push, PR, merge o despliegue. No se ejecuta la
integración conjunta automáticamente. L8-C2 no se reabre.

## L8-D5 — Bloqueada antes de DML por identidad de prueba (22/10/2026)

Se leyó la solicitud adjunta de L8-D5 y se verificó la rama
feature/arquitectura-persistencia-pai, HEAD c59b3928ab8e977a7668d82626f4063e10cefb7d,
veintisiete archivos pendientes, staging vacío, servicio MSSQL$PAIPOC Running y
git diff --check correcto. Se inspeccionaron migración/FK, permisos existentes,
configuración de autenticación y punto de ejecución de SqlUnitOfWork.

Precondición obligatoria de la solicitud: no utilizar la identidad administrativa
de diagnóstico para escrituras y detenerse si no existe una identidad de prueba
adecuada; no crear usuarios, roles o permisos automáticamente.

Se ejecutó una única consulta SQL de metadatos, exclusivamente de lectura, mediante
sqlcmd local Shared Memory y autenticación Windows integrada, con límites 5/5/15.
No se consultaron ni publicaron nombres de identidades, credenciales o mensajes
originales. Resultado sanitizado:
- pai_poc_dev ONLINE.
- effectiveSysadmin=true.
- effectiveDbOwner=true.
- effectiveControlDatabase=true.
- runtimeRoleMembers=0 para pai_api_runtime.
- nonSystemDatabasePrincipals=0 (tipos de usuario/login/grupo, excluidos principales
  de sistema y roles). No se verificó una identidad no administrativa utilizable.

El transporte aprobado usa Trusted_Connection=Yes y la identidad integrada efectiva;
no se identifica una configuración de prueba no administrativa lista para el DML.
Además, el rol de aplicación aprobado tiene INSERT solo sobre Reports, AuditEvents
e IdempotencyRecords; no permite preparar los catálogos de fixtures (usuarios,
dependencias, fichas, actividades y asignaciones). No se amplía ese rol ni se usan
privilegios administrativos para eludir la condición. La preparación futura requiere
una identidad no administrativa y permisos de prueba mínimos expresamente autorizados,
sin ampliar silenciosamente los de la API.

Se detuvo L8-D5 antes de preparar/insertar fixtures o comenzar la integración real.
No se crearon archivos de prueba, usuarios, roles ni permisos. No hubo INSERT,
UPDATE, DELETE, DDL, migraciones, commit, rollback de escrituras o cambios persistentes
intencionales. No se repitió integración ODBC ni se investigaron sqlcmd/pooling.

No se ejecutaron escenarios A–E ni pruebas de integración de los siete repositorios.
No se obtuvieron snapshots inicial/final de las ocho tablas o historial en esta
intervención: la comprobación de seguridad antecedió al inicio de la prueba. La
consulta solo confirmó ONLINE y permisos; no equivale a una verificación actual del
catálogo o de las tablas vacías. La integridad independiente previa y las 635 pruebas
API son antecedentes históricos, no nuevas verificaciones L8-D5. No se repitieron
pruebas sintéticas, suite, TypeScript o build tras constatar el bloqueo: la instrucción
exigía detenerse y no se modificó código de aplicación.

SqlUnitOfWork conserva run('commit') en éxito; el runner permite rollback ante una
excepción del callback. No se altera ese contrato ni se implementa una estrategia
de fixtures/rollback antes de resolver la precondición de identidad. Los mecanismos
de cierre lógico, sanitización y advertencia física siguen intactos.

Dictamen: NO APTO para cerrar L8-D; integración conjunta pendiente de identidad y
permisos mínimos de prueba. L8-C2, el cierre limitado de L8-D1 y las implementaciones
L8-D2–D4 no se reabren ni se presentan como integraciones reales aprobadas.
Solo se actualiza este documento; los otros veintiséis archivos pendientes permanecen
intactos. Sin staging, commit, push, PR, merge ni despliegue. No se habilita SQL en HTTP.

## L8-D5 — Identidad preparada, arnés conjunto y primer intento sin escritor (22/10/2026)

Se conserva como antecedente el bloqueo inicial por identidad descrito arriba. Posteriormente, por autorización expresa, se creó PAIPOC_Test como cuenta Windows estándar, un login Windows, usuario pai_l8d5_test_user y rol pai_l8d5_test. La aplicación administrativa requirió corregir SQL 468 únicamente en dos comparaciones textuales mediante COLLATE Latin1_General_100_BIN2. El script corregido SHA-256 9B8B7802A35EDCEA48A24851329B26C1A00B807053426C43B51F316CE4B8F521 terminó con ExitCode 0. La conexión real restringida verificó identidad, Shared Memory, permisos SELECT/INSERT y UPDATE por columna, ausencia de privilegios administrativos, DELETE/ALTER y escritura de historial. VIEW SECURITY DEFINITION y VIEW PERFORMANCE DEFINITION se reconocieron como implicaciones del VIEW DEFINITION ya autorizado, sin ampliar permisos. Detalles en api/L8D5_Identidad_SQL_Pruebas.md; se mantienen documentadas las ACL Modify heredadas anteriores a esta preparación.

Se preparó un único arnés conjunto para los siete repositorios con escritor Node restringido y observador administrativo exclusivamente de lectura. Los fixtures y operaciones comparten SqlSession/transacción, se fuerza una excepción terminal para rollback y un decorador de pruebas impide llamar al commit nativo. La prueba sintética del mismo ejercicio cubre 19 métodos, resultado histórico de idempotencia, versión obsoleta, invalidación de contexto y fallos de auditoría/idempotencia/limpieza. Suite API: 646 aprobadas (635 anteriores + 11 nuevas). TypeScript, contratos, fronteras y build frontend correctos; aviso de Vite por tamaño del bundle. Los dobles no prueban atomicidad real.

Primer intento: el observador confirmó ONLINE, ocho tablas vacías, hashes e historial y huella recalculada del catálogo. Agotó el plazo de coordinación humana de 600 segundos y terminó con WRITER_NOT_COMPLETED, ExitCode 1 y pool cerrado. El escritor notificó L8D5_CHECK_FAILED sin alcanzar el bloque de construcción del transporte ni emitir L8D5_WRITER_FINISHED. No se capturó conexión del escritor; la observación D indica identidad no disponible, no una fuga demostrada. No se registró errno de red concreto. No se ejecutaron fixtures, métodos reales de repositorios o rollback conjunto. No se hicieron reintentos.

La comprobación final independiente se ejecutó pese al fallo y pasó: ocho tablas vacías, historial idéntico y catálogo sin modificaciones. No se declara validada la ausencia de transacciones del escritor mediante correlación DMV, porque no se capturó identidad. No se modificaron odbc.ts, session.ts, contratos, permisos o configuración; no se activó SQL en HTTP. Los 29 archivos pendientes al iniciar el arnés se preservan, excepto esta actualización documental del maestro.

Nuevos archivos de esta intervención: api/L8D5_Integracion_SQL.md, api/tests/helpers/sql-joint-work.mjs, api/tests/integration/sql-unit-of-work.mjs y api/tests/sql-joint-work.test.mjs. Evidencia sanitizada ignorada por Git: api/.test-tmp/l8d5-joint/result.json. No contiene GUID físicos, identidades personales ni credenciales. Sin staging, commit, push, PR, merge ni despliegue.

Dictamen: NO APTO para cerrar L8-D. El arnés está preparado y su seguridad de rollback probada con dobles, pero sigue pendiente una ejecución SQL real conjunta autorizada y sincronizada con la consola restringida ya lista. No se atribuye este fallo de coordinación a un defecto funcional del transporte o repositorios. No se reabre L8-C2 ni se afirma concurrencia real entre conexiones, persistencia tras reinicio o integración SQL/HTTP.

## L8-D5 — Segunda ejecución coordinada, fallo antes de fixtures (23/10/2026)

La consola PAIPOC_Test se preparó y verificó antes del observador. Se inició únicamente el servicio local PAIPOC, que estaba detenido, sin cambiar configuración o permisos. El observador informó READY y el escritor inició dentro de la ventana de observación; no se repitió la preparación de identidad SQL ni se cambiaron timeouts o pooling. Once pruebas sintéticas del arnés y la comprobación de fronteras pasaron nuevamente. Las 646 pruebas de regresión completa y build frontend anteriores no se presentan como ejecutados otra vez hoy.

Resultado del único intento autorizado de hoy: FAILED en stateBefore, categoría sanitizada SQL_WORK_FAILED. Escritor: connections=1, begins=1, queries=1, methods=[], commitAttempts=0, pending=0, rollbackAttempts=1, rollbackSucceeded=true, closeSucceeded=true. Hubo conexión e inicio de transacción, pero la validación del resultado de estado inicial no pasó. No se registró el campo concreto discrepante. Se detuvo antes del primer INSERT y antes de invocar métodos reales de los repositorios. La apertura estaba configurada para Shared Memory; la comprobación conjunta de estado no quedó aprobada.

Integridad inicial y final correctas: ocho tablas vacías, historial y catálogo sin cambios. Observador, pool y listener cerrados; canal loopback no establecido al terminar. Observación D, sin identidad física capturada: abandonedTransactions=null no equivale a una verificación DMV de cero transacciones. El rollback y cierre lógico sí fueron confirmados, pero sin DML no demuestran rollback conjunto de reporte/auditoría/idempotencia, concurrencia o resultado histórico real.

No se repitió automáticamente la integración y no se modificó código del arnés para forzar éxito. Solo se documentó el resultado en este maestro y api/L8D5_Integracion_SQL.md; evidencia sanitizada ignorada por Git en api/.test-tmp/l8d5-joint/result-second-20261023.json. Sin usuarios/permisos nuevos, DML funcional, DDL, migraciones, cambios ODBC/SqlSession/SqlUnitOfWork, activación SQL/HTTP, staging, commit, push, PR, merge o despliegue.

Dictamen: NO APTO para cerrar L8-D. Se recomienda autorizar únicamente diagnóstico sanitizado por campo en la validación checkState; no se presume la causa ni se relaja la aserción antes de disponer de los valores. No se reabren fases de pooling ni se realiza otro intento real sin autorización.

## L8-D5 — Causa de stateBefore corregida y validada sin escrituras (23/10/2026)

Se instrumentó exclusivamente el arnés para identificar la primera aserción fallida de checkState con proyección sanitizada. El modo aislado --state-only ejecutó una sola consulta bajo PAIPOC_Test sin fixtures. Evidencia inicial: field=controlServer, expected=0, actual=null, originalErrorType=AssertionError, code=ERR_ASSERTION, sqlErrorNumber=null, sin errores técnicos ODBC; rollback y cierre correctos. SQL_WORK_FAILED era la clasificación sanitizada de una aserción del arnés, no un error de permisos demostrado.

Causa: HAS_PERMS_BY_NAME(NULL,'SERVER','CONTROL SERVER') usa un ámbito incorrecto para esa función. Se cambió únicamente el segundo argumento a NULL en stateSql: HAS_PERMS_BY_NAME(NULL,NULL,'CONTROL SERVER'). La aserción 0 permanece estricta y null continúa bloqueando; no se aplicaron COALESCE, cambios de permisos o infraestructura. El diagnóstico de antes y después se conserva sin identidades completas ni datos sensibles.

Se ejecutaron solo seis pruebas sintéticas dirigidas de checkState y la comprobación local necesaria. Resultado real posterior: state-only OK, una consulta, cero escrituras e intentos de commit, rollbackSucceeded=true, closeSucceeded=true, category/diagnostic=null y technicalFailures=[]. No se repitieron las 646 pruebas ni la integración completa. SqlSession, ODBC, SqlUnitOfWork, contratos, esquema, migraciones, seguridad y HTTP permanecen intactos.

Archivos de este ajuste: tests/helpers/sql-joint-work.mjs (diagnóstico y expresión SQL), tests/integration/sql-unit-of-work.mjs (modo aislado de lectura), tests/sql-joint-state.test.mjs (seis pruebas dirigidas), api/L8D5_Integracion_SQL.md y este maestro. Dictamen: APTO para reintentar L8-D5 bajo nueva ejecución controlada autorizada; NO se declara cerrado L8-D ni probada atomicidad real de reportes/auditoría/idempotencia. Sin staging, commit, push, PR, merge o despliegue.

## L8-D5 — Nuevo intento autorizado tras stateBefore correcto (23/10/2026)

Se conserva como antecedente un intento previo del observador que no emitió READY: OBSERVER_PRECONDITION_FAILED, sin escritor, con integridad inicial/final no verificada y cierre del observador confirmado. No se atribuye una causa específica a esa categoría sanitizada.

Con nueva autorización expresa, el observador emitió READY: base ONLINE, ocho tablas vacías, historial y hashes originales válidos y huella del catálogo coincidente. El usuario ejecutó una sola vez el escritor desde la consola PAIPOC_Test preparada. stateBefore y la captura independiente de la identidad escritora pasaron antes del primer INSERT: autenticación integrada, Shared Memory, base pai_poc_dev, identidad restringida sin privilegios administrativos y una transacción SERIALIZABLE activa.

El escritor falló en fixtureInsert con SQL_QUERY_FAILED. El registro contiene connections=1, begins=1, queries=2, methods=[], pending=0, commitAttempts=0, rollbackAttempts=1, rollbackSucceeded=true y closeSucceeded=true. Por el orden del arnés, la segunda consulta corresponde al primer INSERT de fixtures, en pai.InstitutionalUsers (Id, TenantId, DirectoryObjectId, Alias, Enabled), parametrizado y con OUTPUT INSERTED.Id. El error público no conserva un número SQL ni detalle suficiente para distinguir permisos, restricción, enlace de parámetros u otro fallo de ejecución. No se afirma que el INSERT se completara; ningún método de repositorio llegó a ejecutarse.

Se ejecutaron rollback y cierre lógico; no hubo intento de commit ni operaciones pendientes al finalizar. El snapshot final independiente pasó: ocho tablas vacías, historial completo idéntico y catálogo sin cambios. Esto demuestra ausencia de fixtures persistentes tras este intento, pero no valida aún atomicidad conjunta de Report/Audit/Idempotency ni sus métodos positivos.

La correlación exacta de la identidad capturada produjo clasificación B: CONNECTION_STILL_VISIBLE, sleeping, cero transacciones abiertas, solicitudes, transacciones de usuario, bloqueos y esperas. Se registra como advertencia física no bloqueante conforme al criterio aprobado; no es la causa del fallo funcional. El observador confirmó cierre de su pool. No se investigó pooling ni se repitió la integración.

Dictamen: NO APTO para cerrar L8-D. Bloqueo concreto: primera inserción del fixture, categoría SQL_QUERY_FAILED sin causa raíz identificable en la evidencia disponible. Próximo paso mínimo, sujeto a autorización: diagnóstico sanitizado de esa operación específica, sin ampliar permisos ni modificar infraestructura para forzar éxito. No se ejecutó regresión general ni se modificaron ODBC, SqlSession, SqlUnitOfWork, migraciones, autenticación o HTTP. La intermitencia histórica permanece sin causa confirmada. Sin staging, commit, push, PR, merge o despliegue.

## Cierre vigente de L8-D y preparación controlada de L8-E (23/10/2026)

Por autorización del usuario se registra el dictamen APTO PARA CERRAR L8-D EN EL ALCANCE DE LA PoC LOCAL. Se conservan arriba los intentos anteriores como historia. La última integración conjunta real finalizó OK/ExitCode 0 bajo PAIPOC_Test, Windows integrada y Shared Memory: siete repositorios, diecinueve métodos y cincuenta y dos consultas SQL, una sesión y una transacción SERIALIZABLE compartidas. Rollback conjunto satisfactorio, cero intentos de commit, cero operaciones pendientes, cierre lógico e invalidación del contexto confirmados. Se verificaron lecturas positivas, creación/actualización de reportes, auditoría, reserva/finalización de idempotencia, resultado histórico y versión obsoleta.

El observador independiente, exclusivamente de lectura, confirmó las ocho tablas vacías antes y después, historial completo y huella del catálogo intactos, y cero transacciones abandonadas. CONNECTION_STILL_VISIBLE quedó como advertencia física no bloqueante de una sesión sleeping sin actividad. No se declara causalidad de pooling ni resuelta la intermitencia histórica de sqlcmd/ODBC/catálogo. La salida del escritor compartida por el usuario aporta queries=52; el resumen del observador en api/.test-tmp/l8d5-joint/result.json aporta el resto de comprobaciones sanitizadas. No se guardan GUID físicos, identidades personales ni secretos.

La etiqueta residual category=L8D5_CHECK_FAILED con status=OK era un defecto de presentación del arnés. Se corrigió para devolver category=null en éxito y conservar categorías controladas en fallos; no cambió lógica transaccional ni seguridad. Pruebas dirigidas actuales: 19 aprobadas sin SQL real. No se repitió la integración ni la suite histórica de 646 pruebas durante este cierre. No se inventa commit de L8-D: sigue pendiente de revisión/commit.

Límites no cubiertos: SQL en HTTP, concurrencia entre conexiones, commit duradero, reinicio/recuperación, Entra real y producción. La política temporal de asignaciones, roles y flujos de Planeación continúa sin aprobación; no se convierte el fixture en regla institucional.

L8-E se prepara solo como diseño en api/L8D5_Integracion_SQL.md: reutilizar createApplicationHandlers(identity, work, authorization, clock, tools), que ya recibe una única UnitOfWork compartida por consultas y reportes. La MemoryUnitOfWork vacía se instancia hoy en src/composition/queries.ts; las cinco rutas funcionales se registran juntas en src/functions/fichas.ts. Propuesta pendiente de autorización: selector local cerrado PAI_API_PERSISTENCE (memory predeterminado, sql-local explícito), sin fallback silencioso, y fábrica pequeña de SqlUnitOfWork/SqlSessionRunner/LocalOdbcTransport, con controlador nativo diferido. No se creó ni activó selector alguno.

Puntos que requieren control antes de una activación: frontera actual que prohíbe SQL desde composición; rechazo de WEBSITE_HOSTNAME incluso local por localOnly del transporte, distinto de la barrera de Core Tools; identidad de proceso Functions no administrativa, sin reutilizar al observador administrativo; política isApplicable=false conservada; ausencia de prueba de commit nativo en L8-D. Auth L4-A y autorización L4-B continúan intactas, con acceso por ficha/capacidad dentro de runAtomic y errores HTTP uniformes. La selección de SQL no debe habilitar acceso ni fixtures automáticamente.

Siguiente trabajo recomendado, sujeto a autorización: implementación de DI/selector y pruebas con dobles, sin conexiones reales ni activación SQL/HTTP, y después validación real separada bajo identidad restringida. No hay cambios en endpoints, configuración activa, permisos, infraestructura SQL o autenticación en este cierre. Sin staging, commit, push, PR, merge ni despliegue; L8-E no está implementada.
## L8-E1 — Composición y selección implementadas con dobles (23/10/2026)

Este incremento implementa el diseño previo de selección, sin ejecutar SQL real ni activar valores de entorno. PAI_API_PERSISTENCE ausente o exactamente memory selecciona MemoryUnitOfWork vacía; exactamente sql-local selecciona createLocalSqlUnitOfWork. Valores vacíos, desconocidos, con espacios o mayúsculas distintas fallan cerrados. No se normalizan ni se interpretan como memoria. El punto de composición entrega handlers de indisponibilidad 500 genéricos ante configuración inválida o fallo de construcción SQL; nunca hace fallback silencioso.

functions/fichas.ts entrega el selector a createLocalQueryHandlers. composition/queries.ts selecciona una sola UnitOfWork y reutiliza createApplicationHandlers para ReadFichaQueries y ReportService. Factories opcionales son DI exclusiva de código confiable, no datos HTTP. La política local isApplicable=false se conserva en createLocalAuthorization; su extracción permite probar directamente el comportamiento vigente sin introducir una política nueva.

Nueva composition/sql.ts: construye SqlUnitOfWork sobre SqlSessionRunner y LocalOdbcTransport. La construcción no conecta. createRequire prepara un cargador cuya única ruta permitida es mssql/msnodesqlv8.js; la carga nativa queda diferida hasta connect, bajo las barreras existentes del transporte. Para pruebas, la fábrica recibe SqlTransport simulado. No se creó proveedor de identidad ficticia ni un modo operativo de pruebas en el host.

Las fronteras admiten únicamente que composition/queries.ts invoque composition/sql.ts, y que esta fábrica importe UnitOfWork y los tres módulos SQL constructores. Se mantiene prohibición de SQL directo desde Functions, HTTP, dominio, aplicación y otros adaptadores. Functions solo puede acceder a composition/queries.ts, sin saltar a la fábrica SQL. node:module y las llamadas createRequire/loadNative se limitan al archivo y argumento literales autorizados; importaciones dinámicas generales siguen prohibidas. Pruebas negativas cubren rutas arbitrarias, variables, repositorios directos y acceso desde capas no autorizadas.

Validación final: npm run build correcto (fronteras, contratos TypeScript y compilación). node --test tests/composition-persistence.test.mjs tests/boundaries.test.mjs tests/http-fichas.test.mjs tests/http-reportes.test.mjs: 131 aprobadas, cero fallos. De ellas, 17 son pruebas nuevas de composición y 36 de fronteras; las restantes 78 cubren HTTP sobre dobles/memoria y JWT sintéticos de pruebas, sin conexión institucional. Dos casos nuevos de frontera inicialmente usaron una ruta relativa incorrecta; se corrigieron las rutas de prueba, sin eliminar ni relajar las aserciones. No se ejecutó la suite completa histórica.

Un proceso limpio bloqueó la carga de mssql/msnodesqlv8 antes de importar composición: ambos modos se construyeron y health respondió 200 con nativeLoads=0. Otras pruebas comprobaron fábrica SQL seleccionada exactamente una vez, fallo sin fallback, sanitización de errores, la misma instancia de UnitOfWork para consultas/reportes, autorización temporal denegada y ausencia de acceso a persistencia antes de autenticar. El commit ejercitado en el test de fábrica usa exclusivamente un transporte doble; no demuestra commit real SQL.

No se modificaron ODBC, SqlSession, SqlUnitOfWork, repositorios, contratos L2, autenticación institucional, configuración WEBSITE_HOSTNAME, permisos, migraciones o paquetes. No se crearon ni activaron archivos de entorno ni se inició Functions contra SQL. La selección ya está implementada, pero no constituye autorización de activación real. La incompatibilidad potencial de la barrera WEBSITE_HOSTNAME con Core Tools local se mantiene para L8-E2 y requiere cambio puntual autorizado; no se elude borrando el marcador. La identidad del proceso Functions deberá ser restringida y la política temporal seguirá denegando. Commit duradero, concurrencia entre conexiones, HTTP SQL/Entra reales y producción continúan pendientes.

Archivos de este incremento: src/composition/queries.ts, src/composition/sql.ts (nuevo), src/functions/fichas.ts, scripts/check-boundaries.mjs, tests/boundaries.test.mjs, tests/composition-persistence.test.mjs (nuevo), api/L8D5_Integracion_SQL.md y documento maestro. L8-D permanece cerrada en su alcance validado. Dictamen L8-E1: APTO para preparar L8-E2 bajo nueva autorización, sin iniciarla automáticamente. Sin staging, commit, push, PR, merge ni despliegue.
## L8-E2 — Barrera local preparada; acceso a Core Tools pendiente (23/10/2026)

Se implementó únicamente la excepción local necesaria de WEBSITE_HOSTNAME en la barrera del transporte SQL, conservando la transacción, los parámetros y los tiempos de espera. La excepción requiere conjuntamente hostname loopback válido, PAI_POC_LOCAL_ONLY=1, Development, runtime node, sql-local y Azurite explícito sin claves alternativas. Marcadores de alojamiento, producción o señales inconsistentes siguen rechazados. Los diagnósticos standalone conservan su contrato. Estas señales de configuración no equivalen a autenticación ni prueban criptográficamente el origen del proceso.

Build TypeScript/contratos/fronteras correcto y 191 pruebas dirigidas aprobadas con dobles/memoria. Autenticación L4-A, autorización L4-B y política temporal de denegación permanecen intactas. Se prepararon scripts/start-http-sql-local.ps1 y scripts/check-http-sql-identity.mjs para comprobar accesos/token Windows e identidad SQL de solo lectura, seleccionar sql-local únicamente en el proceso y reutilizar el arranque loopback sin recompilar bajo la cuenta restringida.

La comprobación real bajo PAIPOC_Test falló en CORE_TOOLS_EXECUTE_ACCESS antes de consultar SQL o iniciar Functions. Pasaron identidad/token Windows no administrativo, lectura del proyecto y ejecución de Node. La cuenta está habilitada y no tiene membresía directa en Administrators. Las ACL inspeccionadas de func.cmd, main.js y func.exe no contienen permisos para la cuenta o los grupos estándar comprobados. No se concedió acceso ni se amplió SQL. El procedimiento se endureció para comprobar lectura y ejecutar solo el func.exe existente durante el preflight, sin invocar bootstrap/instalación; no se repitió tras el fallo.

Detalles y alcance mínimo de lectura/ejecución propuesto, todavía NO aplicado: api/L8E2_HTTP_SQL_Local.md. Se limita a func.cmd, directorios de travesía, lib/main.js y bin de azure-functions-core-tools bajo el alias NVM; no incluye Modify, FullControl o escritura general en el repositorio. El destino real de los enlaces se verificará antes de cualquier futura ACL autorizada.

No arrancó el host, no se ejecutó health real, no se revalidó identidad SQL en este preflight y no se realizaron escrituras, fixtures, DDL, cambios de permisos, entorno permanente o despliegues. No se deduce compatibilidad real de Core Tools a partir de las pruebas con dobles. Dictamen L8-E2: NO APTO operativo hasta resolver el acceso mínimo y comprobar arranque/health bajo identidad restringida. L8-D permanece cerrada; no se habilitan pruebas HTTP de escritura ni etapas posteriores. Sin staging, commit, push, PR o merge.
## Aplicación de ACL autorizadas y nueva barrera de directorio padre (23/10/2026)

El usuario autorizó lectura/ejecución de Core Tools y travesía de sus padres. Se verificó C:\nvm4w\nodejs como enlace al directorio real de la versión v24.22.0 y se aplicaron las ACL sobre ese destino, no sobre una ruta supuesta. Los componentes func.cmd, lib/main.js y bin/func.exe existen. La cuenta actual, aunque no tiene token administrativo, pudo aplicar las ACL como titular con derechos suficientes; no fue necesario elevar ni solicitar contraseña.

ACL concedidas únicamente al SID de PAIPOC_Test: ReadAndExecute en func.cmd y lib/main.js; Traverse y ReadAttributes, sin propagación, en node_modules, azure-functions-core-tools y lib; ReadAndExecute con herencia solo en el subárbol bin. La comprobación de func.exe confirmó la regla heredada de lectura/ejecución. En los objetos modificados se compararon y conservaron las reglas de los demás principales. No se concedió Modify/FullControl ni escritura; no se modificaron permisos del repositorio o SQL. Se guardó copia de las ACL previas en un directorio temporal privado fuera de Git para trazabilidad/reversión.

La comprobación real en PAIPOC_Test ejecutó func.cmd --version y falló antes de Core Tools: EPERM, errno -4048, syscall lstat, en AppData del perfil que contiene la instalación NVM. Node.js v24.22.0 sí se ejecutó, pero no pudo resolver el destino real del main.js a través de ese padre. No se conserva en este documento el nombre personal del perfil. El preflight condicionado a ExitCode 0 no se ejecutó.

Se detuvo la secuencia conforme a la instrucción expresa del usuario: no se ampliaron automáticamente permisos sobre el perfil o AppData. La necesidad mínima que debe autorizarse/revisarse es ReadAttributes y Traverse del directorio AppData específico del perfil titular de NVM, sin listado de contenido, escritura ni propagación a hijos. Esto no equivale a autorizar acceso general a todo AppData; tampoco demuestra que no exista otra barrera posterior. No se concedió ese permiso en esta intervención.

Resultado: func --version sin versión de Core Tools; preflight SQL, arranque Functions y GET health no alcanzados. No se inició Azurite ni ningún host. No se realizaron conexiones SQL, fixtures, escrituras, cambios de señales de entorno o configuración permanente. No se modificó código de producción ni se repitieron pruebas generales. La identidad SQL restringida conserva su validación histórica de L8-D, sin nueva comprobación en este intento.

Dictamen vigente: NO APTO para pruebas HTTP/SQL funcionales hasta resolver la lectura de metadatos del padre AppData y completar las verificaciones. Se preservan las ACL mínimas ya aplicadas, sin revertirlas ni ampliarlas. Sin staging, commit, push, PR, merge ni despliegue.
## Corrección puntual de AppData validada; nuevo bloqueo en Local (23/10/2026)

Se confirmó que el AppData derivado del destino real C:\nvm4w\nodejs/v24.22.0 coincidía exactamente con el directorio del error anterior. Su propietario coincidía con el titular actual de la instalación; no había una ACE directa para PAIPOC_Test. Se añadió exclusivamente a ese SID una ACE Allow con máscara 160 (ReadAttributes | Traverse), AceFlags=None: sin herencia, ListDirectory/ReadData, escritura, Modify, FullControl, ChangePermissions o TakeOwnership. Se utilizó una ACE con máscara exacta para no incorporar Synchronize automáticamente. La verificación posterior confirmó que propietario y ACE de los demás principales no cambiaron. Se conserva copia privada de la ACL previa fuera de Git.

La revisión automática impidió una lectura auxiliar por falta de créditos; esa lectura no se ejecutó. Al reanudar por instrucción del usuario, se recuperó el resultado satisfactorio de la operación ya iniciada, sin aplicar otra vez la ACE ni eludir la revisión.

El primer bloque de validación pegado por el usuario se aplanó y PowerShell lo rechazó como sintaxis; no ejecutó SQL ni Core Tools. Se preparó solo un diagnóstico temporal ignorado por Git en api/.test-tmp/l8e2-host/check-metadata.mjs. Su ejecución real bajo PAIPOC_Test confirmó LSTAT_APPDATA / OK. El defecto EPERM del AppData original está resuelto y verificado.

La siguiente ejecución de func.cmd --version encontró otro EPERM, errno -4048, syscall lstat, esta vez en AppData\Local del mismo perfil titular de NVM. No se publica el nombre personal del perfil. Es un directorio distinto, no cubierto por la ACE anterior de ámbito no heredable. Conforme a la instrucción del usuario se detuvo la secuencia; no se modificó Local ni otro directorio y no se repitió func. La necesidad mínima pendiente es comprobar/autorizar por separado ReadAttributes y Traverse únicamente en el Local exacto, sin herencia ni listado/escritura; no se presupone acceso a otros padres o descendientes.

Core Tools no devolvió versión. Preflight SQL, identidad SQL efectiva del nuevo host, arranque Functions y health no alcanzados. No hubo conexiones SQL, DML/DDL, fixtures, cambios de permisos SQL, escrituras HTTP o configuración permanente. No se modificó código fuente de PAI Digital. Dictamen: AppData corregido; NO APTO todavía para completar L8-E2 por el acceso pendiente a Local. Sin staging, commit, push, PR, merge ni despliegue.
## Acceso mínimo de Local aplicado por autorización posterior (23/10/2026)

El usuario autorizó resolver el nuevo acceso. Se derivó Local del destino real de NVM v24.22.0 y se confirmó coincidencia exacta con el AppData\Local del EPERM anterior. Se añadió exclusivamente para PAIPOC_Test una ACE Allow de máscara 160 (ReadAttributes | Traverse), AceFlags=None, sin herencia, listado, escritura, Modify, FullControl, ChangePermissions o TakeOwnership. La verificación confirmó propietario y ACE de los demás principales intactos; se conservó una copia privada de la ACL anterior fuera de Git. No se aplicaron permisos en otros directorios.

La modificación terminó satisfactoriamente. Se solicitó una validación de func.cmd --version desde la consola restringida. Hasta recibir ese resultado no se considera probado el arranque de Core Tools ni se ejecutan preflight SQL, host o health. La corrección previa de AppData conserva su lstat real OK. No hubo cambios de código, SQL, configuración permanente o pruebas generales. Sin staging, commit, push, PR, merge ni despliegue.
## Resultado vigente: herramientas independientes y health real aprobados (23/10/2026)

Los bloqueos de acceso descritos arriba se conservan como antecedentes. Tras confirmar el nuevo EPERM en AppData\Local\nvm se aplicó únicamente sobre ese directorio real una ACE Allow para PAIPOC_Test: máscara 160 (ReadAttributes | Traverse), sin herencia. Se verificaron propietario y restantes ACE intactos. El intento posterior con la instalación NVM privada siguió sin superar CORE_TOOLS_EXECUTE_ACCESS; no se concedieron más accesos al perfil privado.

Se preparó una copia independiente de las herramientas ya instaladas en D:\PAI\tools\pai-local-24.22.0-4.16.0: Node.js 24.22.0 y Core Tools 4.16.0. Se compararon por SHA-256 los 9.016 archivos de origen y destino; coincidieron. Las firmas Authenticode de node.exe y func.exe resultaron válidas. PAIPOC_Test tiene únicamente lectura/ejecución heredable en este árbol nuevo; no se concedieron privilegios administrativos ni modificación general sobre el repositorio. No se instalaron dependencias de aplicación ni se descargaron versiones adicionales.

scripts/start-http-sql-local.ps1 admite -ToolsDirectory, selecciona explícitamente node.exe/func.cmd de ese directorio y verifica la versión mediante el lanzador real. Usa el perfil propio de la cuenta restringida obtenido por SID, evitando cachés/TEMP heredados del perfil que inició la consola. PATH, USERPROFILE, APPDATA, LOCALAPPDATA, TEMP, TMP y la selección de persistencia se limitan al proceso y se restauran mediante finally. No se guarda sql-local en archivos de configuración ni se incorporan contraseñas.

Comando validado desde la consola PAIPOC_Test:

```powershell
& 'D:/PAI/pai-digital-react/api/scripts/start-http-sql-local.ps1' -ToolsDirectory 'D:/PAI/tools/pai-local-24.22.0-4.16.0'
```

Resultados reales:

- func --version: 4.16.0; runtime Functions 4.1054.250.26428.
- HOST_PREFLIGHT: OK, identidad Windows esperada, token no administrativo, identidad SQL esperada, sin privilegios administrativos SQL y transporte Shared memory. Consulta SQL exclusivamente SELECT, writes=0.
- Host con selección sql-local solo en el proceso; seis funciones registradas. Se comprobó el propietario efectivo del proceso func.exe como la cuenta restringida esperada, sin publicar nombres personales.
- Listener HTTP observado únicamente en 127.0.0.1:7071. Azurite de prueba escuchó únicamente en loopback, puertos 10000–10002.
- Única solicitud HTTP: GET /api/poc/health. HTTP 200, cuerpo {"status":"ok","service":"pai-api-poc","stage":"L1","mode":"local-only"}.
- El usuario cerró Core Tools con Ctrl+C y confirmó la vuelta a consola. Se verificó la desaparición del listener HTTP y se detuvieron exclusivamente Azurite y su lanzador de prueba.

No se invocaron endpoints funcionales, no hubo fixtures, DML/DDL, cambios de permisos SQL ni modificaciones de repositorios, SqlSession o SqlUnitOfWork en esta corrección. La política temporal de denegación de asignaciones y la autenticación institucional permanecen intactas. Las 191 pruebas dirigidas y compilación anteriores son evidencia histórica; no se repitió una suite general para resolver este acceso.

Límite: health y el preflight SQL separado no prueban consultas SQL desde los endpoints protegidos, JWT reales, autorización positiva ni escrituras HTTP/SQL. La intermitencia histórica de sqlcmd no se declara resuelta.

Dictamen vigente: APTO para preparar una validación HTTP/SQL funcional controlada con autorización posterior. Acceso, preflight, arranque local y health completados; no se ejecutan automáticamente pruebas funcionales, escrituras ni despliegues. Sin staging ni commit.
## Validación funcional HTTP/SQL de lectura: bloqueo confirmado de identidad (23/10/2026)

Se inició de nuevo Core Tools 4.16.0 con las herramientas independientes, bajo PAIPOC_Test, sql-local explícito solo en el proceso y listener 127.0.0.1:7071. Se verificó el propietario restringido de func.exe. El preflight real indicó identidad Windows y SQL esperadas, sin privilegios administrativos efectivos y transporte Shared memory, writes=0. La consola restringida confirmó identityConfigurationPresent=false: PAI_API_IDENTITY_CONFIG no estaba definida. No se introdujo configuración sintética ni se adquirieron o registraron tokens institucionales.

Se enviaron exactamente siete solicitudes GET, sin POST/PATCH ni fixtures:

| Endpoint | Credencial | HTTP | Resultado |
|---|---|---|---|
| /api/poc/health | Ninguna | 200 | Diagnóstico local correcto |
| /api/poc/fichas/poc-http-missing-ficha | Ninguna y Bearer inválido sintético, dos solicitudes | 500 en ambas | INTERNAL_ERROR genérico |
| /api/poc/fichas/poc-http-missing-ficha/actividades | Ninguna y Bearer inválido sintético, dos solicitudes | 500 en ambas | INTERNAL_ERROR genérico |
| /api/poc/reportes/poc-http-missing-report | Ninguna y Bearer inválido sintético, dos solicitudes | 500 en ambas | INTERNAL_ERROR genérico |

Todas conservaron Cache-Control: no-store. Los errores respondieron únicamente el código y mensaje públicos previstos; no se registraron salidas SQL crudas, identidades personales, tokens ni excepciones originales. Que Core Tools registre la invocación como Succeeded significa que el controlador terminó; no convierte estos HTTP 500 en respuestas funcionales satisfactorias.

Recorrido comprobado por inspección: functions/fichas.ts → createLocalQueryHandlers → configuración Entra → createPersistence → fábrica SQL → SqlUnitOfWork → servicios. En esta ejecución, la ausencia de configuración provoca el retorno de unavailableQuery antes de llamar a createPersistence. Por tanto, sql-local fue solicitado en el entorno, pero SqlUnitOfWork no fue construido por esos controladores y ninguna consulta de repositorio SQL fue ejecutada por las solicitudes HTTP. No hubo fallback a memoria.

Con configuración válida, la validación Bearer/JWT precede a runAtomic. En base vacía y con una identidad auténtica válida, la autorización de ficha consultaría primero SqlUserRepository.findByIdentity (SELECT parametrizado sobre pai.InstitutionalUsers por TenantId y DirectoryObjectId) y denegaría el acceso al no existir usuario. Este recorrido es una previsión del código, no evidencia de una consulta HTTP/SQL ejecutada en esta prueba. La política isApplicable: () => false permanece intacta. No se probaron autorización positiva, JWT institucional válido ni respuestas 404 autenticadas de base vacía.

Pruebas dirigidas existentes: 17/17 de composition-persistence.test.mjs aprobadas, sin SQL ni red; verifican selector, ausencia de fallback, fábrica diferida y autenticación previa a persistencia. Los casos con dobles quedan expresamente separados de la evidencia HTTP real. No se modificó código de producción ni se repitió la suite general.

El observador independiente reutilizó runSqlcmd del ejecutor auditado y su consulta de integridad aprobada, solo de lectura. Inicial: SUCCESS, ExitCode 0, 818,24 ms. Final: SUCCESS, ExitCode 0, 462,93 ms. Ambos validaron pai_poc_dev ONLINE, las ocho tablas funcionales presentes y vacías, migración 0001_initial con hashes originales y huella de catálogo esperada. Las consultas SQL reales de esta intervención fueron las del preflight y del observador; ninguna se atribuye a los endpoints funcionales.

El usuario cerró el host con Ctrl+C. Se retiraron Azurite y su lanzador de prueba. Las evidencias sanitizadas y el arnés temporal GET permanecen únicamente en api/.test-tmp/l8e2-functional, ignorado por Git. No se alteraron permisos SQL, esquema, migraciones, repositorios, UnitOfWork, autenticación o autorización.

Dictamen: NO APTO para pasar a pruebas de escritura duradera. El arranque y health siguen validados; la ejecución de repositorios SQL desde HTTP permanece bloqueada por la configuración Entra ausente y la falta de un access token válido para la API. El siguiente paso requiere disponer de la configuración institucional aprobada y un mecanismo seguro de obtención/uso del token, sin copiarlo a documentación o evidencias. No se recomienda resolverlo desactivando autenticación ni cambiando la política temporal. Sin staging, commit, push, PR, merge ni despliegue.
## L8-E3 — Preparación Entra: valores administrativos pendientes (23/10/2026)

Diagnóstico estático del validador real: api/src/infrastructure/identity/config.ts, validator.ts, normalize.ts y keys.ts. La configuración PAI_API_IDENTITY_CONFIG exige tenantId (GUID no nulo), audience (GUID Application/Client ID del recurso API, no de la SPA ni Graph), requiredScope (un único nombre delegado exacto, sensible a mayúsculas, no openid/profile/email/offline_access), tokenVersion=2.0, clockToleranceSeconds entero 0–60 y allowedClientIds (1–100 GUID de clientes aprobados, comprobados contra azp). No se prescribe una tolerancia institucional nueva: debe suministrarse explícitamente dentro del rango admitido.

Para el tenant aprobado T se derivan exactamente issuer=https://login.microsoftonline.com/T/v2.0, metadataUrl=https://login.microsoftonline.com/T/v2.0/.well-known/openid-configuration y jwksUrl=https://login.microsoftonline.com/T/discovery/v2.0/keys. Se conservan firma RS256 con clave pública RSA de al menos 2048 bits, expiración, nbf, tid/oid, audience, issuer, azp admitido y scp requerido. No se admiten tokens app-only: roles no sustituye scp, ni las capacidades de ficha constituyen automáticamente scopes Entra. La API no requiere client secret para validar tokens.

Disponibilidad local comprobada sin publicar valores: .env.local contiene VITE_ENTRA_TENANT_ID y VITE_ENTRA_CLIENT_ID con forma GUID; src/auth/msalConfig.ts los utiliza para la SPA y solicita únicamente openid/profile. No se reutilizó el Client ID de la SPA como audience API. PAI_API_IDENTITY_CONFIG está ausente. La documentación histórica registra como pendientes el registro propio de API, scope, clientes/consentimiento y adquisición de tokens para la API. Esto no permite afirmar que no exista un registro remoto: su existencia/finalidad/autorización no están verificadas.

Consulta local Azure CLI account show: sesión disponible, tenant distinto del configurado en la SPA. No se mostraron cuentas ni identificadores y no se consultaron aplicaciones de ese tenant. No se inició login, cambió contexto, solicitó token ni realizó cambios Entra. La presencia de herramientas Azure CLI/Graph no prueba acceso autorizado al tenant objetivo.

Se requiere confirmación de un administrador autorizado de:

1. Tenant ID definitivo de PAI y confirmación de que corresponde al entorno de pruebas aprobado.
2. Registro existente y autorizado del recurso API: Application/Client ID, Application ID URI y finalidad. No confundir Application ID con Object ID.
3. Scope delegado habilitado: nombre exacto para requiredScope y URI completo para solicitarlo. No inventar api:// ni reutilizar Graph.
4. Cliente interactivo aprobado: Application/Client ID para allowedClientIds, plataforma/redirect URI existente y flujo permitido; consentimiento ya vigente para el scope. No se aceptarán consentimientos nuevos durante esta fase.
5. Configuración del recurso que emita access tokens v2: api.requestedAccessTokenVersion=2. Usar login v2 por sí solo no garantiza el formato del access token.
6. Usuario institucional autorizado para la prueba y tolerancia de reloj acordada; no se necesitan su contraseña, ID token, access token o secretos en el chat.

Procedimiento local preparado, pendiente de esos valores: desde PAIPOC_Test, introducir únicamente los valores públicos aprobados mediante Read-Host o un objeto PowerShell en memoria; construir el JSON de IdentityConfiguration con las URLs derivadas del tenant; conservar el valor previo de PAI_API_IDENTITY_CONFIG, asignar el JSON con [Environment]::SetEnvironmentVariable(...,'Process') y ejecutar start-http-sql-local.ps1 -ToolsDirectory D:/PAI/tools/pai-local-24.22.0-4.16.0 dentro de try/finally que restaure el valor previo. sql-local continúa seleccionado y restaurado por ese lanzador. No escribir JSON en .env, local.settings.json, perfiles, scripts persistentes ni configuración de usuario/máquina. No construir configuración desde claims no verificados de un JWT.

Token de prueba: utilizar MSAL y autenticación interactiva Authorization Code + PKCE con el cliente y redirect URI ya aprobados, solicitando el URI completo del scope de la API. Mantener access token y caché del arnés exclusivamente en memoria; enviarlo solo como Authorization: Bearer a la API loopback. No usar ID token, token de Graph o credenciales de aplicación como sustitutos. No copiar tokens a chat, argumentos de proceso, historial PowerShell, archivos o evidencia. Si falta consentimiento o el registro no permite el flujo, detenerse: no aceptar nuevas concesiones ni modificar Entra. La cuenta Windows PAIPOC_Test y el usuario institucional Entra son identidades distintas con propósitos distintos.

Validación prevista, no ejecutada en L8-E3: configuración válida sin Bearer → 401; Bearer inválido → 401; access token institucional válido → ejecutar servicios y autorización existente. Con ocho tablas vacías, se espera denegación 404 uniforme, no 403 ni 200 de datos: para ficha/actividades la autorización consultaría SqlUserRepository.findByIdentity y no encontraría usuario. Esa denegación aún puede demostrar una lectura SQL real, si se correlaciona adecuadamente. La política temporal de asignaciones continúa denegando y no se modifica para obtener resultados positivos. No se atribuye una consulta a SQL solo por un HTTP 404 o por health 200.

Resultado actual: BLOQUEADA POR CONFIGURACION ENTRA NO ACREDITADA. No se arrancó host, adquirió token ni repitieron pruebas HTTP/SQL en esta fase; no hay nuevos resultados 401/403/200 ni evidencia nueva de consultas SQL desde HTTP. Los HTTP 500 de L8-E2 son antecedentes por falta de configuración. No se modificaron autenticación de producción, frontend, repositorios, permisos, registros Entra, esquema o migraciones; no hubo escrituras funcionales ni fixtures. Se detiene antes de pruebas de escritura duradera.

Fuentes primarias consultadas: Microsoft claims-validation (aud v2 es Client ID de API), v2-oauth2-auth-code-flow (MSAL/PKCE y access_token para APIs), Graph apiApplication (requestedAccessTokenVersion y scopes). https://learn.microsoft.com/en-us/entra/identity-platform/claims-validation ; https://learn.microsoft.com/en-us/entra/identity-platform/v2-oauth2-auth-code-flow ; https://learn.microsoft.com/en-us/graph/api/resources/apiapplication?view=graph-rest-1.0 .
## L8-E3 — Configuración aprobada y access token real validado; HTTP/SQL bloqueado (23/10/2026)

Autorización institucional proporcionada por el usuario: API PAI-Digital-API-FUMC-DEV; tenant 9c6cb0e9-1c0e-4137-ac54-6ba138984ef2; audience/API Client ID aca30f77-872a-4cc5-a540-0a7547d95f53; Application ID URI api://aca30f77-872a-4cc5-a540-0a7547d95f53; scope delegado access_as_user y scope completo api://aca30f77-872a-4cc5-a540-0a7547d95f53/access_as_user; access tokens v2 y consentimiento administrativo existentes, según confirmación del usuario. No se cambiaron registros, consentimientos o permisos Entra. La aprobación sustituye el bloqueo de valores pendientes anterior, conservado como antecedente.

El Client ID de la SPA se obtuvo de VITE_ENTRA_CLIENT_ID en .env.local; se comprobó que es diferente del recurso API y que el tenant local coincide con el autorizado. No se inventaron identificadores. Se construyó IdentityConfiguration en memoria con tokenVersion=2.0, clockToleranceSeconds=30 y allowedClientIds con el cliente real de la SPA. Issuer y endpoints OIDC/JWKS se derivaron del tenant. PAI_API_IDENTITY_CONFIG, NODE_OPTIONS y sql-local se limitan al proceso y se restauran mediante finally; no se escribieron en configuración permanente.

Se preparó un arnés temporal ignorado por Git en api/.test-tmp/l8e3-entra. Utiliza MSAL Browser 4.30.0 ya instalado, Authorization Code + PKCE y popup con redirect local http://localhost:5173/. El servidor del arnés escucha solo en 127.0.0.1:5173. Tanto cacheLocation como temporaryCacheLocation son memoryStorage; la respuesta de autenticación se descarta y clearCache se intenta en finally. No se escribieron access tokens, ID tokens, códigos OAuth, contraseñas o claims personales en evidencias, repositorio o documentación.

Resultado real confirmado en el arnés: tokenValidation.status=OK, signature=true, issuer=true, audience=true, expiration=true, scope=true y authorizedClient=true. Se utilizó el validador Entra existente, sin dobles de firma/claves ni relajar condiciones: descarga OIDC/JWKS real, RS256, issuer/audience/exp/nbf, tid/oid, scp y azp. Este resultado prueba el access token institucional de la API en el validador real; no se presenta como validación ejecutada por Azure Functions, porque el host no llegó a arrancar.

El primer arranque restringido terminó FAILED en SQL_IDENTITY_READ_ONLY, writes=0, antes de registrar Functions. El observador inicial auditado también falló: EXTERNAL_TIMEOUT, 15.017,47 ms, ExitCode no disponible, respuesta no validada y cierre no confirmado en ese resultado; una revisión posterior de procesos no encontró sqlcmd residual. No se atribuye la causa a Entra ni a pooling.

Se mejoró exclusivamente el diagnóstico local de api/scripts/check-http-sql-identity.mjs y start-http-sql-local.ps1 para proyectar etapa CONNECT/QUERY/IDENTITY_AND_PRIVILEGES, códigos técnicos de lista cerrada y nombres de controles fallidos. La primera edición del diagnóstico omitió declarar stage y quedó un defecto del propio diagnóstico; la repetición devolvió SQL_PREFLIGHT_DETAIL con etapa/código nulos y no prueba una causa SQL adicional. Se corrigió la declaración y se comprobó con cuatro pruebas aisladas que éxito, timeout de conexión, fallo de consulta y privilegio nulo conservan la clasificación y el cierre, sin ejecutar SQL. No se relajaron las comprobaciones: un privilegio nulo sigue fallando. El arranque con esa última corrección no quedó confirmado antes de finalizar esta intervención.

El navegador mostró inicialmente HARNESS_READ_CHECK_FAILED. La evidencia sanitaria confirma que el token ya había sido validado correctamente y que el fallo posterior fue al intentar alcanzar el host HTTP no iniciado: http=[] en el resultado. Se ajustó solo la presentación del arnés para separar tokenValidation de HTTP_HOST_READ_FAILED; no se repitió el login ni se reutilizó un token guardado. No se obtuvieron en esta intervención códigos HTTP 401/404/200 de las Functions; los resultados anteriores de health/HTTP se conservan como antecedentes, no se reutilizan como evidencia L8-E3.

Observación SQL temporal preparada mediante preload del proceso: marca la entrada real en SqlUnitOfWork y la terminación de SELECT conocidos (users.findByIdentity, reports.findById), sin registrar SQL completo, parámetros, tokens, cuentas o filas. No cambió archivos de producción del adaptador, repositorios, sesión o UnitOfWork. Como el host no arrancó, no se capturó ninguna marca de repositorio SQL desde HTTP y no se afirma esa integración. No hubo fallback a memoria; el preflight fallido impidió el arranque. La política temporal isApplicable: () => false permanece intacta y no hay autorización positiva nueva demostrada.

Pruebas dirigidas: cuatro del arnés/configuración/privacidad y cuatro del diagnóstico SQL con dobles, ocho aprobadas; sintaxis Node/PowerShell correcta. No se repitió suite general. La comprobación independiente final de integridad terminó EXIT_NONZERO, ExitCode 1, 5.122,31 ms, sin respuesta validada; cierre del hijo confirmado. Por tanto, el estado actual final de las tablas, historial y catálogo no quedó revalidado en L8-E3. No se ejecutaron escrituras funcionales, fixtures, DDL, migraciones o cambios de permisos. Las últimas ocho tablas vacías y catálogo/historial correctos son evidencia histórica de L8-E2, no se declaran comprobados de nuevo.

Se detuvieron el servidor MSAL y Azurite/lanzador de esta prueba. El token ya había sido descartado del arnés; se indicó al usuario no repetir el último arranque pendiente. Los recursos SQL y Entra no se modificaron. Sin staging, commit, push, PR, merge o despliegue.

Dictamen: autenticación Entra real VALIDADA en el validador existente; HTTP/SQL NO VALIDADO y NO APTO todavía para escrituras duraderas. Bloqueo pendiente: superar el preflight SQL restringido y revalidar integridad, conservando las barreras actuales. La corrección diagnóstica está preparada para obtener un código técnico concreto en el siguiente intento controlado; no hay evidencia suficiente para declarar una causa raíz de conectividad SQL ni para cambiar permisos, pooling o timeouts.
## L8-E3 — Reanudación: autenticación HTTP y ejecución SQL real demostradas (23/10/2026)

Esta reanudación sustituye el bloqueo operativo de arranque descrito en el corte anterior, sin borrar sus fallos ni declarar resuelta la intermitencia. El usuario ejecutó el lanzador corregido bajo PAIPOC_Test. HOST_PREFLIGHT terminó OK: identidad Windows esperada, token no administrativo, identidad SQL esperada, sin privilegios administrativos SQL, Shared memory y writes=0. Core Tools 4.16.0 registró las seis funciones; se comprobó listener únicamente 127.0.0.1:7071 y propietario efectivo PAIPOC_Test. Se restablecieron Azurite y el arnés temporal MSAL en loopback, sin modificar configuraciones permanentes.

Configuración utilizada: tenant 9c6cb0e9-1c0e-4137-ac54-6ba138984ef2; audience/API Client ID aca30f77-872a-4cc5-a540-0a7547d95f53; scope delegado access_as_user; scope solicitado api://aca30f77-872a-4cc5-a540-0a7547d95f53/access_as_user; access token v2; tolerancia explícita 30 segundos. allowedClientIds se obtuvo del Client ID real de la SPA en .env.local. Las URLs de issuer, metadatos y JWKS derivan del tenant. La aprobación del recurso y del consentimiento es la proporcionada por el usuario; no se modificó Entra.

MSAL Browser 4.30.0 utilizó autenticación interactiva Authorization Code + PKCE, caché y caché temporal memoryStorage. El validador Entra existente confirmó nuevamente firma, issuer, audience, expiración, scope y cliente autorizado antes de reenviar el access token al host. Las Functions recibieron el Bearer real sin inyección de identidad ni autorización simulada. El token se descartó después y no se conserva en archivos, logs o documentación.

Diez solicitudes HTTP reales y exclusivamente GET:

| Ruta | Sin Bearer | Bearer inválido | Access token institucional válido |
|---|---|---|---|
| /api/poc/health | 200, una solicitud | No ejecutado | No ejecutado |
| /api/poc/fichas/poc-entra-missing-ficha | 401 UNAUTHENTICATED | 401 UNAUTHENTICATED | 404 NOT_FOUND, 1.130,60 ms |
| /api/poc/fichas/poc-entra-missing-ficha/actividades | 401 UNAUTHENTICATED | 401 UNAUTHENTICATED | 404 NOT_FOUND, 16,52 ms |
| /api/poc/reportes/poc-entra-missing-report | 401 UNAUTHENTICATED | 401 UNAUTHENTICATED | 404 NOT_FOUND, 29,52 ms |

El health tardó 582,99 ms. Los cuerpos de error se mantuvieron sanitizados. No se presentan los 404 como acceso positivo a datos ni se espera 403: la API conserva su contrato de recurso no disponible ante ausencia o falta de autorización. Los 401 previos no alcanzaron los servicios de aplicación; el token válido sí alcanzó el contexto transaccional. Las diez respuestas fueron contrastadas automáticamente con la evidencia guardada.

Evidencia directa aportada por el usuario desde la consola del worker, preservando solo campos técnicos:

- Functions.pocFichaActividades: SQL_UOW_ENTER, adapter=SqlUnitOfWork; SELECT users.findByIdentity, result=ok, rowCount=0, duración SQL 0,95 ms.
- Functions.pocReportRead: SQL_UOW_ENTER, adapter=SqlUnitOfWork; SELECT reports.findById, result=ok, rowCount=0, duración SQL 13,93 ms.

La observación temporal envuelve el método original de SqlUnitOfWork y el query original del controlador real: no sustituye respuestas ni usa un transporte simulado. Los SELECT exactos parametrizados son, respectivamente, lectura de pai.InstitutionalUsers por TenantId/DirectoryObjectId y lectura de pai.Reports por Id. Se documentan dos SELECT observados directamente, no tres: la traza de la primera solicitud de ficha no fue incluida por el usuario, aunque su HTTP 404 sí está registrado. No se atribuyen lecturas a FichaRepository o ActivityRepository que la autorización impidió alcanzar.

Queda demostrado HTTP → composición existente → SqlUnitOfWork → repositorio SQL → consulta real para al menos esas dos solicitudes. Las marcas del adaptador y del controlador nativo excluyen un fallback a memoria en ellas. La política local de vigencia isApplicable: () => false y las comprobaciones de usuario/ficha/asignaciones permanecen intactas. No se concedió acceso positivo por scope o login institucional; los 404 muestran denegación/ausencia prevista.

Limitación independiente de integridad: el ejecutor histórico R10 devolvió RESPONSE_INVALID con ExitCode 0 en 8.748,56 ms; no se flexibilizó su validador ni se declaró SUCCESS. Para comprobar el estado vigente sin modificar referencias, se reutilizaron catalogSql y validateSnapshot del observador L8-D, con la serialización de catálogo R1 y el manifiesto original, exclusivamente SELECT. Esa comprobación final no logró conectar: ConnectionError en CONNECT, sin código/número SQL seguro disponible, cierre de pool confirmado. No se reintentó ni se amplió un timeout. Por ello, las ocho tablas, historial y catálogo actuales NO quedaron revalidados globalmente en esta reanudación. Los SELECT observados sí demuestran cero coincidencias en esas dos consultas, pero no prueban que todas las tablas estén vacías. No se ejecutó ningún DML, fixture o cambio de esquema para esta fase.

El usuario cerró el host con Ctrl+C y confirmó el cierre; se verificó que 7071 dejó de escuchar. Se detuvieron el arnés MSAL, Azurite y su lanzador. Sin procesos/listeners de prueba residuales al control final. No se mantienen tokens ni configuración Entra/sql-local permanente. Se conservaron los cambios previos y no se modificaron repositorios, ODBC, SqlSession, SqlUnitOfWork, reglas institucionales, permisos SQL o migraciones.

Dictamen de alcance: L8-E3 demuestra autenticación Entra real, rechazo HTTP de credenciales inválidas, denegación uniforme con credenciales válidas y ejecución real de SELECT SQL desde HTTP, bajo identidad Windows/SQL restringida. No se habilitan pruebas de escritura duradera: siguen pendientes la comprobación global de integridad, escenarios de autorización positiva con datos aprobados y una autorización explícita de escritura. La intermitencia de observadores SQL permanece sin causa confirmada. Sin staging, commit, push, PR, merge o despliegue.
## L8-E4 — Cierre de lecturas y diseño de persistencia duradera (23/10/2026)

### Integridad independiente: no confirmada actualmente

Se reutilizó el procedimiento de catálogo del observador L8-D: catalogSql/validateSnapshot, serialización de verify.sql R1, manifiesto original, autenticación Windows integrada de la identidad observadora ya existente, destino lpc:.\PAIPOC/pai_poc_dev y Node de la instalación utilizada anteriormente por esa observación. El lector no es la identidad escritora de la API; no se cambiaron cuentas, permisos ni configuración. El intento falló antes de obtener conexión: ConnectionError en CONNECT, 10.114,92 ms, pool cerrado; no hubo resultado de catálogo o DMV.

Diagnóstico breve adicional: identidad Windows actual coincidente con el propietario del repositorio (sin publicar su nombre), token Windows no administrativo, servicio MSSQL$PAIPOC Running y ODBC Driver 17 x64 presente. El arnés sqlcmd tuvo primero un error de opciones: -h y -y 0 son incompatibles, confirmado mediante ayuda local sin SQL; se eliminó -h y se corrigió únicamente el formato JSON de presentación del SELECT, conservando el cálculo y validaciones originales de catálogo/historial. El intento de lectura corregido terminó con ExitCode 1, código nativo 258, 5.050,75 ms, sin stdout ni resultado SQL. Es evidencia de fallo/timeout de conectividad, consistente con el intento nativo; no identifica por sí sola la causa raíz. No se ampliaron límites ni se inició una serie de reintentos.

Resultado actual: no se puede afirmar ONLINE, ocho tablas vacías, historial/catálogo coincidentes o ausencia de transacciones de prueba abandonadas en este corte, porque ninguna consulta llegó a aportar esos resultados. Se preparó la lectura DMV acotada a sesiones de pruebas/PAIPOC_Test, pero no se alcanzó. Las validaciones previas se conservan como antecedentes; no se convierten en evidencia actual. No se escribió, corrigió ni limpió ningún dato para forzar una comprobación.

### Cierre técnico de L8-E3

L8-E3 CERRADA EN EL ALCANCE DE AUTENTICACION Y LECTURAS HTTP/SQL DEMOSTRADAS: health 200; seis 401 (tres rutas sin Bearer y con Bearer inválido); access token institucional v2 validado; tres 404 uniformes con token válido; entrada directa a SqlUnitOfWork y SELECT reales users.findByIdentity y reports.findById, ambos correctos y sin filas; sin fallback a memoria en las rutas observadas. No se repitieron login, adquisición de token ni pruebas HTTP de autenticación en L8-E4.

Este cierre no incluye autorización positiva, escrituras, commit duradero ni revalidación de integridad global. La incidencia de observación de integridad queda abierta como condición independiente de L8-E4; no invalida la evidencia HTTP/SQL ya capturada ni se declara resuelta la intermitencia.

### Ensayo duradero propuesto, NO ejecutable todavía

Endpoint existente: POST /api/poc/actividades/{activityId}/reportes. Requiere Authorization: Bearer con access token v2 para la API aprobada, scope access_as_user y azp aprobado; Idempotency-Key exclusiva; Content-Type application/json; cuerpo de hasta 16.384 bytes con period, quantity como DecimalText exacto o null, y narrative. No admite campos de autor/estado adicionales. Ejemplo exclusivamente descriptivo: period='poc-durable-<identificador-de-ensayo>', quantity='9007199254740993.000100', narrative='Ensayo sintético de persistencia'. El identificador de ensayo debe satisfacer los límites actuales; no se usa ni inserta ahora.

Condición de autorización independiente del scope: usuario habilitado vinculado a tenant/oid del token validado, actividad y ficha existentes, y asignación habilitada con poc:edit-report y vigencia admitida por la política real. La lectura posterior GET /api/poc/reportes/{reportId} necesita además poc:read. El Client ID no concede acceso por sí solo. Actualmente createLocalAuthorization compone isApplicable: () => false: por ello NINGUNA asignación concede acceso, aunque existan filas correctas. Bajo la restricción de no modificar esa política, un ensayo HTTP con creación exitosa es inviable; no se simulará autorización ni se omitirá el servicio.

Dependencias persistentes necesarias antes del POST:

| Tabla | Uso/FK |
|---|---|
| InstitutionalUsers | Actor habilitado; identidad tenant/objeto única; FK de autor, auditoría e idempotencia |
| Dependencies | Padre de la ficha |
| Fichas | DependencyId → Dependencies |
| Activities | FichaId → Fichas; actividad destino del POST |
| AccessAssignments | UserId/FichaId → usuario/ficha; capacidades separadas poc:edit-report y poc:read |
| Reports | POST crea el reporte: FK actividad y autores; UNIQUE ActivityId + PeriodKey; rowversion |
| AuditEvents | POST añade evento histórico de creación, FK al actor; append-only desde la API |
| IdempotencyRecords | Reserva y finalización en la misma transacción; FK actor, reporte y auditoría; UNIQUE ActorId + Operation + IdempotencyKey; resultado histórico completo |

Con las ocho tablas vacías no basta ejecutar el POST: se necesitarían datos padre sintéticos COMMITidos con autorización específica. Un conjunto de padres sin commit en otra conexión no sirve para este ensayo: la conexión HTTP no puede usarse como si compartiera la transacción de preparación. La vinculación del actor debe usar tenant/oid realmente validados (metadatos de autenticación del usuario de prueba aprobado); inventar el oid impide autenticar/autorización. Si no se aprueba almacenar ese vínculo mínimo de identidad, tampoco es viable el caso positivo. Los contenidos de actividad, ficha, dependencia y reporte serán exclusivamente sintéticos.

Permisos existentes del escritor PAIPOC_Test: SELECT/INSERT en las tablas funcionales y UPDATE por columnas autorizadas. Para el POST bastan SELECT sobre usuario/ficha/asignaciones/actividad y comprobaciones de reporte/auditoría/idempotencia, INSERT en Reports/AuditEvents/IdempotencyRecords y UPDATE de finalización de IdempotencyRecords (State, CompletedAt, OutcomeReportId, OutcomeAuditEventId, OutcomeReportJson). El propio rowversion lo genera SQL Server. No se requiere conceder DELETE, db_owner, CONTROL o privilegios de migración. Los permisos reportados son los del script ya aprobado, no una nueva comprobación efectiva SQL en L8-E4, que no pudo conectar.

Secuencia mínima futura, condicionada a resolver todos los bloqueos y a autorización de ejecución:

1. Verificación independiente completa de integridad y ausencia de transacciones de prueba. Preparar y revisar el inventario exacto de IDs/tablas que podrán crearse y eliminarse, identidad Entra de prueba y datos padre. Requiere aprobación de autorización positiva y de la preparación/limpieza; no está autorizada en este corte.
2. Preparar los padres sintéticos en una transacción administrativa explícita, con commit únicamente tras validar todas las FK y pertenencia al ensayo. Esto es una escritura persistente separada del POST y debe figurar expresamente en la autorización futura. El escritor HTTP sigue siendo PAIPOC_Test, sin privilegios nuevos.
3. Iniciar el host restringido con configuración temporal y token en memoria. Ejecutar exactamente un POST con clave de idempotencia y periodo exclusivos. Esperar 201 y registrar solo recibo/IDs sintéticos, versión opaca y evidencias técnicas sanitizadas. No usar el error terminal de rollback de L8-D5: en el ensayo duradero el callback debe terminar correctamente para que el runner intente el COMMIT real conjunto de reporte, auditoría e idempotencia.
4. Confirmar el commit con una lectura independiente después de la transacción. Reiniciar el proceso host y realizar GET por el reportId con token válido y capacidad poc:read, para demostrar supervivencia al proceso que escribió. Verificar cantidad textual exacta, Unicode, periodo, estado, UTC y version; un observador separado comprueba las tres filas relacionadas, snapshots y resultado histórico. La nueva conexión/identidad compuesta, si se mide, se conserva solo en memoria: un nuevo lease no equivale automáticamente a una conexión física nueva por pooling.
5. Limpiar únicamente el conjunto sintético inventariado mediante un procedimiento administrativo distinto del escritor HTTP, autorizado para este ensayo; comprobar pertenencia completa, relaciones y que no hay datos ajenos, dentro de una transacción y sin cascadas. Eliminar IdempotencyRecords primero; luego AuditEvents y Reports (sin dependencias entre esos dos), AccessAssignments y Activities, Fichas, Dependencies e InstitutionalUsers al final. Los padres solo se eliminan si fueron creados exclusivamente para el ensayo y no tienen referencias ajenas. La eliminación administrativa de auditoría sintética es una excepción de mantenimiento de la PoC que necesita autorización expresa; la API y AuditRepository siguen siendo append-only. Si esa excepción no se aprueba, el diseño exige un destino sintético desechable autorizado o retención de la evidencia; no puede prometerse limpieza completa en la base compartida.
6. Observador independiente: ocho tablas vacías si ese era el estado inicial, historial de migraciones y catálogo idénticos, cero transacciones de prueba abandonadas y cierre de recursos. Si falla, reportar integridad no verificada; no borrar más ni recrear la base como solución automática.

Idempotencia/concurrencia: conservar clave y cuerpo exactos durante el ensayo; mismo scope con contenido distinto debe ser conflicto, no una segunda escritura. No repetir automáticamente un POST con respuesta perdida o commit ambiguo: primero resolver el resultado duradero mediante consultas/recibo y, si se autoriza, replay de la misma clave, nunca una clave nueva para forzar éxito. ActivityId+PeriodKey también es único. No añadir reintentos de deadlock ni inferir concurrencia entre conexiones a partir de un único ensayo secuencial. La rowversion recibida se conserva como token opaco, sin inventar versiones.

### Estado y límites de L8-E4

Preparación documental concluida; ensayo NO LISTO PARA EJECUCION. Bloqueos: integridad actual no demostrada por conectividad; política de asignaciones deliberadamente denegatoria; ausencia de datos padre persistentes aprobados; necesidad de aprobar vínculo mínimo de identidad de prueba y limpieza administrativa acotada, incluida auditoría sintética. No se solicita todavía autorización del POST porque estas condiciones no están resueltas, conforme a la instrucción del usuario de pedirla únicamente cuando el ensayo esté preparado.

No hubo POST/PATCH, fixtures, INSERT/UPDATE/DELETE funcionales, cambios de políticas, permisos, esquema o migraciones. Se modificaron únicamente estos documentos y un arnés temporal ignorado por Git en api/.test-tmp/l8e4. No se iniciaron host, login ni nuevas pruebas de autenticación. Sin staging, commit, push, PR, merge o despliegue.
## Respaldo autorizado del desarrollo SQL — preparación de commit (23/10/2026)

El usuario priorizó respaldar los 42 archivos pendientes en feature/arquitectura-persistencia-pai, exclusivamente en origin, sin merge ni despliegue. Revisión de alcance: parámetros/transporte ODBC, siete repositorios, SqlUnitOfWork, selector memory/sql-local, scripts locales, pruebas y continuidad L8-C2–L8-E4. Se comprobaron archivos nuevos/modificados, exclusiones y datos sensibles; las coincidencias de contraseñas pertenecen a fixtures sintéticos de sanitización, no a credenciales reales. Los identificadores Entra documentados son configuración pública previamente aprobada; no se incorporan tokens, claves privadas, identidades personales, rutas privadas o datos institucionales operativos.

Validaciones previas al respaldo: TypeScript API y contratos correctos; fronteras arquitectónicas correctas; 468 pruebas dirigidas SQL/composición/fronteras aprobadas, 0 fallidas; git diff --check correcto. No se ejecutaron integraciones SQL reales, fixtures, escrituras funcionales ni scripts administrativos durante esta revisión. Los logs de validación, .env.local, local.settings.json, .test-tmp, .local-build, .azurite y archivos de base de datos no forman parte del commit.

El respaldo no modifica los pendientes de L8-E4: código 258 del observador e integridad actual sin confirmar; datos padre persistentes todavía no aprobados; política de asignaciones denegatoria sin cambios; vínculo mínimo de identidad de prueba y procedimiento de limpieza administrativa, incluida auditoría sintética, pendientes de autorización. No se habilitan pruebas de escritura duradera por publicar la rama.

## L8-E4 — Integridad restablecida y ensayo duradero preparado (23/10/2026)

Este corte sustituye el estado de integridad no confirmada de los cortes anteriores, conservando su evidencia histórica. Base de trabajo respaldada: 9ae77eb3b55084b8620c21aa1efb75811271120c, rama feature/arquitectura-persistencia-pai. No se repitieron L8-D ni la autenticación Entra.

### Diagnóstico delimitado del 258

El código nativo 258 del intento sqlcmd anterior correspondió al fallo de conexión/espera sin respuesta SQL validada; no prueba un error de esquema, permisos o datos. El usuario ejecutó después el observador mssql desde su PowerShell habitual, sin elevación: identidad esperada y token Windows no administrativo; terminó FAILED en INITIAL_CATALOG_QUERY, 15.525,11 ms, sin código, número ni SQLSTATE seguros, con cierre confirmado. Esto descarta que el problema solo ocurra dentro del ejecutor de herramientas, pero no distingue por sí solo adquisición de conexión, ejecución o respuesta del motor.

El código instalado de mssql 12.7.10 (lib/base/connection-pool.js) muestra que connect() abre una conexión de sondeo, la destruye y construye el pool Tarn; la solicitud posterior adquiere otra conexión. Por tanto, superar connect() no garantiza que la consulta haya llegado al servidor. No se afirma que ese ciclo o el pooling hayan causado el 258. La evidencia existente no permite determinar una causa interna definitiva; no se cambian red, permisos, timeouts ni configuración del servidor basándose en esa hipótesis.

Corrección operativa del observador: api/tests/integration/sql-integrity-observer.mjs utiliza una única conexión nativa msnodesqlv8 5.6.0, la misma configuración local Windows integrada/Shared Memory de localOdbcConfig, tiempos de conexión/consulta de 10/10 segundos ya presentes, sin mssql ConnectionPool y sin reintentos. No modifica el transporte de la aplicación. Reutiliza catalogSql/validateSnapshot del arnés existente, verifica primero los hashes exactos del manifiesto original, tres scripts originales y auxiliares R1; extrae solo la serialización SELECT del catálogo, sin ejecutar migración o verificador completo. No registra identidades, conexión completa, resultados de negocio ni mensajes originales. El modo CLI requiere --check y ejecución local; importar el módulo no conecta.

### Resultado real y alcance

Una primera lectura nativa de catálogo/historial terminó OK en 531,15 ms. Al consolidar el arnés se corrigió una construcción de la identidad de pruebas que contenía doble separador en el filtro DMV temporal: ahora usa NCHAR(92), exige que SUSER_SID de PAIPOC_Test se resuelva y falla cerrado si no puede observarla. La validación final de este observador terminó OK, ExitCode 0, en 395,98 ms, con un único intento de apertura y cierre nativo confirmado:

- pai_poc_dev ONLINE, Shared memory, misma identidad observadora Windows integrada ya autorizada y privilegio de observación comprobado; no es el escritor HTTP.
- Ocho tablas presentes y cero registros individualmente: InstitutionalUsers, Dependencies, Fichas, AccessAssignments, Activities, Reports, AuditEvents e IdempotencyRecords.
- Una migración 0001_initial, sus tres hashes originales coincidentes con el manifiesto y huella del catálogo recalculada coincidente con el historial mediante la serialización R1 intacta.
- Cero transacciones propias y cero transacciones de usuario abandonadas observadas en las sesiones de pruebas identificadas por programas conocidos o SID de PAIPOC_Test, excluyendo la propia sesión. Es una observación puntual y acotada, no una garantía futura ni una atribución física de conexiones históricas.

L8-E3 queda cerrada en su alcance demostrado: health HTTP 200, seis 401 sin credencial válida, access token institucional validado, tres 404 uniformes con token válido y dos SELECT reales observados a través de SqlUnitOfWork, sin fallback en esas rutas. No incluye autorización positiva ni escritura duradera. La integridad global pendiente ya quedó confirmada por esta lectura independiente; la intermitencia histórica sigue sin causa interna confirmada.

### Procedimiento mínimo preparado, todavía no ejecutado

Borradores revisables en api/scripts/sql/l8e4-durable/README.md y tres scripts: 01_prepare.parents.sql, 02_verify.result.sql, 03_cleanup.admin.sql. Inventario exclusivo l8e4-20261023-r01: un usuario de prueba, dependencia, ficha y actividad; dos asignaciones read/edit-report (seis padres). El futuro POST /api/poc/actividades/l8e4-20261023-r01-activity/reportes crearía un reporte, auditoría e idempotencia (tres resultados) con periodo/clave exclusivos, DecimalText exacto y Unicode. Los seis padres necesitan commit administrativo expresamente autorizado antes de ser visibles al host; el POST debe confirmar mediante el SqlUnitOfWork normal, sin rollback terminal de L8-D5.

El plan exige comprobar el recibo y las tres filas relacionadas desde una conexión en otro proceso, reiniciar el host y leer por GET, y limpiar administrativamente solo las nueve filas inventariadas con comprobación de pertenencia, FK, ROWCOUNT y rollback ante discrepancia. La eliminación de auditoría exclusivamente sintética requiere autorización expresa; no modifica el contrato append-only ni concede DELETE al escritor. El script de limpieza rechaza inventarios parciales o ajenos: un POST fallido o commit ambiguo obliga a revisión, no a repetición automática o borrado genérico.

Bloqueos reales restantes: createLocalAuthorization conserva isApplicable: () => false. Ninguna fila de asignación supera esa política y este corte no la modifica. Hace falta aprobar e implementar una política positiva real y acotada antes de autorizar el ensayo; los flags SESSION_CONTEXT del borrador no la habilitan. Además deben aprobarse el vínculo mínimo tenant/oid del usuario de prueba realmente validado, el commit de padres, el POST duradero y la limpieza administrativa incluida auditoría sintética. No se inventa oid, no se guardan tokens ni datos reales en scripts. PAIPOC_Test conserva únicamente sus permisos existentes; no se requieren concesiones nuevas.

Pruebas dirigidas sin SQL: 15 aprobadas (11 del observador con dobles, cierre, privacidad y fallos de integridad; cuatro de guardas y alcance de los borradores). Una aserción estática detectó inicialmente la palabra create en un literal de operación; se corrigió el análisis para excluir literales, sin modificar ni relajar el SQL. Los scripts de escritura y limpieza solo se inspeccionaron y comprobaron estáticamente: no se validó su ejecución T-SQL real. No hubo fixtures, INSERT/UPDATE/DELETE, POST/PATCH, cambios de permisos, esquema, políticas o infraestructura SQL de producción. No se pide ejecutar el POST mientras siga bloqueado por la política actual.

Validaciones finales de este corte: TypeScript API (--noEmit), contratos, fronteras arquitectonicas y git diff --check correctos. Rama feature/arquitectura-persistencia-pai, HEAD 9ae77eb3b55084b8620c21aa1efb75811271120c; dos documentos modificados y siete archivos nuevos (observador, dos pruebas y cuatro archivos del plan), sin staging ni commit/push.

## L8-E4 — Implementación técnica del ensayo duradero (26/10/2026)

Se implementó exclusivamente la preparación técnica; NO se ejecutó el ensayo ni se repitieron SQL, L8-D, Entra o el diagnóstico histórico 258. La integridad SQL confirmada el 23/10 se conserva como antecedente fechado; debe comprobarse de nuevo inmediatamente antes de una futura escritura, no se declara comprobada hoy.

La composición queries.ts mantiene la denegación por defecto. Con PAI_L8E4_TRIAL temporal, válida y completa, compone localDurableTrial.ts para el alcance fijo l8e4-20261023-r01: tenant/API aprobados, object ID exacto procedente de JWT validado, usuario/ficha y dos asignaciones exactas, habilitadas, misma ventana UTC y vigencia estricta. No se modificaron el validador Entra, FichaAuthorizationService, ReportService, repositorios, ODBC, SqlSession o SqlUnitOfWork. La selección solo admite sql-local; configuración incompleta, otro tenant, identidad, ficha, asignación, vigencia o cuerpo falla cerrado. El POST queda limitado a un despacho por proceso, incluyendo solicitudes simultáneas y resultados ambiguos. El modo de lectura tras reinicio permite únicamente el reportId del recibo; PATCH y otras consultas se deniegan durante el ensayo.

La activación no se basa solo en variables: check-l8e4-host.ps1 inspecciona identidad Windows real PAIPOC_Test no administrativa, Node/Core Tools independientes con hashes fijados, cadena de procesos y propietario SID, y listener 127.0.0.1:7071 perteneciente al Core Tools verificado. Se conservan señales locales y rechazo de producción/alojamiento; también se rechazan preloads heredados. La comprobación ocurre antes de delegar al controlador funcional; un proceso ordinario con las variables forjadas fue rechazado. El caso positivo de este guard bajo Core Tools NO se probó realmente en esta fase: queda como precondición obligatoria y cerrada del ensayo. No se presenta como atestación frente a un administrador que altere los archivos confiables. .funcignore continúa bloqueando toda publicación.

l8e4-http-trial.mjs y prepare-l8e4-session.ps1 preparan adquisición interactiva MSAL PKCE, memoria únicamente, con el Client ID real de la SPA leído desde su configuración existente. La identidad se obtiene después de la validación JWT completa existente; no se decodifica un JWT sin verificar para aprobar un oid. Una tubería privada hijo→PowerShell captura el vínculo y nunca lo muestra o guarda; tokens descartados, configuración solo en el entorno de los procesos. El oid real de este ensayo todavía NO se capturó: se obtendrá interactivamente del usuario aprobado al comenzar el procedimiento autorizado. Los únicos object IDs usados en las pruebas nuevas son sintéticos. Las credenciales Windows solo se solicitarán de forma segura para abrir el host restringido.

Se añadió 04_cleanup.parents-only.admin.sql: exige administrador separado, seis padres exactos y sus relaciones/oid, cero Reports/AuditEvents/IdempotencyRecords, bloqueos e aislamiento SERIALIZABLE, DELETE por PK y ROWCOUNT, rollback ante discrepancia. No se ejecutó. Se reforzaron 02_verify.result.sql y 03_cleanup.admin.sql: lectura independiente devuelve IDs sintéticos y hashes de snapshots; la limpieza completa exige esos hashes y los compara bajo bloqueo antes de borrar exclusivamente la auditoría correlacionada del ensayo. El lanzador exige evidencia guardada, GET tras reinicio correcto y host cerrado antes de la limpieza completa. El escritor no recibe DELETE ni permisos adicionales. sha256.json fija las cuatro consultas revisables; cualquier diferencia impide su aplicación.

El procedimiento detallado y los comandos están en api/scripts/sql/l8e4-durable/README.md: captura de identidad → integridad inicial → commit explícito de seis padres → host restringido → un POST → cierre → verificación independiente → nuevo host en modo GET → evidencia → limpieza de nueve filas, o alternativa de seis si no hay resultados → integridad final → descarte de referencias. Los pasos SQL/HTTP funcionales requieren -ExecuteApproved y confirmación humana previa; ninguna bandera sustituye esa autorización. Ante respuesta perdida o commit ambiguo no se repite POST ni se inventa recibo: se conserva evidencia y se detiene.

Pruebas: autorización y HTTP con dobles, JWT firmado de laboratorio usando el validador original, guardas de entorno, rechazo real del proceso de pruebas aunque configure señales locales, doble de PowerShell sin credenciales reales/procesos host/SQL/HTTP, limpieza y manifiesto mediante pruebas estáticas. El doble PowerShell detectó herencia incompatible de módulos PowerShell 7 al iniciar Windows PowerShell 5.1: se fijó el PSModulePath compatible solo para el hijo, restaurándolo después; no cambió configuración del sistema. No se ejecutaron suites generales ni integraciones reales. La sintaxis T-SQL y los efectos de commit/limpieza sobre SQL Server siguen pendientes de la ejecución autorizada.

Estado de preparación: código y procedimiento implementados y verificados con dobles; pendiente confirmación antes de la primera escritura persistente. No hay nuevo consentimiento Entra, permisos SQL, esquema, fixtures persistentes, POST, staging, commit, push, merge o despliegue.

Verificacion final del 26/10/2026: 162 pruebas dirigidas aprobadas, cero fallidas (incluyen 18 comprobaciones sinteticas del lanzador PowerShell). TypeScript API, contratos, fronteras, sintaxis Node/PowerShell y git diff --check correctos. La prueba positiva del guard bajo el host real y la ejecucion T-SQL siguen pendientes del ensayo; no se ejecutaron durante esta preparacion. Dictamen: APTO PARA SOLICITAR CONFIRMACION DEL ENSAYO CONTROLADO, con precondiciones cerradas antes de escribir. No se capturo un oid real ni se inicio sesion institucional en esta fase. Rama y HEAD sin cambios, 20 archivos pendientes, staging vacio; sin commit/publicacion.

## L8-E4 — Ejecución autorizada detenida antes de escribir (26/10/2026)

El usuario autorizó el ensayo duradero revisado, incluida preparación de padres, un POST, verificación independiente y limpieza acotada. Las comprobaciones locales confirmaron rama feature/arquitectura-persistencia-pai, HEAD 9ae77eb3b55084b8620c21aa1efb75811271120c, staging vacío, diff --check correcto, servicio MSSQL$PAIPOC Running e identidad observadora distinta de PAIPOC_Test. Coincidieron las cuatro huellas SQL con sha256.json y los hashes fijados de Node/Core Tools independientes. TypeScript API, contratos y fronteras correctos. No se repitieron suites generales.

Se ejecutó una sola comprobación inicial independiente, exclusivamente SELECT, con el observador revisado de una conexión nativa. Falló en OBSERVATION_RIGHTS_QUERY, Error, SQLSTATE HYT00, sin número SQL Server ni código adicional permitido, duración total 30.084,26 ms, un intento de apertura y cierre confirmado. La etapa demuestra que el fallo se produjo al solicitar la lectura inicial de identidad/observabilidad después de obtener la conexión; no demuestra que el motor completase el SELECT, ni identifica causa raíz, bloqueo, permisos o error de datos. La duración es total del diagnóstico y no una medición exclusiva de ejecución SQL. No se cambiaron límites ni se reintentó.

Conforme a la precondición obligatoria, se detuvo la secuencia antes de escribir: no hubo captura Entra, inicio del host restringido, guard positivo real, preparación de seis padres, POST, commit funcional, GET tras reinicio o limpieza. No procede ejecutar una limpieza sin filas creadas por esta intervención. El historial, catálogo, ocho tablas vacías y ausencia de transacciones abandonadas NO quedaron revalidados en este intento; la comprobación correcta del 23/10 permanece únicamente como antecedente histórico. No se atribuye el fallo a ODBC/pooling o al error histórico 258 sin evidencia nueva suficiente.

Se observó además que 5173 estaba ocupado por Vite del proyecto, con listener no loopback y propietario igual al observador. No se detuvo ni modificó ese proceso, no se cambió el puerto del arnés y no se inició la autenticación. Este conflicto deberá resolverse antes de una futura captura interactiva, pero no se confunde con el fallo SQL inicial.

Evidencia sanitizada: api/.test-tmp/l8e4-durable/execution-blocked-before-writes.json, ignorada por Git; contiene solo etapas, booleanos, código técnico, duración y controles de ejecución, sin identidad personal, token, mensajes originales o cadenas de conexión. No se modificaron permisos, esquema, migraciones, autenticación, autorización ni infraestructura de persistencia. Sin staging, commit, push, merge o despliegue.

Dictamen: L8-E4 BLOQUEADA por el fallo concreto HYT00 de la consulta inicial del observador. No se declara commit duradero ni integridad actual comprobados. Se requiere recuperar esa precondición de lectura antes de comenzar una nueva ejecución; no se abrió una fase diagnóstica general ni se repitió el ensayo.

## L8-E4 — Recuperación puntual del observador HYT00 (26/10/2026)

Se separó únicamente el observador de lectura: la consulta anterior combinaba ORIGINAL_LOGIN/SUSER_SNAME, IS_SRVROLEMEMBER(sysadmin), CONNECTIONPROPERTY, @@TRANCOUNT, resolución SUSER_SID del escritor y COUNT sobre sys.dm_tran_session_transactions/sys.dm_exec_sessions. La evidencia previa localiza HYT00 después de abrir la conexión y durante esa consulta combinada, sin demostrar qué expresión o espera lo causó. No se atribuye al pooling. El código instalado confirma conn_timeout y query_timeout en segundos; Windows utiliza timeout nativo. Se mantienen 10 segundos de conexión y 10 por consulta, sin reintentos ni cambios de servidor.

En api/tests/integration/sql-integrity-observer.mjs, stateSql valida mediante parámetro privado el principal Windows real frente a ORIGINAL_LOGIN, sin publicar nombres; exige instancia PAIPOC, base pai_poc_dev, Shared memory, autenticación integrada y cero transacciones propias. permissionsSql exige por separado VIEW DEFINITION de la base, SELECT de las ocho tablas y del historial. Ya no exige sysadmin para realizar esas lecturas: esa pertenencia no es el permiso mínimo. La observación de transacciones se ejecuta solo si HAS_PERMS_BY_NAME confirma VIEW SERVER PERFORMANCE STATE (permiso de las DMV en SQL Server 2022); usa sys.server_principals para correlacionar al escritor, sin resolución SUSER_SID por nombre. Si no puede observarse, se informa explícitamente y nunca se sustituye por cero. Un error real de DMV con permiso confirmado sigue siendo fallo. Catálogo y manifiestos originales/R1 conservan todas sus validaciones y serialización.

Una única ejecución real de lectura terminó OK, ExitCode 0, 787,96 ms, una apertura y cierre confirmado. Duraciones: conexión 26,95 ms; identidad 14,85 ms; permisos 9,55 ms; integridad 498,04 ms; transacciones 20,50 ms; cierre 1,00 ms. Coincidencia Windows/SQL, permisos mínimos, ONLINE, ocho tablas vacías, 0001_initial y tres hashes originales coincidentes, huella de catálogo coincidente, cero transacciones propias y cero transacciones de prueba observadas. La identidad observadora existente permanece separada de PAIPOC_Test. Evidencia sanitaria en api/.test-tmp/l8e4-durable/observer-recovery-result.json, ignorada por Git. El estado bloqueado del corte anterior queda sustituido por esta comprobación correcta; la causa interna del timeout histórico permanece sin demostrar.

Pruebas dirigidas del observador: 22 casos con dobles para etapas, permisos mínimos, DMV condicional, integridad estricta, cierre y sanitización. Sin SQL adicional después de la ejecución única. No se modificó servidor, protocolos, permisos, esquema, migraciones, validador Entra o autorización positiva. No hubo INSERT/UPDATE/DELETE, POST, host nuevo o intervención sobre Vite/5173. Observador listo para reanudar el procedimiento L8-E4; el ensayo duradero sigue sin ejecutarse. Sin staging, commit, push, merge o despliegue.

## L8-E4 — Reanudación detenida por integridad inicial (26/10/2026)

Se realizó una única comprobación nativa de lectura, sin reintentos. Conexión correcta (26,93 ms), identidad correcta (7,98 ms), permisos mínimos correctos (6,55 ms). INITIAL_CATALOG_QUERY falló con SQLSTATE HYT00 después de 30.020,92 ms; sin número SQL Server disponible. Cierre confirmado (3 ms), duración total 30.229,55 ms, ExitCode 1. La causa interna del timeout no quedó demostrada. Integridad actual NO confirmada y observación de transacciones no alcanzada; el resultado correcto anterior es solo evidencia histórica.

Se detuvo antes de escribir: sin captura de identidad Entra, host, guard positivo real, seis padres, POST, commit, GET posterior o limpieza. No hay procesos del observador ni del arnés de navegador residuales; Vite/5173 permanece intacto. No se modificaron SQL Server, permisos, esquema o infraestructura de persistencia.

Preparación local validada sin SQL: TypeScript correcto y 57 pruebas dirigidas aprobadas. El arnés usa localhost:5174 para conservar Vite/5173. Se añadió preflight GET denegado (404) con prueba técnica del guard real, emitida únicamente después de validar JWT e identidad del host; no ejecuta lógica de aplicación ni amplía acceso a recursos. La preparación de padres exige ese preflight satisfactorio en memoria. No se ha probado aún el guard positivo real ni el flujo interactivo en ese puerto.

Secuencia obligatoria actualizada: integridad inicial correcta → captura privada en localhost:5174 → host restringido → Invoke-L8E4HttpTrial -Preflight y prueba positiva del guard → preparación autorizada de seis padres → único POST → verificación independiente → reinicio/GET → limpieza selectiva → integridad final. Esta secuencia sustituye cualquier instrucción anterior de preparar padres antes del host. La ejecución está autorizada por el usuario, pero ninguna autorización sustituye las precondiciones.

Dictamen de este intento: L8-E4 BLOQUEADA por HYT00 en INITIAL_CATALOG_QUERY. No se repite automáticamente el ensayo ni se declara persistencia duradera validada. Sin staging, commit, push, merge o despliegue.
## L8-E4 — Aislamiento de INITIAL_CATALOG_QUERY (26/10/2026)

Se sustituyó la operación combinada del observador por SELECT independientes: ONLINE; COUNT_BIG exacto de cada una de las ocho tablas; historial y tres hashes originales; inventario de ocho tablas; huella usando sin cambios la serialización extraída del verificador R1 validado por SHA-256; transacciones si los permisos existentes permiten observarlas. Se conserva validateSnapshot y todas las comprobaciones. La consulta combinada anterior incluía catálogo, hashes, conteos e historial, sin DMV. El cronómetro por operación comienza inmediatamente antes de invocar connection.query; mide también entrega/procesamiento del controlador, no exclusivamente tiempo de ejecución del motor. Los límites configurados siguen siendo 10 segundos de conexión y 10 de consulta; no se alteró el timeout efectivo observado de unos 30 segundos ni se atribuye su causa.

Se añadió una lectura agregada de solicitudes, bloqueos y esperas de metadatos de la base, condicionada al permiso existente VIEW SERVER PERFORMANCE STATE; no publica consultas, usuarios ni identificadores de sesiones. No cambia aislamiento o configuración. Pruebas con dobles: 25 aprobadas, incluidas localización por etapa, fallos cerrados, cierre y sanitización.

Primera y única comprobación real de esta intervención: conexión OK 26,93 ms; identidad OK 3,05 ms; MINIMUM_PERMISSIONS_QUERY falló HYT00 a los 30.004,30 ms; cierre OK 2,48 ms; total 30.225,32 ms, ExitCode 1. No se ejecutó una segunda comprobación. El SELECT de permisos HAS_PERMS_BY_NAME no llegó a producir una respuesta validada; no se demostró denegación de permisos ni bloqueo. La DMV de esperas y los controles separados A-E no fueron alcanzados. Integridad inicial no confirmada. El desplazamiento del fallo desde catálogo a permisos no permite atribuir causalidad al catálogo ni al pooling.

Sin INSERT, UPDATE, DELETE, POST, cambios SQL, intervención en Vite, staging, commit o publicación. L8-E4 continúa bloqueada: se respetó la instrucción de detenerse ante HYT00, sin reintentos.
## Backend funcional y recuperación acotada del observador (26/10/2026)

El observador espera ahora el callback final y el evento done de msnodesqlv8 antes de resolver una lectura. El código instalado entrega estos eventos separadamente; las pruebas cubren ambos órdenes y errores tardíos sanitizados. Dos comprobaciones reales independientes y exclusivamente de lectura terminaron OK (867,68 y 619,35 ms), con una apertura/cierre cada una, Shared Memory, identidad Windows/SQL coincidente, permisos mínimos, ONLINE, ocho tablas vacías, historial/hashes/catálogo originales y cero transacciones de prueba. Las instantáneas DMV mostraron cero solicitudes, bloqueos y esperas relevantes. No es prueba concluyente de la causa de todos los HYT00 históricos ni de estabilidad indefinida. No se cambiaron límites, servidor ni permisos.

Backend: GET /api/poc/fichas descubre asignaciones por usuario autenticado, deduplica fichas y evalúa la autorización en el mismo UnitOfWork. Admite selección opcional acotada por id, nunca como concesión de acceso. Se añadió únicamente listByUser al puerto AssignmentRepository, a sus adaptadores de memoria/SQL y a la fachada protegida de SqlUnitOfWork; no cambió el ciclo de vida transaccional. SQL parametrizado UserId varchar(64), InsertionOrder y codecs existentes. GET /api/poc/fichas/{fichaId}/reportes?period=... consulta las actividades autorizadas y reportes del periodo exacto, en una transacción y sin exponer autores. Contratos HTTP existentes conservados. Ambas rutas nuevas quedan denegadas dentro del ensayo L8-E4; no amplían su excepción positiva. Memoria predeterminada y denegación institucional permanecen intactas.

Planeación: vocabulario de siete estados sin aprobación independiente y precondición pura de referencias de evidencia antes del envío de avances programados. No se inventan transiciones, permisos por actor, validación por meta, tipos de evidencia ni reglas de cierre/medición. El esquema y estados técnicos PoC permanecen intactos. Pendientes: especificación institucional de esas reglas, modelo de responsables/dependencias descriptivas y paginación para volúmenes superiores a la PoC.

Demostración reproducible sin SQL: api/Backend_Demo_20261027.md. El recorrido HTTP con JWT firmado de laboratorio y memoria consulta fichas/actividades, crea avance con Unicode/decimal exacto, verifica replay idempotente, rechaza clave con contenido distinto y comprueba auditoría y resultado histórico. No inserta fixtures reales ni configura un bypass en el host.

Validación: build API, TypeScript, contratos, fronteras y suite ordinaria 837/837 correctos. Posteriormente se agregó y pasó la prueba de descubrimiento con la fachada SQL cerrada (25/25 de SqlUnitOfWork); el contrato de tipos incluye el nuevo método. El ensayo duradero aún no se declara validado: captura Entra real completada privadamente, arranque bloqueado en CREDENTIAL_PROMPT antes de crear host o datos, pendiente resolver la interacción segura. No hubo escrituras persistentes, POST, limpieza, staging, commit o publicación. Vite/5173 intacto.
Actualización de validación: suite ordinaria final 838/838 aprobada, sin SQL real; 57 pruebas de aislamiento/arnés y 24 comprobaciones sintéticas PowerShell correctas tanto en Windows PowerShell 5.1 como en PowerShell 7.6. Se corrigió además un defecto reproducible de compatibilidad del arnés: PowerShell 7.5+ convierte fechas JSON a DateTime y puede perder el sufijo .000 al serializar; la lectura privada preserva cadenas y la recarga opcional conserva instantes UTC exactos, sin ampliar ventanas. Este defecto no se atribuye al HTTP 500 real sin evidencia. Get-Credential ausente se resuelve cargando el módulo estándar de la propia instalación PowerShell, sin credenciales en archivos o argumentos. Se agregaron etiquetas de consola y diagnóstico booleano de sesión para conservar la separación observador/host. El diagnóstico real detectó que las dos consolas anteriores estaban bajo PAIPOC_Test; se abrió un observador separado bajo la identidad habitual, sin ejecutar DML.
## Cierre de esta ejecución autónoma — backend preparado, L8-E4 sin validar (26/10/2026)

Resultado final de código: build API, TypeScript, contratos, fronteras y suite ordinaria 841/841 aprobados. Las pruebas del arnés incluyen 32 comprobaciones sintéticas en PowerShell 5.1 y 7, sin conexiones SQL, procesos escritores ni HTTP reales. El recorrido demostrable de backend está en api/Backend_Demo_20261027.md: descubrimiento de fichas autorizadas, actividades, reportes por ficha/periodo y registro de avance con auditoría/idempotencia en memoria. No se modificó React ni se habilitó una política institucional positiva general.

La recuperación del observador quedó comprobada en dos lecturas reales correctas; no se demostró una causa única para todos los HYT00 históricos. Durante el arranque HTTP se identificó otro fallo distinto: el proceso iniciado con las credenciales de PAIPOC_Test no recibió PAI_API_IDENTITY_CONFIG ni PAI_L8E4_TRIAL (ambas presencias false en TEMPORARY_CONFIGURATION). Se corrigió el lanzador para construir un bloque explícito de entorno en memoria, usar una contraseña SecureString con entrada oculta, validar el token Windows restringido en un auxiliar y abrir una consola independiente, con esperas acotadas de proceso y streams. No se copian perfiles del observador ni valores privados a argumentos o archivos. La transmisión corregida está cubierta con dobles; NO quedó validada en un arranque real posterior.

El último intento terminó L8E4_IDENTITY_CAPTURE_FAILED, antes de pedir contraseña, iniciar host, verificar guard positivo, preparar seis padres o enviar POST. Se detuvo la secuencia y no se solicitaron más reinicios/autenticaciones. No hubo INSERT, UPDATE, DELETE, commit funcional ni limpieza. No se declara persistencia duradera, GET tras reinicio ni L8-E4 validada. Las ocho tablas vacías y catálogo/historial originales corresponden a las dos lecturas exitosas de esta intervención; no se añadió una nueva comprobación SQL final tras el fallo de captura.

Se cerraron el observador propio y Azurite iniciado por esta ejecución. Puertos 7071 y 5174 sin listener; Vite/5173 intacto. Sin cambios de permisos, esquema, migraciones, validador Entra o infraestructura ODBC/SqlSession. SqlUnitOfWork solo incorpora la delegación protegida del nuevo método de lectura, sin alterar su ciclo transaccional. Sin staging, commit, push, merge o despliegue.

Pendientes externos: completar el ensayo duradero cuando pueda hacerse un único recorrido interactivo estable; acordar vigencia institucional de asignaciones y contratos de evidencias, validación por actividad/meta, medición y cierres configurables. No se inventó una máquina de transiciones ni se reinterpretaron los estados técnicos PoC como estados institucionales. Próxima prioridad funcional: revisar y demostrar el recorrido ya disponible con memoria; no bloquear ese avance por nuevos ciclos de diagnóstico del transporte.

## Paso 277 — Evidencias y envío condicionado (26/10/2026)

Se implementó el contrato tipado EvidenceInput/DeclaredEvidence, con identificador, referencia opaca de almacenamiento, nombre Unicode, MIME, tamaño y destino actividad o meta. Una declaración no prueba existencia ni validez: EvidenceVerifier es un puerto confiable de lectura que debe verificar versión inmutable, SHA-256, metadatos y derecho del actor sobre el objeto para ese reporte. No se implementó un almacenamiento ficticio ni se aceptan estados de verificación aportados por HTTP. Los DTO públicos excluyen identificadores personales de declaración, envío y prueba del proveedor.

ReportProgressService reutiliza autorización por ficha/actividad, UnitOfWork, registro de borradores, versiones, auditoría e idempotencia. Asocia referencias de forma atómica; las metas deben pertenecer al catálogo de una SubmissionPolicy confiable. El comando de envío exige una política completa que determine explícitamente Abierto, periodo aprobado, permiso del actor, objetivos aplicables, obligatoriedad y vigencia de la prueba. Valida todos los archivos adjuntos fuera de la transacción y después revalida autorización, versión, inventario, política y frescura en la operación atómica final. Envío, cambio de versión, auditoría y resultado histórico idempotente se confirman o revierten juntos. Un replay no reconstruye el resultado ni repite la verificación externa. Nuevas asociaciones y cambios al borrador se rechazan después del envío.

Se añadieron POST/GET /api/poc/reportes/{reportId}/evidencias, POST /api/poc/reportes/{reportId}/enviar y GET /api/poc/reportes/{reportId}/envio. Todos mantienen el validador JWT original y la autorización existente. Las escrituras exigen Idempotency-Key, period y expectedVersion; los cuerpos son cerrados, sin permisos o prueba del proveedor. Se conserva 401/404, conflictos 409 y errores genéricos sanitizados. La excepción L8-E4 deniega expresamente las rutas nuevas. La composición normal no instala verificador ni reglas de envío: el envío efectivo permanece bloqueado, sin activación mediante entorno.

0001_initial no contiene tablas de evidencia/metas ni los nuevos estados institucionales, eventos u operaciones. Sin modificar el esquema, la capacidad progress del contexto es opcional e implementada solo por memoria. Conserva Enviado como snapshot separado, consultable en /envio, sin reinterpretar el campo técnico Report.state. SQL carece de esa capacidad; sus adaptadores de auditoría/idempotencia rechazan las nuevas variantes antes de cualquier consulta, evitando pérdida silenciosa de metadatos. No hay fallback a memoria, cambios de ODBC/SqlSession ni escrituras SQL.

Validación: 47 pruebas dirigidas de report-progress aprobadas; suite API ordinaria 890/890, TypeScript, contratos y fronteras correctos. Se comprobaron actividad/meta, Unicode, faltantes/no verificados, identidad/ficha, periodo/estado, versiones obsoletas, revocación, cambios de política durante verificación, replay histórico, DTO sanitizados y rollback ante fallos de auditoría/finalización. Positivos exclusivamente con memoria, política y verificador de laboratorio; no equivalen a validación institucional de archivos ni HTTP real. Procedimiento reproducible y contratos HTTP en api/Backend_Demo_20261027.md. L8-E4 no se reabrió.

Pendientes para envío institucional: proveedor de almacenamiento/verificación confiable, catálogo de metas, reglas aprobadas de periodo/obligatoriedad/permiso y diseño de persistencia SQL para estas capacidades. La prueba del archivo corresponde al instante y versión verificados, no garantiza retención futura. No se implementan devoluciones, validaciones posteriores, socialización, reaperturas ni cierres. Sin React, SQL real, host, Vite, cambios de permisos, staging, commit, push o despliegue.

## Paso 278 — Persistencia SQL de avances y evidencias preparada (26/10/2026)

Propuesta incremental en api/migrations/0002_report_progress: up.sql, verify.sql, down.sql y manifiesto SHA-256; 0001_initial intacta. Añade ActivityGoals (solo pertenencia), ReportEvidence, ReportSubmissions y EvidenceVerifications, con FK, versiones, orden, UTC, Unicode y snapshots completos. Amplía auditoría e idempotencia con JSON histórico y variantes del Paso 277, conservando registros anteriores. No reinterpreta estados técnicos ni asigna Abierto a reportes existentes. Reversión bloqueada si existe cualquier dato o historia nueva; verifica huellas antes y después. Scripts no ejecutados, sin GRANT ni cambios de permisos.

SqlProgressRepository y codecs estrictos implementados; auditoría/idempotencia admiten las nuevas variantes mediante opción confiable y cerrada por defecto. SqlUnitOfWork(runner, {progress:true}) incorpora la capacidad en la misma sesión SERIALIZABLE, con metadatos compatibles exigidos antes del callback, sin conexiones o commits propios de repositorios. La composición HTTP conserva el modo anterior; no habilita envío ni fallback. Las reglas y verificación institucional siguen pendientes. Condiciones de aplicación, permisos futuros sujetos a aprobación separada y límites del ensayo en el README de 0002.

Validación sin SQL: TypeScript, contratos, fronteras y suite API 914/914 aprobados, incluidas 24 pruebas nuevas del adaptador/migración con transporte simulado. Se comprobaron asociación/consulta, metas, replay histórico, snapshot institucional y prueba inmutable, versión obsoleta, rechazo de acceso, discrepancias persistidas, contexto cerrado y rollback ante fallos posteriores. Los dobles no acreditan sintaxis DDL ni atomicidad real del motor: antes de aplicar debe revisarse el manifiesto y ensayarse up/verify/down en una copia local desechable. Sin escrituras reales, permisos, frontend, HYT00, staging, commit o publicación.

## Paso 279 — Ensayo de migración detenido por conexión; limpieza completada

Se verificó SQL Server 2022 Developer/PAIPOC, Shared Memory y sysadmin efectivo con la identidad actual, sin elevación. pai_poc_migration_test no existía: se creó exclusivamente esa base y se registró propiedad sintética con database_id, create_date y marca aleatoria. El arnés solo admite master y esa base; no se conectó a pai_poc_dev ni se cambiaron permisos de PAIPOC_Test. 0002 ahora exige destino exacto en SESSION_CONTEXT y lista cerrada de dos bases; SQL normalizado a LF conforme a .gitattributes, manifiesto recalculado y 0001 original intacta.

La aplicación nativa de 0001 no terminó: HYT00 en UP_0001, 12.609,94 ms. La comprobación posterior de la base desechable encontró cero tablas pai/pai_meta, cero solicitudes ajenas y cero transacciones de usuario. Intentos del arnés no alcanzaron posteriormente el lote; sqlcmd confirmó Shared Memory 258, Login timeout expired y demora de prelogin. No se modificaron límites, servidor o permisos ni se atribuyó causa al pooling. 0001 no quedó aplicada y 0002, verify, pruebas funcionales y down no llegaron a ejecutarse. No se demuestra un defecto DDL ni atomicidad real de esas migraciones.

Se detuvo la ejecución y se eliminó únicamente la base propia desde una conexión nativa a master, tras comprobar nombre, database_id, create_date y marca exactos; ausencia final confirmada mediante DB_ID. Sin KILL, SINGLE_USER o ROLLBACK IMMEDIATE. Cero procesos residuales del ensayo. Evidencia sanitizada ignorada en api/.test-tmp/paso279/evidence.json. Validación de código: sintaxis del arnés, TypeScript, contratos, fronteras y 72 pruebas dirigidas aprobadas; diff --check correcto. Sin frontend, Entra, permisos, staging, commit o publicación.

Dictamen: NO APTA todavía para aplicación posterior por ensayo real incompleto. No equivale a declarar incorrecto el diseño de 0002: resta demostrar aplicación/verificación, comportamiento y reversión en una base desechable bajo conexión estable. No se repite automáticamente el ensayo.

## Paso 279 — Recuperación del ensayo y validación real completada

La revalidación encontró errores recientes 802/17300 en ERRORLOG y process_physical_memory_low=true; Windows tenía aproximadamente 1,2 GB físicos libres de 16 GB. Max server memory permaneció en 2048 MB. El usuario liberó memoria; no se cambiaron configuración SQL, permisos ni aplicaciones del usuario automáticamente. No se atribuyen todos los timeouts históricos a una causa única. Dos lecturas SqlClient corrigieron además el informe provisional de una base supuestamente pendiente: la presencia anterior no quedó corroborada. En un intento posterior se creó otra base propia; su limpieza se verificó por nombre/ID/create_date/propietario y ausencia final, sin borrado forzado.

El arnés administrativo vigente es api/tests/integration/sql-migration-0002.ps1, ejecutado directamente en PowerShell 7 con -Run, SqlClient integrado/Shared Memory y destino desechable fijo. La entrada Node anterior rechaza todos los modos sin abrir SQL. Se corrigieron nvarchar(max) incompatible con SESSION_CONTEXT/sql_variant (15600), contexto de revisión/hashes R1 omitido (51031), conversión de byte[] RV a object[] por expresión PowerShell if y dependencia de Get-FileHash. Los binarios se conservan/clonan y los hashes se calculan con SHA-256 administrado. Guard de memoria previo a CREATE: presión o estado no verificable bloquean. La evidencia es sanitizada y se archiva por ejecución.

Resultado real definitivo OK: precondiciones/memoria, creación de base ausente, up 0001, R1, up 0002 y verify correctos. Se prepararon seis padres sintéticos; asociación de evidencia de meta, prueba sintética, Enviado, dos auditorías y dos idempotencias completadas; inventario exacto de 13 filas. Otra conexión confirmó snapshot, Unicode, cantidad decimal exacta y resultado histórico. RV obsoleto rechazado; unicidad idempotente comprobada; FK inválida forzó rollback y lectura independiente confirmó ausencia de modificación/meta inválida. down rechazó datos con 51211. Tras limpieza selectiva e inventario vacío, down y R1 restauraron catálogo e historia originales. Base desechable eliminada y ausencia confirmada. No se abrió pai_poc_dev. Último recorrido completo de unos 3,6 segundos, ExitCode 0, mediante el arnés directo; ninguna escritura HTTP o verificación institucional de archivo.

Evidencia final en api/.test-tmp/paso279/sqlclient-evidence.json y archivo por fecha, ignorados. Pruebas ordinarias API 917/917; 15 comprobaciones sintéticas de parámetros/hash/guard sin conexión SQL, TypeScript, contratos, fronteras y diff --check correctos. Sin cambios de ODBC, SqlSession, repositorios, permisos, Entra, frontend, Vite, staging, commit o publicación. Dictamen actualizado: migración apta para aplicación posterior expresamente autorizada en el alcance local ensayado. No habilita envío institucional ni constituye validación HTTP duradera de L8-E4; no se aplica automáticamente en pai_poc_dev.

## Paso 281 — Consolidación, revisión Git y preparación de aplicación (26/10/2026)

Cierre de evidencia: 0001 y 0002 validadas realmente en la base desechable; evidencias/envío, dos auditorías y dos idempotencias persistidas y leídas de forma independiente. RV obsoleto rechazado, unicidad de scope comprobada, rollback verificado por otra conexión, down rechazado con datos y aprobado tras limpieza selectiva. R1 confirmó la vuelta al catálogo/historial de 0001 y la base desechable fue eliminada. Se conserva el hallazgo de memoria 802/17300 y process_physical_memory_low; liberar memoria permitió concluir el ensayo, sin demostrar que toda la intermitencia histórica esté resuelta. No se declara validado L8-E4 HTTP ni habilitado envío institucional.

Revisión de los 77 archivos iniciales: 31 modificados y 46 nuevos, todos correspondientes al trabajo preparado de consultas, demostración, aislamiento L8-E4, evidencias/envío, persistencia 0002 y pruebas. Inventario individual con tamaño, SHA-256, clasificación y revisión de coincidencias en api/.test-tmp/paso281/audit-sanitized.json, ignorado. No se identificaron secretos, JWT reales, claves privadas, contraseñas reales, object IDs personales, correos o rutas privadas de usuario en los archivos propuestos. Las 16 coincidencias iniciales fueron revisadas: cadenas sintéticas para probar sanitización, GUID de laboratorio/identificador público de Graph y asignación de SecureString en memoria. Tenant/audience institucionales son configuración pública, no credenciales; no se guarda el token ni el object ID institucional real.

Defecto de empaquetado corregido: los cuatro SQL revisados de L8-E4 estaban en CRLF con hashes de bytes exactos, sin atributos que impidieran normalización por core.autocrlf. Se añadió únicamente api/scripts/sql/l8e4-durable/.gitattributes con -text para esos SQL y su manifiesto. No se alteró un byte de SQL ni sus hashes. Una prueba reproduce el filtrado Git con autocrlf=true y exige igualdad con bytes sin filtro; no escribe objetos ni índice. 0002 conserva LF según migrations/.gitattributes y todos sus hashes coinciden; 0001 intacta.

Propuesta única de commit: `feat(api): evidencias, envío condicionado y migración SQL 0002`. Incluye las 77 rutas revisadas más el control de formato nuevo: **78 archivos (31 modificados, 47 nuevos)**. Resumen incluido:

| Grupo | Archivos | Alcance |
|---|---:|---|
| Código fuente | 25 | Consultas por ficha/periodo, contratos, composición local restringida, evidencias/envío, memoria y capacidad SQL optativa; sin activar envío real. |
| Pruebas y helpers | 26 | Demostración, autorización, estados/evidencias, atomicidad, adaptadores SQL, integridad y arnés de migración; pruebas de tipos y sintéticas. |
| Scripts y control de formato | 18 | Demostración, arnés local L8-E4 y cuatro SQL revisados con manifiesto; .gitattributes acotado. No ejecutar como parte del commit. |
| Migración 0002 | 5 | up/verify/down, SHA-256 y procedimiento/resultado revisado en README. |
| Documentación | 3 | Demo, seguimiento HTTP/SQL y este documento maestro. |
| Configuración de paquete | 1 | Comando demo:backend, sin dependencias nuevas. |

Excluir del commit/publicación: api/.test-tmp (incluidas evidencias, capturas, inventarios y logs de ensayo), api/.local-build, node_modules, api/local.settings.json, api/.env*, .env/.env.local y datos de Azurite/cachés locales. Se comprobaron las reglas de exclusión aplicables; ningún temporal/generado aparece entre las rutas propuestas. No se eliminaron evidencias locales. La propuesta incluye código y contratos reutilizables, no la configuración privada ni las herramientas instaladas fuera del repositorio. La publicación requerirá autorización explícita y una última comprobación de que el inventario no cambió.

Preparación de aplicación: secuencia de nueve controles documentada en api/migrations/0002_report_progress/README.md: salud/memoria; destino/identidad; verificador R1 y catálogo 0001; FULL COPY_ONLY con CHECKSUM y restauración real de prueba; hashes 0002; permisos existentes requeridos por el guard db_owner; up único con SESSION_CONTEXT; verify independiente; inventario/transacciones/cierre. **Respaldo recuperable y salud actual de pai_poc_dev pendientes de comprobar**: no se ejecutó SQL en este paso. No se concede db_owner ni otro permiso; si la identidad no cumple el guard existente, se detiene. La aplicación no activa progress en HTTP, la política de envío ni un proveedor de archivos. No se ejecutan automáticamente down, restauraciones o limpiezas sobre pai_poc_dev ante fallos.

Validaciones del Paso 281: TypeScript, contratos, fronteras y suite ordinaria API 917/917 aprobados; incluye conservación de hashes frente al filtro Git. diff --check correcto. Rama feature/arquitectura-persistencia-pai, HEAD 9ae77eb3b55084b8620c21aa1efb75811271120c, staging vacío; sin commit, push, merge, despliegue, migración o ensayo SQL adicional. Próximo paso propuesto: revisar y autorizar la consolidación/publicación de este commit; preparar después el respaldo recuperable y obtener autorización separada antes de aplicar 0002 en pai_poc_dev.

## Paso 283 — Preparación de respaldo recuperable (26/10/2026)

Base de código c7172e5606e848a3ddfecfc23db72c1e4bc56a40, rama feature/arquitectura-persistencia-pai. Comprobaciones reales exclusivamente de lectura con SqlClient directo: PAIPOC/SQL Server 2022 Developer, Windows integrado y Shared Memory; pai_poc_dev ONLINE, ocho tablas vacías, historial único 0001 y catálogo verificado por R1 con manifiestos originales. Cero transacciones de usuario activas. Fuente de 16 MiB asignados en dos archivos, recovery FULL, PAGE_VERIFY CHECKSUM, TDE deshabilitado. No se ejecutó CHECKDB físico de la fuente.

Captura de memoria sin señales bajas física/virtual de SQL, unos 1,8 GiB físicos disponibles. Volumen D: con aproximadamente 153,6 GiB libres; también contiene tempdb. La cuenta SQL observadora existente acredita sysadmin/dbcreator/db_owner y permisos de respaldo/creación; no se publican identidades personales ni se concede ningún permiso. Servicio NT Service\MSSQL$PAIPOC. La ruta configurada D:\PAI\SQLData\Backup existe y el servicio la ve; el operador Windows actual no pudo leer su ACL. Lectura/escritura efectiva del servicio en Backup/Data/Logs pendiente de confirmación por operador Windows autorizado, sin modificar ACL para continuar.

Procedimiento y cinco SQL con manifiesto en api/scripts/sql/paso283-backup: BACKUP FULL COPY_ONLY/CHECKSUM a archivo nuevo; VERIFYONLY/HEADERONLY/FILELISTONLY; restauración exclusiva en pai_poc_restore_test con MOVE de los dos archivos; CHECKDB completo/R1/inventario; DROP selectivo tras comprobar identidad y evidencia, conservando el .bak. Archivo propuesto D:\PAI\SQLData\Backup\pai_poc_dev_pre0002_p283_20261026_01.bak; rutas de copia distintas de fuente bajo Data/Logs, ausentes en la comprobación. La base de restauración tampoco existe. Sin REPLACE, INIT/FORMAT, cambios de permisos o recuperación automática. Cada fase exige autorización y su propia aprobación de sesión; los comandos solo están preparados.

Validación estática de cinco scripts y sus SHA-256, destinos, separación de fases y ausencia de opciones destructivas sobre la fuente correcta; diff --check correcto. No hubo BACKUP, ninguna modalidad de RESTORE, CHECKDB, DROP, aplicación de 0002, cambios funcionales, frontend, autenticación, permisos, commit, push o merge. **No se declara todavía respaldo recuperable**: falta confirmar acceso NTFS, autorizar y ejecutar respaldo/restauración real con todos los criterios. VERIFYONLY solo no demuestra integridad estructural; una copia en el mismo volumen tampoco protege de pérdida de ese volumen. Revalidar memoria/espacio antes de ejecutar; intermitencia histórica no completamente resuelta.

## Paso 284 — Respaldo recuperable y preparación de 0002 (27/10/2026)

Autorización expresa del usuario para ejecutar respaldo/restauración/prueba/limpieza de copia, sin aplicar 0002. Base de código c7172e5606e848a3ddfecfc23db72c1e4bc56a40 en feature/arquitectura-persistencia-pai. Revisión de los cinco SQL y manifiesto completada. Se añadió run-backup.ps1, ejecutor administrativo de destinos fijos, con -Run obligatorio, fases secuenciales sin reintentos, contexto de aprobación por fase y evidencia sanitizada. Sin -Run termina antes de SQL o escritura de archivos. Conexión 5 s, lectura 10 s y operaciones largas 120 s; sin cambios en ODBC, SqlSession o configuración del motor.

Captura inicial real: PAIPOC/SQL Server 2022 Developer, Shared Memory e identidad administrativa integrada existente comprobada privadamente. Permisos BACKUP/CREATE disponibles, servicio NT Service\MSSQL$PAIPOC, rutas configuradas y destinos ausentes. Memoria física disponible 1921216 KiB sin señales bajas física/virtual de SQL; D: con 164935331840 bytes libres. R1 verificó catálogo e historial originales de 0001, ocho tablas vacías y cero transacciones de usuario. No se amplió ningún permiso ni se cambió la recuperación FULL.

La lectura de ACL de Backup/Data/Logs sigue denegada al operador Windows. Se utilizó la alternativa no destructiva para la fuente autorizada en este paso: COPY_ONLY a archivo nuevo y restauración aislada sin REPLACE. Los SQL distinguen autorización de intento (pai.p284.backup_access_probe_authorized/restore_access_probe_authorized) de acceso demostrado; no se asigna ficticiamente ntfs_access_verified. Éxito de BACKUP/RESTORE acredita escritura efectiva del servicio en las rutas exactas; VERIFYONLY/restauración acreditan lectura. No se cambiaron ACL ni otros principales. 04 usa TABLERESULTS para comprobar numéricamente errores de CHECKDB; manifiesto de los cinco SQL actualizado.

Resultado real único OK, ExitCode 0, 2469,72 ms: FULL COPY_ONLY/CHECKSUM, VERIFYONLY WITH CHECKSUM, HEADERONLY y FILELISTONLY correctos. Conjunto único de pai_poc_dev, posición 1, FULL, COPY_ONLY y checksums, no dañado, exactamente los dos archivos lógicos previstos. Respaldo conservado en D:\PAI\SQLData\Backup\pai_poc_dev_pre0002_p283_20261026_01.bak; se conservó el nombre revisado del plan aunque la ejecución ocurrió el 27/10. BackupSize del conjunto SQL 6381568 bytes; tamaño físico NTFS y SHA-256 del .bak no disponibles por lectura Windows restringida. No se inventan ni se amplían permisos para obtenerlos. Su recuperabilidad se demuestra por checksum, restauración real, CHECKDB y catálogo/datos, no por un hash de archivo no obtenido.

Restauración exclusivamente en pai_poc_restore_test con MOVE a los dos destinos revisados; sin REPLACE. CHECKDB completo sin errores. Conexión independiente confirmó R1, historia original, huella 822fb17b1d66a55e97217c30829d045b03de808d890972078f35f45516764720, ocho tablas vacías e inventario idéntico a la fuente. Limpieza validó nombre, database_id, create_date y dos rutas de esa copia propia antes del DROP; ausencia final confirmada sin forzar sesiones. Fuente final ONLINE, mismo catálogo/historial y ocho tablas vacías, cero transacciones de usuario observables. Conexiones cerradas y respaldo retenido. Evidencia local ignorada por Git en api/.test-tmp/paso284/evidence.json y archivo por fecha.

0002 preparada, no ejecutada: los tres hashes y dependencia original 0001 coinciden; esquema fuente satisface R1 y el guard de historial/catálogo. El ensayo desechable previo y la revisión de FK, rowversion, codecs, auditoría/idempotencia y composición progress optativa conservan su validez. Secuencia de aplicación/postverificación y recuperación en api/scripts/sql/paso283-backup/README.md: nueva autorización, salud/destino/permisos/R1/hashes/respaldo revalidados, up único y verify independiente, historia exacta 0001+0002, cuatro tablas nuevas con restricciones confiables, inventario vacío y cierre sin transacciones. No se activa HTTP progress, proveedor de archivos ni envío institucional; PAIPOC_Test mantiene permisos existentes.

Recuperación futura requiere autorización separada y detener escritores: restaurar el .bak validado en una base paralela con rutas libres, CHECKDB/R1 y plan de sustitución revisado. No ejecutar down o restauración de la fuente automáticamente, ni usar REPLACE sobre pai_poc_dev. El respaldo representa el estado previo a 0002 de esta captura; evaluar pérdida de datos posteriores. Al estar en D: no protege frente a pérdida del mismo volumen. Intermitencia/memoria históricas no se consideran resueltas por una ejecución satisfactoria.

Validación de código: TypeScript, contratos y fronteras correctos; 51 pruebas dirigidas sin SQL aprobadas (incluidas tres nuevas del plan/respaldo y guard sin -Run). No se repitió el ensayo 0002 ni se modificaron frontend, autenticación, permisos o configuración. Sin staging, commit, push, merge o despliegue. Dictamen: respaldo recuperable validado; preparación de 0002 apta para autorización posterior, sin aplicación automática.

## Paso 285 — Aplicación autorizada, detenida por condiciones de respaldo (27/10/2026)

Se revisó la evidencia existente del Paso 284: respaldo recuperable, VERIFYONLY/HEADERONLY/FILELISTONLY, restauración aislada y CHECKDB/R1 satisfactorios, copia temporal eliminada y .bak conservado. No se repitieron esas operaciones ya completadas. Los SHA-256 actuales de up.sql, verify.sql y down.sql de 0002 coinciden con su manifiesto.

No se cumplen dos condiciones obligatorias de la nueva autorización: no hay una ruta exacta expresamente autorizada para la segunda copia en almacenamiento independiente, y el intento directo de lectura del .bak por la identidad Windows actual devuelve UnauthorizedAccessException. Por tanto no se pudo calcular su SHA-256 ni generar/comprobar una segunda copia. La existencia de otros volúmenes o unidades de red accesibles no autoriza depositar allí un respaldo con usuarios, permisos y metadatos. No se improvisó una ubicación ni se modificaron ACL, permisos o configuración.

Se detuvo la ejecución antes de abrir conexiones SQL o aplicar 0002. No hubo escrituras, pruebas SQL/HTTP, fixtures, limpieza ni recuperación. Estado SQL actual no revalidado en este paso; la última comprobación válida sigue siendo la del Paso 284 (ONLINE, 0001 original, ocho tablas vacías y cero transacciones de usuario observadas). Las 51 pruebas y TypeScript/contratos/fronteras del Paso 284 no se repitieron, pues no hubo cambios de código.

Para desbloquear: indicar la ruta exacta de almacenamiento independiente autorizada y disponer de un operador con permisos existentes de lectura del respaldo y escritura en ese destino. Ese operador debe copiar sin sobrescribir, calcular y comparar SHA-256 del original y copia y comprobar lectura de ambos; no se solicita ampliar permisos. Conservar evidencia sanitizada y ambos archivos. Después revalidar las demás condiciones de seguridad/salud/esquema antes de aplicar 0002. Sin staging, commit, push, merge o despliegue.

## Paso 286 — Versión demostrable React y backend en memoria (27/10/2026)

Se priorizó el recorrido funcional, sin SQL, nuevos respaldos ni diagnósticos de infraestructura. Entrada de laboratorio separada /demo.html, con seis vistas: Inicio/tablero, fichas autorizadas, detalle/actividades y metas ilustrativas, registro/edición de avances, referencias de evidencias y seguimiento con auditoría. Conserva la identidad visual institucional, navegación adaptable, formularios accesibles, estados vacíos/errores y mensajes sanitizados. La entrada institucional original, MSAL, validador Entra y composición institucional no cambiaron. La demo no se añade al build de producción por defecto y exige desarrollo local.

React consulta por HTTP local los controladores existentes de fichas, actividades, reportes y evidencias. api/scripts/demo-http.mjs solo adapta HTTP Node a HttpRequest, compone MemoryUnitOfWork/servicios existentes y reutiliza los fixtures JWT/asignaciones de laboratorio ya aprobados. No duplica reglas, repositorios ni contratos. Puerto 7072 ligado a 127.0.0.1, guard de entorno alojado/producción, Host/origen/cabecera explícita y bloqueo de carga del driver SQL. Proxy Vite /demo-api restringido a cliente/Host locales. Token y claves sintéticas permanecen en RAM del servidor, sin Bearer ni identificadores institucionales reales en React. Metadatos de sesión y consulta de auditoría son exclusivos del arnés, no nuevos endpoints institucionales.

Recorrido verificado: ALFA visible; BETA devuelve 404 sin datos; actividades positivas; POST de avance con DecimalText exacto y Unicode; replay de misma clave/cuerpo sin duplicados; PATCH con versión esperada y rechazo de versión obsoleta; declaración de referencia opaca auditada; GET de reporte/evidencias y auditoría. No hay archivo cargado o verificado, ni política/proveedor ficticio de envío. Metas visuales rotuladas ilustrativas, sin convertirse en catálogo o cálculo institucional. Estado técnico poc-draft rotulado Borrador, sin inferir Abierto o aprobación. Envío bloqueado, POST enviar devuelve 409; devoluciones, validación y cierres no se presentan como implementados. Los datos desaparecen al reiniciar el backend; recargar React conserva la memoria del proceso activo.

Comandos desde raíz, dos consolas: npm --prefix api run demo:http y npm run demo:ui. Abrir http://127.0.0.1:5186/demo.html; no requiere Entra, Core Tools, Azurite ni SQL Server. Puertos propios 7072/5186 en loopback, sin intervenir Vite/5173. Documentación y secuencia en api/Backend_Demo_20261027.md. Ctrl+C en ambas consolas cierra la demo.

Validaciones: frontend TypeScript/build correctos; backend TypeScript, contratos y fronteras correctos. 199 pruebas dirigidas aprobadas, incluidas 15 nuevas de cliente/HTTP real local. Chrome real en escritorio y móvil completó ocho comprobaciones: tablero, denegación de BETA, actividad/meta ilustrativa, creación, replay, referencia declarada, reporte/auditoría/envío bloqueado y menú móvil sin desbordamiento; cero excepciones JavaScript y dos eventos de auditoría tras creación/asociación. No equivale a autenticación institucional ni escritura SQL. Evidencia/capturas en api/.test-tmp/paso286, ignoradas. No se repitió la suite general. Se corrigió EBUSY del watcher excluyendo temporales y compilados del backend y se preservan bytes UTF-8 entre paquetes HTTP; errores/red no activan reintentos ni fallback del cliente. Build institucional conserva advertencia de bundle superior a 500 kB, no bloqueante.

0002 permanece sin aplicar y no bloquea el desarrollo memory; el usuario deja pendiente autorización específica para continuar sin segunda copia externa. El procedimiento de aplicación, verify y recuperación ya está preparado en los README existentes; no se repiten copias ni se ejecutan migraciones. Próximas prioridades: aprobar catálogo de metas/medición y reglas de revisión, integrar almacenamiento/verificación confiable y autorizar luego el recorrido institucional positivo/duradero. Sin cambios de permisos, autenticación, SQL, staging, commit, push o despliegue.

## Paso 287 — Consolidación de la versión demostrable (27/10/2026)

Se extrajo el recorrido a src/features/planning-workspace/PlanningWorkspace.tsx con componentes compartidos, modelo de filtros/validaciones y CSS propio. demo.html conserva solo su entrada y reexportación; no hay una segunda implementación de formularios. El portal principal reutiliza el componente mediante WorkspaceEntry en Gestionar PAI, Reporte trimestral, Evidencias, Validación de avances y Dashboard, con vista inicial correspondiente, además del acceso Espacio funcional. La autenticación original de App/MSAL permanece intacta. Cada entrada de laboratorio exige desarrollo local y aceptación explícita de datos sintéticos; producción muestra indisponibilidad y no consulta el backend demo. El componente se carga como chunk diferido compartido, sin publicar demo.html en el build predeterminado. No se presenta este acceso como conexión institucional real o SQL.

Mejoras operativas: búsqueda por palabras sin distinción de tildes/mayúsculas, filtros de dependencia en fichas y de actividad/estado técnico en reportes, búsqueda por metadatos y narración/cantidad, conteos visible/total, limpieza de filtros y estados vacíos. Se conserva el ámbito de datos autorizado por los controladores existentes. Contexto de ficha y periodo consultado, formularios con mensajes por campo/foco/ARIA, contador de descripción, ayudas de DecimalText y referencia opaca, validación de bytes seguros y MIME de ejemplo. No se infieren porcentajes, límites institucionales de cantidades o ventanas de reporte. Los nombres conocidos del flujo proceden de domain/planning mediante metadatos públicos del arnés, sin duplicar otro catálogo en React ni habilitar transiciones. Borrador técnico no equivale a Abierto ni aprobación; envío permanece bloqueado y referencias no acreditan archivos verificados.

Defectos corregidos: mezcla entre periodo de borrador, texto del filtro y periodo cargado; opción vacía de reporte que no limpiaba detalle/evidencias; numeración de actividades que cambiaba al filtrar; reconexión ofrecida ante errores de validación; tarjeta de ficha demasiado estrecha en móvil incrustado. La navegación interna incrustada evita duplicar barras laterales. El adaptador de laboratorio admite únicamente los orígenes locales explícitos 5173/5186 para compartir el portal y la entrada independiente, manteniendo los demás guards; no cambió la autorización ni la composición institucional de Azure Functions.

Validaciones dirigidas, sin SQL: 24 pruebas de modelo de vista/cliente/HTTP aprobadas (nueve nuevas del espacio compartido); cubren búsquedas, decimales exactos, Unicode, referencias inválidas, periodos opacos, estados técnicos, reutilización de módulos y puertas de entrada. Frontend TypeScript/build, contratos y fronteras correctos. Chrome real completó 13 comprobaciones de filtros, errores sin escrituras, periodos separados, creación/replay, evidencias, selección vacía, vocabulario y componente incrustado con aceptación explícita; cero excepciones JavaScript. Una comprobación móvil posterior confirmó tarjeta legible (250 px de texto en viewport de 390 px) y ausencia de desbordamiento. La prueba incrustada fue de componente aislado, sin repetir Entra ni declarar autenticación institucional positiva. Evidencia en api/.test-tmp/paso287, ignorada. No se repitió la suite general. Persiste aviso de bundle principal superior a 500 kB, no bloqueante; el espacio funcional tiene su propio chunk diferido.

Guion de aproximadamente siete minutos, ejemplos y comandos en api/Backend_Demo_20261027.md. Inicio desde raíz: npm --prefix api run demo:http y npm run demo:ui en consolas separadas; abrir http://127.0.0.1:5186/demo.html. Para presentar desde el portal se requiere su sesión institucional existente y aceptación de laboratorio; no se modifica el registro Entra ni sus redirect URI. Ctrl+C en las dos consolas termina la demo. No se intervino Vite/5173, SQL Server, respaldos, permisos, esquema, migraciones, autenticación o envío institucional. Sin staging, commit, push o despliegue.

Pendientes para SQL real: autorización específica de aplicación 0002 en pai_poc_dev sin segunda copia externa, aplicación/verificación y pruebas autorizadas; permisos runtime sujetos a aprobación separada, reglas institucionales y proveedor confiable de archivos. El flujo memory continúa disponible. La integración positiva institucional/HTTP duradera L8-E4 sigue pendiente y no se declara resuelta por esta demostración.

Revisión final del adjunto Paso 287: se contrastó el alcance con las mejoras ya realizadas y no se reconstruyeron las capacidades existentes. Se completó la distinción sanitizada de errores 401/403/404/409/red y la recuperación manual ante conflictos: consulta de versión actual exclusivamente de lectura, conservación de campos pendientes y adopción con descarte solo por acción explícita. No hay reintento automático de escritura ni cambio de expectedVersion oculto. Las mismas reglas aplican al borrador existente por unicidad y al reporte seleccionado.

Validación adicional dirigida: 15 pruebas de cliente/modelo de vista y build frontend correctos. Chrome completó diez comprobaciones del recorrido íntegro, incluida edición positiva del borrador y un 409 real del controlador de laboratorio tras una actualización intercalada. La revisión de versión conservó los campos del formulario y no incrementó eventos; adopción explícita tampoco escribió; un guardado posterior válido sí fue auditado. Referencia declarada, lectura, seguimiento, auditoría, envío bloqueado y BETA no visible correctos. Panel móvil sin desbordamiento y cero excepciones JavaScript. No se declara concurrencia SQL o autenticación institucional por usar dos vistas del mismo actor sintético. Contratos/fronteras previamente aprobados se conservan, sin cambios de backend productivo; no se repitieron suite general, Entra, SQL ni respaldos. Guion opcional de conflicto en dos pestañas añadido a la demo (7–10 minutos). Sin cambios de permisos, migraciones, autenticación, staging, commit, push o despliegue.

## Paso 288 — Ficha completa del reporte sobre los contratos disponibles

Se revisaron PAI-005 §3, domain/entities y las vistas/controladores existentes. Report es un detalle técnico por actividad/periodo; la cabecera trimestral consolidada, VersionReporte y observaciones independientes son entidades conceptuales aún no implementadas. Se creó ReportSheet dentro del espacio React compartido, sin inventar esos contratos. Secciones funcionales: encabezado/ID/estado, ficha/dependencia por ID/ciclo, periodo, actividad/meta ilustrativa, registro de cumplimiento, narración, evidencias declaradas, historial/auditoría y acciones. Cantidad prevista, unidad, ponderación, porcentaje, dificultades y observaciones de Planeación se muestran pendientes, sin inputs ficticios ni escritura oculta en narrative.

Accesos desde tablero, ficha, actividad y seguimiento; Reporte trimestral principal inicia la misma vista mediante la puerta de laboratorio existente. Ruta de ejemplo http://127.0.0.1:5186/demo.html#reporte/nuevo?activity=synthetic-activity-alpha-1&period=2026-Q4; si existe el borrador lo consulta, y al guardar se usa #reporte/{id}. El enlace recarga el contexto autorizado mientras el proceso memory esté activo; no demuestra durabilidad tras reiniciarlo. Abrir otro periodo es una consulta separada y no cambia la identidad de un reporte existente.

Creación, edición, versiones, idempotencia y declaración reutilizan exactamente los formularios y servicios existentes. No se duplicaron reglas ni se creó un endpoint de escritura. La composición de vista verifica coherencia de ficha, actividad, periodo, reporte y referencias; falla sin mostrar la ficha anterior ante rutas ajenas o ausentes. Metadatos de permisos del arnés se calculan mediante el servicio de autorización y JWT sintético ya existentes, limitados a fichas visibles; la UI cierra edición si faltan. Cada endpoint revalida autorización: ni la URL ni los botones la conceden. Se conserva Entra sin cambios. Guardar borrador y asociar referencia son operaciones independientes confirmadas, no una transacción ficticia que abarque varios clics.

Validación sin SQL: 38 pruebas dirigidas aprobadas (12 nuevas de rutas/contexto/renderizado de ficha y pruebas afectadas), TypeScript y compilación frontend correctos. Chrome completó 14 comprobaciones positivas/negativas: crear, referencia, guardar, recarga de URL, edición, replay sin duplicación de eventos, tablero/seguimiento, actividades ajenas y reporte inexistente sin datos previos. Cero excepciones JavaScript. Consulta de otro periodo comprobada sin escrituras. Revisión móvil corrigió compresión del título del encabezado; sin desbordamiento y menú cerrado fuera del lienzo. Capturas en api/.test-tmp/paso288, ignoradas. Comandos, campos y límites en api/Backend_Demo_20261027.md.

Sin migraciones, SQL real, permisos, esquema, autenticación, envío institucional, staging, commit, push o despliegue. No se repitieron respaldos, suite general ni autenticación Entra. Pendientes institucionales y SQL de pasos anteriores se conservan; la ficha actual es funcional en memoria y no se presenta como un informe institucional consolidado aprobado.

## Corrección de arquitectura funcional — retiro de «Ficha de reporte»

El responsable corrigió la interpretación del Paso 288: no corresponde un módulo independiente ni un tipo de ficha «Ficha de reporte». Se retiró ese elemento del menú lateral, navegación por pestañas y accesos principales de la demo. Se conservan Dashboard, Fichas, Actividades y metas, Registro de avances, Evidencias y Seguimiento. El detalle existente queda como consulta interna de Seguimiento con ese módulo seleccionado; la edición lleva a Registro de avances y las referencias a Evidencias. Reporte trimestral del portal vuelve a su vista de avances. Las rutas históricas de reporte se conservan para consulta interna o registro de un borrador nuevo, sin crear otro módulo. No se eliminaron capacidades o datos backend.

Revisión presentada sin modificar el modelo: PAI-006 inventaría 40 fichas visibles por unidad que combinan formulación y seguimiento; no define un catálogo aprobado de tipos independientes de ficha. PAI-005 propone FichaPAI por vigencia/dependencia con metas, actividades, indicadores y programación; ReporteTrimestral es otra entidad vinculada a ficha/periodo. Resumen es índice, Consolidado agregación; las tres hojas ocultas Plan de acción L1 CA/L2 RE/L3 GI son referencias cuyo uso activo está por confirmar. No se convierten en tipos o módulos. La estructura de columnas A:O corresponde a formulación y P:AO a seguimiento; se mantienen las precauciones de fórmulas, observaciones y evidencia de PAI-006.

Se contrastaron nombres exactos del índice del XLSX, solo lectura: VA01 — Vicerrectoría Académica (A6/B6), FI03 — Fisioterapia Medellín (A8/B8), PLA02 — Planeación y Calidad (A43/B43), GTI05 — Gestión TIC (A46/B46), entre otros. FCS02 figura literalmente como «Facultad de Ciencais de la Salud» (A7/B7); no se corrigió automáticamente la grafía ni se homologaron códigos. Inventario completo de 40 códigos y estructuras con fuentes en api/Backend_Demo_20261027.md y PAI-006. No se alteró el catálogo, los contratos de dominio ni el modelo funcional de fichas.

Validación: 24 pruebas dirigidas aprobadas, TypeScript/build correctos y cinco comprobaciones Chrome de navegación/consulta/edición/evidencias/móvil, cero excepciones JavaScript. La consulta de otro periodo sigue siendo una lectura y la prueba distingue ese formulario de los formularios de escritura, que ya no se muestran en el detalle de Seguimiento. No hubo SQL, migraciones, permisos, cambios de autenticación, backend, staging, commit, push o despliegue. Los registros anteriores del Paso 288 se conservan como historial explícitamente corregido, no como diseño vigente.


### Dashboard visible y navegación conservada — 2026-10-27

Se reutilizan `DashboardPage`, el menú principal y el espacio React compartido. El Dashboard identifica integración institucional pendiente y mantiene el opt-in explícito del laboratorio local. Nuevo `DashboardPanel` y modelo de agregación de solo lectura: conteos acotados a ficha/periodo, filtros de dependencia/vigencia/trimestre, referencias declaradas y señales informativas de registro. No se convierten cantidades en porcentajes ni se copian cifras simuladas de los dos prototipos originales revisados. Avance institucional/por líneas, cumplimiento y evidencias verificadas quedan explícitamente pendientes. Filtro de línea deshabilitado hasta disponer de catálogo y relaciones. Consulta/edición de reportes permanece en Seguimiento/Registro de avances, sin módulo «Ficha de reporte».

44 pruebas dirigidas aprobadas (33 de Dashboard/cliente/vistas y 11 HTTP de laboratorio), contratos y fronteras correctos; compilación frontend correcta (advertencia de bundle >500 kB). Cinco comprobaciones de navegador verifican navegación, filtros HTTP, indicadores pendientes y móvil sin desbordamiento. Solo datos sintéticos en memoria; sin SQL, cambios de autenticación/permisos, envío, commit, push ni despliegue. Comandos y alcance en `api/Backend_Demo_20261027.md`.


### Bloque 1 — consolidación funcional de los módulos existentes (2026-10-27)

Se completa la carga de borradores por actividad/periodo, continuidad desde actividades, limpieza de campos al cambiar de ficha, validación de contexto de respuestas, búsqueda de evidencias/historial y presentación de versión. Se protegen avances modificados al sustituir contexto y mediante aviso de cierre/recarga. Nueva recuperación manual de respuestas ambiguas: solicitud y clave originales solo en memoria, sin reintentos automáticos ni cambios de payload; incluye asociación de evidencias. La API continúa autorizando cada operación; no se modifican servicios de negocio, autenticación, permisos ni contratos institucionales. No se reconstruyen módulos ni se añade «Ficha de reporte».

Validación: 40 pruebas dirigidas de presentación/cliente y 13 HTTP de laboratorio; una ejecución integral de cierre **973 pruebas API aprobadas**, contratos/fronteras/TypeScript y compilación frontend correctos; 16 comprobaciones de navegador entre dos recorridos, escritorio/móvil, sin excepciones JS. Advertencia de bundle principal >500 kB sin fallo de compilación. Se usan exclusivamente datos sintéticos en memoria, incluso al simular pérdida de respuesta; no hubo SQL, migraciones, envío, commit, push ni despliegue.

Pendientes: catálogo institucional y reglas de metas/indicadores/responsables/programación; campos separados de dificultades/observaciones; proveedor SharePoint/almacenamiento y verificación real; cliente HTTP institucional con asignaciones autorizadas; 0002 y L8-E4 duradero pendientes de autorización/validación. Entra de lectura conserva su evidencia histórica y no se vuelve a validar ni se presenta la identidad de laboratorio como institucional. El envío sigue bloqueado. Recorrido, límites, dependencias y aceptación del Bloque 2 en `api/Backend_Demo_20261027.md`, sección «Bloque 1».


### Bloque 2 — integración institucional de lectura y persistencia aislada (2026-10-27)

La aplicación principal reutiliza las vistas existentes mediante una única instancia de `InstitutionalWorkspace` por cuenta MSAL. Cliente GET separado, scope API aprobado, access token de la cuenta actual mediante MSAL y sin ID tokens, datos sintéticos ni fallback. Los módulos conservan ficha, actividad y periodo; menú principal e interno se sincronizan. 401/403 retiran el contexto visible. Hay configuración temporal explícita y proxy local GET opcional, apagado por defecto, limitado a loopback:7071 sin modificar CORS ni el host. El laboratorio memory y su activación explícita permanecen independientes. No se modificó `msalConfig`, el validador Entra ni la política institucional de denegación.

Rutas conectadas: listado/detalle de fichas, actividades, reportes por periodo, detalle de reporte y evidencias declaradas. Se reutilizan contratos de evidencias de actividad/meta. Un 409 de evidencias no confirma un inventario vacío ni impide leer el reporte; otras denegaciones se propagan. Historial de auditoría, observaciones y catálogo de metas sin endpoint se indican pendientes, sin eventos o relaciones inventadas. El puerto `EvidenceVerifier` ya existente se conserva desacoplado de proveedor: no se implementa almacenamiento ficticio ni carga SharePoint.

La revisión automática rechazó activar creación/edición/asociación institucional por la restricción de no realizar escrituras institucionales. Alternativa aplicada: GET obligatorio en el cliente, formularios institucionales deshabilitados y proxy local GET. No se obtuvo token ni se hizo red para métodos de escritura. La creación/edición e idempotencia completas continúan en el laboratorio. Activarlas para el cliente institucional requiere autorización específica posterior; no se habilita envío.

Una conexión nativa observadora independiente de solo lectura confirmó PAIPOC/pai_poc_dev ONLINE, Shared Memory, identidad separada, 0001 presente y 0002 ausente (cero tablas de progreso); cierre confirmado, cero escrituras. Un único ensayo del arnés existente en `pai_poc_migration_test`, previamente ausente, completó 19 etapas: 0001/0002 y verify, persistencia sintética de evidencia/verificación/envío/auditoría/idempotencia, concurrencia, lectura independiente, rollback, rechazo de down con datos, limpieza y restauración del esquema 0001. Base desechable eliminada por identidad exacta; el arnés no accedió a pai_poc_dev. Es SQL directo, no nueva prueba HTTP/SqlProgressRepository real. El repositorio, codecs, puerto de progreso y opt-in de SqlUnitOfWork ya existen y sus pruebas con dobles pasan; la composición HTTP normal continúa sin habilitarlos.

Validación: **985 pruebas API aprobadas** en una regresión integral; contratos/fronteras/TypeScript y compilación frontend correctos, con advertencia conocida de bundle >500 kB. Ajustes finales de proxy/URL: ocho pruebas dirigidas aprobadas. Navegador: cinco comprobaciones del laboratorio y ocho institucionales con dobles, sin excepciones JS y con móvil. Las pruebas HTTP de cliente/controladores usan JWT de fixtures en servidor loopback de pruebas: no se presentan como una nueva validación Entra real. No se inició el host SQL institucional, no hubo nuevas migraciones/escrituras en pai_poc_dev, cambios de permisos, commit, push ni despliegue.

Procedimiento temporal, estado memory/SQL, endpoints, autorizaciones pendientes y criterios del Bloque 3 en `api/React_API_Institucional.md`. Pendientes: configurar origen registrado y host autorizado para lectura real React/Entra; decidir asignaciones/reglas institucionales; autorización de activación de escritura; aplicar 0002 únicamente bajo condiciones aprobadas; revisar permisos de nuevas tablas/columnas sin concederlos implícitamente; habilitar progreso solo desde composición confiable y con esquema verificado; seleccionar proveedor documental y verificación real. L8-E4 HTTP duradero no queda cerrado por este bloque.


### Bloque 3 — formularios de escritura con dobles controlados (2026-10-27)

Se activan los formularios compartidos de creación/edición de borradores y asociación de referencias únicamente para un doble de API en memoria, reconocido por identidad de instancia. El doble no recibe URL, transporte, token ni configuración institucional y no realiza llamadas de API. Se reutilizan validadores, carga de actividad/periodo, DecimalText, versiones, protección de cambios y `MutationJournal`; no se reconstruye una pantalla ni un backend institucional. El cliente institucional real y el proxy local conservan sus bloqueos GET. No hay activación por bandera, clonación del runtime o variable de entorno. El laboratorio HTTP memory sigue separado.

Entrada explícita de desarrollo/loopback: `npm run test:forms` → `http://127.0.0.1:5187/forms-test.html`. Sin MSAL ni backend; los datos y permisos son sintéticos. Controles de fallos 400/401/403/404/409/500, pérdida de respuesta después de guardar solo en el doble y versión concurrente. Recuperación manual con clave/contenido originales, sin duplicados ni reintentos automáticos. Referencias declaradas no equivalen a archivos; envío bloqueado. Dashboard y navegación se mantienen.

Validación: **993 pruebas API aprobadas** en una regresión integral, TypeScript/compilación, contratos y fronteras correctos, `git diff --check` correcto. Diez comprobaciones de navegador de escritura simulada más ocho de lectura institucional con dobles, sin excepciones JS; móvil sin desbordamiento y cero llamadas a API institucional o al laboratorio HTTP durante la prueba del doble. El build normal excluye la entrada y el motor de fixtures. Advertencia conocida de bundle principal >500 kB, sin fallo.

No se ejecutaron consultas ni escrituras SQL reales, migraciones, cambios de permisos/Entra, envío, commit, push o despliegue en este bloque. La escritura real permanece pendiente de autorización específica, identidad/asignaciones autorizadas, configuración de persistencia y ensayo de commit/lectura independiente/reinicio/limpieza. 0002 y L8-E4 siguen con sus restricciones. Detalle en `api/Formularios_Dobles_Locales.md` y actualización de `api/React_API_Institucional.md`.


### Bloque 4 — validación no sensible y preparación del recorrido institucional (2026-10-27)

Preflight nuevo sin credenciales: configuración pública SPA existente coincide en tenant y Client ID válido; origen/scope API y configuración de servidor no estaban presentes en el proceso. Se construyó y validó una configuración temporal con los IDs públicos ya existentes, tolerancia de 30 segundos y cliente SPA aprobado; se restauró el entorno del proceso, sin `.env`, tokens, credenciales ni cambios Entra. GET de metadatos públicos Microsoft HTTP 200, issuer y JWKS correctos; no equivale a sesión/consentimiento de usuario. Host 7071 no disponible: no se inició bajo otra identidad ni se solicitaron contraseñas; health/401 y token institucional real quedan pendientes de acción interactiva.

Corrección de recuperación frontend: se comprueba cuenta y expiración del resultado SDK, se rechaza ID token como sustituto cuando falta accessToken, y una sesión caducada ofrece renovación explícita. Un 401 retira datos, renovar no repite API y la reconexión es manual, conservando el periodo. No se altera MSAL/Entra, el validador JWT, los bloqueos GET, permisos ni autorización. Lista vacía/404 siguen siendo resultados válidos bajo la denegación predeterminada. Los roles de JWT y administración M365 no conceden acceso a fichas.

Lectura SQL actual: el cliente nativo conectó pero falló en `MIGRATION_METADATA_READ` con HYT00, cerró y no escribió. Una alternativa mínima SqlClient de solo lectura confirmó PAIPOC/pai_poc_dev ONLINE, Shared Memory, exactamente 0001 y sin 0002 en historial, sin otras migraciones; cierre confirmado. No se atribuye causa al timeout ni se cambió configuración/pooling. No se revalidó catálogo/datos completos, no se aplicó migración, no se repitieron respaldos/restauraciones ni ensayo desechable. Los manifiestos SHA-256 de 0001/up y 0002/up/verify/down coinciden.

Se reutilizan procedimiento revisado de 0002 y evidencia del respaldo recuperable del Paso 284. Quedan explícitos el requisito pendiente de segunda copia/dispensa antes de migración y la recuperación destructiva solo bajo autorización separada. Un borrador básico usa 0001, por lo que 0002 no debe imponerse como requisito técnico para ese primer POST; las escrituras reales siguen bloqueadas. La excepción L8-E4 actual no permite el recorrido completo de fichas/actividades React: se necesita aprobar una política positiva local acotada, datos/asignaciones y el inventario/limpieza antes del ensayo real, sin cambiar la política institucional por suposición.

SharePoint: se conserva EvidenceVerifier sin proveedor ficticio. Se documentan sitio/biblioteca/IDs y metadatos pendientes, acceso delegado o de aplicación por decidir, permisos seleccionados/recursos bajo autorización, vinculación de archivo/version/digest con usuario y reporte, y separación del token PAI respecto a Graph. No hubo acceso a documentos, carga, concesiones ni envío. Dashboard mantiene los conteos soportados; no se declaran indicadores institucionales reales sin sesión/datos autorizados.

Validación: **279 pruebas dirigidas aprobadas**, compilación API/frontend, TypeScript, contratos y fronteras correctos. Ajuste final: 18 pruebas de sesión/vistas aprobadas. Cinco comprobaciones de navegador con doble MSAL verificaron autorización explícita, caducidad antes de red, renovación sin reintento, reconexión manual y periodo conservado; no se presentan como Entra real. Advertencia conocida de bundle >500 kB. Sin commit, push, merge, despliegue, escrituras SQL, permisos o cambios Entra. Instrucciones exactas y autorizaciones mínimas en `api/Bloque4_Validacion_Institucional.md`.


### Bloque 5 — recorrido institucional real de lectura con resultado vacío (2026-10-27)

Se ejecutó el recorrido React localhost:5173 → Entra → Functions restringido PAIPOC_Test → SqlUnitOfWork → PAIPOC/pai_poc_dev por Shared Memory. Preflight real: identidad Windows/SQL esperadas, sin privilegios administrativos, listener solo loopback, configuración pública temporal y ninguna excepción L8-E4 activa. Se inició el Azurite local aprobado para resolver el aviso AzureWebJobsStorage; no se modificaron permisos ni se usaron cuentas Azure. Solo metadatos locales del runtime.

Resultados reales por proxy GET: health 200; listado sin Bearer 401 UNAUTHENTICATED; Bearer inválido 401 UNAUTHENTICATED; sesión FUMC usada por React y listado HTTP 200. Pantalla «0 de 0 / No hay fichas disponibles para esta identidad». Observación real: SQL_UOW_ENTER=SqlUnitOfWork y SELECT users.findByIdentity result=ok, rowCount=0, durationMs=117.25. Queda demostrada la cadena técnica real de lectura, sin fallback al laboratorio. No se resolvió el vínculo del usuario para la identidad validada; no se demostró lectura positiva de ficha/actividad/periodo. La política normal de denegación sigue intacta y no se crean vínculos, datos o asignaciones para forzar resultados.

Corrección imprescindible: App desmontaba el contexto cuando MSAL pasaba a AcquireToken, perdiendo el resultado del popup. Se conserva ahora solo la vista de una cuenta ya autenticada durante esa adquisición; login/logout/redirecciones/sin cuenta mantienen sus barreras. La corrección funcionó en el recorrido real y en cuatro comprobaciones de navegador con dobles; 41 pruebas dirigidas aprobadas, compilación/TypeScript, contratos/fronteras y diff check correctos. Advertencia conocida de bundle >500 kB. No se cambió msalConfig, Entra, el validador, repositorios, sesiones ni transporte.

Se preparó wrapper de lectura que delega al arranque aprobado y observación sanitizada del proceso, reutilizando el enfoque L8-E3; SQL solo emite operación/resultado/filas/duración, y el proxy solo operación genérica/HTTP, sin tokens, identidad, parámetros, cuerpos ni errores originales. No se capturaron credenciales, tokens u object IDs. No se forzó caducidad real: renovación permanece disponible, probada con dobles. La consulta por periodo no se ejecutó al no existir selección de ficha accesible.

Core Tools cerrado y puerto 7071 libre; Azurite propio detenido tras verificar su proceso exacto. React permanece en 5173. Sin escrituras funcionales HTTP/SQL, migraciones, cambios de asignaciones/permisos/políticas, commit, push ni despliegue. Evidencia sanitizada ignorada en `api/.test-tmp/block5/`, informe en `api/Bloque5_Lectura_Institucional.md`. Siguiente paso: aprobar el vínculo usuario PAI, ficha/actividad, asignaciones y política positiva local acotada para una lectura positiva; no cambiar permisos ni activar 0002 o escritura real por inferencia.

### Bloque 6 — preparación del vínculo y lectura positiva, no aplicada (2026-10-27)

Se inspeccionaron 0001, SqlUserRepository, asignaciones, autorización y composición. El vínculo usa tenant + directory object ID validados, con UNIQUE compuesto; alias/correo/roles no conceden acceso. El CHECK SQL no fija el tenant institucional: lo valida Entra/aplicación. No hay alta general en el contrato de UserRepository; el precedente es la preparación administrativa L8-E4. La composición normal sigue denegando todas las asignaciones; insertar filas no habilita lecturas.

Lectura nativa System.Data.SqlClient Windows integrada confirmó PAIPOC/pai_poc_dev ONLINE, Shared Memory y ocho tablas originales vacías en una comprobación. El catálogo/historial actuales no se revalidaron: el lector nuevo tuvo un alias ROWCOUNT corregido a [rowCount], luego obtuvo los ocho conteos pero no completó SCHEMA; tras conservar correctamente el código SqlException, la última lectura falló en INVENTORY con timeout SQL -2. Conexiones cerradas, cero escrituras; no se cambió configuración, no se atribuyó causa y no se abrió otro diagnóstico. Las restricciones descritas provienen del esquema fuente y pruebas con dobles, no de una inspección real completa satisfactoria.

Preparados README, lector y SQL no ejecutado en api/scripts/sql/bloque6/: seis filas futuras (usuario vinculado a identidad real privada, dependencia, ficha positiva, ficha negativa, actividad y asignación exclusivamente poc:read). PREPARE es idempotente ante inventario exacto; colisiones o mezclas abortan. REVERSE exige coincidencia exacta de las seis filas, cero reportes/auditoría/idempotencia, administrador separado y transacción con rollback; no borra registros institucionales ni concede DELETE a PAIPOC_Test. No se capturó oid real en este bloque. La ventana privada es interior, UTC y <=1 h; el guard de composición de lectura solo está diseñado, no implementado/activo. Se conserva la denegación predeterminada y no se amplía la excepción L8-E4.

Matriz preparada: ficha/actividad autorizadas, consulta por periodo sintético con resultado vacío y ficha fuera de alcance oculta con 404; candidatos HTTP no otorgan permisos. 0001 no ofrece metas ni catálogo de periodos; no se presentan como disponibles ni se aplica 0002. 100 pruebas dirigidas aprobadas (13 nuevas, 35 autorización, 3 cliente/controladores con dobles, 49 repositorios SQL de acceso simulados), API/React TypeScript/compilación, contratos y fronteras correctos. Se corrigió la longitud del marcador de aprobación del borrador SQL detectada por pruebas. Advertencia existente de bundle >500 kB. Sin autenticación FUMC nueva, DML/DDL, cambios de permisos/políticas, staging, commit o push. Procedimiento y autorizaciones pendientes en api/Bloque6_Preparacion_Lectura_Positiva.md: completar catálogo real, autorizar registros, implementación/activación del guard y reversión selectiva. Lectura positiva aún no habilitada.

### Bloque 7 — detención por precondición de memoria SQL (2026-10-27)

Recibida autorización expresa de guard temporal, seis registros, pruebas reales y reversión, condicionada a seguridad/catálogo. Se revisaron los artefactos B5/B6 y mecanismos existentes. Se agregó preflight lector acotado que reutiliza SqlClient, conexión 5 s/consulta 10 s, conteos por tabla y verificador 0001 r1 vigente sin alterar migraciones. SHA-256 de 0001/r1 y referencia del manifiesto original coinciden; puerto 7071 libre. Una conexión real abrió en 48,25 ms; identificación del destino en 13,38 ms confirmó PAIPOC/pai_poc_dev ONLINE, Shared Memory, cero transacciones propias y administrador preexistente separado de PAIPOC_Test. La consulta sys.dm_os_process_memory terminó en 67,24 ms y devolvió process_physical_memory_low=true, process_virtual_memory_low=false.

Se detuvo en MEMORY_FLAGS con B7_PRECONDITION_FAILED, sqlNumber=null: fallo controlado de precondición, no timeout en esas consultas. La señal actual de presión de memoria no demuestra por sí sola la causa del timeout -2 anterior ni su resolución estable. Conexión cerrada, writes=0. No se alcanzó catálogo/historial/inventario actual ni comprobación de otras transacciones. No se creó ningún registro, no se implementó/activó el guard, no se capturaron oid/tokens ni se inició host/HTTP. No corresponde afirmar reversión de datos que no se insertaron. No se cambiaron memoria/configuración, permisos, Entra ni esquema, y Vite no fue intervenido.

Tres pruebas locales nuevas aprobadas: orden de barreras, parser PowerShell, rechazo ante presión/flags ausentes y sanitización; sin SQL adicional. Informe api/Bloque7_Lectura_Positiva_Resultado.md y preflight api/scripts/sql/bloque6/preflight-block7.ps1. Bloque 7 permanece bloqueado antes de DML. Reanudar cuando haya memoria suficiente y todas las precondiciones reales pasen; la autorización ya recibida sigue aplicando a las actividades previstas. Sin staging, commit, push, merge o despliegue.

Reintento solicitado (2026-10-28): mismo preflight, una ejecución sin cambios. Manifiestos correctos, 7071 libre, conexión 55,46 ms y TARGET correcto 18,76 ms. MEMORY_FLAGS 36,73 ms devolvió otra vez physicalLow=true, virtualLow=false. Se detuvo con B7_PRECONDITION_FAILED, sqlNumber=null, conexión cerrada y writes=0. Catálogo/inventario actuales no alcanzados; sin preparación SQL, guard, HTTP ni reversión. Persiste la barrera de memoria, sin modificar configuración o permisos ni repetir pruebas generales.

Continuación expresa del responsable (2026-10-28): se permite tratar solo memoria física baja como advertencia mediante -AllowLowPhysicalMemory; default anterior y demás controles se mantienen. Preflight completo inicial y final satisfactorios: ocho tablas vacías, solo 0001, manifiestos y verificador r1/huella de catálogo correctos, cero solicitudes/transacciones de usuario ajenas. En esas ejecuciones memoria física/virtual low=false. No se identifica por inferencia la causa histórica de -2.

Guard temporal localReadTrial implementado, composición opcional exacta B6_READ_R01 para una identidad real y asignación poc:read, con ventana <=1 h, comprobaciones OS/hashes/ascendencia/listener y JWT original en cada petición. Default institucional intacto; sin escrituras, envío ni lectura de otras fichas. Fronteras ajustadas específicamente; no cambian repositorios, SqlUnitOfWork, ODBC o validador. Coordinador b7-read-session reutiliza captura backend validada y transmite configuración por pipe Windows ACL restringida con verificación del cliente, sin archivos, contraseñas o datos personales en salida. Usuario completó Entra y Host PRIVATE_CONFIGURATION_RECEIVED/HOST_PREFLIGHT OK bajo PAIPOC_Test, SQL restringido y Shared Memory.

Ensayo detenido en PREPARE antes del SQL de datos (prepared=false, ambiguous=false). Reproducción solo lectora localizó CONCURRENT_REQUEST; clasificación posterior vacía, sin identificar la solicitud transitoria ni asumir causa. No se relajó el control ni se repitió DML. Cero registros creados, no corresponde reversión; React/HTTP positivo real no alcanzado. Core Tools cerrado por usuario, puerto libre; integridad final independiente correcta y conexiones cerradas; Azurite propio detenido, Vite conservado. Parámetros privados descartados.

78 pruebas dirigidas aprobadas, API/React compilación y TypeScript, contratos/fronteras/diff check correctos; advertencia conocida bundle >500 kB. Comprobador React preparado (?b7-read-check=1) reutiliza cliente institucional y solo GET, sin permisos o tokens propios; no se presenta como ejecución institucional real. Detalle en api/Bloque7_Lectura_Positiva_Resultado.md. B7 sigue no validado: próximo intento conserva autorizaciones y requiere captura privada vigente y ausencia real de interferencias. Sin staging/commit/push/merge/despliegue, 0002 o cambios de permisos.

### Cierre definitivo del Bloque 7 — lectura positiva real validada (2026-10-28)

Causa demostrada del falso positivo: reproducción lectora inmediatamente después del catálogo, sin host, mostró BRKR TASK interna (is_user_process=false, sesión sleeping, request background, sin bloqueo) contada como activeRequests=1. Se comparte concurrency.sql entre preflight y coordinador: solo esa combinación estricta, sin transacción de usuario ni locks incompatibles, se clasifica como tarea inactiva; otras solicitudes y transacciones siguen bloqueando. No se confía en application_name/login/PID ni se atribuye a pooling o memoria. Prueba SQL real sin DML: sesión inactiva admitida, WAITFOR activo bloqueado con CONCURRENT_REQUEST, transacción explícita solo lectora bloqueada con CONCURRENT_TRANSACTION, rollback y ausencia final de interferencias. Catálogo revalidado antes de cada acción; SERIALIZABLE/inventario exacto B6 intactos.

Se creó y verificó el inventario exacto de seis filas. Un primer recorrido se interrumpió por espera/caída del host y se revirtió completo antes de continuar. Se corrigieron verificaciones OS redundantes: una comprobación real por petición, sin ampliar timeout ni relajar JWT, alcance o vigencia; política temporal pura. Se evitó recompilar en caliente porque el build elimina .local-build; el cierre de aquel proceso no tiene causa única demostrada. Captura FUMC nueva y configuración privada en memoria, host estable bajo PAIPOC_Test/SQL restringido/Shared Memory, nuevo PREPARE sin ambigüedad y verificación independiente de las seis filas. Ninguna repetición automática de escritura incierta ni datos institucionales preexistentes modificados.

Ejecución final del comprobador React status=OK, writes=0, confirmada por proxy GET: health200; sin Bearer/inválido401; listado200 con1 ficha; detalle200; actividades200 con1 actividad; reportes de periodo sintético200 vacío; ficha negativa/actividades/reportes e inexistente404; candidatos a ficha no autorizada200 vacío. Se validan IDs/relaciones/Unicode, sin inventar catálogo institucional de periodos. Traza real del host: B7_READ_SQL UOW_ENTER adapter=SqlUnitOfWork, users.findByIdentity rowCount1, fichas.findById rowCount1 y asignaciones0 en casos denegados. Sin fallback a memoria. Escrituras cliente/proxy/guard continúan bloqueadas, probadas con dobles; no se enviaron POST/PATCH/DELETE funcionales ni se habilitó envío.

Cierre confirmado del host antes de limpieza. Coordinador: PRE_REVERSE_INDEPENDENT_INVENTORY=OK, REVERSE=OK, FINAL_INTEGRITY_CONFIRMED=OK. Ocho tablas vacías, solo0001 y huella/catálogo originales, cero solicitudes/transacciones incompatibles, conexiones cerradas, configuración privada descartada. Procesos propios React/Azurite/capturador/Core Tools cerrados: cero listeners en puertos del ensayo y cero Core Tools aprobados. No se aplicó0002 ni modificaron permisos/Entra. Sin datos personales/tokens en informes o Git.

81 pruebas dirigidas aprobadas, más prueba SQL real de concurrencia solo lectora; TypeScript/compilación API/React, contratos/fronteras/diff check correctos, advertencia de bundle conocida. Cambios acotados en coordinador/preflight/guard y pruebas, SQL lector de concurrencia e informe; procedimientos DML B6 y repositorios intactos. Informe api/Bloque7_Lectura_Positiva_Resultado.md. **BLOQUE 7 VALIDADO en alcance local de lectura.** Primer guardado real de borrador requiere autorización y plan de edición/idempotencia/auditoría e inventario/limpieza propios; no reutilizar B6 REVERSE con resultados persistidos. Sin staging/commit/push/merge/despliegue o respaldos nuevos.

### Bloque 8 — preparación del primer borrador SQL, sin activación (2026-10-28)

Se revisaron contratos 0001 de Reports/AuditEvents/IdempotencyRecords, HTTP y ReportService, SqlReportRepository y SqlUnitOfWork. Se reutilizan sin cambios: borrador poc-draft, DecimalText exacto, Unicode/UTC, RV optimista, auditoría append-only y snapshots completos de idempotencia. No usa SqlProgressRepository ni requiere 0002. Historial institucional HTTP no existe: se prepara consulta observadora SQL, no un endpoint ficticio o datos simulados como historia real.

Preparado localDraftTrial.ts: una identidad validada/ficha/actividad y dos asignaciones read/edit exactas, ventana breve y controles OS B7. executionAuthorized falso por defecto, sin import en queries/Functions, selector de entorno, lanzamiento o activación real. Descriptores React inertes en draftTrialPlan.ts reutilizan MutationJournal; cliente institucional sigue rechazando POST/PATCH antes de token/fetch, sin mezclar laboratorio. No se añaden botones de escritura real ni se relaja la denegación normal.

Procedimiento nuevo scripts/sql/bloque8: PREPARE/INSPECT/CLEANUP transaccionales, siete padres (conserva ficha negativa y añade edit), inventario PARENTS7/CREATED10/UPDATED12 con un reporte y dos auditorías/idempotencias tras actualizar. IDs de resultados generados por servidor ligados al recibo, actor/actividad/periodo; no borrado por prefijo. Historia encadenada before/after, versiones y resultado original completos. Limpieza requiere evidencia/hash SQL de conexión independiente y aprobación administrativa de eliminar solo auditoría sintética; cualquier discrepancia aborta. B6 REVERSE no se reutiliza. Query history.sql y manifiesto SHA-256 preparados y verificados solo como archivos.

Verificador puro b8-inventory.mjs valida snapshots y manifiesto sin valores personales en evidencia ni errores. 171 pruebas dirigidas aprobadas: flujo React→controladores con dobles, creación/update/replay, concurrencia/idempotencia, autorización, versiones opacas, rollback si falla auditoría/idempotencia, protección ante resultado ambiguo y rechazo de limpieza extra/cambiada/RV/snapshot incompleto. API/React compilación y TypeScript, contratos/fronteras y diff check correctos; bundle >500 kB conocido. Recomponer sobre memory retenida no prueba reinicio real ni persistencia SQL; scripts nuevos no ejecutados contra motor. No se abrió SQL Server ni se repitió integridad/backups/migraciones/Entra en B8.

Informe api/Bloque8_Primer_Borrador_SQL_Preparacion.md y procedimiento README detallan autorización posterior: revisión/validación aislada de SQL nuevo, siete padres, wiring guard/cliente/proxy explícitamente limitado, POST/PATCH con auditoría/idempotencia, verificación independiente tras reinicio y limpieza exacta7/10/12. Preparación completa, ejecución real pendiente. Sin DML funcional, 0002, permisos/Entra, envío, staging/commit/push/merge/despliegue o respaldos nuevos. Se conserva cierre B7 sin reabrirlo.

### Bloque 9 — SQL aislado validado; ensayo institucional detenido antes de DML (2026-10-28)

Autorización expresa de primer borrador real, condicionada a aislamiento/preflight. Se ejecutó b9-isolated.ps1 sobre base nueva pai_poc_b9_draft_test con propietario aleatorio verificado: 0001, PREPARE7 idempotente, creación/replay10, actualización/replay12, versión obsoleta409, recuperación en proceso/conexión nuevos e idempotencia histórica, rollback real de UPDATE. Colisiones/fila extra/hash incorrecto bloquearon limpieza sin afectar filas ajenas al inventario; CLEANUP dejó cero filas. Base propia eliminada tras verificar identidad exacta; no se accedió a pai_poc_dev desde el arnés. Identidad doble solo en base aislada; no sustituye Entra real ni HTTP/React.

Preparada composición B9 optativa y excluyente, guard localDraftTrial con checks OS/JWT/asignaciones vigentes originales, cliente React/proxy acotados a un borrador/contenido/claves fijos; default institucional solo lectura. Formularios y MutationJournal reutilizados, sin envío/evidencias/0002. Coordinador reutiliza canal privado, SID/ACL, preflight restringido previo a PREPARE con host detenido y observación/limpieza mediante conexiones independientes. Variables privadas solo en memoria; no se activaron en esta ejecución.

Preflight nativo real de pai_poc_dev: ONLINE/Shared Memory, administrador separado, manifiestos coincidentes, ocho tablas vacías, historial solo0001, cero interferencias. Memoria física baja admitida como advertencia por autorización anterior; virtualLow=false. Falló CATALOG_VERIFIER_R1 a los 10027,15 ms con SqlException -2. Conexión cerrada, writes=0. No se atribuye causalidad a memoria/pooling; timeout original intacto, sin reintento ni omisión. Huella actual no confirmada; no se capturó Entra ni se inició host, PREPARE o POST/PATCH. No corresponde limpieza dev de datos inexistentes.

190 pruebas dirigidas correctas, TypeScript/build API y React, contratos/fronteras/diff check; bundle >500 kB conocido. Sin cambios de permisos/Entra/SQL producción, migraciones, respaldos, staging, commit o publicación. Informe api/Bloque9_Primer_Borrador_Real_Resultado.md: **B9 NO VALIDADO** hasta superar catálogo y realizar escritura/reinicio/GET/limpieza reales. No se habilita envío institucional.

### Reanudación B9 — diagnóstico e inicio real, pendiente de completar (2026-10-28/29)

Verificador R1 original sin cambios volvió a verified; diagnóstico lector con segunda conexión DMV no mostró bloqueador ni espera activa. Instrumentación de etapas conserva todas las sentencias originales al retirar marcadores y obtuvo el mismo verified; catálogo JSON21,301ms, preflight completo posterior catálogo19,70ms, ocho tablas vacías/0001/huella correcta. Causa histórica de -2 no determinada; no se amplían límites ni alteran controles. En la recuperación del 29 hubo otro timeout inicial no localizado; diagnóstico y pasos lectores posteriores volvieron a pasar, sin atribución especulativa.

Captura FUMC real y host PAIPOC_Test verificados; PREPARE7 e inspección independiente7 correctos. React ejecutó POST201 y replay201, GET200; health200 y seis negativas sin Bearer/inválido401. No se ejecutó PATCH. El lector del observador rechazó su propia versión por convertir timestamp directamente a varchar: devolvía binario, no16hex. Corregido únicamente en PowerShell leyendo byte[8] y codificando hexadecimal; comparación lectora real coincide con AfterJson de creación, prueba local rechaza otros tipos/longitudes. No se cambian repositorios ni servicios.

Usuario confirmó host detenido, 7071 libre. La ventana original venció; no se amplían asignaciones ni se repite el POST automáticamente. Registros anteriores conservados hasta recuperar identidad original mediante Entra vigente y validar inventario10/historial/hash antes de CLEANUP exacto. Recuperación explícita preparada: limpieza original, integridad vacía y solo después nueva ventana/guard para completar B9. Nueve pruebas dirigidas aprobadas; sin suite general, 0002, cambios de permisos/Entra, commit/push/despliegue. Informe B9 actualizado: todavía NO VALIDADO, PATCH/reinicio/limpieza por demostrar. El estado se actualizará únicamente con resultados reales.

### Cierre de esta reanudación B9 — espera real RESOURCE_SEMAPHORE (2026-10-29)

Recuperación real del primer guardado: identidad Entra fresca coincidió con vínculo original e INSPECT CREATED10; corregido guard de identificador histórico (NVARCHAR rechazaba UUID ASCII; ahora roundtrip binario exacto y patrónVARCHAR). Historial real1 y siete casos de identificador correctos. Parámetros originales reconstruidos privadamente solo para limpieza administrativa, sin autenticar HTTP con ellos ni extender asignaciones: INSPECT10, una auditoría/idempotencia completada, hash preservado y CLEANUP10 originales correctos. Nueva conexión confirmó ocho tablas vacías/0001/catálogo intacto. No datos personales o tokens en archivos.

Nueva ventana Entra y preflight PAIPOC_Test correctos, pero r1 volvió a -2 antes de cualquier PREPARE; no nuevos registros. Observador b9-catalog-watch agregado alrededor del mismo Invoke-B7Sql síncrono original, sin ampliar10s ni editar0001. Captura real localizó SELECT @Catalog/FOR JSON, líneas194–212: RESOURCE_SEMAPHORE, suspended, requested24792KB/required8832KB, grantNULL, wait9338ms, CPU19ms y blocking_session_id0. Finalmente verified, pero contención real comprobada: se detienen escrituras por instrucción del responsable. No es evidencia de bloqueo por otra sesión o cliente lento ni justifica atribuir todo a RAM física; flagslow=false y sin802/17300 recientes no excluyen grants SQL en espera. Causa de indisponibilidad interna del grant no intervenida; requiere revisión autorizada de recursos del motor.

Estado final comprobado: ocho tablas vacías, solo0001 y R1 verified en la ejecución observada; cero solicitudes/transacciones incompatibles. Sin0002, cambios de permisos/configuración/Entra, nuevos backups o publicación. Core Tools no iniciado en el intento fallido; Vite/Azurite propios detenidos y cero listeners del ensayo. POST201/replay201 y persistencia de creación/auditoría/idempotencia/limpieza reales constan; PATCH y GET tras reinicio no completados. B9 permanece BLOQUEADO/NO VALIDADO. Informe actualizado en api/Bloque9_Primer_Borrador_Real_Resultado.md.

### Reanudación de desarrollo — 2026-12-10 (B9 aún no validado)

HEAD y rama esperados recuperados, cambios acumulados preservados y staging0. PAIPOC fue iniciada por el usuario tras rechazo del token estándar al administrar el servicio; sin cambios de configuración/permisos. Se reprodujo RESOURCE_SEMAPHORE en la expresión JSON del catálogo R1. Se preparó ejecución secuencial de las ocho expresiones originales, fuera de migraciones y ligada al SHA original; recomposición JSON_QUERY conserva los mismos bytes, hash y todas las validaciones. Equivalencia lectora real original/secuencial confirmada; catálogo70838bytes y huella822fb17b1d66a55e97217c30829d045b03de808d890972078f35f45516764720. Timeouts/aislamiento originales conservados. La presión de grants sigue intermitente; preflight comprueba presupuesto del pool propio de @@SPID, sin modificar el motor. Detalle y evidencias en el informe B9.

Coordinación B9 ahora ejecuta preflight restringido y catálogo posterior antes de pedir captura Entra privada. Un intento completó PREPARE7/INSPECT7 y host restringido; GET fichas produjo500/ATOMIC_REJECTED antes del callback, sin POST/PATCH. Tras detener el host, INSPECT7/CLEANUP7 y verificación final0 correctos. Sesión lectora separada bajo PAIPOC_Test sí pasó LOAD/CONNECT/BEGIN/SELECT/ROLLBACK/CLOSE, commits0/writes0. No identifica todavía la causa del500 del host; se agregó observación saneada solo a composición B9 para localizarla, sin alterar transporte/repositorios/validador. TypeScript/contratos/fronteras y pruebas dirigidas correctos. B9 sigue pendiente de PATCH y recuperación HTTP tras reinicio; no se declara validado ni habilitado envío. No0002, respaldos redundantes, cambios de permisos/Entra, staging, commit/push/merge/despliegue.

Cierre del10dic: segundo arranque instrumentado detenido antes de PREPARE en QUERY_MEMORY_BUDGET (consulta DMV del pool propio), SqlException -2; prepared=false/ambiguous=false. No se atribuye esta espera a memoria/pooling sin muestra específica. El500 HTTP previo sigue sin etapa nativa demostrada; la comprobación separada de sesión sí pasó. Todos los siete padres nuevos ya se habían limpiado con inspección/hash exactos y FINAL_INTEGRITY_CONFIRMED0; desde entonces ningún nuevo PREPARE o DML. Observador y Vite/Azurite propios cerrados, sin listeners del ensayo. B9 BLOQUEADO/NO VALIDADO: no nueva autorización funcional ni avance a otro bloque; requiere superar la admisión lectora antes de otro ensayo. Informe B9 conserva SQL exacto, resultados y distinción entre pruebas reales/dobles.

### Recuperación lectora de la admisión B9 — 2026-12-10

QUERY_MEMORY_BUDGET pasó en lectura original observada347,77ms; plan real GrantedMemory0, sin prueba de que su -2 fuera RESOURCE_SEMAPHORE. No se confunde con la espera ya demostrada del JSON R1. Se simplificó únicamente ejecución del diagnóstico en helper compartido: sesión propia/grupo/pool/semáforos por separado y confirmación final de sesión, sin JOIN/fallback; umbrales24792/1024KB y timeout10s por sentencia intactos. Corregido session_id Int16 del clienteSQL en helper y prueba. Dos preflights completos independientes pasaron: presupuesto10,60/2,75ms y catálogo510,89/33,32ms, ocho tablas vacías/solo0001/huella original y cero interferencias. Conexiones cerradas, writes0.14 pruebas dirigidas/fronteras/diff check correctos, sin TS nuevo/suite general ni configuraciónSQL/permisos/Entra/0002. Comprobación inicial recuperada; causa histórica de esa DMV no determinada, sin promesa de eliminar intermitencia del motor. B9 no reejecutado ni validado: faltan resolver500 dentro del host y completar escritura/actualización/recuperación tras reinicio reales.

### Orden de cierre B9 — 2026-12-10 (ejecución en curso)

Ensayo real preparó/verificó7 padres, JWT FUMC y host restringido. Lecturas iniciales200 y negativas401; lista de reportes500 con QUERY_FAILED/EREQUEST30022ms, rollbackfallido/cierrecorrecto. Guardar deshabilitado: no POST/PATCH. Observador al cerrar reportó SQL701 antes de DELETE; tras cerrar solo procesos propios, recuperación con inventario/hash exactos limpió7 y confirmó ocho tablas vacías/0001/catálogo. No se usa vínculo leído para autenticar HTTP ni se extienden asignaciones.

Corregida guarda B9 bloqueante: mismo verificador OS por petición, ahora asíncrono/serializado, sin caché ni salto de controles y con revisión de vigencia tras esperar. Composición diagnóstica conserva númeroSQL/SQLSTATE nativos y método fallido sin datos; no cambia repositorios, UoW, ODBC o autenticación. Restart antes del POST verifica inventario y reutiliza ventana sin PREPARE doble. Preflight posterior volvió a pasar tras liberación de memoria, pero restringido falló CONNECT antes de nueva identidad o DML. Filtro diagnóstico descartaba códigos numéricos de ConnectionError; corregido y probado, esperando comprobación restringida localizada. Memoria real del motor sigue como riesgo demostrado701, sin reconfiguración autorizada. Detalles/pruebas en informe B9; bloque todavía no validado.

Actualización de ejecución del10dic: el arranque corregido logró lecturas completas200, POST201/replay201 y GET200 reales desde React. ControlCreated leyó versiones desde conexión SQL independiente, pero INSPECT integral quedó bloqueado por presupuesto7800/0KB. No PATCH. Host cerrado con Ctrl+C dirigido/verificado y confirmado PS; la ventana expiró sin extenderla. Se corrigió/probó pausa de coordinación que conserva contexto en fallos lectores y restauración de versión original para reanudar sin otra creación;29 pruebas de reanudación aprobadas y compilaciones/contratos/fronteras correctos. Recuperación existente está esperando Microsoft para verificar/limpiar10 y confirmar vacío antes de otra ventana. **Actualmente permanecen los registros del borrador; no afirmar base vacía o B9 validado.** No cambios0002/Entra/permisos/configuración del motor/publicación.

Cierre consolidado10dic: recuperación administrativa exclusiva de CREATED demostró continuidad de las7 RV padre anteriores a la creación autenticada; INSPECT10/historial1 verificaron commit independiente de1 reporte/1 auditoría/1 idempotencia y datos sintéticos completos. Hash43ff46457029f53b9b372341c00a28a6ca88cf8ec92a1c6b7d0e972757e13db3 conservado antes de CLEANUP exacto10; final0/ONLINE/0001/catálogo y ausencia de transacciones incompatibles confirmados. No se usó contexto reconstruido para autenticar HTTP ni ampliar la vigencia vencida.60 pruebas dirigidas finales/compilaciones/contratos/fronteras correctos;122 pendientes y staging0, sin publicación. **B9 no validado integralmente:** faltan PATCH/replay/409 real y GET tras reinicio porque la captura de reanudación no se completó antes de expirar la ventana. Propuesta Git preparada; no nueva autorización necesaria para el alcance B9, sí interacción Microsoft vigente. Estado actual al comienzo del documento; notas anteriores de datos conservados son históricas.

Mejora visual posterior: panel de cumplimiento con tarjetas trimestral/anual, tabla legible y trazabilidad desplegable; TypeScript, CSS y renderizado aislado satisfactorios. Se mantienen55 % anual y cálculos originales. Detalle en Autonomia_Integracion_Real_20261221.md. Sin escrituras SQL ni publicación.


## Consolidación local selectiva — 29/12/2026

Se integró el fuente validado de autonomía sobre la principal, conservando íntegro el texto previo. No se reemplazaron compilaciones activas ni se ejecutaron conexiones reales. Informe definitivo: `api/Consolidacion_Local_20261229.md`.

### Antecedentes exclusivos de la copia de autonomía

Los siguientes pasajes son antecedentes históricos previos a esta consolidación; no describen una nueva ejecución ni el estado operativo actual. Se conservan para no perder las precisiones de ambas copias.

> [Resultado y reanudación](../../api/Autonomia_Integracion_Real_20261221.md). Autorización A–D confirmada y condición de presentación retirada por el responsable. Respaldo COPY_ONLY/CHECKSUM nuevo, restauración y CHECKDB satisfactorios; ensayo de 0004 aprobado y copia propia retirada. **0004 aplicada y verificada**: catálogo `49b538a21ef8c24709a02501fc8504e6c673dd7a25a6b02bcb4e2389b98b56f6`. Las **30 filas originales** conservan huella `dad3dfaa0050b52cbd68882d92704f6e22e5b7a5345e5e2945a5ce6ed70033e1`; nuevas tablas vacías e historial previo intacto. Correcciones demostradas: parámetros acotados para sql_variant; colaciones de FK compatibles con Latin1_General_100_BIN2; COLUMNPROPERTY para resolver columna de permiso.

> **Cero permisos concedidos aún.** Última lectura efectiva encontró cinco faltantes; el siguiente preflight se detuvo por presión de memoria. Windows llegó a aproximadamente 0,29 GiB libres y una lectura SQL agotó su plazo. No cambios de motor/servicios/timeouts ni nuevos intentos de escritura tras la señal. Se pidió liberar recursos y confirmar consola restringida. Propuesta C pendiente de aprobación: una fila estructural Dependencies, ninguna ficha/meta/actividad/reporte precargado; mismo par de cuentas, 2027/Q1–Q4, hasta 23/12 a las 18:00 Bogotá, huella `e383f1c48cced144633c7b1bb0313945681ba096fc83b0f562b5000a9dab17a9`. No nuevos servicios ni recorrido automático. Sin commit/push/merge/despliegue.

> ## Autonomía funcional implementada en copia aislada — 17/12/2026

> Código en `D:\PAI\pai-digital-react-autonomy`, separado del origen de presentación. [Implementación, archivos, autorización agrupada y prueba manual C002-M01](../Autonomia_Formulacion_Implementacion.md). Alta de fichas; metas/indicadores; actividades/pesos/productos/fuente/presupuesto/programación; propuesta y aprobación/activación de gestor, integradas con los servicios vigentes. Composición nueva SQL explícita, autoridad privada por identidad/dependencia/namespace/vigencia/ventana y control SQL por ficha. Portfolios por ficha separados del catálogo anual previo. Sin envío/revisión/cierre/reapertura. No datos funcionales precargados.

> API/contratos/arquitectura y React/Vite compilan. Regresión aislada 1.275/1.275 y 18/18 pruebas dirigidas actuales aprobadas (incluidos rollback y concurrencia). Pruebas con dobles, no una validación SQL/Graph/Entra real nueva. Propuesta 0004 con dos tablas nuevas y nueve permisos candidatos concretos, aplicando solo faltantes, aún sin ejecutar. Pendiente autorización agrupada del ensayo/aplicación SQL, permisos, matriz privada del nuevo ámbito y relevo frontend después de la presentación. No se accedió a la base o SharePoint reales ni se reiniciaron los servicios existentes. No commit/push/merge/despliegue.
