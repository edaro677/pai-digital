# Bloque10 — consolidación, SQL0002 e integración

10 de diciembre de2026. B9 permanece validado; no se repitió.

## Publicación autorizada

Se revisaron y publicaron exactamente123 archivos, con175 pruebas dirigidas de sus componentes aprobadas y diff check correcto. Rama única feature/arquitectura-persistencia-pai; remoto inicialmente igual a c7172e5606e848a3ddfecfc23db72c1e4bc56a40, sin divergencias.

Commit: [58fe2ac351c15c9be57332e52a7093d63793c1bb](https://github.com/edaro677/pai-digital/commit/58fe2ac351c15c9be57332e52a7093d63793c1bb), `feat(pai): integrar lectura institucional y borradores SQL controlados`. Hash remoto igual al local y árbol limpio inmediatamente después. Temporales, compilados, logs, perfiles, respaldos y configuración local excluidos; revisión de patrones sin alertas, sin garantía de detector exhaustivo. Ningún cambio posterior de B10 se publicó.

## Migración real

Autorización expresa de0002 y dispensa de segunda copia externa recibidas en esta intervención. Riesgo aceptado: perder el volumen D: puede afectar base y respaldo. No se crearon respaldos, restauraciones o bases de ensayo adicionales.

Las primeras lecturas detuvieron la aplicación: physicalLow=true, virtualLow=false; incluso con la excepción física previamente autorizada, presupuesto regular8160KB/pequeño0KB insuficiente. Sin DDL en esas comprobaciones. Posteriormente el ejecutor autorizado completó el preflight inmediato completo y la admisión final sin bajar umbrales ni aumentar timeouts. No se modificó configuración del motor; la intermitencia histórica de recursos no se declara resuelta.

`scripts/apply-progress-migration.ps1 -Apply -AllowLowPhysicalMemory` ejecutó up.sql original una sola vez. Antes confirmó por SQL la disponibilidad de `D:\PAI\SQLData\Backup\pai_poc_dev_pre0002_p283_20261026_01.bak` y cabecera: único FULL COPY_ONLY de pai_poc_dev, posición1, checksums presentes, sin daño reportado. Su restauración/CHECKDB del Paso284 se reutilizó, no se repitió.

Destino PAIPOC/pai_poc_dev ONLINE, Shared Memory, identidad administrativa existente separada, ocho tablas vacías, solo0001/catálogo original, manifiestos y ausencia de interferencias confirmados antes de aplicar. La conexión independiente ejecutó verify.sql original y confirmó cuatro tablas nuevas, huella de columnas/índices/relaciones/restricciones e historial0001+0002. Huella0002: `7095e48df8901255e71c2a2704359b3e049f55d3a48a7707b99b2a670f138ac9`. Inventario final: doce tablas funcionales vacías, sin solicitudes/transacciones incompatibles; conexiones cerradas. No down, restauración automática, GRANT ni datos funcionales nuevos.

El ejecutor por defecto solo verifica archivos, con cero conexiones. Mantiene límites existentes, drena resultados, comprueba respaldo y permisos, y no reintenta DDL ni recupera destructivamente ante errores ambiguos. B6/B7/B9 exigen0001 por diseño y ya no son preflight válido para nuevos ensayos sobre el esquema0002.

## Funcionalidades integradas

- GET `/api/poc/reportes/{reportId}/historial`: autorización por la ficha de su actividad antes de consultar auditoría. Proyecta evento, acción, fecha y versiones; no actores personales, tokens, correlaciones o snapshots completos. Memory y SQL reutilizan el repositorio de auditoría existente. React consulta por reporte; capacidad no disponible se distingue de historial vacío.
- GET `/api/poc/actividades/{activityId}/metas`: autorización de ficha antes de leer vínculos ActivityGoals. Devuelve únicamente activityId/goalId; sin inventar descripción, cantidad prevista, unidad o responsable. Botón «Consultar metas vinculadas» en Actividades y metas; no carga catálogos ajenos ni ofrece edición institucional nueva.
- SqlProgressRepository/SqlUnitOfWork existentes integrados con una opción confiable de composición. La fábrica SQL exige esquema y ocho permisos efectivos dentro de la misma transacción antes del callback. No hay activación por petición HTTP, fallback a memoria ni cambio de denegación predeterminada.
- Laboratorio HTTP reutiliza los mismos controladores, datos explícitamente sintéticos y memory; prueba vínculos, creación/modificación, historial y replay sin duplicar eventos. No equivale a Entra institucional ni a escrituras SQL reales.
- Dashboard, referencias declaradas, formularios y navegación existentes conservados. Historial disponible en Seguimiento y detalle interno; no se añadió un módulo «Ficha de reporte». Escritura institucional normal y envío siguen bloqueados.

## Permisos y activación pendiente

Consulta de permisos con EXECUTE AS USER para el principal existente PAIPOC_Test, REVERT y conexión cerrada; no se modificaron permisos. Cuatro SELECT nuevos, tres INSERT nuevos y UPDATE de OutcomeProgressJson devolvieron0. La capacidad SQL de progreso no se activó.

Concesiones exactas en [propuesta no ejecutable](scripts/sql/bloque10/proposed-runtime-permissions.sql): cuatro SELECT; INSERT en ReportEvidence/ReportSubmissions/EvidenceVerifications; UPDATE únicamente de OutcomeProgressJson. Sin DELETE, DDL ni escritura runtime de catálogo. Su ejecución requiere autorización separada y una revisión del verificador de permisos: la huella0002 incluye pai_api_runtime y cambiaría al concederlos. No sobrescribir la huella histórica ni afirmar que verify.sql original seguirá coincidiendo después de GRANT.

Los GET nuevos se comprobaron con HTTP real de laboratorio y dobles de identidad. No se declara una nueva prueba institucional positiva sobre0002: la base está vacía, no se crearon asignaciones y faltan permisos. B9 valida exclusivamente el borrador básico0001 que ya se limpió.

## Decisiones y siguiente implementación

Planeación debe confirmar catálogo de metas/indicadores, unidades, relaciones con líneas y actividades, responsables, vigencias y programación trimestral. AccessAssignment es una capacidad de acceso, no un nombramiento funcional. ActivityGoals es un vínculo de IDs, no un catálogo completo. Sin esas decisiones no hay administración persistente nueva de fichas/metas/responsables ni fórmulas institucionales de Dashboard.

Para evidencias: definir sitio/biblioteca SharePoint, referencia opaca, versión inmutable, digest y autorización del actor sobre archivo/reporte; implementar EvidenceVerifier sobre un proveedor aprobado. Declarar una referencia no acredita archivo ni validez para envío. SubmissionPolicy permanece ausente hasta definir estado de origen, periodos, alcance actividad/meta y obligatoriedad; no se convierte poc-draft en Abierto automáticamente.

## Calidad y estado final

244/244 pruebas dirigidas finales: nuevos GET, autenticación antes de consulta, alcance negativo, proyección sin identidad personal, permisos/esquema antes del callback, rollback, SQL parametrizado con dobles, historial React disponible/vacío/no disponible, HTTP de laboratorio con replay, memory/UoW/composición, registro Functions, navegación y Dashboard. No son pruebas institucionales nuevas de escritura SQL. Las175 comprobaciones iniciales de consolidación tienen solapamiento: no se suman como419 pruebas únicas.

TypeScript API/React, contratos, fronteras, ambas compilaciones y git diff --check correctos. Advertencia conocida: bundle principal React557kB. Los fallos intermedios se corrigieron: estado del historial al cambiar ficha, importación explícita del módulo Utility de la instalación PowerShell, actualización del doble lector y del inventario de rutas; el ensayo PATCH de laboratorio respeta sus tres campos existentes, sin introducir period en ese contrato.

Git final: rama feature/arquitectura-persistencia-pai, HEAD/remoto58fe2ac351c15c9be57332e52a7093d63793c1bb,31 archivos nuevos/modificados posteriores sin publicar y staging0. Sin cambios de SQL/manifiestos originales de migraciones; solo README actualizado. Revisión de patrones sensibles sin alertas y temporales/compilados excluidos. Cero listeners de procesos de ensayo en5173/5174/7071/10000–10002. Sin merge, PR, force push, despliegue o concesiones. Respaldo conservado y no se introdujeron datos funcionales en pai_poc_dev.

Recorrido de laboratorio: `npm --prefix api run demo:http` y, en otra consola, `npm run demo:ui`. Actividades y metas permite consultar los vínculos sintéticos; Seguimiento conserva el detalle y los eventos del laboratorio. Para modo institucional se reutiliza el procedimiento de lectura aprobado; no activar los guardas B9 sobre0002 ni confundir estos comandos con una sesión institucional real.

Próximo trabajo agrupado: aprobar permisos y revisión de verificación; integrar catálogo institucional confirmado con las consultas existentes; conectar proveedor documental y metadatos; solo después autorizar un ensayo acotado de evidencias. No requiere repetir B7/B8/B9 o el respaldo restaurado. La aplicación de0002 no autoriza envío, nuevas escrituras funcionales de ensayo ni cambios Entra.
