# UX/UI — EnseñaIA (MVP, HU-01 a HU-13)

> **Versión 1.4** · 2026-11-23 · Autora: UX/UI · Estado: v1 **APROBADA por el PO el 2026-11-19** (decisión 4 → D-10); cambios de v1.1 a v1.4 en §14 a §17 y §18 a §20 (Sprint 5), pendientes de aprobación del PO
> Producto: web responsive, **celular primero (375 px)** y escritorio. Público: adultos, incluidas personas mayores, sin conocimientos técnicos.
> Detalle completo: **Sprint 1** (HU-01, HU-02, HU-03, §5). Sprints 2 a 5: diseño de referencia, se afina en cada sprint (§6 a §10).
> **Todos los textos entre «comillas» son EJEMPLOS** para ilustrar el diseño. Los textos finales los redacta el Contenidista y salen de `content/`.
> Las rutas siguen `docs/proyecto.md`. Las marcadas **(PROPUESTA)** son adicionales y las define la Arquitecta en `docs/arquitectura.md`.

---

## 1. Principios de diseño

1. **Una cosa por pantalla.** Un solo botón principal por pantalla, siempre el más grande y de color pleno.
2. **Nunca solo color.** Todo estado (aprobado, error, bloqueado) lleva **icono + texto** además del color.
3. **Palabras de todos los días.** Botones con verbos claros («Empezar», «Hacer el examen»). Sin «CTA», «módulo», «cache», «prompt» sin explicar (si el contenido usa «prompt», el Contenidista lo explica en una línea la primera vez).
4. **Siempre una salida.** Toda pantalla tiene cómo volver al inicio y, si corresponde, un «Volver» a la anterior.
5. **Sin apuros ni sorpresas.** Nada se mueve solo, no hay límites de tiempo, no hay mensajes que desaparezcan solos, el video no arranca solo.
6. **Los errores no son culpa de la persona.** Se explican en simple y siempre ofrecen una acción («Probar de nuevo»).

---

## 2. Mapa de pantallas

| # | Pantalla | Ruta | HU | Sprint |
|---|---|---|---|---|
| P1 | Bienvenida | `/` | HU-01 | 1 |
| P2 | Introducción a la IA (una sección por vista) | `/introduccion` (**PROPUESTA:** `/introduccion/:seccion`, para que «atrás» del navegador retroceda de sección; `/introduccion` redirige a la sección 1) | HU-02 | 1 |
| P3 | Laboratorios (catálogo). En Sprint 1: «Próximamente» | `/laboratorios` | HU-04, HU-06 | 1 (aviso) / 2 |
| P4 | Laboratorio: objetivo + video | `/laboratorios/:labId` | HU-05 | 2 |
| P5 | Examen (una pregunta por vista) | **(PROPUESTA)** `/laboratorios/:labId/examen` | HU-07 | 3 |
| P6 | Resultado del examen | **(PROPUESTA)** `/laboratorios/:labId/resultado` | HU-08 | 3 |
| P7 | Nivel completado + certificado | **(PROPUESTA)** `/niveles/:n/certificado` | HU-09, HU-10, HU-11 | 4 |
| P8 | Página no encontrada (404) | `*` | HU-03 | 1 |
| P9 | Error inesperado (pantalla de respaldo) | **(PROPUESTA)** sin ruta propia (la muestra la app ante un fallo) | HU-03 | 1 |
| D1 | Diálogo «Reiniciar mi progreso» | sin ruta (sobre P3) | HU-06 | 2 |
| D2 | Diálogo «Salir del examen» | sin ruta (sobre P5) | HU-07 | 3 |

Notas de ruta:
- Si se abre `/laboratorios/:labId/resultado` sin haber rendido (por ejemplo, recargando la página), se redirige a `/laboratorios/:labId` con el aviso «Tu resultado no se guarda si recargás. Podés rendir de nuevo.» (ejemplo). La nota **aprobada** sí queda guardada (HU-08-CA4).
- Si se abre `/niveles/:n/certificado` de un nivel no completado: redirige a `/laboratorios` con el aviso «Todavía no completaste este nivel» (HU-10-CA5).
- `:id` inexistente → P8 con variante «No encontramos este laboratorio» y botón «Ver los laboratorios».

### Flujo general

```
                         ┌──────────────┐
                         │ P1 Bienvenida│ ◄───── «Inicio» (siempre visible)
                         └──┬────────┬──┘
        «Introducción a la IA»      «Laboratorios de capacitación»
                            │        │
                ┌───────────▼──┐  ┌──▼─────────────────────┐
                │ P2 Intro 1…N │  │ P3 Laboratorios (Nivel)│◄─────────────┐
                └───────┬──────┘  └──┬──────────────┬──────┘              │
        «Ir a los laboratorios»      │ elegir lab   │ nivel completo       │
                        └──────────► │              ▼                      │
                                ┌────▼──────────┐  ┌──────────────────┐   │
                                │ P4 Video      │  │ P7 Certificado   │   │
                                └────┬──────────┘  │ (sin «Quiero más»)│   │
                       termina video │ (D-06)      └──────────────────┘   │
                                ┌────▼──────────┐                         │
                                │ P5 Examen     │──salir (D2)────────────►│
                                └────┬──────────┘                         │
                                ┌────▼──────────┐ aprobó: «Volver a los labs» /
                                │ P6 Resultado  │ «Siguiente lab» / «Obtener mi certificado»
                                └──┬─────────┬──┘ ───────────────────────►│
                   no aprobó:      │         │
              «Intentar de nuevo» ─┘         └─ «Volver a ver el video» → P4
```

### Estados transversales (aplican a todas las pantallas)

| Situación | Qué ve la persona |
|---|---|
| Cargando contenido (archivo local, casi instantáneo) | Si tarda más de 300 ms: esqueleto gris con el texto «Cargando…» (`aria-live="polite"`). Nunca pantalla en blanco. |
| No se pudo cargar el contenido | Bloque de error en la zona de contenido: «No pudimos cargar esta página. Probá de nuevo.» + botón «Probar de nuevo» + botón «Ir al inicio». |
| Error inesperado de la app (P9) | Pantalla simple: icono, «Algo no salió bien», botón «Volver al inicio». Sin códigos ni detalles técnicos. |
| Sin internet | Franja amarilla arriba del contenido: «Sin conexión a internet. Los videos necesitan internet para verse.» Se quita sola al volver la conexión (con aviso para lectores de pantalla). |
| Dirección inexistente | P8 (§5.4). |

---

## 3. Sistema de diseño

Se implementa como **variables CSS** en `:root` (un único archivo de tokens) y CSS Modules por componente. Nada de colores o tamaños sueltos en los componentes.

### 3.1 Paleta (contraste verificado, WCAG 2.1 AA)

Ratios calculados con la fórmula de luminancia relativa de WCAG. Requisito: texto normal ≥ 4,5:1; componentes de interfaz y foco ≥ 3:1.

| Variable | Hex | Uso |
|---|---|---|
| `--color-fondo` | `#F8FAFC` | Fondo de página |
| `--color-superficie` | `#FFFFFF` | Tarjetas, cabecera, diálogos |
| `--color-texto` | `#1F2937` | Texto principal |
| `--color-texto-suave` | `#4B5563` | Texto secundario (nunca más claro) |
| `--color-primario` | `#1D4ED8` | Botón principal, enlaces, foco, barra de progreso |
| `--color-primario-hover` | `#1E3A8A` | Hover/presionado del botón principal |
| `--color-primario-suave` | `#DBEAFE` | Fondo de selección, ítem activo |
| `--color-borde` | `#6B7280` | Borde de campos y botones (componentes) |
| `--color-borde-suave` | `#D1D5DB` | Separadores decorativos |
| `--color-exito` | `#166534` | Texto/icono de aprobado |
| `--color-exito-fondo` | `#DCFCE7` | Fondo de aviso de éxito |
| `--color-error` | `#B91C1C` | Texto/icono de error y botón destructivo |
| `--color-error-fondo` | `#FEE2E2` | Fondo de aviso de error |
| `--color-aviso` | `#92400E` | Texto/icono de aviso (sin conexión, bloqueado) |
| `--color-aviso-fondo` | `#FEF3C7` | Fondo de aviso |
| `--color-deshabilitado-fondo` | `#E5E7EB` | Botón no disponible |
| `--color-bloqueado-fondo` | `#F3F4F6` | Tarjeta de nivel bloqueado |

**Combinaciones aprobadas**

| Texto / elemento | Sobre | Ratio | Cumple |
|---|---|---|---|
| `#1F2937` | `#FFFFFF` | 14,7:1 | AA y AAA |
| `#1F2937` | `#F8FAFC` | 14,0:1 | AA y AAA |
| `#4B5563` | `#FFFFFF` | 7,6:1 | AA y AAA |
| `#4B5563` | `#F8FAFC` | 7,2:1 | AA y AAA |
| `#4B5563` | `#F3F4F6` (bloqueado) | 6,9:1 | AA |
| `#4B5563` | `#E5E7EB` (botón no disponible) | 6,1:1 | AA (aunque no es obligatorio) |
| `#FFFFFF` | `#1D4ED8` (botón principal) | 6,7:1 | AA |
| `#FFFFFF` | `#1E3A8A` (hover) | 10,4:1 | AA y AAA |
| `#1D4ED8` | `#FFFFFF` (enlaces, botón secundario) | 6,7:1 | AA |
| `#1D4ED8` | `#DBEAFE` (ítem activo) | 5,5:1 | AA |
| `#166534` | `#DCFCE7` | 6,5:1 | AA |
| `#B91C1C` | `#FEE2E2` | 5,3:1 | AA |
| `#B91C1C` | `#FFFFFF` | 6,5:1 | AA |
| `#FFFFFF` | `#B91C1C` (botón destructivo) | 6,5:1 | AA |
| `#92400E` | `#FEF3C7` | 6,4:1 | AA |
| Borde `#6B7280` | `#FFFFFF` | 4,8:1 | AA componentes (≥ 3:1) |
| Anillo de foco `#1D4ED8` | `#FFFFFF` / `#F8FAFC` | 6,7:1 / 6,4:1 | AA (≥ 3:1) |
| Relleno de barra `#1D4ED8` | pista `#D1D5DB` | 4,5:1 | AA (≥ 3:1) |

> El Tester debe verificar estos valores con axe sobre la app real; si un valor cambia, se recalcula aquí.

### 3.2 Tipografía

- Familia: **fuente del sistema** (`"Segoe UI", system-ui, -apple-system, Roboto, "Helvetica Neue", Arial, sans-serif`). Sin fuentes descargadas (más rápido y legible en Windows).
- El `html` queda en `100 %` (respeta el tamaño que eligió la persona en su navegador). Todo en `rem`.

| Variable | Tamaño | Peso | Altura de línea | Uso |
|---|---|---|---|---|
| `--texto-base` | **1,125 rem (18 px)** | 400 | 1,6 | Texto de lectura y de interfaz (mínimo permitido en la app: 1 rem = 16 px) |
| `--texto-chico` | 1 rem (16 px) | 400 | 1,5 | Ayudas, etiquetas, insignias (**nunca menos de 16 px**) |
| `--texto-h1` | 1,75 rem (28) → 2,25 rem (36) desde 768 px | 700 | 1,25 | Título de pantalla |
| `--texto-h2` | 1,375 rem (22) → 1,75 rem (28) | 700 | 1,3 | Subtítulos |
| `--texto-h3` | 1,25 rem (20) | 600 | 1,3 | Títulos de tarjeta |
| `--texto-boton` | 1,125 rem (18) | 600 | 1,2 | Botones |
| `--texto-nota` | 3 rem (48) | 700 | 1 | Nota del examen |

Reglas: ancho de lectura máximo **40 rem (≈ 65 caracteres)**; párrafos alineados a la izquierda (nunca justificados); sin cursiva larga ni mayúsculas continuas; negrita solo para énfasis real.

### 3.3 Espaciados, forma y sombras

