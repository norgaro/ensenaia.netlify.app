# Sprint 05 — Entrega para revisión (cierre del proyecto)

**Estado:** APROBADO · **Fecha de entrega:** 2026-11-23

## Qué se hizo
- HU-19 — La app se abre con **doble clic en el ícono «EnseñaIA» del escritorio**, sin ventana negra. Mientras está abierta hay un **ícono junto al reloj** con «Abrir EnseñaIA» y «Cerrar EnseñaIA». Si ya estaba abierta, el doble clic solo abre el navegador. La primera vez aparece «Preparando EnseñaIA…». Si algo falla, sale una ventanita en español con qué hacer (textos aprobados, D-25). `crear_acceso_directo.bat` vuelve a crear el ícono; `iniciar_app.bat` sigue como alternativa.
- HU-13 — Revisión de accesibilidad y celular en todas las pantallas: letra grande (zoom 200 %), contraste, botones fáciles de tocar, uso solo con teclado, lectores de pantalla, 375 y 320 px.
- OBS-S4-01 — El aviso «Todavía no completaste el Nivel N» ya no reaparece al recargar el catálogo (F5).
- OBS-S4-03 — Al entrar escribiendo la dirección, la atención va al título de la pantalla.
- OBS-S4-04 — El test del examen que fallaba con la PC cargada tiene más tiempo.
- OBS-S4-05 y OBS-S4-06 — Vista ampliada del certificado: sin blanco de más en el celular, sin los textos de arriba (quedan para lectores de pantalla) y con «Cerrar» abajo a la derecha.
- D-26 — La carpeta del proyecto ahora se llama `Proyecto_AppWeb_ensenaIA` (sin «ñ»); el ícono del escritorio ya apunta ahí.

## Cómo probarlo
1. Doble clic en el ícono **«EnseñaIA»** del escritorio → se abre la app, sin ventana negra, y aparece «EnseñaIA está lista».
2. Ícono junto al reloj (o en la flechita «^») → clic derecho → «Cerrar EnseñaIA» → la app se cierra. Volvé a abrirla: tu avance sigue.
3. Recorré la app en la computadora, en vista de celular (F12 → 375) y con **Ctrl y +** hasta el 200 %.
4. Certificado → doble clic sobre la hoja → se ve grande, sin textos arriba y con «Cerrar» abajo a la derecha.

Guía completa con capturas (incluidos todos los avisos): `04-capacitacion-y-uso.md`, con la lista de verificación al final.

## Checklist de entregables
- [x] 01 Definición del Sprint — `01-definicion-sprint.md`
- [x] 02 HU desarrolladas — `02-historias-desarrolladas.md`: 23 criterios, 20 cumplidos y 3 parciales (ver abajo).
- [x] 03 Plan de Pruebas — `03-plan-de-pruebas.md`
- [x] 04 Capacitación y uso — `04-capacitacion-y-uso.md` (manual final del proyecto)
- [x] 05 `iniciar_app.bat` y lanzador — **ejecutados de verdad por DevOps desde la carpeta nueva**: los dos responden en el puerto 4173, el cierre desde el ícono funciona, fin de línea CRLF correcto, 16/16 tests del lanzador; no quedó nada abierto (`docs/release.md`).
- [x] 06 Tests realizados — `06-tests-realizados.md`: 424 unitarios OK; e2e 1406 OK (6 lentos por carga de la PC pasan al repetirlos); accesibilidad (axe) 0 violaciones; **0 bugs** en la vuelta 1 de 3. `npm run check` OK hoy, desde la carpeta nueva.
- [x] 07 Commit en Git — tag `sprint-05`

## Para revisar el PO
Los 3 criterios parciales solo los podés confirmar vos (o quedan como limitación conocida):
- HU-13-CA1: mirar la app con **Ctrl y +** al 200 % en tu navegador.
- HU-13-CA6: no se probó con un lector de pantalla real (solo con herramientas automáticas).
- HU-19-CA10: si el **antivirus** avisa algo la primera vez, anotalo; el manual (1.6) explica qué hacer.

Tampoco se probaron de verdad (solo simulados): abrir sin Node.js o sin internet, y los avisos junto al reloj en otra computadora.

## Observaciones (no son bugs)
- OBS-S5-03: si corrés las pruebas mientras tenés la app abierta, la página puede recargarse un instante.
- OBS-S5-06: cambiar un borrador en `content/` hace que la próxima apertura muestre «Preparando…» unos segundos. Inofensivo.

## Veredicto del PO
- Resultado: ☒ Aprobado ☐ Rechazado (2026-11-23, 1.ª entrega)
- Observaciones: pidió el script para armar un .zip y compartir la app (`armar_zip.bat`, incluido en este cierre).
