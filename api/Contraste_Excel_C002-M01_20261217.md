# Contraste de fórmulas Excel — C002-M01

17/12/2026. Resultado para socializar con Planeación. Fuente: las expresiones T8, U8:X8 e Y8 y el caso C002-M01 suministrados directamente por el responsable en esta conversación. No se reabrió el Excel ni se atribuye esta comprobación a una ejecución de Microsoft Excel. Se contrastaron las funciones actuales con una referencia numérica independiente para entradas finitas y válidas.

**Resultado: la comparación Excel implementada reproduce los aportes 30 %, 15 %, 10 % y 0 %, y su suma 55 %.** No se cambió ninguna regla de negocio. No se accedió a SQL, Graph, identidades, asignaciones o configuración del piloto. Las 30 filas no fueron consultadas ni modificadas por este contraste. No se reinició la API.

## Equivalencia de columnas y unidades

| Excel suministrado | PAI Digital | Equivalencia / diferencia |
|---|---|---|
| H8: peso, por ejemplo 40 % almacenado como 0,4 | `weight` / `weightPercent`, texto decimal `40` | La API conserva puntos porcentuales; convierte correctamente la escala en el aporte. No se debe enviar `0.4` para representar peso 40 %. |
| I8:L8: cantidades programadas T1–T4 | `scheduled.quarters[0..3]`; `null` significa no programado | El vacío Excel excluye ese trimestre del promedio; en PAI se representa por `null`, no por cero ni cadena vacía. |
| P8:S8: cantidades alcanzadas T1–T4 | Reporte de actividad/periodo, `report?.quantity ?? null` | El modelo distingue ausencia de reporte/cantidad de un cero registrado; la comparación Excel convierte la ausencia en cero solo si existe programación. |
| T8 = SUMA(P8:S8) | No hay campo equivalente de suma anual de cantidades en el contrato de cumplimiento consultado | `sumExact` permite sumas exactas, pero no está conectado a una salida T8 en este recorrido. T8 no participa en las fórmulas U8:Y8 suministradas. No confundir suma de cantidades con porcentaje anual. |
| U8:X8: SI(programado vacío; vacío; SI.ERROR(MIN(alcanzado/programado;1);0)) | `activityCompliance(...).excel` | Coincide para entradas numéricas válidas: no programado → `null`; programado sin reporte → 0 %; división por cero → 0 %; tope superior 100 %. Excel almacena razones 0–1; la API presenta porcentajes 0–100. |
| Y8: SI.ERROR(SI(PROMEDIO(U8:X8)/PROMEDIO(U8:X8);PROMEDIO(U8:X8)*H8;0);0) | `excelAnnual(...).value` | Promedio aritmético de los trimestres programados, incluidos los futuros programados, por el peso. Si el promedio es cero, el cociente 0/0 se convierte en cero por SI.ERROR; sin valores numéricos también resulta cero. No es un promedio acumulado hasta el trimestre seleccionado. |
| Suma de aportes Y de las cuatro actividades | `excelGoalAnnual(...).value` mediante `sumExact` | Devuelve 55 % en C002-M01. Añade validaciones de pesos y calidad de programación que no aparecen en Y8; ver diferencias. No calcula por inferencia el indicador de resultado de meta, línea o institución. |

## Caso de referencia C002-M01

Los trimestres vacíos se modelaron como programación `null`. Para verificar las razones 100 % se usaron cantidades de referencia programado=1/alcanzado=1, sin reconstruir las cantidades originales del Excel. Los 0 % programados se probaron tanto con reporte ausente como con cantidad explícita cero.

| Actividad | Peso | T1 | T2 | T3 | T4 | Trimestres incluidos | Promedio | Aporte Excel / PAI |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 1 | 40 % | 100 % | 100 % | 100 % | 0 % | 4 | 75 % | 30 % / 30 % |
| 2 | 20 % | 100 % | 100 % | 100 % | 0 % | 4 | 75 % | 15 % / 15 % |
| 3 | 20 % | vacío | vacío | 100 % | 0 % | 2 | 50 % | 10 % / 10 % |
| 4 | 20 % | vacío | vacío | vacío | 0 % | 1 | 0 % | 0 % / 0 % |
| **Total** | **100 %** | | | | | | | **55 % / 55 %** |

Se suman los cuatro aportes; no se vuelve a promediarlos ni se aplica el peso dos veces. No se elimina T4 del denominador por no tener reporte si sí está programado.

## Diferencias que deben mantenerse explícitas

