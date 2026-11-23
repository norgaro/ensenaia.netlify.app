# Sprint 04 — Historias de usuario desarrolladas

> Estado: **criterios definidos; pendiente de implementación.** La columna «Cumple» y las secciones «Qué se construyó», «Decisiones» y «Limitaciones» se completan al cierre del desarrollo.
> Criterios fuente: `docs/backlog.md`. Diseño: `docs/ux.md` §9.1. Rutas: `docs/arquitectura.md` §3. Progreso: §6.1 y §6.2. Certificado: §7 y ADR-09. Textos: `content/certificado.json` y `interfaz.json`.

## HU-09 · Completar un nivel (P6, P3 y acceso a P7)
- **Historia:** Como usuario, quiero saber cuándo completé un nivel, para sentir que avancé y obtener mi certificado.
- **Criterios de aceptación y estado:**
  | CA | Descripción | Cumple |
  |---|---|---|
  | HU-09-CA1 (refinado S4) | Al aprobar el último laboratorio, P6 muestra la felicitación de nivel (existe desde S3) y el botón «Obtener mi certificado» → `/niveles/1/certificado`. Sin felicitación si el nivel ya estaba completado. | Pendiente |
  | HU-09-CA2 (refinado S4) | Nivel completado: «Obtener mi certificado» en el catálogo (P3). No completado: el botón no se muestra en ningún lugar. | Pendiente |
  | HU-09-CA3 (refinado S4) | Nivel completado: insignia «Completado» (icono + texto) en el catálogo; «Reiniciar mi progreso» la quita. | Pendiente |
  | HU-09-CA4 (refinado S4) | «Completado» y el botón se derivan del progreso (no se guardan); un 4.º laboratorio nuevo quita «Completado» pero no el certificado emitido. | Pendiente |
  | HU-09-CA5 (refinado S4) | Con el nivel completado y el siguiente sin laboratorios sigue el botón «Activar» (D-15); no hay «Quiero más laboratorios» (D-16). | Pendiente |
  | HU-09-CA6 (refinado S4) | Sin scroll horizontal (320/375/768/1280), textos desde `content/`, axe sin críticos. | Pendiente |
- **Trazabilidad:** ux.md §9.1 · arquitectura §6.2 (nivel completado, `levelAccess`) · D-15, D-16 · HU-08-CA11, CA12 · HU-06-CA3.
- **Qué se construyó:** (a completar al cierre)
- **Decisiones tomadas durante el sprint:** (a completar)
- **Limitaciones conocidas:** (a completar)

## HU-10 · Descargar mi certificado (P7, `/niveles/:nivel/certificado`)
- **Historia:** Como usuario que completó un nivel, quiero descargar un certificado en PDF, para guardarlo, imprimirlo o compartirlo.
- **Criterios de aceptación y estado:**
  | CA | Descripción | Cumple |
  |---|---|---|
  | HU-10-CA1 (refinado S4) | Formulario Nombre y Apellido obligatorios, vista previa y botón; vacío → `aria-disabled` con ayuda, errores y foco al primer campo con error. | Pendiente |
  | HU-10-CA2 (refinado S4) | PDF A4 horizontal con logo ✦ + EnseñaIA (D-17), «emitido por EnseñaIA», nombre, nivel, 3 laboratorios, fecha en palabras es-AR y código; sin firma (D-18). | Pendiente |
  | HU-10-CA3 (refinado S4) | Archivo `Certificado-EnsenaIA-Nivel{n}-{nombre}-{apellido}.pdf` sin tildes ni símbolos; se abre en Edge y Chrome. | Pendiente |
  | HU-10-CA4 (refinado S4) | Al volver más tarde: datos guardados, «Descargar de nuevo», mismo código y misma fecha de la primera emisión. | Pendiente |
  | HU-10-CA5 (refinado S4) | Nivel no completado → `/laboratorios` con aviso; sin formulario ni descarga. | Pendiente |
  | HU-10-CA6 (refinado S4) | Validaciones: letras con tildes/ü/ñ, espacios, apóstrofo, guion; máx. 40; espacios de los extremos recortados. | Pendiente |
  | HU-10-CA7 (refinado S4) | Vista previa igual al PDF (misma función de armado); oculta para lectores de pantalla y reemplazada por «Se va a incluir». | Pendiente |
  | HU-10-CA8 (refinado S4) | Código `EIA-N{n}-XXXX-XXXX` Crockford Base32 con `crypto.getRandomValues`; se genera una vez por nivel. | Pendiente |
  | HU-10-CA9 (refinado S4) | Estados: «Preparando…» (`aria-busy`), éxito con código y «Descargar de nuevo», error con «Probar de nuevo» sin guardar datos a medias; falla de guardado local avisa pero descarga. | Pendiente |
  | HU-10-CA10 (refinado S4) | «Cambiar mi nombre»: nuevo nombre, mismo código y misma fecha; se puede cancelar. | Pendiente |
  | HU-10-CA11 (refinado S4) | Nivel inexistente o no numérico → P8. | Pendiente |
  | HU-10-CA12 (refinado S4) | «Reiniciar mi progreso» borra el certificado (D-13); al volver a completar, formulario vacío y código nuevo. | Pendiente |
  | HU-10-CA13 (refinado S4) | Sin internet: formulario, vista previa y descarga funcionan (jsPDF y fuente incluidas). | Pendiente |
  | HU-10-CA14 (refinado S4) | Esqueleto «Cargando…»; error de contenido con «Probar de nuevo» y «Volver al inicio»; enlace «Volver a los laboratorios». | Pendiente |
  | HU-10-CA15 (refinado S4) | 1 columna en celular, 2 en ≥ 1024 px; sin scroll horizontal; `autocomplete`; foco al `h1`; título de pestaña; botones ≥ 44 px; axe sin críticos. | Pendiente |
