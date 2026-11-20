# Decisiones del Product Owner

> Registro con fecha. Lo mantiene el Director. Una decisión se puede revisar: se agrega una fila nueva que reemplaza a la anterior.

| Fecha | ID | Decisión | Origen |
|---|---|---|---|
| 2026-11-19 | — | Se aprueban `docs/proyecto.md`, `docs/backlog.md` y `docs/estado.md`. | PO |
| 2026-11-19 | STACK | React 18 + Vite + TS, contenido en JSON, localStorage, jsPDF, Vitest + Playwright. | Propuesta del Director aprobada con `proyecto.md` |
| 2026-11-19 | D-01 | "Generar nuevos laboratorios" en el MVP = proceso del equipo (HU-12). Generación con IA dentro de la app: post-MVP (HU-15). | Propuesta aprobada con `proyecto.md` |
| 2026-11-19 | D-02 | Nivel 1 = los 3 laboratorios iniciales → 1 certificado. Nuevos labs forman Nivel 2, 3… (3 labs por nivel). | Propuesta aprobada con `proyecto.md` |
| 2026-11-19 | D-03 | Videos MP4 en la carpeta del proyecto para el MVP; YouTube no listado si se publica en internet. | Propuesta aprobada con `proyecto.md` |
| 2026-11-19 | D-04 | El PO entrega transcripción o resumen (o subtítulos .srt) de cada video. | Propuesta aprobada con `proyecto.md` — **confirmar disponibilidad** |
| 2026-11-19 | D-05 | Aprobación con 70 %, reintentos ilimitados, 5 a 8 preguntas de opción múltiple. | Propuesta aprobada con `proyecto.md` |
| 2026-11-19 | D-06 | El examen se habilita al llegar al final del video. | Propuesta aprobada con `proyecto.md` |
| 2026-11-19 | D-07 | Nombre provisorio "EnseñaIA"; logo opcional (se define en Sprint 4). | Propuesta aprobada con `proyecto.md` |
| 2026-11-19 | D-03 (rev.) | **Reemplaza a D-03.** Los 3 videos del Nivel 1 son **YouTube Shorts** (verticales, ~1 min) provistos por el PO; se muestran incrustados en la app (reproductor de YouTube). No hay MP4 locales. | PO (`transcripciones_videos/Link_Videos.docx`) |
| 2026-11-19 | D-04 (conf.) | El PO entregó **resúmenes** (no transcripciones literales ni con tiempos) de los 3 videos → `content/transcripciones/`. Los exámenes se basan solo en esos resúmenes. El "minuto del video" de HU-08-CA2 no aplica (videos de ~1 min). | PO |
| 2026-11-19 | D-03 / D-04 | El PO **confirma explícitamente** D-03 rev. (YouTube Shorts incrustados) y D-04 (exámenes basados en resúmenes). | PO |
| 2026-11-19 | D-09 | El examen del Lab 02 (animar imagen con Meta IA) tiene **5 preguntas** (mínimo del rango 5–8), por lo breve de su resumen. No se piden más datos del video. | PO |
| 2026-11-19 | D-08 | Se agregan los agentes `dev-web` y `contenidista`; `dev-mobile` no se usa. | Propuesta aprobada con `proyecto.md` — **ejecutado** |
| 2026-11-19 | D-10 | Botón «Ya lo vi»: se muestra **solo si el video no carga** (error de carga o sin conexión) y habilita el examen. Si el video carga, no se muestra y el examen se habilita al terminar el video (D-06). | PO (responde decisión 4 de `docs/ux.md`) |
| 2026-11-19 | D-11 | Pie de página: «EnseñaIA · Aprendé inteligencia artificial paso a paso.» (no se menciona el guardado del avance en el Sprint 1). | PO |
| 2026-11-19 | D-12 | Se mantiene en la Introducción el consejo «pedí permiso si usás la foto de alguien que conocés; no armes imágenes para engañar ni para burlarte». | PO |
| 2026-11-19 | — | Se aprueban `docs/ux.md` v1 (decisiones de diseño 1 a 11) y `docs/arquitectura.md` v1 (ADR-01 a ADR-11). Se puede programar. | PO |
| 2026-11-19 | D-13 | «Reiniciar mi progreso» borra también el certificado guardado (nombre y código); la confirmación lo dice claramente. (Responde P-1 de `arquitectura.md`.) | PO |
| 2026-11-19 | — | Se aprueba la definición del Sprint 1 (HU-01, HU-02, HU-03). | PO |
| 2026-11-19 | — | Se aprueba la entrega del Sprint 1 sin observaciones. | PO |
| 2026-11-20 | — | Se aprueba la definición del Sprint 2 (HU-04, HU-05, HU-06), incluido el borrador de preguntas de examen dentro de los archivos de laboratorio. | PO |
| 2026-11-20 | D-14 | Los 3 Shorts tienen subtítulos **automáticos** en español (verificado por Dev Web); se consideran subtítulos disponibles (`tieneSubtitulos: true`) y la app muestra la ayuda del botón CC. Los 3 Shorts permiten ser incrustados. | Propuesta del Director — **confirmada por el PO** (2026-11-20) |
| 2026-11-20 | D-15 | Nivel 2 en el catálogo: mientras el Nivel 1 no esté completo (3 videos vistos y 3 exámenes aprobados) se muestra «Bloqueado» con el texto «Para abrirlo, primero aprobá los 3 laboratorios del Nivel 1.». Con el Nivel 1 completo se quita «Bloqueado» y aparece el botón **«Activar»**, que lleva a una sección de **planes pagos** para continuar la capacitación (`/planes`). Hasta que esa sección se desarrolle, muestra «Próximamente». Afecta a HU-11 (Sprint 4): revisar al planificarlo. | PO (review Sprint 2) |
| 2026-11-20 | — | Se aprueba la entrega del Sprint 2 (2.ª entrega, con D-15 y BUG-S2-05 corregido). | PO |
| 2026-11-20 | — | Se aprueba la definición del Sprint 3 (HU-07, HU-08). El PO revisará las preguntas de los exámenes antes de la review (documento de la Contenidista). | PO |
| 2026-11-20 | — | El PO aprueba las preguntas de los 3 exámenes con un único cambio: Lab 02, pregunta 2, la explicación aclara que se usa Meta IA pero se puede usar cualquier otra IA que anime imágenes. | PO |
| 2026-11-20 | — | Se aprueba la entrega del Sprint 3 sin observaciones. | PO |
