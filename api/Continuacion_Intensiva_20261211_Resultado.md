# Continuación intensiva — persistencia, roles y documentos

11/12/2026. Parte de la entrega de la mañana; no repite B9, B11,0001,0002 ni respaldos. HEAD58fe2ac351c15c9be57332e52a7093d63793c1bb y rama feature/arquitectura-persistencia-pai conservados. Ninguna conexión SQL real, DML, GRANT, migración, carga SharePoint o cambio Entra se ejecutó en esta intervención.

## Código y funcionalidad incorporados

| Frente | Implementación y evidencia | Estado de activación |
|---|---|---|
| Persistencia | SqlFormulationRepository: formulación/metas/programación/responsables/cierres JSON, revisión/historial, ledger y propuestas de asignación. Sincroniza ActivityGoals append-only dentro de la misma transacción. Codecs validan historia, estados, identidad de raíz, RV y datos exactos. | Composición opcional de SqlUnitOfWork preparada; desactivada en el arranque actual. |
| Seguridad de composición | Cada transacción solicitada exige progreso, registro0003, estructura/FK/CHECK/RV y permisos mínimos; scopes no escapan de la sesión. Fallo antes del callback y rollback, sin fallback. | Falta aplicación/aprobación0003 y permisos; no se concede ninguno. |
| HTTP | Un controlador planning compartido por laboratorio y preparación institucional: catálogo, actividad, revisión/acciones, resumen, matriz, propuestas e import-preview. Autentica primero, limita campos/tamaño/métodos y sanitiza errores. | Composición institucional preparada solo lectura; no se registran nuevas rutas Functions ni se habilitan POST reales. React laboratorio utiliza el mismo controlador. |
| Envío/revisión | El servicio existente crea la revisión únicamente después de persistir un snapshot de envío admitido por la política y verificaciones existentes. ReportSubmissions, revisión, auditoría e idempotencia comparten transacción. | Probado con dobles. Sin política/proveedor institucional, envío sigue denegado; no se convierte poc-draft en Abierto por defecto. |
| Asignaciones | Formulario React en Actividades y metas registra propuesta por usuario PAI/ficha/rol/ventana/motivo; consulta estado pending-approval y grantsApplied=false. Ledger/evento atómicos y replay. | Memoria. No crea AccessAssignments, roles ni permisos; no existe botón de activación real. |
| Dashboard | Conserva diseño/filtros y añade metas, dependencia, observaciones/devoluciones y validaciones de ítems. Respuestas de otra ficha se ocultan al cambiar contexto. | Conteos operativos del laboratorio; no se inventan cumplimiento, acumulados o semáforos. Archivos verificados permanece no disponible. |

Se mantienen las siete etiquetas de Planeación, devoluciones y retorno a revisión; sin Aprobado. Reapertura efectiva, cambios históricos/T4 y reasignaciones siguen bloqueados. Fichas/dependencias existentes se reutilizan; no se habilita una administración institucional nueva ni se inventan catálogos oficiales.

## Matriz de capacidades y mapeo privado

| Rol PAI | Alcance implementado |
|---|---|
| Gestor | Consulta y borrador dentro de asignaciones. Propone ajustes; no cambia catálogo oficial/asignaciones ni valida su propio reporte. |
| Planeación | Consulta/consolidado de su alcance, formulación, observación/devolución, validación actividad/meta, socialización/cierre y propuesta de asignación. No edita borradores por ese rol solo. |
| Líder de línea | Consulta/consolidado de fichas explícitas, observación/devolución y solicitud justificada de reapertura. |
| Vicerrectorías | Consulta/consolidado de fichas explícitas; no se infieren facultades de validación. |
| Rectoría | Consulta/consolidado de fichas explícitas; no se infieren facultades de validación. |
| Consulta abierta | Solo consulta del conjunto expresamente aprobado; no significa acceso anónimo ni todas las fichas. |
| Consulta restringida | Solo consulta de fichas expresamente aprobadas. La diferencia de cobertura se configura en el mapeo aprobado, no en una regla inventada. |
| Sistemas | Diagnóstico técnico; no hereda acceso funcional ni validación. Un segundo rol requeriría aprobación propia. |

