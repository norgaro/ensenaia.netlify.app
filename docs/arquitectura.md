# Arquitectura — EnseñaIA (MVP, HU-01 a HU-13)

> **Versión 1** · 2026-11-19 · Autora: Arquitecta · Estado: **APROBADO por el PO el 2026-11-19** (D-13 responde P-1: reiniciar borra el certificado).
> Base: `docs/proyecto.md`, `docs/backlog.md`, `docs/decisiones.md` (D-01 a D-10, D-03 rev., D-04 conf.), `docs/ux.md` v1, `content/transcripciones/`, `content/borradores/sprint-01-textos.md`.
> Este documento no contiene código de la app: los esquemas en TS son **pseudocódigo de referencia** para Dev Web y Contenidista.

---

## 1. Visión técnica en una línea

Aplicación de una sola página (SPA) estática: React 18 + TypeScript estricto + Vite, sin servidor. Todo el contenido vive en archivos JSON de `content/`, validados con Zod al compilar y al arrancar. El progreso se guarda en `localStorage`. Los videos son YouTube Shorts incrustados (modo de privacidad ampliada). El certificado PDF se arma en el navegador con jsPDF.

```
content/*.json ──(Vite los empaqueta)──► src/content (Zod valida) ──► pantallas (React Router)
                                                                         │
                     localStorage ◄── src/progress (modelo versionado) ◄─┤
                     YouTube IFrame API ◄── src/features/video ◄─────────┤
                     jsPDF (carga diferida) ◄── src/features/certificate ◄┘
```

---

## 2. Estructura de carpetas

```
Proyecto_AppWeb_enseñaIA/
├─ content/                         ← TODO texto visible y todo el contenido (lo edita el Contenidista)
│  ├─ interfaz.json                 ← textos comunes y de pantallas sin contenido propio (comun.*, estado.*,
│  │                                   laboratorios.*, noEncontrada.*, errorInesperado.*, examen.*, resultado.*…)
│  ├─ bienvenida.json               ← HU-01 (bienvenida.*)
│  ├─ introduccion.json             ← HU-02 (introduccion.*: rótulos de la pantalla + secciones)
│  ├─ niveles.json                  ← nombre y textos de cada nivel (HU-04, HU-09, HU-11)
│  ├─ certificado.json              ← textos del PDF y del formulario (HU-10)
│  ├─ laboratorios/                 ← UN archivo por laboratorio (video + objetivo + examen)
│  │  ├─ lab-01-editar-foto-con-ia.json
│  │  ├─ lab-02-animar-imagen-con-ia.json
│  │  └─ lab-03-escribir-un-buen-prompt.json
│  ├─ transcripciones/              ← insumo del PO (resúmenes .md). La app NO lo carga.
│  └─ borradores/                   ← borradores del Contenidista. La app NO lo carga.
├─ public/
│  ├─ favicon.svg
│  └─ (img/ logo opcional del certificado, D-07)
├─ scripts/
│  └─ validate-content.ts           ← validador de contenido por línea de comandos (HU-12-CA3)
├─ src/
│  ├─ main.tsx                      ← arranque: valida contenido, crea el router, monta la app
│  ├─ app/
│  │  ├─ router.tsx                 ← definición de rutas (§3)
│  │  ├─ AppLayout.tsx              ← cabecera, navegación, <main>, pie, foco al cambiar de pantalla
│  │  ├─ ExamLayout.tsx             ← "modo concentración" (sin navegación principal)
│  │  └─ RouteErrorScreen.tsx       ← P9 error inesperado (errorElement)
│  ├─ content/
│  │  ├─ schemas.ts                 ← esquemas Zod (fuente única de los tipos de contenido)
│  │  ├─ loadContent.ts             ← junta los JSON, valida, devuelve un objeto tipado
│  │  ├─ ContentProvider.tsx        ← contexto React de solo lectura
│  │  ├─ format.ts                  ← reemplazo de marcadores {actual}, {total}… en textos
│  │  └─ RichText.tsx               ← dibuja bloques y la negrita **así** como <strong> (sin HTML)
│  ├─ progress/
│  │  ├─ progressSchema.ts          ← esquema Zod del progreso + versión
│  │  ├─ migrations.ts              ← migraciones v1→v2…
│  │  ├─ progressStore.ts           ← lectura/escritura segura de localStorage (TS puro)
│  │  ├─ ProgressProvider.tsx       ← expone el estado con useSyncExternalStore
│  │  └─ selectors.ts               ← estado de lab, avance de nivel, nivel completado/desbloqueado
│  ├─ features/
│  │  ├─ welcome/                   ← P1
│  │  ├─ intro/                     ← P2
│  │  ├─ catalog/                   ← P3 + diálogo reiniciar (D1)
│  │  ├─ lab/                       ← P4
│  │  ├─ video/                     ← carga de la IFrame API y componente YouTubePlayer (§5)
│  │  ├─ exam/                      ← P5, P6, lógica de intento, puntaje y mezcla (D2)
│  │  ├─ certificate/               ← P7, código único, armado y render del PDF (§7)
│  │  └─ not-found/                 ← P8
│  ├─ components/                   ← piezas reutilizables de ux.md §3.5 (Button, Card, Alert,
│  │                                   Dialog, ProgressBar, StatusBadge, TextField, BackLink…)
│  ├─ hooks/                        ← useOnlineStatus, useDocumentTitle, useFocusOnRouteChange
│  ├─ lib/                          ← utilidades puras: shuffle, random, slugify, dates
│  ├─ styles/
│  │  ├─ tokens.css                 ← variables CSS de ux.md §3 (único lugar con colores/tamaños)
│  │  └─ global.css                 ← reset mínimo, tipografía base, foco, prefers-reduced-motion
│  └─ test/                         ← setup de Vitest, dobles (fake YouTube, fake storage)
├─ e2e/                             ← tests Playwright (+ axe) y fake de la IFrame API
├─ index.html                       ← <html lang="es">
├─ package.json · tsconfig*.json · vite.config.ts · vitest.config.ts · playwright.config.ts · eslint.config.js
└─ iniciar_app.bat                  ← DevOps/Release
```

