# Autonomía funcional de formulación — implementación aislada

Fecha: 17/12/2026. Copia de trabajo: `D:\PAI\pai-digital-react-autonomy`. Base funcional copiada del árbol de trabajo de presentación, incluidos sus cambios pendientes; no solo del último commit. No se copiaron .env, documentos Word/Excel privados, recibos, logs, compilados, secretos ni perfiles. Dependencias existentes reutilizadas sin instalaciones. Repositorio Git aislado inicializado sin commits ni remoto; la rama y HEAD del proyecto original no se modificaron.

## Resultado de desarrollo

Implementadas las cuatro capacidades, integradas en los seis módulos existentes y desactivadas por defecto. La aplicación de presentación no se sustituyó ni se reinició. No se hicieron lecturas o escrituras en SQL/Graph reales durante esta intervención. No se repitieron ensayos de infraestructura, B9 o B11. Los resultados siguientes son de compilación y pruebas con dobles, no una nueva validación institucional real.

1. **Crear ficha:** Planeación elige dependencia y vigencia de su autorización privada, diligencia nombre/ciclo y justificación. Una sola transacción crea ficha, ámbito inmutable, acceso de lectura del creador y comando con evento auditable. No crea usuarios ni dependencias ni concede edición de avances al administrador.
2. **Metas e indicadores:** el formulario institucional nuevo admite alta de metas con código, descripción, indicador y unidad. No precarga C002-M01 ni datos de negocio. El tipo de iniciativa se elige expresamente; no se infiere que sea un proyecto ni se inventa un color institucional. Conserva las restricciones existentes sobre modificar metas de una vigencia iniciada.
3. **Actividades y programación:** reutiliza PlanningService/ActivityRepository y añade los controles institucionales de creación. Permite diligenciar pesos, productos, fuente, presupuesto y T1–T4. Pesos exactos por meta, sin flotantes. La formulación y su catálogo local de indicadores se guardan atómicamente. El catálogo anual previo de la presentación no se modifica.
4. **Aprobación del gestor:** propuesta pendiente primero, aprobación explícita después. Solo candidatos privados previamente aprobados, habilitados y vinculados por tenant/object ID a un usuario PAI existente. Comprueba propietario, ficha, ventana, versión de catálogo, pesos e inexistencia de aprobación/asignaciones superpuestas. Activa exactamente lectura y edición de borradores; no roles SQL/Graph/Entra, envío o revisión institucional.

La asignación del gestor no cambia por inferencia los responsables del catálogo ni los permisos de otros usuarios. No hay actualización o eliminación de fichas existentes por este módulo. Las actualizaciones de borradores y evidencias usan los servicios vigentes, conservando concurrencia, auditoría, intención durable de carga e idempotencia. Los eventos de ficha/actividad/propuesta/activación se conservan en PlanningCommands; el catálogo conserva su historial y los reportes su auditoría existente. Las propuestas originales no se sobrescriben al aprobarlas.

## Arquitectura y aislamiento

