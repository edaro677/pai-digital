# Bloque 2 — React y API autenticada

## Actualización Bloque 4 — preparación sin operaciones sensibles

Se añade preflight sin credenciales (`api/scripts/institutional-readiness.mjs`), validación temporal de configuración pública y recuperación explícita de sesión expirada. La API real sigue solo lectura; la renovación no reintenta solicitudes y conserva el periodo al reconectar. Metadatos públicos de Entra comprobados; inicio de sesión FUMC y host local quedan pendientes de interacción. SqlClient confirmó 0001 presente/0002 ausente tras un HYT00 del cliente nativo, sin escrituras. Procedimiento completo, aprobación mínima, límites de la antigua excepción L8-E4 y requisitos SharePoint en `Bloque4_Validacion_Institucional.md`. No se modifica la configuración Entra ni la política de denegación.


## Actualización Bloque 3 — escritura solo con dobles

Los mismos formularios se habilitan exclusivamente para instancias del doble controlado en desarrollo local. Ejecutar `npm run test:forms` y abrir `/forms-test.html` en 127.0.0.1:5187. No tiene transporte HTTP, token ni SQL; no habilita POST/PATCH del cliente institucional ni cambia el proxy GET. Las referencias y la auditoría se simulan, sin archivos. Véase `Formularios_Dobles_Locales.md` para recorrido, fallos, pruebas y límites. Las restricciones institucionales de este documento permanecen vigentes.


## Alcance implementado

Los módulos principales Gestionar PAI, Reporte trimestral, Validación de avances,
Evidencias y Dashboard comparten una instancia de `InstitutionalWorkspace` por
cuenta MSAL. Reutilizan `PlanningWorkspace` con un cliente GET autenticado. Se
conservan ficha, actividad y periodo al navegar; cambiar de cuenta desmonta el
contexto. Inicio y Espacio funcional conservan su composición previa.

El laboratorio sigue siendo explícito y separado: `/demo.html` o Espacio funcional,
solo desarrollo local, `/demo-api`, datos y JWT de pruebas. El cliente institucional
no consulta `/demo-api`, `/session` ni `/audit`, ni recurre a datos de laboratorio
cuando falla. La auditoría institucional no dispone de endpoint de consulta: se
indica como **no disponible**, sin afirmar que no existen eventos. El adaptador de
vista omite la consulta interna de auditoría en este modo; no fabrica eventos.

### Endpoints conectados para lectura

| Endpoint GET existente | Uso React |
|---|---|
| `/api/poc/fichas` | Descubrimiento de fichas autorizadas y selector |
| `/api/poc/fichas/{id}` | Contexto de ficha |
| `/api/poc/fichas/{id}/actividades` | Actividades, relación con ficha |
| `/api/poc/fichas/{id}/reportes?period={period}` | Seguimiento, carga de borradores y Dashboard |
| `/api/poc/reportes/{id}` | Detalle y versión del borrador |
| `/api/poc/reportes/{id}/evidencias` | Declaraciones existentes y conteos operativos |

El cliente también admite la ruta GET existente de consulta de envío, pero no se
añade una nueva pantalla ni se activa el envío. No hay endpoints institucionales
de catálogo de metas/indicadores/responsables, observaciones de revisión o historial
de auditoría que puedan conectarse sin definir contratos adicionales.

**Solo lectura institucional:** tanto el cliente como los formularios y handlers
de interfaz bloquean POST/PATCH y asociación. La revisión automática rechazó su
activación por la restricción de no realizar escrituras institucionales. El flujo
completo de creación, edición, recuperación idempotente y asociación continúa
operativo exclusivamente en el laboratorio memory. No se ha ejecutado ningún POST
institucional ni se ha activado L8-E4.

## Configuración temporal y autenticación

No se cambian `.env`, registros Entra, consentimientos, `msalConfig`, validadores,
asignaciones ni permisos. En una consola frontend autorizada, usar solo variables
del proceso. Ejemplo **si localhost:5173 ya es el redirect URI aprobado**:

```powershell
$env:VITE_PAI_API_BASE_URL = 'http://localhost:5173'
$env:VITE_PAI_API_SCOPE = 'api://aca30f77-872a-4cc5-a540-0a7547d95f53/access_as_user'
$env:PAI_DEV_API_PROXY = 'http://127.0.0.1:7071'
npm run dev -- --host 127.0.0.1 --port 5173 --strictPort
```

No iniciar otro proceso si ese puerto ya está ocupado. El proxy institucional está
apagado por defecto; cuando se habilita admite únicamente GET desde loopback al
destino fijo 127.0.0.1:7071. Rechaza headers del laboratorio, cuerpos y escrituras.
No cambia CORS, autenticación o configuración del host Functions. Permite mantener
la comunicación same-origin en desarrollo. Para una API HTTPS con CORS ya
autorizado, configurar su origen explícito y omitir `PAI_DEV_API_PROXY`; no se
aceptan rutas, credenciales, query ni fragmentos en la URL base.

El host se prepara por el procedimiento local existente bajo PAIPOC_Test y las
herramientas independientes validadas. Debe recibir su configuración de identidad
API temporal ya aprobada; no copiar JWT ni object ID al repositorio. No se inició
ese host ni se cambió su configuración durante este bloque.