Reglas:
- Cada pantalla vive en `src/features/<pantalla>/` con su componente, su `*.module.css` y sus tests (`*.test.tsx`) al lado.
- Componentes pequeños, una responsabilidad. La lógica (puntaje, mezcla, selectores, código de certificado) va en funciones puras fuera de los componentes, para testearla sin React.
- Alias de importación: `@/` → `src/`, `@content/` → `content/`.
- Nombres de archivos y código en inglés; carpetas y claves de `content/` en español (las edita el Contenidista).

---

## 3. Rutas (definitivas)

Resuelve las rutas marcadas PROPUESTA en `docs/ux.md` §2. Se usa `createBrowserRouter` (enrutador "de datos" de React Router), necesario para `useBlocker` (confirmar salida del examen).

| Pantalla | Ruta | Layout | Reglas de acceso |
|---|---|---|---|
| P1 Bienvenida | `/` | App | — |
| P2 Introducción | `/introduccion` | — | Redirige (reemplazando historial) a `/introduccion/1`. |
| P2 Sección | `/introduccion/:seccion` | App | `:seccion` = número 1…N. No numérico o fuera de rango → P8 variante "sección". Cada sección es una entrada del historial (HU-03-CA2). |
| P3 Catálogo | `/laboratorios` | App | Si no hay laboratorios en el contenido → estado "Próximamente" (Sprint 1, sin código especial). |
| P4 Laboratorio | `/laboratorios/:labId` | App | `:labId` inexistente → P8 variante "laboratorio". |
| P5 Examen | `/laboratorios/:labId/examen` | Exam | Si el video no está visto → redirige a P4 con aviso "Primero mirá el video". Salir: `useBlocker` + diálogo D2; cerrar/recargar pestaña: aviso nativo (`beforeunload`). Las preguntas **no** tienen URL propia. |
| P6 Resultado | `/laboratorios/:labId/resultado` | App | Se llega con `navigate(..., { replace: true })` desde el examen: "atrás" vuelve a P4, no al examen. Sin intento en memoria (p. ej. recarga) → redirige a P4 con aviso. |
| P7 Certificado | `/niveles/:nivel/certificado` | App | `:nivel` = número. Nivel inexistente → P8. Nivel no completado → redirige a `/laboratorios` con aviso (HU-10-CA5). |
| P8 No encontrada | `*` | App | Variantes de texto: general, laboratorio, sección. |
| P10 Planes (provisoria, D-15) | `/planes` | App | Carga diferida. Por ahora muestra «Próximamente» (`interfaz.json › planes`). Se llega desde «Activar» del nivel siguiente. |
| P9 Error inesperado | **sin ruta** | — | `errorElement` en la ruta raíz (captura errores de render y de carga de pantallas). Botones "Volver al inicio" y "Probar de nuevo" (recarga). |

Detalles:
- Avisos tras una redirección: se pasan en `location.state` como **clave** (p. ej. `{ aviso: "primeroVideo" }`); el texto sale de `interfaz.json`.
- Al cambiar de ruta: `document.title` desde `interfaz.json`, scroll arriba y foco en el `<h1>` (ux.md §4.1).
- P5, P6 y P7 se cargan en diferido (`lazy`) para que la primera pantalla sea liviana; mientras cargan se ve "Cargando…".
- Se usa `BrowserRouter`-style (URLs limpias). Requiere servir la app por HTTP (no abrir `index.html` con doble clic): lo resuelve `iniciar_app.bat` con `vite preview`. Para Netlify (solo si se aprueba HU-14) se agrega la regla de reescritura `/* /index.html 200`. Además, YouTube exige que la página se sirva por `http(s)` (error 153 sin cabecera Referer).

---

## 4. Contenido en `content/`

### 4.1 Principios

1. **Ningún texto visible en componentes.** Todo sale de `content/` (incluidos botones, errores, `aria-label` y títulos de página).
2. **Agregar un laboratorio = agregar un archivo** en `content/laboratorios/` (HU-04-CA4, HU-12-CA2). Agregar un nivel nuevo = una entrada en `niveles.json`.
3. **JSON con bloques estructurados**, no Markdown completo ni HTML: el texto largo se escribe como lista de bloques (párrafo, lista con viñetas, lista numerada, subtítulo). Única marca dentro del texto: **negrita** con doble asterisco (`**así**`), que la app dibuja como `<strong>`. Un asterisco suelto o sin cerrar es error de validación (ADR-05).
4. **Variables que completa la app** (las llaves del borrador de la Contenidista): `{actual}`, `{total}`, `{tituloSeccion}`, `{nota}`, `{nombre}`… Cada texto declara en el esquema qué variables admite; el validador rechaza variables desconocidas o faltantes (p. ej. `introduccion.contador` debe tener `{actual}` y `{total}`).
5. **Ids estables:** el `id` de laboratorio, de sección, de pregunta y de opción no se cambian una vez publicado (el progreso se guarda por id).
6. **Correspondencia con el borrador:** los identificadores sugeridos por la Contenidista (`bienvenida.titulo`, `introduccion.secciones.1.paraRecordar`, `noEncontrada.seccion.texto`…) se mantienen como **ruta de claves** dentro del JSON. Prefijo → archivo: `bienvenida.*` → `bienvenida.json`; `introduccion.*` → `introduccion.json`; el resto (`comun.*`, `estado.*`, `laboratorios.*`, `noEncontrada.*`, `errorInesperado.*`) → `interfaz.json`. Las listas numeradas del borrador (`secciones.1`, `descripcion.1`) pasan a ser arreglos en orden.
7. Las «Nota:» del borrador no se pasan al JSON (son para el equipo).

### 4.2 Esquemas (pseudocódigo Zod)

