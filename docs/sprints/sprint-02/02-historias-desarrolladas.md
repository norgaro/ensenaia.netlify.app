# Sprint 02 — Historias de usuario desarrolladas

> Estado: **criterios definidos; pendiente de implementación.** La columna «Cumple» y las secciones «Qué se construyó» se completan al cierre del desarrollo.
> Criterios fuente: `docs/backlog.md`. Diseño: `docs/ux.md` §6. Rutas: `docs/arquitectura.md` §3. Video: §5. Progreso: §6. Textos: `content/`.

## HU-04 · Catálogo de laboratorios por nivel (P3, `/laboratorios`)
- **Historia:** Como usuario, quiero ver los laboratorios disponibles organizados por nivel, para saber qué puedo hacer y en qué orden.
- **Criterios de aceptación y estado:**
  | CA | Descripción | Cumple |
  |---|---|---|
  | HU-04-CA1 | Nivel 1 con 3 laboratorios habilitados, por `orden` (`lab-01-editar-foto-con-ia`, `lab-02-animar-imagen-con-ia`, `lab-03-escribir-un-buen-prompt`); cada tarjeta enlaza a `/laboratorios/:labId`. | Cumple |
  | HU-04-CA2 | Cada tarjeta: título, descripción corta, duración («Video de 1 min») y estado No iniciado / Video visto / Aprobado. | Cumple |
  | HU-04-CA3 | Nivel 2 bloqueado, con texto de cómo desbloquearlo; no es enlace. | Cumple |
  | HU-04-CA4 (refinado S2) | Agregar un laboratorio = agregar su JSON en `content/laboratorios/`, sin tocar código (test con laboratorio de prueba). | Cumple |
  | HU-04-CA5 (refinado S2) | Estado de carga (3 esqueletos) y de error de contenido («Probar de nuevo» + «Volver al inicio»). | Cumple |
  | HU-04-CA6 (refinado S2) | `/laboratorios/<id inexistente>` → P8 variante «laboratorio». | Cumple |
  | HU-04-CA7 (refinado S2) | Sin scroll horizontal a 320/375/768/1280 px; 3 columnas ≥ 1024 px, 1 columna debajo. | Cumple |
  | HU-04-CA8 (refinado S2) | Pestaña «Laboratorios» con `aria-current`, foco en `h1`, título de pestaña. | Cumple |
- **Trazabilidad:** ux.md §6.1 (P3) · arquitectura §3 (rutas), §4 (`niveles.json`, `laboratorios/*.json`) · HU-12 · HU-03-CA8/CA9.
- **Qué se construyó:** (a completar al cierre)
- **Decisiones tomadas durante el sprint:** (a completar)
- **Limitaciones conocidas:** (a completar)

## HU-05 · Ver el video del laboratorio (P4, `/laboratorios/:labId`)
- **Historia:** Como usuario, quiero ver el video del laboratorio dentro de la app, para aprender el tema antes de rendir el examen.
- **Criterios de aceptación y estado:**
  | CA | Descripción | Cumple |
  |---|---|---|
  | HU-05-CA1 | Se ven número, título, objetivo y video incrustado (`youtube-nocookie.com`, `title` accesible, sin autoplay) y enlace «Volver a los laboratorios». | Cumple |
  | HU-05-CA2 (refinado S2) | Controles (reproducir, pausar, volumen, pantalla completa) los da YouTube; la app garantiza controles visibles y `allowfullscreen`. | Cumple |
  | HU-05-CA3 (refinado S2) | Subtítulos los da YouTube; si `tieneSubtitulos: true` se muestra la ayuda «botón CC», si no, no. | Cumple |
  | HU-05-CA4 (refinado S2) | Al llegar al final (ENDED o ≤ 1 s) se marca visto, aviso de éxito (`role="status"`, sin robar foco) y se habilita «Hacer el examen» (→ `/laboratorios/:labId/examen`, «Próximamente»). Adelantar cuenta como visto (ADR-08). Antes: botón `aria-disabled` con ayuda. | Cumple |
  | HU-05-CA5 (refinado S2) | Video no carga (script falla/> 10 s, error del reproductor, sin conexión) → mensaje claro + «Probar de nuevo», «Verlo en YouTube», «Ya lo vi» (D-10); la app no se rompe. «Ya lo vi» guarda origen manual y habilita el examen. | Cumple |
  | HU-05-CA6 (refinado S2) | Si el video carga bien, «Ya lo vi» no existe; si un reintento carga, desaparece. | Cumple |
  | HU-05-CA7 (refinado S2) | Laboratorio ya visto: examen disponible desde el inicio y mensaje «Video visto…»; si ya aprobado, mejor nota y «Hacer el examen de nuevo». | Cumple (parte «aprobado» movida a S3 / HU-08) |
  | HU-05-CA8 (refinado S2) | Sin conexión: estado de error + franja global; reintento automático al volver. | Cumple |
  | HU-05-CA9 (refinado S2) | Reproductor 9:16, alto ≤ 75 % de la pantalla; dos columnas ≥ 768 px; sin scroll horizontal. | Cumple |
  | HU-05-CA10 (refinado S2) | Pestaña «Laboratorios» marcada, foco en `h1`, título de pestaña. | Cumple |
