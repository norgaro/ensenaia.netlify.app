# Sprint 05 — Capacitación y uso de la aplicación (manual final)

## Para quién es esta guía

Es el **manual completo de EnseñaIA**. Sirve para:

- **Cualquier adulto** que quiera aprender inteligencia artificial (IA) con la app, sin saber nada de computación.
- **Norberto (Product Owner):** para probar el cierre del proyecto en la revisión del Sprint 5.

No hace falta saber nada técnico. **No hacen falta permisos de administrador**: todo funciona con un usuario común de Windows.

> **Sobre las capturas:** se sacaron con un reproductor de prueba. Donde va el video se ve un recuadro negro que dice «Video simulado»; en la app real ahí aparece el video de YouTube. Los nombres, notas y códigos son de ejemplo. Algunas capturas son de sprints anteriores: el contenido es el mismo.

---

## Parte 1. Abrir y cerrar la app

### 1.1 Abrir EnseñaIA

1. En el **escritorio** de Windows, buscá el ícono **«EnseñaIA»** (un cuadrado azul con una estrellita blanca ✦).
2. Hacé **doble clic**.
3. Esperá unos segundos: el **navegador se abre solo** con la bienvenida. No aparece ninguna ventana negra.

Si pasás el mouse sobre el ícono, dice: «Abre EnseñaIA, la app para aprender inteligencia artificial paso a paso.»

**La primera vez** (o después de una actualización) puede aparecer una ventana que dice **«Preparando EnseñaIA…»** — «Esto puede tardar unos minutos, sobre todo la primera vez. No hace falta que hagas nada: la app se abre sola cuando esté lista.» Solo esperá. **Esa primera vez hace falta internet.**

![Ventana «Preparando EnseñaIA…» con una barra de avance verde](capturas/aviso-preparando.png)

Si ya la tenías abierta y volvés a hacer doble clic, no pasa nada malo: solo se abre el navegador otra vez.

### 1.2 Si el ícono no está en el escritorio

1. Abrí la **carpeta de EnseñaIA** en tu computadora.
2. Hacé **doble clic** en el archivo **`crear_acceso_directo.bat`**.
3. Listo: aparece el ícono «EnseñaIA» en el escritorio.

Si movés la carpeta de EnseñaIA a otro lugar, repetí estos pasos para que el ícono vuelva a funcionar.

### 1.3 El ícono junto al reloj

Mientras la app está abierta, aparece un **ícono de EnseñaIA abajo a la derecha, junto al reloj** de Windows. Al abrirse, sale un aviso que se va solo: **«EnseñaIA está lista»** — «Cuando termines, podés cerrarla desde este ícono, junto al reloj.»

- **Clic derecho** sobre el ícono: se abre un menú con **«Abrir EnseñaIA»** y **«Cerrar EnseñaIA»**.
- **Doble clic** sobre el ícono: abre la app en el navegador.

**Si no ves el ícono:** Windows a veces lo esconde. Hacé clic en la **flechita «^»** que está a la izquierda del reloj: ahí aparecen los íconos ocultos, y el de EnseñaIA está entre ellos.

**Para que quede siempre a la vista:** tocá la flechita «^», **mantené apretado el botón izquierdo del mouse** sobre el ícono de EnseñaIA, **arrastralo** hasta la barra de abajo, junto al reloj, y soltalo.

### 1.4 Cerrar EnseñaIA

1. Clic derecho sobre el ícono de EnseñaIA junto al reloj (o dentro de la flechita «^»).
2. Elegí **«Cerrar EnseñaIA»**.
3. Sale el aviso **«EnseñaIA se cerró»** — «Tu avance quedó guardado. Para volver a usarla, hacé doble clic en el ícono de EnseñaIA del escritorio.» Unos segundos después, el ícono desaparece.

No pregunta «¿estás seguro?» porque **no se pierde nada**: tu avance queda guardado. Si dejaste la pestaña del navegador abierta, ya no va a funcionar; podés cerrarla.

Cerrar solo la pestaña del navegador **no cierra la app**: sigue andando de fondo hasta que elijas «Cerrar EnseñaIA» o apagues la computadora.

### 1.5 Qué hacer con cada aviso

Todos los avisos empiezan con «EnseñaIA:», para que sepas de dónde vienen. **En ninguno se pierde tu avance.**

