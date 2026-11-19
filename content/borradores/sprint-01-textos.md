# Textos del Sprint 1 — BORRADOR

> **Estado:** BORRADOR de la Contenidista, 2026-11-19. Pendiente de revisión del Director y **aprobación del PO**. No se publica sin esa aprobación.
> **Historias:** HU-01 (Bienvenida), HU-02 (Introducción a la IA), HU-03 (navegación, 404, errores, sin conexión, cargando) y el aviso «Próximamente» de Laboratorios.
> **Pantallas (según `docs/ux.md`):** P1, P2, P3 (aviso), P8, P9 y estados transversales.

## Cómo leer este borrador

- Cada texto tiene un **identificador sugerido** entre acentos graves (por ejemplo `bienvenida.titulo`). Sirve para pasarlo después al formato JSON que define la Arquitecta; el nombre final lo decide ella.
- Las partes entre llaves, como `{actual}` y `{total}`, son **datos que completa la app** (por ejemplo, «Sección 2 de 5»).
- Lo que está en **negrita** dentro de un texto es énfasis que se ve en la app.
- Las notas que empiezan con «Nota:» son para el equipo. **No se muestran** en la app.
- Tratamiento: voseo («empezá», «mirá»), tono cálido, frases cortas.

---

## 1. Textos comunes (todas las pantallas) — HU-03

### 1.1 Marco de página

| Identificador | Texto |
|---|---|
| `comun.nombreApp` | EnseñaIA |
| `comun.saltarAlContenido` | Saltar al contenido |
| `comun.nav.etiqueta` | Principal |
| `comun.nav.inicio` | Inicio |
| `comun.nav.introduccion` | Introducción a la IA |
| `comun.nav.introduccionCorto` | Introducción |
| `comun.nav.laboratorios` | Laboratorios |
| `comun.volverAlInicio` | Volver al inicio |
| `comun.irAlInicio` | Ir al inicio |
| `comun.pie` | EnseñaIA · Aprendé inteligencia artificial paso a paso. |

Nota: `comun.nav.introduccionCorto` es para la barra inferior del celular, por si «Introducción a la IA» no entra. Si entra, se usa el texto completo.

Nota: en `docs/ux.md` el pie de ejemplo dice «Tu avance se guarda solo en este navegador». En el Sprint 1 todavía no se guarda ningún avance, así que propongo un pie neutro. La frase del avance se agrega en el Sprint 2.

### 1.2 Títulos de la pestaña del navegador

| Identificador | Texto |
|---|---|
| `comun.tituloPagina.bienvenida` | Bienvenida — EnseñaIA |
| `comun.tituloPagina.introduccion` | {tituloSeccion} — Introducción a la IA — EnseñaIA |
| `comun.tituloPagina.laboratorios` | Laboratorios de capacitación — EnseñaIA |
| `comun.tituloPagina.noEncontrada` | Página no encontrada — EnseñaIA |
| `comun.tituloPagina.error` | Algo no salió bien — EnseñaIA |

### 1.3 Estados transversales

| Identificador | Texto |
|---|---|
| `estado.cargando` | Cargando… |
| `estado.errorContenido.titulo` | No pudimos cargar esta página |
| `estado.errorContenido.texto` | Puede ser un problema momentáneo. Probá de nuevo en unos segundos. |
| `estado.errorContenido.botonReintentar` | Probar de nuevo |
| `estado.errorContenido.botonInicio` | Ir al inicio |
| `estado.sinConexion` | No hay conexión a internet. Podés seguir leyendo, pero los videos necesitan internet para verse. |
| `estado.conexionRecuperada` | Volvió la conexión a internet. |

Nota: `estado.conexionRecuperada` es el aviso para lectores de pantalla cuando se quita la franja amarilla (ux.md §2, estados transversales).

---

## 2. P1 — Bienvenida (`/`) — HU-01

### 2.1 Encabezado y opciones (van arriba de la descripción)

