# Plan intensivo — resultado consolidado

11 de diciembre de 2026. Rama `feature/arquitectura-persistencia-pai`, HEAD `58fe2ac351c15c9be57332e52a7093d63793c1bb`. Se preservaron los cambios previos. Sin staging, commit, push ni despliegue.

## Integración real comprobada

**B11 resuelto.** El destinatario original era un rol vacío; se corrigió mediante autorización explícita a ocho concesiones directas para PAIPOC_Test, sin incorporarlo a roles. Cuatro SELECT, tres INSERT y UPDATE únicamente de OutcomeProgressJson. Se comprobaron los ocho permisos efectivos y ausencia de elevación/DDL/DELETE. R1 y los verificadores históricos permanecen intactos. [R2 y huellas](security/progress-runtime/r2/README.md).

El usuario ejecutó la comprobación desde Windows PAIPOC_Test real: `PROGRESS_READ_ONLY`, `adapter=SqlUnitOfWork`, `progressEnabled=true`, `goalRows=0`, `evidenceRows=0`, `submissionFound=false`, `restrictedSqlIdentityVerified=true`, `writes=0`. Es evidencia de repositorios SQL de lectura y capacidad compatible, no de una escritura nueva ni de envío.

La composición sql-local comprueba esquema y permisos dentro de cada transacción. No hay fallback a memoria. PAIPOC/pai_poc_dev conserva 0001+0002, catálogo7095e48df8901255e71c2a2704359b3e049f55d3a48a7707b99b2a670f138ac9 y doce tablas vacías; las operaciones SQL de esta intervención fueron inspección y DCL autorizado, no DML funcional. No se repitieron B9, migración0002, respaldos ni restauraciones. No se alteró configuración del motor, Entra ni Windows.

## Funcionalidad implementada y utilizable

Se reutilizan los seis módulos, ReportService, ProgressService, autorización por ficha, repositorios, UnitOfWork y editor existentes. No se crea un módulo Ficha de reporte.

| Módulo | Resultado | Entorno |
|---|---|---|
| Actividades y metas | Formulación por ficha/vigencia2027–2036: línea, iniciativa, compromiso, responsables propuestos, múltiples metas, indicador/unidad, producto esperado, pesos exactos por meta, cuatro cantidades y cierres UTC | React + HTTP local + memoria |
| Administración acotada | Crear/editar actividades con versión, motivo, idempotencia e historial; configuración solo Planeación | Laboratorio con perfiles ficticios explícitos; no cambia asignaciones ni dependencias institucionales |
| Registro de avances | Programación→borrador→consulta→edición; exige trimestre vigente/programado, ventana abierta y pesos completos; conserva decimales exactos | Servicios existentes + memoria; escrituras institucionales continúan bloqueadas |
| Evidencias | Declaración por actividad o meta vinculada; pertenencia, versión y metadatos; consulta del mismo reporte | Referencia declarada, nunca archivo verificado |
| Seguimiento | Observación, devolución, corrección real del borrador, retorno a revisión, validación separada actividad/meta, socialización, cierre y solicitud justificada de reapertura | Caso sintético explícito que comienza Enviado; no ejecuta envío ni acredita archivos |
| Dashboard | Conteos de actividades programadas/reportadas/pendientes, referencias, devoluciones y estados por ficha/periodo; línea formulada | Sin fórmula de cumplimiento ni semáforo inventado; archivos verificados no disponible |
| Carga inicial | Vista previa JSON: duplicados, registros inválidos y excepciones sin justificación | No importa ni define plantilla institucional definitiva |

Se incorporaron las trece respuestas recuperadas; [PAI-009](../docs/02-requisitos/PAI-009_Decisiones_Complementarias.md) distingue reglas resueltas de precisiones pendientes. Sistemas no recibe facultad de validación. La corrección requiere un cambio real de versión del borrador devuelto. Reapertura efectiva, modificaciones retroactivas y excepciones T4 siguen bloqueadas; no se inventan vencimientos automáticos.

## Arranque y recorrido reproducible, 5–10 minutos

Dos terminales en la raíz:

```powershell
npm --prefix api run demo:http
```

```powershell
npm run demo:ui
```

Abrir `http://127.0.0.1:5186/demo.html`. Backend únicamente loopback7072. El banner indica laboratorio, memoria y ausencia de sesión institucional; no introducir datos reales. La fecha del doble es 15/03/2027, independiente del reloj real.

1. En Actividades y metas, revisar valores sintéticos, guardar formulación y abrir Registrar avance en2027-Q1. Ajustar pesos hasta100% exacto por meta si se añaden actividades/metas.
2. Guardar cantidad y narración; consultar y editar el borrador. Asociar una referencia por actividad o meta: no equivale a subir/verificar archivo.
3. En Seguimiento, cargar explícitamente el caso sintético de revisión. Planeación inicia revisión y devuelve con observación.
4. Corregir desde Registro de avances y guardar. En Seguimiento seleccionar gestor y presentar corrección.
5. Con perfil Planeación validar actividad y meta por separado, registrar socialización y cerrar. Con líder solicitar reapertura de la meta: se conserva el estado cerrado.
6. En Dashboard consultar indicadores operativos2027-Q1. Revisar historial y ausencia de fórmulas/archivos verificados inventados.

