# Sprint 01 — Plan de Pruebas

## Alcance
HU-01 (bienvenida), HU-02 (introducción, 5 secciones) y HU-03 (navegación, «Próximamente», 404, error inesperado, sin conexión). Criterios fuente: `docs/backlog.md`.
No se prueba: catálogo, videos, progreso, exámenes, certificado (sprints 2 a 4), publicación.

## Entorno
- Chrome (Chromium de Playwright) y Edge (`channel: msedge`), en celular (375 × 667) y escritorio (1280 × 800); 320 y 768 px se verifican cambiando el tamaño dentro de los tests.
- Se prueba el build real (`vite build` + `vite preview`, puerto 4173), levantado por Playwright.
- Node >= 22.18. Comandos: `npm run check` (unitarios + tipos + lint), `npm run test:e2e` (todo Playwright salvo `@online` y `@captura`), `npm run test:a11y` (solo axe), `npm run capturas` (imágenes en `capturas/`), `npm run test:online` (sin casos en este sprint: no hay YouTube).
- Regla transversal E2E: cada test falla si aparece un error en la consola del navegador.
- Textos esperados: se leen de `content/*.json`, no se copian a mano.

## Casos de prueba
Tipos: U = unitario (Vitest, ya existentes, 109), E = E2E Playwright (`e2e/`), A = axe (`e2e/a11y.spec.ts`), M = manual / revisión humana.

