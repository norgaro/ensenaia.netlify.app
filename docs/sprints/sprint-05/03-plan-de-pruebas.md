# Sprint 05 — Plan de Pruebas

## Alcance
- **Incluido:** HU-13 (CA1 a CA13: accesibilidad y uso en celular, más OBS-S4-01/03/04/05/06) y HU-19 (CA1 a CA10: abrir y cerrar la app sin consola). Criterios en `docs/backlog.md`; decisiones D-22, D-23 y D-24.
- **Pantallas auditadas (HU-13):** P1 a P8 (con sus variantes), P10 planes, diálogos D1 y D2 y la vista ampliada del certificado.
- **No se prueba:** HU-12, HU-14, backend, cuentas, APK. La accesibilidad interna del video de YouTube (lo controla YouTube). Lectores de pantalla reales (NVDA, TalkBack): revisión manual limitada, ver «Manual».
- **Lo que solo puede verificar el PO a mano** (no se automatiza): ícono junto al reloj, menú con clic derecho, globos, aspecto del ícono del escritorio, ausencia de parpadeo de ventana negra a simple vista, aviso de antivirus.

## Entorno
- Windows 11, Node v26.13.1, Chrome y Edge (Playwright), vista celular 375 × 667 y escritorio 1280 × 800. Servidor de pruebas: `vite preview` en el puerto **4174** (el 4173 es del PO y del lanzador).
- Zoom 200 %: se emula con una ventana de **640 × 400 px CSS** (1280 × 800 al 200 %); el 320 px cubre celulares chicos.
- Comandos: `npm run check` (contenido, tipos, lint, Vitest), `npm run build`, `npm run test:e2e` (sin `@online` ni `@captura`), `npm run capturas` (capturas del sprint), `npx playwright test e2e/accesibilidad-sprint5.spec.ts`.
- Lanzador: PowerShell 5.1 de Windows, `launcher/lanzador.ps1` con los parámetros de prueba `-Simular`, `-PruebaCierreEnSegundos`, `-SinNavegador`, `-SinDialogos`.

## Casos de prueba