| Aviso (título) | Qué quiere decir | Qué hacer |
|---|---|---|
| **EnseñaIA: falta un programa** | Falta un programa gratuito llamado **Node.js**, que se instala una sola vez. | Tocá **«Sí»** para abrir la página de descarga. Instalalo como cualquier programa y después hacé doble clic de nuevo en el ícono de EnseñaIA. Con «No» no pasa nada: lo podés hacer más tarde. |
| **EnseñaIA: no hay internet** | La primera vez, la app necesita internet para prepararse. | Conectate a internet y hacé doble clic de nuevo en el ícono. Después ya funciona sin conexión (salvo los videos). |
| **EnseñaIA: no se pudo preparar** | Algo salió mal mientras se preparaba la app. | Probá de nuevo con doble clic en el ícono. Si se repite, usá `iniciar_app.bat` (ver 1.7): muestra detalles que le sirven a quien te ayude. |
| **EnseñaIA: otro programa ocupa su lugar** | Otro programa de la computadora está usando el lugar que EnseñaIA necesita. | Cerrá los programas que no estés usando y probá de nuevo. Si sigue, reiniciá la computadora y volvé a hacer doble clic en el ícono. |
| **EnseñaIA: no se pudo abrir** | La app no arrancó esta vez. | Probá de nuevo con doble clic en el ícono. Si se repite, reiniciá la computadora o usá `iniciar_app.bat` para ver más detalles. |

**Falta un programa**

![Aviso «EnseñaIA: falta un programa» con los botones Sí y No](capturas/aviso-nodeMissing.png)

**No hay internet**

![Aviso «EnseñaIA: no hay internet» con el botón Aceptar](capturas/aviso-noInternet.png)

**No se pudo preparar**

![Aviso «EnseñaIA: no se pudo preparar» con el botón Aceptar](capturas/aviso-setupFailed.png)

**Otro programa ocupa su lugar**

![Aviso «EnseñaIA: otro programa ocupa su lugar» con el botón Aceptar](capturas/aviso-portBusy.png)

**No se pudo abrir**

![Aviso «EnseñaIA: no se pudo abrir» con el botón Aceptar](capturas/aviso-startFailed.png)

**«Está tardando más de lo normal…»:** si la ventana «Preparando EnseñaIA…» sigue después de unos 10 minutos, aparece esta línea y un botón **«Cerrar»**. Tocalo y hacé doble clic de nuevo en el ícono. Si se repite, revisá tu conexión a internet.

### 1.6 Si el antivirus o Windows muestran una advertencia

Algunos antivirus (o el aviso azul de Windows «Windows protegió su PC») pueden desconfiar **la primera vez** que abrís el ícono, porque abre la app sin mostrar ventanas. EnseñaIA no instala nada raro ni pide permisos de administrador.

- Si el aviso ofrece **«Permitir»**, **«Más información» → «Ejecutar de todas formas»** o similar, elegilo.
- Si tu antivirus lo bloquea, podés agregar la **carpeta de EnseñaIA como excepción** (o pedirle a alguien de confianza que lo haga).
- Si no podés (por ejemplo, en una computadora del trabajo con reglas estrictas), usá **`iniciar_app.bat`** (ver 1.7).

### 1.7 La alternativa: `iniciar_app.bat`

Es la forma «de antes» de abrir la app. Sirve si el ícono no funciona o si alguien te pide ver más detalles de un problema.

1. Abrí la carpeta de EnseñaIA y hacé **doble clic** en **`iniciar_app.bat`**.
2. Se abre una **ventana negra** con letras. Es normal. **Dejala abierta** mientras usás la app.
3. El navegador se abre solo con la bienvenida.
4. **Para cerrar:** cerrá la pestaña del navegador y después la ventana negra (con la X de arriba a la derecha).

Tu avance es el mismo, abras la app de una forma o de la otra. **Usá una sola por vez:** si la app ya está abierta con el ícono, la ventana negra avisa que el lugar está en uso; cerrala y seguí con el navegador.

---

## Parte 2. Recorrido por la app

### 2.1 La bienvenida

Es la primera pantalla: «¡Hola! Te damos la bienvenida a EnseñaIA». Tiene dos tarjetas grandes para elegir por dónde empezar: **«Introducción a la IA»** y **«Laboratorios de capacitación»**. Más abajo hay una explicación breve de cómo funciona.