- Escala (base 4 px): `--esp-1: 4px`, `--esp-2: 8px`, `--esp-3: 12px`, `--esp-4: 16px`, `--esp-5: 24px`, `--esp-6: 32px`, `--esp-7: 48px`, `--esp-8: 64px`.
- Margen lateral de pantalla: 16 px (celular), 24 px (≥ 768), contenedor centrado de máximo **1120 px** (≥ 1024).
- Separación mínima entre elementos tocables: **12 px**.
- Radios: `--radio: 12px` (tarjetas y botones), `--radio-chico: 8px`, `--radio-pastilla: 999px` (insignias).
- Sombra de tarjeta: `0 1px 3px rgba(31,41,55,.15)`. Las tarjetas también llevan borde `--color-borde-suave` (no depender de la sombra).
- Foco: `outline: 3px solid var(--color-primario); outline-offset: 3px;` en **todo** elemento interactivo (nunca `outline: none`). Sobre fondos oscuros o de color pleno el desplazamiento de 3 px deja ver el anillo sobre el fondo de página.

### 3.4 Puntos de corte

| Nombre | Ancho | Qué cambia |
|---|---|---|
| Celular | 320 – 767 px | 1 columna, barra de pestañas inferior, botones principales a todo el ancho |
| Tablet | 768 – 1023 px | Navegación arriba, más margen, botones con ancho automático |
| Escritorio | ≥ 1024 px | Contenedor 1120 px, diseños en 2 y 3 columnas, hover |

Diseñar desde 320 px (reflujo sin scroll horizontal) y comprobar 375 px, 768 px y 1280 px. Con zoom 200 % en escritorio (≈ 640 px de ancho CSS) se ve el diseño de celular/tablet: es el comportamiento esperado.

### 3.5 Componentes reutilizables

| Componente | Especificación |
|---|---|
| **Botón primario** | Fondo `--color-primario`, texto blanco 18/600, alto **mínimo 52 px**, ancho mínimo 120 px, padding 12×24, radio 12. En celular: ancho 100 %. Hover `--color-primario-hover`. Foco: anillo. |
| **Botón secundario** | Fondo blanco, borde 2 px `--color-primario`, texto `--color-primario`, mismo tamaño. |
| **Botón de texto / enlace** | Texto `--color-primario` **subrayado siempre**, área táctil mínima 44 × 44 px (padding). |
| **Botón destructivo** | Fondo `--color-error`, texto blanco. Solo dentro de diálogos de confirmación. |
| **Botón no disponible** | `aria-disabled="true"` (sigue enfocable para poder leer por qué), fondo `#E5E7EB`, texto `#4B5563`, borde punteado `#9CA3AF`, sin hover, y **siempre** con una línea de ayuda debajo que explica cómo habilitarlo. Al activarlo no hace nada. |
| **Tarjeta** | Fondo blanco, borde 1 px suave, radio 12, padding 16 (celular) / 24 (escritorio). |
| **Insignia de estado** | Pastilla con icono + texto (16/600): *No iniciado* (gris, círculo vacío), *Video visto* (azul, ojo), *Aprobado* (verde, check), *Completado* (verde, medalla), *Bloqueado* (ámbar, candado). |
| **Barra de progreso** | Alto 12 px, borde 1 px `--color-borde`, relleno `--color-primario`, `role="progressbar"` con `aria-valuenow/min/max` y texto visible al lado («2 de 5»). Sin animación si `prefers-reduced-motion`. |
| **Aviso (alerta)** | Fondo claro + borde izquierdo 6 px + icono + texto. Variantes: info (azul), éxito, error, aviso. `role="status"` (informativo) o `role="alert"` (error que requiere atención). Nunca desaparece solo. |
| **Diálogo** | Elemento modal (`<dialog>` o `role="dialog" aria-modal="true"`), título enlazado con `aria-labelledby`, foco inicial en la opción segura, foco atrapado dentro, `Esc` cierra, al cerrar el foco vuelve al botón que lo abrió, fondo oscurecido. Ancho: 100 % − 32 px (celular) / 480 px. Botones apilados (celular) o en fila (escritorio). |
| **Opción de respuesta** | Tarjeta con `<input type="radio">` real, alto mínimo 56 px, toda la tarjeta es clicable; seleccionada: borde 3 px `--color-primario` + fondo `--color-primario-suave` + icono de check relleno (no solo color). |
| **Campo de texto** | Etiqueta **visible** arriba (no solo placeholder), alto 52 px, texto 18 px, borde 2 px `--color-borde`, mensaje de error debajo con icono, enlazado con `aria-describedby`; `aria-invalid="true"` si hay error. |
| **Reproductor de video** | Ver §6.2. |
| **Navegación principal** | Barra inferior de 3 pestañas en celular; barra superior en ≥ 768 px (§4.1). |
| **Enlace «Volver»** | Arriba del título, flecha + texto («← Volver a los laboratorios»), área táctil 44 px. |
| **Saltar al contenido** | Primer elemento enfocable; visible solo al recibir foco; lleva a `<main>`. |
| **Iconos** | SVG en línea, 24 px, `aria-hidden="true"`, **siempre acompañados de texto**. |

---

## 4. Estructura común (HU-03)

### 4.1 Marco de página

**Celular (375 px)**

```
┌─────────────────────────────┐
│ [Saltar al contenido] (oculto hasta foco)
├─────────────────────────────┤
│ ✦ EnseñaIA                  │  ← cabecera 56 px: nombre de la app (enlace a «/»)
├─────────────────────────────┤
│                             │
│        <main>               │  ← contenido, margen 16 px, scroll vertical
│                             │
│                             │
├─────────────────────────────┤
│ 🏠        📖        🧪      │  ← barra inferior fija, 64 px
│ Inicio  Introducción Labs   │    3 pestañas ≥ 44 px, icono + texto 16 px
└─────────────────────────────┘
```

> Nota: los iconos 🏠📖🧪 son solo marcadores del esquema; en la app son SVG propios. El texto de la pestaña 3 se ve completo («Laboratorios»); a 320 px el texto puede pasar a dos líneas, no se recorta.

**Escritorio (≥ 768 px)**

```
┌───────────────────────────────────────────────────────────────────┐
│ ✦ EnseñaIA      [ Inicio ] [ Introducción a la IA ] [ Laboratorios ]│  ← cabecera 72 px
├───────────────────────────────────────────────────────────────────┤
│                      <main> (máx. 1120 px, centrado)               │
├───────────────────────────────────────────────────────────────────┤
│ Tu avance se guarda solo en este navegador. (ejemplo)              │  ← pie simple
└───────────────────────────────────────────────────────────────────┘
```

Reglas de navegación (HU-03):
- **CA1 — Volver al inicio siempre:** el nombre de la app lleva a `/` y la pestaña/botón «Inicio» está en **todas** las pantallas (incluida P1, donde figura como página actual con `aria-current="page"`). Excepción controlada: durante el examen (P5) la navegación principal se reemplaza por «Salir del examen» (con confirmación, D2) para no perder respuestas por un toque accidental.
- **CA2 — Atrás del navegador:** cada pantalla y cada sección de la introducción tiene su propia entrada en el historial; «atrás» retrocede una pantalla/sección. Examen: ver §8.
- **CA4 — Teclado:** orden de foco = orden visual: «Saltar al contenido» → navegación → contenido → pie. Foco visible siempre (§3.3).
- Al cambiar de pantalla: el título `<h1>` recibe el foco (`tabindex="-1"`), se actualiza `document.title` («Introducción a la IA — EnseñaIA») y la vista vuelve arriba. Esto anuncia el cambio a los lectores de pantalla.
- Marcas semánticas: `<header>`, `<nav aria-label="Principal">`, `<main id="contenido">`, `<footer>`.
- Pestaña actual: texto en negrita, color `--color-primario`, fondo `--color-primario-suave`, indicador superior de 4 px y `aria-current="page"`.

---

## 5. Sprint 1 — pantallas en detalle

### 5.1 P1 — Bienvenida (`/`) — HU-01

**Propósito:** que la persona se sienta en confianza y elija por dónde empezar. **Una sola decisión:** dos opciones grandes.

**Contenido (de `content/`; ejemplo de estructura, no de texto):**
- `saludo` (ej.: «¡Hola! Te damos la bienvenida»), nombre de la app, frase corta de bienvenida (`introCorta`, 2–3 líneas).
- Dos opciones: **«Introducción a la IA»** y **«Laboratorios de capacitación»**, cada una con una línea de apoyo (ej.: «Entendé qué es la IA, sin tecnicismos»).
- `descripcion`: el resto del texto en bloques con subtítulos, **máximo 1000 palabras en total** (HU-01-CA2). Recomendación UX al Contenidista: apuntar a 150–300 palabras; el máximo es un tope, no un objetivo.

**Celular (375 px)**

```
┌─────────────────────────────┐
│ ✦ EnseñaIA                  │
├─────────────────────────────┤
│                             │
│   [ilustración decorativa]  │  ← SVG liviano, alt="" (decorativa), alto ~120 px
│                             │
│ ¡Hola! Te damos la          │  ← h1 28 px
│ bienvenida a EnseñaIA       │
│                             │
│ Aquí vas a aprender a usar  │  ← introCorta, 18 px
│ la IA paso a paso. (ejemplo)│
│                             │
│ ┌─────────────────────────┐ │
│ │ 📖  Introducción a la IA │ │  ← tarjeta-botón 1 (enlace a /introduccion)
│ │ Entendé qué es, simple  │ │    alto ≥ 96 px, ancho 100 %
│ │                       › │ │
│ └─────────────────────────┘ │
│ ┌─────────────────────────┐ │
│ │ 🧪  Laboratorios de      │ │  ← tarjeta-botón 2 (enlace a /laboratorios)
│ │     capacitación        │ │
│ │ Video corto + examen  › │ │
│ └─────────────────────────┘ │
│                             │
│ Sobre EnseñaIA              │  ← h2 22 px (rótulo del resto de la descripción)
│ Texto de la descripción en  │
│ párrafos cortos, con        │
│ subtítulos (ejemplo)…       │
├─────────────────────────────┤
│ 🏠 Inicio │ 📖 Intro │ 🧪 Labs │
└─────────────────────────────┘
```

Decisión de diseño: **las dos opciones van arriba de la descripción larga**, para que se vean sin desplazarse aunque el texto tenga cientos de palabras. Se ven completas en la primera pantalla de un celular de 667 px de alto (cabecera 56 + título ~110 + 2 tarjetas ~230 = ~400 px).

**Escritorio (≥ 1024 px)**

```
┌───────────────────────────────────────────────────────────────────┐
│ ✦ EnseñaIA      [ Inicio ] [ Introducción a la IA ] [ Laboratorios ]│
├───────────────────────────────────────────────────────────────────┤
│  ¡Hola! Te damos la bienvenida a EnseñaIA        ┌──────────────┐  │
│  Aquí vas a aprender a usar la IA                │ ilustración  │  │
│  paso a paso. (ejemplo)                          │ decorativa   │  │
│                                                  └──────────────┘  │
│  ┌──────────────────────────┐ ┌──────────────────────────┐        │
│  │ 📖 Introducción a la IA   │ │ 🧪 Laboratorios de        │        │
│  │ Entendé qué es, simple  › │ │    capacitación         › │        │
│  └──────────────────────────┘ └──────────────────────────┘        │
│                                                                    │
│  Sobre EnseñaIA  (columna de lectura de 40 rem, centrada)          │
│  Párrafos…                                                         │
└───────────────────────────────────────────────────────────────────┘
```

- ≥ 768 px: cabecera de texto a la izquierda (ancho 7/12) e ilustración a la derecha (5/12); desde 1024 px las dos tarjetas quedan lado a lado, cada una de 50 % − 12 px.
- Hover: sombra más marcada + flecha se desplaza 4 px (sin cambiar de color de texto). Foco: anillo de 3 px.

