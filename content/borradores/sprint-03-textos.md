# Textos del Sprint 3 — BORRADOR

> **Estado:** BORRADOR de la Contenidista, 2026-11-20. Pendiente de revisión del Director y **aprobación del PO**. No se publica sin esa aprobación.
> **Historias:** HU-07 (examen), HU-08 (resultado), parte de HU-05-CA7 (laboratorio aprobado en P4).
> **Pantallas (según `docs/ux.md` §7):** P5 Examen, D2 «Salir del examen», P6 Resultado, P4 estado «Ya aprobado».
> **Archivos:** `content/interfaz.json` (claves nuevas: `comun.tituloPagina.resultado`, `laboratorio.aprobado`, `examen`, `resultado`) y `content/laboratorios/*.json` (preguntas revisadas; ver `content/borradores/sprint-03-preguntas.md`).

## Cómo leer este borrador

- Cada fila es una **clave** del JSON (ruta dentro de `interfaz.json`) con su texto.
- Lo que está entre llaves, como `{total}`, es un **dato que completa la app**. Cada plantilla usa todas sus variables y solo esas.
- Las notas que empiezan con «Nota:» son para el equipo. **No se muestran** en la app.

Nota para la Dev Web: el esquema de `interfaz.json` es estricto. Hasta que se agreguen estas claves a `src/content/schemas.ts`, `npm run validate:content` va a marcar las claves nuevas como sobrantes. `laboratorio.examenProximamente` **sigue en el JSON**; se borra cuando se quite del esquema junto con la pantalla «Próximamente».

---

## 1. Título de la pestaña (`comun.tituloPagina`)

| Clave | Texto | Pantalla | Variables |
|---|---|---|---|
| `comun.tituloPagina.examen` | Examen: {tituloLaboratorio} — EnseñaIA | P5 (ya existía) | `{tituloLaboratorio}` |
| `comun.tituloPagina.resultado` | Resultado: {tituloLaboratorio} — EnseñaIA | P6 — **nuevo** | `{tituloLaboratorio}` |

Nota: `resultado` no estaba pedida en la tarea, pero ADR-06 exige que el título de pestaña salga de `interfaz.json`.

## 2. Laboratorio aprobado — P4 (`laboratorio.aprobado`)

| Clave | Texto | Dónde aparece | Variables |
|---|---|---|---|
| `laboratorio.aprobado.texto` | Aprobado. Tu mejor nota: {nota} % | Tarjeta de estado de P4 si el lab está aprobado (reemplaza a «Video visto…») | `{nota}` = mejor nota guardada (entero 0–100) |
| `laboratorio.aprobado.botonRepetir` | Hacer el examen de nuevo | Botón secundario en P4 (reemplaza a «Hacer el examen») | — |

## 3. Examen — P5 (`examen`)

| Clave | Texto | Dónde aparece | Variables |
|---|---|---|---|
| `examen.encabezado` | Examen: {tituloLaboratorio} | Cabecera mínima del modo concentración | `{tituloLaboratorio}` |
| `examen.botonSalir` | Salir del examen | Botón de la cabecera; abre D2 | — |
| `examen.contador` | Pregunta {actual} de {total} | Arriba de la barra de progreso (HU-07-CA2) | `{actual}`, `{total}` (números) |
| `examen.progresoEtiqueta` | Avance del examen | Nombre accesible de la barra (`role="progressbar"`) | — |
| `examen.botonAnterior` | Anterior | Botón secundario, desde la pregunta 2 | — |
| `examen.botonSiguiente` | Siguiente | Botón principal, preguntas 1 a N-1 | — |
| `examen.botonVerResultado` | Ver mi resultado | Botón principal en la última pregunta | — |
| `examen.ayudaElegir` | Elegí una respuesta para poder seguir. | Ayuda visible mientras no hay opción elegida (HU-07-CA3); asociada al botón con `aria-describedby` | — |

Nota: la tarea decía «Ver resultado»; usé «Ver mi resultado», que es el texto de `docs/ux.md` §7.1.
Nota: el enunciado de cada pregunta es el `<legend>` del grupo de opciones y sale del JSON del laboratorio. Para anunciar el número de pregunta al avanzar alcanza con `examen.contador`; no hace falta otra clave.
Nota: el aviso al cerrar o recargar la pestaña es el nativo del navegador (no admite texto propio).

### 3.1 Diálogo «Salir del examen» — D2 (`examen.dialogoSalir`)

| Clave | Texto | Dónde aparece |
|---|---|---|
| `examen.dialogoSalir.titulo` | ¿Querés salir del examen? | Título del diálogo |
| `examen.dialogoSalir.texto` | Si salís ahora, vas a perder las respuestas que diste. Después podés empezar el examen de nuevo cuando quieras. | Cuerpo |
| `examen.dialogoSalir.botonQuedarse` | Seguir con el examen | Botón principal, **foco inicial** (opción segura) |
| `examen.dialogoSalir.botonSalir` | Salir y perder las respuestas | Botón destructivo |

## 4. Resultado — P6 (`resultado`)

