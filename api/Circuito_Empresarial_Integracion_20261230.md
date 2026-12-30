# Circuito institucional — integración técnica empresarial

Fecha: 30/12/2026. Línea base: `5695f119c291c83b53dd551cb1424ffaeacbd8e6`. Rama exclusiva: `feature/arquitectura-persistencia-pai`.

## Dictamen

**Integración de código preparada y verificada con dobles; circuito institucional real deshabilitado.** Se implementaron persistencia SQL, puente a repositorios existentes, autoridad por identidad Entra, verificación/registro documental, composición con guardas de rutas históricas y un panel de interfaz compartido e integrado. No se conectó con SQL Server, Microsoft, Graph o SharePoint reales; no se aplicaron migraciones ni permisos, no se reiniciaron servicios institucionales y no se extendió la ventana autorizada.

**La aceptación sobre motor SQL sigue bloqueada:** el inventario local solo identificó `MSSQL$PAIPOC`; no se identificó una instancia desechable independiente autorizada. No se utilizó pai_poc_dev como sustituto. Instalación real, restauración, planes, bloqueos y permisos efectivos no están validados y no se presentan como resultados aprobados.

C002-M01 real, sus once reportes, evidencia y 55 % se preservan por no intervención; no se repitió su aceptación. El cálculo existente se conserva y su regresión utiliza exclusivamente datos sintéticos. El ámbito real sigue venciendo el 30/12/2026 a las 18:00 Colombia.

## Arquitectura resultante

```mermaid
flowchart LR
    UI[Seguimiento institucional · panel compartido] --> B[Transporte Bearer existente]
    B --> C[Composición integrada preparada]
    C --> E[Validador Entra existente]
    C --> G[Precondiciones de activación y autoridad SQL]
    C --> D[QuarterlyCircuitService · mismo motor]
    D --> U[SqlCircuitUnitOfWork]
    U --> S[SqlCircuitSource · repositorios históricos]
    U --> N[Ocho tablas propuestas de pai_circuit]
    D --> V[CircuitSharePointVerifier]
    V --> R[Registro SQL de recibos y pertenencia]
    V --> P[EvidenceVerifier institucional existente]
    C --> L[Composición histórica con trabajo SQL protegido]
    T[Simulación aislada] --> D
```

No hay un segundo motor de estados ni nuevas fórmulas. `QuarterlyCircuitService` y las políticas son comunes; cambian los adaptadores y la composición. La interfaz se extrajo a `src/features/circuit/QuarterlyCircuitWorkspace.tsx`, reutilizada por la simulación y por `InstitutionalCircuitPanel`. El selector sintético y su autenticador permanecen exclusivamente en el arnés de simulación/pruebas.

La fábrica de inspección `createInstitutionalCircuit` permanece deshabilitada y no acepta activar un host independiente. La entrada futura es `createCircuitIntegratedApplication`, que entrega obligatoriamente un `SqlUnitOfWork` protegido a la composición anterior. No está registrada en Functions ni en el host institucional actual. La fábrica SQL existente se reutiliza sin modificar destino, identidad, controlador, cifrado, tiempos de espera ni guardas locales.

## Persistencia SQL implementada

`SqlCircuitUnitOfWork` particiona por ficha/trimestre. Abre una transacción serializable lectora, carga fuente/historia y la termina antes del callback del dominio y del I/O documental. Si hay mutación, abre una transacción corta de confirmación, bloquea la clave de la cabecera y revalida fuente, revisiones, autorizaciones y datos originales antes de escribir. No reejecuta callbacks automáticamente.

La confirmación incluye cabecera, cambios de avance/dificultades/declaraciones mediante los repositorios existentes, entregas nuevas, política si corresponde, auditoría y recibo. Las consultas usan parámetros; cantidades, pesos y presupuesto conservan sus representaciones exactas. Las fuentes incluyen su rowversion SQL; la revisión optimista del agregado es independiente del borrador técnico. Se conservan declaraciones históricas al reemplazar evidencia, sin DELETE.

Un commit ambiguo conserva su categoría de infraestructura y se recupera por recibo. Una modificación concurrente o cambio de autorización produce rechazo; los errores funcionales sobreviven al rollback sin ocultar fallos de conexión o commit. Las lecturas no confirman mutaciones.

