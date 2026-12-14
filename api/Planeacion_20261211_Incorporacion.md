# Nuevas respuestas de Planeación — incorporación completada el14/12/2026

Decisiones recibidas el viernes11/12; trabajo parcial interrumpido y retomado el lunes14. Se preservaron todos los pendientes. Este informe complementa los cierres anteriores: no declara trabajo ejecutado durante sábado12/domingo13 ni repite B9, B11, migraciones aplicadas o respaldos.

## Funcionalidades implementadas

| Área | Resultado comprobado | Persistencia / límite |
|---|---|---|
| Plantilla2027 | Campos2026 reutilizados: ficha/dependencia, meta/indicador, actividades, unidad, peso, productos, programación T1–T4 flexible, cantidad/logro, narración, dificultades y referencias | React y HTTP de laboratorio. Ninguna actividad exige programación en los cuatro trimestres. |
| Jerarquía | Catálogo por vigencia de líneas y planes/programas/proyectos; nombres/IDs sintéticos explícitos | Nueva raíz versionada Portfolio. Se probaron seis líneas; no existe límite permanente de cuatro. |
| Metas compartidas | Identidad institucional estable y fuentes exactas(fichaId,goalId), modalidad, fuente única y auditoría de configuración | Una fuente local no se duplica entre metas globales; no se deduplica por nombre. Reportes individuales intactos. |
| Cumplimiento | Fórmula general ponderada, comparación trimestral Excel y anual ponderado observado, con aritmética racional exacta | Dominio centralizado. React y SQL no calculan nuevamente. Cero, ausencia, sobrecumplimiento y decimales probados. |
| Semáforos | Rojo/amarillo/verde claro/verde oscuro, versión e intervalos guardados | Límites20/70/80 al superior como convención provisional;100 verde oscuro. Más de100 sin clasificación inventada. |
| Avances | Logro en narrativa y cantidad existentes; dificultades en campo independiente con historial/RV | Misma transacción de reporte, auditoría e idempotencia. Sin0003/capacidad, el campo nuevo se rechaza antes de escrituras. Clientes antiguos y replay existentes conservados. |
| Dashboard | Filtros, metas únicas por línea, fuentes y reportes conservados, cantidades exactas, aporte ponderado, semáforos y comparación Excel | Indicador de resultado de meta, porcentaje institucional/por línea y acumulado oficial al corte siguen sin fórmula inequívoca; no se muestran0 ni promedios ficticios. |

La regla general se aplica a cada actividad; la suma mostrada de aportes de la fuente seleccionada se identifica como **aporte de actividades**, no como medición del indicador de resultado de meta. La modalidad fuente única no elimina ni modifica los reportes de otras dependencias. Si falta definición para combinar múltiples fuentes, queda pending-definition y no se aplica promedio simple.

## Fórmulas y procedencia

[PAI-010](../docs/02-requisitos/PAI-010_Respuestas_20261211.md) registra las decisiones nuevas y la conciliación con el Excel. Se comprobaron once fórmulas directamente contra la huella original `eeecf07a7f19557ae32901144c4a192927575bd235f796e785032eacf31173f9`, sin copiar valores institucionales ni recalcular cachés.

- General confirmada: alcanzado/programado × peso; peso API en porcentaje, H/J de Excel en fracción.
- Consolidado!W2:Z2: blanco si no programado, MIN(cociente,1), IFERROR0. Se muestra como comparación de cumplimiento trimestral sin ponderar, no como sustitución silenciosa de la regla general.
- Consolidado!AA2 y GTI05!Y9: promedio de trimestres programados × peso, incluidos futuros programados sin logro. Prueba sintética: T2 logrado, T4 pendiente y peso80 →40% anual observado. No se etiqueta acumulado al corte.
- Consolidado!O2/V2: sumas de cantidades por fila; no justifican sumar indicadores no aditivos o unidades distintas.
- AD2 y variantes de fichas no se adoptan como indicador de meta. El libro contiene promedios parciales, sumas/ratios incompatibles y referencias rotas. Pivotes de pesos y conteos de Resumen no proporcionan una fórmula institucional homologable.

