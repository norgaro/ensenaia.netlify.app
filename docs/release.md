# Release y ejecución — EnseñaIA

Última actualización: Sprint 4. Responsable: DevOps/Release.

## Cómo ejecutar la app (persona no técnica)
1. Abrir la carpeta del proyecto.
2. Hacer doble clic en **`iniciar_app.bat`**.
3. Esperar unos segundos: se abre sola en el navegador, en `http://localhost:4173`.
4. Para cerrarla: **cerrar la ventana negra**.

## Qué hace `iniciar_app.bat`
1. Verifica que Node.js esté instalado (si no, explica qué hacer).
2. Si falta la carpeta `node_modules`, ejecuta `npm install` (la primera vez, necesita internet).
3. Ejecuta `npm run build`: valida el contenido (`content/niveles.json` y `content/laboratorios/*`), revisa los tipos y compila la app en `dist/`.
4. Si el puerto 4173 ya está ocupado, avisa y se detiene.
5. Sirve la app con `npm run preview` (puerto fijo 4173, `--strictPort`) y abre el navegador predeterminado cuando el servidor responde.

Al terminar muestra un aviso: los videos necesitan internet (sin internet la app funciona, pero los videos no se ven).

Ante cualquier error muestra un mensaje en español y deja la ventana abierta (`pause`). Usa `chcp 65001` y comillas, por lo que funciona con la «ñ» en la ruta.

Para pruebas automáticas: definir la variable `ENSENAIA_SIN_NAVEGADOR=1` evita que se abra el navegador.

## Requisitos
- Windows con Node.js >= 22.18 (instalado: v26.13.1). Descarga: https://nodejs.org
- Internet solo para la primera instalación y para ver los videos de YouTube.
- Navegador: Chrome o Edge.

## Scripts de `package.json`
| Script | Uso |
|---|---|
| `npm run dev` | Desarrollo con recarga en vivo |
| `npm run build` | Valida contenido + tipos + compila a `dist/` |
| `npm run preview` | Sirve `dist/` (lo usa el .bat) |
| `npm run lint` | ESLint sin advertencias |
| `npm test` | Valida contenido + tests unitarios (Vitest) |
| `npm run test:e2e` | Playwright sin `@online` ni `@captura` (YouTube simulado, no necesita internet) |
| `npm run test:a11y` | Accesibilidad (axe) |
| `npm run test:online` | Pruebas `@online` con YouTube real (necesita internet) |
| `npm run capturas` | Capturas de pantalla (`@captura`) |
| `npm run check` | Contenido + tipos + lint + unitarios |
| `npm run validate:content` | Solo valida `content/` |

## Problemas comunes
| Síntoma | Causa y solución |
|---|---|
| «No se encontró Node.js» | Instalar la versión LTS desde nodejs.org y reiniciar la PC. |
| Falla la instalación | Revisar internet y reintentar. Si persiste, borrar `node_modules` y repetir. |
| «La aplicación no se pudo preparar» | Error de contenido o de código; mostrar el mensaje a quien mantiene el proyecto. |
| «El puerto 4173 ya está en uso» | La app ya está abierta en otra ventana negra: cerrarla, o abrir `http://localhost:4173`. |
| Tras actualizar dependencias falla | Borrar `node_modules` para que el .bat reinstale. |
| El navegador no se abrió | Abrir a mano `http://localhost:4173`. |
| Videos no se ven | Falta internet (los videos son de YouTube); la app permite continuar con «Ya lo vi». |

## Prueba real (Sprint 1)
Ejecutado `iniciar_app.bat`: verificó Node, build correcto, servidor respondió HTTP 200 en `/` y en `/laboratorios` (reescritura SPA); con el puerto ocupado mostró el aviso y pausó; al terminar se detuvo el proceso. No se probó la apertura automática del navegador (se desactivó con la variable) ni una instalación desde cero.