```ts
// Textos
const TextoCorto = z.string().trim().min(1).max(300);
const TextoRico  = z.string().trim().min(1).refine(negritasBienCerradas);  // admite **negrita**
// Plantilla con variables permitidas, p. ej. Plantilla(["actual", "total"]):
// valida que solo use esas variables y que estén todas.
const Plantilla = (vars: string[]) => z.string().trim().min(1).refine(usaExactamente(vars));

// Bloques de texto largo (el texto de cada bloque es TextoRico)
const Bloque = z.discriminatedUnion("tipo", [
  z.object({ tipo: z.literal("parrafo"),   texto: TextoRico }),
  z.object({ tipo: z.literal("subtitulo"), texto: TextoCorto }),
  z.object({ tipo: z.literal("lista"),     items: z.array(TextoRico).min(1) }),          // viñetas
  z.object({ tipo: z.literal("pasos"),     items: z.array(TextoRico).min(1) }),          // lista numerada
]);

// bienvenida.json (HU-01) — claves = identificadores del borrador
const Bienvenida = z.strictObject({
  titulo: TextoCorto,                  // bienvenida.titulo
  introCorta: TextoCorto,
  opciones: z.strictObject({
    introduccion: z.strictObject({ titulo: TextoCorto, apoyo: TextoCorto }),
    laboratorios: z.strictObject({ titulo: TextoCorto, apoyo: TextoCorto }),
  }),
  descripcion: z.array(z.strictObject({        // bienvenida.descripcion.N → posición N-1
    subtitulo: TextoCorto,                      // se dibuja como <h2>
    cuerpo: z.array(Bloque).min(1),
  })).min(1),
}).refine(b => contarPalabras(b) <= 1000, "La bienvenida supera las 1000 palabras (HU-01-CA2)");
// contarPalabras: todo lo visible de la pantalla, sin contar los ** de negrita.

// introduccion.json (HU-02)
const Introduccion = z.strictObject({
  rotulo: TextoCorto,
  contador: Plantilla(["actual", "total"]),                    // "Sección {actual} de {total}"
  anuncioCambio: Plantilla(["actual", "total", "tituloSeccion"]),
  botonAnterior: TextoCorto, botonSiguiente: TextoCorto, botonIrALaboratorios: TextoCorto,
  terminaste: TextoCorto,
  indice: z.strictObject({ titulo: TextoCorto, etiqueta: TextoCorto, leida: TextoCorto }),
  paraRecordar: TextoCorto,            // rótulo del recuadro "Para recordar"
  secciones: z.array(z.strictObject({  // introduccion.secciones.N → posición N-1 (URL /introduccion/N)
    id: Slug,                          // estable, p. ej. "que-es-la-ia"
    titulo: TextoCorto,                // <h1> y {tituloSeccion}
    tituloCorto: TextoCorto,           // índice lateral (escritorio)
    cuerpo: z.array(Bloque).min(1),
    paraRecordar: TextoRico,           // recuadro destacado de la sección (uno por sección)
  })).min(1).max(8),
}).superRefine(/* ids únicos; cada sección ≤ 450 palabras (≈ 3 min, HU-02-CA4) */);

// niveles.json (HU-04, HU-09, HU-11)
const Niveles = z.object({
  niveles: z.array(z.object({
    numero: z.number().int().min(1),
    titulo: TextoCorto,                // "Nivel 1"
    descripcion: TextoCorto,
    textoBloqueado: TextoCorto,        // cómo desbloquearlo (HU-04-CA3)
  })).min(1),
}).superRefine(/* números consecutivos desde 1, sin repetir */);

// laboratorios/<id>.json (HU-04, HU-05, HU-07, HU-08)
const Slug = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);
const Laboratorio = z.object({
  id: Slug,                            // = nombre del archivo sin .json
  nivel: z.number().int().min(1),      // debe existir en niveles.json
  orden: z.number().int().min(1),      // posición dentro del nivel
  titulo: TextoCorto,
  descripcion: z.string().trim().min(1).max(200),
  objetivo: TextoCorto,
  video: z.object({
    proveedor: z.literal("youtube"),
    youtubeId: z.string().regex(/^[A-Za-z0-9_-]{11}$/),
    duracionSegundos: z.number().int().positive(),   // muestra "Video de 1 min"
    tieneSubtitulos: z.boolean(),                     // muestra o no la ayuda "botón CC"
  }),
  fuente: z.string(),                  // ruta del resumen en content/transcripciones (trazabilidad D-04); no se muestra
  examen: z.object({
    preguntas: z.array(z.object({
      id: Slug,
      enunciado: z.string().trim().min(1).max(200),
      opciones: z.array(z.object({ id: Slug, texto: TextoCorto })).min(3).max(4),
      correcta: Slug,                  // id de una opción
      explicacion: z.string().trim().min(1).max(400),
    })).min(5).max(8),                 // D-05; D-09: el Lab 02 usa 5
  }),
}).superRefine(/* ids de preguntas únicos; ids y textos de opciones únicos por pregunta;
                  `correcta` existe entre las opciones */);

// certificado.json (HU-10)
const Certificado = z.object({
  pdf: z.object({
    titulo: TextoCorto,                // "Certificado"
    otorgadoA: TextoCorto,             // "Se otorga a"
    motivo: TextoCorto,                // "por completar el {nivel} de EnseñaIA"
    laboratoriosTitulo: TextoCorto,
    fecha: TextoCorto,                 // "{fecha}"
    codigo: TextoCorto,                // "Código: {codigo}"
    pie: TextoCorto.optional(),
  }),
  formulario: z.object({ /* etiquetas, ayudas, errores, botones (ux.md §9.1) */ }),
  nombreArchivo: z.string(),           // "Certificado-EnsenaIA-Nivel{nivel}-{nombre}-{apellido}"
  logo: z.string().optional(),         // ruta en public/ (D-07, opcional)
});

// interfaz.json: secciones fijas con las claves del borrador de la Contenidista:
//   comun (nombreApp, saltarAlContenido, nav{etiqueta, inicio, introduccion, introduccionCorto, laboratorios},
//          volverAlInicio, irAlInicio, pie,
//          tituloPagina{bienvenida, introduccion: Plantilla(["tituloSeccion"]), laboratorios, noEncontrada, error}),
//   estado (cargando, errorContenido{…}, sinConexion, conexionRecuperada),
//   laboratorios (titulo, proximamente{…}; desde Sprint 2: catálogo, estados, reiniciar),
//   noEncontrada (general | laboratorio | seccion, cada una {titulo, texto, botonPrincipal, botonSecundario};
//                 seccion.texto = Plantilla(["total"])),
//   errorInesperado {titulo, texto, botonPrincipal, botonSecundario},
//   y desde Sprint 2–4: laboratorio, video, examen, resultado, nivel, masLaboratorios.
// El esquema es estricto (z.strictObject): falta o sobra una clave → error con la ruta exacta
// (p. ej. "interfaz.json › noEncontrada.seccion.texto: falta la variable {total}").
// Cada sprint agrega sus secciones al esquema; las de sprints futuros no se exigen antes de tiempo.
```