| Identificador | Texto |
|---|---|
| `bienvenida.titulo` | ¡Hola! Te damos la bienvenida a EnseñaIA |
| `bienvenida.introCorta` | Acá vas a aprender a usar la inteligencia artificial paso a paso, a tu ritmo y sin palabras difíciles. ¿Por dónde querés empezar? |
| `bienvenida.opciones.introduccion.titulo` | Introducción a la IA |
| `bienvenida.opciones.introduccion.apoyo` | Entendé qué es la IA y para qué sirve, en pocos minutos. |
| `bienvenida.opciones.laboratorios.titulo` | Laboratorios de capacitación |
| `bienvenida.opciones.laboratorios.apoyo` | Videos cortos y un examen para practicar lo que aprendiste. |

Nota: los títulos de las dos opciones son textuales de HU-01-CA3. UX pide que estén disponibles aunque falle la carga del resto del texto.

### 2.2 Descripción (`bienvenida.descripcion`)

Cuatro bloques, cada uno con su subtítulo (`h2`).

**`bienvenida.descripcion.1.subtitulo`:** Sobre EnseñaIA

**`bienvenida.descripcion.1.cuerpo`:**

La inteligencia artificial (IA) ya está en el celular, en la computadora y en muchas aplicaciones que usás todos los días. EnseñaIA te ayuda a conocerla de a poco, sin apuro y sin palabras difíciles.

No necesitás saber de computación ni crear una cuenta. Alcanza con tener ganas de aprender.

**`bienvenida.descripcion.2.subtitulo`:** Qué vas a encontrar

**`bienvenida.descripcion.2.cuerpo`:**

- **Una introducción corta:** qué es la IA, para qué sirve y cómo usarla con cuidado.
- **Laboratorios:** cada uno tiene un video de alrededor de un minuto y un examen corto para practicar lo que viste.
- **Un certificado:** cuando aprobás todos los laboratorios de un nivel, podés descargarlo para guardarlo, imprimirlo o compartirlo.

**`bienvenida.descripcion.3.subtitulo`:** Cómo funciona

**`bienvenida.descripcion.3.cuerpo`:**

1. Si es tu primera vez, empezá por la introducción. Se lee en pocos minutos.
2. Después elegí un laboratorio y mirá el video completo.
3. Respondé el examen. Para aprobar tenés que acertar 7 de cada 10 respuestas (70 %).
4. Si no aprobás, no pasa nada: podés volver a ver el video e intentarlo las veces que quieras.

**`bienvenida.descripcion.4.subtitulo`:** A tu ritmo

**`bienvenida.descripcion.4.cuerpo`:**

No hay límite de tiempo ni apuro. Podés hacer una pausa y volver al inicio cuando quieras. Para ver los videos necesitás conexión a internet.

> **Recuento aproximado:** encabezado + opciones + descripción ≈ 250 palabras (tope de HU-01-CA2: 1000; recomendación de UX: 150–300). El número exacto lo da el test automático.

---

## 3. P2 — Introducción a la IA (`/introduccion`) — HU-02

### 3.1 Textos de la pantalla

| Identificador | Texto |
|---|---|
| `introduccion.rotulo` | Introducción a la IA |
| `introduccion.contador` | Sección {actual} de {total} |
| `introduccion.anuncioCambio` | Sección {actual} de {total}: {tituloSeccion} |
| `introduccion.botonAnterior` | Anterior |
| `introduccion.botonSiguiente` | Siguiente |
| `introduccion.botonIrALaboratorios` | Ir a los laboratorios |
| `introduccion.terminaste` | ¡Terminaste la introducción! Ya podés pasar a los laboratorios. |
| `introduccion.indice.titulo` | Secciones |
| `introduccion.indice.etiqueta` | Secciones de la introducción |
| `introduccion.indice.leida` | leída |
| `introduccion.paraRecordar` | Para recordar |