- Nueva composición explícita: `api/src/composition/formulationAutonomy.ts`. Construye SqlUnitOfWork con progress/formulation/autonomy compatibles; no selecciona memoria ni laboratorio. La inyección de una unidad de trabajo en pruebas es un doble y no un modo disponible para el usuario HTTP.
- Nueva entrada preparada: `api/scripts/formulation-autonomy-http.mjs`, **7072** loopback. No se ejecutó. Importarla no inicia host ni conexiones. Verifica identidad Windows restringida, usuarios/dependencias aprobados y compatibilidad SQL antes de escuchar.
- El frontend debe conservar **http://localhost:5173/**, origen Microsoft ya registrado. No se propuso otra URI Entra. Para usar esta copia habrá que autorizar el relevo del frontend después de la presentación; no arrancarla ahora en el puerto ocupado ni detener el Vite actual. API original 7071 permanece separada.
- Cliente nuevo con marca privada de runtime, autenticación access token, transporte sin cookies, redirecciones ni almacenamiento de tokens propio. Requiere respuesta institutional-api/autonomy/SQL. Una variable frontend no concede autorización backend.
- Configuración privada: approvalReference, tenant, namespace nuevo, vigencias, dependencia(s), ventana, administradores y gestores elegibles. Roles y ámbitos no proceden del cuerpo HTTP ni de correos. No se reutilizaron las identidades actuales en ningún nuevo ámbito durante el desarrollo.
- Opcional `earlyReporting` exige aprobación independiente identificada y periodos concretos: permite probar los cuatro trimestres de 2027 durante otra fecha exclusivamente dentro del nuevo ámbito. No altera el reloj ni la política general y no puede aplicarse a las filas del piloto anterior.
- SQL revisa esquema y permisos en cada transacción. Autonomy es opcional y apagado en los constructores anteriores. Scope y portfolio por ficha no se exponen si no se solicita esta capacidad desde composición confiable.
- El namespace privado y PlanningFichaScopes impiden utilizar esta entrada para modificar o descubrir la ficha anterior de presentación. El acceso del gestor sigue requiriendo asignaciones SQL vigentes y su cuenta habilitada.

## Archivos principales

| Área | Archivos |
|---|---|
| Dominio/contratos | `api/src/domain/autonomy.ts`, `domain/formulation.ts`, `application/ports/autonomy.ts`, `ports/unitOfWork.ts`, `ports/formulation.ts` |
| Aplicación/HTTP | `api/src/application/planning/autonomy.ts`, `application/planning/portfolio.ts`, `composition/formulationAutonomy.ts` |
| SQL | `api/src/infrastructure/sql/repositories/autonomy.ts`, `repositories/formulation.ts`, `sql/unitOfWork.ts`, `composition/sql.ts` |
| React | `src/api/formulationAutonomy.ts`, `api/contracts.ts`, `features/institutional/AutonomyFichaPanel.tsx`, `AutonomyAssignments.tsx`, `InstitutionalWorkspace.tsx`, `features/planning-workspace/FormulationPanel.tsx`, `PlanningWorkspace.tsx` |
| Operación | `api/scripts/PaiFormulationAutonomy.psm1`, `formulation-autonomy-http.mjs`, extensión compatible del host loopback existente en esta copia |
| Propuestas | `api/migrations/0004_formulation_autonomy/{up.sql,verify.sql,down.sql,sha256.json}`, `api/security/formulation-autonomy/r1/grant.proposed.sql` |
| Pruebas | `api/tests/formulation-autonomy.test.mjs`, `autonomy-sql-client.test.mjs`, `fixtures/autonomy.mjs` |

El manifiesto de entrega enumera los archivos cambiados/nuevos y sus SHA-256. Los verificadores y migraciones 0001–0003 permanecen sin modificaciones. Solo se amplió la lista explícita del verificador de arquitectura para estos módulos, conservando las prohibiciones anteriores.

## Verificación ejecutada

- Compilación API TypeScript y contratos: correctos.
- Límites de arquitectura: correctos; activación explícita, sin publicación habilitada.
- TypeScript React y Vite build: correctos. Persiste aviso de bundle principal mayor de 500 kB (557,41 kB); no se cambiaron límites para ocultarlo.
- Suite aislada completa: **1.275/1.275 aprobadas, cero fallos u omitidas**. Un primer pase falló únicamente en el ensayo histórico de filtros Git, porque la copia no tenía repositorio para aplicar .gitattributes; se inicializó Git sin commit y la prueba pasó sin cambiar bytes históricos ni verificadores.
- Tras el endurecimiento final de GET con body y de compatibilidad de esquema: **18/18 pruebas dirigidas aprobadas**. Incluyen rollback, replay y conflicto, dependencias/perfiles fuera de alcance, ventanas, usuario revocado, aprobación con versión obsoleta, no duplicación, consulta HTTP, comparación anual 55 %, SQL parametrizado y React renderizado (no solo búsqueda de texto).
- Documento: prueba aislada con proveedor doble comprobó carga una sola vez, replay sin segundo PUT, asociación, consulta de versión/integridad e historial. No accedió a Graph real. El adaptador Graph existente se reutiliza en el host preparado.
- Importación del nuevo host: sin inicio ni conexiones. Script operador: análisis de sintaxis correcto. Pendiente comprobarlo con credenciales reales y esquema autorizado.
- **No se afirma que 0004 haya sido ejecutada o validada por SQL Server.** El SQL está propuesto, con guard administrativo, destino y manifiesto; requiere ensayo autorizado antes de aplicación real.

