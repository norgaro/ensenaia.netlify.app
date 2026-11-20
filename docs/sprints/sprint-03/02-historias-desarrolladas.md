# Sprint 03 — Historias de usuario desarrolladas

> Estado: **criterios definidos; pendiente de implementación.** La columna «Cumple» y las secciones «Qué se construyó», «Decisiones» y «Limitaciones» se completan al cierre del desarrollo.
> Criterios fuente: `docs/backlog.md`. Diseño: `docs/ux.md` §7 y §8. Rutas: `docs/arquitectura.md` §3. Reglas de negocio: §6.2 y ADR-11. Textos: `content/` (`interfaz.json` › `examen`, `resultado`, `laboratorio.aprobado`).

## HU-07 · Rendir el examen del laboratorio (P5, `/laboratorios/:labId/examen`)
- **Historia:** Como usuario, quiero responder un examen corto sobre el video, para comprobar lo que aprendí.
- **Criterios de aceptación y estado:**
  | CA | Descripción | Cumple |
  |---|---|---|
  | HU-07-CA1 (refinado S3) | 5 a 8 preguntas, 3 o 4 opciones, una correcta, basadas solo en los resúmenes (D-04, D-05); Lab 02 con 5 (D-09). Lo verifica el test de contenido. | Pendiente |
  | HU-07-CA2 (refinado S3) | Una pregunta por pantalla, «Pregunta N de M» y barra de progreso accesible. | Pendiente |
  | HU-07-CA3 (refinado S3) | Sin elegir no se avanza (`aria-disabled` + ayuda); elegir no avanza solo; última pregunta: «Ver mi resultado». | Pendiente |
  | HU-07-CA4 (refinado S3) | Orden de preguntas y opciones distinto en cada intento (aleatorio inyectable); fijo dentro del intento. | Pendiente |
  | HU-07-CA5 (refinado S3) | Salir a mitad avisa que se pierden las respuestas (CA7 y CA8). | Pendiente |
  | HU-07-CA6 (refinado S3) | «Anterior» conserva las respuestas y permite cambiarlas; no aparece en la pregunta 1. | Pendiente |
  | HU-07-CA7 (refinado S3) | Diálogo D2 al tocar «Salir del examen» o «atrás»: foco en «Seguir con el examen», `Esc` sigue; «Salir y perder respuestas» vuelve a P4 sin guardar. | Pendiente |
  | HU-07-CA8 (refinado S3) | Aviso nativo del navegador al cerrar o recargar la pestaña con intento en curso. | Pendiente |
  | HU-07-CA9 (refinado S3) | Modo concentración: sin navegación principal, sin corrección durante el examen, sin límite de tiempo. | Pendiente |
  | HU-07-CA10 (refinado S3) | `/examen` con video no visto → P4 con aviso «Primero mirá el video»; no se inicia intento. | Pendiente |
  | HU-07-CA11 (refinado S3) | Laboratorio inexistente → P8 variante «laboratorio». | Pendiente |
  | HU-07-CA12 (refinado S3) | Estado de carga con «Cargando…»; todos los textos salen de `content/`. | Pendiente |
  | HU-07-CA13 (refinado S3) | Foco al enunciado, teclado, opciones ≥ 56 px, no solo color, sin scroll horizontal (320/375/768/1280), título de pestaña, axe sin críticos. | Pendiente |
- **Trazabilidad:** ux.md §7.1 (P5), §8, D2 · arquitectura §3 (P5), §6.2 (mezcla), ADR-11 · D-04, D-05, D-06, D-09.
- **Qué se construyó:** (a completar al cierre)
- **Decisiones tomadas durante el sprint:** (a completar)
- **Limitaciones conocidas:** las respuestas de un intento no se guardan (solo en memoria): recargar durante el examen lo reinicia.

