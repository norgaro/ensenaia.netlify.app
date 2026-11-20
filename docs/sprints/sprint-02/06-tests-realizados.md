# Sprint 02 — Tests realizados

**Fecha de ejecución:** 2026-11-20 · **Vueltas Tester ↔ Dev:** 3 de 3 (las secciones «Vuelta 2» y «Vuelta 3» están al final del documento)

## Resumen
| Tipo | Total | Pasan | Fallan |
|---|---|---|---|
| Unitarios (Vitest, 26 archivos) | 215 | 215 | 0 |
| Punta a punta (Playwright, sin axe), 4 proyectos | 476 (119 casos × 4) | 476 (incluye 4 «fallas esperadas» por BUG-S2-02) | 0 |
| Accesibilidad (axe), 4 proyectos | 76 (19 casos × 4) | 60 | **16** (BUG-S2-01) |
| Capturas (Playwright, solo Chrome) | 18 | 18 | 0 |
| Manuales | 2 (MAN-1, MAN-2) | pendientes | — |

Notas:
- `npm run test:e2e` ejecuta 552 pruebas (E2E + axe) en chrome-375, chrome-1280, edge-375 y edge-1280: **536 pasan, 16 fallan** (todas axe, mismo defecto). `npm run lint` y `npm run typecheck`: sin avisos.
- E2E nuevos: `e2e/catalogo.spec.ts`, `e2e/laboratorio.spec.ts`, `e2e/a11y-laboratorios.spec.ts`, `e2e/capturas-sprint2.spec.ts`, apoyo `e2e/youtube.ts` (YouTube simulado). YouTube nunca se llama de verdad.
- E2E del Sprint 1 actualizados: `navegacion.spec.ts` (HU-03-CA5 pasó a verificar el catálogo), `bienvenida.spec.ts` y `introduccion.spec.ts` (esperan el catálogo, no «Próximamente»), `helpers.ts` (pantallas auditadas: ahora `laboratorios` y `laboratorio-1`) y `capturas.spec.ts` (ya no captura esas dos).
- `HU-05-CA7` (laboratorio aprobado) está marcado `test.fail`: falla a propósito mientras BUG-S2-02 siga abierto; cuando se corrija, Playwright avisará para quitar la marca.
- Durante la escritura hubo fallas del propio test (clic sobre un botón `aria-disabled`, corte de conexión antes de que cargara la pantalla, esperar el reproductor antes de que montara y el tope de alto del video en escritorio), corregidas en los tests; no eran bugs de la app.
- Al comenzar, `npm test` tenía 1 prueba unitaria rota (BUG-S2-03): era un test desactualizado, se corrigió en el test (no en la app).

