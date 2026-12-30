# Revisión visual aislada

Estas utilidades usan componentes reales y servicios de aplicación con el doble transaccional existente de las pruebas. No representan aceptación SQL, autenticación Microsoft ni almacenamiento SharePoint. El encabezado identifica siempre los datos sintéticos. La aplicación institucional no importa este arnés.

1. Preparar una **copia separada** de los archivos versionados del candidato, fuera del repositorio y sin `.env.local`, configuraciones privadas, identidades ni credenciales. Instalar las dependencias ya aprobadas o vincular las instalaciones locales. No ejecutar contra la copia de autonomía activa.
2. Crear en esa copia `.pai-uiux-isolated.json` con `{"purpose":"pai-uiux-isolated","realServices":false}`. Compilar allí `api` con su `tsconfig.json` para generar `.local-build` de prueba.
3. Desde el repositorio ejecutar `node api/tests/visual/prepare.mjs <ruta-de-la-copia-aislada>`. El preparador rechaza el repositorio original, un subdirectorio suyo, la ausencia del marcador y configuraciones privadas conocidas.
4. En la copia aislada: `node node_modules/vite/bin/vite.js --config visual.config.mjs`. Escucha únicamente en `127.0.0.1:5194`.
5. Desde esa misma copia: `node api/tests/visual/capture.mjs after` y `node api/tests/visual/checks.mjs`. Requiere Node 24 y Microsoft Edge instalado en su ubicación estándar de Windows. No instala navegadores ni dependencias.
6. Las capturas e inventarios se guardan en `visual-artifacts/`. No versionar perfiles del navegador, cachés, cuerpos de respuestas ni registros temporales. Las imágenes publicadas en `docs/uiux/20261229/` son una selección revisada de datos sintéticos.

El controlador del navegador usa un perfil nuevo, permite solicitudes exclusivamente al servidor de prueba 5194 y bloquea cualquier otro destino, incluido el host institucional 7072. No se debe abrir una sesión Microsoft en este arnés. Las credenciales `visual-admin` y `visual-gestor` son discriminadores del doble de prueba, no tokens Entra; el servidor sintético solo los acepta en el arnés aislado. La carga positiva no se simula como SharePoint: el escritor de prueba rechaza cualquier intento; se comprueba la consulta con un verificador de prueba identificado como tal.

`checks.mjs` modifica únicamente el doble desechable al crear una ficha, una meta y cuatro actividades desde los formularios reales. Reiniciar el servidor sintético restablece su estado. Para comparar capturas, capturar antes de ejecutar las pruebas de creación. El controlador cancela los cuadros de descarte para verificar la conservación de cambios.

Las auditorías de etiquetas, foco, teclado y ancho son focalizadas. No equivalen a una certificación completa WCAG ni reemplazan una revisión con usuarios y tecnologías de asistencia.
