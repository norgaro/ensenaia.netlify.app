# Textos del Sprint 2 — BORRADOR

> **Estado:** BORRADOR de la Contenidista, 2026-11-20. Pendiente de revisión del Director y **aprobación del PO**. No se publica sin esa aprobación.
> **Historias:** HU-04 (catálogo), HU-05 (video), HU-06 (progreso y «Reiniciar mi progreso»).
> **Pantallas (según `docs/ux.md` §6):** P3 Catálogo, P4 Laboratorio, D1 diálogo «Reiniciar mi progreso», P5 aviso «Próximamente» del examen.
> **Archivos:** `content/interfaz.json` (claves nuevas), `content/niveles.json` (nuevo), `content/laboratorios/*.json` (nuevos, 3).

## Cómo leer este borrador

- Cada fila es una **clave** del JSON (ruta de claves dentro de `interfaz.json`) con su texto.
- Lo que está entre llaves, como `{total}`, es un **dato que completa la app**. Cada plantilla usa todas sus variables y solo esas.
- Las notas que empiezan con «Nota:» son para el equipo. **No se muestran** en la app.

---

## 1. Títulos de la pestaña del navegador (`comun.tituloPagina`)

| Clave | Texto | Pantalla | Variables |
|---|---|---|---|
| `comun.tituloPagina.laboratorio` | {tituloLaboratorio} — Laboratorios — EnseñaIA | P4 | `{tituloLaboratorio}` = título del laboratorio |
| `comun.tituloPagina.examen` | Examen: {tituloLaboratorio} — EnseñaIA | P5 (hoy «Próximamente»; sirve igual en el Sprint 3) | `{tituloLaboratorio}` |
| `comun.tituloPagina.planes` | Planes para seguir aprendiendo — EnseñaIA | Pantalla de planes (`/planes`) — **nuevo, D-15** | — |

Nota: no estaban pedidas en la tarea, pero ADR-06 exige que los títulos de pestaña salgan de `interfaz.json`. Si la Dev Web prefiere otra ubicación, se mueven.

## 2. Catálogo de laboratorios — P3 (`laboratorios.*`)

| Clave | Texto | Dónde aparece | Variables |
|---|---|---|---|
| `laboratorios.titulo` | Laboratorios de capacitación | h1 (ya existía) | — |
| `laboratorios.avisoGuardado` | Tu avance se guarda solo en este navegador. Si entrás desde otra computadora, otro celular u otro navegador, no lo vas a ver. | Aviso informativo siempre visible (HU-06-CA4) | — |
| `laboratorios.recomendacionOrden` | Te recomendamos hacerlos en orden, empezando por el 1. Igual podés abrir el que quieras. | Debajo del título del nivel | — |
| `laboratorios.avance` | {aprobados} de {total} aprobados | Junto a la barra de avance del nivel (HU-06-CA2) | `{aprobados}`, `{total}` (números) |
| `laboratorios.avanceEtiqueta` | Avance del nivel | Nombre accesible de la barra de avance | — |
| `laboratorios.nivelBloqueado` | Bloqueado | Insignia del nivel bloqueado («Nivel 2 — Bloqueado») | — |
| `laboratorios.nivelDisponible.texto` | ¡Completaste el Nivel 1! Ya podés activar el siguiente nivel. | Nivel 2, cuando el Nivel 1 está completo (reemplaza a «Bloqueado») — **nuevo, D-15** | — |
| `laboratorios.nivelDisponible.botonActivar` | Activar | Botón del Nivel 2 que lleva a `/planes` — **nuevo, D-15** | — |
| `laboratorios.estados.noIniciado` | No iniciado | Insignia de estado de la tarjeta | — |
| `laboratorios.estados.videoVisto` | Video visto | Insignia de estado | — |
| `laboratorios.estados.aprobado` | Aprobado | Insignia de estado (se usa desde el Sprint 3) | — |
| `laboratorios.botonTarjeta.noIniciado` | Empezar | Botón de la tarjeta | — |
| `laboratorios.botonTarjeta.videoVisto` | Hacer el examen | Botón de la tarjeta | — |
| `laboratorios.botonTarjeta.aprobado` | Repasar | Botón de la tarjeta (desde el Sprint 3) | — |
| `laboratorios.proximamente.*` | (sin cambios) | Solo si el contenido no tiene laboratorios | — |

Nota sobre `laboratorios.proximamente`: con los 3 laboratorios cargados ya no se ve. **Se conserva** porque el esquema actual (`src/content/schemas.ts`) la exige y porque arquitectura §3 la usa como respaldo si no hubiera laboratorios. Si la Dev Web la quita del esquema, se puede borrar del JSON.

Nota: la duración de cada tarjeta usa `video.duracion` (sección 5).

### 2.1 Diálogo «Reiniciar mi progreso» — D1 (`laboratorios.reiniciar.*`)

