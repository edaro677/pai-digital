# Circuito institucional trimestral — cierre de implementación aislada

Fecha: 30/12/2026. Línea base: `8650f924ae67d077e163b35761f868c530c720c9`. Rama autorizada: `feature/arquitectura-persistencia-pai`.

## Dictamen

**Circuito completo implementado y demostrable en simulación aislada. El circuito institucional real continúa bloqueado.** No se habilitaron envíos reales, no se accedió a SQL/Graph/SharePoint, no se aplicaron migraciones ni permisos y no se extendió la ventana institucional que vence el 30/12/2026 a las 18:00 Colombia.

Demostración: **http://localhost:5195/**; API sintética loopback 7086. Se conserva la aplicación institucional en 5173/7072 sin relevo, compilación de su backend ni reinicio de sus servicios. C002-M01 real, once reportes, evidencia y 55 % se preservan por no intervención; no se repitió su aceptación 8/8.

## Resultado funcional

- Agregado único por ficha/vigencia/trimestre, siete estados y políticas explícitas configurables.
- Elegibilidad con separación de no programado, cantidad ausente, ejecución cero y evidencia comprobada o excepción aprobada.
- Envío con entrega inmutable; revisión y observaciones por actividad; devolución formal con motivo, plazo y selección expresa de campos.
- Corrección limitada y respuesta, reenvíos múltiples, comparación de entregas y conservación de versiones documentales.
- Revisión individual y validación consolidada, socialización y soporte según política, cierre con bloqueo ordinario.
- Reapertura excepcional deshabilitada por defecto; autorización específica acotada de uso único hacia Devuelto con observación.
- Bandeja, filtros, Dashboard de proceso, historial y cálculo anual existente independiente del estado.
- Autorización de servidor por contrato de identidad, perfil, capacidad, ficha, año, trimestre, actividad y ventanas globales e individuales.
- Concurrencia optimista, idempotencia y auditoría atómicas en almacén transaccional desechable; documentos sintéticos con pertenencia, versión y SHA-256.
- Recuperación tras reinicio y de respuestas interrumpidas sin repetir el POST ni duplicar la operación.

## Entregables

- [Guía de demostración y recuperación](Circuito_Trimestral_Guia_Demostracion.md).
- [Arquitectura, modelo, matrices y contratos](Circuito_Trimestral_Arquitectura_y_Contratos.md).
- [Galería de revisión visual](../docs/circuito/20261230/galeria.html).
- [Resultados de navegador](../docs/circuito/20261230/navegador.json) y [verificaciones automatizadas](../docs/circuito/20261230/verificacion.json).
- [Propuesta 0005 no aplicada](migration-proposals/0005_quarterly_circuit/README.md), DDL y manifiesto de quince tablas.
- [Reproducción de pruebas aisladas](tests/Circuito_Trimestral_Pruebas.md).
- Inventario con huellas: `docs/seguimiento/Circuito_20261230_Publicacion.json`.

## Verificación

Regresión integral aislada: **1.405/1.405 pruebas Node**; incluye las 1.326 previas y 79 nuevas del circuito. TypeScript de backend/frontend/circuito, contratos existentes y compartidos, fronteras arquitectónicas y compilaciones satisfactorios. Build de la nueva UI en temporal separado; no se reemplaza `.local-build` institucional.

Navegador: **78 comprobaciones nuevas**, además de las 36 previas, y recorrido de siete estados con devolución y dos entregas; reinicio recupera el cierre; reapertura controlada produce tercera entrega conservando las dos originales; vencimiento, líder parcial, consulta sin escritura, soporte sin acceso, móvil, teclado y pérdida de respuesta. La galería incluye 28 capturas sintéticas. Se conserva el 55 % anual usando el cálculo ya existente, sin modificar fórmulas. La regresión visual previa conserva sus 36 comprobaciones.

Se corrigieron durante la validación un reloj sintético que no avanzaba, recuperación de claves de operación codificadas en URL, bloqueo del diálogo ante una respuesta ambigua, confinamiento del foco y mensajes de pendientes. La devolución y reapertura requieren campos seleccionados deliberadamente. Los fallos intermedios se resolvieron antes del cierre; los resultados finales están en los manifiestos enlazados.