**Componentes:** Tarjeta-opción (enlace `<a>` con aspecto de tarjeta; nombre accesible = título + línea de apoyo), Título, Bloque de texto.

**Estados:**
| Estado | Diseño |
|---|---|
| Cargando contenido | Esqueleto del título y de las 2 tarjetas + «Cargando…». |
| Error de contenido | Aviso de error con «Probar de nuevo». Las 2 opciones **siguen visibles** si es posible (son parte de la interfaz, aunque el texto de la descripción falle). Decisión: los **nombres de las 2 opciones** deben estar disponibles aunque falle el resto → la Arquitecta/Dev lo contemplan. |
| Primera visita / visita repetida | Igual. Si ya hay progreso guardado (Sprint 2+), debajo de las tarjetas aparece una línea «Seguí donde lo dejaste: [Laboratorios]» (**PROPUESTA** opcional, no obligatoria para Sprint 1). |

**Accesibilidad específica:** un solo `<h1>`; los bloques de la descripción usan `<h2>`; orden de foco: saltar → navegación → tarjeta 1 → tarjeta 2 → enlaces dentro de la descripción; ilustración con `alt=""`; no hay carrusel ni animación automática.

**Criterios cubiertos:** CA1 (saludo, nombre, descripción), CA2 (tope 1000 palabras, lo verifica test), CA3 (dos opciones grandes), CA4 (enlaces), CA5 (revisión del Contenidista), CA6 (sin scroll horizontal a 320/375 px; las tarjetas usan ancho fluido, textos con `overflow-wrap: anywhere`).

---

### 5.2 P2 — Introducción a la IA (`/introduccion`) — HU-02

**Propósito:** leer, de a una sección corta (menos de 3 minutos ≈ 450 palabras máx.), qué es la IA. **Una sección por vista** (evita un muro de texto y permite el contador «2 de 5»).

**Contenido por sección (de `content/`):** `titulo`, `cuerpo` (párrafos, listas cortas, un destacado opcional «Para recordar»). Secciones previstas: qué es la IA, ejemplos cotidianos, qué puede y qué no puede hacer, cómo usarla de forma responsable (el Contenidista define la cantidad final; el diseño soporta de 3 a 8).

**Celular (375 px)**

```
┌─────────────────────────────┐
│ ✦ EnseñaIA                  │
├─────────────────────────────┤
│ ← Volver al inicio          │  ← enlace 44 px (a «/»)
│                             │
│ Introducción a la IA        │  ← rótulo pequeño (16 px, texto suave)
│ Sección 2 de 5              │  ← 16 px, negrita
│ [██████░░░░░░░░░░░░]        │  ← barra de progreso 40 %
│                             │
│ Ejemplos de todos los días  │  ← h1 28 px = título de la sección
│                             │
│ Párrafo de texto de la      │  ← cuerpo 18 px, interlineado 1,6
│ sección. (ejemplo)          │
│ • Punto de lista (ejemplo)  │
│ • Otro punto (ejemplo)      │
│                             │
│ ┌─────────────────────────┐ │
│ │ 💡 Para recordar         │ │  ← destacado opcional
│ │ Frase clave (ejemplo)   │ │
│ └─────────────────────────┘ │
│                             │
│ ┌───────────┐ ┌───────────┐ │
│ │ ‹ Anterior│ │ Siguiente ›│ │  ← 2 botones al 50 %, 52 px de alto
│ └───────────┘ └───────────┘ │    «Anterior» secundario, «Siguiente» primario
├─────────────────────────────┤
│ 🏠 Inicio │ 📖 Intro │ 🧪 Labs │
└─────────────────────────────┘
```

**Primera sección:** «Anterior» no se muestra (no queda un botón inútil); «Siguiente» ocupa todo el ancho.
**Última sección (N de N):** el botón primario pasa a ser **«Ir a los laboratorios»** (HU-02-CA3), a todo el ancho, y «Anterior» queda debajo como secundario. Opcionalmente un aviso de éxito suave: «Terminaste la introducción» (ejemplo).

**Escritorio (≥ 1024 px)**

```
┌───────────────────────────────────────────────────────────────────┐
│ ✦ EnseñaIA      [ Inicio ] [ Introducción a la IA ] [ Laboratorios ]│
├───────────────────────────────────────────────────────────────────┤
│ ← Volver al inicio                                                 │
│ ┌─────────────────┐  Sección 2 de 5   [██████░░░░░░]               │
│ │ Secciones       │                                                │
│ │ 1 ✓ Qué es la IA│  Ejemplos de todos los días      (h1 36 px)    │
│ │ 2 ● Ejemplos    │                                                │
│ │ 3   Qué puede…  │  Texto en columna de 40 rem…                   │
│ │ 4   Uso respons.│                                                │
│ │ 5   Cierre      │  [ ‹ Anterior ]            [ Siguiente › ]     │
│ └─────────────────┘                                                │
└───────────────────────────────────────────────────────────────────┘
```

- Escritorio: índice lateral de secciones (ancho 280 px, `<nav aria-label="Secciones de la introducción">` con lista ordenada; la actual con `aria-current="step"`; la ya leída con check **y** texto «leída» para lectores de pantalla). Cada ítem es enlace/botón de 44 px y permite saltar a cualquier sección. En celular el índice **no se muestra** (se usa contador + barra + Anterior/Siguiente), para no sumar controles.
- En escritorio los botones «Anterior» / «Siguiente» tienen ancho automático (mín. 160 px) y se ubican a los extremos de la columna de lectura.
- Atajos de teclado: ninguno de una sola tecla (evita activarlos sin querer). `Tab` y `Enter`/`Espacio` bastan.

**Comportamiento:** al cambiar de sección, la vista sube al inicio, el `<h1>` recibe el foco y un texto oculto `aria-live="polite"` anuncia «Sección 3 de 5». Cada sección tiene su URL (`/introduccion/3`, **PROPUESTA**); «atrás» del navegador retrocede de sección; una sección inexistente (`/introduccion/9`) muestra P8.

**Estados:** cargando (esqueleto) · error de contenido (aviso + «Probar de nuevo» + «Volver al inicio») · sección única (si el contenido tuviera una sola, no se muestra contador).

**Criterios cubiertos:** CA1 (secciones cortas), CA2 (contador, avanzar/retroceder), CA3 (botón final), CA4 (límite de lectura: lo controla el Contenidista; el diseño no pone más de ~450 palabras por vista), CA5 (contenido desde archivo; el diseño no tiene textos fijos).

---

### 5.3 P3 — Laboratorios en Sprint 1 («Próximamente») (`/laboratorios`)

En Sprint 1 solo muestra un estado vacío amable (el catálogo real llega en Sprint 2, §6.1).

```
┌─────────────────────────────┐
│ ← Volver al inicio          │
│ Laboratorios de             │  ← h1
│ capacitación                │
│        🧪                   │
│ ┌─────────────────────────┐ │
│ │ ⏳ Próximamente          │ │  ← aviso info (texto de ejemplo)
│ │ Estamos preparando los  │ │
│ │ primeros laboratorios.  │ │
│ └─────────────────────────┘ │
│ [ Leer la introducción ]    │  ← botón primario → /introduccion
│ [ Volver al inicio ]        │  ← botón secundario → /
└─────────────────────────────┘
```

Escritorio: aviso centrado en columna de 40 rem, botones en fila.

---

### 5.4 P8 — Página no encontrada (HU-03-CA3)

```
┌─────────────────────────────┐
│ ✦ EnseñaIA                  │
├─────────────────────────────┤
│           🧭                │  ← ilustración decorativa
│ No encontramos esta página  │  ← h1 (ejemplo)
│ Puede que la dirección esté │
│ mal escrita o que ya no     │
│ exista. No pasa nada.       │
│ (ejemplo)                   │
│ [ Ir al inicio ]            │  ← primario, 52 px, foco inicial en el h1
│ [ Ver los laboratorios ]    │  ← secundario
├─────────────────────────────┤
│ 🏠 Inicio │ 📖 Intro │ 🧪 Labs │
└─────────────────────────────┘
```

Escritorio: contenido centrado en columna de 40 rem, botones en fila. Variantes de texto (las redacta el Contenidista): dirección inexistente · laboratorio inexistente · sección de introducción inexistente. `document.title`: «Página no encontrada — EnseñaIA».

### 5.5 P9 — Error inesperado

Misma plantilla que P8 con título «Algo no salió bien» (ejemplo) y botones «Volver al inicio» / «Probar de nuevo». Sin detalles técnicos visibles.

### 5.6 Checklist de aceptación de diseño del Sprint 1

- [ ] 320, 375, 768 y 1280 px sin scroll horizontal.
- [ ] Nav inferior (celular) y superior (≥ 768 px), «Inicio» en todas las pantallas.
- [ ] Textos ≥ 16 px; contenido base 18 px.
- [ ] Contador y barra en introducción; botón «Ir a los laboratorios» al final.
- [ ] Foco visible; recorrido completo solo con teclado; «Saltar al contenido».
- [ ] 404 con botón al inicio.
- [ ] Estados de carga y error implementados en P1, P2, P3.

---

## 6. Sprint 2 — Laboratorios y video (HU-04, HU-05, HU-06)

### 6.1 P3 — Catálogo de laboratorios (`/laboratorios`) — HU-04, HU-06

**Propósito:** ver el nivel, el avance y elegir un laboratorio. El orden es **recomendado, no obligatorio** (el diseño numera 1-2-3 y sugiere «Empezá por el 1», pero cualquiera se puede abrir) → **decisión para el PO**.

**Celular (375 px)**

```
┌─────────────────────────────┐
│ ✦ EnseñaIA                  │
├─────────────────────────────┤
│ ← Volver al inicio          │
│ Laboratorios de             │  ← h1
│ capacitación                │
│ ┌─────────────────────────┐ │
│ │ ℹ Tu avance se guarda   │ │  ← aviso info (HU-06-CA4), siempre visible
│ │ solo en este navegador. │ │    (ejemplo de texto)
│ └─────────────────────────┘ │
│                             │
│ Nivel 1                     │  ← h2
│ 1 de 3 aprobados  [███░░░░] │  ← barra + texto (HU-06-CA2)
│                             │
│ ┌─────────────────────────┐ │
│ │ 1  Editar una foto      │ │  ← h3 (título de ejemplo)
│ │    con IA               │ │
│ │ Descripción corta…      │ │
│ │ ⏱ Video de 1 min        │ │  ← duración aproximada
│ │ [✔ Aprobado]            │ │  ← insignia de estado
│ │ [ Repasar            › ]│ │  ← botón (ver tabla de textos)
│ └─────────────────────────┘ │
│ ┌─────────────────────────┐ │
│ │ 2  Animar una imagen    │ │
│ │ …  [👁 Video visto]     │ │
│ │ [ Hacer el examen     › ]│ │
│ └─────────────────────────┘ │
│ ┌─────────────────────────┐ │
│ │ 3  Escribir un buen     │ │
│ │ …  [○ No iniciado]      │ │
│ │ [ Empezar             › ]│ │
│ └─────────────────────────┘ │
│                             │
│ ┌─────────────────────────┐ │
│ │ 🔒 Nivel 2 — Bloqueado   │ │  ← fondo gris, texto 6,9:1
│ │ Completá el Nivel 1 y   │ │    (HU-04-CA3, ejemplo)
│ │ pedí más laboratorios.  │ │
│ └─────────────────────────┘ │
│                             │
│ [ Reiniciar mi progreso ]   │  ← botón secundario discreto, al final
├─────────────────────────────┤
│ 🏠 Inicio │ 📖 Intro │ 🧪 Labs │
└─────────────────────────────┘
```

**Botón de cada laboratorio según estado** (textos de ejemplo): No iniciado → «Empezar»; Video visto → «Hacer el examen»; Aprobado → «Repasar». La tarjeta completa es un solo enlace; su nombre accesible sale del texto visible (título, descripción, duración, estado y botón), sin `aria-label`, para cumplir WCAG 2.5.3 (ajuste S2, BUG-S2-01).

