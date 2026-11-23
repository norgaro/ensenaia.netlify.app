# Sprint 04 — Tests realizados

## Vuelta 2 (2026-11-23) — cambio D-22 pedido por el PO en la review

**Vuelta Tester ↔ Dev:** 2 de 3. Alcance: doble clic sobre la vista previa abre la vista ampliada; hoja completa sin desplazamiento en escritorio y a 640 px con desplazamiento en celular; doble clic / «Cerrar» / Esc la cierran y el foco vuelve a «Ver más grande»; el botón «Ver más grande» también en escritorio. Casos agregados al plan: HU-10-CA15-e a CA15-i.

| Tipo | Total | Pasan | Fallan |
|---|---|---|---|
| `npm run check` (contenido, typecheck, lint, Vitest: 41 archivos, 387 tests) | 387 | 387 | 0 |
| `npm run build` | — | OK | 0 |
| E2E `certificado.spec.ts` + `a11y-certificado.spec.ts` + `capturas-sprint4.spec.ts` (4 proyectos: chrome/edge × 375/1280) | 320 | 296 | 0 (24 omitidos a propósito: un caso a11y solo existía en celular, capturas solo en Chrome; ver nota) |
| Capturas de la vista ampliada revisadas a ojo | 2 | 2 | 0 |

Servidor en puerto 4174; no se tocó el 4173.

Verificación visual (Read de las imágenes):
- `certificado-ver-mas-grande-1280.png`: la hoja se ve completa (marco, logo, título, nombre, 3 laboratorios, fecha, código, pie), sin barras de desplazamiento; «Cerrar» arriba a la derecha. Cumple D-22 b.
- `certificado-ver-mas-grande-375.png`: hoja a 640 px dentro del diálogo, cortada a la derecha con desplazamiento horizontal interno; la página no desborda. Cumple D-22 b (celular).

Inestabilidad de `ExamPage.test.tsx` «HU-07-CA4…» (avisada por Dev Web, timeout de 5 s): se corrió 4 veces más (3 archivos sueltos y 1 verboso) y dentro de `npm run check` completo: pasa siempre; el caso tarda unos 2,1 s en una máquina sin carga (monta el examen 3 veces y recorre todas las preguntas), es decir ~40 % del límite de 5 s, por lo que bajo carga (varios workers de Vitest o Playwright en paralelo) puede superar el límite. Se considera **inestable por tiempo, no por lógica** (OBS-S4-04, abajo). No se modificó código.

Bugs nuevos: **ninguno** (BUG-S4: 0 abiertos).

| ID | Detalle | Responsable / sugerencia |
|---|---|---|
| OBS-S4-04 | `ExamPage.test.tsx` HU-07-CA4 puede agotar el tiempo de 5 s bajo carga. Sugerencia: darle un timeout propio (p. ej. `it(..., 15_000)`) como se hizo con los e2e largos (OBS-S4-02). No bloquea. | Dev Web (opcional) |
| OBS-S4-05 | En la captura de 375 px la hoja de 640 px queda centrada verticalmente en un diálogo muy alto, con mucho blanco arriba y abajo (la captura es de página completa; en el viewport real de 667 px de alto no debería notarse). Cosmético. | Dev Web / UX (opcional): alinear la hoja arriba |

Notas: los 24 omitidos son `test.skip` explícitos del código (caso del diálogo solo en celular en a11y y capturas solo en Chrome), no fallos; con D-22 el botón existe en 1280, y los e2e de D-22 (doble clic para abrir y cerrar, foco devuelto a «Ver más grande») pasan en los 4 proyectos.

---

## Vuelta 1 (2026-11-23)

**Fecha de ejecución:** 2026-11-23 · **Vuelta Tester ↔ Dev:** 1 de 3

## Resumen
| Tipo | Total | Pasan | Fallan |
|---|---|---|---|
| Unitarios (Vitest, 41 archivos; `npm run check`) | 382 | 382 | 0 |
| E2E del certificado `certificado.spec.ts` (59 casos × 4 proyectos) | 236 | 232 | 0 (4 omitidos: «Ver más grande» no existe en 1280 px) |
| axe `a11y-certificado.spec.ts` (9 casos × 4 proyectos) | 36 | 34 | 0 (2 omitidos: diálogo «Ver más grande» en 1280 px) |
| Suite completa `test:e2e` (todos los sprints, 4 proyectos) | 1060 | 1051 | 3 en esa corrida (tiempo agotado en tests del Sprint 3; resuelto, ver OBS-S4-02: `examen.spec.ts` 160/160) + 6 omitidos |
| Capturas (Chrome, 375 y 1280) | 21 imágenes (11 escenas) | 21 | 0 |
| `npm run check` (validación de contenido, typecheck, lint, Vitest) | — | sin avisos | 0 |
| Manuales | 2 (MAN-S4-1, MAN-S4-2) | pendiente (Director / PO) | — |

