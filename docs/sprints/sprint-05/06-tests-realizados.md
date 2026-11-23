# Sprint 05 — Tests realizados

**Fecha de ejecución:** 2026-11-23 · **Vueltas Tester ↔ Dev:** 1 de 3 (vuelta 1 completa: HU-13 y HU-19, con el lanzador probado en el puerto 4173 real)

## Resumen
| Tipo | Total | Pasan | Fallan |
|---|---|---|---|
| Unitarios (Vitest) | 424 (43 archivos; 408 previos + 16 nuevos de `scripts/launcher.test.ts`) | 424 | 0 |
| Punta a punta (Playwright, 4 proyectos: chrome-375, chrome-1280, edge-375, edge-1280; sin `@online` ni `@captura`) | 1440 (1400 pasan a la primera, 34 omitidos por diseño, 6 fallaron por tiempo) | 1406 (los 6 pasan al repetirlos: 40/40 en `examen.spec.ts` edge-1280) | 0 reales (6 intermitentes por carga, ver OBS-S5-02) |
| Accesibilidad (axe, `e2e/accesibilidad-sprint5.spec.ts`, incluidos en los E2E anteriores) | 288 (18 escenas × 2 tamaños + 16 de CA3, CA4 y CA6, × 4 proyectos) | 256 (+32 omitidos por diseño) | 0 |
| Capturas (`@captura sprint5`) | 11 imágenes + 1 PDF | 11 | 0 |
| Reales HU-19 (lanzador en el puerto 4173) y manuales del PO | 17 casos | 17 (reales del Tester: 6; verificados por el PO: 5; estáticos: el resto; CA10 parcial) | 0 |

`npm run check` (contenido, tipos, lint, Vitest): OK, repetido 6 veces con la PC cargada (HU-13-CA11: 0 fallos por tiempo). `npm run build`: OK.

## Detalle por caso
### HU-13
| ID caso | Resultado | Evidencia |
|---|---|---|
| HU-13-CA1-T1 texto ≥ 16 px | Pasa (18 escenas × 2 tamaños × 4 proyectos) | `accesibilidad-sprint5.spec.ts` |
| HU-13-CA1-T2 zoom 200 % sin scroll horizontal ni cortes | Pasa (ventana 640 × 400) | ídem; capturas `catalogo-zoom200.png`, `certificado-formulario-zoom200.png`, `certificado-ampliado-zoom200.png` |
| HU-13-CA1-M1 zoom real con Ctrl + + | Revisado en capturas; falta mirada del PO en su navegador | capturas |
| HU-13-CA2-T1 contraste | Pasa: 0 violaciones `color-contrast` en todas las escenas | axe |
| HU-13-CA3-T1 áreas táctiles 375 px | Pasa (16 escenas, Chrome y Edge) | `accesibilidad-sprint5.spec.ts` |
| HU-13-CA4-T1 teclado: orden, foco visible, sin trampa | Pasa (13 pantallas) | ídem |
| HU-13-CA4-T2 diálogos D1, D2, vista ampliada | Pasa: foco retenido, Esc cierra, foco vuelve | ídem + `certificado.spec.ts` |
| HU-13-CA4-T3 recorrido completo con teclado hasta descargar el PDF | Pasa | ídem |
| HU-13-CA5-T1 axe WCAG 2.1 A y AA | **Pasa: 0 críticas, 0 serias y 0 moderadas/menores** (WCAG + reglas `best-practice`) en todas las pantallas y diálogos a 375, 320, 1280 y zoom 200 % | ver «Axe» abajo |
| HU-13-CA6-T1 estructura (un `h1`, sin saltos, un `main`, regiones etiquetadas) | Pasa | `accesibilidad-sprint5.spec.ts` |
| HU-13-CA6-T2 alertas, estados, etiquetas, `alt` | Pasa | ídem |
| HU-13-CA6-M1 lector de pantalla real | No probado (sin NVDA/TalkBack) | — |
| HU-13-CA7-T1 375 y 320 px sin scroll horizontal; barra inferior no tapa el foco | Pasa | ídem + `ajustes-sprint5.spec.ts` (A-2) |
| HU-13-CA8-T1 foco al `h1` al entrar por dirección y al recargar | Pasa (todas las rutas) | `ajustes-sprint5.spec.ts` |
| HU-13-CA9-T1 sin regresiones | Pasa (suite de Sprints 1–4 verde) | salida abajo |
| HU-13-CA10-T1 aviso no reaparece al recargar | Pasa | `ajustes-sprint5.spec.ts` |
| HU-13-CA11-T1 HU-07-CA4 estable | Pasa (6 corridas de Vitest con la PC cargada) | salida |
| HU-13-CA12-T1 hoja ampliada sin blanco en celular | Pasa | `certificado.spec.ts`; capturas `certificado-ampliado-375.png`, `certificado-ampliado-horizontal.png` |
| HU-13-CA13-T1 vista ampliada: textos solo para lectores, «Cerrar» abajo a la derecha | Pasa | `certificado.spec.ts`; capturas `certificado-ampliado-1280.png` y `-375.png` |