**Nivel completado (HU-09-CA3):** el encabezado del nivel muestra la insignia **«Completado»** y, debajo, aviso de éxito con el botón primario **«Obtener mi certificado»** (D-16: sin «Quiero más laboratorios»; para seguir, «Activar» en el Nivel 2, D-15).

**Escritorio:** las 3 tarjetas del nivel en **3 columnas** (≥ 1024 px; 1 columna en < 1024 px). El nivel bloqueado ocupa el ancho completo debajo. El aviso de «se guarda en este navegador» va a la derecha del título del nivel.

**Estados:** cargando (3 tarjetas esqueleto) · error de contenido (aviso + «Probar de nuevo») · progreso ilegible/dañado en el navegador (se ignora y se empieza de cero con un aviso suave: «No pudimos leer tu avance anterior. Empezás de cero.») · navegador sin permiso de guardado (aviso: «Tu navegador no deja guardar el avance. Podés seguir, pero no se recordará.»).

### 6.2 P4 — Laboratorio: objetivo + video (`/laboratorios/:labId`) — HU-05

**Propósito:** entender qué se va a aprender, ver el video (YouTube Short, vertical 9:16, ~1 min) y pasar al examen. Se incrusta con el reproductor de YouTube (D-03 rev.).

**Reproductor vertical — reglas**
- Relación **9:16** (`aspect-ratio: 9 / 16`). **Alto máximo = 75 % del alto visible** (`max-height: 75svh`), el ancho se calcula desde el alto, y **centrado** en celular. Así no ocupa más de una pantalla y el botón de pantalla completa (propio de YouTube) sigue disponible (HU-05-CA2: reproducir, pausar, volumen y pantalla completa los da el reproductor).
- Sin reproducción automática (principio 5). `title` del iframe = «Video del laboratorio: [título]». Subtítulos: los activa la persona con el botón CC de YouTube **si el video los tiene**; la pantalla lo avisa con una línea de ayuda («Si el video tiene subtítulos, tocá el botón CC del reproductor.», ejemplo) (HU-05-CA3).
- Pantalla completa en celular: orientación vertical natural; no se fuerza giro.

**Celular (375 px)**

```
┌─────────────────────────────┐
│ ✦ EnseñaIA                  │
├─────────────────────────────┤
│ ← Volver a los laboratorios │
│ Laboratorio 1               │  ← rótulo 16 px
│ Editar una foto con IA      │  ← h1 28 px (ejemplo)
│ Objetivo: aprender a…       │  ← objetivo, 18 px, 2–3 líneas (ejemplo)
│                             │
│     ┌─────────────────┐     │
│     │                 │     │  ← reproductor 9:16, centrado
│     │   ▶  (YouTube)  │     │    alto ≤ 75 svh (en 667 px ≈ 400 px
│     │                 │     │    de alto × 225 px de ancho)
│     │                 │     │
│     └─────────────────┘     │
│ Podés activar subtítulos    │  ← ayuda 16 px
│ con el botón CC.            │
│                             │
│ ┌─────────────────────────┐ │
│ │ ○ Todavía no viste el   │ │  ← tarjeta de estado (aria-live=polite)
│ │ video completo          │ │
│ └─────────────────────────┘ │
│ [ Hacer el examen ]         │  ← aria-disabled hasta el final (D-06)
│ Se habilita cuando termine  │  ← ayuda visible
│ el video.                   │
├─────────────────────────────┤
│ 🏠 Inicio │ 📖 Intro │ 🧪 Labs │
└─────────────────────────────┘
```

**Escritorio (≥ 1024 px): video a la izquierda, texto y acción a la derecha**

```
┌───────────────────────────────────────────────────────────────────┐
│ ✦ EnseñaIA      [ Inicio ] [ Introducción a la IA ] [ Laboratorios ]│
├───────────────────────────────────────────────────────────────────┤
│ ← Volver a los laboratorios                                        │
│ ┌──────────────────┐   Laboratorio 1                               │
│ │                  │   Editar una foto con IA          (h1 36 px)  │
│ │                  │                                               │
│ │   ▶ reproductor  │   Objetivo                        (h2)        │
│ │   9:16           │   Aprender a… (ejemplo)                       │
│ │   ancho 360 px   │                                               │
│ │   alto 640 px    │   ┌───────────────────────────────┐           │
│ │                  │   │ ○ Todavía no viste el video    │           │
│ │                  │   └───────────────────────────────┘           │
│ │                  │   [ Hacer el examen ]  (ancho auto, mín. 240) │
│ └──────────────────┘   Se habilita cuando termine el video.        │
│   Subtítulos: botón CC                                             │
└───────────────────────────────────────────────────────────────────┘
```

- Columnas: video **360 px** fijos (alto máx. `calc(100svh - 180px)`, si el monitor es bajo el video se achica manteniendo 9:16) · gap 48 px · texto flexible (máx. 40 rem). En 768–1023 px: misma disposición con video de 300 px; en < 768 px: apilado.
- Con zoom 200 % o ventana angosta pasa a la vista apilada de celular automáticamente.

**Estados del video y de la acción (HU-05-CA4, CA5, D-06)**

| Estado | Reproductor | Tarjeta de estado | Botón «Hacer el examen» |
|---|---|---|---|
| **Cargando** | Marco 9:16 gris con esqueleto y «Cargando el video…» | — | No disponible (ayuda: «Se habilita cuando termine el video.») |
| **Listo / en reproducción / pausado** | Reproductor de YouTube | «○ Todavía no viste el video completo» | No disponible |
| **Terminó el video** | Reproductor (pantalla final de YouTube) | Aviso de éxito «✔ ¡Terminaste el video! Ya podés hacer el examen.» (`role="status"`: se anuncia solo) | **Disponible** (primario). Si el botón queda fuera de pantalla, la vista se desplaza suavemente hasta él (sin movimiento si `prefers-reduced-motion`). **No se roba el foco.** Se guarda «Video visto» (HU-06). |
| **Video ya visto antes** | Reproductor normal | «✔ Video visto. Podés volver a verlo cuando quieras.» | Disponible desde el inicio |
| **Ya aprobado** | Normal | «✔ Aprobado. Tu mejor nota: 83 %» (ejemplo) | «Hacer el examen de nuevo» (secundario) |
| **Error: no carga el video** (CA5) | En el mismo marco 9:16: icono, «No pudimos cargar el video», «Puede que no tengas internet o que YouTube no responda.» (ejemplo), botones **«Probar de nuevo»** (primario) y **«Verlo en YouTube»** (secundario, se abre en pestaña nueva y lo avisa: «se abre en otra pestaña») | Aviso de error `role="alert"` | No disponible (ver decisión 4 del PO) |
| **Sin conexión** | Igual que error, más la franja global amarilla «Sin conexión a internet…». Al volver la conexión se reintenta solo y se avisa «Volvió la conexión.» | — | No disponible (salvo video ya visto) |
| **Se tarda demasiado** (más de 10 s sin reproductor listo) | Pasa a «Error: no carga» | — | — |

Detalles:
- El botón no disponible usa `aria-disabled` (ver §3.5) y **sigue enfocable**: un lector de pantalla lo anuncia como «Hacer el examen, no disponible» y lee la ayuda asociada con `aria-describedby`.
- «Terminó el video» se detecta con el reproductor de YouTube; el diseño asume que la app puede saberlo. Si YouTube no informara el final, el Dev lo comunica y se decide una alternativa (ver decisión 4).
- Móvil con la pantalla girada (horizontal): el video conserva su altura máxima y el texto se ve debajo; no se fuerza ninguna orientación.

---

## 7. Sprint 3 — Examen y resultado (HU-07, HU-08)

### 7.1 P5 — Examen (**PROPUESTA** `/laboratorios/:labId/examen`) — HU-07

**Modo concentración:** en el examen se oculta la navegación principal; queda una cabecera mínima con el nombre del laboratorio y **«Salir del examen»**. Se llega desde «Hacer el examen» (solo si el video está visto; si alguien entra por URL sin haberlo visto, se redirige al laboratorio con el aviso «Primero mirá el video»).

**Celular (375 px)**

```
┌─────────────────────────────┐
│ Examen: Editar una foto     │  ← cabecera 56 px
│                [ Salir ]    │    «Salir del examen» (44 px)
├─────────────────────────────┤
│ Pregunta 3 de 6             │  ← 16 px, negrita
│ [██████████░░░░░░░░░]       │  ← barra (HU-07-CA2)
│                             │
│ ¿Qué hay que pedirle a la   │  ← pregunta, h1 22–24 px (ejemplo)
│ IA primero para armar la    │
│ foto?                       │
│                             │
│ ┌─────────────────────────┐ │
│ │ ◯ El formato y el estilo│ │  ← opción, ≥ 56 px, 3 o 4 opciones
│ └─────────────────────────┘ │
│ ┌─────────────────────────┐ │
│ │ ◉ La iluminación        │ │  ← seleccionada: borde 3 px + fondo
│ └─────────────────────────┘ │    azul suave + check
│ ┌─────────────────────────┐ │
│ │ ◯ El nombre del archivo │ │
│ └─────────────────────────┘ │
│                             │
│ [ Siguiente ]               │  ← no disponible hasta elegir (CA3)
│ Elegí una respuesta para    │  ← ayuda visible mientras no hay elección
│ poder seguir.               │
│ [ ‹ Anterior ]              │  ← secundario (desde la pregunta 2)
└─────────────────────────────┘
```

- Última pregunta: el botón primario dice **«Ver mi resultado»** (en lugar de «Siguiente»).
- **Anterior:** permite revisar y cambiar respuestas ya dadas, conservándolas. **(PROPUESTA — decisión del PO, nº 5.)**
- **Sin corrección durante el examen:** no se dice si acertó hasta el final.
- No hay límite de tiempo.

**Escritorio:** columna única de 40 rem centrada; opciones de ancho completo de la columna; «Anterior» a la izquierda y «Siguiente» a la derecha en la misma fila. Teclado: las opciones son un grupo de botones de radio (flechas ↑↓ cambian la opción, `Espacio` selecciona, `Tab` va a «Siguiente»); `Enter` en «Siguiente» avanza. **No** se avanza automáticamente al elegir.

**Accesibilidad:** cada pregunta es un `<fieldset>` con `<legend>` = enunciado; progreso con `role="progressbar"` y texto «Pregunta 3 de 6»; al avanzar, el foco pasa al enunciado (`tabindex="-1"`) y se anuncia el número de pregunta; el orden de preguntas y opciones cambia en cada intento (HU-07-CA4) pero **dentro de un intento no cambia** al navegar con Anterior/Siguiente (para no desorientar). Alternativas de texto: el examen no usa imágenes; si el Contenidista agrega alguna, lleva texto alternativo.

**Salir a mitad (HU-07-CA5) — D2**

```
┌─────────────────────────────┐
│ ¿Querés salir del examen?   │  ← título del diálogo (ejemplo)
│ Si salís, vas a perder las  │
│ respuestas que diste.       │
│                             │
│ [ Seguir con el examen ]    │  ← primario, FOCO INICIAL (opción segura)
│ [ Salir y perder respuestas]│  ← destructivo
└─────────────────────────────┘
```

Se muestra al tocar «Salir», al intentar usar «atrás» del navegador (se intercepta con el enrutador) y, al cerrar o recargar la pestaña, con el aviso nativo del navegador. Ir a otra pantalla de la app sin pasar por el diálogo no es posible (la navegación principal está oculta).

**Estados:** cargando preguntas (esqueleto) · error de contenido (aviso + «Volver al laboratorio»; no se inicia un examen roto).

### 7.2 P6 — Resultado (**PROPUESTA** `/laboratorios/:labId/resultado`) — HU-08

**Propósito:** saber si aprobó, cuánto sacó y **aprender de cada error** con la respuesta correcta y la explicación. *No hay «minuto del video»: no aplica en videos de ~1 min (D-04 conf.); en su lugar el botón «Volver a ver el video» (HU-08-CA3).*

