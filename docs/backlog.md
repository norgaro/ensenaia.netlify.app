# Product Backlog — EnseñaIA

> Documento vivo. Lo mantiene el Director; el PO decide prioridades.
> Última actualización: 2026-11-19 · Estado: **APROBADO por el PO**

**Prioridad (MoSCoW):** Must = imprescindible para el MVP · Should = importante para el MVP · Could = post-MVP · Won't = fuera de alcance por ahora.
**Estado:** Pendiente · Planificada · En curso · En revisión · Terminada.

## Resumen priorizado

| Orden | ID | Historia | Épica | Prioridad | Sprint | Estado |
|---|---|---|---|---|---|---|
| 1 | HU-01 | Pantalla de bienvenida | E1 Inicio | Must | 1 | Hecho (S1) |
| 2 | HU-03 | Navegación simple y volver al inicio | E1 Inicio | Must | 1 | Hecho (S1) |
| 3 | HU-02 | Introducción a la IA | E1 Inicio | Must | 1 | Hecho (S1) |
| 4 | HU-04 | Catálogo de laboratorios por nivel | E2 Laboratorios | Must | 2 | Hecho (S2) |
| 5 | HU-05 | Ver el video del laboratorio | E2 Laboratorios | Must | 2 | Hecho (S2) |
| 6 | HU-06 | Guardar mi progreso | E2 Laboratorios | Must | 2 | Hecho (S2) |
| 7 | HU-07 | Rendir el examen del laboratorio | E3 Exámenes | Must | 3 | Hecho (S3) |
| 8 | HU-08 | Ver mi resultado y aprender de los errores | E3 Exámenes | Must | 3 | Hecho (S3) |
| 9 | HU-09 | Completar un nivel | E4 Certificados | Must | 4 | Hecho (S4) |
| 10 | HU-10 | Descargar mi certificado | E4 Certificados | Must | 4 | Hecho (S4) |
| 11 | HU-11 | Pedir más laboratorios / desbloquear nivel siguiente | E4 Certificados | Won't (D-16) | — | Descartada (reemplazada por «Activar», D-15) |
| 12 | HU-12 | Crear un laboratorio nuevo a partir de un video (equipo) | E5 Contenido | Should | 5 | Pendiente |
| 13 | HU-13 | Accesibilidad y uso en celular | E6 Calidad | Must | 5 (y transversal) | Pendiente |
| 14 | HU-14 | Publicar la app en internet | E6 Calidad | Could | 5 (opcional) | Pendiente |
| 15 | HU-15 | Generación automática de laboratorios con IA | E5 Contenido | Could | Post-MVP | Pendiente |
| 16 | HU-16 | Cuenta de usuario y progreso en la nube | E7 Cuentas | Could | Post-MVP | Pendiente |
| 17 | HU-17 | Verificar la validez de un certificado | E4 Certificados | Could | Post-MVP | Pendiente |
| 18 | HU-18 | Panel de administración de contenidos | E5 Contenido | Won't (por ahora) | — | Pendiente |

---

## E1 — Inicio

### HU-01 · Pantalla de bienvenida — *Must*
**Como** persona sin conocimientos técnicos, **quiero** ver al abrir la app un saludo y una explicación breve de qué voy a aprender, **para** sentirme en confianza y saber por dónde empezar.

*Pantalla P1, ruta `/`. Textos desde `content/` (bienvenida, interfaz).*

- **HU-01-CA1** Dado que abro la app (`/`), cuando carga, entonces veo un saludo, el nombre de la app y una descripción breve.
- **HU-01-CA2** La descripción tiene **como máximo 1000 palabras** (verificado por un test automático que cuenta las palabras).
- **HU-01-CA3** Veo dos opciones grandes y claras (tarjetas-enlace): **"Introducción a la IA"** y **"Laboratorios de capacitación"**, ubicadas arriba de la descripción larga, visibles sin desplazarse en un celular de 375 × 667 px (refinado S1).
- **HU-01-CA4** Al tocar «Introducción a la IA» voy a `/introduccion/1`; al tocar «Laboratorios de capacitación» voy a `/laboratorios`.
- **HU-01-CA5** El texto no usa términos técnicos sin explicar (revisión del Contenidista).
- **HU-01-CA6** La pantalla se ve bien en PC y en celular (anchos 320, 375, 768 y 1280 px) sin desplazamiento horizontal.
- **HU-01-CA7** (refinado S1) Mientras carga el contenido se ve un esqueleto con «Cargando…»; si el contenido falla se ve un aviso con «Probar de nuevo» y los nombres de las dos opciones siguen disponibles.
- **HU-01-CA8** (refinado S1) El pie de página muestra «EnseñaIA · Aprendé inteligencia artificial paso a paso.» (D-11).

### HU-02 · Introducción a la IA — *Must*
**Como** principiante, **quiero** leer una introducción simple a la IA dividida en partes cortas, **para** entender los conceptos básicos antes de hacer los laboratorios.

*Pantalla P2, rutas `/introduccion` (redirige a `/introduccion/1`) y `/introduccion/:seccion`.*

