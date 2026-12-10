# Paso 283 — respaldo recuperable previo a 0002

**Respaldo recuperable validado en el Paso 284, 27/10/2026.** BACKUP, VERIFYONLY,
HEADERONLY, FILELISTONLY, restauración aislada, CHECKDB, R1 y limpieza de la copia
terminaron correctamente. El .bak se conserva; 0002 no se ejecutó. La sección
Paso 283 conserva la evidencia histórica de preparación, no el resultado actual.
No volver a ejecutar con el archivo ya existente. No contienen comandos de 0002.

## Comprobaciones realizadas el 26/10/2026

- PAIPOC, SQL Server 2022 Developer, pai_poc_dev ONLINE, Shared Memory y Windows
  integrado; identidad efectiva coincidente con el observador existente, sin
  publicar su nombre. Sysadmin/dbcreator/db_owner efectivos, BACKUP DATABASE y
  CREATE ANY DATABASE disponibles. No se concedió ningún permiso.
- Verificador R1 y manifiestos originales correctos; historial contiene solo
  0001_initial. Huella de catálogo coincidente:
  822fb17b1d66a55e97217c30829d045b03de808d890972078f35f45516764720.
  Las ocho tablas funcionales están vacías; cero transacciones de usuario activas.
  Esto es integridad básica, no una ejecución de CHECKDB en la fuente.
- Memoria: aproximadamente 1,8 GiB físicos disponibles sobre 15,7 GiB; señales
  física/virtual de presión de SQL y señal baja del sistema desactivadas en la
  captura. Revalidar al ejecutar: los errores históricos 802/17300 e intermitencia
  no se consideran resueltos por esta fotografía.
- Dos archivos: pai_poc_dev (ROWS, 8 MiB) y pai_poc_dev_log (LOG, 8 MiB).
  Recovery FULL, PAGE_VERIFY CHECKSUM, TDE deshabilitado.
- Volumen D: aproximadamente 153,6 GiB libres. Hay margen amplio para el respaldo
  de esta base pequeña, la copia restaurada y el CHECKDB; revalidar espacio y
  tamaños justo antes de ejecutar, sin asumir un tamaño final del .bak.
  Los archivos de tempdb también están en D:, con el mismo espacio comprobado.
- Directorios Backup/Data/Logs existentes. El servicio SQL ve la carpeta Backup;
  el .bak, los dos archivos de restauración propuestos y pai_poc_restore_test
  no existen en la comprobación actual.

Evidencia sanitizada local, ignorada por Git:
api/.test-tmp/paso283/preflight.json y catalog-validation.json.
No se ejecutó BACKUP, RESTORE (ni sus modalidades de metadata), CHECKDB o DROP.

## Rutas exactas propuestas para autorización

```text
Fuente:        PAIPOC / pai_poc_dev
Cuenta SQL:    identidad administrativa integrada ya comprobada (nombre privado)
Servicio:      NT Service\MSSQL$PAIPOC
Carpeta:       D:\PAI\SQLData\Backup
Respaldo:      D:\PAI\SQLData\Backup\pai_poc_dev_pre0002_p283_20261026_01.bak
Base de copia: pai_poc_restore_test
Datos copia:   D:\PAI\SQLData\Data\pai_poc_restore_test_p283_20261026_01.mdf
Log copia:     D:\PAI\SQLData\Logs\pai_poc_restore_test_p283_20261026_01.ldf
```

La carpeta de respaldo es la configurada en SQL Server, no una ubicación supuesta.
**ACL no legible por el operador:** la visibilidad desde SQL no prueba escritura.
En el Paso 284 el usuario autorizó una comprobación alternativa no destructiva
para la fuente: el propio COPY_ONLY a archivo nuevo y RESTORE aislado sin REPLACE.
Ambos terminaron correctamente y demostraron escritura efectiva del servicio en
Backup/Data/Logs; VERIFYONLY y restauración demostraron lectura del respaldo.
No se modificó ninguna ACL ni se dedujeron permisos de la mera visibilidad.

El .bak quedará fuera del repositorio y se conserva después de eliminar la copia.
Tratarlo como confidencial aunque las tablas estén vacías: contiene usuarios,
permisos y metadata. No copiarlo a Git, chat o almacenamiento público.

## Secuencia exacta tras autorización