| Clave | Texto | Dónde aparece |
|---|---|---|
| `laboratorios.reiniciar.boton` | Reiniciar mi progreso | Botón secundario al final del catálogo |
| `laboratorios.reiniciar.dialogo.titulo` | ¿Querés borrar todo tu avance? | Título del diálogo |
| `laboratorios.reiniciar.dialogo.texto` | Se van a borrar los videos vistos, las notas de los exámenes y los datos de tu certificado (tu nombre y el código). Los certificados que ya descargaste siguen siendo tuyos. Esto no se puede deshacer. | Cuerpo del diálogo (D-13: aclara que borra el certificado) |
| `laboratorios.reiniciar.dialogo.botonConfirmar` | Sí, borrar mi avance | Botón de confirmar |
| `laboratorios.reiniciar.dialogo.botonCancelar` | No, volver | Botón de cancelar |
| `laboratorios.reiniciar.hecho` | Listo, borramos tu avance. Podés empezar de nuevo cuando quieras. | Aviso de éxito tras confirmar (`role="status"`) |

### 2.2 Avisos del guardado (`laboratorios.avisos.*`)

| Clave | Texto | Cuándo |
|---|---|---|
| `laboratorios.avisos.sinGuardado` | Tu navegador no deja guardar el avance. Podés seguir usando la app, pero cuando la cierres no se va a recordar lo que hiciste. | El navegador no permite guardar (arquitectura §6.3 paso 1) |
| `laboratorios.avisos.datosDanados` | No pudimos leer tu avance anterior. Empezás de cero. | Datos guardados ilegibles o dañados (§6.3 paso 4) |
| `laboratorios.avisos.noSePudoGuardar` | No pudimos guardar tu avance en este navegador. Podés seguir, pero si cerrás la app puede que no se recuerde. | Falla al guardar (espacio lleno). Puede aparecer en P3 o en P4 |

## 3. Laboratorio — P4 (`laboratorio.*`)

| Clave | Texto | Dónde aparece | Variables |
|---|---|---|---|
| `laboratorio.volver` | Volver a los laboratorios | Enlace «←» arriba | — |
| `laboratorio.rotulo` | Laboratorio {numero} | Rótulo sobre el h1 | `{numero}` = orden del lab |
| `laboratorio.objetivoTitulo` | Objetivo | h2 sobre el objetivo | — |
| `laboratorio.estadoVideo.pendiente` | Todavía no viste el video completo. | Tarjeta de estado mientras no terminó | — |
| `laboratorio.estadoVideo.terminado` | ¡Terminaste el video! Ya podés hacer el examen. | Aviso de éxito al terminar (`role="status"`) | — |
| `laboratorio.estadoVideo.yaVisto` | Video visto. Podés volver a verlo cuando quieras. | Al entrar a un lab ya visto | — |
| `laboratorio.botonExamen` | Hacer el examen | Botón principal | — |
| `laboratorio.ayudaExamen` | Se habilita cuando termine el video. | Ayuda bajo el botón no disponible (`aria-describedby`) | — |
| `laboratorio.avisoPrimeroVideo` | Primero mirá el video completo. Después vas a poder hacer el examen. | Aviso al ser redirigido desde el examen sin haber visto el video (arquitectura §3, `{ aviso: "primeroVideo" }`) | — |

Nota: el estado «Ya aprobado» de P4 («Aprobado. Tu mejor nota: …» y «Hacer el examen de nuevo») queda para el Sprint 3, cuando existan las notas.

### 3.1 Examen «Próximamente» — P5 en este sprint (`laboratorio.examenProximamente.*`)

| Clave | Texto |
|---|---|
| `laboratorio.examenProximamente.titulo` | Próximamente |
| `laboratorio.examenProximamente.texto` | El examen de este laboratorio todavía no está listo. Lo estamos preparando. Mientras tanto, podés volver a ver el video o mirar los otros laboratorios. |
| `laboratorio.examenProximamente.botonLaboratorio` | Volver al laboratorio |
| `laboratorio.examenProximamente.botonCatalogo` | Ver los laboratorios |

## 4. Reproductor de video (`video.*`)

| Clave | Texto | Dónde aparece | Variables |
|---|---|---|---|
| `video.tituloReproductor` | Video del laboratorio: {titulo} | Atributo `title` del iframe (lector de pantalla) | `{titulo}` = título del lab |
| `video.duracion` | Video de {minutos} min | Tarjeta del catálogo (y P4 si se quiere) | `{minutos}` = duración redondeada |
| `video.cargando` | Cargando el video… | Marco gris mientras carga | — |
| `video.ayudaSubtitulos` | Para ver u ocultar los subtítulos, tocá el botón CC del reproductor. | Debajo del video, solo si `tieneSubtitulos` es `true` | — |
| `video.error.titulo` | No pudimos cargar el video | Estado de error, dentro del marco | — |
| `video.error.texto` | Puede que no tengas internet o que YouTube no responda. Probá de nuevo en unos segundos. | Estado de error | — |
| `video.error.botonReintentar` | Probar de nuevo | Botón principal del error | — |
| `video.error.botonYouTube` | Verlo en YouTube | Enlace a `youtube.com/shorts/{id}` | — |
| `video.error.avisoPestanaNueva` | (se abre en otra pestaña) | Se muestra junto a «Verlo en YouTube» y forma parte de su nombre accesible | — |
| `video.error.botonYaLoVi` | Ya lo vi | Solo en el estado de error (D-10) | — |
| `video.error.ayudaYaLoVi` | Si ya viste el video completo en YouTube, tocá «Ya lo vi» para habilitar el examen. | Ayuda junto a «Ya lo vi» | — |

