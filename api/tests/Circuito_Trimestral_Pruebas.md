# Verificación reproducible del circuito

Las pruebas automatizadas no consultan Entra, SQL Server ni SharePoint. No ejecutar compilaciones de regresión en el directorio de una API institucional activa: usar una copia separada de los archivos versionados y dependencias locales aprobadas, sin `.env*`, matrices privadas ni `local.settings.json`.

La copia debe tener el marcador `.pai-uiux-isolated.json` descrito en `visual/README.md` y un archivo `.git` de referencia al historial (no una carpeta de trabajo institucional). Desde la copia aislada:

```powershell
node api/scripts/validate-isolated-circuit.mjs
```

El ejecutor rechaza una copia no marcada o con configuración privada conocida; bloquea drivers SQL nativos, TLS y conexiones fuera de loopback de pruebas. Compila backend, contratos, circuito, frontend y UI aislada; ejecuta fronteras y todas las pruebas `*.test.mjs`. La salida se conserva en `api/.test-tmp/circuit-regression/`, excluida de Git. El control de red es una protección adicional de pruebas, no un sandbox de producción ni un permiso para copiar secretos. Requiere Node 24 y dependencias locales ya instaladas.

## Navegador

Requiere Microsoft Edge de Windows. No instala dependencias ni utiliza cuentas Microsoft. Preparar el arnés con `visual/prepare.mjs` desde el repositorio hacia la copia, conforme a su README. Los guiones del circuito permiten únicamente 5195 y 7086; el arnés previo permite únicamente 5194.

1. Desde la copia iniciar `node api/scripts/start-circuit-simulation.mjs --start-isolated --scenario validation` en una consola interactiva. Requiere que ese escenario desechable sea nuevo. Si ya tiene datos, detener su propietario y **archivar** la carpeta sintética marcada antes de otro ensayo; no eliminar datos ni respaldos.
2. Desde la misma copia, otra consola: `node api/tests/circuit-browser.mjs`.
3. Escribir `stop` en la consola del servidor y arrancar de nuevo con el mismo comando y sin modificar su carpeta. Así se prueba recuperación tras reinicio.
4. Ejecutar `node api/tests/circuit-browser-advanced.mjs` y después `node api/tests/circuit-browser-resilience.mjs`.
5. Revisar `validation-artifacts/circuit-browser*.json` y `visual-artifacts/states/`. No versionar perfiles, cachés, estados locales o logs. El último guion corta una respuesta HTTP **del servidor de prueba** después de procesarla y comprueba recuperación por recibo sin otro POST.
6. Para regresión del frontend previo, usar servidor 5194 y `visual/checks.mjs`, como indica `visual/README.md`. Nunca 5173/7072.

Los guiones son secuenciales porque comparten el escenario de prueba; no están diseñados para ejecutarse contra un escenario ya cerrado ni en paralelo. `validation` y `demonstration` tienen carpetas distintas. Los fixtures unitarios/integración sí crean almacenes exclusivos por prueba y comprueban sus rutas antes de retirar únicamente esos temporales.

La revisión de accesibilidad cubre foco, Escape, etiquetas, ancho 320/390/768/1440 y contraste de títulos/botones; no afirma una certificación WCAG integral. La propuesta SQL solo tiene comprobación estructural estática: no está aplicada ni ensayada en un motor.