- **HU-02-CA1** Dado que elijo "Introducción a la IA", entonces veo el contenido dividido en **5 secciones** cortas, una por pantalla (qué es la IA, ejemplos cotidianos, cómo pedirle algo, qué puede y qué no puede hacer, usarla con cuidado; la última cierra presentando los 3 laboratorios), cada una en su dirección `/introduccion/1` a `/introduccion/5`.
- **HU-02-CA2** Puedo avanzar y retroceder entre secciones con «Anterior» / «Siguiente» y veo en qué sección estoy (texto "Sección 2 de 5" y barra de progreso). En la sección 1 no se muestra «Anterior». En escritorio (≥ 1024 px) además hay un índice lateral para saltar a cualquier sección (refinado S1).
- **HU-02-CA3** En la última sección (5 de 5), el botón principal es **"Ir a los laboratorios"** y lleva a `/laboratorios`.
- **HU-02-CA4** Cada sección se lee en menos de 3 minutos (máx. ~450 palabras; test automático que cuenta palabras por sección).
- **HU-02-CA5** El contenido se carga desde un archivo de contenido (`content/introduccion.json`; se puede corregir el texto sin tocar código) y se valida con Zod.
- **HU-02-CA6** (refinado S1) Al cambiar de sección la vista vuelve arriba, el título recibe el foco, cambia el título de la pestaña y se anuncia «Sección N de 5» a lectores de pantalla.
- **HU-02-CA7** (refinado S1) Una sección inexistente (`/introduccion/9`, `/introduccion/abc`, `/introduccion/0`) muestra la página no encontrada (variante «sección»).
- **HU-02-CA8** (refinado S1) Estados de carga («Cargando…») y de error de contenido («Probar de nuevo» + «Volver al inicio»).
- **HU-02-CA9** (refinado S1) El consejo sobre pedir permiso al usar fotos de otras personas figura en la sección 5 «Usarla con cuidado» (D-12).

### HU-03 · Navegación simple y volver al inicio — *Must*
**Como** usuario, **quiero** poder volver siempre al inicio o a la pantalla anterior, **para** no perderme dentro de la app.

*Pantallas P8 (no encontrada) y P9 (error inesperado), navegación y estados transversales.*

- **HU-03-CA1** En todas las pantallas hay una forma visible de volver al inicio: el nombre de la app (enlace a `/`) y la pestaña «Inicio», en barra **inferior en celular (< 768 px)** y **superior en escritorio (≥ 768 px)**.
- **HU-03-CA2** El botón "atrás" del navegador funciona como se espera: cada pantalla y cada sección de la introducción es una entrada del historial; `/introduccion` redirige sin dejar entrada extra.
- **HU-03-CA3** Si ingreso una dirección inexistente (ej. `/hola`), veo la página «No encontramos esta página» con mensaje amable, botón «Ir al inicio» y botón «Ver los laboratorios».
- **HU-03-CA4** Se puede navegar con teclado (Tab / Enter) en el orden: «Saltar al contenido» → navegación → contenido → pie; el foco se ve siempre.
- **HU-03-CA5** (refinado S1) «Laboratorios» (`/laboratorios`) muestra el aviso «Próximamente» con botones «Leer la introducción» y «Volver al inicio». **Reemplazado en S2 por HU-04** (ahora `/laboratorios` muestra el catálogo; «Próximamente» solo si el contenido no tiene laboratorios).
- **HU-03-CA6** (refinado S1) Ante un error inesperado de la app se ve la pantalla «Algo no salió bien» con «Volver al inicio» y «Probar de nuevo», sin detalles técnicos.
- **HU-03-CA7** (refinado S1) Sin conexión, se ve una franja arriba del contenido («Sin conexión a internet…») que desaparece sola al volver la conexión; la app sigue usable.
- **HU-03-CA8** (refinado S1) Todas las pantallas muestran el pie de página de D-11 y la pestaña de la pantalla actual está marcada (`aria-current="page"`).
- **HU-03-CA9** (refinado S1) Al cambiar de pantalla, la vista vuelve arriba, el título (`h1`) recibe el foco y cambia el título de la pestaña del navegador.

## E2 — Laboratorios

### HU-04 · Catálogo de laboratorios por nivel — *Must*
**Como** usuario, **quiero** ver los laboratorios disponibles organizados por nivel, **para** saber qué puedo hacer y en qué orden.

*Pantalla P3, ruta `/laboratorios`. Contenido: `content/niveles.json` y `content/laboratorios/*.json`.*

- **HU-04-CA1** Dado que elijo "Laboratorios de capacitación" (`/laboratorios`), cuando carga, entonces veo el **Nivel 1 con 3 laboratorios habilitados**, ordenados según su campo `orden`: `lab-01-editar-foto-con-ia`, `lab-02-animar-imagen-con-ia`, `lab-03-escribir-un-buen-prompt`. Cada tarjeta es un enlace a `/laboratorios/:labId`.
- **HU-04-CA2** Cada laboratorio muestra título, descripción corta, duración aproximada del video (a partir de `duracionSegundos`, ej. «Video de 1 min») y estado: *No iniciado / Video visto / Aprobado*. Sin progreso guardado, los 3 figuran «No iniciado».
- **HU-04-CA3** Los niveles siguientes (Nivel 2) se muestran bloqueados con el texto de cómo desbloquearlos, no son enlaces y no se pueden abrir.
- **HU-04-CA4** (refinado S2) Agregar un laboratorio al catálogo = agregar su archivo JSON en `content/laboratorios/` (sin tocar código): test que, con un laboratorio de prueba adicional del mismo nivel, lo muestra en la posición de su `orden` (ver HU-12).
- **HU-04-CA5** (refinado S2) Mientras carga el contenido se ven 3 tarjetas esqueleto con «Cargando…»; si el contenido falla se ve un aviso con «Probar de nuevo» y «Volver al inicio».
- **HU-04-CA6** (refinado S2) Una dirección `/laboratorios/<id inexistente>` muestra la página no encontrada, variante «laboratorio» (con «Ver los laboratorios» e «Ir al inicio»), no la pantalla de error inesperado.
- **HU-04-CA7** (refinado S2) La pantalla `/laboratorios` se ve bien sin scroll horizontal a 320, 375, 768 y 1280 px; en ≥ 1024 px las 3 tarjetas van en 3 columnas y en menos de 1024 px en 1 columna. El nivel bloqueado ocupa el ancho completo debajo.
- **HU-04-CA8** (refinado S2) La pestaña «Laboratorios» queda marcada (`aria-current="page"`), el `h1` recibe el foco al entrar y cambia el título de la pestaña (HU-03-CA8/CA9).