Validaciones entre archivos (en `loadContent`):
- `id` del laboratorio = nombre del archivo; ids únicos.
- Cada `nivel` de laboratorio existe en `niveles.json`; `orden` único dentro del nivel.
- Aviso (no error) si un nivel tiene distinta cantidad de laboratorios que 3 (D-02), para que el equipo lo revise en Sprint 5 (HU-12).

Los tipos TypeScript se derivan de los esquemas (`z.infer`): una sola fuente de verdad.

### 4.3 Carga y validación

- **Al compilar:** Vite empaqueta los JSON (`import.meta.glob('/content/laboratorios/*.json', { eager: true })` y los archivos fijos). No hay pedidos de red para el contenido: siempre está disponible, también sin internet.
- **Validador por consola (HU-12-CA3):** `npm run validate:content` ejecuta `scripts/validate-content.ts` con los **mismos esquemas**. Muestra, en español, archivo + ubicación + qué corregir (p. ej. `laboratorios/lab-02-animar-imagen-con-ia.json › examen.preguntas[2].correcta: "c" no es ninguna de las opciones`). Se ejecuta antes de cada `build` y en `npm test`: **un contenido inválido nunca llega a la app que prueba el PO**.
- **Al arrancar la app:** `loadContent()` valida de nuevo (defensa en profundidad, costo de milisegundos).
  - En desarrollo: pantalla de error con el detalle de Zod para el equipo.
  - En producción (caso que el validador impide): P9 sin detalles técnicos.
- **Excepción controlada a "ningún texto en componentes":** si falla `interfaz.json` mismo, P9 no tiene de dónde sacar su texto. Para ese único caso, `index.html` trae un mensaje mínimo de respaldo ("Algo no salió bien. Recargá la página.") dentro del contenedor raíz, que React reemplaza al montar. Es HTML estático, no un componente (ADR-06).
- **Sobre ux.md P1 "las 2 opciones deben estar aunque falle el resto":** queda cubierto porque el contenido viaja empaquetado; no puede fallar parcialmente en ejecución.

### 4.4 Relación con los resúmenes del PO (D-04)

`content/transcripciones/*.md` es el insumo. El Contenidista escribe cada examen **solo** con lo que dice el resumen y deja la ruta en `fuente`. El "minuto del video" de HU-08-CA2 no se modela (D-04 conf.).

---

## 5. Video: YouTube Shorts incrustados (D-03 rev., D-06)

### 5.1 Componentes

- `features/video/loadYouTubeApi.ts`: inserta **una sola vez** el script `https://www.youtube.com/iframe_api` y devuelve una promesa que se resuelve en `onYouTubeIframeAPIReady`. Tiempo máximo: **10 s** (ux.md §6.2); si vence o falla el script → estado de error.
- `features/video/YouTubePlayer.tsx`: dibuja el `<iframe>` con `src = https://www.youtube-nocookie.com/embed/{youtubeId}?enablejsapi=1&playsinline=1&rel=0&hl=es&origin={origen}`, `title` desde contenido, sin `autoplay`, sin `loop`, y lo conecta con `new YT.Player(iframe, { events })`. Expone al resto de la app solo tres eventos propios: `onReady`, `onEnded`, `onError`.
- Interfaz `VideoPlayerAdapter` entre el componente y YouTube: permite un doble falso en tests (Vitest y Playwright) y, si algún día cambia el proveedor, se reemplaza solo esa pieza.

### 5.2 Detectar "video terminado" (HU-05-CA4)

1. **Señal principal:** `onStateChange` con `YT.PlayerState.ENDED` (valor `0`).
2. **Red de seguridad:** mientras el estado es "reproduciendo", cada 1 s se consulta `getCurrentTime()` y `getDuration()`; si quedan **≤ 1 s**, se considera terminado. Cubre casos en que el Short vuelve a empezar sin emitir ENDED.
3. Al terminar: se guarda `videoVisto` en el progreso (una vez), se anuncia el aviso de éxito (`role="status"`) y se habilita "Hacer el examen". No se roba el foco.
4. **Adelantar hasta el final cuenta como visto.** No se agrega control anti-salto: la app es de autoaprendizaje y D-06 pide "llegar al final" (ADR-08).
5. Si el video ya figuraba como visto, el botón está habilitado desde el inicio y no se depende de YouTube.

### 5.3 Privacidad

- Dominio `youtube-nocookie.com` (modo de privacidad ampliada): YouTube no guarda cookies de seguimiento hasta que la persona reproduce. Aun así, el reproductor y el script se descargan de servidores de Google; YouTube puede mostrar su propio aviso dentro del reproductor.
- No se envía a YouTube ningún dato de la persona (nombre, progreso).
- Si se publica (HU-14), el pie de página incluye una línea en simple: "Los videos los muestra YouTube" (texto del Contenidista). No se agrega banner de cookies propio: la app no usa cookies.

### 5.4 Sin internet o si YouTube falla (HU-05-CA5)

| Situación | Detección | Comportamiento |
|---|---|---|
| Sin conexión al abrir | `navigator.onLine === false` + eventos `online`/`offline` (`useOnlineStatus`) | Franja global "Sin conexión…" y, en el marco del video, estado de error (con «Ya lo vi», D-10). Al volver la conexión se reintenta solo. |
| Script de la API no carga / tarda > 10 s | Promesa rechazada o tiempo vencido | Estado "No pudimos cargar el video" + "Probar de nuevo" + "Verlo en YouTube" (enlace a `https://www.youtube.com/shorts/{id}`, pestaña nueva, avisado) + «Ya lo vi» (D-10). |
| Error del reproductor | `onError`: 2 (id inválido), 5 (error HTML5), 100 (no existe o privado), 101/150 (el dueño no permite incrustarlo), 153 (falta Referer) | Mismo estado de error; en desarrollo se registra el código en la consola. |
| La app no se rompe | El reproductor está envuelto en su propio límite de errores | El resto de la pantalla (título, objetivo, navegación) sigue funcionando. |