## Única autorización agrupada necesaria para la prueba real

### A. Esquema nuevo, después de la presentación

Autorizar ensayo de **0004_formulation_autonomy** en la base de validación autorizada y, solo si es satisfactorio, su aplicación en `PAIPOC/pai_poc_dev`. Añade **dos tablas**: PlanningFichaScopes (ficha/vigencia/creador/aprobación/ventana/RV, inmutable) y PlanningFichaPortfolios (configuración por ficha/vigencia, FK al scope y RV), más la fila técnica de historial de migración. No altera tablas funcionales antiguas ni sus 30 filas. La base pasaría de 17 a 19 tablas funcionales. No cambiar verificadores históricos; evaluar la huella nueva con 0004.

Antes de aplicar: comprobaciones inmediatas de identidad, destino ONLINE, recursos, catálogo, inventario y huella conservada; no ensayo de carga o respaldo/restauración repetidos por rutina. No ejecutar durante la presentación. El down propuesto **rechaza la retirada destructiva automática**: un fallo de activación se atiende deteniendo solo la copia nueva y conservando datos; retirar esquema o restaurar respaldo exige procedimiento e inventario revisados aparte.

### B. Permisos mínimos candidatos

| Objeto | Permisos candidatos |
|---|---|
| pai.Dependencies | SELECT, únicamente si falta |
| pai.Fichas | INSERT |
| pai.Activities | INSERT |
| pai.AccessAssignments | INSERT |
| pai.PlanningFichaScopes | SELECT, INSERT |
| pai.PlanningFichaPortfolios | SELECT, INSERT, UPDATE(ConfigurationJson) |

Son **nueve candidatos concretos**, no nueve concesiones necesariamente faltantes. Aplicar únicamente la diferencia contra permisos efectivos de PAIPOC_Test, mediante identidad administrativa separada y verificación posterior. Si existe DENY o una inconsistencia, detener sin reemplazar la denegación ni inferir privilegios. No SELECT global, UPDATE general, DELETE, DDL runtime, membresías de roles ni cambios de Entra/Graph. Falta revisar la huella efectiva real para 0004; no se consultó ni modificó durante esta intervención.

### C. Ámbito y datos de la nueva prueba

Confirmar en una sola matriz privada: dos cuentas existentes o nuevas ya resueltas por Entra; sus usuarios PAI habilitados existentes; administrador funcional y gestor; dependencia existente aprobada; namespace nuevo; vigencia **2027**; inicio/fin de acceso; y aprobación expresa de reporte anticipado **2027-Q1, Q2, Q3 y Q4** durante esa ventana. La matriz debe incluir la creación manual de fichas, metas, actividades, catálogos, asignaciones por aprobación y borradores dentro del ámbito, y cargas nuevas de evidencia de hasta 4 MiB/archivo, un intento por reporte, en el Drive ya autorizado. No precargar C002-M01. No asignar accesos hasta que Planeación los apruebe en la interfaz. No usar las dos cuentas del piloto en el ámbito nuevo sin esta autorización.