Usar PowerShell 7/SqlClient directamente, sin el lanzador Node retirado,
Windows integrado y Shared Memory. Detener escritores/host durante la captura;
Vite no necesita intervención. Revalidar identidad, memoria, espacio, ocho tablas,
R1, ausencia de 0002 y de transacciones antes del respaldo. Lecturas: conexión
5 s y consulta 10 s. Para BACKUP/RESTORE/CHECKDB se aprobará un límite finito
específico del ensayo (propuesta: 120 s por operación); no se alteran timeouts de
ODBC ni se aumentan límites/reintentan operaciones para ocultar fallos.

Antes de cada archivo, en **la misma conexión que lo ejecutará**, establecer el
token de esa fase, únicamente después de su autorización. Ejemplo de sintaxis:

```sql
-- NO EJECUTADO. El token no sustituye autorización humana ni permisos SQL.
EXEC sys.sp_set_session_context
 @key=N'pai.p283.approval', @value=N'P283_BACKUP_ONLY';
```

| Paso | SQL preparado | Token de aprobación y evidencia previa |
|---|---|---|
| 1 | 01_backup.sql | P283_BACKUP_ONLY; preflight_0001_verified=1 y acceso acreditado o intento alternativo autorizado. |
| 2 | 02_verify_backup.sql | P283_VERIFY_BACKUP_ONLY; backup terminado y archivo conservado. |
| 3 | 03_restore_test.sql | P283_RESTORE_TEST_ONLY; backup_verified=1, filelist_verified=1 y acceso acreditado o intento alternativo autorizado. |
| 4 | 04_check_restored.sql | P283_CHECK_RESTORED_ONLY; ID/fecha de la restauración propia conservados. |
| 5 | 05_cleanup_restore_test.sql | P283_DROP_RESTORE_TEST_ONLY; ID/fecha exactos y restored_validation_passed=1. |

Todos los nombres de evidencia de la tabla son claves SESSION_CONTEXT con
prefijo pai.p283. Se establecen a 1 solo después de comprobar la condición,
no para saltarla. No ejecutar los archivos concatenados ni habilitar todos los
tokens a la vez. sha256.json identifica sus bytes exactos UTF-8/LF y debe
recalcularse antes de cada fase; el servidor no puede verificar archivos locales.

Alternativa expresamente autorizada del Paso 284: las claves separadas
pai.p284.backup_access_probe_authorized y pai.p284.restore_access_probe_authorized
permiten intentar esas operaciones acotadas cuando no se puede leer la ACL.
No afirman acceso demostrado: el ejecutor nunca asigna ntfs_access_verified.
La evidencia de acceso se registra únicamente después del éxito real.

1. **BACKUP:** 01 hace FULL COPY_ONLY, CHECKSUM y STOP_ON_ERROR. Exige archivo
   inexistente; no usa INIT/FORMAT, no cambia recuperación ni cadena diferencial.
   Rechaza TDE no contemplado. Conservar resultado, fecha, revisión y hash local
   del .bak obtenido por un operador con lectura autorizada, sin ampliar permisos.
2. **Verificar y listar:** 02 ejecuta VERIFYONLY con CHECKSUM, HEADERONLY y
   FILELISTONLY. Exigir un único conjunto: DatabaseName=pai_poc_dev, BackupType=1,
   Position=1, IsCopyOnly=1, HasBackupChecksums=1 e IsDamaged=0. Conservar identidad
   del conjunto en evidencia privada. FILELISTONLY debe mostrar exactamente
   pai_poc_dev (D) y pai_poc_dev_log (L), sin archivos adicionales ni dependencias
   de cifrado inesperadas. Si difiere, detener antes de restaurar.
3. **Restaurar:** 03 exige base y archivos físicos ausentes; comprueba que los
   destinos no estén registrados en sys.master_files. RESTORE solo puede crear
   pai_poc_restore_test con los dos MOVE explícitos y sin REPLACE. Conservar el
   database_id, create_date y archivos devueltos como prueba de la copia creada;
   no reconstruir esa prueba consultando una base desconocida después.
4. **CHECKDB e integridad:** en una conexión nueva, cargar los valores de prueba
   anteriores en pai.p283.restore_db_id y pai.p283.restore_created. 04 ejecuta
   CHECKDB completo sin REPAIR, exige resultado sin errores y compara historial
   y ocho recuentos con el estado fuente (todos cero en esta captura).
   Ejecutar además R1 en la copia, desde una conexión independiente. No ejecutar
   up ni 0002 para crear un esquema que se supone restaurado.
