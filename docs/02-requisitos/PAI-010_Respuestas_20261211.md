# PAI-010 — definiciones de Planeación del11/12/2026

Incorporación completada el lunes14/12/2026 tras la interrupción del11. Fuente: nuevas respuestas entregadas por el responsable del proyecto en «Incorporación de nuevas respuestas de Planeación del11 de diciembre de2026», junto con la corrección obligatoria de cronograma. No se programó trabajo para sábado12 ni domingo13. Esta decisión complementa PAI-009 y sustituye sus pendientes de estructura de plantilla y regla general de cálculo.

## Definiciones incorporadas

- PAI2027 conserva los campos de2026. Catálogo de líneas por vigencia, planes/programas/proyectos, meta e indicador, ficha/dependencia, actividades, unidad, pesos, programación flexible, logro cuantitativo/narración, dificultades y estado de referencias. Cuatro líneas son previsión inicial; el modelo y sus pruebas admiten más. Los nombres usados por la demo son sintéticos.
- Regla general confirmada: **(cantidad alcanzada/cantidad programada) × peso**. En el API el peso se expresa como porcentaje (80); en el Excel H/J se guarda como fracción (0.8). Los porcentajes calculados se presentan en escala0–100 sin convertir cantidades fuente a Number.
- Meta institucional compartida: ID estable por vigencia y fuentes exactas(fichaId,goalId). Una fuente local no puede asignarse a dos metas globales ni duplicarse. Modalidad source-only selecciona explícitamente una fuente; conserva los reportes de las demás. Modalidad pending-definition no calcula un promedio inventado.
- Semáforos centralizados: [0,20) rojo; [20,70) amarillo; [70,80) verde claro; [80,100] verde oscuro. Los límites20/70/80 se asignan al superior como convención provisional expresamente solicitada. Superiores a100 y negativos no reciben clasificación inventada. Los intervalos y la convención se conservan con versión en la configuración.
- Identidad de línea separada del cumplimiento: azul, verde, fucsia y gris. Se reutilizan azul/verde/gris disponibles en el proyecto. No se encontró un hexadecimal fucsia institucional verificable: se conserva la asignación nominal y se indica tono pendiente, sin publicar un color genérico como oficial.

## Procedencia de fórmulas

Libro inspeccionado de solo lectura: `01. Plan de Acción 2026 Consolidado V1 (6).xlsx`. SHA-256 `eeecf07a7f19557ae32901144c4a192927575bd235f796e785032eacf31173f9`. [Referencia versionada con once fórmulas y ninguna celda de datos](../../api/references/pai2026-formulas.json). Verificador reproducible: `python api/scripts/inspect-pai2026-formulas.py`. No recalcula Excel ni acepta cachés como evidencia de resultado.

| Origen | Fórmula / recuperación | Uso implementado |
|---|---|---|
| Respuesta11/12 | alcanzado/programado × peso | Aporte ponderado general, sin tope implícito. |
| Consolidado!W2:Z2 | `IF(programado="","",IFERROR(MIN(alcanzado/programado,1),0))` | Comparación trimestral observada de Excel, **sin ponderar**, con tope100. Blanco, denominador0 y ausencia de reporte permanecen distinguibles. |
| Consolidado!AA2; GTI05!Y9 | `IFERROR(IF(AVERAGE(trimestres)/AVERAGE(trimestres),AVERAGE(trimestres)*peso,0),0)` | Anual ponderado observado. Omite trimestres sin programación, incluye los programados futuros sin logro como0 según Excel. No se presenta como acumulado oficial al corte. Ejemplo sintético probado: T2=1/1, T4 programado sin reporte y peso80 produce40%. |
| Consolidado!O2 / V2 | SUM de cantidades de las cuatro columnas | Evidencia de sumas de fila; no autoriza sumar cualquier indicador no aditivo ni mezclar unidades. |
| Consolidado!AD2 | aporte anual/peso, división fuera de IFERROR | No se usa como indicador de resultado de la meta. Peso0 y variantes del libro impiden adoptarlo como regla universal. |

El libro conserva familias incompatibles documentadas en PAI-003 §3.3 (suma de ratios, razón anual, promedios parciales y referencias rotas). Las hojas ocultas por línea contienen fórmulas de fila, no una consolidación institucional única homologable. Los pivotes encontrados suman **pesos**, no acreditan porcentajes de cumplimiento de líneas/metas compartidas. Resumen suma conteos y no resuelve ese cálculo. Por eso no se fabrican promedio por línea, avance institucional ni acumulado al corte.

## Semántica y límites

`domain/compliance.ts` centraliza el cálculo con fracciones BigInt. La visualización muestra≈ cuando una presentación de doce decimales es aproximada; numerador/denominador exactos se conservan. React y SQL no duplican aritmética. Un trimestre sin programación es null, no0. Si falta el logro cuantitativo, el resultado general no se fabrica; la comparación de Excel puede mostrar0 con diagnóstico. Denominador0: general no calculable, Excel observado0. Sobrecumplimiento: la regla general no se recorta; la comparación Excel sí aplica MIN1 y el semáforo general queda pendiente por encima de100.

El aporte de actividades de la fuente seleccionada es distinto del resultado del indicador de meta, conforme a RN-06. Se muestran actividades y reportes de todas las fuentes autorizadas; la meta se cuenta una sola vez en su línea. La modalidad múltiple sin regla y los porcentajes de línea/institución permanecen no calculables, nunca0 por defecto.

Logros se conservan en Reports.Narrative y cantidad en QuantityText de0001. Dificultades se guardan aparte mediante la ampliación propuesta0003, con versión/historial y operación atómica. Las observaciones de validación de Planeación siguen en la revisión por actividad/meta y no se mezclan con esos campos.

Pendientes concretos: confirmar extremos del semáforo; resolver tope general frente a Excel y sobrecumplimiento visual; fórmula de consolidación de múltiples fuentes, línea/institución y acumulado al corte; medición explícita del indicador de meta; tono fucsia oficial. La estructura de plantilla y la regla general ya están respondidas y no se solicitan nuevamente. Catálogos/IDs institucionales y roles reales requieren aprobación de contenido y alcance, sin inventarlos ni cargarlos automáticamente.
