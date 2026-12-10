# Bloque 6 — identidad, ficha y asignación: preparado, no aplicado

27 de octubre de 2026. Continúa el resultado real vacío del Bloque 5.

## Resultado de inspección y lectura

El vínculo es `InstitutionalUsers(TenantId, DirectoryObjectId)` con UNIQUE en 0001;
el repositorio utiliza dos parámetros uniqueidentifier. Id PAI es independiente;
alias/correo/roles no sustituyen ese vínculo. Los CHECK rechazan GUID cero, pero
no fijan el tenant institucional. Entra y el servicio de autorización lo validan.
Las asignaciones tienen FK usuario/ficha, capacidad, habilitación, vigencia y RV;
no existe unicidad usuario/ficha/capacidad ni una regla temporal institucional
implícita en el esquema. No se encontró alta administrativa general en UserRepository:
el precedente disponible es la preparación SQL revisada L8-E4, no un endpoint.

Se ejecutó exclusivamente `scripts/sql/bloque6/read-catalog.ps1`, mediante el
observador Windows integrado anterior y System.Data.SqlClient, Shared Memory,
una conexión por comprobación, sin pooling, 5 s para conectar y 10 s por consulta.
Se confirmó PAIPOC/pai_poc_dev ONLINE y cero transacciones propias. Una lectura
obtuvo cero filas en las ocho tablas originales: usuarios, dependencias, fichas,
actividades, asignaciones, reportes, auditoría e idempotencia. No hay datos de ese
inventario que reutilizar para la lectura positiva.

Incidencias acotadas del lector nuevo: el alias ROWCOUNT sin delimitar produjo SQL
156; se corrigió a `[rowCount]`. La lectura corregida devolvió los ocho conteos
vacíos, pero no completó SCHEMA. Se corrigió la proyección del error para preservar
SqlException antes de recorrer su InnerException. La comprobación final falló en
INVENTORY con SqlException número -2 (timeout); cerró su conexión y se detuvo.
No se atribuye causa a pooling, permisos o memoria ni se cambian timeouts.

Por tanto, **el catálogo/constraints y el historial actuales no quedaron revalidados
por este bloque**. Las restricciones descritas se comprobaron en 0001 fuente y con
pruebas simuladas; no se presentan como una nueva inspección satisfactoria del
catálogo real. No se consultaron valores de identidad ni contenido institucional.
No se ejecutó DML, DDL, migraciones ni preparación/limpieza. No quedan conexiones
de estos lectores abiertas. No se afirma una comprobación DMV de otras sesiones.

## Procedimiento listo para revisión

En `scripts/sql/bloque6/README.md` se detallan inventario, parámetros privados,
guard propuesto, secuencia HTTP, permisos existentes y reversión. El archivo
`prepare-or-reverse.sql` está preparado **sin ejecutar** y exige aprobación y acción
exactas, administrador separado, destino local y Shared Memory.

Prepara seis filas futuras con prefijo `b6-20261027-r01`: usuario PAI ligado al oid
real validado, dependencia sintética, ficha positiva, ficha negativa existente,
una actividad positiva y una sola asignación `poc:read`. No habilita edición ni
reutiliza datos institucionales. La identidad real todavía no se capturó en B6;
oid y ventana permanecen parámetros privados por suministrar mediante el mecanismo
confiable validado, nunca constantes personales en Git, documentación o logs.

Idempotencia propuesta: inventario vacío permite preparación; inventario exacto
permite no-op. Cualquier fila/contenido/identidad/ventana diferente aborta, sin
adoptar vínculos preexistentes. Reversión compara exactamente las seis filas y
exige cero reportes/auditorías/idempotencia; elimina solo sus IDs y respeta orden FK
dentro de SERIALIZABLE, con rollback ante error. Reversión sin filas es no-op.
Es un borrador validado estáticamente, no una ejecución real del SQL.

La política normal sigue denegando todas las asignaciones. Se propone un guard
de composición **futuro, no implementado ni activo**, para una identidad real,
ficha/asignación exactas, ventana interior de hasta 1 h y solo lecturas existentes.
Debe comprobar proceso restringido real, herramientas/ascendencia/listener loopback,
sql-local, aislamiento y ausencia de alojamiento; ninguna variable o parámetro HTTP
basta para habilitarlo. La excepción de POST L8-E4 no sirve para este recorrido.
No se alteró la política institucional ni el validador.

La matriz preparada valida listado/detalle/actividades positivos, reportes por clave
sintética con [], y ficha negativa/actividades/reportes 404; filtro de candidatos
no amplía acceso. Sin token o con token inválido: 401. No hay catálogo de periodos
ni metas en 0001: no se inventan periodos disponibles o metas institucionales ni se
requiere 0002 para consultar ficha/actividad. El catálogo de periodos queda pendiente.

## Calidad y acciones que requieren autorización

100 pruebas dirigidas aprobadas: 13 nuevas de preparación/HTTP con identidad de
prueba, 35 de autorización, 3 de integración cliente-controladores con dobles y
49 de repositorios SQL de acceso con transporte simulado. Las pruebas detectaron
y permitieron corregir la longitud en bytes de la aprobación del SQL preparado
(56 bytes Unicode). No equivalen a SQL real ni a autenticación FUMC real nueva.
Compilación API/React, TypeScript, contratos y fronteras correctos; advertencia
conocida de bundle principal >500 kB. No se ejecutó toda la suite ni se reinició
el host/Vite. Sin secretos, tokens u object IDs personales en los archivos nuevos.

Antes de aplicar se requiere: completar comprobación real de catálogo/historial
y verificar manifiestos/huella de 0001; autorización expresa de las seis filas;
aprobación de implementar y activar el guard temporal de lectura; captura privada
del tid/oid real validado; y autorización de la reversión selectiva después de la
prueba. PAIPOC_Test conserva sus permisos y no recibe DELETE. No se habilitan
escrituras del cliente institucional, envío o permisos Entra.

Rama `feature/arquitectura-persistencia-pai`, sin staging, commit, push ni despliegue.
Se conservan los cambios acumulados de bloques anteriores. Dictamen: preparación
disponible para revisión; **lectura positiva todavía no habilitada**.
