# Sprint 04 — Entrega para revisión

**Estado:** APROBADO (2.ª entrega) · **Fecha de entrega:** 2026-11-23

> **2.ª entrega (D-22, pedido del PO en la review):** doble clic sobre la vista previa abre el certificado en grande y completo en pantalla (en celular, a 640 px con desplazamiento); doble clic, «Cerrar» o Esc lo cierran. «Ver más grande» ahora también en computadora. Tester vuelta 2: 387/387 unitarios, e2e 296 de 320 (24 omitidos a propósito, 0 fallas), **0 bugs**. `ux.md` v1.3.

## Qué se hizo
- HU-09 — Nivel completado: con los 3 laboratorios aprobados, el Nivel 1 dice «Completado» en el catálogo y aparece «Obtener mi certificado» (también en el resultado del último examen). Si ya lo sacaste, el botón dice «Ver mi certificado».
- HU-10 — Certificado (`/niveles/1/certificado`): nombre y apellido (obligatorios, hasta 40 letras cada uno, con acentos y ñ), vista previa igual al PDF («Ver más grande» en celular), descarga del PDF armado en el navegador, sin internet.
- El PDF trae: logo ✦ EnseñaIA (D-17), «Certificado de aprobación», tu nombre, el Nivel 1, los 3 laboratorios, la fecha de emisión, un código único `EIA-N1-XXXX-XXXX` y el pie «No tiene validez oficial» (D-18, D-19).
- Volver a descargarlo da el mismo código y la misma fecha. «Cambiar mi nombre» corrige el nombre sin cambiar el código.
- Un nivel no completado no da certificado: la dirección lleva al catálogo con aviso. «Reiniciar mi progreso» borra también el certificado (D-13).
- Ajustes del Director: D-20 y D-21 (accesibilidad de la vista previa, anchos, texto del aviso cuando el navegador no puede guardar).

## Cómo probarlo
1. Doble clic en `iniciar_app.bat`. Si no tenés los 3 laboratorios aprobados, aprobalos.
2. En «Laboratorios», el Nivel 1 dice «Completado» → «Obtener mi certificado».
3. Escribí nombre y apellido con acentos y ñ → mirá la vista previa → «Descargar mi certificado».
4. Abrí el PDF (y si querés, imprimilo): nombre, Nivel 1, los 3 laboratorios, fecha y código.
5. Cerrá la app y volvé a abrirla → «Ver mi certificado» → descargalo de nuevo: mismo código. Probá «Cambiar mi nombre».
6. Escribí `http://localhost:4173/niveles/2/certificado` → te lleva al catálogo con aviso.
7. Opcional: vista de celular (F12 → 375 px) → «Ver más grande».
8. **(D-22)** En la computadora, doble clic sobre la vista previa del certificado → se ve completo en pantalla → doble clic otra vez para cerrarlo.

Guía completa con capturas: `04-capacitacion-y-uso.md`. PDF de ejemplo: `capturas/Certificado-EnsenaIA-Nivel1-Maria-Jose-Nunez-Guemes.pdf`.

## Checklist de entregables
- [x] 01 Definición del Sprint — `01-definicion-sprint.md`
- [x] 02 HU desarrolladas — `02-historias-desarrolladas.md`
- [x] 03 Plan de Pruebas — `03-plan-de-pruebas.md`
- [x] 04 Capacitación y uso — `04-capacitacion-y-uso.md`
- [x] 05 `iniciar_app.bat` — **ejecutado de verdad por DevOps**: sin cambios, compila con jsPDF y las fuentes, responde en `/`, `/laboratorios` y `/niveles/1/certificado`. La licencia de la fuente (OFL) se incluye en `public/licencias/`. Si alguna vez falla con «Cannot find module», borrar la carpeta `node_modules` y volver a abrir el `.bat` (`docs/release.md`).
- [x] 06 Tests realizados — `06-tests-realizados.md`: 382 unitarios; e2e del certificado 232 de 236 (4 omitidos a propósito: «Ver más grande» no existe en 1280 px); accesibilidad sin violaciones; **0 bugs** en la vuelta 1 de 3. Se estabilizaron 3 pruebas largas del examen (160 de 160). 21 capturas y un PDF real en `capturas/`. El Director abrió el PDF real y lo revisó.
- [x] 07 Commit en Git — tag `sprint-04`

## Para revisar el PO
- Cómo se ve el PDF en pantalla e impreso (MAN-S4-1) y, si podés, descargarlo desde un celular real (MAN-S4-2).
- Texto nuevo para cuando el navegador no puede guardar (D-21): «Tu certificado se descargó, pero este navegador no pudo recordarlo. Guardá bien el archivo: si cerrás la página y lo volvés a pedir, va a tener otro código.»
- Textos nuevos de la pantalla: «Ver más grande», «Es una vista achicada. El certificado que descargues se ve completo y más grande.», «Se asigna al descargar», «Ver mi certificado».

## Observaciones aceptadas (para el Sprint 5)
- OBS-S4-01: el aviso «Todavía no completaste el Nivel N» reaparece si recargás el catálogo con F5.
- OBS-S4-03: al entrar escribiendo la dirección, la app no lleva la atención al título (pasa en todas las pantallas).
- OBS-S4-04: un test unitario del examen (HU-07-CA4) puede pasar el límite de 5 s con la PC cargada; darle más tiempo.
- OBS-S4-05: en celular, la hoja ampliada queda centrada con espacio en blanco arriba y abajo (cosmético).
- OBS-S4-06 (pedido del PO): en la vista ampliada, quitar los textos de arriba a la izquierda de «Cerrar» y llevar «Cerrar» abajo a la derecha (los textos quedan solo para lectores de pantalla).

## Veredicto del PO
- Resultado: ☒ Aprobado ☐ Rechazado (2026-11-23, 2.ª entrega)
- Observaciones: 1.ª entrega con cambio pedido (D-22). Ajustes de la vista ampliada (OBS-S4-06) para el Sprint 5.
