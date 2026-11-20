# Sprint 03 — Entrega para revisión

**Estado:** APROBADO (PO, 2026-11-20) · **Fecha de entrega:** 2026-11-20

## Qué se hizo
- HU-07 — Examen de cada laboratorio: una pregunta por pantalla con «Pregunta N de M» y barra, no se avanza sin elegir, «Anterior» conserva las respuestas, orden de preguntas y opciones distinto en cada intento, «Salir del examen» con aviso (también con «atrás» del navegador y al cerrar la pestaña).
- HU-08 — Resultado: nota, aprobado con 70 % o más (Lab 1: 5 de 7; Lab 2: 4 de 5; Lab 3: 6 de 8), repaso de las incorrectas con la respuesta correcta y la explicación, «Intentar de nuevo» sin límite, «Volver a ver el video». La mejor nota solo sube y un intento peor no quita «Aprobado».
- Laboratorio aprobado: en su pantalla, mejor nota y «Hacer el examen de nuevo»; en el catálogo, «Aprobado» y avance «N de 3».
- Al aprobar los 3: felicitación en el resultado y el Nivel 2 muestra «Activar» (D-15).
- Preguntas revisadas y aprobadas por el PO (cambio en Lab 2, pregunta 2).
- Ajuste del Director (OBS-S3-01): si repetís un examen ya aprobado y te va peor, el título dice «Esta vez no llegaste al 70 %» y aclara que el laboratorio sigue aprobado.

## Cómo probarlo
1. Doble clic en `iniciar_app.bat` → «Laboratorios» → abrí un laboratorio, mirá el video y tocá «Hacer el examen».
2. Probá avanzar sin elegir (no deja), usá «Anterior», y en algún momento tocá «Salir del examen» (te avisa).
3. Equivocate a propósito → nota, «Todavía no aprobaste» y el repaso. «Intentar de nuevo»: el orden cambia.
4. Aprobá → «Aprobaste», el laboratorio queda «Aprobado» con tu mejor nota.
5. Aprobá los 3 → felicitación y, en el catálogo, Nivel 2 con «Activar» → planes «Próximamente».
6. Opcional: en pleno examen, cerrá o recargá la pestaña → el navegador avisa (esto no lo puede probar la máquina).

Guía completa con capturas: `04-capacitacion-y-uso.md`.

## Checklist de entregables
- [x] 01 Definición del Sprint — `01-definicion-sprint.md`
- [x] 02 HU desarrolladas — `02-historias-desarrolladas.md`
- [x] 03 Plan de Pruebas — `03-plan-de-pruebas.md`
- [x] 04 Capacitación y uso — `04-capacitacion-y-uso.md`
- [x] 05 `iniciar_app.bat` — **ejecutado de verdad por el Director**: compila y responde en `/laboratorios`, el examen y `/planes`.
- [x] 06 Tests realizados — `06-tests-realizados.md`: 285 unitarios, 784 punta a punta con accesibilidad (Chrome y Edge, 375 y 1280 px), 112 de accesibilidad; **0 bugs** en la vuelta 1 de 3. 26 capturas en `capturas/` (regeneradas por el Director tras OBS-S3-01).
- [x] 07 Commit en Git — tag `sprint-03`

## Para revisar el PO
- Cómo se ven las preguntas, el resultado y los textos de ánimo.
- El aviso del navegador al cerrar la pestaña en pleno examen (MAN-S3-1).

## Veredicto del PO
- Resultado: ☒ Aprobado ☐ Rechazado
- Observaciones: aprobado en la primera entrega, sin observaciones.
