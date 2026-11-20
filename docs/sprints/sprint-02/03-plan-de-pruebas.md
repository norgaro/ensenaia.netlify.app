# Sprint 02 — Plan de Pruebas

## Alcance
HU-04 (catálogo, P3), HU-05 (laboratorio y video, P4) y HU-06 (progreso y «Reiniciar mi progreso», D1). Criterios fuente: `docs/backlog.md` (refinados en S2) y `02-historias-desarrolladas.md`. HU-03-CA5 («Próximamente» en `/laboratorios`) quedó reemplazado por HU-04.
No se prueba: examen y resultado (Sprint 3; aquí solo el aviso «Próximamente» de `/laboratorios/:labId/examen`), certificado (Sprint 4), publicación (Sprint 5) y el video real de YouTube (lo prueba el PO en la review; ver MAN-2).

## Entorno
- Chrome (Chromium de Playwright) y Edge (`channel: msedge`), en celular (375 × 667) y escritorio (1280 × 800); 320 y 768 px se verifican cambiando el tamaño dentro de los tests.
- Se prueba el build real (`vite build` + `vite preview`, puerto 4173), levantado por Playwright. Node >= 22.18.
- **YouTube simulado** (`e2e/youtube.ts`, instalado automáticamente en todos los tests por `e2e/helpers.ts`): se intercepta `https://www.youtube.com/iframe_api` (script que define un `YT.Player` falso) y la carga del iframe `youtube-nocookie.com/embed/...` (página en blanco). El test controla: la API no descarga (`scriptMode = 'fail'`), el reproductor queda listo / da error 150 / nunca responde (`playerMode`), el fin del video (`end()`) y «quedan ≤ 1 s» (`playNearEnd`). Nunca se sale a internet.
- Regla transversal: cada test falla si hay un error en la consola del navegador.
- Progreso preparado escribiendo en `localStorage` (`ensenaia.progreso`, modelo v1) con `seedProgress()`.
- Textos esperados: se leen de `content/*.json`, no se copian a mano.
- Comandos: `npm test` (unitarios + validación del contenido), `npm run test:e2e`, `npm run test:a11y`, `npm run capturas`.

## Casos de prueba
Tipos: U = unitario (Vitest), E = E2E Playwright, A = axe, M = manual. Archivos E2E: `nivel2.spec.ts` (D-15), `catalogo.spec.ts` (CAT), `laboratorio.spec.ts` (LAB), `a11y-laboratorios.spec.ts` (AXE). Cada fila corre en los 4 proyectos (Chrome/Edge × 375/1280) salvo indicación.

