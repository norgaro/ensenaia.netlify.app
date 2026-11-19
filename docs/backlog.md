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
| 4 | HU-04 | Catálogo de laboratorios por nivel | E2 Laboratorios | Must | 2 | Pendiente |
| 5 | HU-05 | Ver el video del laboratorio | E2 Laboratorios | Must | 2 | Pendiente |
| 6 | HU-06 | Guardar mi progreso | E2 Laboratorios | Must | 2 | Pendiente |
| 7 | HU-07 | Rendir el examen del laboratorio | E3 Exámenes | Must | 3 | Pendiente |
| 8 | HU-08 | Ver mi resultado y aprender de los errores | E3 Exámenes | Must | 3 | Pendiente |
| 9 | HU-09 | Completar un nivel | E4 Certificados | Must | 4 | Pendiente |
| 10 | HU-10 | Descargar mi certificado | E4 Certificados | Must | 4 | Pendiente |
| 11 | HU-11 | Pedir más laboratorios / desbloquear nivel siguiente | E4 Certificados | Should | 4 | Pendiente |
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
- **HU-03-CA5** (refinado S1) «Laboratorios» (`/laboratorios`) muestra el aviso «Próximamente» con botones «Leer la introducción» y «Volver al inicio».
- **HU-03-CA6** (refinado S1) Ante un error inesperado de la app se ve la pantalla «Algo no salió bien» con «Volver al inicio» y «Probar de nuevo», sin detalles técnicos.
- **HU-03-CA7** (refinado S1) Sin conexión, se ve una franja arriba del contenido («Sin conexión a internet…») que desaparece sola al volver la conexión; la app sigue usable.
- **HU-03-CA8** (refinado S1) Todas las pantallas muestran el pie de página de D-11 y la pestaña de la pantalla actual está marcada (`aria-current="page"`).
- **HU-03-CA9** (refinado S1) Al cambiar de pantalla, la vista vuelve arriba, el título (`h1`) recibe el foco y cambia el título de la pestaña del navegador.

## E2 — Laboratorios

### HU-04 · Catálogo de laboratorios por nivel — *Must*
**Como** usuario, **quiero** ver los laboratorios disponibles organizados por nivel, **para** saber qué puedo hacer y en qué orden.

- **HU-04-CA1** Dado que elijo "Laboratorios de capacitación", veo el **Nivel 1 con 3 laboratorios habilitados**.
- **HU-04-CA2** Cada laboratorio muestra título, descripción corta, duración aproximada del video y estado: *No iniciado / Video visto / Aprobado*.
- **HU-04-CA3** Los niveles siguientes se muestran bloqueados con el texto de cómo desbloquearlos.
- **HU-04-CA4** Agregar un laboratorio al catálogo solo requiere agregar su archivo de contenido (ver HU-12).

### HU-05 · Ver el video del laboratorio — *Must*
**Como** usuario, **quiero** ver el video del laboratorio dentro de la app, **para** aprender el tema antes de rendir el examen.

- **HU-05-CA1** Dado que abro un laboratorio, veo su título, objetivo y el video.
- **HU-05-CA2** Puedo reproducir, pausar, ajustar volumen y ver en pantalla completa.
- **HU-05-CA3** Si el video tiene subtítulos, puedo activarlos.
- **HU-05-CA4** Cuando el video llega al final, se marca como visto y se habilita **"Hacer el examen"** (sujeto a D-06).
- **HU-05-CA5** Si el video no carga, veo un mensaje claro y no se rompe la app.

### HU-06 · Guardar mi progreso — *Must*
**Como** usuario, **quiero** que la app recuerde lo que ya hice, **para** continuar donde lo dejé.

- **HU-06-CA1** Dado que vi un video o aprobé un examen, cuando cierro y vuelvo a abrir la app en el mismo navegador, entonces veo mi progreso.
- **HU-06-CA2** En la pantalla de laboratorios veo el avance del nivel (ej.: "1 de 3 aprobados").
- **HU-06-CA3** Hay una opción "Reiniciar mi progreso" que pide confirmación.
- **HU-06-CA4** Se informa al usuario, en lenguaje simple, que el progreso queda guardado solo en este navegador.

## E3 — Exámenes

### HU-07 · Rendir el examen del laboratorio — *Must*
**Como** usuario, **quiero** responder un examen corto sobre el video, **para** comprobar lo que aprendí.

- **HU-07-CA1** El examen tiene entre 5 y 8 preguntas de opción múltiple (3 o 4 opciones, una correcta), todas basadas en el contenido del video (sujeto a D-05).
- **HU-07-CA2** Veo una pregunta por pantalla y una barra de progreso ("Pregunta 3 de 6").
- **HU-07-CA3** No puedo avanzar sin elegir una respuesta.
- **HU-07-CA4** El orden de preguntas y opciones cambia en cada intento.
- **HU-07-CA5** Si salgo a mitad del examen, la app me avisa que perderé las respuestas.

### HU-08 · Ver mi resultado y aprender de los errores — *Must*
**Como** usuario, **quiero** ver mi nota y qué respondí mal, **para** reforzar lo que no entendí.

- **HU-08-CA1** Al terminar veo el porcentaje de respuestas correctas y si **aprobé (≥ 70 %)** o no.
- **HU-08-CA2** Para cada respuesta incorrecta veo la correcta y una explicación breve (y, si está disponible, el minuto del video donde se explica).
- **HU-08-CA3** Si no aprobé, puedo **reintentar** sin límite o volver a ver el video.
- **HU-08-CA4** Si aprobé, el laboratorio queda marcado como *Aprobado* y se guarda la mejor nota.

## E4 — Niveles y certificados

### HU-09 · Completar un nivel — *Must*
**Como** usuario, **quiero** saber cuándo completé un nivel, **para** sentir que avancé y obtener mi certificado.

- **HU-09-CA1** Dado que aprobé todos los laboratorios de un nivel, veo un mensaje de felicitación.
- **HU-09-CA2** Se habilita el botón **"Obtener mi certificado"** de ese nivel.
- **HU-09-CA3** El nivel aparece como *Completado* en el catálogo.

### HU-10 · Descargar mi certificado — *Must*
**Como** usuario que completó un nivel, **quiero** descargar un certificado en PDF, **para** guardarlo, imprimirlo o compartirlo.

- **HU-10-CA1** Antes de generarlo, la app me pide **nombre y apellido** y me muestra cómo va a quedar.
- **HU-10-CA2** El PDF incluye: nombre, nivel, laboratorios aprobados, fecha y un **código único** de certificado.
- **HU-10-CA3** El PDF se descarga con un nombre claro (ej.: `Certificado-EnsenaIA-Nivel1-Nombre-Apellido.pdf`) y se abre correctamente en lectores comunes.
- **HU-10-CA4** Puedo volver a descargar el certificado más tarde con los mismos datos.
- **HU-10-CA5** No se puede generar el certificado de un nivel no completado.

### HU-11 · Pedir más laboratorios / desbloquear nivel siguiente — *Should*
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
