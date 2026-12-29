# Consolidación local selectiva de PAI Digital — 29/12/2026

## Resultado

Desarrollo de autonomía consolidado en la principal, sin cambios a la copia aislada ni relevo del proceso activo. Se revisaron individualmente los **18 distintos, 31 exclusivos de autonomía y 3 exclusivos de principal**: 48 archivos copiados tras revisión semántica y verificación de hashes, una continuidad combinada de forma aditiva y tres archivos exclusivos preservados. Se añadió a .gitignore la exclusión explícita de los dos Word y variantes privadas de .env, conservando .env.example.

Los 474 idénticos y los tres entregables de la auditoría anterior se conservaron. Se mantuvieron los 457 archivos ya versionados. Las cifras del informe anterior son una fotografía histórica, no un inventario regenerado. No se trasladó .git de autonomía ni se ejecutaron operaciones de integración de Git: esa copia no tiene primer commit y no aporta un historial que pueda fusionarse.

## Git y candidato

- Principal: feature/arquitectura-persistencia-pai; HEAD cb1489e740207a27a1f8107a3edf629fb4f70f67, sin alteración.
- Inicio: 68 pendientes (27 modificados y 41 no versionados). Final: **112 candidatos pendientes (37 modificados y 75 no versionados)**; cero staged y cero eliminados.
- Final 532 archivos visibles para Git: 457 ya versionados y 75 no versionados. Dos Word inicialmente no versionados pasan a ignorados, conservando sus bytes.
- Autonomía: work/autonomy-isolated, sin HEAD, 526 no versionados; sin cambios provocados por esta intervención.
- No git add, commit, push, merge, rebase, reset, clean, cambio de rama o despliegue. No se consultó el remoto; no se afirma sincronización remota nueva.

## Respaldo recuperable

Ubicación: `D:/PAI/backups/pai-consolidation-20261229T182637Z-2f0434bf`.

- 6.497 archivos; 288.751.438 bytes. Ambas copias con archivos pendientes y configuraciones/temporales privados; metadatos Git seleccionados, parches binarios de estado y bundle de la historia principal verificado con git bundle verify.
- Manifiesto: manifest.json; firma de integridad separada: manifest.sha256. SHA-256 del manifiesto: **844000db22993d298b2d7f7f09041b49f25d160411afc1bde30862fedfd39c49**.
- Entradas con árbol, ruta relativa, tamaño, SHA-256 y ruta del archivo respaldado.
- ACL sin herencia: acceso solo a la identidad Windows ejecutora, SYSTEM y Administradores locales. No publicar ni copiar este respaldo a Git: contiene información privada.
- Excluye node_modules y reparse points; dependencias reproducibles mediante los lockfiles. Incluye compilados existentes para recuperación, aunque no son candidatos de publicación.
- No es un respaldo de SQL y no captura secretos o matrices conservados únicamente en memoria.
- Scripts y pruebas de esta operación quedan en el respaldo y en la carpeta de validación, fuera de ambos repositorios.

## Decisiones de integración

Matriz completa: [CSV](../docs/seguimiento/Consolidacion_Local_20261229_Decisiones.csv) y [JSON](../docs/seguimiento/Consolidacion_Local_20261229_Decisiones.json). Contiene los 52 archivos individualizados, origen, huellas iniciales/finales, acción y justificación. .gitignore se documenta como ajuste adicional de protección.

- Backend: puertos y composición optativos de autonomía, repositorios SQL por ficha, creación manual y asignación controlada existentes. Los argumentos nuevos son opcionales; se conserva la ruta anterior y el cierre por defecto.
- Autorización: intersección de ventana global e intervalo individual de cada asignación; inicio inclusivo y fin exclusivo. No se alteran identidades, permisos o fechas almacenadas.
- Frontend: formularios vacíos, metas/indicadores, actividades y programación, asignaciones controladas, refresco de ficha/listado y presentación validada del cumplimiento. No se añade funcionalidad nueva.
- Seguimiento y detalle: verificación disponible en Evidencias diferenciada de política institucional de envío pendiente. No se confunde declaración SQL con confirmación de contenido.
- Histórico SQL: 0004 y propuestas de permisos copiadas byte a byte como fuente histórica; no aplicadas. Las migraciones/verificadores/seguridad existentes en la principal conservan sus bytes y los manifiestos originales.
- Fórmulas: no se modificaron las funciones de cálculo. Se mantienen general, comparación anual y el tratamiento de valores no calculables. El 55 % se conserva como aceptación previa; las pruebas de regresión usan únicamente datos sintéticos aislados.
- Continuidad: se conserva el documento principal íntegro, se agregan cinco pasajes históricos exclusivos de autonomía con advertencia temporal y este estado actual. El manifiesto autonomy-review-manifest.json sigue identificado como antecedente del 17/12, no como dictamen operativo actual.
- .env.example exclusivo permanece intacto. Los dos Word se preservan fuera del candidato, sin abrirlos ni trasladarlos a la validación.

