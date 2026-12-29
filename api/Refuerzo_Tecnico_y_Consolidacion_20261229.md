# Refuerzo técnico y propuesta de consolidación — 29/12/2026

## Resultado y alcance

Implementados en la copia aislada dos cambios independientes de Planeación: control de intervalos individuales de acceso y mensajes coherentes de Seguimiento. **25/25 pruebas nuevas focalizadas aprobadas** y comprobación de tipos de API/React satisfactoria, sin emisión de compilados. No se conectó a SQL ni a Microsoft Graph, ni se repitió la aceptación C002-M01 del 55 % o la documental 8/8.

El código funcional modificado está en `D:/PAI/pai-digital-react-autonomy`. La copia principal conserva su código funcional previo; recibió este informe, inventarios y actualización de continuidad. No se copiaron cambios funcionales entre repositorios ni se hizo staging, commit, push, merge, limpieza o despliegue.

## 1. Autorización temporal reforzada

Archivo: `api/src/application/planning/autonomy.ts`, constructor de AutonomyFichaAuthorization.

Antes, la política de asignaciones delegaba únicamente en policy.active(), por lo que una asignación futura o vencida podía resultar aplicable mientras la ventana global estuviera activa. Ahora se exige simultáneamente, usando el instante recibido del autorizador:

- Inicio global <= instante < fin global.
- ValidFrom de la asignación <= instante.
- ValidUntil nulo o instante < ValidUntil de la asignación.

Se conserva inicio inclusivo y fin exclusivo. Una asignación sin fin individual sigue limitada por el vencimiento global. Se mantiene el resto de controles: usuario, tenant/object ID, perfil, ficha, capacidad, habilitación y alcance aprobado. No se alteraron registros de asignación, fechas reales, perfiles o permisos.

**Estado de activación:** se modificó y comprobó el fuente. La compilación activa `api/.local-build` no se reemplazó y aún contiene el predicado previo; tampoco se reinició la API. El refuerzo no se declara aplicado al proceso ya cargado. Su incorporación a ese proceso requiere recompilación y relevo controlado posterior, fuera de esta intervención sin despliegue.

## 2. Mensajes de Seguimiento

Archivos: `src/features/planning-workspace/PlanningWorkspace.tsx` y nuevo `workflowMessages.ts`.

La disponibilidad se presenta a partir de la capacidad documental de la sesión, manteniendo los controles institucionales existentes:

- Con proveedor disponible: «La verificación documental está disponible en Evidencias».
- Sin disponibilidad en esta sesión: «La verificación documental no está disponible para esta sesión».
- En ambos casos: la política institucional de envío sigue pendiente de ratificación y envío, revisión, devolución, validación, socialización, cierre y reapertura permanecen bloqueados.

El mensaje deja de negar globalmente la existencia del verificador ya aceptado 8/8. No habilita ninguna operación ni modifica banderas, rutas o fórmulas. La aclaración de ReportSheet introducida durante la aceptación anterior se conserva.

## 3. Archivos funcionales afectados en esta intervención

| Archivo | Cambio |
|---|---|
| api/src/application/planning/autonomy.ts | Modificado: intersección de ventanas global e individual |
| src/features/planning-workspace/PlanningWorkspace.tsx | Modificado: usa el mensaje según disponibilidad documental |
| src/features/planning-workspace/workflowMessages.ts | Nuevo: mensajes de presentación, sin reglas de transición |
| api/tests/autonomy-assignment-window.test.mjs | Nuevo: 23 casos de autorización temporal |
| api/tests/seguimiento-document-messages.test.mjs | Nuevo: 2 casos de mensajes/capacidad documental |

Además: este informe, Inventario_Consolidacion_20261229.csv/json y la continuidad técnica de ambas carpetas. El programa auxiliar de auditoría y su listado extenso de ignorados permanecen en `api/.test-tmp/technical-hardening-20261229`, excluidos de Git; no son componentes del producto.

## 4. Pruebas y comprobaciones ejecutadas

Las pruebas de autorización transpilan únicamente el archivo fuente modificado en memoria y reutilizan sus dependencias locales. No sustituyen el build activo. Los contextos son dobles de prueba con identidades ficticias, sin datos del piloto.