Las pruebas de seguridad cubren fechas futuras/vencidas, ventanas individuales menores a la global, identidad/alcance ajenos, estado inválido, campos no autorizados, referencias documentales cruzadas o alteradas, conflicto de versión, replay diferente, rollback y prefijos históricos inmutables. La composición institucional existente rechaza las nuevas rutas con dobles, sin habilitación ni mutación. El host sintético rechaza orígenes 5173, Host ajenos y credenciales ausentes.

No es una nueva aceptación real de Entra/SQL/SharePoint. No se ensayó el DDL en SQL Server ni se certificó accesibilidad integral. La revisión visual automatizada y manual es focalizada.

## Cambios y límites de integración

Nuevos componentes de dominio, aplicación, puertos, controlador no registrado, contratos DTO, adaptadores de simulación, UI, guiones de compilación/arranque/recuperación, pruebas y documentación. Cambios existentes limitados a scripts de package.json, exclusión de compilación de simulación, lista de fronteras para los nuevos componentes y helper visual con opciones explícitas que conservan el comportamiento previo.

No se alteran las migraciones 0001–0004, los verificadores históricos, las fórmulas, los permisos ni las composiciones institucionales. No se incorpora el autenticador sintético a React o API institucional. Los archivos privados, Word, tokens, configuraciones, perfiles del navegador, diarios, temporales y compilados quedan fuera de publicación.

## Riesgos y decisiones pendientes

1. **Ratificación de Planeación:** techos por perfil, plazos, evidencia para ejecución cero, excepciones, respuesta frente a resolución previa, validación individual/consolidada, socialización y reapertura. La política de referencia está documentada; no se presenta como reglamento institucional vigente.
2. **Activación real futura:** falta adaptador SQL del nuevo puerto, ensayo del esquema en sandbox, respaldo/restauración y permisos efectivos aprobados; integración del verificador documental real y bloqueo del agregado en todos los endpoints históricos de escritura. La demostración no activa esto por configuración.
3. **Persistencia de prueba:** JSON y proveedor documental local son desechables, sin garantías de base empresarial, antimalware ni protección frente a un administrador del sistema de archivos. No usar información privada en esta demostración.
4. **Ventanas:** la ventana sintética se crea por siete días y se conserva; no extiende asignaciones institucionales. El vencimiento institucional histórico sigue intacto.
5. **Estabilidad operativa previa:** la presión histórica de memoria SQL sigue siendo antecedente. No se investigó de nuevo ni se afirma resuelta permanentemente; los servicios reales no fueron consultados en esta intervención.

## Respaldo y reversión

Respaldo selectivo local recuperable bajo `D:/PAI/backups/pai-consolidation-20261229T182637Z-2f0434bf/circuit-20261230/`, fuera del repositorio y heredando su protección. Su manifiesto registra rutas relativas, antes/después y SHA-256; no incluye secretos o datos del piloto. Se conservan también los escenarios sintéticos previos de validación, archivados sin borrado.

Para retirar la demostración basta detener **su** consola con `stop`. El entorno institucional no necesita reversión de datos, permisos o esquema porque no fue intervenido. Ante un cierre brusco, usar el recuperador documentado: solo elimina un marcador cuyo proceso ya no existe y cuya carpeta demuestra contenido sintético; rechaza propietarios vivos o contenido ajeno.

Para revertir código publicado, preparar posteriormente un commit de reversión revisado de los commits de esta entrega, nunca reset/force-push. Alternativa local antes de versionar: restaurar solo los archivos `before` del manifiesto y retirar únicamente nuevos archivos cuyo hash coincida con `after`, conservando antes una copia; no tocar cambios posteriores, servicios, datos o respaldos. Este procedimiento no se ejecutó.

## Publicación

Implementación publicada y hash remoto verificado: [1f3409364b766eb592a9e4dcfade00c1c64fb268](https://github.com/edaro677/pai-digital/commit/1f3409364b766eb592a9e4dcfade00c1c64fb268), exclusivamente en origin/feature/arquitectura-persistencia-pai. El cierre documental y el inventario se incorporan en el commit documental posterior que contiene esta versión del informe; su hash se consulta con git log y se entrega en el cierre del trabajo. Sin merge, despliegue, force push ni activación institucional.

La demostración final arrancó desde la principal: lectura health=200, un informe Abierto, cero entregas iniciales y anual 55 %. Puertos institucionales conservan sus procesos previos: 5173 y 7072. Los resultados finales son 1.405 pruebas Node, 78 comprobaciones nuevas de navegador y 36 previas, todas satisfactorias; 28 capturas sintéticas.