**Bugs de la app: ninguno.** 2 observaciones menores (abajo). Todos los criterios de HU-09 y HU-10 cumplen.

Notas:
- Playwright corrió en el puerto **4174**; no se tocó el 4173 y no quedan servidores abiertos.
- **El PDF se descarga de verdad y se lee su texto** (`e2e/pdf-text.ts`, sin dependencias nuevas: descomprime el PDF y decodifica la fuente incrustada). Se verificó: nombre de archivo, cabecera `%PDF-`, 1 página A4 apaisada (842 × 595 pt), nombre con acentos/ñ/ü, «Nivel 1», los 3 laboratorios, fecha en palabras (es-AR), código `EIA-N1-XXXX-XXXX` (alfabeto Crockford), pie con «No tiene validez oficial», sin firma ni notas. También se abrió un PDF real con el visor de imágenes del Tester: marcos, logo ✦, tipografía y acentos se ven bien, nada se corta, incluso con nombre largo en una sola línea.
- Los tests de aria-disabled usan `click({ force: true })` porque Playwright trata el botón «no disponible» como deshabilitado (la app lo deja enfocable a propósito, HU-10-CA1).
- Para simular el fallo del PDF se rompe `URL.createObjectURL` (así no hay ruido en la consola); para el fallo de guardado se rompe `setItem` después de abrir P7 (con el almacenamiento roto desde el inicio la app arranca en modo memoria, comportamiento de HU-06-CA5).
- Los textos esperados salen de `content/`; la fecha se calcula con el mismo `Intl` que la app.
- Archivos nuevos: `e2e/certificado.spec.ts`, `e2e/certificado-helpers.ts`, `e2e/pdf-text.ts`, `e2e/a11y-certificado.spec.ts`, `e2e/capturas-sprint4.spec.ts`.

## Detalle por criterio
| Criterio | Resultado | Evidencia |
|---|---|---|
| HU-09-CA1 | Cumple | E2E: aprobar el 3.º → P6 con felicitación y «Obtener mi certificado» → P7 (h1 enfocado); con el nivel ya completo no hay felicitación ni botón |
| HU-09-CA2 | Cumple | E2E: botón en el catálogo con 3/3 (≥ 44 px, → `/niveles/1/certificado`); ausente con 0, 1 y 2 aprobados y en P6 |
| HU-09-CA3 | Cumple | E2E: insignia «Completado» con icono + texto y «3 de 3»; «Reiniciar mi progreso» la quita |
| HU-09-CA4 | Cumple | E2E: con certificado emitido y solo 2 aprobados no hay «Completado» ni botón, pero P7 abre y el PDF lista solo 2 labs (D-20) |
| HU-09-CA5 | Cumple | E2E: «Activar» → `/planes`; no existe «Quiero más laboratorios» |
| HU-09-CA6 | Cumple | E2E a 320/375/768/1280 sin scroll horizontal; axe P3 completado y «Ver mi certificado» |
| HU-10-CA1 | Cumple | E2E: `aria-disabled` + ayuda; errores, resumen `role="alert"`, foco al primer campo con error; sin descarga ni datos guardados |
| HU-10-CA2 | Cumple | E2E: contenido del PDF completo (ver notas); incluye caso de 40 + 40 letras |
| HU-10-CA3 | Cumple | E2E: `Certificado-EnsenaIA-Nivel1-Maria-Jose-Nunez-Guemes.pdf`, `…Maria-Perez.pdf`, `…Nandu-OConnor.pdf`, `…Ana-Perez-Gomez.pdf`; se abre en Chrome y Edge (descarga y lectura). Visor real: MAN-S4-1 |
| HU-10-CA4 | Cumple | E2E: tras recargar, sin formulario, «Ya tenés tu certificado…», mismo PDF (mismos renglones, código y fecha); con fecha guardada del 5/3/2026 el PDF dice esa fecha |
| HU-10-CA5 | Cumple | E2E: `/niveles/1/certificado` con 2 aprobados y sin progreso, y `/niveles/2/certificado` → catálogo con aviso, sin formulario ni botón (ver OBS-S4-01) |
| HU-10-CA6 | Cumple | E2E: solo espacios = vacío; «Ana3», «Ana_», «Ana@», «1234», «Ana.» rechazados con icono; 40 acepta con aviso de límite, 41 rechaza; se aceptan «María José», «Ñandú», «O'Connor», «Pérez-Gómez», «Güemes», «Müller», «Ángeles»; espacios de los extremos y repetidos limpios |
| HU-10-CA7 | Cumple | E2E: la vista previa se actualiza, `aria-hidden`, sin encabezados ni enfocables, «Se va a incluir…»; sus textos coinciden con los renglones del PDF; «Se asigna al descargar» antes de la primera descarga |
| HU-10-CA8 | Cumple | E2E: código con formato y alfabeto correctos, igual en pantalla, PDF y `localStorage`; no cambia al recargar ni al cambiar el nombre; distinto tras reiniciar. Unitario `certificateCode.test.ts` |
| HU-10-CA9 | Cumple | E2E: «Preparando…» con `aria-busy`, `aria-disabled` y campos de solo lectura; error con «Probar de nuevo» (nada guardado y luego funciona); fallo de guardado descarga y avisa |
| HU-10-CA10 | Cumple | E2E: nombre nuevo con mismo código y fecha, se guarda, cancelar no cambia nada, mismas validaciones |
| HU-10-CA11 | Cumple | E2E: `99`, `abc`, `0`, `-1`, `1.5`, `01x` → P8 (nunca el error inesperado) |
| HU-10-CA12 | Cumple | E2E: reiniciar borra el certificado (nada en `localStorage`); P7 → catálogo; al completar de nuevo formulario vacío y código nuevo |
| HU-10-CA13 | Cumple | E2E con la red cortada tras abrir P7: franja «Sin conexión», vista previa y descarga funcionan |
| HU-10-CA14 | Cumple (error de contenido: solo unitario) | E2E: «Cargando…» con el código demorado y enlace «Volver a los laboratorios»; el contenido va empaquetado y no se puede romper en e2e (unitario `CertificatePage.test.tsx`) |
| HU-10-CA15 | Cumple | E2E: foco en h1 al entrar desde el catálogo, título de pestaña, `autocomplete`, botones y campos ≥ 44 px; 2 columnas en 1280 y 1 en 375; diálogo «Ver más grande» (hoja de 640 px, foco inicial en «Cerrar», foco atrapado, Esc y «Cerrar» devuelven el foco); 320/375/640/768/1280 sin scroll horizontal; axe |

