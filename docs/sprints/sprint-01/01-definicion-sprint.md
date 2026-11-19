# Sprint 01 — Definición

**Estado:** APROBADO POR EL PO (2026-11-19)

## Objetivo del sprint
Abrís la app con doble clic, ves la bienvenida, leés la Introducción a la IA de a una sección, podés volver al inicio desde cualquier pantalla y «Laboratorios» muestra «Próximamente».

## Historias incluidas
| ID | Historia | Prioridad |
|---|---|---|
| HU-01 | Pantalla de bienvenida | Must |
| HU-03 | Navegación simple y volver al inicio (incluye página 404, error inesperado, sin conexión) | Must |
| HU-02 | Introducción a la IA (5 secciones, `/introduccion/:seccion`) | Must |

Base técnica incluida: proyecto React + Vite + TS según `docs/arquitectura.md`, sistema de diseño (`docs/ux.md` §3), carga y validación del contenido con Zod, navegación (inferior en celular, superior en escritorio) y pie de página (D-11).

## Fuera de este sprint
- Catálogo de laboratorios, videos y progreso (Sprint 2). En este sprint `/laboratorios` solo muestra el aviso «Próximamente».
- Exámenes (Sprint 3), certificado y niveles (Sprint 4), publicación en internet (Sprint 5, opcional).

## Tareas y responsables
| # | Tarea | Agente |
|---|---|---|
| 1 | Refinar criterios de HU-01/02/03 con lo aprobado en ux.md y arquitectura; escribir `02-historias-desarrolladas.md` | Funcional |
| 2 | Pasar el borrador `content/borradores/sprint-01-textos.md` a los JSON definidos por la arquitectura (`bienvenida`, `introduccion`, `interfaz`) | Contenidista |
| 3 | Crear el proyecto, tokens de diseño, layout, navegación, pantallas P1, P2, P3 (aviso), P8, P9, estados transversales y tests unitarios | Dev Web |
| 4 | Plan de pruebas (`03-plan-de-pruebas.md`), tests Playwright (375 px y escritorio, Chrome y Edge), axe, capturas, `06-tests-realizados.md` | Tester |
| 5 | `iniciar_app.bat` (instala si falta, compila y abre el navegador) y scripts npm | DevOps/Release |
| 6 | Manual de uso del sprint (`04-capacitacion-y-uso.md`) | Contenidista |
| 7 | Control de calidad, `00-entrega.md` y aviso al PO | Director |

Orden: 1 y 2 en paralelo → 3 → 4 (hasta 3 vueltas con Dev Web) → 5 y 6 → 7.

## Insumos necesarios del PO
- Ninguno nuevo. En la review: aprobar los textos de bienvenida e introducción tal como se ven en la app.

## Riesgos / supuestos
- Primera instalación de dependencias: necesita internet una vez (después funciona sin internet).
- Se usa la fuente del sistema (ux.md §3.2): no se descargan fuentes ni se depende de Google Fonts.
- Edge y Chrome deben estar instalados para las pruebas automáticas.

## Cómo lo vas a probar en la review
1. Doble clic en `iniciar_app.bat` → se abre el navegador con la bienvenida.
2. Tocá «Introducción a la IA», avanzá y retrocedé por las 5 secciones (también con la flecha «atrás» del navegador) y al final tocá «Ir a los laboratorios» → ves «Próximamente».
3. Desde cualquier pantalla, volvé al inicio con el menú.
4. Escribí una dirección inventada (ej. `/hola`) → mensaje amable y botón para volver.
5. Repetí en vista de celular (F12 → modo dispositivo, 375 px).