- **Trazabilidad:** ux.md §6.2 (P4) · arquitectura §3, §5 (§5.2 detección del final, §5.4 errores y «Ya lo vi»), ADR-08 · D-03 rev., D-06, D-10.
- **Qué se construyó:** (a completar al cierre)
- **Decisiones tomadas durante el sprint:** (a completar)
- **Limitaciones conocidas:** pruebas automáticas con reproductor simulado; la prueba con YouTube real la hace el PO en la review.

## HU-06 · Guardar mi progreso (`localStorage`, diálogo D1)
- **Historia:** Como usuario, quiero que la app recuerde lo que ya hice, para continuar donde lo dejé.
- **Criterios de aceptación y estado:**
  | CA | Descripción | Cumple |
  |---|---|---|
  | HU-06-CA1 | Tras ver un video y recargar/reabrir, el laboratorio sigue «Video visto» (aprobar examen: desde Sprint 3). | Cumple |
  | HU-06-CA2 (refinado S2) | Avance «N de 3 aprobados» con texto y barra («0 de 3» sin progreso). Orden recomendado, no obligatorio: cualquier laboratorio se puede abrir. | Cumple |
  | HU-06-CA3 (refinado S2) | «Reiniciar mi progreso» → D1 que aclara que borra también el certificado guardado (D-13); «Cancelar» enfocado primero; confirmar borra `ensenaia.progreso` y todo vuelve a «No iniciado»; cancelar/`Esc` no borra y devuelve el foco. | Cumple |
  | HU-06-CA4 | Aviso en lenguaje simple: el progreso se guarda solo en este navegador. | Cumple |
  | HU-06-CA5 (refinado S2) | Navegador sin guardado → la app sigue en memoria y muestra aviso. | Cumple |
  | HU-06-CA6 (refinado S2) | Datos dañados → respaldo en `ensenaia.progreso.respaldo`, empezar de cero y aviso suave. | Cumple |
  | HU-06-CA7 (refinado S2) | Laboratorios del progreso que ya no existen en el contenido se conservan pero se ignoran. | Cumple |
  | HU-06-CA8 (refinado S2) | Marcar visto es idempotente y no pisa «Aprobado». | Cumple |
- **Trazabilidad:** ux.md §6.1 (avisos y estados), D1 (§2 y §3.5 diálogos) · arquitectura §6 (modelo v1, reglas, datos dañados), ADR-07 · D-13.
- **Qué se construyó:** (a completar al cierre)
- **Decisiones tomadas durante el sprint:** (a completar)
- **Limitaciones conocidas:** el progreso es por navegador y por equipo; sin sincronización (HU-16, post-MVP).

## Cambios pedidos en la review del PO (2026-11-20)
- **D-15 — Nivel 2 «Bloqueado» o «Activar».** Nuevo texto de bloqueo: «Para abrirlo, primero aprobá los 3 laboratorios del Nivel 1.». Con el Nivel 1 completo (3 laboratorios aprobados) desaparece «Bloqueado», se muestra `laboratorios.nivelDisponible.texto` y el botón «Activar», que lleva a `/planes` (P10 provisoria, «Próximamente», con botones a `/laboratorios` y `/`). Regla en `docs/arquitectura.md` §6.2 (`levelAccess`) y ruta en §3 (P10). Modifica el alcance de HU-04-CA3. Casos de prueba: D-15-CA1 a D-15-CA6 (ver 03-plan-de-pruebas.md). Afecta a HU-11 (Sprint 4).
- **BUG-S2-05 — `iniciar_app.bat`.** Se corrigió el fin de línea (LF a CRLF) y se agregó `.gitattributes` (`*.bat text eol=crlf`). Caso de prueba: BAT-S2.

## Matriz pantalla ↔ HU ↔ decisiones
| Pantalla | Ruta | HU | Decisiones |
|---|---|---|---|
| P3 Catálogo | `/laboratorios` | HU-04, HU-06 | D-13 (vía D1), D-15 |
| D1 Reiniciar mi progreso | sin ruta (sobre P3) | HU-06-CA3 | D-13 |
| P4 Laboratorio | `/laboratorios/:labId` | HU-05 | D-03 rev., D-06, D-10 |
| P5 Examen (aviso «Próximamente») | `/laboratorios/:labId/examen` | HU-05-CA4 (examen real: HU-07, Sprint 3) | D-06 |
| P10 Planes (provisoria) | `/planes` | D-15 (review S2) | D-15 |
| P8 No encontrada, variante «laboratorio» | `*` / `:labId` inexistente | HU-04-CA6 | — |

## Fuera de alcance del Sprint 2
Examen y resultado (Sprint 3); nivel completado, certificado y «Quiero más laboratorios» (Sprint 4); publicación (Sprint 5). Contar «aprobados» queda en 0 hasta el Sprint 3. «Minuto del video» (HU-08-CA2) no aplica.

## Dudas abiertas
- Ninguna para el PO. Pendiente de la review: aprobar títulos, descripciones y objetivos de los 3 laboratorios (los redacta el Contenidista).
- Supuesto: si algún Short no permite incrustarse (error 101/150), se muestra el estado de error con «Verlo en YouTube» y «Ya lo vi»; el Dev Web lo verifica primero y el Director avisa al PO antes de seguir.