**Botón «Ya lo vi» (D-10, decisión del PO):**
- Se muestra **solo** en el estado de error de carga: falla o demora > 10 s del script de la IFrame API, `onError` del reproductor, o sin conexión. Va dentro del bloque de error, junto a "Probar de nuevo" y "Verlo en YouTube".
- Al usarlo: marca el video como visto con `videoVistoOrigen: "manual"` (distinto de `"reproductor"`, por si más adelante se quiere distinguir) y habilita "Hacer el examen", igual que si hubiera terminado.
- Si el video **carga bien**, el botón no existe en la pantalla y el examen se habilita solo al terminar el video (D-06, §5.2). Si después de un error un reintento carga el reproductor, el botón desaparece.
- La regla vive en una función pura (`canShowManualWatched(estadoDelVideo)`) con tests unitarios y un E2E con el YouTube falso en modo error.

**Riesgo a verificar en Sprint 2:** los videos deben permitir ser incrustados (si el dueño lo deshabilitó, YouTube da error 101/150 y el video solo se puede ver en YouTube). Dev Web lo comprueba con los 3 ids al empezar el Sprint 2.

---

## 6. Progreso en `localStorage` (HU-06, HU-08-CA4, HU-10-CA4, HU-11-CA3)

### 6.1 Clave y modelo

- Clave: **`ensenaia.progreso`**. Respaldo ante datos dañados: `ensenaia.progreso.respaldo`.
- Se guarda solo lo necesario; los estados que se pueden calcular (nivel completado, desbloqueado, "1 de 3 aprobados") **no se guardan**, se derivan en `selectors.ts`.

```ts
// Esquema v1 (pseudocódigo Zod)
const ProgresoV1 = z.object({
  version: z.literal(1),
  laboratorios: z.record(Slug, z.object({          // clave = id del laboratorio
    videoVisto: z.boolean(),
    videoVistoOrigen: z.enum(["reproductor", "manual"]).optional(),
    videoVistoEn: FechaISO.optional(),
    intentos: z.number().int().min(0),
    mejorNota: z.number().int().min(0).max(100).optional(),  // porcentaje redondeado
    aprobado: z.boolean(),                          // true una vez que se alcanzó ≥ 70 %; no vuelve a false
    aprobadoEn: FechaISO.optional(),
  })),
  certificados: z.record(NumeroNivel, z.object({    // clave = número de nivel
    nombre: z.string().max(40),
    apellido: z.string().max(40),
    codigo: z.string(),                             // §7.2, se genera una vez y no cambia
    emitidoEn: FechaISO,                            // fecha de la primera emisión; se reutiliza al re-descargar
  })),
  pedidosMasLaboratorios: z.record(NumeroNivel, FechaISO),  // HU-11-CA3, solo local
  actualizadoEn: FechaISO,
});
```

Qué **no** se guarda: las respuestas de un intento en curso ni el detalle del último resultado (ux.md §8). Viven en memoria (`ExamAttemptContext`) y se pierden al recargar.

### 6.2 Reglas de negocio (funciones puras, con tests)

- **Estado del laboratorio:** `aprobado` → *Aprobado*; si no, `videoVisto` → *Video visto*; si no, *No iniciado*.
- **Aprobación (D-05):** se aprueba si `correctas × 10 ≥ total × 7` (cálculo con enteros para evitar errores de redondeo: con 6 preguntas hacen falta 5; con 5, 4; con 7, 5; con 8, 6). La nota visible es `Math.round(correctas / total × 100)`.
- **Mejor nota:** se reemplaza solo si la nueva es mayor. Un intento peor no quita *Aprobado*.
- **Nivel completado:** todos los laboratorios de ese nivel (según el contenido actual) aprobados y al menos uno existente.
- **Acceso a un nivel (`levelAccess`, D-15):** el Nivel 1 siempre `unlocked`. El nivel N+1 con el N completado: `unlocked` si tiene laboratorios en el contenido; `available` si no tiene (muestra «Activar» → `/planes`, planes pagos). Si el N no está completado: `locked` («Bloqueado» + `textoBloqueado`).
- **Orden de laboratorios:** recomendado, no obligatorio (ux.md decisión 6). Si el PO prefiere orden obligatorio, es una regla más en `selectors.ts`, sin cambiar el modelo.
- **Mezcla del examen (HU-07-CA4):** Fisher–Yates sobre preguntas y opciones al iniciar cada intento, con generador aleatorio inyectable (tests deterministas). El orden queda fijo durante el intento.
- **Reiniciar mi progreso (HU-06-CA3):** borra la clave completa (incluidos datos del certificado y pedidos) tras la confirmación. Ver P-1.

### 6.3 Lectura, versiones, migración y datos dañados

Al iniciar, `progressStore.load()`:
1. Si `localStorage` no está disponible (navegador que lo bloquea, modo privado estricto, error de seguridad) → trabaja **en memoria** y la app muestra el aviso "Tu navegador no deja guardar el avance…".
2. Si no hay nada guardado → progreso vacío v1.
3. Si hay datos: `JSON.parse` → leer `version` → aplicar migraciones en cadena (`migrations[1]`: v1→v2, etc.) hasta la versión actual → validar con Zod.
4. Si algo falla (JSON roto, esquema inválido, versión **mayor** que la que la app conoce) → se copia el texto original a `ensenaia.progreso.respaldo`, se empieza de cero y se muestra el aviso suave "No pudimos leer tu avance anterior…" (ux.md §6.1).
5. Los laboratorios que ya no existen en el contenido se conservan en el progreso pero se ignoran al mostrar.

Escritura: cada cambio guarda el objeto entero (`JSON.stringify`), con `try/catch`; si falla (espacio lleno), aviso "No pudimos guardar…" (ux.md §7.2) y la app sigue en memoria. Si hay dos pestañas abiertas, el evento `storage` actualiza la otra.