### HU-13 — Accesibilidad y celular
| ID caso | CA cubierto | Tipo | Pasos | Resultado esperado |
|---|---|---|---|---|
| HU-13-CA1-T1 | CA1 | E2E | En cada pantalla/diálogo, recorrer todos los nodos de texto visibles y leer `font-size` (`e2e/accesibilidad-sprint5.spec.ts`; se exceptúa la hoja del certificado, aria-hidden, D-21 b) | Ningún texto < 16 px |
| HU-13-CA1-T2 | CA1 | E2E | Cada pantalla con ventana 640 × 400 (zoom 200 % sobre 1280) | `scrollWidth ≤ innerWidth`; sin cortes; acciones alcanzables |
| HU-13-CA1-M1 | CA1 | Manual | Ctrl + + hasta 200 % en Chrome real, recorrer las pantallas y mirar capturas `*-zoom200.png` | Nada cortado ni superpuesto |
| HU-13-CA2-T1 | CA2 | Accesibilidad | axe `color-contrast` en todas las escenas y tamaños, incluidos foco, error, deshabilitado y diálogos | 0 violaciones |
| HU-13-CA3-T1 | CA3 | E2E | A 375 px, medir botones, enlaces de acción, pestañas, campos, controles de diálogos (≥ 44 × 44) y opciones del examen (≥ 56 px de alto); se exceptúan los enlaces dentro de párrafos corridos | Todos cumplen |
| HU-13-CA4-T1 | CA4 | E2E | Tab por cada pantalla: cada control recibe foco en orden del DOM, con indicador de foco visible; sin trampa (el recorrido avanza) | Sin controles sin foco visible ni trampas |
| HU-13-CA4-T2 | CA4 | E2E | D1, D2 y vista ampliada: abrir con teclado, 8–12 Tab / Mayús+Tab, Esc | Foco siempre dentro del diálogo; Esc cierra; foco vuelve a quien lo abrió |
| HU-13-CA4-T3 | CA4 | E2E | Recorrido solo con teclado: inicio → introducción (5 secciones) → catálogo → laboratorio → examen (flechas y Espacio) → resultado → certificado → nombre → descarga | Se completa sin mouse y se descarga el PDF |
| HU-13-CA5-T1 | CA5 | Accesibilidad | axe WCAG 2.0/2.1 A y AA en 18 escenas (todas las pantallas y D1, D2, vista ampliada) × 2 tamaños por proyecto (375 y 320; 1280 y zoom 200 %) × Chrome y Edge | 0 críticas y 0 serias; moderadas/menores (incluye reglas «best-practice») listadas y justificadas en el 06 |
| HU-13-CA6-T1 | CA6 | E2E | Contar `h1`; saltos de nivel de títulos; un `main`; regiones repetidas con etiqueta | 1 `h1`; sin saltos; 1 `main`; regiones etiquetadas |
| HU-13-CA6-T2 | CA6 | E2E | Alertas (resumen de errores del certificado), `role=status` / contador de sección, campos con etiqueta, `img` con `alt` | Presentes (además de axe: `aria-*` válidos, `label`, `image-alt`) |
| HU-13-CA6-M1 | CA6 | Manual | Revisión de nombres accesibles y orden de lectura con árbol de accesibilidad (Playwright); NVDA/TalkBack: no disponibles | Sin hallazgos; lector real queda para el PO si lo desea |
| HU-13-CA7-T1 | CA7 | E2E | Todas las pantallas a 375 y 320 px: sin scroll horizontal; foco en `main` no queda bajo la barra (A-2); escritorio 768/1280 conserva su disposición (suite de Sprints 1–4) | Cumple |
| HU-13-CA8-T1 | CA8 | E2E + unitario | Entrar por dirección y recargar en cada ruta: foco en `h1`, sin anillo en el `h1`; Mayús+Tab llega a la navegación (`e2e/ajustes-sprint5.spec.ts`, `useFocusOnRouteChange`) | `h1` enfocado |
| HU-13-CA9-T1 | CA9 | Unitario + E2E | Suite completa de Sprints 1–4 (Vitest + Playwright, 4 proyectos) | Todo verde |
| HU-13-CA10-T1 | CA10 | E2E + unitario | `/niveles/1/certificado` sin completar → catálogo con aviso → F5; volver con «Atrás» | Aviso visible la primera vez; no reaparece al recargar ni al volver |
| HU-13-CA11-T1 | CA11 | Unitario | `npm run check` repetido 3 veces (PC cargada por Playwright en paralelo) | HU-07-CA4 no falla por tiempo (límite 15 s) |
| HU-13-CA12-T1 | CA12 | E2E + captura | Vista ampliada a 375 × 667 y 667 × 375: medir hoja vs. diálogo; captura | Hoja arriba, sin franjas blancas; sin scroll horizontal de la página |
| HU-13-CA13-T1 | CA13 | E2E + captura | Vista ampliada: título y «Se va a incluir…» ≤ 1 × 1 px pero con nombre/descripción accesibles; «Cerrar» abajo a la derecha, ≥ 44 × 44, foco inicial, Esc | Cumple; axe sin violaciones |

