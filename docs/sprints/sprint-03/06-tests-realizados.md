# Sprint 03 — Tests realizados

**Fecha de ejecución:** 2026-11-20 · **Vuelta Tester ↔ Dev:** 1 de 3

## Resumen
| Tipo | Total | Pasan | Fallan |
|---|---|---|---|
| Unitarios (Vitest, 33 archivos) | 285 | 285 | 0 |
| E2E + axe (`npm run test:e2e`, 4 proyectos: Chrome/Edge × 375/1280) | 784 | 784 (780 en la corrida completa + 4 que fallaban por un error del propio test, corregido y vuelto a correr) | 0 |
| Accesibilidad (axe, `npm run test:a11y`, 4 proyectos) | 112 (28 casos × 4) | 112 | 0 |
| Capturas (Chrome, 375 y 1280) | 26 del Sprint 3 | 26 | 0 |
| `npm run lint` / `npm run typecheck` | — | sin avisos | 0 |
| Manuales | 1 (MAN-S3-1) | pendiente (PO) | — |

**Bugs de la app: ninguno.** Un fallo de test propio (ver abajo) y 2 observaciones.

Notas:
- Playwright corrió en el puerto **4174** (config: `E2E_PORT`, por defecto 4174). No se tocó el 4173 ni se cerró ningún proceso; al terminar no quedan servidores abiertos.
- Archivos nuevos: `e2e/examen.spec.ts` (40 casos), `e2e/examen-helpers.ts`, `e2e/a11y-examen.spec.ts` (9 casos axe), `e2e/capturas-sprint3.spec.ts` (13 escenas). Actualizados: `e2e/laboratorio.spec.ts` (ya no espera «Próximamente»; el caso `fixme` de HU-05-CA7 es ahora HU-08-CA10 y corre), `e2e/a11y-laboratorios.spec.ts` (se quitó el caso de P5 «Próximamente»), `e2e/capturas-sprint2.spec.ts` (se quitó la escena `examen-proximamente`), `playwright.config.ts` (puerto).
- Los tests leen preguntas y respuestas correctas del JSON del laboratorio y calculan el umbral con el total real: no dependen del texto ni de la cantidad de preguntas (hoy: Lab 01 = 7 preguntas, necesita 5).
- Fallo del propio test (no de la app): en HU-08-CA10 (laboratorio.spec) el selector «Hacer el examen» coincidía también con «Hacer el examen de nuevo»; se pasó a coincidencia exacta.