| Comprobación | Resultado |
|---|---|
| Nuevas pruebas contra la implementación anterior | 11 fallos de 23 reprodujeron el defecto; no era un ensayo de aceptación repetido |
| Autorización con el refuerzo | 23/23 aprobadas |
| Mensajes con verificador disponible/no disponible | 2/2 aprobadas |
| Tipos backend, --noEmit | Aprobado |
| Tipos frontend, --noEmit | Aprobado |
| git diff --check de la copia principal | Sin errores de whitespace; avisos de conversión LF/CRLF en archivos previos |

Cobertura nueva: lectura y edición con asignación vigente, futura, vencida, ventana individual menor antes/durante/al inicio/al final; global futura/vencida; fin individual nulo sin ampliar global; combinación de asignaciones inválidas y válida; vencimiento individual de lectura de Planeación. También se comprueba que decidir no modifica las asignaciones del doble.

Comandos focalizados utilizados desde la copia de autonomía:

```powershell
& 'D:/PAI/tools/pai-local-24.22.0-4.16.0/node.exe' --test --test-reporter=spec api/tests/autonomy-assignment-window.test.mjs api/tests/seguimiento-document-messages.test.mjs
& 'D:/PAI/tools/pai-local-24.22.0-4.16.0/node.exe' api/node_modules/typescript/bin/tsc -p api/tsconfig.json --noEmit --incremental false --pretty false
& 'D:/PAI/tools/pai-local-24.22.0-4.16.0/node.exe' node_modules/typescript/bin/tsc -p tsconfig.json --noEmit --incremental false --pretty false
```

No se ejecutaron la batería completa de 1.275 pruebas, B9/B11, migraciones, respaldos, CHECKDB, pruebas de aceptación, cargas, replays, consultas de datos o cambios de configuración SQL.

## 5. Estado Git e inventario

La fuente de detalle es `docs/seguimiento/Inventario_Consolidacion_20261229.csv`; cada fila identifica ruta, categoría, estado en cada Git, diferencia física, hashes de ambas copias y marcas de revisión. El JSON contiene el resumen, hallazgos sin valores sensibles y límites del análisis. Los entregables del propio inventario no tienen hash autorreferencial.

| Concepto | Copia principal | Copia de autonomía |
|---|---|---|
| Rama | feature/arquitectura-persistencia-pai | work/autonomy-isolated |
| HEAD | cb1489e740207a27a1f8107a3edf629fb4f70f67 | Sin primer commit |
| Archivos ya versionados | 457 | 0 |
| Pendientes al inicio de esta intervención | 65: 27 modificados y 38 no versionados | 520, todos no versionados |
| Pendientes al cierre, incluidos estos entregables | 68: 27 modificados y 41 no versionados | 526, todos no versionados |
| Staging | Vacío | Vacío |
| Remoto configurado | origin, github.com/edaro677/pai-digital | Sin remoto |

La copia aislada no posee una historia Git utilizable como rama que se pueda integrar directamente con la principal. Sus 526 archivos no representan 526 funcionalidades nuevas: gran parte es copia del proyecto existente. No se contactó GitHub ni se comprobó el HEAD remoto.

Comparación de los archivos no ignorados, separando los tres entregables generados:

- 474 idénticos.
- 18 distintos en ambas carpetas.
- 31 exclusivos de autonomía.
- 3 exclusivos de la copia principal.
- 3 entregables de auditoría/documentación, presentes en ambas carpetas.

Los exclusivos de la principal son `.env.example` y dos documentos Word de Planeación. La muestra de entorno debe conservarse; los Word requieren revisión de contenido, datos personales y autorización de publicación antes de incluirse. No se interpretan como archivos a eliminar.

Las diferencias incluyen composición SQL/puertos, repositorios, servicios de autonomía, contratos React, formulación, cumplimiento, mensajes y documentación. Hay archivos con cambios previos en la principal que también difieren en la aislada: requieren revisión por archivo/hunk; no una sustitución masiva. La continuidad posee historia diferente en ambas copias, que se preservó al añadir los resultados nuevos.

## 6. Exclusiones y posibles datos sensibles

