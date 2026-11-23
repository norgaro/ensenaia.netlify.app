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