| En el celular | En la computadora |
|---|---|
| ![Bienvenida en el celular](../sprint-01/capturas/bienvenida-375.png) | ![Bienvenida en la computadora](../sprint-01/capturas/bienvenida-1280.png) |

**Para moverte:** el menú tiene **Inicio**, **Introducción** y **Laboratorios** (en el celular está abajo; en la computadora, arriba a la derecha). La flecha «atrás» del navegador también funciona. Sin mouse: **Tab** pasa de un botón al siguiente y **Enter** lo abre.

### 2.2 La Introducción a la IA

Son **5 partes cortas**, una por pantalla: Qué es la IA, Ejemplos cotidianos, Cómo pedirle algo, Qué puede y qué no, y Usarla con cuidado.

- Arriba dice **«Sección N de 5»** y una barra muestra cuánto falta.
- **«Siguiente»** y **«Anterior»** para moverte. En la computadora, a la izquierda hay una lista para saltar a cualquier parte.
- Cada parte termina con un recuadro **«Para recordar»**.
- En la última, el botón dice **«Ir a los laboratorios»**.

| En el celular | En la computadora |
|---|---|
| ![Introducción en el celular](../sprint-01/capturas/introduccion-1-375.png) | ![Introducción en la computadora](../sprint-01/capturas/introduccion-2-1280.png) |

### 2.3 Los laboratorios

En **«Laboratorios de capacitación»** está el **Nivel 1** con 3 laboratorios: **Editar una foto con IA**, **Animar una imagen con IA** y **Escribir un buen prompt**. Conviene hacerlos en orden, pero podés abrir el que quieras.

Cada tarjeta muestra su **estado**:

| Estado | Qué quiere decir | Botón |
|---|---|---|
| **No iniciado** | Todavía no viste el video. | Empezar |
| **Video visto** | Te falta el examen. | Hacer el examen |
| **Aprobado** | Aprobaste el examen. | Repasar |

La barra de arriba dice cuántos aprobaste (por ejemplo «1 de 3 aprobados»). El **Nivel 2** está **«Bloqueado»** hasta que apruebes los 3; después aparece **«Activar»**, que por ahora lleva a una pantalla «Próximamente».

| En el celular | En la computadora |
|---|---|
| ![Laboratorios en el celular](capturas/catalogo-375.png) | ![Laboratorios en la computadora](capturas/catalogo-1280.png) |

> **Tu avance se guarda solo en este navegador.** No hay que apretar nada para guardar. Si entrás desde otra computadora, otro celular u otro navegador (por ejemplo, de Chrome a Edge), empezás de cero.

### 2.4 El video

Tocá **«Empezar»**. Se abre el laboratorio con su **Objetivo** y el **video**. Tocalo para que empiece. **Para ver videos hace falta internet.**

- **Subtítulos:** tocá el botón **CC** del reproductor. Si no lo ves, tocá una vez el video.
- Al llegar al final aparece **«¡Terminaste el video! Ya podés hacer el examen.»** y el botón **«Hacer el examen»** se pone azul. Antes de eso está gris.

| En el celular | En la computadora |
|---|---|
| ![Video terminado en el celular](../sprint-02/capturas/laboratorio-video-terminado-375.png) | ![Video terminado en la computadora](../sprint-02/capturas/laboratorio-video-terminado-1280.png) |

**Si el video no carga** aparece «No pudimos cargar el video» con tres opciones: **«Probar de nuevo»**, **«Verlo en YouTube»** (abre otra pestaña) y **«Ya lo vi»** (si ya lo miraste completo en YouTube, habilita el examen).

### 2.5 El examen

- Una pregunta por pantalla: **«Pregunta 1 de 7»** y una barra de avance.
- Tocá la respuesta que te parezca correcta. Sin elegir, **«Siguiente»** queda gris.
- **«Anterior»** te lleva a la pregunta de antes con tu respuesta marcada.
- En la última pregunta, el botón dice **«Ver mi resultado»**.
- **«Salir del examen»** (arriba a la derecha) pide confirmar: si salís, se pierden las respuestas de ese intento.
- Las preguntas cambian de orden en cada intento, para responder pensando y no de memoria.

| En el celular | En la computadora |
|---|---|
| ![Examen en el celular](../sprint-03/capturas/examen-opcion-elegida-375.png) | ![Examen en la computadora](../sprint-03/capturas/examen-opcion-elegida-1280.png) |