### HU-05 · Ver el video del laboratorio — *Must*
**Como** usuario, **quiero** ver el video del laboratorio dentro de la app, **para** aprender el tema antes de rendir el examen.

*Pantalla P4, ruta `/laboratorios/:labId`. Video: YouTube Short incrustado (D-03 rev.). Reproductor y detección del final: arquitectura §5, ADR-08.*

- **HU-05-CA1** Dado que abro un laboratorio (ej. `/laboratorios/lab-01-editar-foto-con-ia`), cuando carga, entonces veo su número, título, objetivo y el video incrustado (iframe de `youtube-nocookie.com` con el `youtubeId` del contenido y un `title` accesible «Video del laboratorio: [título]»), sin reproducción automática, y un enlace «Volver a los laboratorios».
- **HU-05-CA2** (refinado S2) Los controles de reproducir, pausar, volumen y pantalla completa los provee el reproductor de YouTube; la app garantiza que el video esté incrustado **con sus controles visibles** (parámetros del reproductor sin ocultar controles) y que se permita pantalla completa (`allowfullscreen`). La app no reimplementa esos controles.
- **HU-05-CA3** (refinado S2) Los subtítulos los provee el reproductor (botón CC). Si el contenido indica `tieneSubtitulos: true`, la pantalla muestra la línea de ayuda del botón CC; si es `false`, no la muestra.
- **HU-05-CA4** (refinado S2) Dado que el video llega al final (YouTube informa «terminado», o la red de seguridad detecta ≤ 1 s restante), entonces el laboratorio se marca como visto (se guarda), aparece el aviso de éxito «Terminaste el video…» (`role="status"`) y se habilita **«Hacer el examen»** (D-06), sin robar el foco. Adelantar el video hasta el final cuenta como visto (ADR-08). En el Sprint 2 «Hacer el examen» lleva a `/laboratorios/:labId/examen`, que muestra el aviso «Próximamente». Mientras el video no terminó, el botón figura no disponible (`aria-disabled`, sigue enfocable) con la ayuda «Se habilita cuando termine el video.».
- **HU-05-CA5** (refinado S2) Dado que el video no carga (el script de YouTube falla o tarda más de 10 s, el reproductor informa un error, o no hay conexión), entonces dentro del marco del video veo un mensaje claro «No pudimos cargar el video…» y tres botones: **«Probar de nuevo»**, **«Verlo en YouTube»** (enlace a `https://www.youtube.com/shorts/{youtubeId}` en pestaña nueva, avisado) y **«Ya lo vi»** (D-10). El título, el objetivo y la navegación siguen funcionando (la app no se rompe). Al usar «Ya lo vi» el laboratorio queda como visto con origen «manual» y se habilita «Hacer el examen».
- **HU-05-CA6** (refinado S2) Dado que el video **carga bien**, entonces el botón «Ya lo vi» **no existe** en la pantalla (D-10). Si tras un error «Probar de nuevo» logra cargar el reproductor, «Ya lo vi» desaparece.
- **HU-05-CA7** (refinado S2) Dado que el laboratorio ya figuraba como visto, entonces «Hacer el examen» está disponible desde el inicio, se ve «Video visto. Podés volver a verlo cuando quieras.» y no se depende de YouTube para habilitarlo. *La parte «si ya está aprobado se ve la mejor nota y «Hacer el examen de nuevo»» se mueve a HU-08 (Sprint 3), porque en el Sprint 2 no se puede aprobar (BUG-S2-02, decisión del Director 2026-11-20).*
- **HU-05-CA8** (refinado S2) Dado que no hay conexión, se ve el estado de error del video más la franja global «Sin conexión…»; al volver la conexión el video se reintenta solo.
- **HU-05-CA9** (refinado S2) Disposición: reproductor 9:16 centrado en celular con alto máximo del 75 % de la pantalla; en ≥ 768 px video a la izquierda y texto/acción a la derecha; sin scroll horizontal a 320, 375, 768 y 1280 px.
- **HU-05-CA10** (refinado S2) La pestaña «Laboratorios» queda marcada, el `h1` recibe el foco al entrar y cambia el título de la pestaña.

### HU-06 · Guardar mi progreso — *Must*
**Como** usuario, **quiero** que la app recuerde lo que ya hice, **para** continuar donde lo dejé.

*Progreso en `localStorage`, clave `ensenaia.progreso` (respaldo `ensenaia.progreso.respaldo`), modelo v1 (arquitectura §6). Diálogo D1.*