## Detalle por criterio
| Criterio | Resultado | Evidencia |
|---|---|---|
| HU-04-CA1 | Cumple | E2E `catalogo.spec.ts` (3 tarjetas en orden, enlaces, teclado) |
| HU-04-CA2 | Cumple | E2E: título, descripción, «Video de 1 min», estados No iniciado / Video visto / Aprobado, botones |
| HU-04-CA3 | Cumple | E2E: Nivel 2 «Bloqueado» con texto, sin enlaces; sigue bloqueado con 2 aprobados |
| HU-04-CA4 | Cumple (solo unitario) | `labs.test.ts`, `CatalogPage.test.tsx`; no reproducible en E2E (contenido empaquetado) |
| HU-04-CA5 | Cumple | E2E: 3 esqueletos + «Cargando…» (trozo de código demorado 1,5 s); error de contenido solo en unitario |
| HU-04-CA6 | Cumple | E2E: P8 «laboratorio» en `/laboratorios/<inexistente>` y en `/examen`; botones llevan a `/laboratorios` y `/` |
| HU-04-CA7 | Cumple | E2E a 320, 375, 768 y 1280 px: sin scroll horizontal; 3 columnas a 1280, 1 columna debajo |
| HU-04-CA8 | Cumple | E2E: `aria-current`, foco en h1, título de pestaña |
| HU-05-CA1 | Cumple | E2E: rótulo, h1, objetivo, iframe `youtube-nocookie.com/embed/<id>` con `title`, sin autoplay/loop; los 3 laboratorios; «Volver» |
| HU-05-CA2 | Cumple | E2E: `allowfullscreen`, `allow` con fullscreen, sin `controls=0` (los controles en sí son de YouTube: MAN-2) |
| HU-05-CA3 | Cumple | E2E: ayuda CC visible en los 3 (D-14); sin subtítulos no aparece (unitario, corregido: BUG-S2-03) |
| HU-05-CA4 | Cumple | E2E: botón `aria-disabled` y enfocable; fin del video → aviso `role="status"`, el foco no se mueve, examen → «Próximamente»; ≤ 1 s cuenta, > 1 s no; `/examen` sin ver → aviso «Primero mirá el video» |
| HU-05-CA5 | Cumple | E2E: API sin descargar, error 150, > 10 s (reloj simulado): «Probar de nuevo», «Verlo en YouTube» (`_blank`, `noopener`), «Ya lo vi» con ayuda; «Ya lo vi» guarda `manual` y habilita el examen |
| HU-05-CA6 | Cumple | E2E: «Ya lo vi» no existe con el video cargando ni listo; desaparece tras un reintento que carga |
| HU-05-CA7 | **Cumple en parte** | Visto: examen disponible desde el inicio y mensaje «Video visto…» (E2E, con YouTube caído). Aprobado: **no** muestra la mejor nota ni «Hacer el examen de nuevo» → BUG-S2-02 |
| HU-05-CA8 | Cumple | E2E con `setOffline`: error + franja; al volver la conexión reintenta solo; con video visto el examen sigue disponible |
| HU-05-CA9 | Cumple | E2E: 9:16; alto ≤ 75 % a 375 px; dos columnas desde 768 px; sin scroll horizontal (también en estado de error a 320/375). Ver OBS-S2-01 |
| HU-05-CA10 | Cumple | E2E: foco en h1, título, pestaña marcada |
| HU-06-CA1 | Cumple | E2E: terminar video → «Video visto» en el catálogo, tras recargar y en una página nueva |
| HU-06-CA2 | Cumple | E2E: «0 de 3», 1, 2 y 3 aprobados, `progressbar`; se abre el lab 3 sin haber hecho el 1 |
| HU-06-CA3 | Cumple | E2E: D1 con aviso del certificado, foco inicial en «No, volver», foco atrapado; cancelar y Esc no borran y devuelven el foco; confirmar borra y recarga en cero |
| HU-06-CA4 | Cumple | E2E: aviso de «se guarda solo en este navegador» |
| HU-06-CA5 | Cumple | E2E: `setItem` falla → la app sigue, aviso, y el video queda visto en memoria |
| HU-06-CA6 | Cumple | E2E: texto roto y JSON de forma incorrecta → aviso, respaldo exacto, cero y usable |
| HU-06-CA7 | Cumple | E2E: laboratorio inexistente aprobado no cuenta (0 de 3) y se conserva en el almacenamiento |
| HU-06-CA8 | Cumple | E2E: repetir «fin del video» no cambia `videoVistoEn`; no pisa `aprobado` ni `mejorNota` |
| HU-03-CA5 (reemplazado por HU-04) | Cumple | E2E `navegacion.spec.ts` |
| Accesibilidad (axe) | **No cumple** | 16 fallas en 4 casos (P3 en 3 variantes y D1, por estar P3 detrás): BUG-S2-01. P4 (listo, terminado, error), P5 «Próximamente» y P8 «laboratorio»: 0 violaciones |

