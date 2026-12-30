# Circuito trimestral — demostración para Planeación

Este recorrido funciona **solo con datos, perfiles y documentos sintéticos**, en un entorno separado. No se inicia sesión Microsoft ni se habilita el circuito institucional real. Las reglas son la referencia técnica aprobada para simulación; Planeación debe ratificarlas antes de uso institucional.

## Arranque y acceso

Desde PowerShell, en el repositorio principal:

```powershell
Set-Location 'D:/PAI/pai-digital-react'
& 'D:/PAI/tools/pai-local-24.22.0-4.16.0/node.exe' api/scripts/start-circuit-simulation.mjs --start-isolated
```

Alternativa con Node 24 disponible en PATH: `npm.cmd run demo:circuit`.

Abrir **http://localhost:5195/**. El servidor de documentos y circuito escucha únicamente en loopback, puerto 7086. No utiliza 5173/7072 ni sustituye la aplicación institucional. Esperar `READY`; conservar abierta la consola. Para terminar, escribir `stop` y Enter en esa misma consola; también admite Ctrl+C. No cerrar ni reiniciar SQL Server.

La primera ejecución crea una ficha sintética, cuatro actividades, once avances de referencia y el informe de T1 abierto. El cálculo anual existente produce 55 %. Los dos primeros avances de T1 requieren documento antes de enviar. Los trimestres y datos del escenario institucional real nunca se consultan. La persistencia de esta demostración se conserva al detener y volver a arrancar; no se reinicializa automáticamente.

## Perfiles sintéticos

Seleccionar «Perfil sintético» en la cabecera. No son cuentas Microsoft, correos o credenciales institucionales.

| Perfil | Uso en el recorrido |
|---|---|
| Gestor | Completar documentos, editar avances abiertos o campos devueltos, enviar, responder y reenviar |
| Planeación | Revisar, observar, devolver, validar, socializar, cerrar y configurar la política sintética |
| Líder de línea | Revisar y observar **solo la primera actividad**, sin devolución formal ni validación consolidada |
| Vicerrectoría, Rectoría, Consulta general y Consulta asignada | Consulta dentro de sus asignaciones sintéticas; no conceden acceso anónimo |
| Soporte | Sin acceso funcional a informes ni facultades de Planeación |

Cambiar de perfil vuelve a consultar capacidades en el servidor. Ocultar un botón no reemplaza el control de autorización.

## Recorrido de quince minutos

1. **Gestor — Resumen.** Revisar el estado Abierto y los requisitos pendientes. El indicador de diligenciamiento no es cumplimiento del PAI.
2. **Actividades.** En las dos actividades programadas en T1, pulsar «Crear evidencia sintética». También se admite un archivo de prueba TXT, PDF, PNG o JPEG de hasta 4 MiB; no usar documentos personales. «Ver documento» comprueba el contenido del proveedor de prueba. Los archivos se conservan por versión.
3. **Resumen — Enviar informe.** Escribir una justificación, confirmar y enviar una sola vez. Se conserva la entrega 1; desaparece la edición ordinaria.
4. **Planeación — Iniciar revisión.** En Actividades, registrar una observación sobre los logros de la primera actividad. En Resumen, «Devolver con observaciones»: indicar motivo, plazo futuro y seleccionar únicamente los campos que podrá corregir el gestor. Para esta demostración basta Logros en la primera actividad.
5. **Gestor — Corrección.** En Actividades, modificar los logros autorizados y guardar. Los demás campos permanecen bloqueados. Responder la observación. En Resumen, reenviar con justificación y confirmación: entrega 2.
6. **Planeación — Segunda revisión.** Iniciar revisión, confirmar la resolución de la observación y validar individualmente las dos actividades programadas. Después validar el informe completo.
7. **Socialización.** Registrar responsable sintético, fecha no futura y observaciones. Si la política exige soporte, preparar el acta sintética antes de confirmar. Cerrar el informe con justificación y confirmación.
8. **Entregas e Historial.** Comparar el contenido inicial y corregido. Consultar fechas, responsables por perfil y transiciones. Las entregas anteriores no se sobrescriben.
9. **Dashboard.** Mostrar el informe cerrado y el 55 % anual. El estado institucional y el cumplimiento son indicadores distintos.

Si el escenario ya fue recorrido, consultar su estado y entregas antes de operar. Puede abrirse otro trimestre desde Bandeja → «Abrir informe trimestral», con sus propios requisitos. No borre la persistencia para repetir una demostración. La validación automatizada usa un escenario desechable diferente.

## Otros escenarios disponibles

- **Incompleto:** antes de cargar documentos, el envío está bloqueado y enumera los requisitos.
- **Excepción documental:** solicitar por actividad; cambiar a Planeación y aprobar con motivo. La solicitud sola no exime. Un archivo alterado no se vuelve válido mediante una excepción.
- **Vencimiento:** Planeación puede configurar plazos del escenario. Al vencer, el servidor rechaza escrituras; no se amplía la ventana institucional real.
- **Líder parcial y consulta:** cambiar de perfil y comprobar que no aparecen datos o acciones fuera del alcance.
- **Reapertura excepcional:** deshabilitada inicialmente. Para mostrarla, habilitarla en la política **antes del cierre**; después del cierre Planeación debe autorizar con referencia, plazo y campos, y aplicar explícitamente esa autorización de uso único. El destino es Devuelto con observación, conservando entregas e historial. No existe reapertura libre.
- **Concurrencia o respuesta interrumpida:** no repetir un guardado ambiguo. Pulsar «Revisar resultado del intento». Si el recibo existe, se recupera mediante lectura sin otro POST. Un conflicto de versión pide consultar lo guardado.

## Reinicio y recuperación

Escribir `stop` en la consola de la simulación y ejecutar de nuevo el mismo comando. Se recuperan informes, documentos, políticas, auditorías y entregas desde la carpeta desechable `pai-circuit-demonstration-v1` del directorio temporal del usuario. La ventana sintética se conserva, no se renueva en el reinicio.

Si quedó un marcador de propietario por cierre brusco, detenerse primero y comprobar que no sigue otro proceso de esta simulación. El comando siguiente **solo retira un marcador de proceso ya inexistente**, valida el contenido sintético y no elimina datos:

```powershell
node api/scripts/recover-circuit-simulation.mjs --recover-stale-lock
```

Si rechaza la recuperación, conservar la carpeta para revisión. No borrar archivos, matar procesos ajenos ni reprovisionar el piloto. Un puerto ocupado también debe revisarse antes de otro arranque.

## Límites

Esta demostración no prueba nuevamente Entra, SQL Server o SharePoint. El circuito real sigue bloqueado. El adaptador SQL futuro, la ratificación de reglas, el ensayo del DDL y los permisos faltantes requieren una etapa específica; no forman parte de la activación actual. La autorización institucional histórica vence el 30/12/2026 a las 18:00 Colombia y no fue extendida.