| ID caso | CA cubierto | Tipo | Pasos | Resultado esperado |
|---|---|---|---|---|
| HU-04-CA1 | HU-04-CA1 | E (CAT), U | Abrir `/laboratorios`; tocar la tarjeta 2; recorrer con Tab y Enter | 3 tarjetas en el Nivel 1, en orden 1-2-3, con `href` `/laboratorios/:labId`; abre el laboratorio correcto |
| HU-04-CA2 | HU-04-CA2 | E (CAT), U | Leer cada tarjeta sin progreso; con progreso guardado (aprobado / visto) | Título, descripción, «Video de N min», estado y botón «Empezar» / «Hacer el examen» / «Repasar»; nombre accesible «Laboratorio N: …. Estado: …» |
| HU-04-CA3 | HU-04-CA3 (ajustado por D-15) | E (CAT) | Ver Nivel 2 sin progreso y con 2 aprobados | Insignia «Bloqueado», texto de cómo desbloquearlo, sin enlaces ni botones; sigue bloqueado con 2 de 3. Con 3 aprobados: ver D-15-CA2 |
| HU-04-CA4 | HU-04-CA4 | U (`labs.test.ts`, `CatalogPage.test.tsx`) | Agregar un laboratorio de prueba al contenido | Aparece en la posición de su `orden` sin tocar código. No es reproducible en E2E (contenido empaquetado en el build) |
| HU-04-CA5 | HU-04-CA5 | E (CAT: esqueletos), U (error) | Demorar 1,5 s el trozo de código del catálogo; error de contenido en unitario | 3 tarjetas esqueleto + «Cargando…» y luego el catálogo; error con «Probar de nuevo» y «Volver al inicio» (solo unitario: no se puede romper el contenido empaquetado) |
| HU-04-CA6 | HU-04-CA6 | E (CAT), U | `/laboratorios/lab-que-no-existe` y `/laboratorios/lab-que-no-existe/examen` | P8 variante «laboratorio»; botón principal → `/laboratorios`, secundario → `/`; título de pestaña de página no encontrada |
| HU-04-CA7 | HU-04-CA7 | E (CAT) | Anchos 320, 375, 768 y 1280 px | Sin scroll horizontal; 3 columnas a 1280, 1 columna debajo |
| HU-04-CA8 | HU-04-CA8 | E (CAT) | Tocar «Laboratorios» en el menú | `aria-current="page"`, foco en h1, título de pestaña |
| HU-05-CA1 | HU-05-CA1 | E (LAB), U | Abrir cada uno de los 3 laboratorios | Rótulo «Laboratorio N», h1, objetivo, iframe `youtube-nocookie.com/embed/<id>` con `title` y sin `autoplay`/`loop`; «Volver a los laboratorios» → `/laboratorios` |
| HU-05-CA2 | HU-05-CA2 | E (LAB) | Revisar atributos del iframe | `allowfullscreen`, `allow` con `fullscreen`, sin `controls=0` |
| HU-05-CA3 | HU-05-CA3, D-14 | E (LAB), U | Abrir los 3 laboratorios (`tieneSubtitulos: true`); unitario con y sin subtítulos | Ayuda «Si querés subtítulos, tocá el botón CC…» visible; sin subtítulos no aparece (unitario) |
| HU-05-CA4 | HU-05-CA4 | E (LAB), U | (a) Antes del final; (b) fin del video; (c) ≤ 1 s restante; (d) > 1 s restante; (e) `/examen` sin ver el video | (a) botón `aria-disabled`, enfocable, con ayuda, sin efecto; (b) aviso `role="status"` «¡Terminaste el video!…», foco no se mueve, «Hacer el examen» → `/examen` «Próximamente» con sus 2 botones y título; (c) se marca visto; (d) no se marca; (e) vuelve al laboratorio con «Primero mirá el video» |
| HU-05-CA5 | HU-05-CA5 | E (LAB), U | (a) Script de YouTube no descarga; (b) error 150; (c) sin respuesta > 10 s (reloj simulado); (d) «Ya lo vi»; (e) «Probar de nuevo» | Mensaje claro (`role="alert"`) con «Probar de nuevo», «Verlo en YouTube» (`target=_blank`, `rel=noopener`, avisa «se abre en otra pestaña») y «Ya lo vi» con ayuda; el resto de la pantalla sigue; «Ya lo vi» habilita el examen y guarda `videoVistoOrigen: manual`; reintento fallido repite el error |
| HU-05-CA6 | HU-05-CA6 | E (LAB), U | Video cargando y listo; reintento que carga | «Ya lo vi» no existe; tras un reintento que carga desaparecen el error y «Ya lo vi» |
| HU-05-CA7 | HU-05-CA7 | E (LAB) | (a) Laboratorio ya visto con YouTube caído; (b) laboratorio aprobado con nota 83 | (a) Examen disponible desde el inicio y «Video visto. Podés volver a verlo…»; (b) mejor nota y «Hacer el examen de nuevo» (ver BUG-S2-02) |
| HU-05-CA8 | HU-05-CA8 | E (LAB) | `setOffline(true)` con el video sin cargar; luego `setOffline(false)`; con video ya visto | Error + franja global; al volver la conexión reintenta solo y se quita el error; con video visto el examen sigue disponible |
| HU-05-CA9 | HU-05-CA9 | E (LAB) | 375 × 667, 768 × 900, 1280 × 800; error a 320 y 375 | Relación 9:16, alto ≤ 75 % del alto de pantalla; apilado y centrado < 768 px, 2 columnas (video a la izquierda) ≥ 768 px; sin scroll horizontal |
| HU-05-CA10 | HU-05-CA10 | E (LAB), U | Entrar desde la tarjeta | h1 con foco, título «<laboratorio> — Laboratorios — EnseñaIA», pestaña «Laboratorios» marcada |
| HU-06-CA1 | HU-06-CA1 | E (LAB), U | Terminar el video, volver al catálogo, recargar, abrir una página nueva | «Video visto» persiste; los otros siguen «No iniciado»; el laboratorio muestra «Video visto…» |
| HU-06-CA2 | HU-06-CA2 | E (CAT) | Sin progreso y con 1, 2 y 3 aprobados guardados | «N de 3 aprobados» y `progressbar` con `aria-valuenow` = N; abrir el laboratorio 3 sin haber hecho el 1 funciona; texto del orden recomendado |
| HU-06-CA3 | HU-06-CA3 | E (CAT), U | Abrir D1; Tab; «No, volver»; Esc; «Sí, borrar mi avance»; recargar | Texto con aviso del certificado; foco inicial en «No, volver» y atrapado; cancelar/Esc no borra y devuelven el foco al botón; confirmar borra el avance, todo «No iniciado» y «Listo, borramos tu avance» |
| HU-06-CA4 | HU-06-CA4 | E (CAT) | Abrir `/laboratorios` | Aviso «Tu avance se guarda solo en este navegador…» visible |
| HU-06-CA5 | HU-06-CA5 | E (CAT, LAB), U | `Storage.prototype.setItem` lanza error | La app sigue; aviso «Tu navegador no deja guardar…»; el video queda visto en memoria |
| HU-06-CA6 | HU-06-CA6 | E (CAT), U | `ensenaia.progreso` = texto roto y = JSON de forma incorrecta | Aviso «No pudimos leer tu avance anterior…», respaldo exacto en `ensenaia.progreso.respaldo`, catálogo en cero y usable |
| HU-06-CA7 | HU-06-CA7 | E (CAT), U | Guardar un laboratorio inexistente aprobado | No se muestra ni cuenta (0 de 3); el dato se conserva en el almacenamiento |
| HU-06-CA8 | HU-06-CA8 | E (LAB), U | Terminar el video varias veces; terminar el video de un laboratorio aprobado | `videoVistoEn` no cambia; `aprobado` y `mejorNota` se conservan |
| HU-03-CA5 (reemplazado) | HU-03-CA5 → HU-04 | E (`navegacion.spec.ts`) | Abrir `/laboratorios` | Ya no hay «Próximamente»: se ve el catálogo y «Volver al inicio» funciona |
| A11Y-S2 | ux.md §11 | A (AXE) | axe (wcag2a/aa, 2.1 a/aa) en: P3 con avance, P3 con aviso de datos dañados, P4 listo, P4 terminado, P4 con error, D1 abierto, P5 «Próximamente», P8 «laboratorio»; además P3 y P4 en `a11y.spec.ts` | 0 violaciones serias o críticas |
| RESP-S2 | HU-04-CA7, HU-05-CA9 | E | Ver CAT y LAB | Sin scroll horizontal a 320/375/768/1280 |
| CAP-S2 | Para el manual (04) | E (`@captura`) | `capturas-sprint2.spec.ts`, solo Chrome | 11 pantallas × 2 anchos en `capturas/` (se suman `catalogo-nivel2-disponible` y `planes`) |
| D-15-CA1 | D-15 (Nivel 2 bloqueado) | E (`nivel2.spec.ts`), U | Abrir `/laboratorios` con 0 y con 2 de 3 aprobados | Nivel 2 con «Bloqueado» y el texto «Para abrirlo, primero aprobá los 3 laboratorios del Nivel 1.»; sin enlaces, botones ni «Activar» |
| D-15-CA2 | D-15 (Nivel 2 disponible) | E, U | Sembrar `ensenaia.progreso` con los 3 laboratorios aprobados; abrir `/laboratorios` | Sin «Bloqueado» ni texto de bloqueo; texto `nivelDisponible.texto`; enlace «Activar» con `href="/planes"` |
| D-15-CA3 | D-15 («Activar» → /planes) | E, U | Tocar «Activar» (ratón y Enter) | URL `/planes`; h1 «Planes para seguir aprendiendo» con foco; título de pestaña de planes; texto «Próximamente» |
| D-15-CA4 | D-15 + HU-06-CA3 | E | Con 3 aprobados, «Reiniciar mi progreso» y confirmar | El Nivel 2 vuelve a «Bloqueado» |
| D-15-CA5 | D-15 + HU-04-CA7 | E | Nivel 2 disponible a 320, 375 y 1280 px | Sin scroll horizontal; «Activar» visible |
| D-15-CA6 | D-15 (P10) | E, U (`PlansPage.test.tsx`) | `/planes` directo; botones; anchos 320/375/1280 | «Próximamente»; «Volver a los laboratorios» → `/laboratorios`, «Volver al inicio» → `/`; sin scroll horizontal |
| A11Y-D15 | ux.md §11 | A (AXE) | axe en P3 con Nivel 2 «disponible» y en `/planes` | 0 violaciones serias o críticas |
| BAT-S2 | BUG-S2-05 | U (`scripts/iniciar-app-bat.test.ts`) | Leer los bytes de `iniciar_app.bat` y `.gitattributes` | Todas las líneas terminan en CRLF (sin LF ni CR sueltos); `.gitattributes` fuerza `eol=crlf` para `*.bat`. Falla si alguien guarda el `.bat` con LF. La ejecución real del `.bat` la verificó el Director (el Tester no lo ejecuta) |
| MAN-2 | HU-05 | M (PO en la review) | Ver los 3 videos reales con internet; fin del video; subtítulos CC; pantalla completa; desconectar internet | Funciona con YouTube real (los E2E usan un doble) |
| MAN-1 | HU-03-CA4, ux.md §11 | M (pendiente) | Recorrido con teclado y NVDA; zoom 200 % | Sin bloqueos |

## Criterios de salida
Todos los casos críticos pasan; sin bugs de severidad alta abiertos; axe sin violaciones serias o críticas; `npm test` y `npm run test:e2e` en verde (los casos marcados `test.fail` por un bug abierto cuentan como «falla conocida»).