| Clave | Texto | Dónde aparece | Variables |
|---|---|---|---|
| `resultado.titulo` | Resultado: {tituloLaboratorio} | h1 de P6 | `{tituloLaboratorio}` |
| `resultado.nota` | {nota} % | Nota grande de la tarjeta | `{nota}` = nota de este intento (entero, redondeado) |
| `resultado.correctas` | {correctas} de {total} respuestas correctas | Debajo de la nota | `{correctas}`, `{total}` |
| `resultado.aprobaste.titulo` | ¡Aprobaste! | Aviso de éxito (≥ 70 %) | — |
| `resultado.aprobaste.mejorNota` | Tu mejor nota: {nota} % | Debajo, cuando este intento es la mejor nota (o la iguala) | `{nota}` = mejor nota guardada |
| `resultado.noAprobaste.titulo` | Todavía no aprobaste | Aviso ámbar (< 70 %) | — |
| `resultado.noAprobaste.tituloYaAprobado` | Esta vez no llegaste al 70 % | Aviso ámbar (< 70 %) **en lugar de** «Todavía no aprobaste», cuando el laboratorio ya estaba aprobado — **nuevo, agregado por el Director** (responde a OBS-S3-01) | — |
| `resultado.noAprobaste.paraAprobar` | Para aprobar necesitás el 70 %: {necesarias} de {total} respuestas correctas. | Debajo de la nota, si no aprobó | `{necesarias}` = mínimo de correctas para aprobar (5 de 7, 4 de 5, 6 de 8, según arquitectura §6.2); `{total}` |
| `resultado.noAprobaste.animo` | No te preocupes: es normal que no salga a la primera. Repasá las respuestas de abajo y probá otra vez. Podés intentarlo todas las veces que quieras. | Debajo, si no aprobó | — |
| `resultado.mejorNotaSigue` | Este laboratorio sigue aprobado. Tu mejor nota sigue siendo {nota} %. | Si ya estaba aprobado y este intento sacó menos que la mejor nota (aprobado o no) | `{nota}` = mejor nota guardada |
| `resultado.todasBien` | ¡Todas bien! Respondiste correctamente todas las preguntas. | En lugar de «Para repasar», si sacó 100 % | — |
| `resultado.nivelCompleto` | ¡Felicitaciones! Aprobaste todos los laboratorios del Nivel {nivel}. En la lista de laboratorios ya podés activar el siguiente nivel. | Arriba de la nota, cuando con este intento quedan aprobados todos los labs del nivel (D-15) | `{nivel}` = número de nivel |
| `resultado.botonReintentar` | Intentar de nuevo | Si no aprobó: botón principal (HU-08-CA3). Si aprobó, el secundario es `laboratorio.aprobado.botonRepetir` «Hacer el examen de nuevo» (HU-08-CA12) | — |
| `resultado.botonVideo` | Volver a ver el video | Si no aprobó: secundario → P4 | — |
| `resultado.botonLaboratorios` | Volver a los laboratorios | Si aprobó: botón principal → P3 | — |
| `resultado.noDisponible` | No encontramos el resultado de tu último examen. Puede pasar si recargaste la página. Podés hacer el examen de nuevo cuando quieras. | Aviso en P4 tras la redirección desde P6 sin intento en memoria (arquitectura §3) | — |
| `resultado.noSePudoGuardar` | No pudimos guardar tu resultado en este navegador. Si querés, anotá tu nota. | Aviso en P6 si falla el guardado (ux.md §7.2, Estados) | — |

Nota sobre `resultado.nivelCompleto`: en el Sprint 4 este mensaje cambia para llevar al certificado (HU-09). Por ahora acompaña a D-15 («Activar» en el Nivel 2).
Nota: ux.md menciona un botón «Siguiente laboratorio» (si hay) para cuando se aprueba. No lo agregué porque no estaba en la tarea; si la Dev Web lo implementa, propongo `resultado.botonSiguienteLaboratorio` = «Ir al siguiente laboratorio».

### 4.1 Revisión de respuestas incorrectas (`resultado.repaso`)

| Clave | Texto | Dónde aparece | Variables |
|---|---|---|---|
| `resultado.repaso.titulo` | Para repasar ({cantidad}) | h2 de la lista de errores | `{cantidad}` = cantidad de respuestas incorrectas |
| `resultado.repaso.pregunta` | Pregunta {numero} | Rótulo de cada tarjeta | `{numero}` = número de la pregunta en el orden de ese intento |
| `resultado.repaso.tuRespuesta` | Tu respuesta: | Con icono ✖, seguido del texto de la opción elegida | — |
| `resultado.repaso.respuestaCorrecta` | Respuesta correcta: | Con icono ✔, seguido del texto de la opción correcta | — |
| `resultado.repaso.porQue` | Por qué: | Seguido de la `explicacion` de la pregunta | — |

### 4.2 Anuncio para lector de pantalla (`resultado.anuncio`)

Al llegar a P6 se anuncia el resultado completo (ux.md §7.2).

| Clave | Texto | Variables |
|---|---|---|
| `resultado.anuncio.aprobaste` | Aprobaste. Tu nota es {nota} por ciento: {correctas} de {total} respuestas correctas. | `{nota}`, `{correctas}`, `{total}` |
| `resultado.anuncio.noAprobaste` | Todavía no aprobaste. Tu nota es {nota} por ciento: {correctas} de {total} respuestas correctas. | `{nota}`, `{correctas}`, `{total}` |

Nota: se escribe «por ciento» con letras para que el lector de pantalla lo lea bien.

## 5. Preguntas de los exámenes

Ver `content/borradores/sprint-03-preguntas.md` (documento para el PO). Resumen: Lab 01 con 7 preguntas, Lab 02 con 5 (D-09), Lab 03 con 8.
