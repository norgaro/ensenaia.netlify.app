# Sprint 02 — Retrospectiva

- **Qué salió bien:**
  - Cruzar ids, rutas y claves antes de delegar (acción de la retro S1) evitó inconsistencias grandes; las pocas que quedaron (`:id`/`:labId`, nombres de archivo) se corrigieron al inicio.
  - Se verificó primero que los 3 Shorts se pueden incrustar: sin sorpresas con YouTube.
  - Trabajo en paralelo (Funcional + Contenidista; DevOps + manual mientras Dev Web corregía).
  - Accesibilidad detectada por axe antes de la entrega (BUG-S2-01) y corregida en una vuelta.
  - Las notificaciones de escritorio le permitieron al PO seguir el avance sin mirar la sesión.
- **Qué ajustar:**
  - El `.bat` se rompió por fin de línea LF tras una edición de DevOps y nadie lo ejecutó de verdad antes de entregar (BUG-S2-05). Lo detectó el PO.
  - Un agente cerró una app que el PO tenía abierta en el puerto 4173.
  - El cambio D-15 (Nivel 2 → «Activar» → planes pagos) surgió en la review: la definición del sprint no preguntaba qué pasa al completar el nivel.
  - Los criterios mezclaron cosas no alcanzables en el sprint (parte «aprobado» de HU-05-CA7).
- **Acción concreta para el próximo sprint:**
  - DevOps y el Director **ejecutan** `iniciar_app.bat` real antes de cada entrega (hay test de CRLF desde S2).
  - Los agentes no cierran procesos ajenos en el puerto 4173: usan otro puerto para sus pruebas o avisan al Director.
  - Al planificar el Sprint 3, revisar con el PO cómo encaja HU-11 («Quiero más laboratorios») con D-15 y no meter en criterios estados que el sprint no puede alcanzar.
- **Comentario del PO:** Aprobado (2.ª entrega), tras pedir el cambio D-15.