El motor conserva numerador/denominador. Las presentaciones limitadas a doce decimales se marcan≈ cuando son aproximadas. Datos originales, incluidos valores por encima de Number.MAX_SAFE_INTEGER, no se redondean ni convierten a Number.

Comprobación reproducible de fuente, sin valores de negocio ni escrituras:

```powershell
python api/scripts/inspect-pai2026-formulas.py
```

## Cambios de0003, sin ejecutar

La propuesta pasó de tres a **cinco tablas**: conserva PlanningCatalogs, PlanningReviews y PlanningCommands, agrega PlanningPortfolios para jerarquía/metas compartidas/política de cálculo y PlanningReportDetails para dificultades e historia. Total: cinco PK, tres FK, ocho CHECK y cinco RV. Las relaciones internas JSON se validan en aplicación; no se presentan como FK adicionales.0001/0002 y sus manifiestos históricos no se modificaron.

Los repositorios nuevos y UnitOfWork conservan parámetros, CAS, historial append-only, rollback y no fallback. Las pruebas con dobles recuperan Portfolio y dificultades desde conexiones simuladas independientes, sin alterar Reports.Narrative/QuantityText de0001. No equivalen a ejecución SQL real.

Manifiesto actualizado de up/verify/down/trial-rollback. El ensayo SQL aislado preparado exige17 tablas vacías e inventario transitorio de nueve filas, rollback ante duplicado y comprobación sin residuos. Down se niega con datos en cualquiera de las cinco tablas. **No se aplicó0003 ni se ejecutó el ensayo SQL**; la prueba de reversión con datos persistentes requiere todavía arnés de inventario/limpieza revisado antes de ejecutarse.

La [propuesta de permisos](migrations/0003_planning_review/permissions.proposed.json) se actualizó a **18 entradas mínimas de objeto/columna**, más dos opcionales para Activities. No se concedió ninguna. Son distintas de los ocho permisos B11 ya resueltos; requieren autorización y huella de seguridad versionada antes de activación. La nueva capacidad SQL continúa desactivada en la composición actual.

La revisión automática rechazó conectar el nuevo PortfolioService a la preparación HTTP institucional. Esa acción no se ejecutó. La alternativa implementada mantiene `/demo-api/portfolio-lab/...` exclusivamente en el servidor7072 con MemoryUnitOfWork, guard de laboratorio, loopback y rechazo de Authorization externa; no se registraron rutas nuevas en Azure Functions ni se eludió el rechazo. La conexión institucional queda para una activación aprobada después de0003 y roles.

## Formularios y recorrido comprobado

```powershell
npm --prefix api run demo:http
```

En otra terminal:

```powershell
npm run demo:ui
```

Abrir `http://127.0.0.1:5186/demo.html`:

1. Actividades y metas → guardar formulación sintética. Configurar solo los trimestres necesarios y pesos exactos por meta.
2. Jerarquía estratégica y metas compartidas → preparar catálogo desde las metas formuladas, revisar líneas/planes/programas/proyectos, fuentes y fuente única → guardar con justificación. Solo perfil funcional de laboratorio, no concesión institucional.
3. Registro de avances en2027-Q1 → cantidad/logro y dificultades separadas → guardar, consultar y editar; se conserva protección de cambios y concurrencia.
4. Evidencias/Seguimiento → declarar referencia y recorrer el caso sintético de devolución/corrección/validación ya existente, sin archivos verificados ni envío real.
5. Dashboard → consultar cumplimiento y metas compartidas, filtrar línea y comparar regla general con Excel. Verificar meta única, fuente seleccionada y reportes retenidos.

Prueba de navegador Edge con perfil aislado: preparación/configuración, propuesta sin concesión, borrador con dificultades, referencia, devolución/corrección, validación, cierre, solicitud de reapertura y cálculo100%. Escritorio1440 y móvil390px sin desbordamiento horizontal. Se cerraron exclusivamente navegador, backend7072 y Vite5186 propios; no se intervino5173.

