# Sprint 05 — Retrospectiva (cierre del proyecto)

- **Qué salió bien:**
  - Aprobado en la 1.ª entrega, con 0 bugs en la vuelta 1 del Tester (424 unitarios, e2e 1406 OK, axe sin violaciones).
  - El pedido nuevo del PO (HU-19, abrir sin ventana negra) entró y se terminó en el mismo sprint. El PO lo probó en su PC antes de la entrega y aprobó los textos de los avisos (D-25).
  - Se cerraron las 5 observaciones que venían del Sprint 4.
  - Acciones de la retro S4 cumplidas: el PO vio el lanzador funcionando antes de la entrega, y `estado.md` dejó un punto de retome claro tras el cambio de carpeta (D-26).
  - DevOps probó de verdad el `.bat` y el lanzador también desde la carpeta nueva.
- **Qué ajustar:**
  - La «ñ» en la ruta de la carpeta trajo errores con algunas herramientas (D-26). En proyectos nuevos, usar nombres de carpeta sin acentos ni «ñ» desde el principio.
  - Las pruebas punta a punta completas tardan más de 30 minutos y algunas fallan por lentitud cuando la PC está cargada (OBS-S5-02).
  - Quedan cosas que solo se pueden probar en una PC real: el aviso del antivirus, el lector de pantalla real y abrir sin Node.js o sin internet.
- **Acción concreta (si el proyecto sigue):**
  - Probar la app en otra computadora con el .zip de `armar_zip.bat`.
  - Los temas que quedaron fuera (HU-12, HU-14, backend, APK y post-MVP) están en `docs/backlog.md`.
- **Comentario del PO:** Aprobado en la 1.ª entrega. Pidió el script para armar el .zip y compartir la app.