**Celular – aprobó (375 px)**

```
┌─────────────────────────────┐
│ Resultado: Editar una foto  │
├─────────────────────────────┤
│ ┌─────────────────────────┐ │
│ │ ✔ ¡Aprobaste!           │ │  ← aviso de éxito (icono + texto)
│ │       83 %              │ │  ← nota 48 px
│ │ 5 respuestas correctas  │ │
│ │ de 6                    │ │
│ │ Tu mejor nota: 83 %     │ │
│ └─────────────────────────┘ │
│                             │
│ Para repasar (1)            │  ← h2: solo las respuestas incorrectas
│ ┌─────────────────────────┐ │
│ │ Pregunta 4              │ │
│ │ ¿Qué es el «contexto»?  │ │  ← enunciado
│ │ ✖ Tu respuesta:         │ │  ← icono + rótulo (no solo color)
│ │   Una herramienta       │ │
│ │ ✔ Respuesta correcta:   │ │
│ │   La situación en la    │ │
│ │   que estás             │ │
│ │ Por qué: explicación    │ │  ← 2–3 líneas (ejemplo)
│ └─────────────────────────┘ │
│                             │
│ [ Volver a los laboratorios]│  ← primario
│ [ Hacer el examen de nuevo ]│  ← secundario (opcional)
└─────────────────────────────┘
```

**Celular – no aprobó**

```
│ ┌─────────────────────────┐ │
│ │ ✖ Todavía no aprobaste  │ │  ← aviso de aviso/ámbar, tono amable
│ │       50 %              │ │
│ │ 3 correctas de 6.       │ │
│ │ Para aprobar necesitás  │ │
│ │ 70 % (5 de 6).          │ │  ← muestra cuántas faltan
│ │ ¡Podés intentarlo de    │ │
│ │ nuevo, sin límite!      │ │
│ └─────────────────────────┘ │
│ Para repasar (3)  …tarjetas │
│ [ Intentar de nuevo ]       │  ← primario (HU-08-CA3)
│ [ Volver a ver el video ]   │  ← secundario → P4
```

**Variantes y reglas**
- **100 % (sin errores):** no hay lista; mensaje «¡Todas bien!» (ejemplo).
- **Aprobó y completó el nivel (3.er laboratorio):** arriba de la nota aparece el aviso de felicitación de nivel (HU-09-CA1) y el botón primario pasa a **«Obtener mi certificado»** (ver §9.1).
- **Aprobó y quedan laboratorios del nivel:** primario «Siguiente laboratorio» (si hay) o «Volver a los laboratorios».
- **Ya aprobado antes y ahora sacó menos:** sigue *Aprobado* y se conserva la mejor nota; el texto lo aclara («Tu mejor nota sigue siendo 83 %»).
- La nota se muestra como porcentaje **y** cantidad (5 de 6) para entenderla sin calcular.
- Al llegar, el foco va al título de resultado y se anuncia el resultado completo («Aprobaste. 83 por ciento. 5 de 6 correctas.»).

**Escritorio:** columna de 40 rem; la tarjeta de nota y los botones en la parte superior en 2 columnas (nota a la izquierda, botones a la derecha) y la lista «Para repasar» debajo en una columna.

**Estados:** error al guardar la nota (aviso «No pudimos guardar tu resultado en este navegador. Anotá tu nota si querés.», ejemplo) · sin resultado en memoria (redirección, §2).

---

## 8. Cómo se mantiene el avance durante el examen

Las respuestas viven solo en memoria durante el intento (no se guardan al recargar; lo avisa el diálogo D2). Solo se guarda al terminar: la mejor nota y «Aprobado» (HU-08-CA4).

---

## 9. Sprint 4 — Nivel completado y certificado (HU-09, HU-10, HU-11)

### 9.1 P7 — Nivel completado y certificado (**PROPUESTA** `/niveles/:n/certificado`)

Tres momentos en una sola pantalla, en orden vertical:

1. **Felicitación** (HU-09-CA1): aviso de éxito grande con icono de medalla: «¡Completaste el Nivel 1!» (ejemplo) y lista de los 3 laboratorios aprobados con su mejor nota.
2. **Datos para el certificado** (HU-10-CA1): formulario simple.
3. ~~Quiero más laboratorios~~ — descartado (D-16); para seguir, «Activar» del Nivel 2 (D-15).

**Celular (375 px)**

```
┌─────────────────────────────┐
│ ← Volver a los laboratorios │
│ ┌─────────────────────────┐ │
│ │ 🏅 ¡Completaste el      │ │
│ │ Nivel 1!                │ │
│ │ ✔ Editar una foto  83 % │ │
│ │ ✔ Animar una imagen 100%│ │
│ │ ✔ Escribir un prompt 83%│ │
│ └─────────────────────────┘ │
│                             │
│ Tu certificado              │  ← h2
│ Escribí tu nombre tal como  │
│ querés que aparezca.        │
│                             │
│ Nombre                      │  ← etiqueta visible
│ [__________________]        │  ← autocomplete="given-name"
│ Apellido                    │
│ [__________________]        │  ← autocomplete="family-name"
│                             │
│ Así va a quedar:            │
│ ┌─────────────────────────┐ │
│ │ CERTIFICADO             │ │  ← vista previa (horizontal, reducida),
│ │ a nombre de Ana Pérez   │ │    se actualiza al escribir; para lectores
│ │ Nivel 1 · 19 nov. 2026  │ │    de pantalla es texto real (§9.1.3)
│ └─────────────────────────┘ │
│ [ Ver más grande ]          │  ← en todos los anchos (§9.1.2, D-22)
│                             │
│ [ Descargar mi certificado ]│  ← primario (PDF)
│                             │
│ ──────────────────────────  │
│ ¿Querés seguir aprendiendo? │
│ [ Volver a los laboratorios ]│  ← secundario (D-16)
└─────────────────────────────┘
```

**Escritorio (≥ 1024 px):** dos columnas bajo la felicitación: formulario a la izquierda (1/3 del ancho) y vista previa del certificado a la derecha (2/3, ≈ 560–620 px, apaisada, con texto legible). «Volver a los laboratorios» debajo (D-16).

**Estados**
| Estado | Diseño |
|---|---|
| Campos vacíos | «Descargar» queda con `aria-disabled` y ayuda «Escribí tu nombre y apellido para seguir.»; al intentar activarlo se muestran los errores. |
| Error de campo | Mensaje con icono bajo el campo: «Falta tu nombre.» / «Falta tu apellido.»; foco al primer campo con error; resumen `role="alert"`. Se aceptan acentos, ñ, espacios y guiones; máximo 40 caracteres por campo (el contador no se muestra salvo que se llegue al límite). |
| Generando el PDF | Botón con «Preparando tu certificado…» y rueda de carga; `aria-busy`; el resto bloqueado. |
| Éxito | Aviso de éxito: «Listo. Tu certificado se descargó. Si no lo ves, buscalo en la carpeta Descargas.» + código del certificado visible + botón «Descargar de nuevo». |
| Error al crear el PDF | Aviso de error: «No pudimos crear el certificado. Probá de nuevo.» + «Probar de nuevo». |
| Volver más tarde (HU-10-CA4) | El nombre y el código se recuerdan (guardados en este navegador): el formulario aparece completo, con «Descargar de nuevo». Hay enlace «Cambiar mi nombre» (aprobado con ux v1; el código y la fecha no cambian). |
| Nivel no completado (HU-10-CA5) | Redirección a P3 con aviso. Ningún botón de descarga se muestra. |
| Certificado ya emitido, nivel ya no completado (D-20) | P7 **se abre** para volver a descargar, con los laboratorios aprobados (los que sigan aprobados). El catálogo (P3) **no muestra** el botón «Obtener/Ver mi certificado» porque el nivel no está completo. |

Nombre de archivo según HU-10-CA3. El diseño del certificado y de la vista previa está en §9.1.1 a §9.1.4.

#### 9.1.1 Composición del PDF (A4 apaisado, 297 × 210 mm) — D-17, D-18

Medidas en mm desde el borde superior izquierdo; tamaños de letra en pt. Fuente **Noto Sans** incrustada (Regular y Bold). Todo el texto va **centrado** salvo fecha y código. Fondo blanco (sin relleno de color: ahorra tinta y se imprime igual en blanco y negro).

| Elemento | Ubicación | Tamaño y estilo | Color |
|---|---|---|---|
| Marco exterior | rectángulo de 10 a 287 (x) y de 10 a 200 (y); línea de 1,2 mm | línea continua | `--color-primario` |
| Marco interior | de 14 a 283 y de 14 a 196; línea de 0,3 mm | línea continua fina | `--color-primario` |
| Logo + nombre | grupo centrado, base en y = 32 | símbolo ✦ (`sparkle`, vectorial, alto 10 mm) + «EnseñaIA» 22 pt Bold, 3 mm de separación | `--color-primario` |
| Título «Certificado de aprobación» | y = 56 | 34 pt Bold | `--color-texto` |
| «Se otorga a» | y = 72 | 14 pt Regular | `--color-texto-suave` |
| Nombre y apellido | y = 92 | **40 pt Bold**, ancho máx. 240 mm | `--color-texto` |
| Línea bajo el nombre | y = 97, 160 mm de largo, 0,5 mm | línea | `--color-primario` |
| Motivo con nivel | y = 110 (puede ocupar 2 líneas, interlineado 7 mm) | 16 pt Regular, ancho máx. 220 mm: `pdf.motivo`: «por haber completado el Nivel 1 de la capacitación en inteligencia artificial de EnseñaIA.» (seguido del subtítulo `pdf.laboratoriosTitulo`: «Laboratorios aprobados») | `--color-texto` |
| Lista de laboratorios | desde y = 125, un renglón cada 7 mm, centrada | 14 pt Regular, con «1.», «2.», «3.» (sin símbolos que Noto Sans pueda no tener) | `--color-texto` |
| Fecha | x = 30 (izquierda), base en y = 172 | **un solo renglón**, 12 pt, con el texto de `content/certificado.json` (`pdf.fecha`: «Fecha de emisión: 19 de noviembre de 2026»; la fecha en palabras) | `--color-texto` |
| Código | alineado a la derecha en x = 267, base en y = 172 | **un solo renglón**, 12 pt, con el texto de `pdf.codigo` («Código del certificado: EIA-N1-7K3M-Q9XD») | `--color-texto` |
| Pie | centrado, y = 190 | `pdf.pie`: «Este certificado lo emite EnseñaIA, la app para aprender inteligencia artificial paso a paso. No tiene validez oficial.» 11 pt Regular, hasta 2 renglones, ancho máx. 240 mm | `--color-texto-suave` |

Sin firma ni sello (D-18). Mínimo 10 pt en todo el documento.

**Textos del PDF:** salen de `content/certificado.json` (`pdf.*`), que es la fuente de verdad (D-19). Si algún texto de esta sección difiere, rige el JSON.

**Reglas para textos largos** (las aplica `buildCertificateLayout`, así vista previa y PDF coinciden):
- **Nombre:** si no entra en 240 mm a 40 pt, baja de a 2 pt hasta 28 pt; si todavía no entra, parte en dos renglones (nombre / apellido) a 32 pt y desplaza 12 mm hacia abajo el motivo y la lista.
- **Laboratorios:** hasta 5 renglones a 14 pt (hoy son 3); si un título es más largo que 220 mm, se parte en 2 renglones. Con más de 5 laboratorios (niveles futuros) la lista pasa a 12 pt en dos columnas.
- La fecha y el código nunca se cortan: la zona inferior (y ≥ 160) está reservada.

**Boceto (sin escala exacta)**

