# Circuito trimestral — arquitectura, contratos y reglas de referencia

## Aislamiento y composición

```mermaid
flowchart LR
    U[React sintético · 5195] --> H[HTTP loopback · 7086]
    H --> I[Validador exclusivo de perfiles de prueba]
    H --> A[QuarterlyCircuitService]
    A --> D[Política tipada y agregado trimestral]
    A --> P[CircuitUnitOfWork]
    P --> J[Almacén JSON transaccional desechable]
    A --> V[Puerto de verificación documental]
    V --> F[Documentos sintéticos versionados]
    A --> C[Cálculo anual existente sin cambios]
    R[React institucional · 5173] --> S[API institucional · 7072]
    S --> Q[SQL / Entra / SharePoint existentes]
```

No existe enlace desde la composición institucional al controlador nuevo ni al validador sintético. Las pruebas invocan la composición institucional real con dobles y comprueban rechazo de las rutas nuevas sin mutación. El servidor aislado rechaza orígenes institucionales, Host ajenos, identidades ausentes y puertos 7071/7072. Vite usa configuración explícita y directorio de entorno vacío; no carga `.env.local`, matrices privadas ni tokens. El arranque no controla procesos institucionales.

El servicio recibe el contrato existente `AuthenticatedIdentity` y comprueba tenant, issuer, audiencia, cliente permitido, scope, object ID validado y vínculo interno. **En esta composición esas identidades son fixtures**, no autenticación Microsoft. No se añadió una alternativa sintética a Entra dentro de la aplicación institucional.

Archivos principales: `api/src/domain/quarterlyCircuit.ts`, `api/src/application/planning/quarterlyCircuit.ts`, `api/src/application/ports/circuit.ts`, `api/src/http/quarterlyCircuit.ts`, `src/api/circuitContracts.ts`. Adaptadores exclusivos en `api/simulation/circuit/`; lanzamiento explícito en `api/scripts/start-circuit-simulation.mjs`.

## Agregado y modelo futuro

```mermaid
erDiagram
    FICHA ||--o{ INFORME : trimestre
    POLITICA ||--o{ ENTREGA : capturada
    INFORME ||--o{ ENTREGA : version_inmutable
    ENTREGA ||--|{ ACTIVIDAD_ENTREGADA : contenido
    ACTIVIDAD_ENTREGADA ||--o{ PRUEBA_DOCUMENTAL : version_hash
    INFORME ||--o{ OBSERVACION : revision
    OBSERVACION ||--o{ RESPUESTA : gestor
    INFORME ||--o{ AUTORIZACION_CORRECCION : campos_plazo
    INFORME ||--o{ EXCEPCION : aprobacion
    INFORME ||--o{ SOCIALIZACION : acta
    INFORME ||--o{ AUTORIZACION_REAPERTURA : uso_unico
    INFORME ||--o{ EVENTO : auditoria
    EVENTO ||--|| COMANDO : recibo
```

Unicidad por ficha/vigencia/trimestre. El contenido de trabajo y el snapshot de una entrega son distintos: cada envío captura avances, catálogo, política, observaciones, correcciones y pruebas documentales. Se conservan referencia, versión, tamaño, tipo y SHA-256. La fuente mutable se reutiliza; una entrega formal sí debe conservar su representación histórica.

El puerto transaccional agrupa fuente, agregado, política, auditoría y recibo. La demostración serializa operaciones y usa copia, validación de prefijos inmutables, escritura temporal sincronizada y rename atómico. Un propietario exclusivo impide dos escritores. Las lecturas no reescriben el estado. Documentos y diario de preparación están separados del commit del agregado; un intento ambiguo se inspecciona, no se vuelve a cargar automáticamente. No se afirma equivalencia de durabilidad empresarial ni resistencia a manipulación del sistema de archivos: son mecanismos de prueba, no una base de producción.

La propuesta no aplicada está en `migration-proposals/0005_quarterly_circuit/`: quince tablas, relaciones, restricciones, historia append-only y permisos mínimos **a evaluar**. No cambia 0001–0004 ni la clave única histórica de `ReportSubmissions`. No se compiló el DDL en SQL Server. No hay adaptador SQL nuevo activado.

## Controles comunes

Toda operación verifica identidad, asignación global e individual `[from, until)`, perfil, capacidad, ficha, año, trimestre, actividad cuando corresponda, estado y ventana específica. Revisión además exige estar en el conjunto explícito de revisores. La política nunca supera el techo de capacidades del perfil ni crea asignaciones.

