# Bloque 3 — formularios con doble controlado de API

## Uso local

```powershell
npm run test:forms
```

Abrir `http://127.0.0.1:5187/forms-test.html`. Solo inicia Vite; no requiere backend,
Entra, SQL ni tokens. La entrada comprueba desarrollo y loopback antes de montar
los formularios. También hay un enlace explícito desde los módulos institucionales
en desarrollo, en una pestaña separada y sin transferir identidad.

Se reutiliza `PlanningWorkspace`, sus formularios, validadores, selección de
actividad/periodo, control de versiones y `MutationJournal`. No se duplica una
pantalla institucional ni se cambia el cliente institucional GET.

## Operaciones disponibles

| Formulario | Operación simulada | Garantía demostrada con el doble |
|---|---|---|
| Registro de avances | Crear borrador por actividad y periodo | Validación, cantidad textual exacta, Unicode, prevención de duplicados e idempotencia |
| Registro de avances | Consultar y editar borrador | Versión esperada, conflicto sin sobrescritura, adopción explícita de versión actual |
| Evidencias | Declarar y consultar referencias de actividad | Relación exacta con reporte/actividad/periodo, versión, recuperación sin duplicar |
| Seguimiento / Dashboard | Consulta de registros y eventos sintéticos | Conteos del contexto y continuidad de navegación; no indicadores institucionales inventados |

Todos los registros, versiones, eventos de auditoría y claves de idempotencia
pertenecen exclusivamente al doble en memoria. No prueban atomicidad de SQL Server,
autenticación Entra, permisos institucionales ni almacenamiento documental.

### Recorrido

1. Completar descripción y cantidad, por ejemplo `9007199254740993.000100`, y guardar.
2. Consultar el borrador y editarlo. Cambios no guardados mantienen el aviso y la
   confirmación de descarte al sustituir el contexto.
3. Usar **Simular cambio concurrente**, intentar guardar y revisar el conflicto.
   Consultar la versión actual no reemplaza los campos; adoptarla es explícito.
4. Declarar una referencia opaca sintética en Evidencias. No se seleccionan,
   cargan ni verifican archivos.
5. Consultar Seguimiento y Dashboard. El envío continúa deshabilitado.

Los controles auxiliares permiten preparar errores 400, 401, 403, 404, 409 y 500.
Antes de escribir, estos fallos no cambian registros, auditoría ni idempotencia.
401/403 retiran el contexto; **Reconectar** recarga solo el doble, sin iniciar una
sesión real. Un 409 conserva los campos para revisión de la versión.

**Simular respuesta perdida** aplica la operación únicamente al doble y oculta su
respuesta. Usar **Recuperar operación original**: conserva clave, contenido e ID de
evidencia. No hay reintentos automáticos. La simulación 500 también se trata como
ambigua hasta confirmación manual. Reiniciar datos requiere descarte explícito y
solo crea otra instancia sintética, sin afectar otros entornos.

## Bloqueos preservados

- El doble no recibe URL, token, fetcher, conexión ni transporte configurable.
  No utiliza fetch, almacenamiento del navegador, MSAL ni SQL.
- Solo las instancias emitidas por su fábrica tienen la capacidad reconocida por
  los formularios. Copiar una bandera, clonar un runtime o cambiar variables de
  entorno no habilita escritura del cliente real.
- El cliente institucional conserva el rechazo de POST/PATCH/otros métodos antes
  de adquirir token o hacer red. El proxy institucional sigue limitado a GET.
- La autorización simulada se limita a IDs sintéticos cerrados. Solicitudes a otra
  ficha/actividad/reporte, campos inventados y envío se rechazan. Esto no sustituye
  la autorización del servidor, que no fue modificada.
- El laboratorio `/demo.html` conserva su cliente y backend memory separados.
- El build normal no publica `forms-test.html` ni incluye el motor de fixtures.
  El doble cubre las operaciones usadas por los formularios; no es un segundo
  servicio de negocio ni una implementación de todos los endpoints institucionales.

## Validación del bloque

993 pruebas API aprobadas en una regresión integral, incluyendo ocho pruebas del
doble, los bloqueos del cliente real y regresión del laboratorio. TypeScript,
contratos, fronteras, compilación y `git diff --check` correctos. Continúa la
advertencia conocida del bundle principal >500 kB.

Navegador: diez comprobaciones del recorrido de escritura simulado y ocho del
modo institucional de lectura con dobles; sin excepciones JS, con móvil y cero
solicitudes a endpoints `/api/poc/` o `/demo-api/` en el recorrido del doble. Las
solicitudes normales de recursos de Vite no son llamadas de API. Artefactos
ignorados en `api/.test-tmp/block3/`. La exclusión de la entrada y del motor de
fixtures del build normal fue comprobada.

## Pendiente para escritura real

Se requiere autorización específica posterior de activación y ejecución real,
configuración de host y access token institucional, asignaciones autorizadas y
procedimiento sintético de inventario/limpieza. Para progreso SQL se mantienen los
requisitos de 0002 y permisos revisados descritos en `React_API_Institucional.md`;
no se ejecutaron en este bloque. La prueba duradera deberá confirmar commit desde
otra conexión y lectura tras reiniciar el host. El proveedor documental y la
política de envío son decisiones independientes; continúan bloqueados.

Sin SQL real, migraciones, cambios de Entra/permisos, commit, push ni despliegue.
