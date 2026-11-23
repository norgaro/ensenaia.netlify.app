# Sprint 04 — Plan de Pruebas

## Alcance
HU-09 (nivel completado: P6, P3 y acceso a P7) y HU-10 (certificado, P7 `/niveles/:nivel/certificado`, PDF con jsPDF en el navegador). Criterios fuente: `docs/backlog.md` (refinados en S4) y `02-historias-desarrolladas.md`; diseño `docs/ux.md` v1.2 §9.1 y §15; decisiones D-13, D-17 a D-21; textos `content/certificado.json` e `interfaz.json`.
No se prueba: verificación del certificado por internet (HU-17), planes pagos (solo que «Activar» lleve a `/planes`), validez oficial, cómo se ve impreso el PDF ni que se abra en el visor del PO (eso lo confirma el Director y el PO en la review: MAN-S4-1 y MAN-S4-2).

## Entorno
- Chrome (Chromium de Playwright) y Edge (`channel: msedge`), celular (375 × 667) y escritorio (1280 × 800); 320, 640 y 768 px se verifican cambiando el tamaño dentro de los tests.
- Build real (`vite build` + `vite preview`) levantado por Playwright en el puerto **4174** (`E2E_PORT`). No se toca el 4173.
- YouTube simulado, regla de consola limpia (falla si hay errores en la consola) y progreso preparado con `seedProgress()`; para el certificado, `e2e/certificado-helpers.ts` (`seedCompleted`, `seedIssued`, `downloadPdf`).
- **El PDF se descarga de verdad** (evento `download` de Playwright) y su texto se lee con `e2e/pdf-text.ts` (descomprime los streams y decodifica la fuente Noto Sans incrustada con su tabla ToUnicode; sin dependencias nuevas). Se verifica nombre de archivo, cabecera `%PDF-`, 1 página, tamaño A4 apaisado (842 × 595 pt) y todos los renglones de texto.
- Los textos esperados salen de `content/` (no se copian a mano). La fecha esperada se calcula con `Intl.DateTimeFormat('es-AR', { dateStyle: 'long' })`, igual que la app.
- Comandos: `npm run check`, `npm run test:e2e`, `npm run test:a11y`, `npm run capturas`.

## Casos de prueba
Tipos: U = unitario (Vitest), E = E2E Playwright, A = axe, M = manual. Archivos E2E: `certificado.spec.ts` (CE), `a11y-certificado.spec.ts` (AXE-S4), `capturas-sprint4.spec.ts`. Cada caso E/A corre en los 4 proyectos (Chrome/Edge × 375/1280); los casos del diálogo «Ver más grande» solo existen en celular y tablet (< 1024 px) y se omiten en 1280.