```
╔══════════════════════════════════════════════════════════╗  ← marco grueso (10 mm del borde)
║ ┌──────────────────────────────────────────────────────┐ ║  ← marco fino (14 mm)
║ │                                                      │ ║
║ │                    ✦ EnseñaIA                        │ ║  logo + nombre, azul
║ │                                                      │ ║
║ │             Certificado de aprobación                │ ║  34 pt
║ │                                                      │ ║
║ │                    Se otorga a                       │ ║  14 pt gris
║ │                                                      │ ║
║ │                  Ana Pérez Güemes                    │ ║  40 pt negrita
║ │              ──────────────────────                  │ ║
║ │  por haber completado el Nivel 1 de la capacitación  │ ║  16 pt
║ │    en inteligencia artificial de EnseñaIA.           │ ║
║ │              Laboratorios aprobados                  │ ║
║ │                                                      │ ║
║ │            1. Editar una foto con IA                 │ ║  14 pt
║ │            2. Animar una imagen                      │ ║
║ │            3. Escribir un buen prompt                │ ║
║ │                                                      │ ║
║ │  Fecha de emisión: 19 de nov. …   Código del cert.…  │ ║  12 pt, un renglón
║ │  (cada dato en su renglón, sin etiqueta aparte)      │ ║
║ │                                                      │ ║
║ │  Este certificado lo emite EnseñaIA, la app para …   │ ║  11 pt gris, 2 renglones
║ └──────────────────────────────────────────────────────┘ ║
╚══════════════════════════════════════════════════════════╝
```

