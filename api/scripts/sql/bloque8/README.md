# B8 — ensayo de borrador: preparado, NO autorizado para ejecución real

No ejecutar `draft-trial.sql` sobre pai_poc_dev en esta intervención. No existe
selector B8 en composición, variable de entorno activada, lanzador o cliente de
escritura real. `verify-plan.mjs` solo lee archivos y comprueba el manifiesto:

```powershell
node api/scripts/sql/bloque8/verify-plan.mjs
```

## Contrato y conteos

Se reutilizan ReportService, HTTP reportes, SqlReportRepository, AuditRepository,
IdempotencyRepository y SqlUnitOfWork con progress=false. No se requiere 0002 ni
SqlProgressRepository. Cantidades son texto decimal exacto, no Number/SQL decimal.

Padres (prefijo `b8-20261028-r01`): usuario -user, dependencia -dep, fichas -ficha
y -denied, actividad -activity, asignaciones -read y -edit. Usuario vinculado solo
al tid/oid realmente validados por Entra; alias y demás etiquetas son sintéticos.
Ambas asignaciones comparten ventana UTC interior <=1 h, están habilitadas y son
exclusivamente poc:read/poc:edit-report para -ficha. -denied no tiene asignación.

| Etapa | Padres | Reportes | Auditorías | Idempotencia | Total |
|---|---:|---:|---:|---:|---:|
| PARENTS | 7 | 0 | 0 | 0 | 7 |
| CREATED | 7 | 1 | 1 | 1 | 10 |
| UPDATED | 7 | 1 | 2 | 2 | 12 |

Los cinco IDs de resultados los genera ReportTools en servidor; NO se asume que
tengan prefijo B8 ni se borran por un LIKE de prefijo. El reportId se toma del
recibo y se verifica privadamente desde SQL, relacionado con actor/actividad/periodo.
Las otras cuatro filas se identifican por scope y snapshots completos, con conteos
globales exactos. Una fila adicional o resultado parcial incompatible detiene todo.

POST `/api/poc/actividades/{activityId}/reportes`: JSON {period,quantity,narrative},
Idempotency-Key create fijo. Respuesta 201 {id,activityId,period,version}. GET
`/api/poc/reportes/{id}` añade quantity,narrative,state,createdAt,updatedAt. PATCH
del mismo recurso: {expectedVersion,quantity,narrative}, clave update fija;
respuesta 200 con recibo. Los valores sintéticos y claves exactas están en
localDraftTrial.ts y draftTrialPlan.ts; no se permiten periodos/actividades arbitrarios.

Estado permitido: poc-draft, sin envío ni transición institucional. El update no
cambia Id, ActivityId, PeriodKey, CreatedBy o CreatedAt. RV es rowversion binario8,
codec SQL rv1:16hex; HTTP acepta versiones opacas L2 válidas y devuelve conflicto
si no coinciden, sin intentar convertir una versión de memoria en RV SQL.

## SQL preparado e idempotencia administrativa

El futuro ejecutor debe revalidar 0001 r1/huella, manifiestos, destino y concurrencia
usando los procedimientos B7, sin aplicar migraciones, antes de cada DML. Usar una
sesión administrativa existente distinta de PAIPOC_Test, autenticación integrada y
Shared Memory. No conceder permisos. Para INSPECT usar otra conexión independiente;
no ejecutar consultas funcionales en paralelo mientras inventaría o limpia.

Parámetros mediante sp_set_session_context tipado **en la misma conexión**; nunca
interpolar valores, guardarlos en .env, argumentos, historial, chat o logs:

| Clave pai.b8.* | Valor |
|---|---|
| action | PREPARE / INSPECT / CLEANUP |
| stage | PARENTS / CREATED / UPDATED |
| approval | PREPARE_B8_SYNTHETIC_ONLY / INSPECT_B8_ONLY / CLEAN_B8_SYNTHETIC_AUDIT_ONLY, según acción |
| host_stopped | 1 solo tras comprobar realmente el cierre del host, antes de PREPARE/CLEANUP |
| validated_object_id | oid canónico obtenido del backend validador Entra, mantenido privado |
| valid_from / valid_until | UTC canónico yyyy-MM-ddTHH:mm:ss.fffZ original; conservar incluso para limpieza después de caducar |
| report_id | Id del recibo, requerido en CREATED/UPDATED |
| created_version / updated_version | RV SQL de recibos originales; updated solo en UPDATED |
| independent_sql_digest | hash de INSPECT previo e independiente, obligatorio para CLEANUP |