| Situación | Comparación Excel | Modelo general / validaciones actuales |
|---|---|---|
| Trimestre sin programación | Excluido del promedio | Excluido del aporte trimestral; no implica ausencia de avance en otros periodos. |
| Programación positiva y reporte/cantidad ausente | 0 % y permanece en el promedio | `SIN_REPORTE`; razón y aporte general `null`. El aporte general de la fuente es `null` si alguna actividad programada no es calculable. |
| Programación positiva y reporte con cantidad 0 | 0 % | Aporte calculable 0 %. Cero reportado y ausencia no son equivalentes en el general. |
| Sobrecumplimiento: programado 2, alcanzado 3, peso 40 % | Trimestral 100 %; si ese es el único trimestre, aporte anual 40 % | Razón 150 %, aporte general 60 %; no se aplica un tope nuevo. |
| T4 ausente en las cuatro actividades de referencia | Anual Excel 55 % | General de T4 «No calculable». Si las cuatro cantidades T4 se registraran como cero, general T4 sería 0 % y anual Excel seguiría 55 %. Solo probado con dobles, no guardar estos cambios en el piloto. |
| Programación cero | Fila: 0 % por SI.ERROR | General no calculable; fila Excel anual produce cero, pero `excelGoalAnnual` rechaza consolidar si detecta división por cero. |
| Una actividad sin ningún trimestre programado | Y8 devuelve cero | `excelAnnual` devuelve cero; la consolidación de meta rechaza `SIN_PROGRAMACION_ANUAL...` en lugar de asumir calidad suficiente. |
| Pesos no suman 100 % | Y8 no verifica la suma de pesos | Consolidación de meta no calculable (`PESOS_META_DISTINTOS_100`). |
| Valores negativos o no numéricos | MIN solo impone tope superior, no mínimo cero; SI.ERROR cubre errores | La entrada inválida se rechaza, el general negativo no se calcula y la consolidación rechaza negativos. No se añadió regla de negocio para aceptarlos. |

Por tanto, el rótulo general «No calculable» no demuestra que la comparación Excel esté mal: puede referirse a otro periodo/modelo y conservar deliberadamente la distinción entre ausencia y cero. Tampoco debe presentarse el 55 % como indicador de resultado de meta o acumulado oficial al corte sin ratificación de ese significado.

## Archivos y funciones responsables

- `api/src/domain/compliance.ts`: `activityCompliance` (general y Excel trimestral), `excelAnnual` (Y), `excelGoalAnnual` (suma de aportes con validaciones), `sumExact` (suma racional exacta). Usa `bigint`; la presentación puede abreviarse a doce decimales sin perder la fracción interna.
- `api/src/application/planning/portfolio.ts`: `PortfolioService.summary` recupera cuatro reportes por actividad, conserva `null` si no existe cantidad, calcula ambos modelos y selecciona la fuente única aprobada. No suma fuentes compartidas por inferencia.
- `src/features/planning-workspace/CompliancePanel.tsx`: muestra «Aporte ponderado de actividades de la fuente» por separado de «Consolidación anual ponderada de actividades · patrón Excel2026» y las columnas trimestrales/anuales de comparación.
- `api/tests/excel-c002-m01-contrast.test.mjs`: once pruebas nuevas del caso proporcionado, límites y consulta del servicio con repositorios de lectura dobles. No importa controladores SQL ni realiza HTTP.
- `api/tests/compliance-portfolio.test.mjs`: pruebas históricas de aritmética exacta, programación, semáforos y fuentes compartidas; revisadas como antecedente, sin repetir la suite integral.

## Ejecución aislada y alcance

Compilación TypeScript actual en `api/.test-tmp/excel-formula-contrast`, fuera del build que utiliza la API del piloto. **11/11 pruebas aprobadas.** La prueba del servicio usa datos de referencia en objetos y métodos de lectura dobles; no representa una prueba institucional real nueva. Se comprobaron la suma 55, cuatro aportes, exclusión de vacíos, ausencia frente a cero, tope por trimestre antes del promedio, T como suma distinta, programación cero, año sin programación, pesos incompletos y coexistencia Excel/general.

Comandos desde la raíz del repositorio:

```powershell
& 'D:/PAI/tools/pai-local-24.22.0-4.16.0/node.exe' api/node_modules/typescript/bin/tsc -p api/tsconfig.json --outDir api/.test-tmp/excel-formula-contrast
if ($LASTEXITCODE -ne 0) { throw 'ISOLATED_COMPILE_FAILED' }
$env:PAI_FORMULA_CONTRAST_ISOLATED='1'
try {
    & 'D:/PAI/tools/pai-local-24.22.0-4.16.0/node.exe' --test api/tests/excel-c002-m01-contrast.test.mjs
    if ($LASTEXITCODE -ne 0) { throw 'CONTRAST_FAILED' }
} finally {
    Remove-Item Env:PAI_FORMULA_CONTRAST_ISOLATED
}
```

No cambios en fuentes de aplicación, fórmulas, migraciones, permisos, datos, evidencias ni ventanas. Solo se añadieron pruebas y este contraste y se actualizó continuidad; sin commit, push o despliegue. Recomendación para Planeación: ratificar por separado cuál salida se denominará cumplimiento oficial y si se conservarán las validaciones adicionales de calidad de datos; no cambiar esas decisiones antes de la presentación.