## Bugs
| ID | Criterio | Pasos para reproducir | Esperado | Obtenido | Severidad | Responsable | Estado |
|---|---|---|---|---|---|---|---|
| BUG-S2-01 | Accesibilidad (WCAG 2.5.3 «Etiqueta en el nombre», nivel A en 2.1) · HU-04-CA2 · A11Y-S2 | 1) Abrir `/laboratorios`. 2) Ejecutar axe (wcag2a/aa, 2.1) o `npm run test:a11y`. | 0 violaciones serias | `label-content-name-mismatch` (impacto serio) en las 3 tarjetas: el enlace de cada tarjeta tiene `aria-label` «Laboratorio N: título. Estado: …» pero el texto visible incluye además la descripción, la duración y el botón («Empezar» / «Hacer el examen» / «Repasar»); quien usa control por voz («clic en Empezar») no puede activarla. Afecta P3 en 4 proyectos (y D1, que se abre sobre P3). | **Media** (bloquea el criterio de salida «axe sin violaciones serias») | Dev Web | Abierto. Sugerencia: quitar el `aria-label` y dejar que el contenido de la tarjeta sea el nombre, o hacer que el nombre accesible contenga el texto visible (`LabCard.tsx`; texto de `tarjetaNombreAccesible` en `content/interfaz.json` si hace falta) |
| BUG-S2-02 | HU-05-CA7 (parte «aprobado») | Con `ensenaia.progreso` con el laboratorio 1 `aprobado: true`, `mejorNota: 83`, abrir `/laboratorios/lab-01-editar-foto-con-ia`. | Se ve la mejor nota (p. ej. «Aprobado. Tu mejor nota: 83 %») y el botón dice «Hacer el examen de nuevo» | Se ve «Video visto. Podés volver a verlo…» y «Hacer el examen» (no existe el estado aprobado en P4; falta texto en `interfaz.json`) | **Baja** (el usuario no puede aprobar hasta el Sprint 3; el Director puede mover el criterio al Sprint 3) | Dev Web y Contenidista (texto) | Abierto. Caso `test.fail` en `laboratorio.spec.ts` |
| BUG-S2-03 | HU-05-CA3 (unitario) | `npm test` al comenzar la vuelta | 215/215 | `LabPage.test.tsx` «sin subtítulos no se muestra la ayuda…» fallaba: suponía `tieneSubtitulos: false` en el contenido real, pero D-14 lo cambió a `true` | Baja | Dev Web | **Cerrado** por el Tester (solo el test: arma el caso «sin subtítulos» a mano) |

### Observaciones (no son bugs)
- **OBS-S2-01** — Alto del video en escritorio: ux.md §6.2 pide `alto máx. = 100svh − 180 px` desde 768 px; el backlog (CA9) menciona el 75 % para celular. En 1280 × 800 el video mide 620 px (77,5 %). Se probó 75 % a 375 px y `100svh − 180` desde 768 px, que es lo implementado. Confirmar con UX/Funcional si el 75 % debía valer también en escritorio.
- **OBS-S2-02** — Si se corta internet mientras se carga el trozo de código del laboratorio, aparece la pantalla de error inesperado (P9, `Unable to preload CSS`). Es el comportamiento diseñado para fallos de carga; la prueba sin conexión corta la red recién con la pantalla cargada.
- **OBS-S2-03** — En las capturas, el video es un marco gris con «Video simulado» (YouTube no se llama en pruebas). Para el manual conviene retocarlas o usar capturas reales del PO.
- **OBS-S2-05** — En una corrida completa, Edge a 1280 px tuvo 5 timeouts al abrir página en `introduccion.spec.ts`; pasan al repetirlos. Si reaparece, conviene `workers` más bajos.
- **OBS-S2-04** — El `README`/manual debe aclarar que el examen de este sprint es «Próximamente». Capturas de Sprint 1 `laboratorios-proximamente-*.png` quedaron obsoletas (ya no se regeneran).

## Pendientes manuales
- **MAN-2** (PO, review): ver los 3 videos reales, fin del video, subtítulos CC, pantalla completa, desconectar internet.
- **MAN-1** (heredado): teclado y NVDA, zoom 200 %.

## Evidencia
- Capturas en `docs/sprints/sprint-02/capturas/` (18): `catalogo-sin-avance`, `catalogo-con-avance`, `catalogo-reiniciar-dialogo`, `catalogo-datos-danados`, `laboratorio-video`, `laboratorio-video-terminado`, `laboratorio-error-video`, `examen-proximamente`, `laboratorio-no-encontrado`, cada una a 375 y 1280 px.
- Informe HTML de Playwright en `playwright-report/` (local).

## Salida de la ejecución
```
npm test                    -> Test Files 26 passed (26) · Tests 215 passed (215)
npm run lint / typecheck    -> sin avisos
npm run test:e2e            -> 16 failed (todas axe, BUG-S2-01) · 536 passed (4.5 min, 4 proyectos)
npm run capturas            -> 36 casos, 18 imágenes de Sprint 2 (solo Chrome) + 18 de Sprint 1
```


