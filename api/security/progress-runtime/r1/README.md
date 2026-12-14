# Autorización de progreso — r1

Revisión nueva, independiente de las migraciones históricas. Estado observado el 11 de diciembre de 2026: **BLOCKED_GRANTEE_BINDING**. No constituye autorización aplicada ni concede permisos.

`manifest.json` fija el verificador histórico 0002, el nuevo verificador, la huella original y la instantánea inicial de seguridad. `verify.sql` conserva todas las sentencias históricas de catálogo/constraints/historial fuera de una extensión explícita y una proyección de resultados nueva. Las pruebas reconstruyen byte a byte el original eliminando únicamente esa extensión.

La comparación histórica retira solo ocho filas GRANT exactas al rol pai_api_runtime: cuatro SELECT, tres INSERT y un UPDATE de columna. No ignora GRANT WITH GRANT OPTION, DENY, permisos generales ni otros destinatarios. Una segunda comparación incluye todos los permisos y membresías de base/servidor; al normalizar solo el delta aprobado debe conservarse la huella inicial. No se reescribe SchemaMigrations.

El modo `authorized` exige además exactamente un miembro del rol, coincidente con el principal restringido, y las ocho concesiones exactas. Actualmente el rol está vacío y PAIPOC_Test no pertenece a él: SQL52502 impide declarar activación. Añadir membresía o cambiar el destinatario no está implícito en esta revisión. Resolver ese desacuerdo requiere decisión explícita y revisar la revisión de autorización correspondiente; no editar los verificadores históricos.

Comprobaciones locales, sin concesiones:

```powershell
# Solo archivos; cero conexiones.
& './api/scripts/inspect-progress-authorization.ps1'
# Solo lecturas administrativas, con impersonación SQL y REVERT para permisos efectivos.
& './api/scripts/inspect-progress-authorization.ps1' -Mode Read
# También lector: exige destinatario y concesiones; ahora rechaza con52502.
& './api/scripts/inspect-progress-authorization.ps1' -Mode Authorized
```

La huella es una comprobación de integridad, no una firma digital ni un token. No almacena contraseñas, Bearer, object IDs ni datos personales. El ejecutor usa conexión nativa integrada, límites5s/10s existentes, destino fijo, presupuesto SQL y detector de interferencias; cierra y no reintenta automáticamente. Las variables de tabla del verificador no son datos funcionales persistidos.