Estado en React: `progressStore` es TS puro (sin React); `ProgressProvider` lo expone con `useSyncExternalStore`. No se agrega librería de estado (ADR-07).

---

## 7. Certificado PDF con jsPDF (HU-09, HU-10)

### 7.1 Dónde vive la lógica

`src/features/certificate/`:
- `certificateCode.ts` — genera el código (§7.2).
- `buildCertificateLayout.ts` — **función pura**: recibe datos (nombre, apellido, nivel, laboratorios aprobados, fecha, código) y textos de `certificado.json`; devuelve una descripción del documento (textos ya formateados, posiciones, tamaños). Se testea sin PDF.
- `renderCertificatePdf.ts` — convierte esa descripción en un PDF con jsPDF y dispara la descarga.
- `CertificatePage.tsx` + formulario + vista previa (la vista previa usa el mismo `buildCertificateLayout`, así coincide con el PDF).
- jsPDF y la fuente se cargan con **importación diferida** al tocar "Descargar": no pesan en el resto de la app.

Formato: A4 apaisado; nombre grande; nivel; lista de laboratorios aprobados; fecha en palabras con `Intl.DateTimeFormat('es-AR', { dateStyle: 'long' })` ("19 de noviembre de 2026"); código; nombre de la app con el logo de la página ✦ (D-17); «Emitido por EnseñaIA», sin firma (D-18).

Nombre del archivo (HU-10-CA3): plantilla de `certificado.json` → `Certificado-EnsenaIA-Nivel1-Ana-Perez.pdf`. Se quitan tildes (normalización NFD), espacios → guion, y todo lo que no sea letra, número o guion.

### 7.2 Código único

- Formato: `EIA-N{nivel}-XXXX-XXXX` (p. ej. `EIA-N1-7K3M-Q9XD`), 8 caracteres del alfabeto Crockford Base32 (sin 0/O ni 1/I/L que se confunden), generados con `crypto.getRandomValues` (~1 billón de combinaciones).
- Se genera **una vez** por nivel, en la primera descarga, y se guarda en el progreso con nombre, apellido y fecha: re-descargar da el mismo PDF (HU-10-CA4). "Cambiar mi nombre" (aprobado) cambia el nombre pero no el código ni la fecha.
- Limitación del MVP: el código es único en la práctica pero **no se puede verificar** desde afuera (no hay servidor). La verificación es HU-17, post-MVP (§10).

### 7.3 Acentos y ñ

Las fuentes estándar de jsPDF (Helvetica, etc.) cubren el español básico, pero no todos los caracteres de nombres posibles (p. ej. "ł", "ő", "ç" con otras variantes). Decisión: **incrustar una fuente TTF de licencia libre (OFL), por ejemplo Noto Sans regular y negrita**, guardada en el proyecto (`src/features/certificate/fonts/`, con su archivo de licencia), cargada con `addFileToVFS` + `addFont`. Funciona sin internet y sin CDN. El formulario valida que el nombre solo use letras (incluidas tildes y ñ), espacios, apóstrofo y guion, máximo 40 caracteres (ux.md §9.1).

Pruebas: test unitario de `buildCertificateLayout` (textos, nombre de archivo, fecha); test de que `renderCertificatePdf` produce un PDF no vacío con la fuente registrada; Playwright verifica la descarga y el nombre del archivo; el Tester abre el PDF a mano en Edge y en Adobe Reader con un nombre como "Ñandú Peña Güemes".

---

## 8. Estrategia de tests

| Nivel | Herramienta | Qué cubre |
|---|---|---|
| Contenido | Vitest (+ `validate:content`) | Todos los JSON pasan los esquemas; bienvenida ≤ 1000 palabras (HU-01-CA2); sección ≤ 450 palabras; negritas bien cerradas y variables correctas; cada examen 5–8 preguntas, 3–4 opciones, respuesta correcta existente (HU-12-CA3). Tests con archivos inválidos de ejemplo para comprobar que el validador **rechaza** e indica qué corregir. |
| Lógica pura | Vitest | Puntaje y umbral 70 %, mejor nota, mezcla, selectores de nivel, migraciones y datos dañados del progreso, código de certificado, nombre de archivo, `format()` de marcadores. |
| Componentes | Vitest + React Testing Library (jsdom) | Cada pantalla y componente: textos desde contenido, estados (carga, error, vacío), teclado, foco, `aria-*`. YouTube y `localStorage` se reemplazan por dobles (`src/test/`). |
| Punta a punta | Playwright, Chrome y Edge (`channel: 'msedge'`), vistas 375 px y 1280 px (más 320 px para reflujo) | Flujos completos por HU: bienvenida → introducción → laboratorios → video → examen → resultado → certificado; botón "atrás"; 404; recargar en examen/resultado; reiniciar progreso. Capturas para el doc. 4. |
| YouTube en E2E | Playwright `page.route` | Por defecto se intercepta `iframe_api` y se sirve un **YouTube falso** que emite READY/ENDED/errores a pedido: tests rápidos, deterministas y sin internet. Un test aparte, etiquetado `@online`, usa el YouTube real con los 3 ids (se corre a mano). |
| Accesibilidad | `@axe-core/playwright` | Auditoría axe en cada pantalla y estado principal, en 375 y 1280 px, sin violaciones críticas ni serias (HU-13-CA5). Complementa la revisión manual con teclado y NVDA (ux.md §11). |

Reglas: cada historia trae sus tests (DoD); los textos se buscan en tests por el valor del contenido (no se copian strings a mano); sin errores en consola (Playwright falla si aparecen).

### Scripts npm previstos

| Script | Hace |
|---|---|
| `dev` | Servidor de desarrollo de Vite. |
| `validate:content` | Valida `content/` con los esquemas y explica los errores en español. |
| `typecheck` | `tsc -b` en modo estricto, sin emitir. |
| `lint` | ESLint (typescript-eslint + reglas de hooks + jsx-a11y), cero advertencias. |
| `build` | `validate:content` → `typecheck` → `vite build`. Si algo falla, no se genera la app. |
| `preview` | Sirve la carpeta `dist/` (lo usa `iniciar_app.bat`). |
| `test` / `test:watch` | Vitest (incluye tests de contenido). |
| `test:e2e` | Playwright (YouTube falso). |
| `test:a11y` | Playwright solo con los tests axe. |
| `test:online` | Playwright con el YouTube real (manual). |
| `check` | `validate:content` + `typecheck` + `lint` + `test` (lo que debe estar en verde antes de entregar). |

