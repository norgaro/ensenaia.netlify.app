# Sprint 06 — Definición (mantenimiento: Windows, Mac y Android)

**Estado:** PROPUESTO (2026-12-12)

## Objetivo del sprint
Que cualquier persona pueda usar EnseñaIA desde **Windows, Mac o Android**. Se entra con un link y se puede instalar como app con su ícono. En Mac también hay un lanzador local equivalente al de Windows.

## Contexto
Hoy la app solo funciona con el lanzador de Windows (`iniciar_app.bat` o el acceso directo de HU-19), que levanta un servidor en la PC. En Android eso no es posible, así que el PO decidió (D-28):
- **Publicarla en internet** (Netlify, plan gratuito), abierta a cualquiera con el link.
- **Sumar un lanzador local para Mac.**
- Mantener los lanzadores de Windows como alternativa.

## Historias incluidas
| ID | Historia | Prioridad |
|---|---|---|
| HU-14 | Publicar la app en internet (Netlify, plan gratuito, acceso con link) | Must |
| HU-20 (nueva) | Instalar la app desde el navegador (celular y computadora) con ícono propio. Cubre Android (Chrome), Mac (Chrome/Safari) y Windows (Chrome/Edge) | Must |
| HU-21 (nueva) | Abrir la app en Mac con doble clic (lanzador local equivalente a `iniciar_app.bat`) | Should |
| HU-22 (nueva) | Revisión de compatibilidad: pantallas, videos, examen y certificado PDF en Android, Mac y Windows; textos de la app y del manual que hoy hablan solo de Windows | Must |

## Fuera de este sprint
- APK o publicación en Google Play / App Store (la app instalable desde el navegador cubre la necesidad sin costo).
- Contraseña o cuentas de usuario (la publicación es abierta con link; el progreso sigue en el navegador de cada persona).
- Contenido nuevo (carpeta `Videos_para_la_web/`) y HU-12: quedan para otro sprint si el PO lo pide.
- iPhone/iPad: la app publicada debería funcionar en Safari, pero no hay equipo para probarlo; queda como «no verificado».

## Tareas y responsables
| # | Tarea | Agente |
|---|---|---|
| 1 | Refinar criterios de HU-14, HU-20, HU-21 y HU-22 en `backlog.md` | Funcional |
| 2 | Diseño de la instalación (aviso «Instalar app», ícono y nombre en el celular, pantalla sin conexión) y revisión en celular | UX/UI |
| 3 | ADR: app instalable (manifest + service worker), reglas de Netlify, encabezados de seguridad, rutas | Arquitecta → **aprobación del PO antes de programar** |
| 4 | Implementar la app instalable y los ajustes de compatibilidad, con tests | Dev Web |
| 5 | `netlify.toml`, lanzador de Mac (`iniciar_app.command`), `armar_zip.bat` con los archivos de Mac y publicación de prueba | DevOps/Release |
| 6 | Textos nuevos (aviso de instalación, lanzador de Mac) y manual: cómo usarla en cada sistema | Contenidista |
| 7 | Pruebas: Playwright en Chrome, Edge, **WebKit (motor de Safari)** y emulación de Android; axe; app publicada real | Tester |

## Insumos necesarios del PO
1. **Cuenta gratuita en Netlify** (netlify.com, se puede entrar con Google). La primera vez vas a tener que iniciar sesión vos con un comando `! npx netlify-cli login`; nunca vamos a ver tu contraseña.
2. **Nombre del link** deseado (por ejemplo `ensenaia.netlify.app`, si está libre).
3. **Aprobación explícita antes de publicar** (lo vamos a pedir en el momento).
4. Un **celular Android** para probar en la review. Si tenés acceso a una Mac (de un conocido), sirve para probar el lanzador.

## Riesgos / supuestos
- **Mac sin equipo real:** el lanzador de Mac se va a revisar y probar con lo que se pueda simular en Windows, pero no en una Mac. macOS puede mostrar el aviso «desarrollador no identificado» la primera vez; el manual va a explicar cómo permitirlo.
- **Progreso separado:** el avance guardado en `localhost` (lanzador) no pasa a la versión publicada, y viceversa. Cada lugar guarda su propio progreso.
- **Videos:** son de YouTube y se ven igual en la versión publicada; necesitan internet (como hoy).
- **Datos:** la app no envía datos a ningún servidor. Netlify solo sirve los archivos. El nombre del certificado se arma en el navegador.
- **Costo:** el plan gratuito de Netlify alcanza (la app pesa ~2,5 MB). No se contrata nada.

## Cómo lo vas a probar en la review
1. Desde el **celular Android**: abrir el link, recorrer un laboratorio, hacer el examen, «Instalar app» y abrirla desde el ícono.
2. Desde la **PC con Windows**: abrir el link en Chrome o Edge e instalarla; además, confirmar que el acceso directo de siempre sigue funcionando.
3. **Mac** (si conseguís una): abrir el link en Safari o Chrome y probar `iniciar_app.command`.
4. Revisar el manual actualizado.
