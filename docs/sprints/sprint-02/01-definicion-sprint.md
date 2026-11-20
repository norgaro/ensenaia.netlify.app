# Sprint 02 — Definición

**Estado:** APROBADO POR EL PO (2026-11-20)

## Objetivo del sprint
Entrás a «Laboratorios», ves el Nivel 1 con sus 3 laboratorios, abrís uno, mirás su video dentro de la app y, al terminarlo, queda marcado como «Video visto». Si cerrás y volvés a abrir la app, tu avance sigue ahí; y podés borrarlo con «Reiniciar mi progreso».

## Historias incluidas
| ID | Historia | Prioridad |
|---|---|---|
| HU-04 | Catálogo de laboratorios por nivel (P3, `/laboratorios`) | Must |
| HU-05 | Ver el video del laboratorio (P4, `/laboratorios/:labId`, YouTube Short incrustado) | Must |
| HU-06 | Guardar mi progreso (`localStorage`, diálogo D1 «Reiniciar mi progreso») | Must |

Base técnica incluida: `content/niveles.json` y `content/laboratorios/*.json` validados con Zod (arquitectura §4), reproductor de YouTube con detección del final y estado de error (§5, ADR-08), almacén del progreso versionado (§6, ADR-07), página no encontrada para un laboratorio inexistente.

Reglas ya aprobadas que se aplican:
- El examen se habilita al terminar el video (D-06). El botón «Ya lo vi» aparece **solo si el video no carga** (D-10).
- El orden de los laboratorios es **recomendado, no obligatorio** (ux.md decisión 6).
- «Reiniciar mi progreso» borra todo, incluido el certificado guardado, y la confirmación lo dice (D-13).
- Niveles siguientes se muestran bloqueados con el texto de cómo desbloquearlos (HU-04-CA3).

## Fuera de este sprint
- El examen y el resultado (Sprint 3). En este sprint, al terminar el video aparece el botón «Hacer el examen», que lleva a un aviso «Próximamente».
- Certificado, nivel completado y «Quiero más laboratorios» (Sprint 4). Publicación en internet (Sprint 5, opcional).

## Tareas y responsables
| # | Tarea | Agente |
|---|---|---|
| 0 | Cruzar nombres e identificadores (rutas, ids de labs, claves de `content/`) entre backlog, ux y arquitectura antes de delegar (acción de la retro S1) | Director |
| 1 | Refinar criterios de HU-04/05/06 aplicando las reformulaciones pendientes (controles y subtítulos de YouTube, «Ya lo vi», orden no obligatorio); escribir `02-historias-desarrolladas.md` | Funcional |
| 2 | Escribir `niveles.json`, los 3 archivos de `content/laboratorios/` (título, descripción, objetivo, video) y los textos nuevos de `interfaz.json` (catálogo, laboratorio, video, reiniciar). Como el formato del laboratorio exige el examen, se incluye un **borrador de las preguntas** basado en los resúmenes (se revisan en el Sprint 3) | Contenidista |
| 3 | Verificar primero que los 3 Shorts permiten ser incrustados; luego programar P3, P4, D1, reproductor, almacén del progreso, avisos (sin guardado, datos dañados) y tests unitarios | Dev Web |
| 4 | Plan de pruebas, tests Playwright (375 px y escritorio, Chrome y Edge) con YouTube simulado, axe, capturas, `06-tests-realizados.md` | Tester |
| 5 | Revisar `iniciar_app.bat` y scripts npm | DevOps/Release |
| 6 | Manual de uso del sprint (`04-capacitacion-y-uso.md`) | Contenidista |
| 7 | Control de calidad, `00-entrega.md` y aviso al PO | Director |

Orden: 0 → 1 y 2 en paralelo → 3 → 4 (hasta 3 vueltas con Dev Web) → 5 y 6 → 7.

## Insumos necesarios del PO
- Ninguno nuevo (los videos y resúmenes ya están entregados).
- En la review: aprobar los títulos, descripciones y objetivos de los 3 laboratorios tal como se ven en la app.

## Riesgos / supuestos
- **Videos de YouTube:** si alguno no permite ser incrustado, la app muestra «Verlo en YouTube» y «Ya lo vi»; te avisaríamos antes de seguir.
- Para ver los videos hace falta internet (el resto de la app funciona sin internet).
- YouTube puede mostrar dentro del reproductor sus propios avisos o videos sugeridos al final; la app no los controla.
- Las pruebas automáticas usan un reproductor simulado; la prueba con los videos reales la hacés vos en la review.

## Cómo lo vas a probar en la review
1. Doble clic en `iniciar_app.bat` → tocá «Laboratorios de capacitación».
2. Ves el Nivel 1 con 3 laboratorios «No iniciado», «0 de 3 aprobados» y el Nivel 2 bloqueado con su explicación.
3. Abrí un laboratorio, mirá el video hasta el final → aparece «Hacer el examen» (lleva a «Próximamente»). Volvé al catálogo: ese laboratorio dice «Video visto».
4. Cerrá el navegador, volvé a abrir la app → el avance sigue.
5. Tocá «Reiniciar mi progreso», confirmá → todo vuelve a «No iniciado».
6. Desconectá internet y abrí un laboratorio → mensaje claro, «Probar de nuevo» y «Ya lo vi».
7. Repetí en vista de celular (F12 → modo dispositivo, 375 px).

## Identificadores fijados por el Director (tarea 0)
- Ids de laboratorio (= nombre del archivo en `content/laboratorios/` y parte de la URL), iguales a los resúmenes de `content/transcripciones/`:
  - `lab-01-editar-foto-con-ia` (nivel 1, orden 1, YouTube `HrKwGN-9W20`)
  - `lab-02-animar-imagen-con-ia` (nivel 1, orden 2, YouTube `lg-rAtJiFx0`)
  - `lab-03-escribir-un-buen-prompt` (nivel 1, orden 3, YouTube `eZm8qXS1XZc`)
- Rutas: `/laboratorios` (P3), `/laboratorios/:labId` (P4), `/laboratorios/:labId/examen` (P5: en este sprint muestra «Próximamente»).
- Clave de progreso: `ensenaia.progreso` (respaldo `ensenaia.progreso.respaldo`), modelo v1 de arquitectura §6.1.
- Textos nuevos en `interfaz.json`: secciones `laboratorios` (catálogo, estados, avance, reiniciar), `laboratorio` y `video` (arquitectura §4.2).