5. **Limpiar copia:** cerrar normalmente todas sus conexiones, preservar evidencia
   y aprobar 05. Volver a cargar ID/fecha capturados por 03 si se cambió de conexión.
   El guard comprueba nombre, ID, fecha, dos rutas físicas y validación previa.
   No usa KILL, SINGLE_USER ni ROLLBACK IMMEDIATE. Si no coincide o hay conexiones,
   detener sin borrar. DROP solo de pai_poc_restore_test; conservar el respaldo.
6. **Verificación final fuente:** nueva conexión a pai_poc_dev, R1, historial único
   0001, misma huella, ocho tablas vacías, cero transacciones y cierre confirmado.
   Comprobar ausencia de la copia; verificar que el .bak sigue disponible.

### Contexto exacto del verificador R1

Verificar primero los archivos contra api/migrations/manifest.json y
api/migrations/verifiers/0001_initial/r1/manifest.json. En la conexión a la fuente
o a la copia, según corresponda, cargar:

```sql
-- NO EJECUTADO aquí. Elegir literalmente la base que se está verificando.
EXEC sys.sp_set_session_context @key=N'pai.migration.database',@value=N'pai_poc_restore_test';
EXEC sys.sp_set_session_context @key=N'pai.migration.approval',@value=N'LOCAL_SYNTHETIC_ONLY';
EXEC sys.sp_set_session_context @key=N'pai.migration.upSha256',@value=N'29634f596d609ea6b031ed50f1641180d4dd0f2d6fd40ff3357e60a184b1d35f';
EXEC sys.sp_set_session_context @key=N'pai.migration.verifySha256',@value=N'f78cd96c0f31f1b04d34e1b453d483a4433557c7651e41ec95be9faaef2bf9d5';
EXEC sys.sp_set_session_context @key=N'pai.migration.downSha256',@value=N'c059d2b65bd06aabb94826d04b0a54c9aa0223e074b6a65b93615bea0acb153e';
EXEC sys.sp_set_session_context @key=N'pai.verifier.revision',@value=N'r1';
EXEC sys.sp_set_session_context @key=N'pai.verifier.verifySha256',@value=N'ba5087bc5770d926f51d8131e8d9df2217f7e4fc20cc5cd75b9aba33104851c0';
EXEC sys.sp_set_session_context @key=N'pai.verifier.downSha256',@value=N'c36014e553b2df40634742a158156663c4adb681837fa80859d11a8a20317861';
-- Leer y ejecutar únicamente verifiers/0001_initial/r1/verify.sql en esa conexión.
```

Para la fuente, la primera clave debe decir pai_poc_dev. Los hashes del historial
son los originales, no los del auxiliar. Restaurar conserva el esquema/historial;
no se sobrescribe una huella para hacer pasar la validación.

## Permisos y aceptación

- BACKUP: permiso efectivo BACKUP DATABASE, normalmente sysadmin, db_owner o
  db_backupoperator. La cuenta de servicio necesita acceso NTFS al archivo.
- Restauración a una base ausente: permiso CREATE DATABASE aplicable, por ejemplo
  sysadmin/dbcreator existentes. Pertenecer solo a db_owner no otorga RESTORE.
  VERIFYONLY/FILELISTONLY/HEADERONLY requieren CREATE DATABASE para consultar
  la metadata del conjunto; permiso de lectura del .bak por el servicio.
- CHECKDB: sysadmin o db_owner de la copia; observación de memoria/volúmenes/DMV
  requiere permisos existentes de diagnóstico. La identidad actual los acredita.
- DROP: CONTROL de la copia/ALTER ANY DATABASE o autoridad equivalente existente,
  además de la prueba de pertenencia exigida por el script. No se concede nada
  a PAIPOC_Test. La cuenta de servicio y el operador SQL son identidades distintas.

Solo declarar recuperable si BACKUP, VERIFYONLY, restauración aislada, CHECKDB,
R1/datos, conservación de fuente y limpieza se confirman. Una copia en el mismo
volumen permite probar restauración, pero no protege frente a pérdida de D:;
una segunda ubicación protegida requerirá autorización adicional. No hay cifrado
nuevo ni manejo de claves aprobado; si aparecen dependencias de TDE, detener.

