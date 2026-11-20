# Sprint 03 — Plan de Pruebas

## Alcance
HU-07 (examen, P5, diálogo D2) y HU-08 (resultado, P6; estado «aprobado» en P4; avance y Nivel 2 en P3). Criterios fuente: `docs/backlog.md` (refinados en S3) y `02-historias-desarrolladas.md`. Incluye la parte de HU-05-CA7 que pasó a HU-08-CA10 y el criterio de contenido HU-07-CA1.
No se prueba: certificado y nivel completado (Sprint 4), planes pagos (solo que «Activar» lleve a `/planes`), el video real de YouTube (MAN-2 del Sprint 2).

## Entorno
- Chrome (Chromium de Playwright) y Edge (`channel: msedge`), celular (375 × 667) y escritorio (1280 × 800); 320 y 768 px se verifican cambiando el tamaño dentro de los tests.
- Build real (`vite build` + `vite preview`) levantado por Playwright en el puerto **4174** (cambiado desde 4173 por la retro del S2: el PO puede tener la app abierta en 4173; se puede cambiar con la variable `E2E_PORT`). Los tests no cierran procesos ajenos.
- YouTube simulado (`e2e/youtube.ts`), regla de consola limpia y progreso preparado con `seedProgress()` (igual que en el S2).
- **Los tests no dependen del texto ni de la cantidad de preguntas**: `e2e/examen-helpers.ts` lee `examen.preguntas` del JSON del laboratorio, identifica la pregunta por el enunciado en pantalla, elige la opción correcta o una incorrecta según el caso y calcula el umbral con enteros (`correctas × 10 ≥ total × 7`) a partir del total real. Todos los textos esperados salen de `content/interfaz.json`.
- Comandos: `npm test`, `npm run lint`, `npm run test:e2e`, `npm run test:a11y`, `npm run capturas`.

## Casos de prueba
Tipos: U = unitario (Vitest), E = E2E Playwright, A = axe, M = manual. Archivos E2E: `examen.spec.ts` (EX), `a11y-examen.spec.ts` (AXE-S3), `laboratorio.spec.ts` (LAB, actualizado), `a11y-laboratorios.spec.ts`. Cada caso E/A corre en los 4 proyectos (Chrome/Edge × 375/1280).

