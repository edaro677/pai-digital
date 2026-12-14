# Bloque11 — activación condicionada y bloqueo del destinatario

## Resolución posterior autorizada — 11/12/2026

El plan intensivo autorizó corregir el destinatario: se aplicaron exactamente los ocho GRANT directos a PAIPOC_Test, sin membresías ni privilegios adicionales. Verificación administrativa independiente:8/8 efectivos; privilegios administrativos/DDL/DELETE ausentes; catálogo histórico sin cambios. Verificación desde la consola Windows real restringida: PROGRESS_READ_ONLY, SqlUnitOfWork, progressEnabled=true, goalRows=0, evidenceRows=0, submissionFound=false, writes=0, restrictedSqlIdentityVerified=true. **B11 resuelto; progreso SQL técnicamente disponible.**

La [revisión R2](security/progress-runtime/r2/README.md) conserva R1 e históricos. Huella inicial7a15da5f97e76f389b8862eafb4cb9a7e18c44cad5e690c1ef9653b81f9591a3; posterior69b40e79371bbbd089a02cef620c01f677fd64ffc72898499ec283d675b19ccf. Un error102 de composición del lote se corrigió antes de cualquier GRANT; se comprobó inventario y seguridad sin cambios antes del intento correcto. No se cambió configuración del motor ni se ejecutó DML funcional.

El contenido siguiente conserva el diagnóstico inicial; sus afirmaciones de bloqueo fueron superadas por esta autorización y evidencia. El envío institucional y las escrituras React siguen bloqueados. Nuevas capacidades de formulación/revisión funcionan en laboratorio; 0003 queda propuesta, no aplicada.

11 de diciembre de 2026. **Activación SQL real no completada: BLOCKED_GRANTEE_BINDING.** Se siguió la instrucción de detener concesiones ante una inconsistencia y continuar con código independiente. No se ejecutaron GRANT, cambios de rol ni DML funcional.

## Diferencia comprobada antes de conceder

La propuesta B10 contiene cuatro SELECT (ActivityGoals, ReportEvidence, ReportSubmissions, EvidenceVerifications), tres INSERT (las tres últimas) y UPDATE únicamente de IdempotencyRecords.OutcomeProgressJson, todos destinados a **pai_api_runtime**. El rol existe, conserva30 entradas de permisos y no tiene miembros. PAIPOC_Test no pertenece a él: membresía0, comprobación efectiva IS_MEMBER=0. Sus lecturas anteriores no demuestran pertenencia a ese rol; la propuesta B10 asumía incorrectamente que el destinatario alcanzaba al usuario.

Aplicar esos GRANT al rol vacío no habilitaría a PAIPOC_Test. Añadirlo al rol implicaría una membresía no autorizada y heredaría otros permisos; sustituir silenciosamente el destinatario tampoco cumple la orden de comparar la lista exacta y detenerse ante diferencias. **Concesiones ejecutadas:0. Permisos nuevos efectivos:0 de8.**

Las ocho operaciones siguen siendo las necesarias para la capacidad completa existente; no se añadió una novena. La diferencia es el destinatario. Para continuar debe aprobarse explícitamente la corrección del destinatario de esos mismos ocho permisos, preferiblemente concesión directa al principal SQL restringido, sin membresías ni privilegios adicionales, y revisar su huella de autorización antes de ejecutar. No se preparó una ampliación de roles como alternativa automática.

## Integridad y huellas

Conexión nativa integrada, PAIPOC/pai_poc_dev ONLINE, Shared Memory, identidad administrativa existente separada y sin interferencias incompatibles. Manifiestos y registros0001+0002 comprobados; doce tablas vacías. Ningún archivo SQL/manifiesto de migración histórica ni SchemaMigrations se modificó.