## Calidad

- **1148/1148 pruebas de regresión integral aprobadas.** Último grupo dirigido:14/14 (nueve de cálculo/fuentes/dificultades/HTTP y cinco de seguridad/artefactos); se solapan y no se suman. También se rechaza el aporte de una fuente cuyos pesos de meta no suman100%.
- Contratos, fronteras, TypeScript y compilaciones API/React correctos. Se conserva el aviso Vite del chunk principal557kB; no es un error de compilación.
- Verificador de artefactos0003: PREPARED_NOT_APPLIED, cinco tablas,18 entradas propuestas, cero conexiones/escrituras. Verificador del Excel: OK y cero valores institucionales copiados.
- Pruebas de fórmula: cero, null/sin programación, reporte ausente, negativos sin regla, sobrecumplimiento general frente al tope Excel, exactitud decimal y límites20/70/80/100.
- Metas compartidas: dos dependencias/reportes preservados, meta contabilizada una vez, elección20% u80% según fuente (sin promedio50%), rechazo por fuente no autorizada/duplicada y catálogos con más de cuatro líneas.
- Dificultades: separación de narrativa, creación/edición/replay, versión, historia y rollback sin escrituras parciales; recuperación SQL simulada independiente. No se utilizaron datos reales ni SQL funcional.

## Cronograma obligatorio actualizado

| Jornada | Estado/prioridad |
|---|---|
| Viernes11/12 | Base intensiva y cambios parciales de nuevas respuestas; no se atribuye a esa jornada la validación concluida el14. |
| Sábado12 y domingo13 | **No laborables. Sin tareas programadas.** |
| Lunes14, jornada actual | Código de este alcance completado y probado; prioridad de integración institucional sujeta a autorizaciones/datos. Candidata demostrable en laboratorio disponible. |
| Martes15 | Pruebas integrales del entorno autorizado, estabilización, ensayo y preparación de entrega. No se reserva código independiente ya realizable para ese día. |
| Miércoles16 | Entrega institucional mantenida. La integración real no se declara validada si sus condiciones siguen pendientes. |

## Una sola lista de decisiones/autorizaciones pendientes

1. Ensayo aislado de0003 con administrador existente, base nueva de identidad comprobada y limpieza revisada; después, autorización específica para aplicación a pai_poc_dev y únicamente los permisos nuevos faltantes18(+2 opcionales), con verificador/huella versionados. Proteger estado0001+0002 reutilizando respaldo posterior recuperable si existe; autorizar uno actualizado solo si falta. No ejecutar recuperaciones destructivas automáticas.
2. Aprobar contenido/IDs del catálogo institucional2027 y vínculos/asignaciones funcionales concretos usuario–rol–fichas–vigencia; no confundirlos con la cuenta SQL PAIPOC_Test. La estructura de plantilla y los roles generales ya están respondidos. No se crearon datos institucionales ni se asignaron privilegios.
3. Confirmar extremos provisionales, fórmula de múltiples fuentes/línea/institución/acumulado y medición del indicador de meta; resolver tope general frente a Excel/sobrecumplimiento visual y tono fucsia oficial. No se solicita de nuevo la fórmula general confirmada.
4. Configuración y acceso documental SharePoint, proveedor de token Graph y autorización separada para cargas reales/política de envío. Adaptador y pruebas aisladas anteriores se conservan; envío permanece deshabilitado.

Sin SQL real, permisos, Entra, despliegue ni publicación en esta intervención. Se preservan rama feature/arquitectura-persistencia-pai y HEAD58fe2ac351c15c9be57332e52a7093d63793c1bb. Cierre:101 archivos pendientes preservados, cero staged, diff check correcto y sin secretos literales o archivos locales/generados detectados en los pendientes. Las capturas, perfiles y logs de prueba quedan ignorados. No se eliminaron cambios existentes.