- **HU-06-CA1** Dado que vi un video (en Sprint 2; aprobar un examen se verifica desde el Sprint 3), cuando cierro y vuelvo a abrir la app (recargo la página) en el mismo navegador, entonces el laboratorio sigue como «Video visto» en el catálogo y en su pantalla.
- **HU-06-CA2** (refinado S2) En la pantalla de laboratorios veo el avance del nivel como «N de 3 aprobados» (texto y barra de progreso; con progreso vacío, «0 de 3 aprobados»). Contar «aprobados» (no «vistos») es lo que cambia al aprobar exámenes (Sprint 3). El orden de los laboratorios es **recomendado, no obligatorio**: se sugiere empezar por el 1, pero cualquiera se puede abrir sin haber hecho los anteriores.
- **HU-06-CA3** (refinado S2) Hay un botón «Reiniciar mi progreso» (al final de P3) que abre el diálogo D1 de confirmación. El diálogo aclara que se borra **todo el avance y también el certificado guardado** (nombre y código) (D-13), con opción segura «Cancelar» enfocada primero y botón destructivo para confirmar. Si confirmo, se borra `ensenaia.progreso` y todos los laboratorios vuelven a «No iniciado» y «0 de 3 aprobados». Si cancelo o presiono `Esc`, no se borra nada y el foco vuelve al botón que abrió el diálogo.
- **HU-06-CA4** Se informa al usuario, en lenguaje simple, que el progreso queda guardado solo en este navegador (aviso informativo siempre visible en P3).
- **HU-06-CA5** (refinado S2) Dado que el navegador no permite guardar (`localStorage` no disponible o falla al escribir), entonces la app sigue funcionando con el progreso en memoria y muestra un aviso: «Tu navegador no deja guardar el avance. Podés seguir, pero no se recordará.» (texto final en `interfaz.json`).
- **HU-06-CA6** (refinado S2) Dado que los datos guardados están dañados (JSON inválido, esquema inválido o versión desconocida mayor), entonces la app copia el texto original a `ensenaia.progreso.respaldo`, empieza de cero y muestra un aviso suave: «No pudimos leer tu avance anterior. Empezás de cero.». La app no se rompe.
- **HU-06-CA7** (refinado S2) Los laboratorios guardados en el progreso que ya no existen en el contenido se conservan pero no se muestran ni cuentan en el avance.
- **HU-06-CA8** (refinado S2) Marcar el video como visto es idempotente: ver el final varias veces no duplica ni cambia el estado, y no pisa un estado «Aprobado» existente.

## E3 — Exámenes

### HU-07 · Rendir el examen del laboratorio — *Must*
**Como** usuario, **quiero** responder un examen corto sobre el video, **para** comprobar lo que aprendí.

*Pantalla P5, ruta `/laboratorios/:labId/examen` (layout de examen, sin navegación principal). Diálogo D2. Reglas: D-04, D-05, D-06, D-09. Diseño: ux.md §7.1 y §8. Arquitectura: §3, §6.2, ADR-11. Las respuestas de un intento viven solo en memoria (`ExamAttemptContext`).*

- **HU-07-CA1** (refinado S3) Dado que el contenido de cada laboratorio es válido, entonces su examen tiene entre 5 y 8 preguntas de opción múltiple, cada una con 3 o 4 opciones y exactamente una correcta, basadas solo en los resúmenes del PO (D-04, D-05); el Lab 02 tiene 5 (D-09). Lo verifica el test de contenido (`validate:content`).
- **HU-07-CA2** (refinado S3) Dado que empiezo el examen desde «Hacer el examen», entonces veo **una pregunta por pantalla**, el texto «Pregunta N de M» y una barra de progreso (`role="progressbar"`, con `aria-valuenow/max`); cada pregunta es un grupo de botones de radio con el enunciado como leyenda.
- **HU-07-CA3** (refinado S3) Dado que no elegí ninguna opción, cuando intento avanzar, entonces no avanzo: el botón «Siguiente» figura no disponible (`aria-disabled`, sigue enfocable) con la ayuda visible «Elegí una respuesta para poder seguir.» y al activarlo no pasa nada. Al elegir una opción se habilita. Al elegir **no** se avanza solo. En la última pregunta el botón dice «Ver mi resultado».
- **HU-07-CA4** (refinado S3) Dado que inicio un intento, entonces el orden de las preguntas y de las opciones se mezcla (con generador aleatorio inyectable: test determinista con dos intentos que dan órdenes distintos). **Dentro de un intento el orden no cambia** al ir y volver.
- **HU-07-CA5** (refinado S3) Si salgo a mitad del examen, la app me avisa que perderé las respuestas (ver HU-07-CA7 y CA8).
- **HU-07-CA6** (refinado S3) **«Anterior» conserva respuestas.** Dado que estoy en la pregunta 2 o posterior, cuando toco «Anterior», entonces vuelvo a la pregunta anterior con mi respuesta marcada, puedo cambiarla, y al volver a avanzar las respuestas de las demás preguntas siguen como las dejé. En la pregunta 1 «Anterior» no se muestra.
- **HU-07-CA7** (refinado S3) **Diálogo D2 al salir.** Dado que estoy en el examen, cuando toco «Salir del examen» o uso «atrás» del navegador, entonces se abre el diálogo «¿Querés salir del examen?» que aclara que se pierden las respuestas, con el foco inicial en «Seguir con el examen» (cierra el diálogo y conserva todo; `Esc` hace lo mismo y el foco vuelve al botón que lo abrió) y un botón destructivo «Salir y perder respuestas» que me lleva al laboratorio (P4) sin guardar ninguna respuesta. Salir o abandonar el examen **no** modifica el progreso guardado.
- **HU-07-CA8** (refinado S3) **Aviso nativo.** Dado que hay un intento en curso, cuando cierro o recargo la pestaña, entonces el navegador muestra su aviso estándar de «¿Salir del sitio?» (`beforeunload`). Sin intento en curso (por ejemplo, ya en el resultado) no se muestra.
- **HU-07-CA9** (refinado S3) **Modo concentración.** En P5 no está la navegación principal (pestañas) y sí «Salir del examen»; el examen no corrige durante el intento (no dice si acerté hasta el final) y no tiene límite de tiempo.
- **HU-07-CA10** (refinado S3) **Acceso sin haber visto el video.** Dado que el laboratorio no figura como visto, cuando abro directamente `/laboratorios/:labId/examen`, entonces se me redirige a `/laboratorios/:labId` (P4) con el aviso «Primero mirá el video» (por clave, texto de `interfaz.json`) y no se inicia ningún intento.
- **HU-07-CA11** (refinado S3) **Laboratorio inexistente.** `/laboratorios/<id inexistente>/examen` muestra P8 variante «laboratorio», no la pantalla de error inesperado.
- **HU-07-CA12** (refinado S3) Mientras carga la pantalla se ve el esqueleto con «Cargando…». Todos los textos (preguntas, botones, diálogo, avisos) salen de `content/`; ningún texto visible escrito en componentes.
- **HU-07-CA13** (refinado S3) **Accesibilidad y disposición.** Al pasar a otra pregunta el foco va al enunciado y se anuncia «Pregunta N de M»; las opciones se manejan con teclado (flechas, `Espacio`, `Tab` hasta «Siguiente»); las opciones miden al menos 56 px de alto y toda la tarjeta es clicable; la opción elegida se distingue por borde, fondo e icono (no solo color); no hay scroll horizontal a 320, 375, 768 y 1280 px; cambia el título de la pestaña. Auditoría axe sin violaciones críticas ni serias.