PREPARE solo parte de las ocho tablas vacías o del inventario exacto PARENTS del
mismo ensayo (no-op). No adopta registros institucionales o un ensayo de otra
ventana/identidad. Con resultados HTTP ya presentes, no repetir PREPARE. XACT_ABORT,
SERIALIZABLE y locks durante la acción; rollback ante discrepancias. No modificar
padres/asignaciones para renovar una ventana caducada: limpiar y revisar el ensayo.

INSPECT verifica siete padres exactos; conteos 7/10/12; reporte/campos/RV/UTC/Unicode;
snapshots con once campos y tipos esperados; auditoría creada y actualizada encadenada;
idempotencia completed, claves, FK y resultados históricos completos. Devuelve solo
Status, etapa, conteo y SqlInventorySha256, no oid ni snapshots crudos.

La huella SQL usa SHA2_256 del JSON interno NVARCHAR, bytes UTF-16LE; incluye RV,
InsertionOrder y JSON histórico original. Omite DirectoryObjectId/TenantId del
material de evidencia retornable y verifica ese vínculo por separado. Conservar
el hash/recibos originales antes de eliminar auditoría sintética. El verificador
JS `scripts/b8-inventory.mjs` valida snapshots normalizados de las ocho tablas y
produce otro hash canónico UTF-8; **NO intercambiar ambos hashes**. Solo el hash
SQL generado por INSPECT se entrega como independent_sql_digest. Errores de ese
verificador JS son genéricos, sin filas, identidad, tokens o stack.

CLEANUP revalida todo en su transacción y compara la huella SQL independiente.
Orden: idempotencia → auditorías identificadas → reporte del recibo → asignaciones
→ actividad → dos fichas → dependencia → usuario. La eliminación de auditoría es
una excepción administrativa del ensayo sintético, no un update/delete del repositorio.
PAIPOC_Test no recibe DELETE. Un inventario PARENTS permite retirar solo siete padres;
CREATED permite diez filas y UPDATED doce; no hay limpieza improvisada de estados
parciales. CLEANUP sobre base ya vacía es no-op. Verificar siempre después desde
otra conexión mediante preflight B7: ocho tablas vacías, 0001 y catálogo intactos.

## Secuencia futura exacta, pendiente de autorización

1. Autorizar el ensayo y revisar hashes/SQL (incluido ensayo en base desechable si
   se requiere verificar sintaxis/semántica de este script nuevo). No se ha ejecutado.
2. Compilar y probar **antes** de iniciar el host. Confirmar preflight, ocho tablas
   vacías y ninguna operación incompatible. No crear otro respaldo redundante.
3. Capturar tid/oid del validador backend existente con access token real y vigente;
   comprobar cliente/audience/scope. Transferir solo por el canal privado B7 verificado.
   No pedir contraseñas. Confirmar identidad exacta, ventana y separación administrativa.
4. PREPARE con host detenido; INSPECT PARENTS desde otra conexión. Solo siete padres.
5. Activación futura del guard B8 por código confiable y selección local explícita:
   PAIPOC_Test, SQL identidad restringida/Shared Memory, loopback, hashes/ascendencia,
   señales locales, sin alojamiento/producción, sin B7/L8-E4 simultáneos. No basta una
   variable de entorno; hoy no hay wiring ni habilitación de ejecución.
6. React con cuenta real, cliente y proxy de escritura acotados **solo después de
   autorización posterior**. POST una vez con createKey; ante resultado ambiguo,
   no repetir automáticamente ni cambiar la clave/payload. Resolver primero con
   observador y lectura; recuperación idempotente solo deliberada.
7. INSPECT CREATED desde conexión nueva: 10 filas y recibo original. GET del borrador.
   Repetición deliberada del mismo POST/key devuelve recibo histórico sin duplicados;
   contenido diferente con la misma clave es conflicto (el guard puede rechazarlo antes).
8. PATCH con RV obtenida del GET y updateKey; INSPECT UPDATED: 12 filas, misma
   identidad/actividad/periodo/fecha de creación, RV distinta. Replay de PATCH no
   crea otra auditoría; replay de POST conserva V1, aunque GET actual devuelve V2.
   Prueba stale solo después del update confirmado, con staleKey y RV anterior:409,
   sin reserva/evento adicionales. No probar concurrencia real entre conexiones
   sin un escenario separado seguro; los dobles no la demuestran.