### 2.6 El resultado

Muestra tu **nota** (por ejemplo «71 %») y cuántas acertaste. **Se aprueba con el 70 %.**

- **Aprobaste:** recuadro verde **«¡Aprobaste!»** y tu mejor nota.
- **Todavía no aprobaste:** recuadro amarillo con lo que faltó. Podés **«Intentar de nuevo»** o **«Volver a ver el video»**.
- Debajo, **«Para repasar»**: cada error con **tu respuesta**, la **respuesta correcta** y **por qué**.
- Podés repetir el examen **todas las veces que quieras**. La app guarda **tu mejor nota**: si te va peor, no perdés el aprobado.

| Aprobado | No aprobado |
|---|---|
| ![Resultado aprobado](../sprint-03/capturas/resultado-aprobado-375.png) | ![Resultado no aprobado](../sprint-03/capturas/resultado-no-aprobado-375.png) |

### 2.7 El certificado

Cuando aprobás los 3 laboratorios, el Nivel 1 dice **«Completado»** y aparece el botón **«Obtener mi certificado»** (en el resultado y en «Laboratorios»).

1. Escribí tu **nombre** y tu **apellido** (podés usar acentos, ñ, espacios, guiones y apóstrofo; hasta 40 letras en cada uno).
2. Debajo de **«Así va a quedar:»** ves el certificado en chiquito, que cambia mientras escribís.
3. **Para verlo más grande:** hacé **doble clic sobre el certificado** o tocá **«Ver más grande»**. Para volver, hacé doble clic otra vez, tocá **«Cerrar»** (abajo a la derecha) o apretá **Esc**.
4. Tocá **«Descargar mi certificado»**. Aparece «Listo. Tu certificado se descargó…» y tu **código**.

| Vista ampliada (celular) | Vista ampliada (computadora) |
|---|---|
| ![Certificado ampliado en el celular](capturas/certificado-ampliado-375.png) | ![Certificado ampliado en la computadora](capturas/certificado-ampliado-1280.png) |

- El archivo es un **PDF** y queda en la carpeta **Descargas** (empieza con «Certificado-EnsenaIA»). Ejemplo: [certificado de muestra](capturas/Certificado-EnsenaIA-Nivel1-Maria-Jose-Nunez-Guemes.pdf).
- Para bajarlo de nuevo: en «Laboratorios», **«Ver mi certificado»** → **«Descargar de nuevo»**. Sale con el mismo código y la misma fecha.
- Para corregir el nombre: **«Cambiar mi nombre»**. El código y la fecha no cambian.
- No hace falta internet para sacarlo. **No tiene validez oficial**: es un reconocimiento de EnseñaIA.

| Formulario (celular) | Descargado (computadora) |
|---|---|
| ![Formulario del certificado](../sprint-04/capturas/certificado-vista-previa-375.png) | ![Certificado descargado](../sprint-04/capturas/certificado-exito-1280.png) |

### 2.8 Reiniciar mi progreso

Al final de «Laboratorios» está **«Reiniciar mi progreso»**. La app pregunta antes: «¿Querés borrar todo tu avance?».

- **«No, volver»**: no se borra nada.
- **«Sí, borrar mi avance»**: se borran los videos vistos, las notas y los datos del certificado. **No se puede deshacer.** Los PDF que ya descargaste siguen siendo tuyos.

![Pregunta antes de reiniciar](../sprint-02/capturas/catalogo-reiniciar-dialogo-375.png)

### 2.9 Usar la app en el celular, o verla como en un celular

La app se adapta sola al celular: el menú pasa abajo y todo se lee sin hacer zoom. También se puede agrandar la letra (en la computadora, **Ctrl** y **+**; hasta el 200 % se sigue viendo bien).

Para ver **desde la computadora** cómo queda en un celular (Chrome o Edge):

1. Con la app abierta, apretá **F12**. Se abre un panel; no vas a cambiar nada.
2. Hacé clic en el **ícono de un celular y una tablet** (o apretá **Ctrl + Shift + M**).
3. Donde dice el ancho, escribí **375**.
4. Para volver a la vista normal, apretá **F12** otra vez.

---

## Preguntas frecuentes