### HU-09 · Completar un nivel
| ID caso | CA | Tipo | Pasos | Resultado esperado |
|---|---|---|---|---|
| HU-09-CA1-a | HU-09-CA1 | E (CE) | Con 2 laboratorios aprobados y el 3.º con video visto, hacer el examen del 3.º con todo bien | P6 muestra «¡Felicitaciones! Aprobaste todos los laboratorios del Nivel 1…» y el enlace «Obtener mi certificado» → `/niveles/1/certificado`; al tocarlo se abre P7 con el h1 enfocado |
| HU-09-CA1-b | HU-09-CA1 | E (CE) | Con el nivel ya completo, repetir un examen | P6 sin felicitación de nivel y sin «Obtener mi certificado» |
| HU-09-CA2-a | HU-09-CA2 | E (CE) | Aprobar el 2.º de 3 laboratorios; ir al catálogo | Ni P6 ni P3 muestran «Obtener/Ver mi certificado» ni «Completado» («2 de 3 aprobados») |
| HU-09-CA2-b | HU-09-CA2 | E (CE) | Catálogo con 0 y con 1 aprobado | Sin botón ni insignia |
| HU-09-CA2-c | HU-09-CA2, CA3 | E (CE) | Catálogo con los 3 aprobados | Insignia «Completado» con icono, «3 de 3 aprobados» (`progressbar` 3), «¡Completaste el Nivel 1!» y «Obtener mi certificado» (≥ 44 px) → P7 |
| HU-09-CA3 | HU-09-CA3 | E (CE) | Con los 3 aprobados, «Reiniciar mi progreso» y confirmar | «0 de 3 aprobados», sin insignia y sin botón |
| HU-09-CA4 | HU-09-CA4, HU-10-CA10, D-20 | E (CE) | Certificado emitido con solo 2 laboratorios aprobados | El catálogo no muestra «Completado» ni el botón; P7 se abre y el PDF lista solo los 2 laboratorios aprobados con el mismo código |
| HU-09-CA5 | HU-09-CA5 | E (CE) | Catálogo con los 3 aprobados | «Activar» del Nivel 2 → `/planes`; no existe «Quiero más laboratorios» |
| HU-09-X1 | HU-09-CA2 (ux §9.1.4) | E (CE) | Con certificado emitido, abrir el catálogo | El botón dice «Ver mi certificado» (no «Obtener») con el código en texto |
| HU-09-CA6 | HU-09-CA6 | E (CE), A (AXE-S4) | Anchos 320/375/768/1280; axe en P3 con nivel completado y con certificado emitido | Sin scroll horizontal; axe sin violaciones serias ni críticas |

