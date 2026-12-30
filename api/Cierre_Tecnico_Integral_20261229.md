# Cierre técnico integral y relevo local — 29/12/2026

## Dictamen

**Base consolidada publicada; React y API institucional activos desde D:/PAI/pai-digital-react. Refuerzo temporal activo.** Lectura Microsoft confirmada por el responsable tras el relevo; C002-M01 conserva 11 reportes, evidencia/recibo y 55 % anual. No se modificaron datos funcionales ni se repitió la aceptación 8/8.

El alcance de este cierre es local y técnico. No es despliegue de producción ni habilitación del circuito institucional pendiente de Planeación.

## Versionamiento y privacidad

Rama exclusiva: feature/arquitectura-persistencia-pai. Base histórica conservada: cb1489e740207a27a1f8107a3edf629fb4f70f67.

| Commit publicado | Contenido |
|---|---|
| [2bd605d](https://github.com/edaro677/pai-digital/commit/2bd605db01db9a58698b1e7a5d555973886be473) | Anonimización mínima del prototipo histórico |
| [30d78de](https://github.com/edaro677/pai-digital/commit/30d78de6dcbff604aa1bd447842f56f941890951) | Consolidación validada y utilidades de relevo/recuperación |

Push confirmado y HEAD remoto igual a 30d78de6dcbff604aa1bd447842f56f941890951. Esta memoria, continuidad e inventario de publicación se registran en un commit documental posterior; su referencia final se entrega después de verificar el remoto. No se introducen hashes autorreferenciales en el inventario.

Se revisaron los 120 archivos del segundo commit mediante blobs efectivos del índice, además del único archivo del commit de privacidad. No staging global: lista explícita, comprobación de rutas y huellas, y diff --cached --check antes del commit. Sin Word, .env privados, matrices, tokens, credenciales, diarios, logs, dependencias o compilados.

El prototipo referencias/PAI_ciclo_completo.html contenía tres apariciones de dos direcciones institucionales. Se sustituyeron solo esas apariciones por ejemplos en example.invalid. El comportamiento institucional no depende de este HTML de referencia.

Examen del historial local: 974 objetos, 630 blobs textuales; cero coincidencias de alta confianza para claves privadas, JWT literales o tokens GitHub y cero blobs con nombres de configuraciones privadas detectados. La versión histórica del prototipo con esas direcciones sigue en el historial que ya existía en remoto. **No se reescribió el historial ni se reproducen las direcciones en este informe.** El borrado histórico, si el responsable lo considera necesario, exige una decisión separada. Se conservan los autores de Git. El escaneo por patrones no equivale a una certificación universal de ausencia de secretos.

[Inventario JSON](../docs/seguimiento/Cierre_Tecnico_20261229_Publicacion.json) y [CSV](../docs/seguimiento/Cierre_Tecnico_20261229_Publicacion.csv): lista de archivos publicados y documentación de cierre, objetos Git de la revisión de código y huellas del árbol local. Los inventarios omiten su propia huella recursiva. Los inventarios anteriores son fotografías previas a los commits, no el estado Git actual.

## Reproducibilidad corregida

Al materializar el índice aparecieron diferencias potenciales entre bytes aprobados y finales de línea de un checkout. Se corrigieron únicamente atributos Git:

- 0003/up.sql se recupera con CRLF, como exige su SHA aprobado; se mantiene su representación histórica en Git. No se cambió el SQL ni su manifiesto.
- SQL/JSON firmados de 0004 y de seguridad de autonomía conservan bytes exactos con -text. cr-at-eol reconoce CRLF en diff-check sin suprimir espacios finales reales.
- SQL histórico de seguridad con huellas LF queda fijado a LF.
- Un test antiguo de lectura PowerShell B7 ahora acepta LF y CRLF al extraer la misma condición de memoria. El verificador histórico no se modificó ni se ejecutó contra SQL.

La copia materializada del índice pasó los manifiestos y la regresión. Ningún script SQL, migración, permiso o regla funcional se aplicó por estos ajustes.

## Pruebas

| Comprobación | Resultado |
|---|---|
| Fronteras, contratos, TypeScript API/React | Aprobados en copia materializada del índice |
| Compilaciones API y Vite | Aprobadas; backend principal compilado después para relevo |
| Regresión completa de la materialización final | **1.308/1.308**, sin omisiones |
| Diagnóstico final del lanzador, PowerShell 5.1 y 7 | **7/7** focalizadas; incluye dos casos añadidos después de la regresión completa |
| Ventanas individuales/globales y mensajes | **25/25**, incluidas en la regresión; sin datos reales |
| Roundtrip de SQL/manifiestos | Tres pruebas nuevas aprobadas sobre la materialización |
| diff --cached --check | Aprobado antes del commit técnico |

La primera materialización obtuvo 1.307/1.308 por el test B7 sensible a CRLF. Tras corregir solo el test, la materialización completa aprobó 1.308/1.308. La mejora posterior de códigos sanitizados del lanzador se comprobó con sus siete pruebas focalizadas; no se repitió innecesariamente el resto de la suite.

Entorno aislado: D:/PAI/validation/pai-index-20261229-1914. Tests con dobles y bloqueo de SQL nativo, TLS externo, destinos ajenos y puertos de aplicaciones activas. Los casos PowerShell son sintéticos o guardas sin autorización de ejecución. No se repitieron B9/B11 reales, cargas ni aceptación manual.

Vite conserva un aviso de paquete principal de aproximadamente 557 kB, no un fallo de compilación. No se modificó el reparto de módulos o el diseño por ese aviso.

## Relevo ejecutado

1. Comprobación observadora de solo lectura: pai_poc_dev ONLINE, Shared Memory, flags de memoria física/virtual en cero y Memory Grants Pending=0; unos 2,1 GiB disponibles inicialmente.
2. Se preparó switch-consolidated-autonomy.ps1. Reutiliza la matriz de la consola restringida, valida la ventana/digest, comprueba las huellas de fuente y compilado, verifica SQL como PAIPOC_Test y solicita Graph únicamente en entrada oculta. No Receive/Initialize ni aprovisionamiento.
3. El primer intento quedó en preflight, antes de pedir el secreto. Coincidió con una conexión SQL independiente fallida y unos 1,15 GiB disponibles. Se detuvo el avance operativo; no se cambiaron timeouts o configuración del motor. El código inicial del lanzador era genérico y se corrigió para exponer únicamente códigos permitidos, sin mensajes nativos.
4. El responsable liberó recursos. La lectura independiente volvió a pasar, con C002-M01 y 55 %; el segundo arranque restringido emitió CONSOLIDATED_API_READY desde la principal.
5. React se trasladó a la principal después de admisión SQL y validación de la configuración pública existente. Se detuvo solo el Vite identificado 25860. El frontend nuevo mantuvo localhost:5173, API 127.0.0.1:7072 y el scope/origen Microsoft existentes, sin indicadores temporales de laboratorio.
6. Health/HTTP, autenticación negativa, lectura SQL posterior y consulta Microsoft del responsable aprobadas. No se activó recuperación porque el segundo relevo concluyó correctamente.

| Componente | Estado comprobado |
|---|---|
| React | HTTP 200; PID 5176, fuente principal; http://localhost:5173/ |
| API institucional | Health 200; PID 46492, script principal; http://127.0.0.1:7072 |
| Autenticación | Sin Bearer 401; Bearer inválido 401; consulta Microsoft real confirmada por el responsable |
| Persistencia | SqlUnitOfWork; lectura restringida de preflight satisfactoria |
| Verificación/documentos | Graph se autenticó y pudo consultar la raíz autorizada al arrancar; capacidades documentales disponibles |
| Envío | submissionEnabled=false; transiciones institucionales bloqueadas |

Se verificó que el proceso 46492 arrancó después de la compilación, usa el script principal y la huella del módulo compilado coincide con el manifiesto local de liberación. El compilado contiene ambas comparaciones individuales de ValidFrom/ValidUntil, además de las globales. **El refuerzo ya está activo**, no solo en fuente.

## C002-M01 después del relevo

Lecturas independientes antes 19:12:58Z y después 19:17:14Z:

- Cuatro actividades; 11 reportes: siete cantidades 1.000 y cuatro 0.000. Todos siguen como borradores técnicos.
- Cumplimiento anual 55 % con la función existente y los datos SQL: aportes 30+15+10+0. No se cambió fórmula ni precargó nada.
- Una evidencia: autonomy-evidence-20261229.txt, 275 bytes; recibo verificado, versión 1.0; SHA-256 **49eb48a01d29a32c3b75782712b2e04c26b212e85c253c923d007e1ba311f9c3**.
- Auditoría recuperada: 11 creaciones y una declaración de evidencia. No se ejecutó replay ni se añadieron eventos de negocio.
- Huella del conjunto lector —reportes, catálogo, referencia, comandos/recibo, auditoría y ventana— idéntica: **b9cc888455d23bd3366f165c98e5b95e4c851131548438a5e57e6fdf07e5feba**.
- El responsable confirmó ficha y 55 % desde Microsoft después de reconectar al runtime nuevo.

No se descargó nuevamente el archivo para repetir su aceptación: se comprobó persistencia del recibo/versión/SHA y disponibilidad del proveedor al arrancar. La aceptación documental 8/8 del 29/12 conserva su alcance original. Las lecturas de observación y el relevo no escribieron datos funcionales SQL ni SharePoint.

## Recuperación y operación

Mantener abiertas PAIPOC_Test y la consola del Vite principal. Cerrar sesión en la web no exige detener procesos.

- Backend: en la misma consola privada, Start-PaiApprovedAutonomy utiliza ahora el módulo de la principal y la configuración conservada. Comprobar antes servicio, memoria y ventana. Secreto solo en entrada oculta. No importar con -Force ni volver a aprovisionar para una reanudación ordinaria.
- Frontend: api/scripts/start-formulation-autonomy-ui.ps1 desde la identidad observadora autorizada, con 5173 libre. Usa la configuración Microsoft existente y la misma API.
- El lanzador de relevo puede volver una sola vez a autonomía si el hijo principal no arranca o falla; conserva la configuración y reutiliza el SecureString solo en memoria. No hace limpieza ni escrituras de negocio. La recuperación preparada debe respetar la misma ventana. Durante un fallo de admisión SQL se detiene; no se fuerza un arranque sobre presión crítica.
- Si se pierde la consola privada, no se extraen secretos del proceso ni se duplica la configuración funcional. Preparar recuperación privada desde registros aprobados.
- Respaldo original protegido: D:/PAI/backups/pai-consolidation-20261229T182637Z-2f0434bf, 6.497 archivos verificados, manifiesto SHA-256 844000db22993d298b2d7f7f09041b49f25d160411afc1bde30862fedfd39c49. Subcarpeta closeout: diagnósticos, huellas, inventario del índice y observaciones antes/después; puede contener datos privados, no publicar.
- La reversión de archivos de la consolidación anterior no debe ejecutarse ahora sin revisar las huellas: commits y correcciones posteriores han cambiado el estado. Preservar historial y nuevos cambios; no reset/clean ni sustitución automática de .git.
- Autonomía y los respaldos se conservan. Sus fuentes y compilados anteriores no se sustituyeron. El fallback representa la versión anterior y debe usarse de forma transitoria para recuperación, no para continuar nuevas asignaciones con el predicado temporal anterior.

## Restricciones y próximos pasos

Ámbito vigente solo hasta **30/12/2026, 18:00 Colombia** (2026-12-30T23:00:00Z), sin extensión ni limpieza automática. No se modificó Entra, Graph, permisos SQL, motor, reglas de cálculo o datos institucionales. No se habilitó envío, revisión, devolución, validación, socialización, cierre o reapertura; no merge a main/develop, force push, reescritura de historia o producción.

La memoria SQL sigue siendo un riesgo operativo demostrado históricamente y observado de forma intermitente en esta sesión. El éxito posterior no prueba una corrección permanente. Ante nuevas señales críticas, detener operaciones funcionales, registrar etapa y memoria, y recuperar recursos sin aumentar timeouts.

Siguiente bloque recomendado: ratificar con Planeación la unidad del informe trimestral, matriz de transiciones y perfiles, obligatoriedad/validez documental, ventanas de corrección y reglas de reenvío. Solo después implementar ese circuito por incrementos. Si necesitan acceso después del vencimiento, hace falta aprobación expresa de otra ventana; este cierre no la concede.


## Continuación de interfaz — 30/12/2026

La base de este cierre se conserva. La evolución posterior de navegación, presentación, accesibilidad y carga de módulos se documenta en [el informe UI/UX](Evolucion_Producto_UIUX_20261230.md), con pruebas y capturas sintéticas. No cambia la aceptación funcional/documental del 29/12 ni habilita el circuito institucional. Los hashes nuevos, relevo de frontend y estado de publicación se registran en ese informe; las cifras y procesos del cierre anterior son una fotografía histórica.