Nota: `introduccion.anuncioCambio` es el texto oculto que escuchan los lectores de pantalla al cambiar de sección. `introduccion.indice.leida` acompaña al check del índice lateral (solo escritorio).

### 3.2 Secciones

**Cantidad: 5 secciones.** Cubren los temas que pide HU-02-CA1 (qué es la IA, ejemplos cotidianos, qué puede y qué no puede hacer, uso responsable) y suman una sección sobre cómo pedirle cosas a la IA. Esa sección prepara para los 3 laboratorios. Cada una tiene entre 200 y 330 palabras: se lee en 1 a 2 minutos (HU-02-CA4 pide menos de 3).

Títulos cortos para el índice lateral (escritorio): `introduccion.secciones.N.tituloCorto`.

---

#### Sección 1

- `introduccion.secciones.1.titulo`: ¿Qué es la inteligencia artificial?
- `introduccion.secciones.1.tituloCorto`: Qué es la IA

**`introduccion.secciones.1.cuerpo`:**

La inteligencia artificial, o **IA**, es un tipo de programa de computadora que aprendió a partir de muchísimos ejemplos: textos, fotos, sonidos y videos.

Gracias a esos ejemplos, puede hacer cosas que antes solo hacíamos las personas. Por ejemplo:

- entender lo que le escribís o le decís,
- responder preguntas,
- resumir un texto largo,
- crear una imagen a partir de una descripción.

Pensalo así: un chico aprende a reconocer un perro después de ver muchos perros distintos. La IA aprende de una manera parecida, pero con millones de ejemplos.

Lo bueno es que **no hace falta saber de computación para usarla**. A la mayoría de las herramientas de IA les pedís las cosas con palabras comunes, como si le mandaras un mensaje a alguien.

Eso sí: la IA no piensa ni siente como una persona. Es una herramienta, como una calculadora o un buscador de internet, pero sirve para muchas más cosas.

**`introduccion.secciones.1.paraRecordar`:** La IA es una herramienta que aprendió de muchos ejemplos. Le pedís cosas con tus propias palabras.

---

#### Sección 2

- `introduccion.secciones.2.titulo`: La IA en la vida de todos los días
- `introduccion.secciones.2.tituloCorto`: Ejemplos cotidianos

**`introduccion.secciones.2.cuerpo`:**

Seguramente ya usaste IA sin darte cuenta. Algunos ejemplos:

- El teclado del celular, que te sugiere la palabra que sigue.
- El mapa que te avisa que hay tránsito y te propone otro camino.
- Las series o las canciones que una aplicación te recomienda según lo que te gusta.
- El asistente al que le hablás para poner una alarma o preguntar el clima.

Además, hoy hay herramientas de IA a las que les pedís cosas directamente. En los laboratorios vas a conocer algunas:

- **Gemini** (de Google) y **ChatGPT**: les escribís una pregunta y te responden con un texto. Gemini, además, puede crear y editar fotos.
- **Meta IA**: está dentro de WhatsApp, Instagram y la página meta.ai. Entre otras cosas, puede darle movimiento a una foto.

¿Qué se puede hacer con ellas? Por ejemplo:

- Pedir una receta con lo que tenés en la heladera.
- Que te explique con palabras simples un tema que no entendés.
- Escribir un saludo de cumpleaños o una carta.
- Cambiar el fondo o la ropa de una foto.
- Convertir una foto o un meme en un video corto.

**`introduccion.secciones.2.paraRecordar`:** La IA ya está en muchas cosas que usás. Y hay herramientas a las que les podés pedir ayuda directamente, desde el celular o la computadora.

---

#### Sección 3

- `introduccion.secciones.3.titulo`: Cómo pedirle algo a la IA
- `introduccion.secciones.3.tituloCorto`: Cómo pedirle algo

**`introduccion.secciones.3.cuerpo`:**

A la IA le pedís las cosas escribiendo, como en un mensaje. A ese pedido se lo llama **prompt**. Es una palabra en inglés; acá la usamos para decir «el pedido que le escribís a la IA».