- **Trazabilidad:** ux.md §9.1 · arquitectura §3 (P7), §6.1 (`certificados`), §7.1–7.3, ADR-09 · D-13, D-17, D-18 · HU-06-CA3, CA5.
- **Qué se construyó:** (a completar al cierre)
- **Decisiones tomadas durante el sprint:** (a completar)
- **Limitaciones conocidas:** el certificado no tiene validez oficial ni se puede verificar en línea (HU-17, post-MVP); el código sirve como referencia.

## Matriz pantalla ↔ HU ↔ decisiones
| Pantalla | Ruta | HU | Decisiones |
|---|---|---|---|
| P7 Certificado | `/niveles/:nivel/certificado` | HU-10 | D-13, D-17, D-18 |
| P6 Resultado (felicitación + botón) | `/laboratorios/:labId/resultado` | HU-09-CA1 | — |
| P3 Catálogo («Completado», «Obtener mi certificado») | `/laboratorios` | HU-09-CA2 a CA5, HU-10-CA5, CA12 | D-13, D-15, D-16 |
| P8 No encontrada | `*` | HU-10-CA11 | — |

## Fuera de alcance del Sprint 4
Verificar un certificado por internet (HU-17); «Quiero más laboratorios» (HU-11, descartada por D-16); planes pagos (`/planes` sigue «Próximamente»); firma o responsable en el certificado (D-18); notas por laboratorio en el PDF (supuesto); calidad general y 4.º laboratorio (Sprint 5); impresión con diseño propio fuera del PDF.

## Inconsistencias detectadas en otros documentos (no las edito, avisar a su dueño)
- `docs/ux.md` §9.1 todavía incluye el bloque «Quiero más laboratorios» y §9.2 completa (HU-11): queda sin efecto por D-16. Además la felicitación con la lista de laboratorios y notas se describe dentro de P7, pero el código la tiene en P6 (`ResultView`, texto `resultado.nivelCompleto`); para este sprint se toma P6 como lugar de la felicitación.
- `docs/ux.md` §9.1 dice «Nivel 1 · 19/11/2026» en la vista previa, mientras que §9.1 y arquitectura §7.1 piden la fecha en palabras. Se usa fecha en palabras.
- `docs/ux.md` §9.1 y arquitectura §7.1 mencionan «logo opcional (D-07)»: reemplazado por D-17 (✦ + EnseñaIA). Arquitectura §6.1 conserva `pedidosMasLaboratorios` (HU-11), que ya no se usa; arquitectura §7.2 marca «Cambiar mi nombre» como condicional a ux.md: queda aprobado por el sprint.
- `ux.md` §9.1 indica «Descargar mi certificado» como botón y el sprint pide «Obtener mi certificado» en el catálogo/P6: son dos botones distintos (el segundo lleva a P7).

## Dudas abiertas
- Fecha y código en la vista previa antes de la primera descarga: supuesto, se muestra la fecha de hoy y el código no aparece hasta descargar. Confirmar con el PO.
- Supuesto: el PDF no muestra la nota de cada laboratorio, solo su título. Si el PO la quiere, se agrega a HU-10-CA2.
- Supuesto: se puede emitir el certificado de un nivel con cualquier cantidad de laboratorios actuales (no solo 3); el PDF lista los que existan.
- Redacción sobre validez («no tiene validez oficial») no está definida como requisito; la propone la Contenidista y la aprueba el PO.
- Aviso de redirección por nivel no completado: texto nuevo en `interfaz.json` (Contenidista).