La auditoría se reforzó para preservar comando validado, actividad legible y socialización —responsable, fecha, soporte y comprobación—, además de validaciones anteriores cuando un reenvío o reapertura sustituye el estado de trabajo. Las entregas y eventos anteriores permanecen inmutables. Los detalles se retiran al devolver eventos a un perfil de actividad parcial.

## Migración 0005

Se revisó la propuesta inicial y se redujo de **quince a ocho tablas**. Las proyecciones normalizadas de actividades, pruebas, observaciones, correcciones y socialización se reúnen en documentos tipados del agregado, entregas y eventos; se mantienen relaciones relacionales para ficha, usuario, política, cabecera, evento y recibo.

La definición v2 propone ocho tablas, doce FK, 26 checks, nueve triggers y catorce índices. Cabecera única por ficha/periodo, entrega única por informe/número, recibo único, revisión optimista y rechazo de UPDATE/DELETE sobre historia. La entrega referencia la política y su fuente histórica; el adaptador verifica huella y contenido de política al recuperar.

Se prepararon DDL con huella reproducible, verificación, detección de instalación parcial, reejecución controlada, respaldo de sandbox y permisos mínimos. **Son archivos propuestos y comprobaciones estructurales; no compilación ni ensayo de SQL Server.** Las migraciones 0001–0004 no se modificaron ni se registró 0005 como aplicada.

[Modelo, decisión por tabla y scripts](migration-proposals/0005_quarterly_circuit/README.md). Los scripts rechazan pai_poc_dev y la instancia PAIPOC para el ensayo; una futura migración institucional requerirá autorización y procedimiento específicos.

## Entra, perfiles y activación

Se reutiliza `IdentityValidator` y el validador Entra existente. Las pruebas usan JWT firmados con claves efímeras locales, no Microsoft real. Tenant, object ID, issuer, audiencia, cliente, scope y expiración se verifican; correo y claims de rol no sustituyen la asignación funcional SQL.

`SqlCircuitAuthority` relaciona los usuarios habilitados con la matriz exacta aprobada, manteniendo precisión de milisegundos y sin depender del orden de las filas. Comprueba ventanas individuales/globales, ficha, año, trimestre, capacidades, matriz y política con huellas coincidentes. Una asignación parcial no concede poderes consolidados por inferencia. El contexto de navegador para intentos ambiguos queda separado por identidad.

La activación requiere composición aprobada, esquema/huella compatibles, permisos mínimos sin privilegios excesivos, auditoría, proveedor documental, aprobación durable, política ratificada, identidades y ventanas vigentes. No basta una variable frontend, un manifiesto parcial ni un token con rol autodeclarado. El runtime no puede insertar aprobaciones de activación. Los cambios de política empresarial siguen sujetos a ratificación y relevo controlado; la configuración ordinaria de la simulación no puede reemplazar una política institucional ratificada.

## Documentos y versiones

`CircuitSharePointVerifier` reutiliza `EvidenceVerifier`/`SharePointEvidenceVerifier`. `SqlCircuitDocumentRegistry` resuelve recibos desde SQL, verifica usuario actual, fuente, ficha, periodo, actividad/meta y propósito —actividad o socialización—, y conserva la autoría original del recibo sin convertirla en autorización del lector.

Se comparan referencia, identificador, nombre, tamaño, tipo, versión, SHA-256 y huella del recibo. Un documento modificado, eliminado, inaccesible, ajeno o con comprobación inconsistente se rechaza; no aparece una versión alternativa ni contenido inventado. El snapshot conserva exactamente la versión presentada, no el archivo actual por inferencia. La verificación documental no mantiene abierta una transacción SQL.

**Alcance del host preparado:** la comprobación y asociación de una referencia registrada están implementadas; carga de bytes, vista de contenido y preparación de soporte no se anuncian como disponibles en el panel empresarial sin el transporte aprobado correspondiente. Las rutas antiguas de carga de un ámbito incorporado quedan bloqueadas antes de diario o Graph. Completar/aceptar ese enlace de transporte en el host, con los proveedores existentes, es un requisito explícito previo a la activación; no se debe reabrir el escritor antiguo para sortearlo. La simulación conserva su proveedor de documentos de prueba.