| ID caso | CA cubierto | Tipo | Pasos | Resultado esperado |
|---|---|---|---|---|
| HU-01-CA1 | HU-01-CA1 | E, U | Abrir `/` | h1 con saludo, nombre de la app en cabecera, texto introductorio, título de pestaña |
| HU-01-CA2 | HU-01-CA2 | U (`content.test.ts`) | Contar palabras de la descripción | <= 1000 |
| HU-01-CA3 | HU-01-CA3 | E | Viewport 375 × 667, abrir `/` | Las 2 tarjetas enteras dentro de 667 px de alto y arriba del primer subtítulo de la descripción |
| HU-01-CA4 | HU-01-CA4 | E, U | Tocar cada tarjeta | `/introduccion/1` y `/laboratorios` |
| HU-01-CA5 | HU-01-CA5 | M | Revisión del Contenidista / PO sobre el texto | Sin términos técnicos sin explicar |
| HU-01-CA6 | HU-01-CA6 | E | Anchos 320, 375, 768, 1280 | `scrollWidth <= innerWidth` |
| HU-01-CA7 | HU-01-CA7 | U (`WelcomePage`, `LoadingState`, `ContentErrorState`) | Contenido nulo / en carga | «Cargando…»; aviso con «Probar de nuevo» y las 2 opciones. No se puede forzar en E2E (contenido empaquetado en el build) |
| HU-01-CA8 | HU-01-CA8 | E, U | Abrir `/` | Pie D-11 exacto |
| HU-02-CA1 | HU-02-CA1 | E | Abrir `/introduccion/1` a `/5` | 5 secciones, h1 = título de cada una |
| HU-02-CA2 | HU-02-CA2 | E, U | Avanzar y retroceder; ver contador y barra; sección 1 sin «Anterior»; índice lateral a 1280 y oculto a 375 | Según criterio |
| HU-02-CA3 | HU-02-CA3 | E | Sección 5 | Sin «Siguiente»; «Ir a los laboratorios» → `/laboratorios` |
| HU-02-CA4 | HU-02-CA4 | U (`content.test.ts`), E | Contar palabras por sección | <= 450 de contenido (<= 480 en pantalla con botones) |
| HU-02-CA5 | HU-02-CA5 | U (`schemas`, `validate`), `npm run validate:content` | Validar con Zod | Contenido válido; inválido es rechazado |
| HU-02-CA6 | HU-02-CA6 | E, U | Bajar el scroll, «Siguiente» | Scroll 0, foco en h1, título de pestaña, región viva con «Sección 2 de 5: …» |
| HU-02-CA7 | HU-02-CA7 | E, U | `/introduccion/9`, `/abc`, `/0` | P8 variante sección; botón → `/introduccion/1` |
| HU-02-CA8 | HU-02-CA8 | U | Contenido nulo / en carga | Cargando y error con «Probar de nuevo» |
| HU-02-CA9 | HU-02-CA9 | E | Sección 5 | Texto con «permiso» y «fotos» |
| HU-03-CA1 | HU-03-CA1 | E | En cada una de las 9 pantallas: nombre de la app → `/`, pestaña «Inicio» → `/`; posición del menú | Menú inferior < 768 px, superior >= 768 px |
| HU-03-CA2 | HU-03-CA2 | E | `/` → intro 1 → 2 → 3, «atrás» x3 y «adelante»; `goto('/introduccion')` y «atrás»; pestaña «Introducción» y «atrás» | Retrocede de a una; la redirección no deja entrada extra |
| HU-03-CA3 | HU-03-CA3 | E, U | `/hola`, `/a/b/c` | 404 amable; «Ir al inicio» → `/`, «Ver los laboratorios» → `/laboratorios` |
| HU-03-CA4 | HU-03-CA4 | E | Tab desde la carga; Enter en «Saltar» | Primer Tab = «Saltar al contenido»; orden salto, cabecera/menú, contenido; foco visible en cada paso; Enter lleva el foco a `#contenido`; avanzar con Enter |
| HU-03-CA5 | HU-03-CA5 | E, U | `/laboratorios` | «Próximamente» + «Leer la introducción» → `/introduccion/1` y «Volver al inicio» → `/` |
| HU-03-CA6 | HU-03-CA6 | U (`RouteErrorScreen`) | Hijo que lanza error | «Algo no salió bien» sin detalles técnicos. No se fuerza en E2E (no hay ruta que falle en el build) |
| HU-03-CA7 | HU-03-CA7 | E, U | `context.setOffline(true/false)` | Franja visible, la app sigue navegando, la franja se quita sola |
| HU-03-CA8 | HU-03-CA8 | E | En las 9 pantallas | Pie D-11; una sola pestaña con `aria-current="page"` en Inicio / Introducción / Laboratorios |
| HU-03-CA9 | HU-03-CA9 | E | Cambiar de pantalla con el menú | h1 con foco, título de pestaña correcto |
| A11Y-1 | Transversal (ux.md §11) | A | axe (wcag2a/aa, 2.1 a/aa) en las 9 pantallas, 375 y 1280 px, Chrome y Edge | 0 violaciones serias o críticas |
| RESP-1 | HU-01-CA6, HU-02, HU-03 | E | 320 y 375 px en intro 1-5, laboratorios, 404 y 404 de sección | Sin scroll horizontal |
| CAP-1 | Para el manual (04) | E (`@captura`) | Capturas de las 9 pantallas a 375 y 1280 px | 18 imágenes en `capturas/` |
| MAN-1 | HU-03-CA4, ux.md §11 | M (pendiente PO / Director) | Recorrido con teclado y NVDA; zoom 200 % | Sin bloqueos. Fuera de la automatización |

Pantallas auditadas (9): `/`, `/introduccion/1` a `/5`, `/laboratorios`, `/hola`, `/introduccion/9`.

## Observaciones de diseño evaluadas
- «Volver al inicio» dos veces en «Próximamente»: el wireframe aprobado (ux.md §5.3) incluye el enlace superior «← Volver al inicio» y el botón secundario «Volver al inicio». Es el diseño aprobado y ambos llevan al mismo lugar; se registra como observación (OBS-S1-01), no como bug.

## Criterios de salida
Todos los casos críticos pasan; sin bugs de severidad alta abiertos; axe sin violaciones serias o críticas; `npm run check` en verde.