### HU-08 · Ver mi resultado y aprender de los errores — *Must*
**Como** usuario, **quiero** ver mi nota y qué respondí mal, **para** reforzar lo que no entendí.

*Pantalla P6, ruta `/laboratorios/:labId/resultado`. Diseño: ux.md §7.2. Reglas de negocio: arquitectura §6.2 y ADR-11. Cierre del nivel, certificado y «Siguiente laboratorio» quedan para el Sprint 4 (HU-09, HU-10).*

- **HU-08-CA1** (refinado S3) Dado que respondí la última pregunta y toqué «Ver mi resultado», entonces veo la nota como porcentaje **y** como cantidad («5 de 6 correctas») y un aviso con icono y texto: «Aprobaste» (≥ 70 %) o «Todavía no aprobaste». Al llegar el foco va al título del resultado y se anuncia el resultado completo.
- **HU-08-CA2** (refinado S3) Para cada respuesta incorrecta, en una lista «Para repasar (N)», veo el enunciado, **mi respuesta** y **la respuesta correcta** (con icono y rótulo, no solo color) y una explicación breve. **No** se muestra «minuto del video» (D-04). Las respuestas correctas no aparecen en la lista. Con 100 % no hay lista y se ve un mensaje de «Todas bien».
- **HU-08-CA3** (refinado S3) Dado que no aprobé, entonces veo cuántas respuestas correctas necesitaba (ej. «Para aprobar necesitás 5 de 6») y dos acciones: **«Intentar de nuevo»** (empieza un intento nuevo, sin límite, con orden mezclado) y **«Volver a ver el video»** (lleva a P4).
- **HU-08-CA4** (refinado S3) Dado que aprobé, entonces el laboratorio queda *Aprobado*, se guarda la mejor nota, se suma un intento y se guarda la fecha de aprobación (`intentos`, `mejorNota`, `aprobado`, `aprobadoEn`, modelo v1 sin cambio de versión). Los datos sobreviven a recargar la página.
- **HU-08-CA5** (refinado S3) **Aprobación con aritmética entera** (D-05, ADR-11): se aprueba si `correctas × 10 ≥ total × 7`. Con 5 preguntas hacen falta 4 correctas, con 6 → 5, con 7 → 5, con 8 → 6. Caso límite: 4 de 6 se muestra como 67 % y **no** aprueba. La nota visible es `Math.round(correctas / total × 100)`. Test unitario de la función pura para todos los totales de 5 a 8 y todos los valores de correctas.
- **HU-08-CA6** (refinado S3) **La mejor nota solo sube.** Dado que ya tengo una mejor nota guardada, cuando termino otro intento con una nota mayor, entonces se reemplaza; con una nota igual o menor, se conserva. Cada intento terminado suma 1 a `intentos`; un intento abandonado (D2 o cierre de pestaña) no suma.
- **HU-08-CA7** (refinado S3) **Un intento peor no quita «Aprobado».** Dado que el laboratorio ya estaba aprobado, cuando saco menos de 70 % en un intento nuevo, entonces sigue *Aprobado* con la mejor nota anterior (en P6, P4 y P3), y P6 lo aclara («Tu mejor nota sigue siendo X %») junto al resultado de este intento.
- **HU-08-CA8** (refinado S3) **Resultado sin intento en memoria.** Dado que abro `/laboratorios/:labId/resultado` sin haber terminado un examen en esta sesión de la pestaña (recarga, enlace guardado, pestaña nueva), entonces se me redirige a `/laboratorios/:labId` (P4) con el aviso «Tu resultado no se guarda si recargás…» (por clave, texto de `interfaz.json`). La nota aprobada guardada se sigue viendo en P4.
- **HU-08-CA9** (refinado S3) **«Atrás» desde el resultado.** Dado que terminé el examen y estoy en P6, cuando uso «atrás» del navegador, entonces vuelvo a `/laboratorios/:labId` (P4), no al examen (se llega a P6 reemplazando la entrada del historial). «Intentar de nuevo» y «Hacer el examen de nuevo» empiezan un intento nuevo en P5.
- **HU-08-CA10** (refinado S3) **Laboratorio aprobado en P4** (parte movida de HU-05-CA7). Dado que el laboratorio está aprobado, cuando abro `/laboratorios/:labId`, entonces veo «Aprobado. Tu mejor nota: X %» y el botón secundario **«Hacer el examen de nuevo»** (disponible desde el inicio, sin depender de YouTube). En el catálogo (P3) su insignia es *Aprobado*.
- **HU-08-CA11** (refinado S3) **Avance y Nivel 2.** Dado que apruebo un laboratorio, entonces P3 muestra «N de 3 aprobados» (barra y texto) con N subiendo en 1 (si ya estaba aprobado, no cambia). Dado que los 3 laboratorios del Nivel 1 están aprobados, entonces el Nivel 2 deja de decir «Bloqueado» y muestra su texto de disponible y el botón **«Activar»** que lleva a `/planes` (D-15); con 2 aprobados sigue «Bloqueado». «Reiniciar mi progreso» devuelve todo a «0 de 3» y «Bloqueado».
- **HU-08-CA12** (refinado S3) **Acciones tras aprobar.** El botón primario es «Volver a los laboratorios» (`/laboratorios`) y hay un secundario «Hacer el examen de nuevo». *«Siguiente laboratorio», felicitación de nivel y «Obtener mi certificado» se definen en HU-09 (Sprint 4).*
- **HU-08-CA13** (refinado S3) **Error al guardar.** Dado que el navegador no deja guardar (HU-06-CA5), cuando termino un examen, entonces igual veo el resultado completo y un aviso «No pudimos guardar tu resultado en este navegador…» (texto de `interfaz.json`); la app sigue funcionando en memoria.
- **HU-08-CA14** (refinado S3) **Disposición y accesibilidad.** Sin scroll horizontal a 320, 375, 768 y 1280 px; foco al título al entrar; título de pestaña propio; textos desde `content/`; axe sin violaciones críticas ni serias. P6 usa la navegación principal (no el modo concentración).