Fuentes primarias: [permisos y checksums](https://learn.microsoft.com/en-us/sql/relational-databases/backup-restore/enable-or-disable-backup-checksums-during-backup-or-restore-sql-server?view=sql-server-ver16),
[VERIFYONLY y su alcance](https://learn.microsoft.com/en-us/sql/t-sql/statements/restore-statements-verifyonly-transact-sql?view=sql-server-ver16),
[BACKUP](https://learn.microsoft.com/en-us/sql/t-sql/statements/backup-transact-sql?view=sql-server-ver16).

En el Paso 283 no se ejecutaron operaciones de respaldo/restauración. El Paso 284
autorizó y completó estas fases, sin autorizar 0002, cambios de permisos/configuración
ni publicación Git. Cualquier nueva ejecución necesita destino y autorización
propios: el ejecutor rechaza el respaldo o la base de copia si ya existen.

## Paso 284 — resultado real del 27/10/2026

- Ejecución única con run-backup.ps1 -Run en PowerShell 7/SqlClient directo;
  conexión 5 s, lecturas 10 s y operaciones largas 120 s, sin reintentos.
  Sin -Run termina antes de abrir SQL o escribir evidencia. Tiempo total 2469,72 ms.
- Memoria disponible 1921216 KiB, sin presión física/virtual señalada; volumen D:
  con 164935331840 bytes libres antes de operar. Sin cambios de configuración.
- FULL COPY_ONLY/CHECKSUM correcto. VERIFYONLY con CHECKSUM correcto; header
  identifica pai_poc_dev, FULL, posición 1, IsCopyOnly=1, HasBackupChecksums=1,
  IsDamaged=0. FILELISTONLY confirma exactamente los dos archivos previstos.
- BackupSize del conjunto SQL: **6381568 bytes**. La identidad Windows operadora
  no puede obtener tamaño físico NTFS ni SHA-256 del .bak; no se inventa ese hash
  ni se amplían permisos. La recuperabilidad se acredita por checksum del motor,
  restauración completa y verificación posterior, no por un hash de archivo ausente.
- RESTORE con MOVE a pai_poc_restore_test correcto. CHECKDB completo sin errores;
  conexión independiente confirmó R1, historial original, catálogo idéntico y ocho
  tablas vacías. Se conservó ID/fecha de creación y rutas para identificar la copia.
- DROP de esa copia propia correcto, sin forzar sesiones; ausencia final confirmada.
  Fuente ONLINE, ocho tablas vacías, historia 0001 y huella originales, cero
  transacciones de usuario observables. Conexiones cerradas y .bak conservado.
- Evidencia sanitizada local: api/.test-tmp/paso284/evidence.json y archivo por
  fecha; no versionar esos archivos, el .bak ni metadata privada del header.

### Preparación de 0002 y recuperación

Los manifiestos originales/R1 y los tres SQL de 0002 coinciden con sus SHA-256.
0002 depende exactamente del up original de 0001. La lectura R1 de la fuente
confirma catálogo e historial requeridos; revisión estática compatible con las
FK a reportes/actividades/usuarios, los codecs y el modo progress optativo del UoW.
El ensayo real previo de 0002 en base desechable conserva su evidencia; no se repitió.

**Preparación apta, aplicación no ejecutada.** Antes de la autorización separada:
detener escritores, revalidar salud/memoria, destino/identidad y db_owner existente,
R1/inventario/ausencia de 0002, bytes del manifiesto y disponibilidad del respaldo.
No ampliar permisos de PAIPOC_Test ni habilitar progress/envío institucional.

Tras up autorizado: verify.sql desde conexión independiente con contexto y hashes
correctos; exactamente 0001 y 0002 en historial, cuatro tablas nuevas, columnas,
FK/CHECK confiables e índices esperados, huella nueva conforme al verificador,
tablas base/nuevas vacías y cero transacciones abandonadas; cerrar conexiones.

Si hace falta recuperar: detener escritores y conservar evidencia, revisar el
inventario y obtener autorización específica. El .bak validado permite restaurar
el estado 0001 de esta captura en una base paralela con nombre/archivos libres,
FILELISTONLY/MOVE y CHECKDB/R1, seguido de un plan de sustitución aprobado.
No ejecutar automáticamente down, DROP ni RESTORE sobre la fuente; no usar REPLACE
sobre pai_poc_dev. Cualquier dato posterior a esta captura exige evaluar su pérdida
antes de recuperar. Copia local en D: no protege de la pérdida del mismo volumen;
una copia protegida adicional queda fuera de esta ejecución.