### HU-10 · Certificado (P7)
| ID caso | CA | Tipo | Pasos | Resultado esperado |
|---|---|---|---|---|
| HU-10-CA1 | HU-10-CA1 | E (CE) | Abrir P7 con el nivel completo; tocar el botón vacío; completar solo el nombre y tocar | Botón con `aria-disabled` y ayuda «Escribí tu nombre y apellido…»; al tocar: «Falta tu nombre.», «Falta tu apellido.», resumen `role="alert"`, foco al primer campo con error (después, al apellido); no se descarga ni se guarda nada |
| HU-10-CA6-a | HU-10-CA6 | E (CE) | Nombre de solo espacios | Cuenta como vacío |
| HU-10-CA6-b | HU-10-CA6 | E (CE) | «Ana3», «Ana_», «Ana@», «1234», «Ana.» | Mensaje con icono bajo el campo, `aria-invalid`, no descarga |
| HU-10-CA6-c | HU-10-CA6 | E (CE) | 40 y 41 caracteres (nombre y apellido) | 40: acepta y muestra «Llegaste al máximo de 40 letras.»; 41: error «hasta 40 letras» y no descarga |
| HU-10-CA6-d | HU-10-CA6 | E (CE) | «María José», «Ñandú», «O'Connor», «Pérez-Gómez», «Güemes», «Müller», «Ángeles» | Se aceptan |
| HU-10-CA7-a | HU-10-CA7 | E (CE) | Escribir y mirar la vista previa | Se actualiza al escribir; antes: «Tu nombre y apellido» y «Se asigna al descargar»; hoja `aria-hidden`, sin encabezados ni elementos enfocables; visible «Se va a incluir: tu nombre, el nivel, los 3 laboratorios…» |
| HU-10-CA7-b | HU-10-CA7 | E (CE) | Descargar y comparar los textos de la hoja con los renglones del PDF | Mismos textos (conjunto igual) |
| HU-10-CA2/3/8 | HU-10-CA2, CA3, CA8 | E (CE) | Nombre «  María   José » y apellido «Núñez Güemes  »; descargar | Archivo `Certificado-EnsenaIA-Nivel1-Maria-Jose-Nunez-Guemes.pdf`; PDF válido de 1 página A4 apaisado; textos: EnseñaIA, título, «Se otorga a», «María José Núñez Güemes» (limpio), motivo con «Nivel 1», «Laboratorios aprobados», los 3 títulos numerados, fecha de hoy en palabras es-AR, código `EIA-N1-XXXX-XXXX` (alfabeto Crockford), pie con «No tiene validez oficial»; sin firma ni notas; en pantalla éxito y el mismo código; guardado en `localStorage` |
| HU-10-CA3-b | HU-10-CA3 | E (CE) | «María Pérez»; «Ñandú O'Connor»; «Ana Pérez-Gómez» | `…Maria-Perez.pdf`, `…Nandu-OConnor.pdf`, `…Ana-Perez-Gomez.pdf` |
| HU-10-CA2-b | HU-10-CA2 | E (CE) | Nombre y apellido de 40 caracteres | Entran completos en el PDF (1 página) |
| HU-10-CA4-a | HU-10-CA4 | E (CE) | Descargar, recargar, «Descargar de nuevo» | Sin formulario; «Ya tenés tu certificado del Nivel 1, emitido el…» con código; vista previa con el código; el PDF nuevo tiene los mismos renglones (código y fecha) y el almacenamiento no cambia |
| HU-10-CA4-b | HU-10-CA4 | E (CE) | Certificado guardado con fecha del 5 de marzo de 2026 | El PDF dice esa fecha y ese código, no los de hoy |
| HU-10-CA10 | HU-10-CA10 | E (CE) | «Cambiar mi nombre»: cancelar; validar vacío; cambiar a «Ñusta Quispe» y descargar; recargar | Cancelar no cambia nada; mismas validaciones; el PDF lleva el nombre nuevo con el mismo código y fecha; se guarda; tras recargar se ve el nombre nuevo |
| HU-10-CA9-a | HU-10-CA9 | E (CE) | Demorar la fuente 2 s y descargar | Botón «Preparando tu certificado…» con `aria-busy`/`aria-disabled`, campos de solo lectura; luego éxito |
| HU-10-CA9-b | HU-10-CA9 | E (CE) | Cortar la carga de la fuente y descargar; luego restaurar y «Probar de nuevo» | Alerta «No pudimos crear el certificado…»; sin descarga y sin datos guardados; el reintento descarga y guarda |
| HU-10-CA9-c | HU-10-CA9 | E (CE) | `setItem` falla; descargar | El PDF se descarga y se muestra el aviso «…este navegador no pudo recordarlo…» |
| HU-10-CA13 | HU-10-CA13 | E (CE) | Abrir P7, cortar la red, escribir y descargar | Franja «No hay conexión…»; vista previa y descarga funcionan |
| HU-10-CA14 | HU-10-CA14 | E (CE), U | Demorar el código de P7 1,5 s; error de contenido | «Cargando…» y luego la pantalla; enlace «Volver a los laboratorios» → P3; error de contenido cubierto por unitario (el contenido va empaquetado: no se puede romper en e2e) |
| HU-10-CA5-a | HU-10-CA5 | E (CE) | `/niveles/1/certificado` con 2 aprobados; sin progreso | Redirige a `/laboratorios` con «Todavía no completaste el Nivel 1…»; sin formulario ni botón |
| HU-10-CA5-b | HU-10-CA5 | E (CE) | `/niveles/2/certificado` (Nivel 2 sin laboratorios) con el Nivel 1 completo | Redirige a `/laboratorios` con aviso del Nivel 2; el aviso no reaparece al recargar |
| HU-10-CA11 | HU-10-CA11 | E (CE) | `/niveles/99`, `abc`, `0`, `-1`, `1.5`, `01x` + `/certificado` | P8 «No encontramos esta página», título de pestaña correcto, nunca «Algo no salió bien» |
| HU-10-CA12 | HU-10-CA12, D-13 | E (CE) | Descargar; «Reiniciar mi progreso»; P7 sin nivel completo; completar de nuevo; descargar | Se borra el certificado (nada queda en `localStorage`); P7 → catálogo; formulario vacío y código nuevo distinto |
| HU-10-CA15-a | HU-10-CA15 | E (CE) | Entrar a P7 | h1 enfocado, título «Certificado del Nivel 1 — EnseñaIA», `autocomplete`, botón y campos ≥ 44 px |
| HU-10-CA15-b | HU-10-CA15 | E (CE) | Posición de formulario y hoja | 1280: dos columnas (hoja a la derecha, más ancha) (el botón «Ver más grande» también es visible, D-22); 375: una columna y botón visible |
| HU-10-CA15-c | HU-10-CA15, ux §9.1.2 | E (CE) | 375: «Ver más grande»; Tab, Mayús+Tab, Esc, «Cerrar» | Diálogo `aria-modal` con la hoja a 640 px, foco inicial en «Cerrar» (≥ 44 px), foco atrapado, Esc y «Cerrar» devuelven el foco al botón; sin scroll horizontal |
| HU-10-CA15-d | HU-10-CA15 | E (CE), A | 320/375/768/1280 (y 640 = zoom 200 %) en formulario, errores, 40+40 letras, éxito, emitido, cambiar nombre y catálogo; axe | Sin scroll horizontal; axe sin violaciones serias ni críticas en P7 (vacío, errores, límite/inválido, éxito, emitido, cambiar nombre, error de PDF, diálogo abierto) y P3 (completado, «Ver mi certificado», aviso de redirección) |
| HU-10-CA15-e (D-22 a) | HU-10-CA15, D-22 | E (CE) | 1280 y 375: doble clic sobre la vista previa | Se abre el diálogo «Vista ampliada del certificado» en cualquier ancho |
| HU-10-CA15-f (D-22 b) | HU-10-CA15, D-22 | E (CE), captura | 1280: abrir vista ampliada | Hoja completa (ancho y alto) sin barras de desplazamiento en el diálogo; captura `certificado-ver-mas-grande-1280.png` |
| HU-10-CA15-g (D-22 b) | HU-10-CA15, D-22 | E (CE), captura | 375: abrir vista ampliada | Hoja de 640 px con desplazamiento horizontal dentro del diálogo; la página no tiene scroll horizontal; captura `certificado-ver-mas-grande-375.png` |
| HU-10-CA15-h (D-22 c) | HU-10-CA15, D-22 | E (CE) | Cerrar con doble clic sobre la hoja ampliada, con «Cerrar» y con Esc | El diálogo se cierra y el foco vuelve a «Ver más grande» |
| HU-10-CA15-i (D-22 d) | HU-10-CA15, D-22 | E (CE), A | «Ver más grande» visible en 1280 y 375, también con el certificado ya emitido; axe con el diálogo abierto en ambos anchos | Botón visible y ≥ 44 px en los dos anchos; sin violaciones serias ni críticas |
| HU-10-CA7/CA8 | HU-10-CA7, CA8 | U (`buildCertificateLayout.test.ts`, `certificateCode.test.ts`, `personName.test.ts`, `certificateFileName.test.ts`, `issueDate.test.ts`, `renderCertificatePdf.test.ts`, `levelParam.test.ts`, `CertificatePage.test.tsx`) | `npm run check` | Pasan; formato y alfabeto del código, validaciones, armado único del layout |

### Manuales (para el Director y el PO en la review)
| ID | Cubre | Pasos | Resultado esperado |
|---|---|---|---|
| MAN-S4-1 | HU-10-CA3 | Abrir el PDF descargado en Edge, Chrome y en un visor de PDF / imprimirlo | Se abre sin errores; marcos, logo ✦, tipografía y acentos se ven bien; el texto se puede seleccionar; imprime en una hoja A4 apaisada |
| MAN-S4-2 | HU-10-CA9 | En el celular real: descargar y ubicar el archivo en «Descargas» | El PDF queda en la carpeta de descargas del dispositivo |

## Criterios de salida
- Todos los casos E/U pasan en los 4 proyectos; axe sin violaciones serias ni críticas; `npm run check` (validación de contenido, typecheck, lint y Vitest) sin avisos.
- Ningún bug abierto de severidad Alta o Media.