En el módulo, pulsar **Conectar API institucional**. MSAL solicita el access token
del scope aprobado para la cuenta actual; las lecturas usan adquisición silenciosa.
No se usa ID token como Bearer, no hay almacén adicional de tokens ni logging de
credenciales. Se conserva la caché MSAL preexistente. La firma/issuer/audience,
cliente, scope y autorización se verifican en el servidor, no se simulan en React.
La política predeterminada de denegación continúa intacta: una cuenta autenticada
puede recibir lista vacía/404 sin que ello autorice crear asignaciones.

Errores 401/403 retiran el contexto visible; 404 no revela existencia; 409 no
sobrescribe datos. No hay reintentos automáticos. Reconectar vuelve a ejecutar GET
y conserva la ficha y el periodo si siguen entre los datos autorizados. Un 409 de
consulta de evidencias se muestra como inventario no confirmado: no se convierte
en cero ni se atribuye automáticamente a la migración. Las demás denegaciones se
propagan. Las cantidades permanecen como texto exacto y las versiones son opacas.

## Persistencia comprobada y preparación SQL

Una conexión nativa independiente de lectura confirmó PAIPOC/pai_poc_dev ONLINE,
Shared Memory, identidad observadora separada, `0001_initial` presente,
`0002_report_progress` ausente y cero tablas nuevas de progreso. Cerró correctamente
y no ejecutó escrituras. No se repitió el diagnóstico histórico HYT00 ni respaldos.

El arnés existente `pwsh -NoProfile -File api/tests/integration/sql-migration-0002.ps1 -Run`
se ejecutó una vez en `pai_poc_migration_test`, previamente ausente. Aplicó/verificó
0001/0002, persistió datos sintéticos de evidencia/verificación/envío/auditoría e
idempotencia, comprobó rowversion, lectura independiente, unicidad y rollback de FK.
Rechazó down con datos, limpió inventario selectivo, ejecutó down/verify de 0001 y
eliminó la base por su identidad exacta. Resultado OK; sin acceso del arnés a
pai_poc_dev. La prueba de envío y archivo fue sintética y no habilita el envío
institucional. Este arnés ejecuta SQL directo: **no es una nueva validación real de
SqlProgressRepository a través de HTTP**.

`SqlProgressRepository`, codecs y `SqlUnitOfWork({progress:true})` ya implementan la
capacidad requerida; se reutilizan sin cambios. Sus pruebas con transporte doble
verifican contratos, atomicidad, versiones, snapshots e incompatibilidad de esquema.
La fábrica HTTP normal sigue sin pasar `progress:true` y memory continúa como
predeterminado. Ninguna respuesta React permite inferir cuál persistencia usa el
host: el origen se identifica como API, no como SQL confirmado.

### Secuencia pendiente para desarrollo duradero

1. Obtener autorización específica de aplicación de 0002 y satisfacer las condiciones
   de respaldo acordadas; conservar el respaldo recuperable ya validado, sin repetirlo.
2. Confirmar manifiestos, destino y 0001; aplicar exclusivamente up/verify de 0002
   mediante el procedimiento revisado. No hacerlo como efecto de iniciar HTTP.
3. Revisar, con autorización separada, los permisos mínimos sobre nuevas tablas y
   columnas para PAIPOC_Test. No se consultaron ni ampliaron en este bloque.
4. Tras verificar el esquema, habilitar desde composición confiable la opción existente
   `progress:true` del SqlUnitOfWork. No habilitarla desde parámetros HTTP ni permitir
   fallback a memoria. La política/verificador de envío siguen sin instalarse.
5. Autorizar por separado las escrituras API/cliente y el ensayo de datos sintéticos,
   identidad/asignaciones, inventario exacto y limpieza. Una creación ambigua se
   recupera con su clave original; no se repite como otra operación.
6. Verificar desde conexión nueva y tras reiniciar HTTP, conservar evidencia sanitizada
   y comprobar inventario final. No restaurar ni limpiar datos imprevistos automáticamente.

## Documentos y archivos

Se reutiliza `EvidenceVerifier` de `application/ports/progress.ts`, desacoplado del
proveedor: exige versión inmutable, digest y autorización por reporte/usuario.
`EvidenceInput` declara referencias opacas; `VerifiedFile` y `AcceptedEvidence`
permanecen separados. No se inventa un proveedor SharePoint, una carga de archivos
ni un endpoint nuevo. Seleccionar repositorio documental, permisos y verificación
confiable es requisito del bloque posterior.

## Evidencia y Bloque 3

985 pruebas API aprobadas en una ejecución integral de cierre, incluida la
regresión del laboratorio y los repositorios SQL con dobles; contratos, fronteras,
TypeScript y compilación correctos. Advertencia conocida de bundle >500 kB.
Navegador: 5 comprobaciones de laboratorio y 8 institucionales **con dobles de
interfaz**, sin excepciones JS y con adaptación móvil. Dos pruebas cliente/HTTP
usan controladores existentes, JWT de fixture y servidor loopback de pruebas; no
son nuevas pruebas con credenciales institucionales reales. Artefactos ignorados
en `api/.test-tmp/block2/`; no contienen tokens reales.

Bloque 3: configurar el origen permitido e iniciar sesión real para comprobar las
lecturas React/API con la política actual; obtener decisiones de asignaciones y
contratos faltantes. Activar escrituras solo con autorización específica. SQL
duradero y proveedor documental tienen criterios independientes; no se deben
declarar validados por pruebas memory o con dobles. Sin commit, push ni despliegue.