`ScopedPlanningAuthority` consume un directorio **aprobado y privado**: tenant/object ID exactos, usuario PAI exacto, rol, conjunto de fichas sin comodines, habilitación y ventana UTC. No usa roles arbitrarios del JWT ni parámetros HTTP. Verifica vigencia y no cachea concesiones positivas. El proveedor debe suministrar una instantánea local aprobada; no introducir llamadas de red no acotadas dentro de transacciones SQL. No existe mapeo institucional por defecto ni se guardaron identificadores personales en Git.

`RoleAwareFichaAuthorization` agrega esa restricción a la autorización existente: una asignación usuario–ficha sigue siendo indispensable; para editar se exige además rol gestor. El rol no concede acceso a otra ficha. Está preparado y probado, sin sustituir la política institucional actual de denegación.

Los mapeos a aprobar son concretos: usuarios PAI vinculados a identidad validada, roles funcionales, fichas/dependencias/líneas cubiertas y vigencia. Si se emplean grupos Entra, un proveedor aprobado debe expandirlos a ese conjunto; el código no adivina grupos ni modifica Entra. No se vuelve a preguntar por los siete estados o los roles generales ya respondidos.

## Adaptador documental implementado

`GraphDocumentStore`, transporte HTTP acotado y `SharePointEvidenceVerifier` implementan metadatos, versión concreta, lectura de contenido y SHA-256 de bytes. El registro opaco confiable vincula sitio/biblioteca/item/versión con actor, reporte, actividad/meta y periodo; una referencia del cliente no elige la URL. Se comprueba pertenencia de la biblioteca al sitio y autorización antes de la red. Límites de tamaño/tipo/hosts deben venir de configuración externa aprobada, sin valores institucionales inventados.

La carga está deshabilitada por defecto. El modo explícito usa nombre nuevo único, conflicto fail, sesión y fragmentos, sin sobrescribir ni reintentar automáticamente resultados ambiguos. Recibo `uploaded-unverified` no declara integridad verificada ni crea evidencia válida para envío. Una carga incompleta no se elimina automáticamente: requiere inspección autorizada. El registro de referencia/versión debe realizarlo un componente confiable, no el cliente.

Las URL preautenticadas solo se aceptan con HTTPS y hosts exactos aprobados; no se reenvía Authorization ni se siguen redirecciones encadenadas. Los errores401/403/404/429/500 se sanitizan, sin tokens ni URL firmadas. El token que suministre el proveedor debe ser **para Microsoft Graph**, nunca reutilizar el access token destinado a PAI. No hay credenciales ni proveedor configurados/instanciados por defecto.