## Sprint 2
- Contenido nuevo validado por `validate:content`: `content/niveles.json` y 3 laboratorios en `content/laboratorios/` (resultado: 7 archivos válidos).
- Los e2e nuevos (`catalogo`, `laboratorio`, `a11y-laboratorios`, `capturas-sprint2`) simulan YouTube con `e2e/youtube.ts`, por lo que `test:e2e` funciona sin internet.
- Internet: solo para instalar la primera vez y para los videos de YouTube. Aviso agregado al final del .bat.
- Verificado el 2026-11-20: `validate:content` OK, `build` OK, `npm test` OK (26 archivos, 215 tests). `iniciar_app.bat` sin cambios de lógica (solo el aviso); no se re-ejecutó completo en esta revisión.
- Pendiente: `npm run lint` falla por un error de sintaxis en `src/features/catalog/CatalogPage.test.tsx` (línea 25), en edición por Dev Web. No se ejecutó `test:e2e` en esta revisión.

## Variables de entorno
Ninguna en el MVP.

## Publicación (Netlify) y CI
Pendiente: no configurado. Requiere aprobación explícita del PO (HU-14). Se necesitará `netlify.toml` con la regla `/* /index.html 200`. No se publicó nada ni se hizo push.

## Sprint 3
- Playwright corre en el puerto **4174** (configurable con `E2E_PORT`) para no chocar con la app del PO en 4173.
- `iniciar_app.bat` ejecutado por el Director (2026-11-20): compila y responde 200 en `/laboratorios`, `/laboratorios/:labId/examen` y `/planes`.

## Sprint 4 (certificado PDF)
- **Dependencia nueva:** `jspdf` ^4.2.1 (el certificado se genera en el navegador). Comprobado con `npm ci` en una copia limpia: instala jspdf 4.2.1, 0 vulnerabilidades. jsPDF trae `html2canvas` y `dompurify` como carga diferida; no afectan la carga inicial.
- **Fuentes:** Noto Sans Regular y Bold en `src/features/certificate/fonts/`, importadas con `?url`. El build las copia a `dist/assets/` (~620 kB cada una, solo se descargan al generar el PDF). El paquete de jsPDF sale en un archivo aparte (~400 kB).
- **Licencia:** `src/features/certificate/fonts/OFL.txt` (SIL Open Font License) está en el repositorio, pero **no se copia a `dist/`**. Pendiente de decisión del Director: si se publica en Netlify, conviene servirla (p. ej. copia en `public/`), porque la OFL pide acompañar la licencia al redistribuir las fuentes.
- **Ruta nueva:** `/niveles/:nivel/certificado` (reescritura SPA; en Netlify ya cubierta por `/* /index.html 200`).
- **Prueba real del `.bat` (2026-11-23):** ejecutado de verdad (con `ENSENAIA_SIN_NAVEGADOR=1`): Node OK, contenido válido (8 archivos), tipos OK, build OK, servidor en 4173 respondió HTTP 200 en `/`, `/niveles/1/certificado` (devuelve el index con `#root`) y `/laboratorios`. Luego se cerró el proceso y el puerto quedó libre. Fin de línea CRLF confirmado (`.gitattributes` fuerza CRLF). `.bat` sin cambios.
- Nota: el `.bat` instala con `npm install` solo si falta `node_modules\vite`; si un PO ya tiene `node_modules` de un sprint anterior, jspdf podría faltar. Con la carpeta actual está instalado. Si falla el build con «Cannot find module jspdf», borrar `node_modules` y reabrir el `.bat`.

## Sprint 5 — HU-19: lanzador de Windows sin consola

**Estado:** implementado y probado en esta PC (2026-11-23). Los textos son los del borrador de la Contenidista, **pendientes de aprobación del PO**: están en un solo archivo, así que cambiarlos no toca código.