### HU-19 — Abrir y cerrar sin consola
| ID caso | CA cubierto | Tipo | Pasos | Resultado esperado |
|---|---|---|---|---|
| HU-19-CA1-T1 | CA1 | Unitario | `scripts/launcher.test.ts`: existen `.vbs`, `.ps1`, `textos.json`, `.ico` (16, 24, 32, 48, 64, 256) y `crear_acceso_directo.bat` | Cumple |
| HU-19-CA1-M1 | CA1 | Manual (PO) | Doble clic en `crear_acceso_directo.bat`; mirar el escritorio | «EnseñaIA» con ícono azul ✦ y cartelito |
| HU-19-CA2-T1 | CA2 | Unitario | `.vbs` lanza PowerShell con `-WindowStyle Hidden` y ventana estilo 0 | Cumple |
| HU-19-CA2-T2 | CA2 | Real | Lanzar el `.vbs`; revisar procesos `wscript/powershell/node/cmd` con ventana (MainWindowHandle) y que `http://localhost:4173` responda | Responde; ninguna ventana de consola |
| HU-19-CA2-M1 | CA2 | Manual (PO) | Doble clic y mirar si parpadea algo negro | Sin parpadeo visible |
| HU-19-CA3-M1 | CA3 | Manual (PO) | Ícono junto al reloj; clic derecho: «Abrir EnseñaIA» (negrita) / «Cerrar EnseñaIA»; doble clic abre | Menú correcto (no automatizable) |
| HU-19-CA4-T1 | CA4 | Real | `-PruebaCierreEnSegundos N` (mismo bloque que el menú): puerto 4173 libre, sin procesos node, lanzador terminado; reabrir | Cumple |
| HU-19-CA5-T1 | CA5 | Real | Segunda ejecución con el lanzador activo | 1 solo lanzador y 1 servidor; navegador abre; sin aviso |
| HU-19-CA5-T2 | CA5 | Real | App levantada por `iniciar_app.bat` o a mano en 4173, luego el lanzador | Solo abre el navegador (código 0) |
| HU-19-CA6-T1 | CA6 | Real | Con el build al día: arranque sin ventana «Preparando»; con una fuente más nueva que `dist`: ventana y recompilación | Aviso solo cuando hay trabajo largo |
| HU-19-CA7-T1 | CA7 | Real | `-Simular nodeMissing / noInternet / setupFailed / startFailed` con `-SinDialogos`; puerto ocupado (solo en 127.0.0.1) | Cada caso registra el aviso correcto, código 1, sin procesos colgados, puerto libre |
| HU-19-CA7-T2 | CA7 | Unitario | `textos.json` válido UTF-8, mismas claves y textos que el borrador; el lanzador solo usa claves existentes; avisos sin jerga | Cumple |
| HU-19-CA8-T1 | CA8 | Unitario + real | `iniciar_app.bat` presente y probado por su test (Sprint 1); convivencia: ver CA5-T2 | Cumple |
| HU-19-CA9-T1 | CA9 | Real | Ejecutar desde la ruta real `…\Proyecto_AppWeb_ensenaIA` (D-26: la carpeta se renombró sin ñ; las pruebas de este sprint se hicieron antes con la ruta con ñ) y vía el acceso directo del escritorio (lo prueba el PO; hay que recrearlo con `crear_acceso_directo.bat` tras el renombrado) | Funciona |
| HU-19-CA10-T1 | CA10 | Revisión | Leer el manual `04-capacitacion-y-uso.md` (abrir, cerrar, antivirus, avisos, flecha «^»); buscar `RunAs`/`-Verb`/`0.0.0.0` en el lanzador | Cubre los puntos; sin administrador |

## Criterios de salida
- Todos los casos críticos pasan; 0 violaciones críticas/serias de axe; sin bugs de severidad alta abiertos.
- Los casos manuales marcados «PO» quedan para la review.
- La suite normal no modifica archivos versionados (`git status` limpio en `docs/sprints/sprint-04/`).
- Máximo 3 vueltas Tester ↔ desarrolladores.

## Notas de ejecución
- Las pruebas reales del lanzador se hicieron con el PO fuera de la app (puerto 4173 libre), con `-SinNavegador` para no abrir su navegador; el puerto ocupado se simuló solo en 127.0.0.1 (sin aviso de Firewall). El acceso directo del escritorio no se tocó.
- Al invocar `wscript` desde Git Bash la ñ de la ruta se rompe; las pruebas se lanzan desde PowerShell con la ruta real.
- Las capturas de las ventanitas (`aviso-*.png`) salen de ejecutar el lanzador con `-Simular` y capturar la ventana con PrintWindow.
- Casos que verificó el PO a mano: HU-19-CA1-M1, CA2-M1, CA3-M1 y el cierre por el menú (HU-19-CA4); textos aprobados (D-25).