## E4 — Niveles y certificados

### HU-09 · Completar un nivel — *Must*
**Como** usuario, **quiero** saber cuándo completé un nivel, **para** sentir que avancé y obtener mi certificado.

*Estado: Planificada (Sprint 4). Sin pantalla propia: la felicitación vive en P6 (existe desde S3) y el cierre del nivel en P3. Diseño: ux.md §9.1. Regla de «nivel completado»: arquitectura §6.2 (todos los laboratorios del nivel aprobados y al menos uno). HU-11 está descartada (D-16): no hay «Quiero más laboratorios»; para seguir solo «Activar» (D-15).*

- **HU-09-CA1** (refinado S4) Dado que apruebo el último laboratorio que faltaba del nivel, cuando veo el resultado (P6), entonces aparece el aviso de felicitación de nivel (ya existe desde S3) y junto a él el botón **«Obtener mi certificado»**, que lleva a `/niveles/1/certificado`. Si el nivel ya estaba completado antes de este intento (por ejemplo, repito un examen), no se muestra la felicitación pero sí puedo llegar al certificado desde el catálogo (CA3).
- **HU-09-CA2** (refinado S4) Dado que el nivel está completado, entonces el botón **«Obtener mi certificado»** está disponible en el catálogo (P3), en la sección de ese nivel, y lleva a `/niveles/:nivel/certificado`. Dado que el nivel no está completado (0, 1 o 2 de 3 aprobados), entonces el botón **no se muestra** en ningún lugar.
- **HU-09-CA3** (refinado S4) Dado que el nivel está completado, entonces en el catálogo su encabezado muestra la insignia **«Completado»** (con icono y texto, no solo color) además de «3 de 3 aprobados». Con menos de 3 aprobados no figura «Completado». «Reiniciar mi progreso» la quita (vuelve a «0 de 3 aprobados» sin insignia ni botón).
- **HU-09-CA4** (refinado S4) El botón y la insignia salen del contenido, no se guardan: se derivan del progreso (un nivel completado se calcula, arquitectura §6.2). Si más adelante se agrega un 4.º laboratorio al nivel (HU-12), el nivel deja de figurar «Completado» hasta aprobarlo, pero el certificado ya emitido se conserva (ver HU-10-CA10).
- **HU-09-CA5** (refinado S4) Dado que el nivel está completado y el siguiente no tiene laboratorios, entonces se sigue viendo el botón **«Activar»** del Nivel 2 (D-15, sin cambios). No hay opción «Quiero más laboratorios» (D-16).
- **HU-09-CA6** (refinado S4) Disposición y accesibilidad: sin scroll horizontal a 320, 375, 768 y 1280 px; textos desde `content/`; axe sin violaciones críticas ni serias.

### HU-10 · Descargar mi certificado — *Must*
**Como** usuario que completó un nivel, **quiero** descargar un certificado en PDF, **para** guardarlo, imprimirlo o compartirlo.

*Estado: Planificada (Sprint 4). Pantalla P7, ruta `/niveles/:nivel/certificado` (ux.md §9.1; arquitectura §3, §6.1, §7, ADR-09). Contenido: `content/certificado.json` y `interfaz.json`. Reglas: D-13, D-17, D-18. Sin servidor ni internet.*

