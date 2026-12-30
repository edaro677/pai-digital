# Propuesta 0005 v2 — circuito trimestral

**No aplicada. No registrada en la cadena 0001–0004. No ensayada en SQL Server en esta fase.** Sustituye la propuesta inicial de quince tablas, conservada en Git. Solo admite una base `pai_circuit_sandbox_*` de una instancia independiente; rechaza `pai_poc_dev` y la instancia `PAIPOC`.

## Decisión del modelo

Ocho tablas: `SchemaMetadata`, `FunctionalAssignments`, `PolicyVersions`, `Reports`, `DeliveryVersions`, `Transitions`, `Commands` y `ActivationApprovals`. Doce claves foráneas, 26 checks, nueve triggers y catorce índices previstos; su existencia, compatibilidad y coste deberán comprobarse en un motor real antes de aceptación.

| Objeto | Función |
|---|---|
| SchemaMetadata | Versión y huella reproducible del DDL; detección de aplicación parcial o definición distinta |
| FunctionalAssignments | Vínculos explícitos por usuario/ficha/año, perfil, capacidades, actividades y fechas individuales. Historia append-only; la última fila determina el vínculo vigente |
| PolicyVersions | Política tipada y versionada por ficha/año; no se autoratifica mediante un token o interruptor |
| Reports | Cabecera única por ficha/periodo, revisión optimista, estado y documento de trabajo tipado; rowversion SQL |
| DeliveryVersions | Snapshot formal inmutable, número, huella, actor, UTC y FK a la política. Incluye avances, catálogo y pruebas documentales exactas |
| Transitions | Evento inmutable por revisión: actor, estado anterior/posterior, comando validado y resultado relevante, incluyendo socialización y revisiones anteriores a reapertura |
| Commands | Recibo único por actor/ámbito/clave; FK al evento del mismo informe; permite recuperación de resultados ambiguos |
| ActivationApprovals | Referencia, usuario aprobador, UTC, matriz y política con huellas, ficha/año, ventana y estado habilitado. Solo preparación administrativa aprobada, sin INSERT para el usuario de ejecución |

Las siete tablas especializadas de revisión/corrección/socialización y las proyecciones de actividades/pruebas se sustituyen por documentos tipados dentro del agregado, entregas y eventos inmutables. Así se mantiene **un único modelo de dominio**, sin reconstruir reglas mediante otro motor SQL. Los datos relacionales necesarios para unicidad, búsqueda, actor, política y referencias históricas conservan FK e índices. Los triggers verifican pertenencia de la fuente al informe y prohíben reescrituras de historia; el adaptador verifica además la huella del snapshot y su correspondencia con la política almacenada.

Los avances, dificultades y declaraciones siguen en los repositorios históricos. No se duplica el catálogo ni se convierte `poc-draft` implícitamente en un estado institucional. El puente rechaza fuentes técnicas ya enviadas que requieren una estrategia histórica aprobada. La selección de evidencias activas permite reemplazar una referencia conservando las anteriores; no se ejecutan DELETE.

## Procedimiento futuro de sandbox

1. Disponer de una instancia/base desechable **previamente autorizada**, equivalente a 0004 y con datos históricos sintéticos. Estos scripts no crean instancias ni bases.
2. Obtener respaldo con checksum, realizar restauración en otra base desechable y comprobarla. `backup-rehearsal.proposed.sql` prepara COPY_ONLY/CHECKSUM y VERIFYONLY; **VERIFYONLY no sustituye una restauración real**.
3. Registrar privadamente el resultado de respaldo/restauración/CHECKDB y la aprobación del objetivo.
4. Ejecutar el helper administrativo en modo Apply solo después de esa comprobación; modo predeterminado Plan no conecta:

```powershell
& './api/scripts/circuit-enterprise/Invoke-CircuitSandboxRelease.ps1' -Mode Plan
```

Los modos Verify/Apply requieren servidor y base explícitos, `-RunApprovedSandbox` y referencia de aprobación; Apply exige recibo privado de restauración. No aceptar destinos institucionales ni usarlo para sustituir una autorización de infraestructura.

5. Ejecutar `verify.proposed.sql`. Reejecución de `up.proposed.sql` solo acepta la misma definición íntegra y devuelve ALREADY_APPLIED; una aplicación parcial o distinta se rechaza sin borrar datos.
6. Ensayar los adaptadores con el transporte de esa instancia y principal restringido, incluida concurrencia, rollback, commit ambiguo, datos históricos y restauración. La fábrica local existente conserva su destino fijo y **no debe emplearse como atajo para el sandbox**; el puerto `SqlTransport` permite inyectar un transporte aprobado independiente.

## Permisos propuestos

La matriz exacta está en `permissions.json`: dieciséis permisos del esquema nuevo, con SELECT en ocho tablas, INSERT en cinco y UPDATE limitado a `State`, `Revision` y `WorkingJson` de Reports. Se reutilizan permisos históricos para leer fuente/recibos y escribir avances, detalles y declaraciones. **No se consultaron permisos efectivos reales**, por lo que no se afirma cuáles ya existen.

`grant-missing.proposed.sql` identifica solo faltantes bajo impersonación del principal restringido y devuelve un recibo privado de revocación. `verify-permissions.proposed.sql` comprueba mínimos y ausencia de privilegios excesivos; `revoke-receipt.proposed.sql` solo admite objetos/permisos de la lista y requiere el recibo aprobado. No revocar por inferencia permisos que ya existían. Los tres scripts exigen aprobación específica y sandbox independiente.

No se proponen permisos DDL, DELETE, CONTROL, db_owner, db_securityadmin ni permisos Entra/Graph para el runtime. El administrador funcional no recibe permisos administrativos SQL.

## Recuperación y límites

DDL transaccional con XACT_ABORT; ante fallo, comprobar por lectura antes de repetir. Si la definición está completa, Verify identifica su huella; si está parcial, conservar el entorno y recuperar el sandbox desde respaldo. No hay down destructivo ni eliminación automática de entregas o respaldos.

Antes de una migración institucional se necesita un procedimiento diferente y expresamente aprobado, ensayo SQL satisfactorio y verificación completa del catálogo histórico. Esta propuesta deliberadamente no sirve para aplicar 0005 en pai_poc_dev. Tampoco se ejecuta desde React ni desde el arranque actual.