Captura y entrega de la matriz exclusivamente mediante el mecanismo privado local, nunca OIDs, secretos o tokens en chat/Git. Si se reutilizan las dos identidades ya capturadas, se requiere aprobación explícita para el ámbito nuevo y verificación de su correspondencia SQL; no volver a aprovisionar sus usuarios. Conservar los datos de la prueba hasta que el responsable autorice su retirada selectiva.

### D. Arranque aislado y relevo frontend

Autorizar el uso de la copia nueva y el relevo del frontend **solo cuando termine la presentación**. No requiere Entra nuevo: se conserva origen 5173 y scope aprobado, conectando a API 7072. Conservar la copia original y sus datos, con sus restricciones y ventana originales; no extenderla implicitamente. Volver al codigo anterior no revierte 0004: sus verificadores historicos pueden rechazar el nuevo catalogo o los nuevos permisos. Revisar compatibilidad de arranque con la huella versionada; no prometer un retorno automatico a un esquema anterior. Por eso la aplicacion real se propone solo despues de la presentacion.

Tras completar A–D, en la consola restringida y con los objetos privados revisados en memoria:

```powershell
Import-Module 'D:/PAI/pai-digital-react-autonomy/api/scripts/PaiFormulationAutonomy.psm1'
Start-PaiFormulationAutonomy -Configuration $approvedAutonomyConfiguration -IdentityConfiguration $approvedServerIdentityConfiguration -ApprovedDigest $approvedDigest -WithSharePoint -DocumentUploadsApproved
```

Estos objetos son la configuración privada aprobada, no valores de ejemplo ni variables ya creadas por este documento. El arranque rechaza su ausencia. El secreto Graph se solicita con entrada oculta y se transfiere solo por stdin al hijo; no se almacena. No se usa el Initialize/aprovisionador de las 13 filas del piloto anterior. FORMULATION_AUTONOMY_READY solo aparece después del preflight SQL/identidades y del proveedor configurado.

React, después del relevo autorizado y de configurar **solo** los mismos valores públicos VITE_ENTRA_CLIENT_ID y VITE_ENTRA_TENANT_ID del entorno aprobado:

```powershell
Set-Location 'D:/PAI/pai-digital-react-autonomy'
$env:VITE_PAI_API_BASE_URL='http://127.0.0.1:7072'
$env:VITE_PAI_API_SCOPE='api://aca30f77-872a-4cc5-a540-0a7547d95f53/access_as_user'
$env:VITE_PAI_FORMULATION_AUTONOMY='1'
Remove-Item Env:VITE_PAI_INSTITUTIONAL_PILOT,Env:VITE_PAI_B9_DRAFT_TRIAL -ErrorAction SilentlyContinue
& 'D:/PAI/tools/pai-local-24.22.0-4.16.0/node.exe' node_modules/vite/bin/vite.js --host 127.0.0.1 --port 5173 --strictPort
```

URL: **http://localhost:5173/**. No demo.html, dobles ni memoria como alternativa de runtime. No se iniciaron estos procesos durante el desarrollo. El origen 5180 no se propone para evitar cambios de redirección Microsoft.

## Prueba manual: C002-M01 sin precarga

1. Administrador: conectar Microsoft/API. Fichas → Crear ficha PAI. Seleccionar dependencia/vigencia aprobadas, escribir nombre/ciclo y justificación y crear una vez. Seleccionar la nueva ficha en el listado.
2. Actividades y Metas: completar línea, iniciativa, su tipo (plan/programa/proyecto), compromiso y la primera meta con código **C002-M01**, descripción, indicador y unidad. Los campos de negocio arrancan vacíos. El usuario PAI inicial identifica al responsable de formulación; la asignación del gestor se gestiona por separado.
3. En Crear actividad, escribir descripción y justificación y crear cada una de las cuatro actividades. Los identificadores técnicos son generados, no se inventan identidades ni datos institucionales. Completar los bloques que aparecen con los pesos **40, 20, 20 y 20**, producto, fuente y presupuesto elegidos para la prueba.
4. Para reproducir las razones del ejemplo, programar **1** en los trimestres indicados abajo y dejar los demás vacíos. No cargar archivos Excel ni pulsar un seed. Guardar formulación una vez con justificación; confirmar versión/historial. Las validaciones exigen pesos exactos 100 % por meta.

