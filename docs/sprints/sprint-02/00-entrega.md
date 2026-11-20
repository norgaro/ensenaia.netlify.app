# Sprint 02 — Entrega para revisión

**Estado:** APROBADO (PO, 2026-11-20) · 2.ª entrega, con D-15 · **Fecha de entrega:** 2026-11-20

## Qué se hizo
- HU-04 — Catálogo de laboratorios: Nivel 1 con sus 3 laboratorios (título, descripción, «Video de 1 min», estado y botón), avance «N de 3 aprobados», recomendación de orden (no obligatorio) y Nivel 2 bloqueado con su explicación.
- HU-05 — Pantalla de cada laboratorio con su objetivo y el YouTube Short incrustado (controles y subtítulos de YouTube, ayuda del botón CC — D-14). Al terminar el video: «¡Terminaste el video!» y «Hacer el examen» (por ahora lleva a «Próximamente»). Si el video no carga: «Probar de nuevo», «Verlo en YouTube» y «Ya lo vi» (D-10).
- HU-06 — El avance se guarda en este navegador y sigue al cerrar y volver a abrir. «Reiniciar mi progreso» pide confirmación y aclara que borra todo (D-13). Avisos si el navegador no deja guardar o si los datos guardados están dañados.
- **D-15 (pedido en la review):** Nivel 2 «Bloqueado» con «Para abrirlo, primero aprobá los 3 laboratorios del Nivel 1.»; con el Nivel 1 completo aparece «Activar» → «Planes para seguir aprendiendo» (Próximamente).
- Dirección de un laboratorio que no existe → página amable para volver.
- Contenido nuevo: `content/niveles.json` y `content/laboratorios/` (3 archivos, con borrador de preguntas de examen que se revisa en el Sprint 3).

## Cómo probarlo (5 pasos)
1. Doble clic en `iniciar_app.bat` → tocá «Laboratorios de capacitación». Ves los 3 laboratorios «No iniciado», «0 de 3 aprobados» y el Nivel 2 bloqueado.
2. Abrí un laboratorio y mirá el video **real** hasta el final (probá también el botón CC) → aparece «Hacer el examen» → «Próximamente». Volvé: la tarjeta dice «Video visto».
3. Cerrá el navegador y la ventana negra, volvé a abrir con el `.bat` → el avance sigue.
4. «Reiniciar mi progreso» → confirmá → todo vuelve a «No iniciado».
5. Desconectá internet (o WiFi), abrí un laboratorio → mensaje claro con «Probar de nuevo», «Verlo en YouTube» y «Ya lo vi». Repetí algo en vista de celular (F12 → Ctrl+Shift+M → 375).

Guía completa con capturas: `04-capacitacion-y-uso.md` (en las capturas el video aparece como «Video simulado» porque las pruebas automáticas no usan YouTube).

## Checklist de entregables
- [x] 01 Definición del Sprint — `01-definicion-sprint.md`
- [x] 02 HU desarrolladas — `02-historias-desarrolladas.md` (todos los criterios cumplen; la parte «aprobado» de HU-05-CA7 pasa al Sprint 3)
- [x] 03 Plan de Pruebas — `03-plan-de-pruebas.md`
- [x] 04 Capacitación y uso — `04-capacitacion-y-uso.md`
- [x] 05 `iniciar_app.bat` — revisado; agrega aviso de que los videos necesitan internet. **Corregido en la review (BUG-S2-05):** al editarlo quedó con fin de línea LF y Windows no lo podía ejecutar (la ventana se cerraba). Se pasó a CRLF, se agregó `.gitattributes` para que no vuelva a pasar y se probó: compila y la app responde.
- [x] 06 Tests realizados — `06-tests-realizados.md`: 225 unitarios, 592 punta a punta (Chrome y Edge, 375 y 1280 px), 80 de accesibilidad; **0 bugs abiertos** tras 3 vueltas (accesibilidad de tarjetas y `.bat` corregidos). 22 capturas del sprint en `capturas/`.
- [x] 07 Commit en Git — tag `sprint-02`

## Para revisar el PO
- El `.bat` vuelve a abrir la app con doble clic.
- El Nivel 2 «Bloqueado» con el texto nuevo. El estado «Activar» todavía no se puede alcanzar a mano (los exámenes llegan en el Sprint 3): ver captura `capturas/catalogo-nivel2-disponible-1280.png`; la pantalla de planes se puede abrir escribiendo `http://localhost:4173/planes`.
- Ver los **videos reales** dentro de la app (las pruebas automáticas usan un video simulado) y el botón CC.
- Textos: títulos, descripciones y objetivos de los 3 laboratorios; texto del Nivel 2 bloqueado; texto del diálogo «Reiniciar mi progreso»; aviso de dónde se guarda el avance.
- Observación OBS-S2-01 (sin cambios): en computadora el video ocupa ~77 % del alto de la pantalla, según el diseño aprobado; el 75 % del criterio aplica a celular.

## Veredicto del PO
- Resultado: ☒ Aprobado ☐ Rechazado
- Observaciones: 1.ª entrega: el `.bat` no abría (BUG-S2-05, corregido) y pidió el cambio D-15 (Nivel 2 «Activar» → planes). 2.ª entrega aprobada.