**Hice doble clic en el ícono y no pasa nada.**
Esperá unos segundos: la primera vez puede tardar. Si no se abre nada, mirá si apareció algún aviso (ver 1.5) o un aviso del antivirus (ver 1.6). Si sigue sin abrir, usá `iniciar_app.bat`.

**No encuentro el ícono junto al reloj.**
Tocá la flechita «^» a la izquierda del reloj. Podés arrastrarlo a la barra para que quede siempre a la vista (ver 1.3).

**Cerré el navegador. ¿La app sigue abierta?**
Sí, hasta que elijas «Cerrar EnseñaIA» o apagues la computadora. Para volver a verla, hacé doble clic en el ícono del escritorio o en el de junto al reloj.

**¿Necesito ser administrador de la computadora?**
No. Funciona con un usuario común.

**¿Necesito internet?**
La primera vez, para preparar la app. Después, solo para los videos. El examen y el certificado funcionan sin internet.

**¿Necesito crear una cuenta?**
No. La app no pide mail ni contraseña.

**Cambié de computadora o de navegador y no veo mi avance.**
Es normal: el avance se guarda solo en el navegador donde lo hiciste.

**No encuentro el certificado que descargué.**
Buscalo en la carpeta **Descargas**. Su nombre empieza con «Certificado-EnsenaIA».

**Apareció «Algo no salió bien». ¿Rompí algo?**
No. Tocá «Probar de nuevo» o «Volver al inicio».

## Qué hay de nuevo en este sprint

- La app se abre con el **ícono «EnseñaIA» del escritorio**, **sin ventana negra**.
- **Ícono junto al reloj** para abrirla y **cerrarla**.
- **Avisos claros en español** si algo falla, y la ventana «Preparando EnseñaIA…» la primera vez.
- **Doble clic sobre el certificado** para verlo grande, en celular y computadora; la vista ampliada ahora muestra solo la hoja y «Cerrar» abajo a la derecha.
- Revisión de **accesibilidad y celular** en todas las pantallas (letra grande al 200 %, teclado, lectores de pantalla).
- `iniciar_app.bat` sigue disponible como alternativa.

## Lista de verificación para la revisión (PO)

- [ ] Hice doble clic en `crear_acceso_directo.bat` y apareció «EnseñaIA» en el escritorio, con su ícono.
- [ ] Doble clic en el ícono: se abrió la app en el navegador **sin ninguna ventana negra**.
- [ ] Vi el aviso «EnseñaIA está lista» y el ícono junto al reloj (o dentro de la flechita «^»).
- [ ] Arrastré el ícono desde la flechita «^» a la barra.
- [ ] Con la app abierta, hice doble clic otra vez en el ícono del escritorio: solo se abrió el navegador, sin errores.
- [ ] Clic derecho en el ícono → «Cerrar EnseñaIA»: vi «EnseñaIA se cerró», el ícono desapareció y la pestaña dejó de funcionar.
- [ ] Volví a abrirla con el ícono del escritorio y mi avance seguía.
- [ ] No me pidió permisos de administrador. (Si el antivirus avisó algo, lo anoté.)
- [ ] Recorrí bienvenida, introducción, laboratorios, video, examen, resultado y certificado en computadora y en vista de celular (F12, 375).
- [ ] Con Ctrl y + (200 %) la app se sigue leyendo bien.
- [ ] En el certificado, doble clic sobre la hoja: se abrió grande, sin textos arriba y con «Cerrar» abajo a la derecha; con doble clic, «Cerrar» o Esc se cerró.
- [ ] Los avisos del lanzador se entienden (sus textos ya los aprobé, D-25).

## Compartir la app con otra persona

1. En la carpeta del proyecto, hacé doble clic en **`armar_zip.bat`**. Tarda unos segundos.
2. Se abre la carpeta **`compartir`** con el archivo **`EnsenaIA.zip`** (unos 2 MB). Mandáselo a la otra persona (correo, WhatsApp, pendrive).
3. La otra persona abre el archivo **`LEEME.txt`** que viene dentro y sigue los pasos: instalar Node.js (si no lo tiene), descomprimir, doble clic en `crear_acceso_directo.bat` y luego en el ícono del escritorio. La primera vez necesita internet.

El zip no lleva tu avance ni claves ni archivos internos del proyecto: solo lo necesario para usar la app y este manual (`MANUAL.md`).
