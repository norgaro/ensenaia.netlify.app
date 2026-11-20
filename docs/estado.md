# Estado del proyecto

> Lo mantiene el Director. **Leer primero al empezar cada sesión.**
> Última actualización: 2026-11-20

## Fase actual
**Sprint 0 cerrado** (diseño y arquitectura aprobados). **Sprint 1 APROBADO y cerrado** (2026-11-19, tag `sprint-01`). **Sprint 2 APROBADO y cerrado** (2026-11-20, tag `sprint-02`). **Sprint 3 APROBADO y cerrado** (2026-11-20, tag `sprint-03`). Próximo: proponer **Sprint 4** (HU-09, HU-10, HU-11: nivel completado, certificado PDF, «más laboratorios» vs D-15). **Sprint 3** (HU-07, HU-08) propuesto en `docs/sprints/sprint-03/01-definicion-sprint.md` → **aprobado** (2026-11-20). Sprint 3: preguntas aprobadas por el PO; Dev Web, Tester (vuelta 1: 0 bugs) y manual listos → entrega **aprobada por el PO** → commit + tag `sprint-03`; retrospectiva en `docs/sprints/sprint-03/07-retrospectiva.md`.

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
- Retro S2: el `.bat` se rompió por fin de línea LF tras una edición de DevOps (BUG-S2-05). Desde ahora DevOps debe **ejecutar** el `.bat` real al terminar, no solo revisarlo; `.gitattributes` fuerza CRLF.
- Funcional propuso reformular HU-05-CA2/CA3/CA4 (controles y subtítulos de YouTube, «Ya lo vi» D-10), HU-08-CA2 (quitar «minuto del video») y HU-06-CA2/HU-09 (orden no obligatorio). Aplicar al refinar Sprint 2 y 3.

## Decisiones
Ver `docs/decisiones.md`.

## Insumos que debe aportar el PO
- ~~3 videos del Nivel 1 + resumen~~ → **entregado 2026-11-19**.
- 1 video adicional para probar HU-12 (Sprint 5).