El validador se ejecuta con el soporte nativo de TypeScript de Node (Node v26 instalado), sin herramientas extra; por eso los esquemas se escriben solo con sintaxis TS "borrable" (sin `enum` ni `namespace`; se activa `erasableSyntaxOnly`).

---

## 9. Dependencias previstas (sin instalar)

| Uso | Paquete | Nota |
|---|---|---|
| App | `react@18`, `react-dom@18`, `react-router` (v7, modo datos) | Stack aprobado. |
| Contenido | `zod` (v4) | Esquemas y tipos. |
| Certificado | `jspdf` | Carga diferida. |
| Build | `vite`, `@vitejs/plugin-react`, `typescript` | — |
| Tests | `vitest`, `jsdom`, `@testing-library/react`, `@testing-library/user-event`, `@testing-library/jest-dom`, `@playwright/test`, `@axe-core/playwright` | — |
| Calidad | `eslint`, `typescript-eslint`, `eslint-plugin-react-hooks`, `eslint-plugin-jsx-a11y` | — |
| Fuente | Noto Sans (TTF, licencia OFL) | Archivo en el repo, no es paquete. |

Todas gratuitas y de código abierto. Dev Web fija las versiones exactas en `package-lock.json` al iniciar el Sprint 1 y confirma compatibilidad con Node v26. No hay servicios pagos.

---

## 10. Camino post-MVP (previsto, no se implementa)

- **Cuentas y progreso en la nube (HU-16, Supabase):** `progressStore` se usa a través de una interfaz `ProgressRepository` (`load`, `save`, `subscribe`). Hoy: `LocalStorageProgressRepository`. Después: `SupabaseProgressRepository` con el **mismo esquema Zod** y una migración "subir progreso local a mi cuenta". Las pantallas no cambian.
- **Verificación de certificados (HU-17):** al emitir, se registra el código en una tabla de Supabase; una página pública `/verificar/:codigo` lo consulta. El formato de código actual ya sirve.
- **Exámenes con IA (HU-15):** una función de servidor (Netlify Function o Supabase Edge Function) recibe la transcripción, llama a la API de Claude con la clave guardada **solo en variables de entorno del servidor**, y devuelve un borrador que se valida con el **mismo esquema** `Laboratorio.examen`. El borrador requiere aprobación humana antes de convertirse en archivo de `content/`. La clave nunca llega al navegador ni a Git.
- **Contenido remoto (HU-18, "Won't" por ahora):** si algún día el contenido sale de una base de datos, `loadContent` pasa a ser asíncrono con los mismos esquemas.
- Cualquiera de estos servicios puede tener costo según el uso: **requiere aprobación del PO** antes de contratarlo.

---

## 11. Registro de decisiones técnicas (ADR)

### ADR-01 · SPA estática con React 18 + Vite + TypeScript estricto
- **Contexto:** producto solo web, sin backend en el MVP, ejecución local con doble clic.
- **Decisión:** SPA generada por Vite; `strict: true`; CSS Modules + `tokens.css` con las variables de ux.md.
- **Alternativas descartadas:** Next.js (servidor innecesario en el MVP); Expo Web (ver proyecto.md §3); Tailwind/librerías de componentes (más dependencias, menos control de accesibilidad).
- **Consecuencias:** se despliega como archivos estáticos (Netlify sin configuración especial salvo la reescritura de rutas).

### ADR-02 · Rutas con React Router en modo datos y URL por pantalla
- **Contexto:** HU-03-CA2 (botón atrás), HU-07-CA5 (avisar al salir del examen), rutas PROPUESTA de ux.md.
- **Decisión:** `createBrowserRouter`; rutas de §3; `/introduccion/:seccion` numérica; examen y resultado con URL propia; resultado con `replace`; P9 como `errorElement` sin ruta.
- **Alternativas descartadas:** `HashRouter` (URLs con `#`, peor para compartir y lectores de pantalla); examen y resultado en una sola ruta con estado interno (pierde la URL propia que pidió UX); una URL por pregunta (el "atrás" saltaría entre preguntas en vez de pedir confirmación).
- **Consecuencias:** la app debe servirse por HTTP con reescritura a `index.html` (`vite preview` y Netlify lo hacen).

### ADR-03 · Contenido en JSON dentro del repositorio, empaquetado al compilar
- **Contexto:** "agregar un laboratorio = agregar un archivo", sin base de datos ni costos (HU-12).
- **Decisión:** `content/` con un archivo por laboratorio; Vite lo incluye en la app con `import.meta.glob`.
- **Alternativas descartadas:** pedir los JSON por red en ejecución (agrega estados de carga y fallas posibles sin beneficio); CMS o base de datos (fuera de alcance, HU-18).
- **Consecuencias:** cambiar contenido requiere recompilar; `iniciar_app.bat` ya compila en cada arranque.

### ADR-04 · Validación con Zod en dos momentos (consola/compilación y arranque)
- **Contexto:** HU-12-CA3: rechazar contenido con errores e indicar qué corregir.
- **Decisión:** esquemas únicos en `src/content/schemas.ts`, usados por `validate:content` (bloquea el `build`) y por `loadContent()` al arrancar. Tipos derivados con `z.infer`.
- **Alternativas descartadas:** JSON Schema + Ajv (dos fuentes de verdad para tipos); validar solo en tests (el Contenidista no recibiría mensajes claros).
- **Consecuencias:** un error de contenido se detecta antes de que lo vea el PO.