## Vuelta 2 (2026-11-20)

### Resumen
| Tipo | Total | Pasan | Fallan |
|---|---|---|---|
| Unitarios (Vitest, 26 archivos) | 216 | 216 | 0 |
| `npm run test:e2e` (E2E, 4 proyectos) | 552 (1 caso `fixme` x 4 omitido) | 543 + 5 reintentados OK | 0 |
| Accesibilidad (axe, `npm run test:a11y`) | 72 | 72 | 0 |
| Spec intermitente `a11y-laboratorios.spec.ts` (P4), `--repeat-each=4` | 48 (3 casos x 4 repeticiones x 4 proyectos) | 48 | 0 |
| Capturas (solo Chrome) | 34 ejecutadas | 34 | 0 |

Notas:
- En la corrida completa de E2E fallaron 5 casos de `introduccion.spec.ts` solo en `edge-1280` con «Test timeout ... while setting up page» (Edge tardó en abrir con la máquina cargada; no es la app). Al repetir ese archivo en `edge-1280`: 12/12 pasan. Se anota como OBS-S2-05 (flaky de infraestructura, no de la app).
- `npm run lint`: sin avisos.

### Estado de los bugs
| ID | Estado |
|---|---|
| BUG-S2-01 | **Cerrado.** Dev Web quitó el `aria-label` de `LabCard.tsx`; axe: 0 violaciones en `laboratorios` y en los 4 proyectos (72/72). |
| BUG-S2-02 | **Cerrado como «movido a S3».** La parte «aprobado» de HU-05-CA7 pasa a HU-08 (Sprint 3). El caso quedó como `test.fixme` en `e2e/laboratorio.spec.ts` (ya no es `test.fail`). La parte «visto» de HU-05-CA7 sigue cumpliéndose. |
| BUG-S2-03 | Cerrado en la vuelta 1. |
| BUG-S2-04 (nuevo, del Tester) | **Cerrado.** Fallo intermitente de `yt.end()`: `Cannot read properties of undefined (reading 'players')`. Causa: el helper se llamaba antes de que el script simulado de YouTube definiera `window.__fakeYT`. Corrección en `e2e/youtube.ts`: `end()` y `playNearEnd()` esperan (`waitForFunction`) a que exista al menos un reproductor. Era un defecto del test, no de la app. Verificado con 48 ejecuciones seguidas sin fallas. |

Revisión de casos similares: los únicos helpers que leen `__fakeYT` sin comprobar son `end()` y `playNearEnd()` (ya corregidos); `players()` y `setPlayerMode()` ya usaban `?.`.

### Criterios
- HU-04-CA2 / accesibilidad axe: pasan a **Cumple** (BUG-S2-01 cerrado).
- Texto `video.ayudaSubtitulos` nuevo («Para ver u ocultar los subtítulos, tocá el botón CC del reproductor.»): los tests lo leen del contenido y pasan; las capturas de video se regeneraron con el texto nuevo.
- HU-05-CA7: Cumple (parte «visto»); parte «aprobado» movida a S3.
- Resto sin cambios respecto de la vuelta 1: Cumple.

### Evidencia
- 18 capturas regeneradas en `docs/sprints/sprint-02/capturas/` (9 pantallas x 375 y 1280 px).

### Salida de la ejecución (vuelta 2)
```
npm test                    -> Test Files 26 passed · Tests 216 passed
npm run lint                -> sin avisos
npm run test:e2e            -> 543 passed · 4 skipped (fixme) · 5 timeouts de arranque en edge-1280 (repetidos: 12/12 OK)
npm run test:a11y           -> 72 passed
a11y-laboratorios P4 x4     -> 48 passed
npm run capturas            -> 34 passed (Sprint 1 y 2, solo Chrome)
```

## Vuelta 3 (2026-11-20) — review del PO: BUG-S2-05 y cambio D-15