### HU-19
Leyenda: **Real** = lo ejecuté el Tester en esta PC (Windows 11, PowerShell 5.1, puerto 4173 real, ruta con ñ); **PO** = verificado a mano por el PO en su review (informado por el Director, 2026-11-23).

| ID caso | Resultado | Evidencia |
|---|---|---|
| HU-19-CA1-T1 archivos del lanzador, `.ico` con 6 tamaños | Pasa | `scripts/launcher.test.ts` |
| HU-19-CA1-M1 acceso directo en el escritorio con ícono | Verificado por el PO | — |
| HU-19-CA2-T1 `.vbs` oculto (`-WindowStyle Hidden`, estilo 0) | Pasa | `scripts/launcher.test.ts` |
| HU-19-CA2-T2 ejecución real sin consola | **Pasa (Real)**: lanzando el `.vbs`, `http://localhost:4173` respondió en 6 s (con recompilación incluida) y ningún proceso `powershell`/`node`/`cmd`/`wscript`/`conhost` tuvo ventana visible (revisado por `MainWindowHandle`, dos veces) | `.launcher/lanzador.log` |
| HU-19-CA2-M1 sin parpadeo negro | Verificado por el PO | — |
| HU-19-CA3-M1 ícono junto al reloj y menú | Verificado por el PO (ícono, menú, abrir, cerrar) | — |
| HU-19-CA4-T1 cierre libera puerto y procesos | **Pasa (Real)**: con `-PruebaCierreEnSegundos 45` (mismo bloque que el menú): servidor detenido, puerto 4173 libre, 0 procesos `node`, 0 lanzadores; registro «Cerrar EnseñaIA elegido» y «Lanzador terminado». Cierre real por el menú: verificado por el PO | log |
| HU-19-CA5-T1 segunda ejecución con el lanzador activo | **Pasa (Real)**: tras la segunda ejecución sigue 1 lanzador y 1 `node`, la app responde y el registro dice «Ya hay otro lanzador en marcha: solo se abre el navegador»; sin aviso de error | log |
| HU-19-CA5-T2 app ya abierta por otro medio | Pasa por el registro de DevOps (servidor a mano en 4173: solo abre el navegador); la misma situación con el lanzador real activo, arriba | `release.md` |
| HU-19-CA6-T1 «Preparando» solo si hay trabajo | **Pasa (Real)**: con el build al día no hubo ventana; con una fuente más nueva que `dist` ejecutó `npm run build` (~4 s) con la ventana «Preparando EnseñaIA…» (captura) | `aviso-preparando.png` |
| HU-19-CA7-T1 avisos con `-Simular` y puerto ocupado | **Pasa (Real)**: nodeMissing, noInternet, setupFailed, startFailed y puerto ocupado (oyente solo en 127.0.0.1) muestran el aviso correcto en el registro, salida con código 1, puerto libre y sin procesos al terminar. Ventanitas reales capturadas (ñ, tildes y «¿» correctos) | `aviso-*.png`, log |
| HU-19-CA7-T2 textos: JSON UTF-8, claves y textos = borrador, avisos sin jerga | Pasa; textos aprobados por el PO (D-25) | `scripts/launcher.test.ts` |
| HU-19-CA8-T1 `iniciar_app.bat` presente y testeado | Pasa (estático). Convivencia real: ver CA5-T2 | `scripts/iniciar-app-bat.test.ts` |
| HU-19-CA9-T1 ruta con ñ / acceso directo | **Pasa (Real)**: todas las pruebas corrieron desde `…\Proyecto_AppWeb_enseñaIA`. Acceso directo del escritorio: verificado por el PO | log |
| HU-19-CA10-T1 manual y sin administrador | Parcial: el lanzador no usa `RunAs`/`-Verb`/`0.0.0.0` (test) y las pruebas corrieron con un usuario común. El manual (doc 04) debe revisarlo el Director | `scripts/launcher.test.ts` |

Comprobaciones estáticas que cubre `scripts/launcher.test.ts` (16 casos): `.ps1`, `.vbs` y `crear_acceso_directo.bat` con CRLF puro (sin LF ni CR sueltos); los `.ps1` con BOM UTF-8; el `.vbs` solo ASCII y sin elevación; el puerto fijo 4173 y ningún oyente en `0.0.0.0`; el `.ico` con tamaños 16, 24, 32, 48, 64 y 256; `textos.json` sin BOM, con ñ, tildes, «¿» y «…» intactos.

