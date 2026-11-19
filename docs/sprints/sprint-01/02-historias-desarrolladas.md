# Sprint 01 — Historias de usuario desarrolladas

> Estado: **criterios definidos; pendiente de implementación.** La columna «Cumple» y las secciones «Qué se construyó» se completan al cierre del desarrollo.
> Criterios fuente: `docs/backlog.md`. Diseño: `docs/ux.md` §4–5. Rutas: `docs/arquitectura.md` §3. Textos: `content/`.

## HU-01 · Pantalla de bienvenida (P1, `/`)
- **Historia:** Como persona sin conocimientos técnicos, quiero ver al abrir la app un saludo y una explicación breve de qué voy a aprender, para sentirme en confianza y saber por dónde empezar.
- **Criterios de aceptación y estado:**
  | CA | Descripción | Cumple |
  |---|---|---|
  | HU-01-CA1 | Saludo, nombre de la app y descripción breve al cargar `/`. | Pendiente |
  | HU-01-CA2 | Descripción de 1000 palabras como máximo (test automático). | Pendiente |
  | HU-01-CA3 | Dos tarjetas-opción grandes arriba de la descripción, visibles sin scroll en 375 × 667 px. | Pendiente |
  | HU-01-CA4 | «Introducción a la IA» → `/introduccion/1`; «Laboratorios de capacitación» → `/laboratorios`. | Pendiente |
  | HU-01-CA5 | Sin términos técnicos sin explicar (revisión del Contenidista). | Pendiente |
  | HU-01-CA6 | Sin scroll horizontal a 320, 375, 768 y 1280 px. | Pendiente |
  | HU-01-CA7 | Estados de carga y de error de contenido (opciones siguen disponibles). | Pendiente |
  | HU-01-CA8 | Pie de página D-11. | Pendiente |
- **Trazabilidad:** pantalla P1 (ux.md §5.1) · D-11 · D-07 (nombre provisorio).
- **Qué se construyó:** (a completar al cierre)
- **Decisiones tomadas durante el sprint:** (a completar)
- **Limitaciones conocidas:** (a completar)

## HU-02 · Introducción a la IA (P2, `/introduccion/:seccion`)
- **Historia:** Como principiante, quiero leer una introducción simple a la IA dividida en partes cortas, para entender los conceptos básicos antes de hacer los laboratorios.
- **Criterios de aceptación y estado:**
  | CA | Descripción | Cumple |
  |---|---|---|
  | HU-02-CA1 | 5 secciones, una por pantalla, en `/introduccion/1` a `/5`. | Pendiente |
  | HU-02-CA2 | «Anterior»/«Siguiente», «Sección N de 5» y barra; sin «Anterior» en la 1; índice lateral en ≥ 1024 px. | Pendiente |
  | HU-02-CA3 | Sección 5: botón «Ir a los laboratorios» → `/laboratorios`. | Pendiente |
  | HU-02-CA4 | Cada sección < 3 minutos de lectura (~450 palabras máx., test). | Pendiente |
  | HU-02-CA5 | Contenido desde `content/introduccion.json`, validado con Zod. | Pendiente |
  | HU-02-CA6 | Foco en el título, scroll arriba, título de pestaña y anuncio «Sección N de 5». | Pendiente |
  | HU-02-CA7 | Sección inexistente (`/introduccion/9`, `/abc`, `/0`) → P8 variante «sección». | Pendiente |
  | HU-02-CA8 | Estados de carga y error de contenido. | Pendiente |
  | HU-02-CA9 | Consejo de pedir permiso al usar fotos de otras personas en la sección 5 «Usarla con cuidado». | Pendiente |
- **Trazabilidad:** pantalla P2 (ux.md §5.2) · arquitectura §3 (rutas; `/introduccion` redirige a `/1`) · D-12.
- **Qué se construyó:** (a completar al cierre)
- **Decisiones tomadas durante el sprint:** (a completar)
- **Limitaciones conocidas:** (a completar)

## HU-03 · Navegación simple y volver al inicio (P3 aviso, P8, P9, marco común)
- **Historia:** Como usuario, quiero poder volver siempre al inicio o a la pantalla anterior, para no perderme dentro de la app.
- **Criterios de aceptación y estado:**
  | CA | Descripción | Cumple |
  |---|---|---|
  | HU-03-CA1 | Nombre de la app e «Inicio» en todas las pantallas; barra inferior < 768 px, superior ≥ 768 px. | Pendiente |
  | HU-03-CA2 | «Atrás» del navegador retrocede pantalla/sección; `/introduccion` redirige sin entrada extra. | Pendiente |
  | HU-03-CA3 | Dirección inexistente → P8 con «Ir al inicio» y «Ver los laboratorios». | Pendiente |
  | HU-03-CA4 | Teclado: saltar → navegación → contenido → pie; foco visible. | Pendiente |
  | HU-03-CA5 | `/laboratorios` muestra «Próximamente» con dos botones. | Pendiente |
  | HU-03-CA6 | Error inesperado → P9 «Algo no salió bien», sin detalles técnicos. | Pendiente |
  | HU-03-CA7 | Franja «Sin conexión…» que se quita sola al volver la conexión. | Pendiente |
  | HU-03-CA8 | Pie D-11 en todas las pantallas; pestaña actual con `aria-current="page"`. | Pendiente |
  | HU-03-CA9 | Cambio de pantalla: scroll arriba, foco en `h1`, título de pestaña. | Pendiente |
- **Trazabilidad:** ux.md §4.1 (marco), §5.3 (P3 «Próximamente»), §5.4 (P8), §5.5 (P9), estados transversales · arquitectura §3 (`*`, `errorElement`) · D-11.
- **Qué se construyó:** (a completar al cierre)
- **Decisiones tomadas durante el sprint:** (a completar)
- **Limitaciones conocidas:** (a completar)

## Matriz pantalla ↔ HU ↔ decisiones
| Pantalla | Ruta | HU | Decisiones |
|---|---|---|---|
| P1 Bienvenida | `/` | HU-01 | D-07, D-11 |
| P2 Introducción | `/introduccion/:seccion` | HU-02 | D-12 |
| P3 «Próximamente» | `/laboratorios` | HU-03-CA5 (catálogo real: HU-04, Sprint 2) | — |
| P8 No encontrada | `*` | HU-03-CA3, HU-02-CA7 | — |
| P9 Error inesperado | `errorElement` (sin ruta) | HU-03-CA6 | — |

## Fuera de alcance del Sprint 1
Catálogo, videos y progreso (Sprint 2); exámenes (Sprint 3); certificado (Sprint 4); publicación (Sprint 5). «Reiniciar progreso» (D-13) no aplica todavía.

## Dudas abiertas
- Ninguna para el PO. Secciones según el borrador de la Contenidista: 1 Qué es la IA, 2 Ejemplos cotidianos, 3 Cómo pedirle algo, 4 Qué puede y qué no, 5 Usarla con cuidado (incluye D-12 y presenta los 3 labs).