No se amplían Sites.Selected, bibliotecas, mapeos de actividad, consentimientos ni permisos Entra/Graph.

## Rutas históricas protegidas

[Inventario](migration-proposals/0005_quarterly_circuit/legacy-endpoints.csv). La protección actúa dentro de la misma sesión/transacción y también al inicio de la preparación documental:

- Crear o actualizar avances, cantidades, logros y dificultades: `assertPlannedWrite`, repositorios de reportes y detalles.
- Asociar evidencia o usar el envío técnico antiguo: guarda temprana del servicio y guarda del repositorio.
- Cargar o recuperar un archivo: `ReportDocumentAccess.requireScope` rechaza antes de escribir el intento o invocar el proveedor.
- Cambiar catálogo, actividades, programación, portfolio o revisión por rutas antiguas: guardas por ficha/año o reporte en el contexto SQL.

Los ámbitos incorporados deben utilizar el agregado incluso cuando un campo corregible esté autorizado: permitir una escritura directa omitiría su revisión y auditoría. La corrección autorizada sí está disponible mediante el circuito. La protección de historia no desaparece al vencer o deshabilitar una incorporación.

Mientras el host actual no selecciona esta composición y no existe incorporación, se mantiene su comportamiento aprobado. En un futuro relevo es obligatorio retirar escritores antiguos no protegidos; no se afirma haber certificado exclusividad de procesos o clientes SQL mediante un doble.

## Interfaz preparada

El panel se integra en Seguimiento conservando ficha, dependencia y periodo. La sesión solo publica contextos habilitados tras comprobar autoridad; sin esa confirmación no se muestran acciones. Los formularios históricos de un ámbito incorporado quedan de consulta y remiten al informe trimestral. No se muestran perfiles sintéticos ni UUID como campos de usuario.

La revisión de navegador completó los siete estados, devolución limitada, corrección, dos entregas, validación individual/consolidada, socialización, cierre, historial, líder parcial y anchos 320/390/768. Se verificó que no hay main anidado ni título principal duplicado. El estado del proceso sigue separado del cumplimiento; el Dashboard existente conserva su fórmula y la regresión del 55 %.

Las capturas corresponden a un arnés explícito en 5196, con JWT de prueba, adaptador SQL sobre doble y documentos sintéticos. El arnés se cerró al finalizar; **no es la aplicación institucional activa ni un nuevo acceso habilitado**. La simulación anterior conserva 5195/7086 y el entorno institucional 5173/7072, sin reinicios o reemplazos de su backend.

## Verificación y rendimiento

Resultado final y capturas: [verificación](../docs/circuito/20261230-empresarial/verificacion.json) y [galería](../docs/circuito/20261230-empresarial/galeria.html). Resultado final: **1.475/1.475 pruebas**, incluidas 70 pruebas focalizadas nuevas. TypeScript, contratos, fronteras arquitectónicas y compilaciones: aprobados.

Las pruebas nuevas incluyen protocolo SQL, rollback parcial, commit ambiguo, concurrencia, entrega alterada, auditoría tras reapertura, precisión decimal/UTC, fuente histórica, permisos/activación incompletos, JWT ajenos/vencidos, roles no inferidos, ámbito parcial, recibos alterados y rechazo temprano de cargas antiguas sin I/O externo. Fronteras, contratos, TypeScript y compilaciones se ejecutan fuera de los artefactos activos.

Medición de protocolo, **no rendimiento SQL Server**: diez cambios sintéticos, 160 sentencias del doble —dieciséis por operación, excluyendo consultas reales del puente de fuente—; el puente carga dos o doscientas actividades en cinco consultas agrupadas sin documentos y una consulta adicional agrupada para recibos. Se añadió paginación de cabeceras por clave. No se midieron planes, bloqueos, restauración, grants, índices físicos ni memoria del motor.

El puerto procesa un agregado por partición; impone límites de actividades, evidencias e historia/volumen para fallar antes de exceder el conjunto legible. No trunca ni elimina historia. Antes de uso amplio se requiere ensayo de volumen y paginación histórica con SQL real; estos límites no se presentan como una regla funcional de devoluciones de Planeación.