### ADR-05 · Texto largo como bloques JSON con negrita mínima, sin Markdown completo ni HTML
- **Contexto:** el borrador de la Contenidista usa párrafos, listas con viñetas y numeradas, negritas dentro de la frase, un recuadro «Para recordar» por sección y variables (`{actual}`, `{total}`, `{tituloSeccion}`); hay que contar palabras y garantizar accesibilidad.
- **Decisión:** bloques `parrafo | subtitulo | lista | pasos`; negrita con `**…**` interpretada por un componente propio (`RichText`) que genera `<strong>` sin usar HTML crudo; «Para recordar» como campo obligatorio de cada sección (no como bloque libre); variables declaradas por texto y validadas.
- **Alternativas descartadas:** Markdown completo con librería (dependencia extra y permite estructuras que el diseño no contempla); HTML en JSON (riesgo de inyección y de romper la accesibilidad); sin negrita (el borrador la necesita).
- **Consecuencias:** si hiciera falta otro formato (enlaces, cursiva), se agrega como tipo nuevo, con su test.

### ADR-06 · Todos los textos visibles en `content/interfaz.json`, con una excepción
- **Contexto:** CLAUDE.md prohíbe textos escritos a mano en componentes.
- **Decisión:** botones, errores, títulos de página y etiquetas accesibles salen de `interfaz.json` (esquema estricto). Única excepción: mensaje mínimo de respaldo en `index.html` para el caso de que la app no pueda arrancar.
- **Alternativas descartadas:** librería de internacionalización (i18next): sobredimensionada para un solo idioma.
- **Consecuencias:** cada pantalla nueva agrega sus claves a `interfaz.json` y al esquema.

### ADR-07 · Progreso en `localStorage` versionado, sin librería de estado
- **Contexto:** HU-06, sin cuentas; el modelo va a cambiar entre sprints.
- **Decisión:** clave `ensenaia.progreso` con `version`, migraciones en cadena, validación Zod, respaldo ante datos dañados, modo en memoria si no hay almacenamiento. Estado expuesto con `useSyncExternalStore`; intento de examen en un contexto en memoria.
- **Alternativas descartadas:** Redux/Zustand (innecesario para este tamaño); IndexedDB (más complejo, sin ventaja para pocos KB); guardar el intento en curso (ux.md pide que se pierda al recargar).
- **Consecuencias:** el progreso es de ese navegador (HU-06-CA4); se prepara la interfaz `ProgressRepository` para Supabase.

### ADR-08 · YouTube IFrame API con `youtube-nocookie.com` y detección doble del final
- **Contexto:** D-03 rev. (Shorts incrustados), D-06 (examen tras terminar el video), HU-05-CA5.
- **Decisión:** iframe propio en `youtube-nocookie.com` con `enablejsapi=1` controlado por `YT.Player`; final por `ENDED` + red de seguridad por tiempo; adaptador intercambiable; tiempo máximo 10 s; estado de error con "Probar de nuevo", "Verlo en YouTube" y «Ya lo vi» (D-10: solo si el video no carga; marca visto con origen `"manual"`); adelantar hasta el final cuenta como visto.
- **Alternativas descartadas:** iframe sin API (no se puede saber cuándo termina); fachada con miniatura que carga el reproductor al tocar (un paso más para personas mayores; posible mejora si se publica); descargar los videos como MP4 (D-03 revisada lo descarta y hay derechos de autor de por medio); bloquear el adelantado (frustra y no aporta en autoaprendizaje).
- **Consecuencias:** sin internet no hay video, pero nadie queda trabado gracias a «Ya lo vi»; depende de que los dueños permitan incrustar; YouTube puede cambiar su comportamiento (el adaptador limita el impacto).

### ADR-09 · Certificado con jsPDF en el navegador, fuente TTF incrustada y código aleatorio
- **Contexto:** HU-10, sin servidor; nombres con tildes y ñ.
- **Decisión:** armado puro (`buildCertificateLayout`) separado del render (`renderCertificatePdf`); jsPDF y fuente Noto Sans (OFL) con carga diferida; código `EIA-N{n}-XXXX-XXXX` aleatorio, guardado para re-descargar igual.
- **Alternativas descartadas:** imprimir HTML a PDF con el navegador (resultado distinto según navegador, no descarga directa); `pdf-lib` / `@react-pdf/renderer` (válidas, pero jsPDF ya está en el stack aprobado); fuentes estándar de jsPDF (cobertura de caracteres limitada); código derivado del nombre (adivinable y cambia si se corrige el nombre).
- **Consecuencias:** el certificado no es verificable hasta HU-17; la fuente suma unos cientos de KB solo al descargar.

### ADR-10 · Pirámide de tests con dobles para YouTube y almacenamiento
- **Contexto:** DoD exige unitarios, E2E y accesibilidad; YouTube real hace los tests lentos y dependientes de internet.
- **Decisión:** Vitest + RTL para lógica y componentes; Playwright en Chrome y Edge, 375/1280 px, con YouTube falso interceptado; `@axe-core/playwright` por pantalla; test `@online` manual con YouTube real.
- **Alternativas descartadas:** Cypress (Playwright ya está aprobado y prueba Edge); probar siempre contra YouTube real (inestable).
- **Consecuencias:** hay que mantener el YouTube falso alineado con la interfaz del adaptador.

### ADR-11 · Puntaje con aritmética entera y mezcla con aleatorio inyectable
- **Contexto:** D-05 (70 %), HU-07-CA4 (orden distinto por intento), tests deterministas.
- **Decisión:** aprueba si `correctas × 10 ≥ total × 7`; nota visible redondeada; Fisher–Yates con generador inyectable.
- **Alternativas descartadas:** comparar porcentajes con decimales (errores de redondeo en el límite); `sort(() => Math.random() - 0.5)` (mezcla sesgada).
- **Consecuencias:** el umbral vive en una constante del código (`PASS_RATIO`), documentada como D-05; cambiarlo requiere un cambio mínimo y un test.

---

## 12. Preguntas para el PO

> El botón «Ya lo vi» ya lo decidiste (D-10) y está incorporado en §5.4.

**P-1 · "Reiniciar mi progreso", ¿borra también el certificado guardado?**
Si se borra todo, el certificado ya descargado sigue siendo válido (es un archivo en tu PC), pero para volver a descargarlo desde la app habría que completar el nivel de nuevo, y saldría con otro código. **Recomendación: sí, borrar todo**, y que el mensaje de confirmación lo diga claramente.

Lo demás de este documento son decisiones técnicas que no cambian lo que la persona ve; con tu aprobación general alcanza.