Referencias técnicas verificadas: [contenido de una versión](https://learn.microsoft.com/en-us/graph/api/driveitemversion-get-contents?view=graph-rest-1.0) y [sesiones de carga](https://learn.microsoft.com/en-us/graph/api/driveitem-createuploadsession?view=graph-rest-1.0). Pruebas exclusivamente con HTTP/documentos dobles; no acreditan sitio, archivos ni permisos institucionales reales.

## 0003 y recuperación

Tres tablas, tres PK, dos FK, cinco CHECK y tres RV; no modifica artefactos0001/0002. Se reforzaron destino exacto y tratamiento de NULL, SQL2022 local, historial0001+0002 y huellas antes/después. Up/verify/down y ensayo rollback tienen SHA-256 actualizado. [Alcance y procedimiento completo](migrations/0003_planning_review/README.md).

El control de registro0003 se conserva; no se reemplazó por semejanza de tablas. La revisión automática rechazó retirarlo: se mantuvo y se identificó la lectura mínima de MigrationId entre los permisos futuros. No queda un bloqueo de revisión automática pendiente ni se eludió el rechazo.

Propuesta concreta sin ejecutar: [diez permisos de núcleo y dos opcionales](migrations/0003_planning_review/permissions.proposed.json), solo objetos/columnas necesarios. No tienen autorización implícita en B11. Requieren nueva huella de seguridad posterior a R2. La administración de actividades puede mantenerse cerrada sin conceder los dos opcionales.

El ensayo SQL real queda pendiente de autorización de una base aislada. `trial-rollback.sql` está preparado para CAS/Unicode/duplicado/rollback sin residuos; no se ejecutó. La prueba completa de down con inventario persistente exige todavía revisar un arnés acotado de inventario/limpieza antes de ejecutarlo; no se declara resuelta por los dobles. La protección previa a aplicar0003 debe incluir estado0001+0002: revisar un respaldo posterior existente o autorizar uno actualizado si falta, sin repetir automáticamente el respaldo pre0002 ya validado.

## Validación y ejecución

- Regresión integral: **1139/1139**. Después del ajuste final del guard de roles:26 pruebas dirigidas aprobadas; controles estáticos de migración:5/5 y protocolo documental final:6/6. Son grupos solapados, no se suman.
- TypeScript API/React, contratos, fronteras y builds correctos. Vite conserva aviso del chunk principal557kB; no error.
- Navegador Edge con perfil propio: formulación→propuesta sin concesión→borrador→referencia→devolución/corrección→validación doble→socialización/cierre→solicitud de reapertura→Dashboard. Escritorio1440 y móvil390px sin desbordamiento, incluso matriz desplegada. Este recorrido es React+HTTP real con identidad y persistencia de laboratorio, no integración institucional SQL.
- SQL con dobles: commit y lectura en conexión simulada independiente, decimales/Unicode, ledger/replay, CAS, rollback por fallo de vínculos/ledger/revisión y rechazo de origen sintético en repositorio SQL.
- SharePoint con dobles: acceso exacto y rechazo por actor/reporte/actividad/meta/periodo, sitio/biblioteca ajenos, URL arbitraria, tamaño/huella, errores y carga ambigua sin repetición.
- No se repitió la comprobación SQL real de B11 ni se pidió otra sesión Microsoft. Cerrados únicamente servidor7072, Vite5186 y navegador propios;5173 no intervenido.

Arranque de demostración sin SQL, dos terminales en la raíz:

```powershell
npm --prefix api run demo:http
npm run demo:ui
```

Abrir `http://127.0.0.1:5186/demo.html`. La comprobación de artefactos sin conexión es `node api/scripts/plan-planning-migration.mjs --check`.

## Autorizaciones pendientes agrupadas y candidata

1. Ensayo SQL aislado de0003 con identidad administrativa existente, destino nuevo verificable e inventario/limpieza revisados. Después, autorización separada para aplicación a pai_poc_dev, recuperación del estado actual y solo los permisos faltantes de la propuesta10(+2 opcionales), con huella versionada.
2. Mapeo privado aprobado usuario/rol/fichas/vigencia y fuente confiable de lectura. No requiere cambiar Entra si se dispone del mapeo autorizado; cualquier nuevo grupo/consentimiento necesitaría autorización específica.
3. Configuración SharePoint real: sitio, biblioteca/carpeta, hosts de transferencia, tipos/tamaños/retención, control de acceso y proveedor de token Graph. Autorizar separadamente cualquier carga real y la política completa de envío antes de activarlos.

La candidata del lunes14 es demostrable en laboratorio con lectura SQL de progreso históricamente comprobada. Persistencia institucional de los nuevos agregados y envío no se declaran listos hasta el ensayo/aprobaciones anteriores. Fórmulas, plantilla final2027, retroactividad/T4 y reasignaciones siguen pendientes donde las respuestas no definen condiciones exactas. No se habilitan operaciones para ocultar esos límites.

Git conserva los **89 archivos pendientes**, incluidos los75 anteriores, y cero staged. Propuesta de commit, **sin staging ni ejecución**: `feat(api): persistencia de planificación, roles acotados e integración documental`. Incluir fuentes, pruebas,0003 propuesta/manifiestos, React y continuidad; excluir node_modules, compilados, logs, capturas/perfil, .test-tmp, documentos fuente y configuración privada. La revisión final no detectó secretos literales ni archivos generados/locales en los pendientes.