## HU-08 · Ver mi resultado y aprender de los errores (P6, `/laboratorios/:labId/resultado`)
- **Historia:** Como usuario, quiero ver mi nota y qué respondí mal, para reforzar lo que no entendí.
- **Criterios de aceptación y estado:**
  | CA | Descripción | Cumple |
  |---|---|---|
  | HU-08-CA1 (refinado S3) | Nota en porcentaje y cantidad («5 de 6»), aviso «Aprobaste» / «Todavía no aprobaste»; foco y anuncio al llegar. | Pendiente |
  | HU-08-CA2 (refinado S3) | Por cada error: enunciado, mi respuesta, la correcta y explicación; sin «minuto del video» (D-04); 100 % sin lista. | Pendiente |
  | HU-08-CA3 (refinado S3) | No aprobó: cuántas necesitaba, «Intentar de nuevo» (sin límite, orden mezclado) y «Volver a ver el video». | Pendiente |
  | HU-08-CA4 (refinado S3) | Aprobó: queda *Aprobado*, se guarda mejor nota, intentos y fecha; sobrevive a recargar. | Pendiente |
  | HU-08-CA5 (refinado S3) | Aprobación con enteros: `correctas × 10 ≥ total × 7` (5→4, 6→5, 7→5, 8→6); 4 de 6 = 67 % no aprueba. | Pendiente |
  | HU-08-CA6 (refinado S3) | La mejor nota solo sube; cada intento terminado suma 1; el abandonado no suma. | Pendiente |
  | HU-08-CA7 (refinado S3) | Un intento peor no quita *Aprobado*; P6 dice «Tu mejor nota sigue siendo X %». | Pendiente |
  | HU-08-CA8 (refinado S3) | Resultado sin intento en memoria → P4 con aviso; la nota aprobada guardada se ve en P4. | Pendiente |
  | HU-08-CA9 (refinado S3) | «Atrás» desde P6 vuelve a P4, no al examen (`replace`). | Pendiente |
  | HU-08-CA10 (refinado S3) | P4 de laboratorio aprobado: «Aprobado. Tu mejor nota: X %» y «Hacer el examen de nuevo» (parte movida de HU-05-CA7). | Pendiente |
  | HU-08-CA11 (refinado S3) | P3: «N de 3 aprobados» sube al aprobar; con los 3 aprobados el Nivel 2 muestra «Activar» → `/planes` (D-15); con 2 sigue «Bloqueado». | Pendiente |
  | HU-08-CA12 (refinado S3) | Tras aprobar: primario «Volver a los laboratorios», secundario «Hacer el examen de nuevo». | Pendiente |
  | HU-08-CA13 (refinado S3) | Sin permiso de guardado: se ve el resultado y un aviso de que no se guardó. | Pendiente |
  | HU-08-CA14 (refinado S3) | Sin scroll horizontal (320/375/768/1280), foco al título, título de pestaña, textos desde `content/`, axe sin críticos. | Pendiente |
- **Trazabilidad:** ux.md §7.2 (P6), §2 (notas de ruta) · arquitectura §3 (P6), §6.1 (`intentos`, `mejorNota`, `aprobado`, `aprobadoEn`), §6.2, ADR-11 · D-04, D-05, D-15 · HU-05-CA7 (parte movida) · HU-06-CA2, CA5.
- **Qué se construyó:** (a completar al cierre)
- **Decisiones tomadas durante el sprint:** (a completar)
- **Limitaciones conocidas:** el detalle del resultado no se guarda (solo la mejor nota y «Aprobado»).

## Parte movida del Sprint 2 (HU-05-CA7)
«Si ya está aprobado se ve la mejor nota y «Hacer el examen de nuevo»» se verifica en **HU-08-CA10**. HU-05-CA7 queda cumplido en el S2 solo en su parte «video visto».

## Matriz pantalla ↔ HU ↔ decisiones
| Pantalla | Ruta | HU | Decisiones |
|---|---|---|---|
| P5 Examen | `/laboratorios/:labId/examen` | HU-07 | D-04, D-05, D-06, D-09 |
| D2 Salir del examen | sin ruta (sobre P5) | HU-07-CA7, CA8 | ux.md decisión 5 |
| P6 Resultado | `/laboratorios/:labId/resultado` | HU-08 | D-04, D-05 |
| P4 Laboratorio (estado aprobado) | `/laboratorios/:labId` | HU-08-CA10 (de HU-05-CA7), HU-07-CA10, HU-08-CA8 | D-06 |
| P3 Catálogo (avance y Nivel 2) | `/laboratorios` | HU-08-CA11 | D-15 |
| P8 No encontrada, variante «laboratorio» | `*` | HU-07-CA11 | — |

## Fuera de alcance del Sprint 3
Nivel completado, felicitación de nivel, «Siguiente laboratorio» y «Obtener mi certificado» (HU-09, HU-10, Sprint 4); «Quiero más laboratorios» (HU-11, a revisar con el PO en la planificación del Sprint 4 por D-15); planes pagos (`/planes` sigue en «Próximamente»); guardar respuestas de un intento; límite de tiempo; «minuto del video» (D-04).

## Dudas abiertas
- Supuesto: recargar en `/examen` con el video visto empieza un intento nuevo (preguntas mezcladas de nuevo); lo confirma Arquitecta/Dev Web al implementar.
- Supuesto: «Hacer el examen de nuevo» como botón secundario en P6 tras aprobar (ux.md lo marca «opcional»); si el PO prefiere solo «Volver a los laboratorios», se quita HU-08-CA12 parcialmente.
- Pendiente de la review: el PO aprueba las preguntas y explicaciones de los 3 exámenes (documento de la Contenidista).
