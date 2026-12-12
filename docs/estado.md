# Estado del proyecto

> Lo mantiene el Director. **Leer primero al empezar cada sesión.**
> Última actualización: 2026-12-12 (Sprint 6 propuesto)

## Fase actual
**Sprint 6 (mantenimiento: Windows, Mac y Android)** propuesto el 2026-12-12 en `docs/sprints/sprint-06/01-definicion-sprint.md` (D-28). **PUNTO DE CONTROL:** esperando la aprobación del PO. Insumos que se le piden: cuenta gratuita de Netlify, nombre del link y un celular Android para la review.

**Sprint 0 cerrado** (diseño y arquitectura aprobados). **Sprint 1 APROBADO y cerrado** (2026-11-19, tag `sprint-01`). **Sprint 2 APROBADO y cerrado** (2026-11-20, tag `sprint-02`). **Sprint 3 APROBADO y cerrado** (2026-11-20, tag `sprint-03`). HU-11 descartada (D-16). **Sprint 4 APROBADO y cerrado** (2026-11-23, tag `sprint-04`; retrospectiva en `docs/sprints/sprint-04/07-retrospectiva.md`). **Sprint 5 (cierre del proyecto)** propuesto en `docs/sprints/sprint-05/01-definicion-sprint.md`: HU-13, HU-19 nueva (abrir sin consola) y OBS-S4-01/03/04/05/06 → **aprobado por el PO** (2026-11-23). **Sprint 5 APROBADO y cerrado** (2026-11-23, tag `sprint-05`). **Proyecto cerrado.**
- 2026-11-23 · S5: Funcional (HU-13 CA1–13, HU-19 CA1–10; D-24), UX (ux.md v1.4 §18–§20), Dev Web (HU-13 + OBS-S4, 408 unitarios), Contenidista (textos del lanzador **aprobados por el PO**, D-25; manual final `04-capacitacion-y-uso.md`), DevOps (lanzador sin consola en `launcher/` y `crear_acceso_directo.bat`; el PO lo probó y funciona), Tester vuelta 1: **0 bugs** (424 unitarios, e2e 1400 OK, axe 0 violaciones, lanzador real OK). D-26: la carpeta se renombra a `Proyecto_AppWeb_ensenaIA` con `C:\Users\norbe\proyectos\renombrar_carpeta_ensenaia.bat` (con Claude Code cerrado; memoria del Director ya copiada). Retomado 2026-11-23: carpeta y acceso directo OK en la ruta nueva, `npm run check` OK (424), manual con capturas de avisos (Contenidista), `02` cerrado por Funcional (20 Sí, 3 Parcial), DevOps ejecutó `.bat` y lanzador desde la ruta nueva (OK). **Entrega** (`docs/sprints/sprint-05/00-entrega.md`) **aprobada por el PO** en la 1.ª entrega (D-27) → `armar_zip.bat` para compartir la app (DevOps), retrospectiva en `07-retrospectiva.md`, commit + tag `sprint-05`. **PROYECTO CERRADO.** Por decisión del PO (2026-11-23) quedan fuera HU-12, HU-14, backend en Render, APK y post-MVP.
- 2026-11-23 · Sesión retomada: `npm run check` con 327/329 tests OK (2 fallas por el conteo de archivos de contenido). Dev Web relanzada y **terminó la tarea 4** (374/374 tests, build OK, verificado por el Director). D-20 registrada. Contenidista, UX (ux.md v1.2) y Dev Web (extras de P7, 382/382 tests) listos; D-21 registrada. Tester vuelta 1: **0 bugs** (382 unitarios, e2e del certificado 232/236 con 4 omitidos a propósito, axe 0 violaciones). Director abrió el PDF real: OK. Tester estabilizó e2e largos del S3 (160/160), DevOps ejecutó el .bat (OK), manual listo, licencia OFL en `public/licencias/`. **Entrega LISTA PARA REVISIÓN** (`docs/sprints/sprint-04/00-entrega.md`) 2026-11-23 → PO pidió en la review D-22 (doble clic agranda el certificado a pantalla completa): Dev Web implementó, UX actualizó ux.md v1.3, Tester vuelta 2: 0 bugs (387 unitarios, e2e 296/320 con 24 omitidos a propósito). **2.ª entrega aprobada por el PO** → commit + tag `sprint-04`. Se borraron los 3 PDF de prueba del PO.
- 2026-11-20 · S4: Funcional (HU-09/10 refinados), UX (ux.md v1.1 §9.1.x diseño del PDF), Contenidista (`certificado.json`, textos; D-19 texto aprobado con «No tiene validez oficial», labs sin nota). **Dev Web a medio camino** (`src/features/certificate/` con lógica, fuentes Noto Sans y tests; faltan P7 —estaba haciendo la hoja de vista previa—, catálogo «Completado», botón en P6, esquemas). Detenida por el PO al cierre del 2026-11-20; el código puede tener archivos a medio hacer y `npm run check` puede fallar. **PUNTO DE RETOME:** revisar `git status`, correr `npm run check` y relanzar Dev Web para completar la tarea 4; luego Tester (puerto 4174), DevOps, manual, entrega. **Sprint 3** (HU-07, HU-08) propuesto en `docs/sprints/sprint-03/01-definicion-sprint.md` → **aprobado** (2026-11-20). Sprint 3: preguntas aprobadas por el PO; Dev Web, Tester (vuelta 1: 0 bugs) y manual listos → entrega **aprobada por el PO** → commit + tag `sprint-03`; retrospectiva en `docs/sprints/sprint-03/07-retrospectiva.md`.