- No se detectaron rutas privadas/temporales entre los candidatos visibles de Git del inventario.
- `.env.local` existente permanece ignorado. `api/.gitignore` excluye `.env*`, local.settings.json, .local-build, .test-tmp, logs, dependencias y datos de herramientas locales.
- Las carpetas de dependencias y compilados no participan en la comparación; el inventario identifica por separado los temporales/artefactos ignorados, que no deben incorporarse.
- Cuatro coincidencias con formato de correo: dos archivos de pruebas, repetidos en ambas copias. Se comprobó que usan dominios de ejemplo; una también forma parte de una prueba negativa de credenciales en URL. No se mostraron valores.
- El análisis por patrones no encontró literales de credenciales, JWT o claves privadas en el texto candidato inspeccionado. **Esto no certifica ausencia absoluta de secretos o datos personales**: los privados ignorados no se abrieron y los documentos binarios o archivos grandes no se inspeccionaron semánticamente; los hashes no sustituyen esa revisión.
- Los documentos institucionales bajo insumos permanecen excluidos. Los dos Word nuevos bajo docs requieren revisión manual.
- Los recibos, matrices/configuraciones privadas, secretos Graph, tokens, logs y datos funcionales no deben entrar en Git. IDs públicos de aplicación/tenant o de la biblioteca no se clasifican automáticamente como secretos.
- `docs/autonomy-review-manifest.json` es un manifiesto histórico del 17/12 anterior a activaciones posteriores; no debe presentarse como estado actual de liberación. Mantenerlo como histórico explícito o preparar uno nuevo en la consolidación, sin borrar evidencia.

Riesgo de finales de línea: las migraciones ya heredan `text eol=lf`. Los SQL de seguridad nuevos no tienen esa regla explícita y Git avisa conversiones en otros archivos. Antes de versionarlos debe proponerse una regla equivalente en api/security/.gitattributes y comprobar las huellas del artefacto resultante. No se alteraron atributos ni manifiestos aplicados en esta intervención.

## 7. Propuesta de consolidación, no ejecutada

1. Usar el repositorio principal y su rama feature/arquitectura-persistencia-pai como base, conservando HEAD e historia actuales. No inicializar otro remoto ni publicar la carpeta aislada completa.
2. Revisar los 27 modificados y 41 no versionados de la principal y su equivalencia en la copia validada. El CSV delimita los 18 archivos diferentes y 31 adicionales de autonomía.
3. Preparar una transferencia selectiva de los componentes validados y sus dependencias, resolviendo de forma explícita las diferencias y conservando .env.example e historia documental de la principal. No se realizó esa transferencia.
4. Incluir código, pruebas, contratos, documentación técnica sanitizada y los fuentes/manifiestos de 0004 ya aplicada como historial del desarrollo. **Versionar su fuente no autoriza volver a ejecutar la migración o los GRANT.** Los scripts operativos permanecen opt-in y vinculados a aprobaciones; revisarlos antes de considerarlos herramientas generales.
5. Mantener fuera configuraciones/recibos privados, logs, temporales, compilados, dependencias, documentos sin revisar y matrices de identidades. Proponer protección LF para SQL de seguridad y cobertura de .env.* en la raíz, conservando la plantilla de ejemplo. No cambiar configuración global de Git.
6. Preparar después un manifiesto de candidato con la lista exacta revisada, hashes y resultados de pruebas. El inventario actual es evidencia de revisión, no autorización de staging o publicación.
7. Solo con autorización posterior: staging selectivo, revisión del diff preparado y commit. Mensaje candidato: `feat(pai): consolidar autonomia validada y controles de acceso`. Cualquier push sería exclusivamente a origin/feature/arquitectura-persistencia-pai y requeriría autorización expresa. Sin merge, force push o despliegue.
8. El relevo del backend y su compilación es una acción separada; no forma parte del versionamiento propuesto ni fue ejecutado hoy. Debe preservar el escenario y respetar el vencimiento del ámbito.

## 8. Decisiones pendientes de Planeación y límites

No se implementó cabecera trimestral ni nuevas transiciones. Permanecen pendientes: unidad institucional del informe; perfiles que pueden observar/devolver/validar; corrección y reenvío versionados; evidencias obligatorias y excepciones; plazos y ventanas; validación global de actividad/meta; requisitos de socialización/cierre y eventual reapertura.

El ámbito actual sigue venciendo el **30/12/2026 a las 18:00 de Colombia**. Este refuerzo no lo extiende ni autoriza acciones funcionales nuevas. Sistemas no recibe facultades de Planeación ni excepciones T4. Las fórmulas y semáforos no se modificaron.

El estado aceptado C002-M01 (11 reportes, evidencia documental, 55 % y aceptación 8/8) se conserva como referencia previa. No se revalidó contra SQL en esta intervención, porque no hubo conexiones a la base. La preservación aquí se garantiza por no ejecutar operaciones sobre datos funcionales; no se afirma una nueva huella de datos. La inestabilidad histórica de memoria continúa como antecedente operativo.