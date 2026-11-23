# Textos del lanzador de Windows (Sprint 5) — BORRADOR

> **Estado:** Implementado en launcher/textos.json; **aprobado por el PO** (2026-11-23, D-25). (Contenidista, 2026-11-23.)
> **Historia:** HU-19 (abrir y cerrar la app sin consola). Base: `docs/ux.md` §20, D-23 y D-24.
> **Uso:** DevOps toma cada **clave** y su texto para el archivo de textos del lanzador (HU-19-CA7: los textos no se escriben «a mano» en el script).

## Cómo leer este borrador
- Cada fila es una **clave** (en inglés, para el equipo) y el **texto que ve la persona**.
- En cada aviso de error, la ventanita muestra el **mensaje** y, debajo, separado por una línea en blanco, el **qué hacer**.
- Las «Nota:» son para el equipo, no se muestran.

---

## 1. Acceso directo del escritorio

| Clave | Texto | Dónde se ve |
|---|---|---|
| `launcher.shortcut.name` | EnseñaIA | Nombre debajo del ícono del escritorio |
| `launcher.shortcut.description` | Abre EnseñaIA, la app para aprender inteligencia artificial paso a paso. | Cartelito al pasar el mouse sobre el ícono |

## 2. Ventana «Preparando EnseñaIA…»

Solo aparece cuando hay que preparar componentes (la primera vez o en una actualización). No tiene botones, salvo en el caso «tarda más de lo normal».

| Clave | Texto | Dónde se ve |
|---|---|---|
| `launcher.preparing.windowTitle` | EnseñaIA | Barra de título de la ventana |
| `launcher.preparing.heading` | Preparando EnseñaIA… | Texto principal, en negrita |
| `launcher.preparing.detail` | Esto puede tardar unos minutos, sobre todo la primera vez. No hace falta que hagas nada: la app se abre sola cuando esté lista. | Debajo del texto principal |
| `launcher.preparing.slow` | Está tardando más de lo normal. Si pasó mucho tiempo, cerrá esta ventana y hacé doble clic de nuevo en el ícono de EnseñaIA. | Línea que se agrega pasados 10 minutos |
| `launcher.preparing.closeButton` | Cerrar | Botón que aparece junto con la línea anterior |

## 3. Avisos de error

Nota: todos llevan el nombre de la app al principio del título, para que se sepa de dónde viene el aviso. El detalle técnico va al archivo de registro, nunca a la ventanita.

### 3.1 Falta Node.js (ícono de pregunta)

| Clave | Texto |
|---|---|
| `launcher.error.nodeMissing.title` | EnseñaIA: falta un programa |
| `launcher.error.nodeMissing.message` | Para abrir EnseñaIA hace falta un programa gratuito llamado Node.js. Se instala una sola vez. |
| `launcher.error.nodeMissing.action` | ¿Querés abrir la página para descargarlo? Cuando termines de instalarlo, hacé doble clic de nuevo en el ícono de EnseñaIA. |
| `launcher.error.nodeMissing.buttonYes` | Sí, abrir la página |
| `launcher.error.nodeMissing.buttonNo` | No, ahora no |

Nota: «Sí» abre la página oficial de descarga de Node.js en español (la dirección la define DevOps; no se muestra en el aviso). Botón por defecto: «No, ahora no». Si DevOps usa la ventanita estándar de Windows, los botones dirán solo «Sí» y «No»: también está bien.

### 3.2 Sin internet en la primera instalación (ícono de error)

| Clave | Texto |
|---|---|
| `launcher.error.noInternet.title` | EnseñaIA: no hay internet |
| `launcher.error.noInternet.message` | La primera vez, EnseñaIA necesita internet para prepararse. Después ya funciona sin conexión. |
| `launcher.error.noInternet.action` | Conectate a internet y hacé doble clic de nuevo en el ícono de EnseñaIA. |
| `launcher.error.noInternet.buttonOk` | Aceptar |

### 3.3 Error al preparar la app (ícono de error)