- Huella histórica0002 y catálogo actual: `7095e48df8901255e71c2a2704359b3e049f55d3a48a7707b99b2a670f138ac9`.
- Huella observada de autorización `B11_PROGRESS_RUNTIME_R1`: `7a15da5f97e76f389b8862eafb4cb9a7e18c44cad5e690c1ef9653b81f9591a3`, idéntica antes/después de las comprobaciones. Es una línea base observada, **no evidencia de concesiones aplicadas**.
- [Revisión versionada](security/progress-runtime/r1/README.md): conserva verificadores históricos; normaliza solo el delta exacto y detecta cambios ajenos en permisos/membresías de base y servidor. Modo autorizado rechazado con SQL52502. El conflicto de collation468 del nuevo verificador se corrigió solo en esta revisión; también se corrigió la colisión de la variable Mode del helper y una continuación PowerShell, sin cambios SQL persistentes.

Permisos efectivos comprobados mediante EXECUTE AS LOGIN del principal restringido y REVERT, no mediante nuevas credenciales ni tokens: sysadmin0, db_owner0, db_ddladmin0, CONTROL de base0, ALTER ANY ROLE0, DELETE sobre Reports/ReportEvidence0. No se afirma haber arrancado un nuevo host Windows bajo PAIPOC_Test en esta intervención. Conexiones cerradas y no se crearon procesos permanentes.

## Código integrado sin activar privilegios ausentes

La composición confiable de sql-local solicita progreso `when-compatible`. En cada transacción se comprueban esquema y ocho permisos; solo entonces se expone SqlProgressRepository, reutilizando servicios, codecs, historial, metas y referencias de evidencia actuales. No se mantiene caché positiva.

Si falta compatibilidad, las lecturas básicas continúan en la misma transacción SQL, sin sustitución por memoria. Las mutaciones se bloquean antes de emitir DML, incluida la reserva de idempotencia: no se permite omitir comprobaciones de envíos existentes porque la fachada de progreso esté ausente. Un error SQL real se propaga saneado, revierte y cierra; no se convierte en ausencia de capacidad.

Estado actual: progreso SQL deshabilitado por permisos ausentes. Persistencia memory por defecto, autenticación Entra, política de denegación y guardas de aislamiento conservadas. No cambia el frontend/Dashboard; el cliente institucional continúa bloqueando escrituras antes de adquirir token o emitir HTTP. SubmissionPolicy y EvidenceVerifier reales permanecen sin proveedor/reglas, y el envío no se habilita.

Las lecturas SQL reales validaron catálogo, inventario, destinatario y permisos. Activación positiva, asociación real de evidencias y nuevos ensayos HTTP/SQL no se declaran validados. Los escenarios positivos, revocación, rollback y aislamiento se probaron con dobles; no se crearon fixtures persistentes ni un guard nuevo para forzar resultados.

## Calidad, Git y continuación

166 pruebas dirigidas aprobadas (incluyen8 de B11, sin sumar ejecuciones repetidas), TypeScript/compilación API y React, contratos/fronteras y git diff --check correctos. Los8 casos B11 se comprobaron de nuevo después de ampliar la normalización de seguridad; el rechazo nativo52502 es esperado, no un permiso concedido. Advertencia conocida del bundle React557kB.

Rama feature/arquitectura-persistencia-pai, HEAD58fe2ac351c15c9be57332e52a7093d63793c1bb.37 archivos pendientes: se preservan los31 de B10 y se añaden seis archivos de B11; cambios legítimos adicionales sobre composición/UnitOfWork y documento maestro ya incluidos en los pendientes. Staging0, sin commit/push/merge/despliegue, sin borrados ni cambios SQL/manifiestos históricos. Temporales y compilados excluidos; revisión de patrones sensibles sin alertas.

Siguiente acción concreta: resolver explícitamente el destinatario SQL de los mismos ocho permisos. No se necesita ampliar su lista ni conceder DELETE/DDL/administración. La revisión debe vincular al principal restringido efectivamente utilizado y definir el delta de seguridad sobre la línea base observada antes de cualquier concesión. Hasta entonces, mantener progreso SQL y las escrituras denegadas. No se abre un ensayo de datos ni se repiten migraciones o respaldos.