## Hecho
- 2026-11-18 · Visión, MVP, tecnología, plan de sprints, roles y DoD → `docs/proyecto.md`.
- 2026-11-18 · Product Backlog priorizado (HU-01 a HU-18) → `docs/backlog.md`.
- 2026-11-18 · Estructura y plantillas de sprint → `docs/sprints/`.
- 2026-11-19 · **PO aprobó** `proyecto.md`, `backlog.md` y `estado.md`; D-01 a D-08 quedan con la propuesta del Director → `docs/decisiones.md`.
- 2026-11-19 · Equipo instalado en `.claude/agents/`: creados `dev-web` y `contenidista`; adaptados a web `tester`, `ux-ui`, `devops-release`, `funcional`, `arquitecta`; `dev-backend` marcado solo post-MVP; `dev-mobile` no se usa.
- 2026-11-19 · `CLAUDE.md` del proyecto, `.gitignore`, repositorio Git inicializado y primer commit con la documentación.

- 2026-11-19 · Agentes verificados (cargan tras reabrir Claude Code).
- 2026-11-19 · PO entregó links (YouTube Shorts) y resúmenes de los 3 videos → `content/transcripciones/`; D-03 revisada y D-04 confirmada (`docs/decisiones.md`).

- 2026-11-19 · **PO aprobó** `docs/ux.md` v1 y `docs/arquitectura.md` v1; D-10 a D-13 registradas. Borrador de textos Sprint 1 listo.

- 2026-11-19 · **Sprint 1 aprobado por el PO** sin observaciones → commit + tag `sprint-01`; retrospectiva en `docs/sprints/sprint-01/07-retrospectiva.md`.

## En curso
- 2026-11-20 · Propuesta de Sprint 2 escrita en `docs/sprints/sprint-02/01-definicion-sprint.md` → **aprobada por el PO** (2026-11-20). Sprint 2 en curso.
- 2026-11-20 · Funcional: criterios HU-04/05/06 refinados + `02-historias-desarrolladas.md`. Contenidista: `niveles.json`, 3 labs (con borrador de examen) y textos de `interfaz.json` (borrador en `content/borradores/sprint-02-textos.md`). Director alineó `:labId` en ux.md y nombres de archivo en arquitectura §2.
- 2026-11-20 · Dev Web terminó: los 3 Shorts se pueden incrustar; P3, P4, D1, reproductor y progreso programados; 215 tests unitarios y build OK (verificado por el Director). D-14: subtítulos automáticos cuentan.
- 2026-11-20 · Tester vuelta 1: BUG-S2-01 (accesibilidad tarjetas) → corregido por Dev Web; vuelta 2: 0 bugs. DevOps y manual listos.
- 2026-11-20 · **Entrega LISTA PARA REVISIÓN** (`docs/sprints/sprint-02/00-entrega.md`) → PO probó: corregido `.bat` (BUG-S2-05) y pidió un cambio (D-15: Nivel 2 «Activar» → `/planes` Próximamente). D-15 implementado; Tester vuelta 3: 0 bugs. 2.ª entrega **aprobada por el PO** → commit + tag `sprint-02`; retrospectiva en `docs/sprints/sprint-02/07-retrospectiva.md`.

## Notas para próximos sprints
- S4 pedidos del PO para el Sprint 5 (2026-11-23): **OBS-S4-06** en la vista ampliada del certificado, quitar los textos visibles de arriba («Vista ampliada del certificado» y «Se va a incluir…», a la izquierda de «Cerrar») y pasar el botón «Cerrar» abajo a la derecha. Los textos se mantienen solo para lectores de pantalla (D-20). También OBS-S4-04 (timeout del test HU-07-CA4) y OBS-S4-05 (en celular la hoja ampliada queda con blanco arriba y abajo).
- S4 observaciones aceptadas: OBS-S4-01 (el aviso «Todavía no completaste el Nivel N» reaparece al recargar el catálogo con F5) y OBS-S4-03 (al entrar directo por URL el foco no va al h1; pasa en todas las pantallas). Evaluar en Sprint 5 (calidad general).
- Retro S2: el `.bat` se rompió por fin de línea LF tras una edición de DevOps (BUG-S2-05). Desde ahora DevOps debe **ejecutar** el `.bat` real al terminar, no solo revisarlo; `.gitattributes` fuerza CRLF.
- Funcional propuso reformular HU-05-CA2/CA3/CA4 (controles y subtítulos de YouTube, «Ya lo vi» D-10), HU-08-CA2 (quitar «minuto del video») y HU-06-CA2/HU-09 (orden no obligatorio). Aplicar al refinar Sprint 2 y 3.

## Decisiones
Ver `docs/decisiones.md`.

## Insumos que debe aportar el PO
- ~~3 videos del Nivel 1 + resumen~~ → **entregado 2026-11-19**.
- 1 video adicional para probar HU-12 (Sprint 5).