| Clave | Texto |
|---|---|
| `launcher.error.setupFailed.title` | EnseñaIA: no se pudo preparar |
| `launcher.error.setupFailed.message` | Algo salió mal mientras preparábamos EnseñaIA. Tu avance no se perdió. |
| `launcher.error.setupFailed.action` | Probá de nuevo con doble clic en el ícono de EnseñaIA. Si vuelve a pasar, abrí el archivo «iniciar_app.bat» que está en la carpeta de EnseñaIA: muestra más detalles que le van a servir a quien te ayude. |
| `launcher.error.setupFailed.buttonOk` | Aceptar |

### 3.4 Lugar ocupado por otro programa (ícono de error)

Nota: es el caso del puerto 4173 ocupado por otro programa (D-24). Si lo ocupa la propia EnseñaIA ya abierta, no hay aviso: solo se abre el navegador.

| Clave | Texto |
|---|---|
| `launcher.error.portBusy.title` | EnseñaIA: otro programa ocupa su lugar |
| `launcher.error.portBusy.message` | EnseñaIA no pudo abrirse porque otro programa de la computadora está usando el lugar que ella necesita. |
| `launcher.error.portBusy.action` | Cerrá los programas que no estés usando y probá de nuevo. Si sigue pasando, reiniciá la computadora y volvé a hacer doble clic en el ícono de EnseñaIA. |
| `launcher.error.portBusy.buttonOk` | Aceptar |

### 3.5 La app no arrancó (ícono de error) — caso general

Nota: cubre HU-19-CA7 (d) «la app no arrancó» cuando no es por el lugar ocupado (por ejemplo, la app no responde después de esperar).

| Clave | Texto |
|---|---|
| `launcher.error.startFailed.title` | EnseñaIA: no se pudo abrir |
| `launcher.error.startFailed.message` | EnseñaIA no pudo abrirse esta vez. Tu avance no se perdió. |
| `launcher.error.startFailed.action` | Probá de nuevo con doble clic en el ícono de EnseñaIA. Si vuelve a pasar, reiniciá la computadora o abrí el archivo «iniciar_app.bat» que está en la carpeta de EnseñaIA para ver más detalles. |
| `launcher.error.startFailed.buttonOk` | Aceptar |

## 4. Ícono junto al reloj

| Clave | Texto | Dónde se ve |
|---|---|---|
| `launcher.tray.tooltip` | EnseñaIA | Cartelito al pasar el mouse sobre el ícono |
| `launcher.tray.open` | Abrir EnseñaIA | Primera opción del menú (en negrita) |
| `launcher.tray.close` | Cerrar EnseñaIA | Segunda opción del menú |

## 5. Globos informativos (avisos que salen junto al reloj y se van solos)

| Clave | Texto | Cuándo |
|---|---|---|
| `launcher.balloon.ready.title` | EnseñaIA está lista | Al abrirse la app (una vez por apertura, no en cada «Abrir EnseñaIA») |
| `launcher.balloon.ready.message` | Cuando termines, podés cerrarla desde este ícono, junto al reloj. | Debajo del título anterior |
| `launcher.balloon.closed.title` | EnseñaIA se cerró | Al elegir «Cerrar EnseñaIA» |
| `launcher.balloon.closed.message` | Tu avance quedó guardado. Para volver a usarla, hacé doble clic en el ícono de EnseñaIA del escritorio. | Debajo del título anterior |

Nota: si Windows esconde el ícono dentro de la flechita «^» de la barra de tareas, el globo igual se ve; el manual de uso (documento 04) lo explica con una captura.

---

## Para el PO: qué tenés que aprobar
1. Todos los textos de las tablas (son pocos y cortos).
2. **Títulos de las ventanitas** con el motivo («EnseñaIA: no hay internet») en lugar de solo «EnseñaIA», como proponía el diseño: ayudan a entender el aviso de un vistazo.
3. Un **aviso extra** (3.5, «no se pudo abrir») para cuando la app no arranca por otro motivo que no sea el lugar ocupado.

## Notas para DevOps
- Guardar el archivo de textos en UTF-8 (lleva «ñ», tildes, «¿» y «…»), y comprobar que se vean bien en la ventanita real.
- El nombre «Node.js» es el único término técnico; se presenta como «un programa gratuito llamado Node.js» porque la persona lo va a ver con ese nombre en la página de descarga.