| Actividad | Peso | Programado T1/T2/T3/T4 | Cantidad alcanzada T1/T2/T3/T4 | Aporte anual Excel |
|---|---:|---|---|---:|
| 1 | 40 % | 1 / 1 / 1 / 1 | 1 / 1 / 1 / 0 | 30 % |
| 2 | 20 % | 1 / 1 / 1 / 1 | 1 / 1 / 1 / 0 | 15 % |
| 3 | 20 % | vacío / vacío / 1 / 1 | sin reporte / sin reporte / 1 / 0 | 10 % |
| 4 | 20 % | vacío / vacío / vacío / 1 | sin reporte / sin reporte / sin reporte / 0 | 0 % |
| Total | 100 % | | | **55 %** |

5. Administrador: en Asignación controlada seleccionar al gestor aprobado, justificar y Registrar propuesta. Confirmar que aún figura pendiente; después revisar ficha/ventana, escribir justificación y pulsar **Aprobar y activar gestor** una vez. La confirmación concede lectura y borradores solo para esa ficha. Si cambió el catálogo, consultar de nuevo antes de otra aprobación deliberada; no repetir resultados ambiguos.
6. Cerrar sesión y conectar la segunda cuenta. Consultar ficha/programación. En Registro de avances seleccionar actividad y periodo; cargar cada combinación programada y escribir manualmente cantidad, logros y dificultades. Crear los once reportes de la tabla; no crear reportes en trimestres sin programación. La excepción temporal para cuatro periodos debe estar aprobada; de lo contrario el servidor conserva la denegación normal.
7. Editar un borrador y consultar su auditoría; no cambiar actividad/periodo del reporte creado. En Evidencias seleccionar reporte y un archivo propio permitido; cargar/verificar/asociar una sola vez. Consultar verificación individual. No afirmar existencia de visor o aprobación institucional; no alterar documentos previos.
8. Volver a Planeación. Dashboard → indicadores operativos y cumplimiento, periodo 2027-Q4. Verificar **55 % en la comparación anual Excel**. Con los cuatro ceros T4 explícitos el general T4 será 0 %; si se dejan reportes T4 ausentes, Excel anual sigue 55 % y general T4 es no calculable. No convertir ausencia en cero dentro del modelo general.
9. Consultar Seguimiento, evidencias e historial con ambas cuentas. Comprobar denegación de creación/formulación/activación por gestor y ausencia de acceso a fichas ajenas. Envío, validación, socialización, cierre y reapertura no tienen rutas habilitadas.
10. Con autorización de reinicio de **la API nueva**, detener/reiniciar solo su proceso desde la misma configuración privada. Volver a consultar ficha, cantidades, evidencia e historial. SQL debe conservarlos; esta comprobación real está pendiente, no se sustituye por el doble de pruebas. No hay limpieza automática.

## Limitaciones vigentes

No se aplicó 0004 ni se concedieron permisos. No se ha validado esta versión nueva con SQL/Entra/SharePoint reales ni con navegación autenticada en navegador: está bloqueado deliberadamente hasta aprobar A–D. La prueba documental real anterior del piloto sigue siendo un antecedente, no prueba automática de los endpoints nuevos. Persisten el riesgo histórico de memoria/conectividad SQL y el aviso de bundle. El indicador de resultado de meta, porcentaje institucional, acumulado oficial al corte, TRD y circuitos de revisión pendientes no se inventan ni se habilitan. No visor documental. Ningún commit, push, merge o despliegue.