9. Detener/reiniciar host con mismo vínculo privado/ventana vigente y reportId del
   recibo **verificado**, sin sembrar memory ni hacer otro POST. Nueva conexión/UoW;
   GET recupera mismos datos y V2. Verificar auditoría e idempotencia independientemente
   tras el reinicio: no reconstruirlas desde el reporte actual.
10. Probar otra identidad/ficha/reporte sin ampliar asignaciones; 401/404 según caso.
    No hay endpoint de historial institucional: consultar AuditEvents con observador,
    no inventar `/audit` ni mostrar historia simulada en React.
    `history.sql` prepara esa consulta solo lectora, con approval READ_B8_HISTORY_ONLY
    y report_id previamente verificado. Devuelve acción, fecha UTC, versiones antes/
    después y hash del snapshot, sin oid ni cuerpos crudos. Exigir uno/dos eventos
    según etapa y que los replays no aumenten el conteo. Ejecutarla tras INSPECT,
    también desde una nueva conexión después del reinicio.
11. Guardar evidencia sanitizada, detener host, INSPECT independiente y CLEANUP de
    etapa exacta con aprobación de auditoría sintética; preflight final en conexión
    nueva. Cerrar servicios propios, restaurar entorno y descartar valores privados.

## Estado de preparación y límites

Pruebas B8 actuales: memoria, identidades/OS dobles, transporte SQL simulado y
validación estática del script. La recomposición de controladores sobre memory
retenida no equivale a reiniciar proceso o comprobar commit duradero. No se abrió
SQL Server, no se aplicó este script y no se crearon padres/borradores reales.
Los formularios institucionales y proxy reales permanecen solo lectura; laboratorio
aislado. Historial HTTP, cliente/proxy de escritura real y wiring del guard requieren
revisión/activación posterior. Nada habilita envío, archivos, metas ni 0002.

## Actualización B9 (2026-10-28)

La prohibición anterior describe la preparación B8. La orden B9 posterior autorizó
el ensayo local completo, sujeto a preflight y validación aislada. El procedimiento
fue validado realmente en `pai_poc_b9_draft_test`, base creada exclusivamente para
el ensayo, identificada por propiedad de propietario aleatoria y eliminada al cerrar.
La excepción de destino exige tanto ese nombre fijo como la propiedad y los dos
SESSION_CONTEXT de aislamiento; no es un selector general de base.

`queries.ts` admite ahora `PAI_B9_DRAFT_TRIAL` únicamente de forma explícita,
mutuamente excluyente con B7/L8-E4 y con sql-local, JWT y controles OS originales.
La variable no está configurada permanentemente. El cliente normal/proxy siguen
solo lectura; B9 necesita dos opciones temporales del proceso Vite y una respuesta
autenticada del guard con la ficha exacta. `verify-plan.mjs` comprueba los archivos
y la composición optativa; no ejecuta SQL ni concede permisos.

Coordinador: `api/scripts/b9-draft-session.ps1`, modos Check/Observer/Host.
Check no conecta. Observer ejecuta preflight B7 y captura Entra privada; Host usa
la consola existente PAIPOC_Test y verifica sus privilegios antes de PREPARE.
El canal privado mantiene al host detenido mientras el administrador prepara siete
padres y otra conexión valida el inventario. Solo entonces permite iniciar Core Tools.
No guarda object ID, token ni contraseña. Reinicio utiliza el mismo contexto privado
y report ID confirmado por SQL, sin extender la ventana UTC ni las asignaciones.

El observador acepta fases explícitas Created/Updated/Restart/Finish mediante
`.test-tmp/block9/action.request` (sin datos personales). Created/Updated nunca
repiten POST/PATCH: leen recibos SQL, verifican el inventario exacto e historial.
Finish exige host detenido, INSPECT y digest de conexión independiente antes de
CLEANUP 7/10/12. Error o discrepancia detiene; no hay borrado improvisado ni
repetición automática. La limpieza del ensayo desechable no sustituye la de dev.

**Ejecución dev B9 detenida antes de DML:** preflight agotó 10 s en
CATALOG_VERIFIER_R1, SqlException -2. Se confirmaron ocho tablas vacías y solo0001,
pero la huella actual no pudo confirmarse. No hubo captura Entra, host, padres ni
POST/PATCH. Ver `api/Bloque9_Primer_Borrador_Real_Resultado.md`.
