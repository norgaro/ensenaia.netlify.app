# Sprint 01 — Tests realizados

**Fecha de ejecución:** 2026-11-19 · **Vueltas Tester ↔ Dev:** 1 de 3

## Resumen
| Tipo | Total | Pasan | Fallan |
|---|---|---|---|
| Unitarios (Vitest) | 109 | 109 | 0 |
| Punta a punta (Playwright) | 248 (62 casos x 4 proyectos) | 248 | 0 |
| Accesibilidad (axe) | 36 (9 pantallas x 4 proyectos) | 36 | 0 |
| Capturas (Playwright, Chrome) | 18 | 18 | 0 |
| Manuales | 1 (MAN-1) | pendiente | — |

Notas:
- `npm run test:e2e` ejecuta 284 pruebas (E2E + axe) en 4 proyectos: chrome-375, chrome-1280, edge-375, edge-1280. Todas pasan.
- `npm run lint` y los unitarios siguen en verde con los archivos de prueba agregados.
- Durante la escritura hubo 2 fallas del propio test (selector ambiguo del contador y ruido de red del modo sin conexión), corregidas en los tests; no eran bugs de la app.

## Detalle por criterio
| Criterio | Resultado | Evidencia |
|---|---|---|
| HU-01-CA1 | Cumple | `e2e/bienvenida.spec.ts`, `capturas/bienvenida-*.png` |
| HU-01-CA2 | Cumple | unitario `content.test.ts` |
| HU-01-CA3 | Cumple | E2E a 375 x 667 (tarjetas enteras sobre 667 px y arriba de la descripción) |
| HU-01-CA4 | Cumple | E2E (2 opciones) |
| HU-01-CA5 | Pendiente de revisión humana | Contenidista / PO en la review |
| HU-01-CA6 | Cumple | E2E 320, 375, 768, 1280 px |
| HU-01-CA7 | Cumple (solo unitario) | No reproducible en E2E: contenido empaquetado |
| HU-01-CA8 | Cumple | E2E + unitario |
| HU-02-CA1 | Cumple | E2E `/introduccion/1..5` |
| HU-02-CA2 | Cumple | E2E (contador, barra, sin «Anterior» en 1, índice solo a 1280) |
| HU-02-CA3 | Cumple | E2E |
| HU-02-CA4 | Cumple | unitario + E2E (<= 480 palabras en pantalla) |
| HU-02-CA5 | Cumple | unitario + `validate:content` |
| HU-02-CA6 | Cumple | E2E: scroll 0, foco en h1, título, región viva |
| HU-02-CA7 | Cumple | E2E `/9`, `/abc`, `/0` |
| HU-02-CA8 | Cumple (solo unitario) | Igual que HU-01-CA7 |
| HU-02-CA9 | Cumple | E2E (texto «permiso» y «fotos» en sección 5) |
| HU-03-CA1 | Cumple | E2E en 9 pantallas, menú inferior en 375 y superior en 1280 |
| HU-03-CA2 | Cumple | E2E: atrás x3, adelante, `/introduccion` sin entrada extra |
| HU-03-CA3 | Cumple | E2E `/hola` y `/a/b/c` |
| HU-03-CA4 | Cumple | E2E: Saltar → menú → contenido, foco visible. Falta recorrido con NVDA (MAN-1) |
| HU-03-CA5 | Cumple | E2E (ambos «Volver al inicio» funcionan) |
| HU-03-CA6 | Cumple (solo unitario) | `RouteErrorScreen.test.tsx`; no hay forma de provocarlo en el build |
| HU-03-CA7 | Cumple | E2E con `setOffline` |
| HU-03-CA8 | Cumple | E2E en 9 pantallas |
| HU-03-CA9 | Cumple | E2E |
| Accesibilidad (axe) | Cumple | 0 violaciones serias/críticas en 9 pantallas x 4 proyectos |

## Bugs
| ID | Descripción | Severidad | Responsable | Estado |
|---|---|---|---|---|
| (ninguno) | No se encontraron bugs en esta vuelta | — | — | — |

### Observaciones (no son bugs)
- **OBS-S1-01 — «Volver al inicio» aparece dos veces en «Próximamente».** Es el diseño aprobado (ux.md §5.3: enlace superior «← Volver al inicio» y botón secundario del mismo texto) y ambos llevan a `/`. No hay conflicto de usabilidad real (mismo destino, mismo texto). Opcional para un sprint futuro: que el botón secundario diga distinto o quitar el enlace superior en esta pantalla; no bloquea la entrega.
- **OBS-S1-02 — Probar a mano en la review:** lector de pantalla (NVDA), zoom 200 % y la revisión de términos técnicos (HU-01-CA5); no están automatizados.
- **OBS-S1-03 — Herramientas:** se instalaron `@playwright/test` y `@axe-core/playwright` (devDependencies) y el navegador Chromium de Playwright; Edge se usa el instalado en el sistema (`msedge`). Se agregaron `playwright.config.ts`, la carpeta `e2e/` y los scripts `test:e2e`, `test:a11y`, `test:online`, `capturas`. `test:online` no tiene casos todavía (sin videos).

## Capturas
18 imágenes en `docs/sprints/sprint-01/capturas/`: `bienvenida`, `introduccion-1` a `introduccion-5`, `laboratorios-proximamente`, `no-encontrada`, `no-encontrada-seccion`, cada una en `-375.png` y `-1280.png`. Se regeneran con `npm run capturas`.

## Salida de la ejecución
```
npm run test:e2e   -> 284 passed (51.1s)   [E2E + axe, 4 proyectos]
npm run test:a11y  -> 36 passed (23.5s)
npm run capturas   -> 18 passed (15.5s), 18 skipped (Edge)
npx vitest run     -> 109 passed
npm run lint       -> sin advertencias
```