### Qué hay (carpeta `launcher/` + un `.bat` en la raíz)
| Archivo | Para qué sirve |
|---|---|
| `launcher/abrir_ensenaia.vbs` | Lo que ejecuta el acceso directo. Lanza PowerShell **oculto** (`wscript` + ventana de estilo 0): no aparece ninguna consola. Solo ASCII. |
| `launcher/lanzador.ps1` | La lógica: Node.js, puerto, instalar, compilar si hace falta, servidor oculto, navegador, ícono junto al reloj, avisos. |
| `launcher/textos.json` | **Todos los textos** del lanzador (UTF-8, claves `launcher.*` del borrador). Es el único lugar donde se cambian los textos. |
| `launcher/ensenaia.ico` | Ícono (✦ blanco sobre cuadrado azul #1D4ED8 redondeado; 16, 24, 32, 48, 64 y 256 px). |
| `launcher/crear_icono.ps1` | Regenera el `.ico` con System.Drawing (solo hace falta si cambia el diseño). |
| `launcher/crear_acceso_directo.ps1` | Crea `EnseñaIA.lnk` en el escritorio del usuario (usa la carpeta real del Escritorio, también si está en OneDrive). |
| `crear_acceso_directo.bat` | Doble clic: ejecuta el script anterior. Es el paso documentado para (re)crear el acceso directo. |
| `.launcher/` (ignorada por Git) | `lanzador.log` (registro técnico con fecha y hora) y `paso.log` (salida de `npm install` / `npm run build`). |

Todo usa solo lo que trae Windows (PowerShell 5.1, WinForms, WScript). No instala nada ni pide permisos de administrador. Los `.ps1` llevan BOM UTF-8 (PowerShell 5.1 lo necesita para leer bien los acentos); `.gitattributes` fuerza CRLF en `.bat`, `.ps1` y `.vbs`, deja `textos.json` en LF y marca `.ico` como binario.

### Cómo crear el acceso directo
Doble clic en `crear_acceso_directo.bat` (en la carpeta del proyecto). Queda «EnseñaIA» en el Escritorio, con el ícono y el cartelito «Abre EnseñaIA…». Si se mueve la carpeta del proyecto, hay que volver a ejecutarlo. Si ya existe, se reemplaza.

### Qué hace al doble clic
1. **Ya hay un lanzador en marcha** (mutex `Local\EnsenaIA_Lanzador`): solo abre el navegador. No hay segunda copia ni segundo ícono.
2. **Node.js**: si no está, ventanita «falta un programa» (Sí abre https://nodejs.org/es/download; por defecto «No»).
3. **Puerto 4173 fijo** (el mismo de `iniciar_app.bat`: el avance del navegador depende del puerto):
   - Si responde EnseñaIA (por ejemplo `iniciar_app.bat` abierto): solo abre el navegador.
   - Si lo ocupa otro programa: aviso «otro programa ocupa su lugar» (D-24 d); no se busca otro puerto.
4. **Componentes**: revisa que cada dependencia de `package.json` esté en `node_modules`; si falta alguna, `npm install` con la ventana «Preparando EnseñaIA…». Si falla: sin conexión al registro de npm → aviso de internet; con conexión → «no se pudo preparar».
5. **Build solo si hace falta**: compara la fecha de `dist\index.html` con `src/`, `content/`, `public/`, `index.html`, `package*.json`, `vite.config.ts` y `tsconfig*.json` (ignora `*.test.*` y `*.spec.*`). Si está al día no recompila (arranque de ~5 s). Si hace falta, `npm run build` con la ventana «Preparando».
6. **Servidor oculto**: `node node_modules\vite\bin\vite.js preview --port 4173 --strictPort` (sin consola y sin pasar por npm/cmd). Espera hasta 60 s a que responda; si no, aviso «no se pudo abrir» y detiene lo que haya arrancado.
7. Abre el navegador predeterminado, pone el **ícono junto al reloj** y muestra el globo «EnseñaIA está lista» (una vez por apertura).

**Ícono junto al reloj:** clic derecho = menú «Abrir EnseñaIA» (negrita) / «Cerrar EnseñaIA»; doble clic = abrir. **Cerrar** detiene el servidor y todo su árbol de procesos (`taskkill /T /F`), sin confirmar (D-24 c), muestra el globo «EnseñaIA se cerró» y el ícono desaparece unos 5 segundos después (para que el globo alcance a verse). Un vigía revisa cada 2 s: si el servidor muere solo, avisa («no se pudo abrir») y sale.

La ventana «Preparando» no tiene botones; pasados 10 minutos agrega la línea «Está tardando más de lo normal…» y el botón «Cerrar» (cancela y detiene la instalación en curso).

Las claves `buttonYes`, `buttonNo` y `buttonOk` están en `textos.json` por completitud, pero las ventanitas usan los botones estándar de Windows («Sí», «No», «Aceptar»), como permitía la nota del borrador.

### Parámetros de prueba (no los usa el acceso directo)
`lanzador.ps1` acepta `-SinNavegador`, `-SinDialogos` (escribe el aviso en el registro en vez de mostrarlo), `-PruebaCierreEnSegundos N` (simula elegir «Cerrar EnseñaIA» a los N segundos: ejecuta exactamente el mismo bloque que el menú) y `-Simular nodeMissing|noInternet|setupFailed|startFailed`. `abrir_ensenaia.vbs` los reenvía.

### Prueba real (2026-11-23, Windows 11, PowerShell 5.1, Node instalado)
| Prueba | Resultado |
|---|---|
| Crear acceso directo con `crear_acceso_directo.bat` | OK: `EnseñaIA.lnk` en el Escritorio (OneDrive\Desktop), destino `wscript.exe`, ícono y descripción correctos. No existía otro con ese nombre; no se tocó ningún otro acceso. |
| Doble clic real sobre el `.lnk` (build al día) | OK: `http://localhost:4173` respondió en ~5 s, sin recompilar (registro: «El build está al día»). |
| Sin consola | OK: ningún proceso `powershell`/`node`/`cmd`/`wscript` con ventana visible mientras corría (por `MainWindowHandle`). No se pudo filmar un posible parpadeo; no se observó ninguno (ventana creada con estilo 0). |
| Segundo doble clic | OK: sigue 1 solo lanzador y 1 servidor; registro «Ya hay otro lanzador en marcha». |
| Cierre (simulado con `-PruebaCierreEnSegundos`) | OK: el servidor deja de responder, puerto 4173 libre, sin procesos del lanzador ni del servidor al terminar (~5 s por el globo). Repetido 2 veces. |
| EnseñaIA ya abierta por otro medio (servidor lanzado a mano en 4173) | OK: solo abre el navegador, código 0. |
| Puerto ocupado por otro programa (oyente TCP de prueba en 4173) | OK: aviso `portBusy` registrado, código 1, no toca el otro programa. |
| `-Simular` nodeMissing, noInternet, setupFailed, startFailed | OK: cada uno muestra/registra el aviso correcto, código 1, puerto libre al terminar. |
| Ventanitas reales (captura con `PrintWindow`) | OK: «EnseñaIA: falta un programa» (pregunta, Sí/No, «No» por defecto) y «Preparando EnseñaIA…» (ícono, texto, barra) se ven bien, con ñ, tildes y «¿». |
| Recompilar cuando cambian fuentes | OK: con `package.json` más nuevo que `dist` ejecuta `npm run build` (~10 s) con la ventana «Preparando». |

**Cómo se simuló el menú del ícono:** no se puede hacer clic en el área de notificación de forma automática, así que «Cerrar» se probó con `-PruebaCierreEnSegundos`, que ejecuta el mismo bloque de código que el clic del menú. **No se probó de forma automática y debe mirarlo el PO en la review:** que el ícono aparezca junto al reloj, el menú con clic derecho, los globos, y el flujo real de instalación sin Node.js o sin internet (solo simulado).

### Limitaciones y notas
- **Flecha «^»:** Windows puede esconder el ícono dentro de «Mostrar íconos ocultos». Se puede arrastrar a la barra de tareas; el manual debe explicarlo.
- **Antivirus / SmartScreen:** un acceso directo que ejecuta `wscript` + PowerShell oculto puede ser marcado por algunos antivirus la primera vez. No hay firma de código. Si pasa: permitir la acción o agregar la carpeta del proyecto como excepción; si no se puede, usar `iniciar_app.bat`. Equipos con políticas que bloquean PowerShell o WSH (empresas) tampoco lo permitirán.
- **Firewall de Windows:** el servidor escucha solo en `localhost`, así que no pide permiso. (Durante las pruebas apareció un aviso de Firewall, pero lo causó el oyente TCP «en todas las interfaces» que usé para simular el puerto ocupado, no el lanzador.)
- **Servidor huérfano:** si el lanzador se mata a la fuerza (Administrador de tareas), el servidor puede quedar vivo. El siguiente doble clic detecta que EnseñaIA responde y solo abre el navegador, pero ya no habría ícono para cerrarlo; se cierra terminando `node.exe` o reiniciando.
- **Cierre del ícono con retraso:** tras «Cerrar», el ícono queda ~5 s para que se lea el globo; el servidor ya está detenido desde el primer instante.
- `iniciar_app.bat` no se modificó (sigue como alternativa con consola; mismo puerto 4173). Convive con el lanzador: si uno está abierto y se usa el otro, el lanzador solo abre el navegador; el `.bat` muestra su aviso de puerto en uso.
- Pendiente (Tester): test automático de finales de línea/BOM de los archivos de `launcher/` (hoy solo existe el de `iniciar_app.bat`).

### Verificación tras renombrar la carpeta (2026-11-23, D-26)
Carpeta nueva: `C:\Users\norbe\proyectos\Proyecto_AppWeb_ensenaIA`.
- **Rutas viejas:** no quedan en scripts, `launcher/`, `.bat` ni `docs/release.md` (el código calcula la ruta al ejecutar). Solo aparecen en `.launcher/lanzador.log` (registro local, ignorado por Git, historial anterior al cambio). `docs/proyecto.md` línea 78 apunta a `equipo_proyectos` (otra carpeta, correcta).
- **`iniciar_app.bat`:** se ejecutó desde la ruta nueva (sin abrir navegador); compiló y el servidor respondió HTTP 200 en el puerto 4173. Se cerró el proceso que arrancó; puerto libre.
- **Lanzador (`launcher\abrir_ensenaia.vbs` vía wscript):** respondió HTTP 200 en 4173; con `-PruebaCierreEnSegundos` se cerró solo («Cerrar EnseñaIA» simulado) y el puerto quedó libre.
- **Fin de línea:** todos los `.bat` y archivos de `launcher/` están en CRLF.
- **`npx vitest run scripts/launcher.test.ts`:** 16 de 16 pruebas pasan.
- Sin procesos ni puertos ocupados al terminar.

### Compartir la app: `armar_zip.bat` (Sprint 5, aprobado por el PO)
- **Uso:** doble clic en `armar_zip.bat` (sin administrador). Genera `compartir\EnsenaIA.zip` (carpeta ignorada por Git). La lógica está en `scripts\armar_zip.ps1` (PowerShell y .NET que ya trae Windows, sin herramientas nuevas).
- **Cómo elige los archivos:** parte de `git ls-files --cached --others --exclude-standard` (nada ignorado se cuela, incluye cambios sin commit) y se queda solo con una **lista permitida**: `package.json`, `package-lock.json`, `index.html`, `vite.config.ts`, `vitest.config.ts`, `eslint.config.js`, `tsconfig*.json`, `iniciar_app.bat`, `crear_acceso_directo.bat`, `launcher/`, `src/`, `scripts/`, `public/` y `content/` (sin `content/borradores/`). Además hay una lista prohibida (`.env*`, `node_modules`, `dist`, `.git`, `.claude`, `.launcher`, `e2e`, `test-results`, `playwright-report`, `compartir`, `docs`). Nunca se lee ningún `.env`.
- **Se agregan:** `LEEME.txt` (Node.js, descomprimir, `crear_acceso_directo.bat`, ícono; primera vez con internet) y `MANUAL.md` (copia del manual del Sprint 5 con sus imágenes en `manual/`, rutas ajustadas).
- **Rutas del zip** con `/` (armado con .NET, no con `Compress-Archive`, que en PowerShell 5.1 usa `\`).
- **Prueba (2026-11-23):** 247 entradas, 2,31 MB; sin `.env`, `node_modules`, `dist`, `.launcher`, `docs`, `e2e` ni `borradores`. Descomprimido en una carpeta temporal, `iniciar_app.bat` (con `ENSENAIA_SIN_NAVEGADOR=1`) instaló, compiló y el servidor respondió HTTP 200 en 4173; se cerró solo el proceso arrancado y el puerto quedó libre.
- **Variable opcional:** `ARMAR_ZIP_SIN_ABRIR=1` evita que se abra la carpeta y la pausa final (para pruebas).
- **Para quien lo recibe:** necesita Node.js 22.18 o superior (LTS) e internet la primera vez. El zip no incluye `node_modules` (se instalan al primer arranque).