Nota sobre `video.duracion`: los 3 videos duran 65, 51 y 66 segundos. Propongo redondear al minuto más cercano con mínimo 1 → los tres dicen «Video de 1 min».

Nota: el «Volvió la conexión» y la franja «Sin conexión» ya existen en `estado.conexionRecuperada` y `estado.sinConexion` (Sprint 1); no se duplican.

## 4 bis. Planes para seguir aprendiendo (`planes.*`) — nuevo, D-15

| Clave | Texto | Dónde aparece | Variables |
|---|---|---|---|
| `planes.titulo` | Planes para seguir aprendiendo | h1 de `/planes` | — |
| `planes.texto` | Próximamente. Estamos preparando los planes para que puedas continuar tu capacitación. Mientras tanto, podés repasar los laboratorios que ya hiciste. | Cuerpo del aviso | — |
| `planes.botonCatalogo` | Volver a los laboratorios | Botón principal | — |
| `planes.botonInicio` | Volver al inicio | Botón secundario | — |

Nota (D-15): por pedido del PO en la review del Sprint 2, al completar el Nivel 1 el Nivel 2 deja de decir «Bloqueado» y muestra «Activar», que lleva a esta pantalla. Hasta que se desarrolle, solo dice «Próximamente». Los textos no mencionan precios.

---

## 5. Niveles (`content/niveles.json`)

| Nivel | Título | Descripción | Texto si está bloqueado |
|---|---|---|---|
| 1 | Nivel 1 | Primeros pasos con la IA: editar una foto, animar una imagen y escribir un buen prompt. | Este nivel está siempre disponible. |
| 2 | Nivel 2 | Nuevos laboratorios para seguir practicando con la IA. | Para abrirlo, primero aprobá los 3 laboratorios del Nivel 1. |

Nota (D-15): el texto bloqueado del Nivel 2 es el texto exacto pedido por el PO en la review; se quitó «Sus laboratorios todavía están en preparación.».

Nota: el Nivel 1 nunca se muestra bloqueado, pero el esquema exige `textoBloqueado` en todos los niveles; por eso tiene un texto neutro. Los laboratorios no se listan en `niveles.json`: cada laboratorio indica su nivel.

## 6. Laboratorios (`content/laboratorios/`) — para aprobar en la review

| Lab | Título | Descripción (tarjeta) | Objetivo (P4) |
|---|---|---|---|
| 1 | Editar una foto con IA | Aprendé a usar Nano Banana, la herramienta de imágenes de Gemini, para aparecer en una foto con quien quieras o cambiar la ropa o el fondo. | Aprender a subir tus fotos a Gemini y a escribir un prompt claro para que la IA cree o edite una imagen como vos querés. |
| 2 | Animar una imagen con IA | Aprendé a darle movimiento a una foto o a un meme con Meta IA, gratis y sin instalar ninguna app nueva. | Aprender a pedirle a Meta IA que convierta una imagen fija en un video corto. |
| 3 | Escribir un buen prompt | Conocé las 6 reglas de oro para pedirle información a ChatGPT o a Gemini y recibir respuestas más claras y útiles. | Aprender a armar un prompt completo con rol, tarea, contexto, razonamiento, condiciones y formato. |

**Exámenes: BORRADOR** (se revisan y aprueban en el Sprint 3). Basados solo en los resúmenes del PO:
- Lab 01: 6 preguntas (herramienta, dónde entrar, qué fotos subir, orden del prompt, iluminación, idea principal).
- Lab 02: 5 preguntas (D-09): qué enseña, qué IA, costo, cómo se hace, dónde está Meta IA.
- Lab 03: 8 preguntas: una por cada regla (rol, tarea, contexto, razonamiento, condiciones, formato), la regla más importante y la idea principal. Si resulta largo para un video de 1 minuto, se puede bajar a 6 quitando «tarea» y «formato».

Los 3 videos figuran con `tieneSubtitulos: true`: tienen subtítulos automáticos en español, verificados por la Dev Web y confirmados por el PO (D-14). Por eso se muestra la ayuda del botón CC.

Nota (2026-11-20): el Director cambió el texto de `video.ayudaSubtitulos` de «Si querés subtítulos, tocá el botón CC del reproductor.» a «Para ver u ocultar los subtítulos, tocá el botón CC del reproductor.». Este borrador ya refleja el cambio.
