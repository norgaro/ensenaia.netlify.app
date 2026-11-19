# Sprints

Cada sprint tiene su carpeta `sprint-NN/` (01, 02…) creada a partir de `_plantillas/`.

## Ciclo de un sprint
1. **Planificación** — el Director crea `01-definicion-sprint.md` → el PO aprueba (o pide cambios).
2. **Desarrollo** — el equipo trabaja según `docs/proyecto.md` §5.
3. **Entrega** — el Director completa `00-entrega.md` con estado `LISTO PARA REVISIÓN` y avisa al PO (mensaje + notificación de escritorio).
4. **Review** — el PO prueba con `iniciar_app.bat` y revisa los documentos 01–06.
5. **Veredicto** — Aprobado → commit + tag `sprint-NN` + retrospectiva. Rechazado → se corrigen las observaciones y se vuelve al paso 3.
6. **Retrospectiva** — `07-retrospectiva.md` (nota corta).

## Contenido de cada carpeta
| Archivo | Entregable |
|---|---|
| `00-entrega.md` | Aviso de entrega y veredicto del PO |
| `01-definicion-sprint.md` | 1. Definición del Sprint |
| `02-historias-desarrolladas.md` | 2. Documentación de las HU desarrolladas |
| `03-plan-de-pruebas.md` | 3. Plan de Pruebas |
| `04-capacitacion-y-uso.md` | 4. Capacitación y uso de la aplicación |
| (raíz) `iniciar_app.bat` | 5. Archivo de ejecución de la app web |
| `06-tests-realizados.md` | 6. Tests realizados |
| Git: tag `sprint-NN` | 7. Commit en Git |
| `07-retrospectiva.md` | Retrospectiva |

## Historial
| Sprint | Objetivo | Estado | Aprobado el |
|---|---|---|---|
| 01 | Base + bienvenida + introducción | No iniciado | — |