| ID caso | CA cubierto | Tipo | Pasos | Resultado esperado |
|---|---|---|---|---|
| HU-07-CA1 | HU-07-CA1 | U (`labs.test.ts`), validación de contenido | `npm run validate:content` y `npm test` | Cada examen tiene entre 5 y 8 preguntas, 3 o 4 opciones, una correcta; Lab 02 con 5 |
| HU-07-CA2 | HU-07-CA2 | E (EX) | Entrar al examen desde P4; leer pantalla; elegir y avanzar | Una sola pregunta (un h1), «Pregunta 1 de M», `progressbar` con `aria-valuenow`/`max`, grupo de radios con el enunciado como nombre; al avanzar sube a 2 |
| HU-07-CA3 | HU-07-CA3 | E (EX) | Sin elegir: tocar «Siguiente» (clic forzado y Enter); elegir; recorrer hasta el final | «Siguiente» con `aria-disabled` y ayuda visible/descrita; no avanza; al elegir se habilita sin avanzar solo; cada pregunta nueva empieza sin respuesta; la última dice «Ver mi resultado» |
| HU-07-CA4 | HU-07-CA4 | E (EX), U (`shuffle.test.ts`, `attempt.test.ts`) | (a) 3 intentos seguidos leyendo orden de preguntas y opciones; (b) ir y volver dentro de un intento | (a) Al menos 2 órdenes distintos; (b) mismas preguntas y mismas opciones en el mismo orden |
| HU-07-CA5 | HU-07-CA5 | E (EX) | Ver CA7 y CA8 | Aviso al salir (diálogo) y al cerrar/recargar (nativo) |
| HU-07-CA6 | HU-07-CA6 | E (EX) | Responder 1 y 2, avanzar a 3, «Anterior» a 2 y a 1, cambiar la 2, avanzar | «Anterior» no está en la pregunta 1; la respuesta marcada se conserva; el cambio se conserva al avanzar |
| HU-07-CA7 | HU-07-CA7 | E (EX) | (a) «Salir del examen»: foco, Esc, «Seguir», «Salir y perder»; (b) Tab/Shift+Tab; (c) botón «atrás» del navegador, seguir y confirmar | Foco inicial en «Seguir con el examen»; Esc o «Seguir» cierran, el foco vuelve a «Salir del examen» y las respuestas siguen; foco atrapado; confirmar → P4 con `intentos` igual a 0 y sin nota; `/resultado` después avisa |
| HU-07-CA8 | HU-07-CA8 | E (EX) | Disparar `beforeunload` con intento en curso, tras recargar y después de salir | Con intento en curso se cancela el cierre (aviso nativo); recargar empieza un intento nuevo desde la pregunta 1; sin intento no se pide |
| HU-07-CA9 | HU-07-CA9 | E (EX) | Abrir el examen, elegir una opción incorrecta, esperar | Sin navegación principal ni pie; solo «Examen: título» y «Salir del examen»; sin explicación ni «Respuesta correcta»; sin temporizador; el examen sigue pasado un rato |
| HU-07-CA10 | HU-07-CA10 | E (EX), LAB | `/examen` de los 3 labs sin video visto; con otro lab visto | Redirige a P4 con «Primero mirá el video…»; no se guarda nada en `localStorage` |
| HU-07-CA11 | HU-07-CA11 | E (EX), U | `/laboratorios/no-existe/examen` y `/resultado` | P8 variante «laboratorio» |
| HU-07-CA12 | HU-07-CA12 | E (EX) | Demorar 1,5 s el trozo de código del examen | «Cargando…» y luego la pregunta 1 |
| HU-07-CA13 | HU-07-CA13 | E (EX), A (AXE-S3) | Foco y título al entrar; teclado (Tab, Espacio, flechas, Enter); alto de opciones; icono al elegir; 320/375/768/1280 px; axe en P5 sin responder, con opción elegida, intermedia, última y con D2 abierto | h1 enfocado, título de pestaña correcto; todo se maneja con teclado y el foco pasa al nuevo enunciado; cada opción ≥ 56 px; la elegida muestra icono (no solo color); sin scroll horizontal; axe sin violaciones serias ni críticas |
| HU-08-CA1 | HU-08-CA1 | E (EX), A | Terminar con las mínimas correctas y con una menos | «N %», «C de T respuestas correctas», «¡Aprobaste!» o «Todavía no aprobaste»; h1 enfocado y descrito por el anuncio para lector de pantalla; título de pestaña |
| HU-08-CA2 | HU-08-CA2 | E (EX) | Errar 3 preguntas; luego 0 errores | «Para repasar (3)» con, por error: enunciado, «Tu respuesta», «Respuesta correcta», «Por qué»; nada de «minuto del video»; con 100 %: «¡Todas bien!» y sin lista |
| HU-08-CA3 | HU-08-CA3 | E (EX) | No aprobar; «Intentar de nuevo» 3 veces; «Volver a ver el video» | Muestra cuántas necesitaba; reintentar abre un intento limpio sin límite (intentos = 4); «Volver a ver el video» → P4 |
| HU-08-CA4 | HU-08-CA4 | E (EX) | Aprobar; ir a P3; recargar | Guardado `aprobado`, `mejorNota`, `intentos`, `aprobadoEn` (fecha válida); P3 muestra «Aprobado» tras recargar |
| HU-08-CA5 | HU-08-CA5 | E (EX), U (`scoring.test.ts`) | Con el total real de cada lab: las mínimas (`ceil(total × 0,7)`) y una menos | Con las mínimas aprueba; con una menos no (4 de 6 = 67 % no aprueba); los tres labs |
| HU-08-CA6 | HU-08-CA6 | E (EX), U (`progressStore.test.ts`) | Aprobar con las mínimas; abandonar un intento; aprobar con todas; aprobar con las mínimas | Nota sube a 100; el abandonado no suma; cada terminado suma 1; después de 100 la nota no baja |
| HU-08-CA7 | HU-08-CA7 | E (EX) | Lab aprobado con 100; reintentar con una menos que las mínimas | Sigue `aprobado: true` y 100; P6 muestra «…mejor nota sigue siendo 100 %»; P4 y P3 siguen en «Aprobado» |
| HU-08-CA8 | HU-08-CA8 | E (EX), U | Recargar en `/resultado`; ir directo a `/resultado` | P4 con aviso «No encontramos el resultado…»; la nota aprobada guardada se ve en P4 |
| HU-08-CA9 | HU-08-CA9 | E (EX) | Terminar el examen y tocar «atrás» | Vuelve a P4, sin diálogo y sin pasar por el examen |
| HU-08-CA10 | HU-08-CA10 (antes HU-05-CA7) | E (EX, LAB) | Progreso con lab 1 aprobado con 83; YouTube caído | «Aprobado. Tu mejor nota: 83 %», «Hacer el examen de nuevo» → `/examen`; no está «Hacer el examen» |
| HU-08-CA11 | HU-08-CA11 | E (EX) | Aprobar los labs 1, 2 y 3 en orden, volviendo a P3 cada vez | «1 de 3», «2 de 3», «3 de 3 aprobados» con `progressbar`; Nivel 2 «Bloqueado» hasta el 2.º; con el 3.º «Activar» → `/planes` |
| HU-08-CA12 | HU-08-CA12 | E (EX) | Aprobar y mirar los botones; no aprobar y mirar | Aprobado: «Volver a los laboratorios» (principal) y «Hacer el examen de nuevo» (secundario), sin «Intentar de nuevo»; no aprobado: «Intentar de nuevo», «Volver a ver el video», «Volver a los laboratorios» |
| HU-08-CA13 | HU-08-CA13 | E (EX), U | `setItem` falla; aprobar | Se ve la nota y el aviso `role="alert"` «No pudimos guardar tu resultado…»; con guardado normal no aparece |
| HU-08-CA14 | HU-08-CA14 | E (EX), A (AXE-S3) | Anchos 320/375/768/1280 en no aprobado (con lista) y aprobado; título de pestaña de los 3 labs; axe en P6 aprobado, no aprobado, 100 %, ya aprobado con intento peor, y P4 aprobado | Sin scroll horizontal; foco al h1; título «Resultado: …»; axe sin violaciones serias ni críticas |
| REG-S3-1 | Regresión S2 | E (LAB, AXE) | Casos del S2 que esperaban «Próximamente» en `/examen` | Actualizados: «Hacer el examen» abre P5; el caso `fixme` de HU-05-CA7 es HU-08-CA10 y se ejecuta |
| MAN-S3-1 | HU-07-CA8 (aviso nativo real), HU-07-CA7 (botón «atrás» en celular real) | M | En el celular o el navegador del PO: empezar un examen y recargar/cerrar la pestaña; tocar «atrás» | El navegador muestra su aviso de «¿Salir del sitio?»; «atrás» abre el diálogo de la app |

## Criterios de salida
- Todos los casos E/U pasan en los 4 proyectos; axe sin violaciones serias ni críticas; `npm run lint` y `npm run typecheck` sin avisos.
- Bugs de severidad Alta o Media: corregidos o aceptados por el PO. Máximo 3 vueltas Tester ↔ desarrolladores.

## Capturas para el manual (Chrome, 375 y 1280)
`docs/sprints/sprint-03/capturas/`: examen-pregunta-1, examen-opcion-elegida, examen-pregunta-2-anterior, examen-ultima-pregunta, examen-salir-dialogo, resultado-aprobado, resultado-todas-bien, resultado-no-aprobado, resultado-mejor-nota-sigue, laboratorio-aprobado, resultado-aviso-recarga, catalogo-uno-de-tres, catalogo-tres-aprobados-activar. Se generan con `npm run capturas`.