## Pruebas y compilaciones

Ejecutadas en `D:/PAI/validation/pai-consolidation-20261229T1845`, tercera carpeta sin .env.local, matrices privadas, diarios ni configuración de credenciales. Dependencias enlazadas por paquete; cachés, dist y .local-build de validación locales. No se ejecutó el script clean-local-build ni se compiló en los repositorios de origen.

| Comprobación | Resultado |
|---|---|
| Fronteras check-boundaries.mjs | Aprobada |
| Contratos TypeScript tsconfig.contracts.json | Aprobados |
| API tsc -p tsconfig.json | Aprobada; emisión solo en validación |
| React tsc -b | Aprobada; caché solo en validación |
| Vite build | Aprobada; dist solo en validación |
| Regresión Node, todos los tests/*.test.mjs | **1.300 aprobados; 0 fallidos; 0 omitidos** |
| Refuerzo de ventanas y mensajes | Incluido: 23 + 2 casos |
| git diff --check | Aprobado; sin normalizar históricos |

La regresión incluye backend, contratos HTTP, componentes React renderizados y clientes, dobles SQL/Graph, concurrencia, idempotencia y guardas PowerShell. No es una nueva sesión de aceptación en navegador ni una prueba contra servicios reales. Los tests anidados de integración real no se ejecutaron; las pruebas de rechazo de sus entradas obsoletas no abren SQL.

Primera corrida: 1.298 aprobados y 2 fallidos. El NODE_OPTIONS del arnés chocaba con una guarda que debe rechazarlo; el bloqueo de sockets negaba una tubería creada por el propio test. Se corrigió exclusivamente el arnés externo: precarga por CLI y tuberías permitidas solo si las abre el mismo proceso. Segunda corrida completa aprobada; no se cambió código ni se relajaron controles del producto para pasar pruebas.

El arnés bloquea drivers SQL nativos, TLS externo y sockets fuera de loopback/puertos efímeros; prohíbe los puertos de aplicaciones activas. Los scripts PowerShell invocados corresponden a casos sintéticos o revisión sin autorización, con aserciones de cero conexiones. No se invocaron los lanzadores de operación real.

Vite mantiene una advertencia de tamaño: chunk principal de unos 557,41 kB sin comprimir (154,91 kB gzip). No impide compilación; dividirlo sería otra intervención, no una corrección necesaria de esta consolidación.

## Preservación y revisión de publicación

La comprobación final verificó las **6.497 huellas del respaldo**: **644/644 archivos originales de autonomía intactos** y **5.832 de 5.851 originales principales intactos**, con exactamente **19 originales modificados según revisión y 36 archivos nuevos autorizados/documentales**. No hubo pérdidas ni modificaciones fuera de la lista prevista. Confirmó intactos los compilados existentes de ambas copias, fuentes históricos de migración/seguridad y los tres exclusivos de la principal. Se verifica también que no desaparezcan archivos legítimos del inventario base y que las copias seleccionadas coincidan con el origen revisado. No se ha consultado SQL para renovar la evidencia de integridad funcional: la preservación de C002-M01 se basa aquí en no intervenir sus servicios o datos.

El inventario definitivo [CSV](../docs/seguimiento/Consolidacion_Local_20261229_Candidatos.csv)/[JSON](../docs/seguimiento/Consolidacion_Local_20261229_Candidatos.json) detalla cada cambio candidato con SHA-256 y cada exclusión explícita. Los inventarios no incluyen su propia huella recursiva.

- Excluidos: .env.local y variantes privadas, node_modules, dist, .local-build, .test-tmp, logs/almacenamiento Azurite, insumos y dos Word. No se transfirieron archivos ignorados al candidato.
- Escaneo textual de claves privadas, JWT literales, rutas personales y correos: sin claves privadas/JWT/rutas personales detectadas. Siete coincidencias son fixtures de pruebas de rechazo/privacidad. Dos líneas de referencias/PAI_ciclo_completo.html contienen direcciones institucionales en un prototipo histórico ya versionado, intacto y fuera del conjunto modificado; su carácter personal/ilustrativo requiere revisión del propietario antes de redistribuir ese prototipo. No se reproducen esas direcciones en el informe.
- El escaneo por patrones no certifica ausencia universal de secretos ni revisa Word/binarios. La publicación futura sigue siendo selectiva y requiere revisión de privacidad.
- git diff advierte conversión LF/CRLF futura por core.autocrlf en varios fuentes. No se normalizó ningún SQL histórico ni se alteraron sus atributos/manifiestos. Mantener revisión de huellas antes de un staging futuro.

## Estado operativo y límites

Los listeners existentes conservan sus PIDs: React5173 y API7072 en autonomía. Se comprobó metadato de proceso, no health HTTP, SQL ni disponibilidad Graph. No se reiniciaron ni se sustituyeron sus archivos de producto/compilación. La principal es la base fuente consolidada; **no está desplegada ni adoptada todavía por los procesos activos**.

Por ello, el refuerzo temporal nuevo continúa pendiente de relevo del backend activo. No se importa automáticamente el módulo principal ni se abre otro host sobre7072. Los arranques locales siguen requiriendo configuración privada y la identidad restringida existentes; no se amplían permisos ni se conserva el secreto en archivos nuevos.

Ámbito autorizado sin extensión: vence el30/12/2026 a18:00 Colombia. Siguen bloqueados envío, revisión, devolución, validación, socialización, cierre y reapertura. Planeación debe ratificar unidad del informe, perfiles/transiciones, obligatoriedad documental, ventanas y corrección/reenvío. La presión histórica de memoria SQL sigue siendo antecedente operativo; no se afirma solución permanente ni estabilidad actual a partir de esta regresión offline.

No hay conflictos funcionales de consolidación pendientes tras la regresión. Quedan pendientes el relevo controlado expresamente autorizado, revisión de privacidad del prototipo histórico y la eventual autorización de versionamiento/publicación.

## Propuesta de commits, sin ejecutar

Sobre la rama actual y conservando HEAD, se propone separar cambios coherentes:

1. feat(pai): consolidar autonomia de formulacion y persistencia documental — fuente backend/frontend, puertos, repositorios, pruebas existentes, scripts y fuentes históricos0004/seguridad revisados. Incluir los cambios documentales previos legítimos; nunca configuraciones locales ni Word.
2. fix(pai): comprobar vigencia individual de asignaciones y aclarar seguimiento — refuerzo temporal y pruebas focalizadas; mensaje puro y su prueba. Al separar, mantener los imports y dependencias necesarios en cada commit; usar selección por fragmentos en archivos que mezclan evolución previa y refuerzo.
3. docs(pai): registrar aceptacion y consolidacion local del29 de diciembre — continuidad, informes y manifiestos públicos sanitizados, exclusiones .gitignore e inventarios.

Alternativa: un único commit técnico con los112 candidatos revisados si se prioriza atomicidad del conjunto; aún requeriría autorización y staging selectivo posterior. No se ejecutó ninguna propuesta.

## Procedimiento de reversión preparado, no ejecutado

1. No revertir datos SQL/SharePoint: no fueron cambiados por esta intervención. Mantener intacta autonomía y su consola privada.
2. Verificar ACL, SHA de manifest.json y todos los archivos a restaurar con sus huellas del manifiesto. El backup history.bundle tiene verificación previa; no usarlo para sobrescribir .git de forma automática.
3. Comparar la principal con consolidation-after.json del respaldo. Si hay cualquier cambio posterior en una ruta afectada, detenerse y conservarlo; no restaurar indiscriminadamente.
4. Bajo nueva orden de reversión, ejecutar el script protegido rollback-reviewed-files.mjs primero con --review. Solo después utilizar --restore-reviewed-files. Restaura únicamente originales de los archivos tocados y mueve los nuevos a cuarentena protegida fuera del repositorio; no borra directorios ni toca .git, node_modules, los servicios o autonomía. Esta intervención deja el script preparado, no lo ejecuta.
5. Comprobar rama/HEAD/staging y git diff --check. Se debe recuperar el estado pendiente original: la reversión no pretende dejar HEAD limpio ni perder el trabajo que ya existía.

El respaldo no sustituye otra copia de almacenamiento ni conserva el contenido de la sesión privada en memoria; mantener la consola existente y los lockfiles.