Windows llegó a unos 521 MiB libres durante la revisión. Se cerró exclusivamente el servidor temporal propio; no se cerraron aplicaciones ajenas ni se reinició SQL. La medición aislada posterior observó memoria recuperada, sin atribuir causalidad única ni afirmar resuelta la intermitencia histórica. No se cambiaron timeouts ni configuración del motor.

## Requisitos exactos antes de aceptación institucional

1. Instancia SQL desechable independiente y autorizada; baseline 0004 sintética; respaldo/restauración/CHECKDB y ensayo completo de 0005 v2.
2. Permisos efectivos mínimos y operaciones denegadas comprobados con principal restringido; revisar visibilidad de metadatos y permisos históricos reutilizados.
3. Ratificación de Planeación de política, versión, alcances y controles, con referencia y aprobador.
4. Nueva matriz privada y ventana expresamente autorizadas; no reutilizar ni extender la autorización vencible del 30/12.
5. Enlace de transporte documental del host para las capacidades que se pretendan ofrecer, con registro exacto de recibos, recuperación sin segunda carga y soporte por propósito cuando sea requerido.
6. Inventario y retiro de escritores no protegidos, composición integrada, pruebas de entorno y reversión que mantenga las guardas.
7. Aceptación gradual y observabilidad de SQL/Graph reales **solo después de esa autorización**. El éxito de dobles no sustituye esta etapa.

[Procedimiento de activación y reversión](Circuito_Empresarial_Activacion_y_Reversion.md). La planificación ejecutable es `node api/scripts/circuit-enterprise/prepare-release.mjs --plan-only`; no conecta ni activa.

## Publicación y recuperación de código

Implementación publicada exclusivamente en `feature/arquitectura-persistencia-pai`: [`7686ce1de67d3dcf030c8cdc6e5b4fcb35ae32a8`](https://github.com/edaro677/pai-digital/commit/7686ce1de67d3dcf030c8cdc6e5b4fcb35ae32a8). Hash remoto comprobado con `git ls-remote`; coincide con el commit local. Son 73 archivos revisados: código, pruebas, propuesta de migración, documentación y capturas sintéticas. No hubo merge, force push ni despliegue. Una nota documental posterior registra este hash sin cambiar el código probado.

Respaldo recuperable y protegido: `D:/PAI/backups/pai-consolidation-20261229T182637Z-2f0434bf/enterprise-circuit-20261230`. `manifest.json` contiene rutas relativas y SHA-256 de antes/después, con carpetas `before` y `after`; su integridad se comprobó antes de transferir. La subcarpeta `publication` conserva las notas de cierre. [Manifiesto público de código](../docs/seguimiento/Circuito_Empresarial_20261230_Publicacion.json), sin configuración privada. No se incluyeron secretos, tokens, matrices, archivos Word, perfiles de navegador, logs o compilados.

`git diff --check` y la comprobación de que el índice coincide con las fuentes validadas pasaron. Se verificaron los mismos procesos 5173/7072 y 5195/7086; no se copiaron compilados a los hosts activos.

No hay datos, permisos o esquema institucionales que revertir por esta intervención. Para retirar código publicado se prepararía un commit de reversión revisado, sin reset/force push y sin retirar guardas de un ámbito ya incorporado. No se borran respaldos ni artefactos históricos.

## Resultado final de verificación aislada

Regresión: **1.475/1.475 pruebas aprobadas**, sin omitidas ni canceladas; 70 focalizadas nuevas. Pasaron los diez controles de compilación/tipos/contratos/fronteras y regresión. Navegador: **15 comprobaciones aprobadas**, siete capturas; anchos 320, 390 y 768 sin desbordamiento. La captura móvil final corresponde a 390 px. Se detuvo únicamente el arnés propio 5196 al terminar; 5173/7072 y la demostración existente no fueron reiniciados.

[Resultados JSON](../docs/circuito/20261230-empresarial/verificacion.json), [galería](../docs/circuito/20261230-empresarial/galeria.html), [matriz precisa de permisos](migration-proposals/0005_quarterly_circuit/Permisos_Propuestos.md). Las 1.475 pruebas son automatizadas con aislamiento, no una validación SQL Server real.
