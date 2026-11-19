# Sprint 01 — Entrega para revisión

**Estado:** APROBADO (PO, 2026-11-19) · **Fecha de entrega:** 2026-11-19

## Qué se hizo
- HU-01 — Pantalla de bienvenida con saludo, descripción (~270 palabras) y dos opciones grandes: «Introducción a la IA» y «Laboratorios de capacitación».
- HU-02 — Introducción a la IA en 5 secciones cortas, una por pantalla, con contador «N de 5», Anterior/Siguiente y «Ir a los laboratorios» al final.
- HU-03 — Menú siempre visible (abajo en celular, arriba en computadora), «atrás» del navegador funciona, página amable si la dirección no existe, aviso de «sin conexión», pantalla de error y navegación con teclado.
- Base de la app: textos en archivos de `content/` (se corrigen sin tocar código) y validados al compilar.
- «Laboratorios» muestra «Próximamente» (llega en el Sprint 2).

## Cómo probarlo (3 a 5 pasos)
1. Doble clic en `iniciar_app.bat` (raíz del proyecto). Se abre una ventana negra (dejala abierta) y después el navegador con la bienvenida. La primera vez tarda un poco más.
2. Tocá «Introducción a la IA», recorré las 5 secciones con Siguiente/Anterior y con la flecha «atrás» del navegador. Al final, «Ir a los laboratorios» → «Próximamente».
3. Desde cualquier pantalla volvé al inicio con el menú. Escribí una dirección inventada (ej. `http://localhost:4173/hola`) → mensaje amable y botón para volver.
4. Vista de celular: F12 → icono de dispositivo (Ctrl+Shift+M) → ancho 375.
5. Para cerrar la app, cerrá la ventana negra.

Guía completa con capturas: `04-capacitacion-y-uso.md`.

## Checklist de entregables
- [x] 01 Definición del Sprint — `01-definicion-sprint.md`
- [x] 02 HU desarrolladas — `02-historias-desarrolladas.md`
- [x] 03 Plan de Pruebas — `03-plan-de-pruebas.md`
- [x] 04 Capacitación y uso — `04-capacitacion-y-uso.md`
- [x] 05 `iniciar_app.bat` — probado: compila y sirve la app (respuesta correcta en `/` y `/laboratorios`), avisa si el puerto está ocupado. **A confirmar en la review:** que el navegador se abra solo y que los acentos se vean bien en la ventana negra.
- [x] 06 Tests realizados — `06-tests-realizados.md`: 109 unitarios, 248 punta a punta (Chrome y Edge, 375 y 1280 px), 36 de accesibilidad; **0 bugs**. 18 capturas en `capturas/`.
- [x] 07 Commit en Git — tag `sprint-01`

## Para revisar el PO
- Los textos de bienvenida e introducción tal como se ven en la app (¿hay palabras difíciles? HU-01-CA5).
- Opcional: recorrido con zoom 200 % del navegador (Ctrl + «+»).
- Observación opcional OBS-S1-01: en «Próximamente» «Volver al inicio» aparece dos veces (enlace y botón), como en el diseño aprobado.

## Veredicto del PO
- Resultado: ☒ Aprobado ☐ Rechazado
- Observaciones: sin observaciones.