Las escrituras exigen revisión optimista `expectedVersion` y clave de operación. Misma clave y mismo contenido recuperan el recibo; cambiar contenido con la misma clave se rechaza. Replay requiere autorización actual. Mutación, incremento de revisión, auditoría y recibo se confirman juntos. No hay reintento automático del navegador.

## Matriz de transiciones y operaciones

En todas las filas: controles comunes, auditoría con actor/perfil/fecha/acción/estado anterior y posterior/revisión/entrega, y recibo idempotente.

| Origen | Operación / destino | Perfil de referencia | Condiciones adicionales |
|---|---|---|---|
| Sin cabecera | Abrir → Abierto | Gestor | Ficha/periodo de fuente autorizada; no otra cabecera; ventana de reporte |
| Abierto | Editar / asociar / reemplazar → Abierto | Gestor | Actividad programada; integridad y pertenencia documental |
| Abierto | Enviar → Enviado | Gestor | Avances y cantidades según política; evidencias verificadas o excepción aprobada; sin pendientes; snapshot inmutable |
| Enviado | Iniciar revisión → En revisión | Planeación o líder explícito | Revisor asignado; líder limitado a sus actividades |
| En revisión | Observar / resolver → En revisión | Planeación o líder explícito | Actividad dentro del alcance; texto y campos; permisos por observación |
| En revisión | Devolver → Devuelto con observación | Planeación | Motivo, campos por actividad, plazo futuro limitado por política y ventanas |
| Devuelto con observación | Corregir / responder → mismo estado | Gestor | Solo campos autorizados y dentro del plazo; antes/después conservados |
| Devuelto con observación | Resolver observación → mismo estado | Revisor autorizado | Resolución explícita; no se confunde con respuesta del gestor |
| Devuelto con observación | Reenviar → Enviado | Gestor | Elegibilidad nueva; respuesta o resolución según política; entrega adicional, sin sobrescritura |
| En revisión | Validar actividad → mismo estado | Planeación | Entrega actual, requisitos de actividad completos, observaciones resueltas |
| En revisión | Validar informe → Validado | Planeación | Todas las programadas revisadas; requisitos completos y observaciones resueltas |
| Validado | Socializar → Socializado | Planeación | Responsable, fecha no futura, notas y soporte si la política de la entrega lo exige |
| Socializado | Cerrar → Cierre del informe | Planeación | Justificación; bloqueo de modificaciones ordinarias |
| Cierre del informe | Autorizar reapertura → mismo estado | Planeación | Política habilitada previamente; referencia, motivo, campos y ventana acotada; autorización de uso único |
| Cierre del informe | Aplicar reapertura → Devuelto con observación | Planeación | Autorización explícita vigente y no consumida; conserva entregas y autorizaciones anteriores |
| Abierto o Devuelto | Solicitar excepción → mismo estado | Gestor | Motivo y actividad; en devolución, permiso sobre evidencias |
| Abierto o Devuelto | Aprobar excepción → mismo estado | Planeación | Solicitud existente, motivo; no dispensa de comprobar un archivo ya declarado |
| Abierto a Socializado | Configurar política → mismo estado | Planeación | Política siguiente tipada/versionada; no altera snapshots entregados ni asignaciones globales |

No existen saltos arbitrarios, reapertura libre ni edición ordinaria cerrada. Las sucesivas devoluciones son posibles dentro de los plazos; no se impone un contador máximo provisional.

## Matriz de capacidades máximas

| Perfil | Consulta | Edición / envío | Revisión / observación | Devolución / validación | Socializar / cerrar | Política / reapertura |
|---|---|---|---|---|---|---|
| Gestor | Sí, alcance asignado | Sí; solicitar excepción | Responde en devolución | No | No | No |
| Planeación | Sí | No sustituye al gestor | Sí, revisor explícito | Sí, individual y consolidada | Sí | Sí; reapertura deshabilitada por defecto |
| Líder de línea | Actividades asignadas | No | Sí, alcance explícito | No en política de referencia | No | No |
| Rectoría / Vicerrectoría | Solo alcance asignado | No | No | No | No | No |
| Consulta general / asignada | Solo alcance asignado | No | No | No | No | No |
| Sistemas | Sin acceso funcional | No | No | No | No | No |

Las concesiones efectivas son la intersección de ese techo, la política versionada y el vínculo vigente. La lectura pública anónima no está habilitada. El líder recibe fuentes, entregas y observaciones filtradas; no se le presenta un porcentaje agregado que revele actividades ajenas.

## Contratos HTTP de la simulación

Base `http://127.0.0.1:7086/simulation/circuit`; Origin explícito 5195; credencial exclusiva `SimulationFixture <perfil>` en el adaptador de prueba. Los futuros endpoints Entra no están publicados.

