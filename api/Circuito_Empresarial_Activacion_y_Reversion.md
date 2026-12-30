# Circuito empresarial — activación futura y reversión

Este procedimiento está preparado, **no ejecutado**. No habilita el circuito ni amplía la ventana del 30/12/2026 a las 18:00 Colombia.

## Plan seguro reproducible

```powershell
Set-Location 'D:/PAI/pai-digital-react'
& 'D:/PAI/tools/pai-local-24.22.0-4.16.0/node.exe' api/scripts/circuit-enterprise/prepare-release.mjs --plan-only
& './api/scripts/circuit-enterprise/Invoke-CircuitSandboxRelease.ps1' -Mode Plan
```

Ambos comandos solo leen archivos/metadatos locales; no usan SQL, Graph, Microsoft, credenciales ni configuración privada. Los modos SQL son exclusivamente para una instancia desechable independiente posteriormente autorizada. No existen comandos de activación de producción ni interruptores accesibles desde React.

## Secuencia única para una futura autorización

1. **Ratificar con Planeación** las catorce reglas de referencia y la política exacta: revisores, capacidades, fuentes, evidencias/ceros/excepciones, plazos, correcciones, validación, socialización, soporte y reapertura. Conservar referencia, actor y versión; no inferir ratificación del éxito de pruebas.
2. **Capturar la matriz privada** fuera de Git: tenant/object ID obtenidos de identidad validada, usuario PAI correspondiente, perfil, capacidades, dependencia, fichas, año, trimestres, actividades si el alcance es parcial, ventanas individuales y global, referencia de aprobación, aprobador y vencimiento. No usar correos para autorizar; no heredar automáticamente el ámbito anterior vencido.
3. **Verificar recursos e infraestructura aislada**. Revisar memoria y señales actuales antes de un ensayo SQL; no aumentar timeouts ni cambiar configuración. No crear bases en PAIPOC como sustituto de un sandbox.
4. **Respaldar y ensayar restauración** en infraestructura independiente aprobada. Registrar checksum, restauración real, CHECKDB, huella de datos sintéticos e historial equivalente a 0004. No repetir ni modificar ahora los respaldos o migraciones institucionales.
5. **Ensayar 0005 v2**, instalación desde baseline, reejecución íntegra, rechazo de aplicación parcial, FK/checks/triggers/índices, historia sintética y recuperación. Los scripts actuales rechazan pai_poc_dev: una futura migración institucional necesita revisión y autorización específicas.
6. **Medir permisos** con la identidad restringida del sandbox. Conceder solo faltantes aprobados de la matriz; conservar recibo privado para revocación selectiva. Verificar también las operaciones denegadas y permisos históricos reutilizados. No dar permisos SQL a los usuarios funcionales.
7. **Conectar adaptadores institucionales**: `SqlSessionRunner` con transporte aprobado, `SqlCircuitUnitOfWork`, `SqlCircuitAuthority`, `SqlCircuitSource`, `SqlCircuitDocumentRegistry` y `CircuitSharePointVerifier` sobre el verificador actual. Mantener Sites.Selected, biblioteca autorizada y mapeos existentes; sin URLs o pruebas documentales suministradas como verdad por el cliente.
8. **Completar y aceptar el transporte de archivos del host** antes de ofrecerlo: la composición preparada admite la verificación y asociación mediante referencia registrada; no publica carga de bytes, vista de contenido ni soporte de socialización como capacidades disponibles sin un transporte aprobado. Las rutas antiguas de carga de un ámbito incorporado se bloquean **antes** del diario o Graph. No sortearlo reactivando el escritor antiguo. El soporte requerido debe estar registrado con propósito de socialización y comprobación exacta.
9. **Aprobar el relevo**: inventariar y retirar escritores antiguos no protegidos antes de habilitar el nuevo ámbito. Usar exclusivamente `createCircuitIntegratedApplication`, que entrega trabajo SQL protegido a la composición institucional histórica. La fábrica independiente de inspección nunca activa el circuito, aunque se intente pasarle un manifiesto adicional. No puede certificarse exclusividad de escritores mediante dobles.
10. **Preparar metadatos aprobados** en una transacción administrativa revisada: política versionada, vínculos y ActivationApprovals con referencia, aprobador, huellas y ventana. Cero valores por defecto para identidades o ratificación. El usuario de ejecución no puede insertar estas aprobaciones.
11. **Verificar precondiciones por petición**: identidad Entra, metadatos SQL y permisos mínimos sin privilegios excesivos, matriz y política con huellas coincidentes, ventanas y vínculos vigentes, verificador documental y auditoría. El manifiesto de composición debe coincidir exactamente; una variable frontend no basta. Las modificaciones de la política activa requieren otro procedimiento de ratificación, no un comando ordinario.
12. **Aceptar gradualmente** un ámbito sintético nuevo autorizado: login de perfiles, rechazo fuera de alcance, envío incompleto, documento exacto, devolución limitada, reenvío, versiones, revisión, socialización, cierre, reapertura específica si fue aprobada, reinicio, recuperación e integridad. Comprobar el cálculo independiente del PAI sin repetir ni modificar C002-M01 real.
13. **Activar solo tras aceptación**, con monitoreo de recursos, consultas, transacciones, errores y volumen de historia. Cualquier timeout o resultado ambiguo detiene escrituras y se investiga por recibo; no se reintenta automáticamente.

## Reversión

- Antes de una aplicación real, el estado actual sigue deshabilitado: no hay cambios de datos o permisos que revertir.
- En sandbox, un fallo DDL revierte su transacción; verificar el resultado por lectura y, si procede, restaurar la copia comprobada. No borrar el sandbox parcial ni los respaldos como remedio automático.
- Después de una futura activación, detener nuevas escrituras mediante el mecanismo controlado de aprobación y conservar lectura autorizada. **Mantener el envoltorio legado protegido**: no volver a un host antiguo que permita editar borradores técnicos correspondientes a informes enviados o cerrados. Los registros de incorporación vencidos o deshabilitados siguen protegiendo la historia.
- Retirar del alcance solo mediante procedimiento selectivo revisado; no borrar informes, entregas, evidencias, auditorías o idempotencias. Revocar exclusivamente permisos nuevos documentados en el recibo aprobado.
- Revertir código con commits revisados, sin reset/force push. La reversión de esquema/datos debe seguir una estrategia de restauración compatible y aprobada; no se proporciona un down destructivo.

## Límites técnicos a aceptar antes del relevo

El puerto heredado del prototipo procesa un agregado por ficha/trimestre. El adaptador limita actividades, evidencias y volumen/cantidad de historia; falla cerrado antes de superar el conjunto legible y no elimina registros. La bandeja dispone de consulta SQL de cabeceras con paginación por clave, pero la paginación histórica completa y el comportamiento con grandes volúmenes deben medirse en SQL real. No se afirma escalabilidad de producción basándose en un doble ni se fija un máximo funcional de devoluciones como regla de Planeación.