La regla más importante es esta: **cuanto más claro y completo es tu pedido, mejor es la respuesta.**

Mirá la diferencia:

- Pedido corto: «Dame una receta». La IA no sabe qué te gusta ni qué tenés, así que te va a dar cualquier receta.
- Pedido claro: «Quiero cocinar una cena para 4 personas. Tengo arroz, pollo y zapallo, y no tengo horno. Explicame los pasos uno por uno». Ahora la respuesta te sirve de verdad.

Tres ideas para pedir mejor:

1. **Decí qué querés** que haga: explicar, escribir, resumir, crear una imagen.
2. **Contá tu situación:** para qué lo necesitás o qué sabés del tema.
3. **Aclará cómo querés la respuesta:** corta, en una lista, con palabras simples.

Si la respuesta no te convence, no pasa nada. Podés pedirle que la cambie: «Hacelo más corto» o «Explicalo de otra forma». Es como una conversación.

En los laboratorios vas a practicar esto: escribir el pedido para editar una foto, para animar una imagen y para buscar información.

**`introduccion.secciones.3.paraRecordar`:** Un prompt es el pedido que le escribís a la IA. Un buen prompt dice qué querés, cuenta tu situación y aclara cómo querés la respuesta.

---

#### Sección 4

- `introduccion.secciones.4.titulo`: Qué puede hacer la IA y qué no
- `introduccion.secciones.4.tituloCorto`: Qué puede y qué no

**`introduccion.secciones.4.cuerpo`:**

**La IA te puede ayudar a:**

- Responder preguntas y explicarte un tema con palabras simples.
- Escribir mensajes, cartas o resúmenes.
- Crear o cambiar imágenes a partir de lo que le describís.
- Darte ideas cuando no sabés por dónde empezar.
- Traducir un texto de un idioma a otro.

**Lo que la IA no puede hacer (o no conviene confiarle):**

- **Acertar siempre.** A veces se equivoca o inventa datos, y lo dice con total seguridad. Por eso conviene revisar lo importante.
- **Reemplazar a un profesional.** Puede ayudarte a entender un tema de salud, de dinero o legal, pero las decisiones importantes consultalas con un médico, un contador o un abogado.
- **Adivinar tu situación.** Si no le contás lo que necesitás, te va a dar una respuesta general.
- **Sentir u opinar como una persona.** Aunque escriba de manera amable, no tiene sentimientos.
- **Estar siempre al día.** Algunas herramientas no saben lo que pasó en los últimos días o meses.

Nada de esto quiere decir que la IA no sirva. Quiere decir que es una ayuda, y que la última palabra la tenés vos.

**`introduccion.secciones.4.paraRecordar`:** La IA es una gran ayuda, pero se puede equivocar. Si algo es importante, verificalo.

---

#### Sección 5

- `introduccion.secciones.5.titulo`: Cómo usar la IA con cuidado
- `introduccion.secciones.5.tituloCorto`: Usarla con cuidado

**`introduccion.secciones.5.cuerpo`:**

Algunos consejos para usar la IA de forma segura y responsable:

- **Cuidá tus datos.** No escribas contraseñas, claves del banco, números de tarjeta ni datos personales que no compartirías con un desconocido.
- **Revisá lo que te responde.** Si se trata de salud, dinero o trámites, comparalo con una fuente confiable.
- **Respetá a las personas.** Usá fotos de otras personas con respeto. Si es alguien que conocés, pedile permiso. No armes imágenes para engañar ni para burlarte de nadie.
- **Contá cuando algo lo hizo una IA.** Las fotos y los videos hechos con IA pueden parecer reales. Si compartís uno, aclaralo.
- **Desconfiá un poco.** Si te llega una foto o un video muy sorprendente, puede estar hecho con IA. Antes de reenviarlo, fijate de dónde salió.

**Listo: ya tenés lo básico.** Ahora te toca practicar. En los laboratorios vas a ver videos de alrededor de un minuto para:

- editar una foto con IA,
- animar una imagen o un meme,
- escribir un buen prompt para buscar información.

Cada laboratorio termina con un examen corto. No hay apuro: podés intentarlo las veces que quieras.

**`introduccion.secciones.5.paraRecordar`:** Cuidá tus datos, revisá lo importante y usá la IA con respeto por los demás.

Nota (Director): se usa la versión neutra «No hay apuro…» para evitar el género.

---

## 4. P3 — Laboratorios en el Sprint 1: aviso «Próximamente» (`/laboratorios`)

| Identificador | Texto |
|---|---|
| `laboratorios.titulo` | Laboratorios de capacitación |
| `laboratorios.proximamente.titulo` | Próximamente |
| `laboratorios.proximamente.texto` | Estamos preparando los primeros laboratorios: videos cortos con un examen para practicar. Mientras tanto, te recomendamos leer la introducción. |
| `laboratorios.proximamente.botonIntroduccion` | Leer la introducción |
| `laboratorios.proximamente.botonInicio` | Volver al inicio |

---

## 5. P8 — Página no encontrada — HU-03-CA3

Tres variantes, con la misma estructura (título, texto, botón principal, botón secundario).

### 5.1 Dirección inexistente (general)

| Identificador | Texto |
|---|---|
| `noEncontrada.general.titulo` | No encontramos esta página |
| `noEncontrada.general.texto` | Puede que la dirección esté mal escrita o que la página ya no exista. No te preocupes: desde acá podés volver a empezar. |
| `noEncontrada.general.botonPrincipal` | Ir al inicio |
| `noEncontrada.general.botonSecundario` | Ver los laboratorios |

### 5.2 Laboratorio inexistente

| Identificador | Texto |
|---|---|
| `noEncontrada.laboratorio.titulo` | No encontramos este laboratorio |
| `noEncontrada.laboratorio.texto` | Puede que la dirección esté mal escrita o que el laboratorio ya no esté disponible. En la lista vas a ver todos los que hay. |
| `noEncontrada.laboratorio.botonPrincipal` | Ver los laboratorios |
| `noEncontrada.laboratorio.botonSecundario` | Ir al inicio |

Nota: esta variante se usa desde el Sprint 2, cuando existan los laboratorios. La dejo redactada para que el formato la contemple.

### 5.3 Sección de la introducción inexistente

| Identificador | Texto |
|---|---|
| `noEncontrada.seccion.titulo` | No encontramos esta parte de la introducción |
| `noEncontrada.seccion.texto` | La introducción tiene {total} secciones. Podés empezar desde la primera. |
| `noEncontrada.seccion.botonPrincipal` | Ir a la primera sección |
| `noEncontrada.seccion.botonSecundario` | Ir al inicio |

---

## 6. P9 — Error inesperado

| Identificador | Texto |
|---|---|
| `errorInesperado.titulo` | Algo no salió bien |
| `errorInesperado.texto` | Tuvimos un problema para mostrar esta pantalla. No es culpa tuya. Probá de nuevo o volvé al inicio. |
| `errorInesperado.botonPrincipal` | Volver al inicio |
| `errorInesperado.botonSecundario` | Probar de nuevo |

---

## 7. Lista para revisión de lenguaje simple (DoD)

- [x] Sin términos técnicos sin explicar. «Prompt» se explica la primera vez (sección 3) y se repite en «Para recordar».
- [x] «IA» se presenta como «inteligencia artificial (IA)» en la bienvenida y en la sección 1.
- [x] Nombres de herramientas (Gemini, ChatGPT, Meta IA, WhatsApp, Instagram) solo donde preparan los laboratorios; vienen de los resúmenes del PO.
- [x] Los mensajes de error no culpan a la persona y siempre ofrecen una acción.
- [x] Bienvenida muy por debajo de 1000 palabras; cada sección de la introducción, por debajo de 450.