| Método / ruta relativa | Respuesta |
|---|---|
| GET `/health` | Identifica simulación y envío institucional deshabilitado; sin datos funcionales |
| GET `/bootstrap` | Contexto, perfiles ficticios, ficha y opciones sintéticas |
| GET `/informes` | Bandeja autorizada con estado, periodo, última entrega y vencimiento |
| POST `/informes` | Apertura única; 201 con recibo |
| GET `/informes/:id` | Fuente, agregado, elegibilidad, acciones y permisos por observación confirmados por servidor |
| POST `/informes/:id/commands` | Comando tipado; 200 con recibo |
| GET `/informes/:id/outcomes/:key` | Confirmación por lectura de un intento, filtrada por actor y autorización |
| GET `/opening/:ficha/:period/:key` | Recuperación del recibo de apertura |
| POST `/informes/:id/documents` | Preparar bytes y asociar/reemplazar referencia mediante el agregado |
| POST `/informes/:id/support` | Preparar soporte para socialización; todavía no la confirma |
| GET `/informes/:id/documents/:evidenceId` | Bytes comprobados de documento autorizado, vigente o histórico |
| GET `/dashboard` | Conteos autorizados del proceso y cálculo anual existente cuando el alcance permite agregar |

Escritura de comando: cabecera `Idempotency-Key` y cuerpo estricto:

```json
{"expectedVersion":3,"command":{"action":"submit","note":"Entrega sintética revisada por el gestor"}}
```

Acciones y campos: `open(fichaId,period)`; `edit(activityId,changes)`; `attach(activityId,evidence)`; `replace-evidence(activityId,previousEvidenceId,evidence)`; `submit/resubmit/begin-review/validate/close(note)`; `observe(activityId,fields,note)`; `respond/resolve(observationId,note)`; `return(note,until,scope[])`; `validate-item(activityId,note)`; `request-exception(activityId,note)`; `approve-exception(exceptionId,note)`; `socialize(date,responsible,note,support)`; `configure(policy,note)`; `authorize-reopening(reference,note,window,scope[])`; `reopen(authorizationId,note)`.

Los tipos compartidos están en `src/api/circuitContracts.ts`, comprobados por asignabilidad con el backend. `changes` admite cantidad/logros/dificultades; evidencias usan operación propia. Subida: `expectedVersion`, `activityId`, `name`, `mediaType`, `base64`, opcional `previousEvidenceId`; máximo 4 MiB de contenido, tipo declarado permitido (sin análisis antimalware ni inspección completa del formato), pertenencia a informe/actividad, versión y SHA comprobados. Cuerpo de comando limitado a 16 KiB; subida a 6 MiB para transporte base64. Respuestas de error no incluyen rutas privadas, tokens ni excepciones nativas.

Errores: 400 inválido, 401 identidad, 403 alcance/ventana/capacidad, 404 ausente, 409 estado/versión/clave conflictiva, 413 tamaño, 422 requisitos incompletos, 503 resultado no confirmado. Un fallo ambiguo se consulta por recibo. El cliente no interpreta 200 como una escritura SQL real ni el proveedor de prueba como SharePoint.

## Reglas provisionales que requieren ratificación

- Revisión individual/consolidada, excepciones, socialización y cierre reservados inicialmente a Planeación; líder solo observa y comienza revisión parcial.
- Cantidad obligatoria y evidencia incluso para ejecución cero por defecto; trimestres sin programación se excluyen. Cero programado, cero ejecutado y ausencia no se confunden.
- Reenvío por defecto exige respuesta; la resolución explícita se confirma en revisión. Alternativa configurable: resolución antes de reenviar.
- Validación exige todas las programadas y observaciones resueltas; no se inventa una aprobación parcial del informe.
- Responsable de socialización es texto sintético obligatorio, no una nueva identidad habilitada. Soporte opcional por defecto.
- Reapertura inicialmente deshabilitada, solo desde cerrado a devolución y con autorización previa de uso único. No amplía asignaciones.
- Las ventanas sintéticas duran siete días desde la creación del escenario y se conservan al reiniciar. No reproducen ni extienden la ventana institucional vencible el 30/12 a las 18:00 Colombia.
- Se conserva lectura y configuración de Planeación en el techo de la política para impedir que la demostración deje sin operador su política; no permite exceder el vínculo autorizado.

Antes de habilitar el circuito real faltan ratificación, adaptador SQL transaccional, ensayo del esquema propuesto, permisos efectivos aprobados y protección por agregado en **todos** los endpoints históricos de avances/evidencias. También debe conectarse el proveedor documental real y validarse una nueva matriz institucional vigente. Nada de ello se infiere de esta demostración.
