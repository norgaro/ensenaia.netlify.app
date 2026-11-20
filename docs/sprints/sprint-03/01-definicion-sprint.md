# Sprint 03 — Definición

**Estado:** APROBADO POR EL PO (2026-11-20) — el PO revisa las preguntas antes de cerrar el contenido

## Objetivo del sprint
Después de ver el video, tocás «Hacer el examen», respondés las preguntas de a una, ves tu nota y, si no llegaste al 70 %, qué respondiste mal y por qué. Si aprobás, el laboratorio queda «Aprobado» con tu mejor nota. Al aprobar los 3, el Nivel 2 muestra «Activar» (D-15).

## Historias incluidas
| ID | Historia | Prioridad |
|---|---|---|
| HU-07 | Rendir el examen del laboratorio (P5, `/laboratorios/:labId/examen`) | Must |
| HU-08 | Ver mi resultado y aprender de los errores (P6, `/laboratorios/:labId/resultado`) | Must |

Se completa además lo que quedó del Sprint 2: en la pantalla de un laboratorio aprobado se ve la mejor nota y «Hacer el examen de nuevo» (parte movida de HU-05-CA7).

Reglas ya aprobadas que se aplican:
- Aprobación con 70 % o más, reintentos sin límite, 5 a 8 preguntas de opción múltiple (D-05; Lab 02 con 5, D-09).
- Preguntas basadas solo en los resúmenes del PO; sin «minuto del video» (D-04).
- Una pregunta por pantalla, con «Pregunta N de M»; el orden de preguntas y opciones cambia en cada intento.
- Si salís a mitad del examen, la app avisa que se pierden las respuestas (diálogo D2). Las respuestas de un intento no se guardan.
- Botón «Anterior» para revisar y cambiar respuestas (ux.md decisión 5, aprobada con ux.md v1).
- Un intento peor no quita «Aprobado»; se guarda la mejor nota.

## Fuera de este sprint
- Certificado PDF, pantalla de nivel completado (Sprint 4).
- HU-11 «Quiero más laboratorios»: con D-15 el botón «Activar» ya cubre «seguir después del Nivel 1». Se revisa con el PO al planificar el Sprint 4 si HU-11 se reemplaza o se mantiene.
- La sección de planes pagos sigue en «Próximamente».

## Tareas y responsables
| # | Tarea | Agente |
|---|---|---|
| 0 | Cruzar ids, rutas y claves entre backlog, ux y arquitectura (P5, P6, D2) | Director |
| 1 | Refinar HU-07/HU-08 (quitar «minuto del video» de HU-08-CA2; sumar la parte de HU-05-CA7); `02-historias-desarrolladas.md`. Solo criterios alcanzables en este sprint | Funcional |
| 2 | Revisar las preguntas en borrador de los 3 laboratorios (claridad, una sola correcta, explicaciones), definir si el Lab 03 queda con 8 o baja a 6, y escribir los textos de examen y resultado en `interfaz.json`. Dejar un documento legible con todas las preguntas para que las revise el PO | Contenidista |
| 3 | Programar P5, P6, D2, mezcla de preguntas, puntaje, guardado de mejor nota y estado aprobado en P4; tests unitarios | Dev Web |
| 4 | Plan de pruebas, e2e (375 px y escritorio, Chrome y Edge), axe, capturas, `06-tests-realizados.md`. Ejecuta las pruebas en un puerto distinto de 4173 y no cierra apps abiertas por el PO | Tester |
| 5 | Ejecutar de verdad `iniciar_app.bat` y revisar scripts | DevOps/Release |
| 6 | Manual de uso del sprint | Contenidista |
| 7 | Control de calidad (incluye abrir la app con el `.bat`), `00-entrega.md` y aviso al PO | Director |

Orden: 0 → 1 y 2 en paralelo → **punto de control opcional: el PO revisa las preguntas** → 3 → 4 (hasta 3 vueltas) → 5 y 6 → 7.

## Insumos necesarios del PO
- Revisar las preguntas de los 3 exámenes en el documento que prepara la Contenidista (recomendado antes de programar, para no rehacer; si preferís, se revisan directamente en la app en la review).

## Riesgos / supuestos
- Las preguntas salen de resúmenes cortos: puede que alguna quede muy obvia o muy rebuscada; por eso conviene la revisión del PO.
- En la review vas a poder llegar a «Aprobado» y ver el Nivel 2 con «Activar» por primera vez a mano.

## Cómo lo vas a probar en la review
1. Doble clic en `iniciar_app.bat` → abrí un laboratorio, mirá el video y tocá «Hacer el examen».
2. Respondé las preguntas (probá «Anterior» y tratá de avanzar sin elegir: no te deja).
3. Equivocate a propósito → ves la nota, «No aprobaste», cuáles erraste con la respuesta correcta y la explicación; tocá «Intentar de nuevo» (el orden cambia).
4. Aprobá → el laboratorio queda «Aprobado» con tu mejor nota y el avance sube a «1 de 3».
5. Empezá un examen y tocá «Salir del examen» → te avisa que se pierden las respuestas.
6. Aprobá los 3 → el Nivel 2 muestra «Activar».

## Identificadores fijados por el Director (tarea 0)
- Rutas: P5 `/laboratorios/:labId/examen` (reemplaza el «Próximamente» del S2), P6 `/laboratorios/:labId/resultado` (se llega con `replace`; sin intento en memoria → redirige a P4 con aviso). Arquitectura §3.
- Intento en curso y último resultado: solo en memoria (`ExamAttemptContext`); progreso guardado: `intentos`, `mejorNota`, `aprobado`, `aprobadoEn` del modelo v1 (§6.1). Sin cambio de versión.
- Textos nuevos en `interfaz.json`: secciones raíz `examen` (P5 + diálogo D2) y `resultado` (P6); en `laboratorio`, subsección `aprobado` (mejor nota y «Hacer el examen de nuevo»). Se retira `laboratorio.examenProximamente` cuando P5 esté programado.
- Preguntas: siguen en `content/laboratorios/<id>.json › examen.preguntas` (esquema §4.2).
- Documento para el PO: `content/borradores/sprint-03-preguntas.md`.
