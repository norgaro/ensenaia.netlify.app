# Sprint 05 — Definición

**Estado:** APROBADO POR EL PO (2026-11-23)

## Objetivo del sprint
Cerrar el proyecto: la app se abre con doble clic en un ícono del escritorio, sin ventana negra, es cómoda y accesible en celular y PC, y quedan resueltos los ajustes pendientes del Sprint 4.

## Historias incluidas
| ID | Historia | Prioridad |
|---|---|---|
| HU-13 | Accesibilidad y uso en celular (revisión general de todas las pantallas) | Must |
| HU-19 (nueva) | Abrir y cerrar la app sin consola | Must (pedido del PO, 2026-11-23) |
| OBS-S4-01 | El aviso «Todavía no completaste el Nivel N» no reaparece al recargar el catálogo (F5) | Ajuste |
| OBS-S4-03 | Al entrar escribiendo la dirección, el foco va al título de la pantalla (todas las pantallas) | Ajuste |
| OBS-S4-04 | Dar más tiempo al test unitario HU-07-CA4 (inestable con la PC cargada) | Ajuste |
| OBS-S4-05 | En celular, la hoja ampliada del certificado sin blanco de más arriba y abajo | Ajuste |
| OBS-S4-06 | Vista ampliada del certificado: sin los textos visibles de arriba («Vista ampliada del certificado» y «Se va a incluir…», que quedan solo para lectores de pantalla) y «Cerrar» abajo a la derecha | Ajuste (pedido del PO) |

**HU-19 — propuesta de criterios (los refina Funcional):**
- Un **acceso directo «EnseñaIA» en el escritorio** (con ícono propio) abre la app en el navegador con doble clic, **sin mostrar ninguna consola**.
- Mientras la app está abierta hay un **ícono junto al reloj de Windows** con dos opciones: «Abrir EnseñaIA» y «Cerrar EnseñaIA» (esta detiene la app).
- Si la app ya estaba abierta, el doble clic solo abre el navegador (no da error de puerto).
- Si algo falla (falta Node.js, sin internet en la primera instalación, error al preparar la app), aparece una **ventanita de Windows con el aviso en español** y qué hacer.
- La primera instalación (que tarda unos minutos) muestra un aviso de «Preparando EnseñaIA…» para que no parezca colgada.
- `iniciar_app.bat` se mantiene como alternativa con consola, para diagnosticar problemas.

## Fuera de este sprint
- HU-12 (laboratorios nuevos), HU-14 (Netlify), backend en Render, cuentas, APK y HU-15 a HU-18: quedan para después del proyecto, por decisión del PO (2026-11-23).

## Tareas y responsables
| Tarea | Agente |
|---|---|
| 1. Refinar criterios de HU-13 y HU-19 en `backlog.md` + `02-historias-desarrolladas.md` | Funcional |
| 2. Revisión de accesibilidad y celular de todas las pantallas; diseño de OBS-S4-05/06 y de los avisos del lanzador en `ux.md` | UX/UI |
| 3. Arreglos de HU-13 y OBS-S4-01/03/04/05/06 + tests | Dev Web |
| 4. Lanzador sin consola (HU-19): acceso directo, ícono junto al reloj, avisos de Windows; ejecutarlo de verdad | DevOps/Release |
| 5. Textos nuevos (avisos del lanzador, menú del ícono) y manual de uso final | Contenidista |
| 6. Plan de pruebas, tests (Vitest, Playwright, axe, zoom 200 %, 375 px) y tests realizados | Tester |
| 7. Entrega, commit y tag `sprint-05`; cierre del proyecto en `estado.md` | Director |

## Insumos necesarios del PO
- Probar el ícono del escritorio en tu PC en la review.
- Aprobar los textos nuevos de los avisos (te los paso en un documento corto).

## Riesgos / supuestos
- El lanzador sin consola usa herramientas propias de Windows (PowerShell, ya instalado); no se instala nada nuevo.
- Algunos antivirus pueden avisar la primera vez que se abre un acceso directo que ejecuta un script: si pasa, se documenta cómo permitirlo.
- La primera vez sigue necesitando internet para instalar los componentes (igual que hoy).

## Cómo lo vas a probar en la review
1. Doble clic en el ícono «EnseñaIA» del escritorio → se abre la app en el navegador, sin ventana negra.
2. Ícono junto al reloj → «Cerrar EnseñaIA» → la app se detiene. Volver a abrirla con el ícono.
3. Recorrer la app en la computadora y en vista de celular (F12, 375 px) y con zoom al 200 % (Ctrl + +).
4. Certificado → doble clic → ver la vista ampliada sin los textos de arriba y con «Cerrar» abajo a la derecha.