### axe (violaciones serias o críticas: 0)
P7 formulario vacío; con errores y resumen; con aviso de límite y carácter inválido; éxito con código; certificado ya emitido; «Cambiar mi nombre»; error al crear el PDF; diálogo «Ver más grande» abierto (celular); P3 con nivel completado; P3 con «Ver mi certificado»; P3 con el aviso de nivel no completado.

## Bugs
Ninguno abierto.

## Observaciones (no bloquean)
| ID | Detalle | Sugerencia |
|---|---|---|
| OBS-S4-01 (aceptada) | HU-10-CA5: el aviso «Todavía no completaste el Nivel N…» llega por el estado de navegación del navegador, así que **reaparece al recargar** el catálogo (F5) en esa misma entrada del historial; desaparece al navegar de nuevo. Cumple el criterio. | Dev Web / PO: aceptar (comportamiento normal de React Router) o limpiar el estado al mostrarlo |
| OBS-S4-02 | **Resuelta.** Tests largos de `examen.spec.ts` (HU-08-CA3, HU-08-CA5 y HU-08-CA14 a 320/375/768/1280 px) agotaban los 30 s con la máquina cargada. Se les puso `test.setTimeout(90_000)`. `examen.spec.ts` completo en los 4 proyectos: 160 de 160 pasan. | — |
| OBS-S4-03 (aceptada) | Al entrar directamente por URL a P7 el foco no va al h1 (solo al navegar dentro de la app); es el comportamiento común de todas las pantallas. | Ninguna |

## Capturas
`docs/sprints/sprint-04/capturas/` (375 y 1280 px): resultado-nivel-completo, catalogo-nivel-completado, catalogo-ver-mi-certificado, catalogo-aviso-nivel-no-completado, certificado-formulario-vacio, certificado-errores, certificado-vista-previa, certificado-exito, certificado-ya-emitido, certificado-cambiar-nombre y certificado-ver-mas-grande (solo 375). PDF de ejemplo descargado por el test: `Certificado-EnsenaIA-Nivel1-Maria-Jose-Nunez-Guemes.pdf` (en la misma carpeta; se regenera con cada corrida de `certificado.spec.ts` en Chrome 1280, por eso lleva la fecha y el código de esa corrida).