Los perfiles del laboratorio son dobles, no autenticación Entra. Sus rutas `/demo-api/planning/...` no se registran en Azure Functions y rechazan Bearer; no alteran el cliente institucional GET. El acceso institucional sigue utilizando exclusivamente Entra y autorización servidor. No se solicitó un nuevo inicio Microsoft para esta comprobación.

## Preparación SQL/documental, sin activar

[0003_planning_review](migrations/0003_planning_review/README.md) prepara tres tablas y hashes. SqlFormulationRepository conserva CAS, parámetros, historial y ledger; no está conectado a la composición SQL institucional. La FK de revisión exige ReportSubmissions y rechaza origen synthetic-review. Propuesta revisada estáticamente y con dobles; no aplicada ni ensayada contra SQL real. Antes de activarla deben revisarse vínculos ActivityGoals y autorizarse permisos específicos; los ocho B11 no se amplían por inferencia.

SharePointEvidenceVerifier y DocumentVersionReader preparan el límite confiable: sitio/biblioteca autorizados, archivo existente, actor/reporte, versión inmutable, tipo/tamaño y SHA-256 obtenido de bytes. Rechazan eTag como sustituto de digest, biblioteca ajena o falta de autorización. Solo probados con dobles. No existe cliente Graph configurado, credencial creada ni proveedor activado.

Falta concretar sitio, biblioteca, identificadores de objetos/versiones, política de acceso, tipos/tamaños, metadatos y retención; autorizar por separado los permisos documentales mínimos. No crear recursos ni consentimientos automáticamente. Sin proveedor/política completos, el envío institucional continúa denegado.

## Calidad y correcciones

- **1.123/1.123 pruebas API aprobadas**, incluidas regresión React/modelos existentes, autorización, SQL con dobles, concurrencia, rollback, aislamiento y sanitización. Se ejecutó la suite integral al cerrar el conjunto y se confirmó nuevamente tras corregir sus fallos, sin repetir ensayos SQL reales.
- Diez pruebas de flujo de formulación/revisión, cinco de seguridad/preparación; están incluidas en1123, no se suman. Las45 pruebas dirigidas de correcciones también se solapan.
- TypeScript, contratos, fronteras y compilaciones API/React satisfactorios. Vite conserva aviso de chunk principal557kB; no es error de compilación.
- Navegador Edge real, perfil desechable propio, React y HTTP en memoria: formulación, borrador, referencia, devolución/corrección, validación doble, socialización/cierre, solicitud de reapertura e indicadores. Capturas locales ignoradas en `.test-tmp/intensive-browser`; escritorio1440px y móvil390px sin desbordamiento horizontal. No equivale a autenticación institucional ni persistencia SQL de ese recorrido.
- Se corrigió el lote DCL antes de concesiones (SQL102); expectativas antiguas de pruebas para ActivityRepository/auditoría; diagnóstico esperado de error sanitizado; selector de evidencia accedía a reporte nulo; importación preliminar con filas nulas/tipos inválidos; y mensaje obsoleto de0002 pendiente en la demo.
- `git diff --check` correcto. Inspección de archivos pendientes sin tokens literales, claves privadas, SAS ni archivos locales/generados detectados. Los logs, capturas, perfil de navegador, compilados y documentos institucionales fuente quedan ignorados. Sin valores privados de identidad conservados.
- Cerrados únicamente navegador, Vite5186 y backend7072 iniciados para estas pruebas. No se intervino Vite institucional5173 ni otras aplicaciones.

## Pendientes y viabilidad

La candidata del lunes14 es viable como demostración funcional delimitada en memoria y lectura SQL de progreso comprobada. No se declara candidata institucional completa con envío, revisiones SQL o archivos verificados. Para ello faltan autorización/ensayo de0003 y composición/permisos propios, mapeo confiable de roles y proveedor SharePoint, además de plantilla2027, fórmulas/semáforos, retroactividad/T4, reasignación y retención. Crear nuevas fichas/dependencias y administrar asignaciones institucionales no quedó habilitado: se conservan entidades y controles existentes.

Próxima implementación: conectar formulación/revisión a SQL únicamente después de aprobar0003, probar vínculos y rol institucional; en paralelo concretar lector documental. Mantener el envío denegado hasta satisfacer ambos contratos. No requiere repetir B9 ni respaldos ya validados.

**Git:**75 archivos modificados/nuevos, incluyendo los pendientes anteriores y esta consolidación; cero staged. No se ejecutó commit/push/merge/despliegue. Las migraciones históricas SQL/manifiestos no se modificaron. Toda publicación futura requiere autorización.