**Colores e impresión:** solo `--color-texto` (#1F2937), `--color-texto-suave` (#4B5563) y `--color-primario` (#1D4ED8) sobre blanco, con los ratios de §3.1 (14,7:1, 7,6:1 y 6,7:1). El azul solo decora (marcos, línea, logo): en blanco y negro se ve gris oscuro y nada depende del color. El texto siempre es oscuro sobre blanco.

#### 9.1.2 Vista previa en pantalla

- Es la misma descripción que el PDF (`buildCertificateLayout`), dibujada en **SVG** (`src/features/certificate/CertificatePreview.tsx`) sobre una «hoja» blanca con proporción 297:210, borde `--color-borde-suave` y sombra de tarjeta. El SVG usa un sistema de coordenadas en mm (`viewBox` 297 × 210), de modo que escala con el ancho disponible y se ve igual que el PDF, solo reducida.
- Se actualiza al escribir. Mientras el nombre está vacío muestra «Tu nombre y apellido» en `--color-texto-suave` con línea punteada; el código se muestra como «Se asigna al descargar».
- Título encima: «Así va a quedar tu certificado» (h2/ayuda). Debajo, la nota: «Es una vista reducida. En el PDF se ve completo.»
- **Celular (375 px):** la hoja ocupa todo el ancho útil (343 px); el texto interno queda muy chico (≈ 6 a 16 px), por eso es una **ilustración de la composición**, no para leer. Debajo, el botón secundario **«Ver más grande»** abre la vista ampliada (diálogo con foco atrapado, «Cerrar» ≥ 44 px) con la hoja a **640 px de ancho como mínimo** dentro de un área con desplazamiento horizontal y vertical (`tabindex="0"`, etiqueta «Vista ampliada del certificado», D-21 b), donde el texto interno ya se lee (≥ 10 px reales; con zoom del navegador, más). La vista previa del formulario no tiene tamaño mínimo de texto: la información importante (nombre, nivel, laboratorios, fecha) está además en el formulario y en la felicitación en tipografía de 18 px.
- **Escritorio (≥ 1024 px):** dos columnas con formulario a 1/3 y hoja a 2/3 del ancho útil (la hoja ≈ 560–620 px; reemplaza los 40–44 rem de v1.1): se lee sin ampliar, pero el botón «Ver más grande» **también se muestra** (D-22 d), para que la función no dependa del mouse. Entre 768 y 1023 px: una columna, vista previa a ancho completo hasta 40 rem, centrada, con «Ver más grande».
- **Vista ampliada (D-22):** se abre con «Ver más grande» o con **doble clic sobre la vista previa** (cursor `zoom-in`), en cualquier ancho. En escritorio y tablet la hoja se ve **completa, al mayor tamaño que entra en la ventana** (ancho y alto), sin desplazamiento. En celular, donde eso la dejaría chica, rige el mínimo de 640 px con desplazamiento. Se cierra con **doble clic sobre la hoja ampliada** (cursor `zoom-out`), con «Cerrar» o con Esc; al cerrar, el foco vuelve a «Ver más grande». El doble clic es un atajo para mouse: toda la función está disponible con el botón y el teclado.
- Con zoom al 200 % (≈ 640 px CSS) rige el comportamiento de celular/tablet: sin desplazamiento horizontal de la página (el diálogo sí tiene su propio desplazamiento).

#### 9.1.3 Accesibilidad de la vista previa

- **D-20 (v1.2):** la hoja de la vista previa lleva **`aria-hidden="true"`** completa (es una ilustración visual del PDF). Los lectores de pantalla leen en su lugar la lista **«Se va a incluir»** (HU-10-CA7): tu nombre, el nivel, los laboratorios aprobados, la fecha y un código único (texto de `formulario.vistaPrevia.seIncluye`), visible bajo la vista previa. Esto reemplaza lo de v1.1 (texto real leído por el lector).
- La hoja no se enfoca, no tiene encabezados (`h1`–`h6`) ni lista accesible; se dibuja en SVG con texto, pero oculta a la tecnología asistiva. «Ver más grande» y su diálogo sí son accesibles; el doble clic sobre la hoja es solo un atajo de mouse y no reemplaza al botón ni a Esc.
- No usa `aria-live`: leer cada letra mientras se escribe sería molesto. Al enviar con error o al terminar la descarga rigen los avisos del §9.1.
- No se puede enfocar ni tiene acciones (el foco solo pasa por «Ver más grande» y el diálogo). El texto no se corta ni se achica por debajo del PDF; si el contenido no entra, la hoja crece hacia abajo antes que cortar (la vista previa respeta las reglas de textos largos de §9.1.1).
- Contraste: los de §9.1.1; los tamaños mínimos de 16 px de la app no aplican al interior de la hoja porque representa un documento impreso (se compensa con «Ver más grande» y con los datos en el formulario).
- Se **mantiene** la lista «Se va a incluir» de v1 (D-20): es lo que leen los lectores de pantalla y evita leer el certificado dos veces.

#### 9.1.4 Marcado de «completado» en el catálogo (P3)

Cuando el nivel tiene sus 3 laboratorios aprobados:
- El título del nivel (`h2`) lleva la insignia **«Completado»** con icono de verificación (`--color-exito` sobre `--color-exito-fondo`; texto + icono, nunca solo color), a la derecha en escritorio y debajo del título en celular.
- La barra muestra «3 de 3 aprobados», llena, con el mismo texto (HU-06-CA2).
- Debajo, un aviso de éxito con el texto «¡Completaste el Nivel 1!» y el botón **primario «Obtener mi certificado»** (ancho completo en celular, ancho automático ≥ 44 px de alto en escritorio) que va a `/niveles/1/certificado`. Sin botón secundario (D-16).
- Si el certificado ya se descargó, el botón primario pasa a **«Ver mi certificado»** y el aviso agrega «Certificado descargado» con el código en texto (el código sigue siendo el mismo, HU-10-CA4).
- Si el nivel no está completo, el botón no existe (no hay botón deshabilitado ni se insinúa), coherente con HU-10-CA5.
- Los textos finales los define el Contenidista; el nombre accesible del botón es su texto visible.

### 9.2 «Quiero más laboratorios» (HU-11) — DESCARTADO (D-16, 2026-11-20): se reemplaza por «Activar» (D-15). Se conserva como referencia.

| Situación | Qué ve |
|---|---|
| **Hay un nivel siguiente con contenido** | Al tocar: aviso de éxito «Se desbloqueó el Nivel 2.» + botón «Ir a los laboratorios». En el catálogo el Nivel 2 pasa de *Bloqueado* a abierto. |
| **No hay contenido todavía** (caso del MVP) | Aviso informativo «Estamos preparando nuevos laboratorios. Anotamos tu pedido.» (HU-11-CA3). El botón cambia a «✔ Pedido anotado» (no disponible, con texto) y no se puede enviar dos veces. El pedido queda guardado localmente; se informa en lenguaje simple que solo queda en este navegador. |

Aparece en dos lugares: P7 (al completar) y en el encabezado del Nivel 1 completado en P3.

---

## 10. Sprint 5 — Calidad (HU-12, HU-13) y publicación (HU-14)

- **HU-12 (proceso del equipo):** sin pantalla nueva. Requisito de diseño: el catálogo (P3) y el laboratorio (P4) deben **verse bien con cualquier título, descripción y cantidad de preguntas** (títulos de hasta 2–3 líneas, descripciones de hasta ~200 caracteres, 5–8 preguntas, 3–4 opciones, enunciados de hasta ~200 caracteres) sin cambiar el diseño. Se probará con el 4.º laboratorio.
- **HU-13:** auditoría final de la §11 sobre todas las pantallas, con zoom 200 %, solo teclado, lector de pantalla (NVDA en Windows) y axe.
- **HU-14:** si el PO aprueba publicar, el diseño no cambia. Recordar que el video incrustado requiere internet y que YouTube puede mostrar su propio aviso de cookies/privacidad dentro del reproductor.

---

## 11. Checklist de accesibilidad (WCAG 2.1 AA) — HU-13

| # | Requisito | Cómo se cumple en el diseño | Verifica |
|---|---|---|---|
| A1 | Texto base ≥ 16 px (CA1) | Base 18 px, mínimo 16 px en ayudas e insignias; unidades `rem`. | Tester (inspección + axe) |
| A2 | Zoom 200 % sin pérdida (CA1; 1.4.4) | Diseño fluido; a 640 px CSS se ve la versión celular/tablet; sin alturas fijas en texto. | Manual |
| A3 | Reflujo a 320 px sin scroll horizontal (1.4.10) | 1 columna, `overflow-wrap: anywhere`, imágenes y video `max-width: 100%`. | Playwright 320 px |
| A4 | Espaciado de texto ajustable (1.4.12) | Sin contenedores de alto fijo con texto; interlineado 1,6. | Manual |
| A5 | Contraste AA (CA2; 1.4.3, 1.4.11) | Paleta §3.1 (texto ≥ 4,5:1, controles y foco ≥ 3:1). | axe |
| A6 | No depender del color (1.4.1) | Icono + texto en estados; enlaces subrayados; selección con borde grueso + check. | Manual |
| A7 | Áreas táctiles ≥ 44 × 44 px (CA3) | Botones 52 px, pestañas 64 px, opciones 56 px, enlaces con padding a 44 px; separación ≥ 12 px. | Playwright (medidas) |
| A8 | Todo con teclado (CA4; 2.1.1) | Controles nativos (`a`, `button`, `input`); orden de foco = orden visual; sin trampas (salvo diálogos con salida `Esc`). | Manual |
| A9 | Foco visible (2.4.7) | Anillo de 3 px azul con desplazamiento, en todos los elementos; nunca `outline: none`. | Manual + axe |
| A10 | Saltar bloques (2.4.1) | «Saltar al contenido» + marcas `header/nav/main/footer`. | axe |
| A11 | Título de página y encabezados (2.4.2, 2.4.6) | `document.title` único por pantalla; un `<h1>` por pantalla; jerarquía h1→h2→h3 sin saltos. | axe |
| A12 | Cambio de pantalla anunciado | Foco al `<h1>` al navegar; regiones `aria-live` para contador de sección, estado del video, errores. | Lector de pantalla |
| A13 | Etiquetas y nombres (4.1.2, 3.3.2) | Campos con `<label>` visible; botones con nombre; iconos `aria-hidden`; enlaces con texto descriptivo (no «clic aquí»). | axe |
| A14 | Errores claros (3.3.1, 3.3.3) | Mensaje en texto bajo el campo, `aria-describedby`, `aria-invalid`, resumen con `role="alert"`. | Manual |
| A15 | Exámenes accesibles | `fieldset`+`legend`, radios nativos, progreso con `role="progressbar"` y texto. | axe + manual |
| A16 | Sin límites de tiempo ni movimiento automático (2.2.1, 2.2.2) | Sin temporizadores; avisos no desaparecen solos; video sin autoplay; sin carruseles. | Manual |
| A17 | Respeto de `prefers-reduced-motion` | Transiciones y desplazamientos suaves se anulan. | Manual |
| A18 | Video | Iframe con `title`; subtítulos por el reproductor si existen (CA3); alternativa si no carga (CA5); el contenido esencial del laboratorio (objetivo) también está en texto. | Manual |
| A19 | Idioma (3.1.1) | `<html lang="es">`; fragmentos en otro idioma (nombres de herramientas) no requieren cambio salvo frases completas. | axe |
| A20 | Orientación y reflujo | Funciona en vertical y horizontal; no se bloquea la orientación. | Manual |
| A21 | Consistencia (3.2.3, 3.2.4) | Navegación y botones en el mismo lugar y con los mismos nombres en todas las pantallas. | Manual |
| A22 | Diálogos | Foco atrapado, `Esc`, foco devuelto, opción segura enfocada primero. | Manual |
| A23 | Auditoría automática (CA5) | axe / Lighthouse en cada pantalla, sin errores críticos. | Tester |

---

## 12. Decisiones de diseño para que apruebe el PO

1. **Navegación inferior en celular** (3 pestañas: Inicio, Introducción, Laboratorios) y superior en escritorio; en el examen se reemplaza por «Salir del examen».
2. **Bienvenida:** las 2 opciones van **arriba** y la descripción larga debajo (se pide al Contenidista apuntar a 150–300 palabras; 1000 es el tope).
3. **Introducción:** una sección por vista, con contador «2 de 5», barra y URL propia por sección; índice lateral solo en escritorio.
4. **Video no carga o no informa el final (D-06 / HU-05-CA5):** propuesta de salida = botones «Probar de nuevo» y «Verlo en YouTube». Si no hay forma de saber que se vio, el examen queda bloqueado. **Pregunta al PO:** ¿se ofrece además un botón «Ya lo vi» (confirmación por palabra) para que nadie quede trabado sin internet o con un bloqueo del reproductor? Recomendación UX: sí, solo visible tras un error de carga.
5. **Examen:** permitir «Anterior» para revisar respuestas; sin corrección hasta el final; sin límite de tiempo.
6. **Laboratorios en orden recomendado pero no obligatorio** (cualquiera se abre en cualquier momento).
7. **Resultado:** solo se listan las respuestas incorrectas (con tu respuesta, la correcta y la explicación); no se guarda el detalle al recargar (solo la mejor nota y «Aprobado»).
8. **Certificado:** pedir **nombre y apellido en dos campos**; guardar nombre y código en el navegador para re-descargar con los mismos datos.
9. ~~**«Quiero más laboratorios»:**~~ (descartado, D-16) en el MVP muestra «Estamos preparando nuevos laboratorios» y marca el pedido como anotado (solo local).
10. **Rutas adicionales propuestas** (a confirmar con la Arquitecta): `/introduccion/:seccion`, `/laboratorios/:labId/examen`, `/laboratorios/:labId/resultado`, `/niveles/:n/certificado`, y pantalla de error inesperado.
11. **Tamaño de texto base 18 px** (por encima del mínimo de 16 px pedido) por el público mayor.

## 13. Puntos para informar al Director (posibles ajustes de requisitos)

- **HU-08-CA2:** el «minuto del video» no aplica (D-04 conf.); el diseño usa «Volver a ver el video». Conviene ajustar la redacción del criterio.
- **HU-05-CA2 y CA3:** reproducir/pausar/volumen/pantalla completa/subtítulos los provee el reproductor de YouTube; la app no los controla. Los subtítulos dependen de que el video los tenga. Conviene reformular los criterios para que el Tester sepa qué verificar.
- **HU-05-CA4:** detectar el final del video depende de lo que informe YouTube; si falla, ver decisión 4. Los Shorts pueden repetirse en bucle en algunos contextos; lo resuelve el Dev Web.
- **HU-06-CA2 / HU-09:** el criterio no define si el orden de laboratorios es obligatorio (se asumió que no; decisión 6).
- **Privacidad:** el reproductor incrustado de YouTube puede cargar contenido de terceros; la Arquitecta evalúa el modo de privacidad ampliada de YouTube.
- **Contenido:** los títulos de laboratorio de los ejemplos son ilustrativos; los nombres de herramientas de terceros (Gemini, Meta IA, ChatGPT) vienen de los resúmenes del PO.

## 14. Cambios de la versión 1.1 (2026-11-20, Sprint 4)

- **§9.1.1:** diseño del certificado PDF (A4 apaisado, medidas en mm, marco, logo ✦ + «EnseñaIA» según D-17, sin firma según D-18, boceto, colores aptos para blanco y negro, reglas de textos largos).
- **§9.1.2 y §9.1.3:** vista previa con texto real, adaptación a celular (con «Ver más grande») y escritorio. La vista previa **ya no es `aria-hidden`** y se quita la lista «Se va a incluir» (cambia el boceto de celular de §9.1).
- **§9.1.4:** marcado de nivel completado y botón «Obtener mi certificado» en P3; nuevo texto «Ver mi certificado» si ya se descargó.
- **§9.1:** se quita la marca (PROPUESTA) de «Cambiar mi nombre».
- **Para aprobar con el PO:** botón «Ver más grande» en celular; botón «Ver mi certificado» tras la primera descarga; título del certificado (texto final: Contenidista).

## 15. Cambios de la versión 1.2 (2026-11-23, Sprint 4, D-20)

- **§9.1.3:** la vista previa vuelve a ser `aria-hidden`; los lectores de pantalla leen la lista «Se va a incluir» (HU-10-CA7). Se quita la indicación contraria de v1.1 (y la de §14 sobre este punto queda reemplazada).
- **§9.1 y §9.1.2:** en ≥ 1024 px, formulario 1/3 y hoja 2/3 (≈ 560–620 px), en lugar de 40–44 rem.
- **§9.1 (estados):** certificado ya emitido con el nivel no completado: P7 se abre para volver a descargar; el catálogo no muestra el botón.
- **§9.1.1:** título «Certificado de aprobación»; fecha y código en un renglón cada uno, con el texto de `content/certificado.json`.

## 16. Cambios de la versión 1.3 (2026-11-23, Sprint 4, D-22)

- **§9.1.2:** doble clic sobre la vista previa abre la vista ampliada en cualquier ancho (cursor `zoom-in`); en la ampliada la hoja se ve completa al mayor tamaño que entra en la ventana, sin desplazamiento (en celular, mínimo 640 px con desplazamiento, D-21 b; cursor `zoom-out`); doble clic sobre la hoja, «Cerrar» o Esc la cierran y el foco vuelve a «Ver más grande». El botón «Ver más grande» se muestra también en escritorio (≥ 1024 px).
- **§9.1 (boceto) y §9.1.3:** se ajustan la nota del botón y la mención al doble clic como atajo de mouse.
- **§9.1.2 y §9.1.3:** corrección: la hoja se dibuja en **SVG** (coordenadas en mm), no con HTML ni medidas `cqw`.

## 17. Cambios de la versión 1.4 (2026-11-23, Sprint 5, D-23)

- **§18:** revisión de accesibilidad y celular (HU-13) con lista de problemas para Dev Web.
- **§19:** vista ampliada del certificado sin textos visibles y «Cerrar» abajo a la derecha (OBS-S4-06); hoja sin blanco de más en celular (OBS-S4-05); foco al `<h1>` también al entrar por dirección (OBS-S4-03). **Reemplaza** lo de §9.1.2 sobre el encabezado de la vista ampliada, y lo de §4.1 y de `useFocusOnRouteChange` sobre «no mover el foco en la primera carga».
- **§20:** avisos del lanzador sin consola (HU-19): ventana «Preparando», avisos de error, menú del ícono junto al reloj e ícono.

---

## 18. Revisión de accesibilidad y celular (HU-13) — Sprint 5

**Cómo se hizo:** lectura del código de `src/` (CSS Modules, componentes, hooks) y de las capturas de los Sprints 1 a 4 (375 y 1280 px). **No se ejecutó la app ni axe**: lo que sigue se deduce del código y las capturas; el Tester lo confirma con axe, zoom 200 % y teclado. Valores revisados: texto ≥ 16 px (todos los `font-size` usan `--texto-chico` 16 px o más: **sin hallazgos**), contraste (los pares de §3.1 se respetan, sin colores sueltos: **sin hallazgos**), áreas táctiles, foco visible global (`:focus-visible` en `global.css`, sin `outline: none`: **sin hallazgos**).

### 18.1 Resultado por pantalla

| Pantalla | Resultado |
|---|---|
| P1 Bienvenida | Sin problemas encontrados (tarjetas ≥ 96 px, texto ≥ 16 px, 375 px sin desplazamiento). Solo aplica A-1 y A-2. |
| P2 Introducción | Sin problemas encontrados (botones 52 px, índice de 44 px, solo desde 1024 px). Aplica A-1 y A-2. |
| P3 Catálogo | Sin problemas encontrados (tarjeta entera = enlace; insignias 16 px; «Reiniciar» 52 px). Aplica A-1 y A-2. |
| P4 Laboratorio | **Problema A-3** (video diminuto con poca altura o zoom). Aplica A-1 y A-2. |
| P5 Examen | Sin problemas encontrados (opciones ≥ 56 px, toda la tarjeta clicable, foco con `:has`, «Salir» 44 px). Aplica A-1. |
| P6 Resultado | Sin problemas encontrados (texto ≥ 16 px, ícono + texto). Aplica A-1. |
| P7 Certificado | **Problema A-4** (vista ampliada en celular; ver §19). Formulario sin problemas (campos 44 px+, etiqueta visible, error con ícono). |
| P8 / P9 | Sin problemas encontrados. Aplica A-1. |
| Diálogos D1, D2 | **Problema A-5** (leve). |
| Marco (cabecera, navegación, pie) | **Problema A-2** (foco oculto bajo la barra inferior). |

### 18.2 Lista de problemas para Dev Web (en orden de prioridad)

| Id | Pantalla | Qué pasa | Qué debería pasar | Archivo probable | Prioridad |
|---|---|---|---|---|---|
| A-1 | Todas (entrada por dirección o recarga) | El foco no va al `<h1>` en la primera carga: `useFocusOnRouteChange` lo evita a propósito (entrada con clave `default`). | OBS-S4-03: también en la primera carga el foco va al `<h1>` (§19.3). | `src/hooks/useFocusOnRouteChange.ts` (+ su test) | Media |
| A-2 | Todas, en celular (< 768 px) | La barra inferior es fija (64 px). Al tabular, el navegador puede dejar el botón o enlace enfocado **tapado por la barra** (sobre todo con zoom 200 %, donde queda poca altura). | Ningún elemento enfocado queda tapado: `html { scroll-padding-bottom: calc(var(--nav-inferior-alto) + var(--esp-4)); }` solo en < 768 px. | `src/styles/global.css` | Media |
| A-3 | P4 Laboratorio | El marco del video usa `width: min(100%, calc(75svh * 9 / 16))`; en ≥ 768 px, `calc((100svh - 180px) * 9 / 16)`. Con ventana baja o zoom 125–150 % en escritorio (ej. 480 px CSS de alto) el video queda de ≈ 170 px de ancho: los controles de YouTube se vuelven inusables. | Ancho mínimo de **240 px** (la página se desplaza en vertical si no entra): `width: min(100%, max(240px, calc(75svh * 9 / 16)))` y la misma idea con `max(240px, …)` en ≥ 768 px. | `src/features/video/VideoPlayer.module.css` | Alta |
| A-4 | P7, vista ampliada, celular | Blanco de más arriba y abajo de la hoja; encabezado visible (OBS-S4-05/06). | Ver §19.1 y §19.2. | `CertificatePage.module.css`, `CertificateZoomDialog.tsx` | Alta (pedido del PO) |
| A-5 | Diálogos (D1, D2, vista ampliada) | Con el diálogo abierto, la página de atrás se puede desplazar con la rueda o el dedo; en celular el fondo se «mueve» detrás. | Mientras hay un diálogo abierto, `document.body` sin desplazamiento (`overflow: hidden`), y se restaura al cerrar. | `src/hooks/useModalFocus.ts` | Baja |

**Notas para el Tester (verificar, no son hallazgos confirmados):** (a) 320 px sin desplazamiento horizontal en las 9 pantallas; (b) con zoom 200 % en 1280 px (≈ 640 px CSS) el diseño es el de celular, la barra inferior no tapa el contenido final (el `padding-bottom` de `AppLayout` ya lo prevé); (c) tabulación completa de cada pantalla en el orden visual, y `Esc` en los 3 diálogos; (d) NVDA anuncia el `<h1>` al cargar y al navegar; (e) en P7, con el nombre largo, la hoja no corta texto.

**Aceptado sin cambio (no es un problema):** texto interno de la hoja de vista previa chico en celular (D-21 b; se compensa con «Ver más grande» y el formulario); botón «Cerrar» de 52 px.

---

## 19. Vista ampliada del certificado y foco inicial — Sprint 5

### 19.1 OBS-S4-06 — Vista ampliada sin textos de arriba y «Cerrar» abajo a la derecha

**Cambios (reemplazan el encabezado de §9.1.2):**
- **No se ven** el título «Vista ampliada del certificado» ni el texto «Se va a incluir…». Siguen en el DOM **solo para lectores de pantalla** (D-20): el título como `<h2 class="visually-hidden">` enlazado con `aria-labelledby`, y el texto con `class="visually-hidden"` enlazado con `aria-describedby`. No se quitan del marcado: sin ellos el diálogo quedaría sin nombre.
- Orden y diseño del diálogo: **1.** zona de la hoja (ocupa todo el espacio disponible), **2.** pie con el botón **«Cerrar»** alineado **a la derecha** (secundario, 52 px de alto, ancho automático, mínimo 120 px). El diálogo ya no tiene fila de encabezado.
- Foco inicial: en «Cerrar» (opción segura; se mantiene). Orden de Tab: zona desplazable (si existe desplazamiento) → «Cerrar». `Esc` y doble clic sobre la hoja siguen cerrando.

```
Escritorio (≥ 768 px)                      Celular (375 px)
┌──────────────────────────────────┐       ┌─────────────────────────┐
│ ┌──────────────────────────────┐ │       │ ┌─────────────────────┐ │
│ │      hoja completa,          │ │       │ │hoja 640 px, arriba  │ │ ← desplaza de costado
│ │      centrada                │ │       │ │a la izquierda…      │ │
│ │                              │ │       │ └─────────────────────┘ │ ← sin blanco debajo
│ └──────────────────────────────┘ │       │              [ Cerrar ] │
│                      [ Cerrar ]  │       └─────────────────────────┘
└──────────────────────────────────┘
```

Esquema CSS sugerido: `.zoomDialog { grid-template-rows: minmax(0, 1fr) auto; }`, `.zoomFooter { display: flex; justify-content: flex-end; }`.

### 19.2 OBS-S4-05 — Celular: hoja alineada arriba, sin blanco de más

**Causa (vista en la captura `sprint-04/capturas/certificado-ver-mas-grande-375.png`):** el diálogo tiene el alto de toda la pantalla (`100dvh`) y la hoja se centra con `margin: auto`, por eso queda muy lejos del borde superior.

**Diseño (solo < 768 px):**
- El diálogo toma el **alto de su contenido** (hoja + «Cerrar»), con `max-height: calc(100dvh - 32px)`; ya no tiene alto fijo, y va **arriba** de la pantalla (`.zoomBackdrop { align-items: start }` en celular).
- La hoja mide 640 px de ancho (alto ≈ 452 px), **pegada arriba a la izquierda** del área desplazable (`margin: 0`), sin centrar. En esa área ya no se usa `container-type: size` (con alto automático colapsaría): se usa `width: 640px`.
- En celular horizontal (alto ≈ 375 px) el área se desplaza en vertical y horizontal; «Cerrar» queda visible abajo.
- En ≥ 768 px no cambia: hoja completa al mayor tamaño, centrada (D-22).

### 19.3 OBS-S4-03 — Foco al título al entrar por dirección

- Al cargar cualquier pantalla (por dirección escrita, favorito o recarga), el foco va al `<h1>` (con `preventScroll`), igual que al navegar dentro de la app. Se quita la excepción de la primera carga de §4.1.
- Efecto aceptado: el primer `Tab` ya no llega a «Saltar al contenido» sino al primer control **después del título**; con `Mayús + Tab` se llega a «Saltar al contenido» y a la navegación. Es el mismo comportamiento que al navegar.
- El `<h1>` no es un control: no se le dibuja anillo de foco (`h1:focus { outline: none; }`, solo `h1[tabindex="-1"]`); los controles siguen con anillo visible. Lo anuncia el lector de pantalla.
- En el examen el foco ya va al enunciado (`QuestionView`): sin cambio.

---

## 20. Avisos del lanzador sin consola (HU-19) — Sprint 5

Estas piezas son de **Windows** (no de la app web): las muestra un script de PowerShell con ventanas y avisos nativos de Windows. Reglas comunes: español, frases cortas, sin términos técnicos ni códigos en pantalla (el detalle técnico va a un archivo de registro, no al aviso), tamaño de letra del sistema (Segoe UI 12 pt como mínimo), todo operable con teclado, y nada que desaparezca solo salvo el globo informativo del ícono. **Los textos son propuesta; los ajusta la Contenidista.**

### 20.1 Ventana «Preparando EnseñaIA…»

Solo se muestra cuando hay trabajo largo (**primera instalación** o actualización de componentes). En un arranque normal no hay ventana: el navegador se abre en pocos segundos.

```
┌──────────────────────────────────────────┐
│ EnseñaIA                                 │  ← título de la ventana (sin botón de cerrar)
├──────────────────────────────────────────┤
│  ✦  Preparando EnseñaIA…                 │  ← 14 pt, negrita
│                                          │
│  La primera vez puede tardar unos        │  ← 12 pt
│  minutos. No hace falta que hagas nada.  │
│                                          │
│  [▓▓▓▓▓░░░░░░░░░]  (barra que se mueve)  │  ← barra continua, sin porcentaje
└──────────────────────────────────────────┘
```

- Tamaño ≈ 440 × 190 px, centrada, siempre al frente, sin botones (no se puede cancelar a mitad: evita dejar la instalación a medias). Se cierra sola al abrir el navegador.
- Fondo blanco, texto `#1F2937` (14,7:1); ícono ✦ azul `#1D4ED8`.
- Para lectores de pantalla: la ventana lleva nombre «EnseñaIA» y el texto como descripción.
- Si pasan más de 10 minutos: mismo aviso, con una línea más: «Está tardando más de lo normal. Si ya pasó mucho tiempo, cerrá y probá de nuevo.» (propuesta; con la opción «Cerrar»).
- Textos: `preparando.titulo` «Preparando EnseñaIA…», `preparando.detalle` «La primera vez puede tardar unos minutos. No hace falta que hagas nada.».

### 20.2 Avisos de error

Ventana de mensaje de Windows, con título «EnseñaIA», ícono de error o de pregunta, un solo párrafo corto y qué hacer. Botón por defecto = el seguro («Aceptar» o «No»). Enter y Esc funcionan.

| Caso | Tipo | Texto propuesto | Botones |
|---|---|---|---|
| **Falta Node.js** | Pregunta | «Falta instalar un programa gratuito (Node.js) para abrir EnseñaIA. Se instala una sola vez. ¿Querés abrir la página de descarga? Cuando termines de instalarlo, hacé doble clic de nuevo en el ícono de EnseñaIA.» | «Sí» (abre la página) · «No» |
| **Sin internet en la primera instalación** | Error | «La primera vez, EnseñaIA necesita internet para prepararse. Conectate a internet y hacé doble clic de nuevo en el ícono de EnseñaIA.» | «Aceptar» |
| **Error al preparar** | Error | «No pudimos preparar EnseñaIA. Cerrá este aviso y probá de nuevo. Si sigue pasando, abrí «iniciar_app.bat»: muestra más detalles que le servirán a quien te ayude.» | «Aceptar» |
| **No se pudo abrir (lugar ocupado por otro programa)** — propuesta adicional | Error | «EnseñaIA no pudo abrirse porque otro programa está usando su lugar. Reiniciá la computadora o pedí ayuda.» | «Aceptar» |

Notas: el detalle técnico (qué falló) se guarda en un archivo de registro y no se muestra. Si la app **ya estaba abierta**, no hay aviso de error: solo se abre el navegador (HU-19).

### 20.3 Ícono junto al reloj (área de notificación)

- **Ícono:** el logo ✦ (§20.4), con la pista (tooltip) «EnseñaIA».
- **Menú** (clic derecho o clic izquierdo), en este orden:

```
┌────────────────────┐
│ Abrir EnseñaIA     │  ← en negrita (acción principal); doble clic al ícono hace lo mismo
├────────────────────┤
│ Cerrar EnseñaIA    │
└────────────────────┘
```

- **«Abrir EnseñaIA»:** abre la app en el navegador (si ya hay una pestaña, abre otra).
- **«Cerrar EnseñaIA»:** detiene la app y quita el ícono. Sin pregunta de confirmación (no se pierde nada: el avance está guardado en el navegador). Muestra un globo breve: «EnseñaIA se cerró. Para usarla de nuevo, hacé doble clic en el ícono del escritorio.» (Si había una pestaña abierta, deja de funcionar: el globo ayuda a entenderlo.)
- **Al abrirse la app:** globo único «EnseñaIA está lista. Podés cerrarla desde el ícono junto al reloj.» (que enseña dónde está; no se repite en cada «Abrir»).
- Windows puede esconder el ícono dentro de la flecha «^» de la barra de tareas: el manual de uso (Contenidista) debe explicarlo con una captura.

### 20.4 Ícono del acceso directo y del ícono junto al reloj

- **Imagen:** el logo de D-17: símbolo ✦ de cuatro puntas, **blanco**, sobre un **cuadrado de esquinas redondeadas azul `#1D4ED8`** (el mismo trazo vectorial de `src/features/certificate/logoShape.ts`; relación 1:1). Sin texto dentro del ícono (no se lee en 16 px).
- **Archivo `.ico` con tamaños 16, 24, 32, 48, 64 y 256 px.** En 16 y 24 px el ✦ se simplifica y engorda un poco para que se vea nítido; el cuadrado ocupa casi todo el lienzo (margen de 1 px en 16 px).
- Contraste: blanco sobre azul 6,7:1; se ve bien sobre fondos de escritorio claros y oscuros y sobre la barra de tareas oscura (el azul se distingue del negro).
- **Nombre del acceso directo:** «EnseñaIA» (sin «.bat» ni «.lnk» visibles).
- Dónde queda: archivo `.ico` en el repositorio, por ejemplo `public/` o `scripts/` (lo define DevOps/Arquitecta); lo genera quien tenga la herramienta: UX/UI entrega la especificación, **no el archivo** (no escribe código ni binarios).

### 20.5 Para decidir (PO)

1. **Cerrar sin confirmar** (propuesta) o con pregunta «¿Cerrar EnseñaIA?» Recomendación UX: sin pregunta + globo informativo.
2. **Globo «EnseñaIA está lista…» la primera vez**: sí (recomendado, enseña dónde está el ícono).
3. **Dirección fija de la app (puerto):** el avance se guarda **por dirección** en el navegador. Si el lanzador cambiara de puerto entre usos, la persona **perdería su avance y su certificado**. Debe usarse siempre el mismo puerto (hoy el de `iniciar_app.bat`) y avisar «lugar ocupado» (§20.2) si no está libre. **Para DevOps/Director, no solo para el PO.**