### Axe: moderadas y menores
No hay. En las 256 ejecuciones (Chrome y Edge) no apareció ninguna violación moderada ni menor, ni de las etiquetas WCAG 2.0/2.1 A y AA ni de `best-practice`. Observaciones (no son violaciones):
- El `iframe` del video de YouTube recibe el foco sin anillo propio: lo controla YouTube (fuera de alcance, definición del sprint). El test lo exceptúa.
- Las hojas de la vista previa del certificado tienen texto menor de 16 px dentro de una imagen `aria-hidden` (aceptado en UX §18, D-21 b); el test las exceptúa.

## Bugs
No hay bugs abiertos en esta vuelta.

| ID | Descripción | Severidad | Responsable | Estado |
|---|---|---|---|---|
| (ninguno) | — | — | — | — |

### Observaciones (no son bugs)
| ID | Observación | Responsable sugerido |
|---|---|---|
| OBS-S5-01 | `e2e/certificado.spec.ts` copiaba el PDF descargado a `docs/sprints/sprint-04/capturas/` en cada corrida y modificaba un archivo versionado. **Corregido por el Tester** (se quitó la copia; el ejemplar se genera ahora en `e2e/capturas-sprint5.spec.ts` con `npm run capturas`, hacia `docs/sprints/sprint-05/capturas/`). Verificado: tras la suite completa, `git status` no muestra cambios en `docs/sprints/sprint-04/`. | Tester (resuelto) |
| OBS-S5-02 | En la corrida completa (34 min, PC con otras cargas) 6 tests de `examen.spec.ts` en `edge-1280` fallaron por tiempo agotado (90 s) y por el `consoleGuard`. Repetidos solos pasan 40/40. Parece lentitud de Edge con la PC cargada, no un defecto de la app. Si reaparece en la vuelta 2, mirar si hace falta subir el tiempo máximo de esas pruebas. | Tester |
| OBS-S5-03 | `npm run build` (y el `webServer` de Playwright) regeneran `dist/` en la carpeta real del proyecto. Si el PO tiene la app abierta con el lanzador, `vite preview` sirve esa misma carpeta: se pudo ver un instante de recarga. Conviene que la suite use otra carpeta de salida (o que no se corra mientras el PO prueba). | Dev Web / DevOps |
| OBS-S5-05 | Nota (no es un bug): en una prueba mía el aviso «Windows Script Host: No se encuentra el archivo…» salió por pasar una ruta con ñ mal codificada desde Git Bash a `wscript`. El lanzador y el acceso directo están bien (la ruta con ñ funciona al invocarlo desde PowerShell con la ruta real). | — |
| OBS-S5-06 | Cualquier archivo de `content/` (incluso `content/borradores/*.md`, que no entra al build) más nuevo que `dist` fuerza una recompilación (~4 s con ventana «Preparando») en el siguiente arranque. Inofensivo; si molesta, excluir `content/borradores` en `Hace-Falta-Compilar`. | DevOps (opcional) |
| OBS-S5-04 | `docs/sprints/sprint-05/capturas/video-ventana-baja-*.png` muestra el video simulado de pruebas (no el de YouTube real). | — |

## Verificado por el PO a mano (informado por el Director)
Ícono del escritorio, ícono junto al reloj, abrir, cerrar y los mensajes que vio: funcionan. Textos aprobados (D-25).

**Sigue sin verificarse:** aviso del antivirus, globos en un equipo con otra configuración, el flujo real sin Node.js o sin internet (solo simulado), zoom 200 % con Ctrl + + en el navegador del PO, lector de pantalla real.

## Capturas
Ventanitas del lanzador (`aviso-*.png`, tomadas con PrintWindow sobre las ventanas reales; tienen un borde negro fino a la izquierda por la forma de captura): `aviso-preparando.png`, `aviso-nodeMissing.png`, `aviso-noInternet.png`, `aviso-setupFailed.png`, `aviso-startFailed.png`, `aviso-portBusy.png`.

`docs/sprints/sprint-05/capturas/`: `certificado-ampliado-375.png`, `-1280.png`, `-horizontal.png` (667 × 375), `-zoom200.png`; `catalogo-375.png`, `-1280.png`, `-zoom200.png`; `certificado-formulario-zoom200.png`; `video-ventana-baja-375.png`, `-1280.png`; y el PDF de ejemplo `Certificado-EnsenaIA-Nivel1-Maria-Jose-Nunez-Guemes.pdf`.

## Salida de la ejecución
```
npm run check            -> 43 archivos, 424 pruebas pasan; tipos y lint sin advertencias
npm run build            -> OK
npx playwright test --grep-invert "@online|@captura"
                         -> 1400 passed, 34 skipped, 6 failed (edge-1280, examen.spec.ts, tiempo agotado)
npx playwright test e2e/examen.spec.ts --project=edge-1280
                         -> 40 passed
npx playwright test e2e/accesibilidad-sprint5.spec.ts
                         -> 256 passed, 32 skipped
npx playwright test e2e/capturas-sprint5.spec.ts --grep @captura
                         -> 11 passed
```