- **HU-10-CA1** (refinado S4) **Formulario y vista previa.** Dado que el nivel está completado y no hay certificado emitido, cuando abro P7, entonces veo los campos «Nombre» y «Apellido» (etiqueta visible, ambos obligatorios), cómo va a quedar el certificado (vista previa, ver CA7) y el botón de descarga. Con algún campo vacío el botón figura no disponible (`aria-disabled`, sigue enfocable) con la ayuda «Escribí tu nombre y apellido para seguir.»; al activarlo se muestran los errores («Falta tu nombre.» / «Falta tu apellido.»), el foco va al primer campo con error y hay un resumen `role="alert"`. No se genera nada.
- **HU-10-CA6** (refinado S4) **Validaciones.** Cada campo acepta solo letras (incluidas tildes, ü y ñ), espacios, apóstrofo (') y guion (-); máximo 40 caracteres. Se recortan los espacios de los extremos; un campo solo de espacios cuenta como vacío. Con un carácter no permitido (números, símbolos) o más de 40, se muestra un mensaje con icono bajo el campo y no se genera el PDF. Ejemplos válidos: «María José», «Ñandú», «O'Connor», «Pérez-Gómez», «Güemes». El contador de caracteres solo aparece al llegar al límite.
- **HU-10-CA7** (refinado S4) **Vista previa igual al PDF.** Mientras escribo, la vista previa se actualiza y muestra lo mismo que tendrá el PDF (mismo nombre, nivel, laboratorios, fecha y estructura), porque se arma con la misma función (`buildCertificateLayout`; test unitario que compara los textos de la vista previa con los del PDF). Para lectores de pantalla la vista previa se oculta (`aria-hidden`) y se lee la lista «Se va a incluir». Antes de la primera descarga la fecha mostrada es la de hoy y el código aún no existe (ver dudas).
- **HU-10-CA2** (refinado S4) **Contenido del PDF.** El PDF es A4 horizontal y contiene, como texto seleccionable: el logo (símbolo ✦ + nombre «EnseñaIA», D-17) y la leyenda «emitido por EnseñaIA» (D-18); el título del certificado; el nombre y apellido tal como los escribí, con tildes y ñ bien formadas; «Nivel N»; los **3 laboratorios aprobados** con su título (orden del catálogo); la **fecha de emisión en palabras en español de Argentina** (ej. «20 de noviembre de 2026»); y el **código** `EIA-N{nivel}-XXXX-XXXX`. **No** lleva firma ni nombre de responsable (D-18) ni notas obtenidas (supuesto, ver dudas). Todos los textos salen de `content/certificado.json`.
- **HU-10-CA8** (refinado S4) **Código único.** El código tiene el formato `EIA-N{nivel}-XXXX-XXXX` con 8 caracteres del alfabeto Crockford Base32 (sin 0, O, 1, I ni L), generados con `crypto.getRandomValues` (test unitario con generador inyectable: formato, alfabeto y que dos códigos difieren). Se genera una sola vez por nivel en la primera descarga.
- **HU-10-CA3** (refinado S4) **Descarga y nombre de archivo.** Dado que los datos son válidos, cuando toco el botón de descarga, entonces el navegador descarga el PDF con el nombre `Certificado-EnsenaIA-Nivel{nivel}-{nombre}-{apellido}.pdf`: sin tildes (ej. «María Pérez» → `Certificado-EnsenaIA-Nivel1-Maria-Perez.pdf`), espacios convertidos en guion y sin caracteres que no sean letras, números o guion. El PDF se abre sin errores en Edge y Chrome (verificación manual del Director y del PO; el test automático descarga el archivo y lee su texto).
- **HU-10-CA9** (refinado S4) **Estados (generando, éxito, error).** Mientras se arma el PDF el botón dice «Preparando tu certificado…» con indicador de carga, `aria-busy`, y el resto del formulario queda bloqueado. Si termina bien: aviso de éxito «Listo. Tu certificado se descargó…» con el código visible y botón «Descargar de nuevo». Si falla: aviso de error «No pudimos crear el certificado. Probá de nuevo.» con «Probar de nuevo»; en ese caso **no** se guardan código ni fecha (reintentar no deja datos a medias). Si falla el guardado en el navegador (HU-06-CA5), igual se descarga el PDF y se avisa que el certificado no quedará guardado.
- **HU-10-CA4** (refinado S4) **Volver más tarde.** Dado que ya descargué el certificado, cuando cierro y vuelvo a abrir la app y entro a `/niveles/:nivel/certificado`, entonces veo mis datos guardados (nombre, apellido, código, fecha de emisión), la vista previa y el botón «Descargar de nuevo», y el PDF que se descarga tiene **el mismo código y la misma fecha de la primera emisión** (no la de hoy).
- **HU-10-CA10** (refinado S4) **«Cambiar mi nombre».** Dado que ya hay certificado emitido, cuando toco «Cambiar mi nombre», entonces el formulario se habilita con mis datos actuales, aplica las mismas validaciones (CA6) y, al confirmar y descargar, el PDF lleva el nombre nuevo pero **el mismo código y la misma fecha**; se guarda el nombre nuevo. Hay una opción para cancelar sin cambios. Un certificado ya emitido se conserva aunque el nivel deje de figurar completado por contenido nuevo (HU-09-CA4).
- **HU-10-CA5** (refinado S4) **Nivel no completado.** Dado que el nivel no está completado, cuando abro `/niveles/:nivel/certificado` (ej. `/niveles/2/certificado` con el Nivel 2 sin laboratorios, o el Nivel 1 con menos de 3 aprobados), entonces se me redirige a `/laboratorios` con un aviso (por clave, texto de `interfaz.json`) y no se muestra ningún botón de descarga ni formulario.
- **HU-10-CA11** (refinado S4) **Nivel inexistente.** `/niveles/99/certificado`, `/niveles/abc/certificado` o `/niveles/0/certificado` muestran la página no encontrada (P8), no la pantalla de error inesperado.
- **HU-10-CA12** (refinado S4) **Reiniciar borra el certificado (D-13).** Dado que hay un certificado emitido, cuando confirmo «Reiniciar mi progreso», entonces se borran nombre, apellido, código y fecha: al volver a completar el nivel el formulario aparece vacío y se genera un **código nuevo**. El diálogo D1 ya lo avisa (HU-06-CA3).
- **HU-10-CA13** (refinado S4) **Sin internet.** Con la conexión cortada (franja «Sin conexión…» visible), el formulario, la vista previa y la descarga funcionan igual: jsPDF y la fuente (OFL, con acentos) están incluidas en la app y se cargan al tocar el botón, sin pedir nada a internet (test e2e con la red cortada después de cargar la app).
- **HU-10-CA14** (refinado S4) **Carga y errores de contenido.** Mientras carga P7 se ve el esqueleto con «Cargando…»; si el contenido falla, aviso con «Probar de nuevo» y «Volver al inicio». Un enlace «Volver a los laboratorios» está siempre visible.
- **HU-10-CA15** (refinado S4) **Disposición y accesibilidad.** Una columna en celular y dos (formulario a la izquierda, vista previa a la derecha) en ≥ 1024 px; sin scroll horizontal a 320, 375, 768 y 1280 px; campos con `autocomplete="given-name"` y `"family-name"`; foco al `h1` al entrar y título de pestaña propio; botones ≥ 44 px; textos desde `content/`; axe sin violaciones críticas ni serias.
*Los ids CA1 a CA5 conservan su sentido original; CA6 a CA15 son nuevos (refinado S4). Dudas para el PO: ver `docs/sprints/sprint-04/02-historias-desarrolladas.md`.*

### HU-11 · Pedir más laboratorios / desbloquear nivel siguiente — *Descartada (D-16)*
> **Descartada por el PO el 2026-11-20 (D-16):** para seguir después de un nivel queda solo el botón «Activar» que lleva a los planes (D-15). Se conserva el texto original como referencia.

**Como** usuario que terminó un nivel, **quiero** pedir más laboratorios, **para** seguir aprendiendo.

- **HU-11-CA1** Al completar un nivel veo la opción **"Quiero más laboratorios"**.
- **HU-11-CA2** Si existe un nivel siguiente con contenido, se desbloquea y lo veo en el catálogo.
- **HU-11-CA3** Si todavía no hay más contenido, veo "Estamos preparando nuevos laboratorios" y el pedido queda registrado (en el MVP: localmente; ver D-01).

## E5 — Contenido

### HU-12 · Crear un laboratorio nuevo a partir de un video (proceso del equipo) — *Should*
**Como** Product Owner, **quiero** entregar un video y que el equipo arme el laboratorio completo sin programar, **para** ampliar la oferta rápidamente.

- **HU-12-CA1** Existe una guía paso a paso (`docs/guia-nuevo-laboratorio.md`): entregar video + transcripción → el Contenidista genera objetivo y examen → el PO aprueba → se agrega el archivo al catálogo.
- **HU-12-CA2** Agregar un laboratorio = agregar el video y **un archivo de contenido**; no se modifica código.
- **HU-12-CA3** Un validador automático rechaza archivos de contenido con errores (falta de respuesta correcta, preguntas sin opciones, etc.) e indica qué corregir.
- **HU-12-CA4** Se prueba agregando un 4.º laboratorio real.

### HU-15 · Generación automática de laboratorios con IA — *Could (post-MVP)*
**Como** PO, **quiero** que la app proponga el examen automáticamente a partir de la transcripción del video, **para** reducir el tiempo de armado.
- **HU-15-CA1** Una función de servidor envía la transcripción a la API de Claude y devuelve un borrador de examen.
- **HU-15-CA2** El borrador requiere aprobación humana antes de publicarse.
- **HU-15-CA3** La clave de la API nunca está en el navegador ni en Git.

### HU-18 · Panel de administración de contenidos — *Won't (por ahora)*
Interfaz para cargar videos y editar exámenes desde el navegador. Se reevalúa después del MVP.

## E6 — Calidad y publicación

### HU-13 · Accesibilidad y uso en celular — *Must (transversal)*
**Como** usuario (incluidas personas mayores o con baja visión), **quiero** una app fácil de leer y usar, **para** no quedar afuera.

- **HU-13-CA1** Texto base ≥ 16 px y la app funciona con zoom del navegador al 200 %.
- **HU-13-CA2** Contraste mínimo AA (WCAG 2.1) en textos y botones.
- **HU-13-CA3** Botones y áreas táctiles de al menos 44 × 44 px.
- **HU-13-CA4** Todo se puede usar solo con teclado y tiene etiquetas para lectores de pantalla.
- **HU-13-CA5** Auditoría automática de accesibilidad (axe/Lighthouse) sin errores críticos.

### HU-14 · Publicar la app en internet — *Could (requiere aprobación explícita)*
**Como** PO, **quiero** un link público de la app, **para** compartirla con otras personas.
- **HU-14-CA1** La app se publica en Netlify (plan gratuito) solo tras aprobación del PO.
- **HU-14-CA2** Los videos se sirven sin superar los límites del plan (YouTube no listado si hace falta).

## E7 — Cuentas (post-MVP)

### HU-16 · Cuenta de usuario y progreso en la nube — *Could*
**Como** usuario, **quiero** crear una cuenta, **para** ver mi progreso desde cualquier dispositivo. (Supabase Auth.)

### HU-17 · Verificar la validez de un certificado — *Could*
**Como** empleador o tercero, **quiero** ingresar el código de un certificado, **para** confirmar que es auténtico. (Requiere backend.)