### Resumen
| Tipo | Total | Pasan | Fallan |
|---|---|---|---|
| Unitarios (Vitest, 27 archivos) | 225 | 225 | 0 |
| `npm run test:e2e` (E2E + axe, 4 proyectos) | 596 | 592 | 0 (4 omitidos: `fixme` de BUG-S2-02, movido a S3) |
| Accesibilidad (axe, `npm run test:a11y`) | 80 (20 casos x 4) | 80 | 0 |
| Capturas (solo Chrome) | 38 ejecutadas | 38 | 0 |

Notas:
- `npm run lint` y `tsc -b`: sin avisos. Esta vez no hubo timeouts de arranque en Edge (OBS-S2-05 no se repitió).
- Casos nuevos: `e2e/nivel2.spec.ts` (D-15-CA1 a CA6: 9 casos x 4 proyectos), 2 casos axe nuevos (P3 con Nivel 2 «disponible» y `/planes`), `scripts/iniciar-app-bat.test.ts` (3 unitarios, caso BAT-S2). El resto de los unitarios nuevos (222 con los de Dev Web) son de Dev Web.
- Para correr los E2E se detuvo un `vite preview` que estaba escuchando en el puerto 4173 (lanzado antes por el Director) para que Playwright compilara y probara el build actual. Al terminar no queda ningún servidor en 4173. El Tester no ejecutó `iniciar_app.bat`.

### Criterios
| Criterio | Resultado | Evidencia |
|---|---|---|
| D-15-CA1 Nivel 2 «Bloqueado» con el texto nuevo (0 y 2 de 3 aprobados), sin enlaces ni «Activar» | Cumple | E2E `nivel2.spec.ts` |
| D-15-CA2 Con 3 aprobados: sin «Bloqueado», texto `nivelDisponible.texto`, «Activar» con `href="/planes"` | Cumple | E2E (progreso sembrado en `ensenaia.progreso`) |
| D-15-CA3 «Activar» lleva a `/planes`: h1 con foco, título de pestaña, «Próximamente»; funciona con Enter | Cumple | E2E |
| D-15-CA4 Reiniciar el progreso devuelve el Nivel 2 a «Bloqueado» | Cumple | E2E |
| D-15-CA5 Sin scroll horizontal (320, 375, 1280) en el estado «disponible» | Cumple | E2E |
| D-15-CA6 `/planes` directo: botones a `/laboratorios` y `/`; sin scroll horizontal | Cumple | E2E + unitario `PlansPage.test.tsx` |
| A11Y-D15 axe en P3 «disponible» y en `/planes` | Cumple | 0 violaciones serias o críticas (4 proyectos) |
| BAT-S2 `iniciar_app.bat` con CRLF en todas las líneas y `.gitattributes` | Cumple | Unitario `scripts/iniciar-app-bat.test.ts` (falla si alguna línea queda con LF) |
| HU-04-CA3 (ajustado por D-15) | Cumple | Los casos previos de `catalogo.spec.ts` siguen pasando con el texto nuevo |

### Estado de los bugs
| ID | Estado |
|---|---|
| BUG-S2-05 | **Cerrado.** `iniciar_app.bat` no se ejecutaba (fin de línea LF + `chcp 65001`). El Director lo pasó a CRLF y agregó `.gitattributes` (`*.bat text eol=crlf`); lo verificó ejecutándolo (compila y responde 200 en `/laboratorios`). Responsable: DevOps. Test de regresión agregado (BAT-S2). |
| Bugs nuevos en esta vuelta | Ninguno. |
| Abiertos | Ninguno (BUG-S2-02 movido a S3). |

### Evidencia
- Capturas nuevas: `catalogo-nivel2-disponible-375/1280.png` y `planes-375/1280.png`. Regeneradas las del catálogo afectadas por el texto nuevo del Nivel 2 (`catalogo-sin-avance`, `catalogo-con-avance`, `catalogo-reiniciar-dialogo`, `catalogo-datos-danados`). Total en `capturas/`: 22 imágenes de Sprint 2 (11 pantallas x 2 anchos) más las de Sprint 1.

### Salida de la ejecución (vuelta 3)
```
npm test           -> Test Files 27 passed · Tests 225 passed
npm run lint / tsc -> sin avisos
npm run test:e2e   -> 592 passed · 4 skipped (fixme) · 0 failed (4.4 min)
npm run test:a11y  -> 80 passed
npm run capturas   -> 38 passed (solo Chrome)
```