## Detalle por criterio
| Criterio | Resultado | Evidencia |
|---|---|---|
| HU-07-CA1 | Cumple | Unitario `labs.test.ts` y `validate:content` |
| HU-07-CA2 | Cumple | E2E: un h1, «Pregunta N de M», `progressbar` (`aria-valuenow/max`), radios agrupados |
| HU-07-CA3 | Cumple | E2E: `aria-disabled` + ayuda, clic y Enter no avanzan, elegir no avanza solo, última «Ver mi resultado» |
| HU-07-CA4 | Cumple | E2E: 3 intentos dan órdenes distintos; dentro del intento el orden es fijo; unitarios de mezcla |
| HU-07-CA5 | Cumple | Ver CA7 y CA8 |
| HU-07-CA6 | Cumple | E2E: «Anterior» conserva y permite cambiar; ausente en la 1 |
| HU-07-CA7 | Cumple | E2E: foco en «Seguir», Esc, foco atrapado, «atrás» del navegador, «Salir y perder» sin guardar |
| HU-07-CA8 | Cumple (E2E: evento `beforeunload` cancelado); aviso nativo real: MAN-S3-1 | E2E |
| HU-07-CA9 | Cumple | E2E: sin navegación ni pie, sin explicación, sin temporizador |
| HU-07-CA10 | Cumple | E2E: los 3 labs redirigen a P4 con aviso y no se guarda nada |
| HU-07-CA11 | Cumple | E2E: `/examen` y `/resultado` de un lab inexistente → P8 «laboratorio» |
| HU-07-CA12 | Cumple | E2E con trozo de código demorado: «Cargando…» → pregunta 1 |
| HU-07-CA13 | Cumple | E2E: foco, título, teclado, opciones ≥ 56 px, icono al elegir, 320/375/768/1280 sin scroll horizontal; axe: 5 casos de P5/D2 sin violaciones |
| HU-08-CA1 | Cumple | E2E: nota, «C de T», aviso, foco en h1, descripción = anuncio, título |
| HU-08-CA2 | Cumple | E2E: lista con enunciado, mi respuesta, correcta y por qué; sin «minuto del video»; 100 % sin lista |
| HU-08-CA3 | Cumple | E2E: cuántas necesitaba, «Intentar de nuevo» ×3 (intentos = 4), «Volver a ver el video» |
| HU-08-CA4 | Cumple | E2E: `aprobado`, `mejorNota`, `intentos`, `aprobadoEn`; persiste tras recargar |
| HU-08-CA5 | Cumple | E2E: mínimas aprueban y una menos no, en los 3 labs |
| HU-08-CA6 | Cumple | E2E: sube a 100, no baja, abandonado no suma |
| HU-08-CA7 | Cumple | E2E: sigue Aprobado; P6 «Tu mejor nota sigue siendo 100 %» (ver OBS-S3-01) |
| HU-08-CA8 | Cumple | E2E: recarga en `/resultado` y `/resultado` directo → P4 con aviso; nota guardada visible |
| HU-08-CA9 | Cumple | E2E: «atrás» desde P6 → P4 |
| HU-08-CA10 | Cumple | E2E (examen y laboratorio.spec): «Aprobado. Tu mejor nota: 83 %» y «Hacer el examen de nuevo» |
| HU-08-CA11 | Cumple | E2E: «1/2/3 de 3 aprobados»; Nivel 2 «Bloqueado» con 2 y «Activar» → `/planes` con 3 |
| HU-08-CA12 | Cumple | E2E: botones de aprobado y de no aprobado |
| HU-08-CA13 | Cumple | E2E con `setItem` roto: resultado y aviso `role="alert"` |
| HU-08-CA14 | Cumple | E2E a 4 anchos, título de pestaña de los 3 labs; axe en 4 variantes de P6 y P4 aprobado: 0 violaciones |
| REG-S3-1 | Cumple | E2E del S2 actualizados |

## Bugs
Ninguno abierto.

## Observaciones (no bloquean)
| ID | Detalle | Sugerencia |
|---|---|---|
| OBS-S3-01 | HU-08-CA7: cuando un laboratorio ya aprobado se reintenta y no se aprueba, P6 muestra «Todavía no aprobaste» arriba y «Este laboratorio sigue aprobado. Tu mejor nota sigue siendo 100 %» abajo. Cumple el criterio, pero el primer mensaje puede confundir (ver `capturas/resultado-mejor-nota-sigue-375.png`). | Contenidista/PO: evaluar un título tipo «Este intento no alcanzó el 70 %» cuando ya estaba aprobado |
| OBS-S3-02 | El aviso nativo real del navegador y «atrás» en un celular real no se pueden comprobar con Playwright (solo el evento `beforeunload`). | MAN-S3-1 en la review |

## Capturas
`docs/sprints/sprint-03/capturas/` (13 escenas × 375 y 1280): examen-pregunta-1, examen-opcion-elegida, examen-pregunta-2-anterior, examen-ultima-pregunta, examen-salir-dialogo, resultado-aprobado, resultado-todas-bien, resultado-no-aprobado, resultado-mejor-nota-sigue, laboratorio-aprobado, resultado-aviso-recarga, catalogo-uno-de-tres, catalogo-tres-aprobados-activar. Nota: `npm run capturas` también regenera las del Sprint 2.

## Resolución del Director — OBS-S3-01 (2026-11-20)
Nueva clave `resultado.noAprobaste.tituloYaAprobado` = «Esta vez no llegaste al 70 %», usada en P6 cuando el laboratorio ya estaba aprobado y el reintento no llega al 70 %. Ajustados `ResultView.tsx`, esquema, test unitario (HU-08-CA7) y e2e `examen.spec.ts` (HU-08-CA7: 4/4 en los 4 proyectos). `npm run check`: 285/285.
