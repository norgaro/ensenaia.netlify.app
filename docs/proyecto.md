# Documento del Proyecto — "EnseñaIA" (nombre provisorio)

> **Estado:** APROBADO por el Product Owner el 2026-11-19 (decisiones D-01 a D-08 en `docs/decisiones.md`).
> **Fecha:** 2026-11-18 · **Director / Scrum Master:** Claude Code (sesión principal) · **Product Owner:** Norberto

---

## 1. Visión del producto

**Para** personas sin conocimientos técnicos que sienten curiosidad (o inquietud) por la Inteligencia Artificial,
**que** necesitan entender qué es y cómo usarla en su vida diaria y su trabajo sin jerga técnica,
**EnseñaIA es** una aplicación web de aprendizaje guiado
**que** combina una introducción simple, laboratorios cortos (video + examen) organizados por niveles y certificados descargables,
**a diferencia de** cursos técnicos o plataformas genéricas que suponen conocimientos previos,
**nuestro producto** habla en lenguaje cotidiano, avanza de a pasos pequeños y premia el progreso con un certificado por nivel.

**Principios de producto**
1. **Cero jerga:** si un término técnico es inevitable, se explica en una línea.
2. **Pasos cortos:** cada laboratorio se completa en una sentada (video corto + examen de pocas preguntas).
3. **Sin fricción:** no hace falta crear cuenta para empezar (en el MVP).
4. **Funciona en celular y en PC.**
5. **Logro visible:** progreso claro y certificado al completar cada nivel.

## 2. MVP (Producto Mínimo Viable)

**Incluye**
| # | Funcionalidad | HU |
|---|---|---|
| 1 | Pantalla de bienvenida con saludo, descripción breve (≤ 1000 palabras) y 2 opciones | HU-01, HU-03 |
| 2 | Introducción a la IA en secciones cortas | HU-02 |
| 3 | Catálogo de laboratorios por nivel (Nivel 1 con 3 laboratorios habilitados) | HU-04 |
| 4 | Laboratorio = video provisto por el PO + examen basado en ese video | HU-05, HU-07, HU-08 |
| 5 | Progreso guardado en el navegador | HU-06 |
| 6 | Certificado PDF descargable al completar un nivel | HU-09, HU-10 |
| 7 | Opción "Quiero más laboratorios" y desbloqueo del nivel siguiente | HU-11 |
| 8 | Proceso del equipo para crear laboratorios nuevos a partir de un video, sin tocar código | HU-12 |
| 9 | Accesibilidad básica y diseño adaptable a celular | HU-13 |

**Queda fuera del MVP** (ver backlog, prioridad *Could*): cuentas de usuario, generación automática de exámenes con IA dentro de la app, verificación pública de certificados, panel de administración, publicación en internet (se hace solo si el PO la aprueba).

**Cómo se interpreta "se generarán nuevos laboratorios" en el MVP:** el usuario pide más laboratorios desde la app; el equipo (con el agente Contenidista) genera nuevos laboratorios a partir de los videos que entrega el PO y los agrega al catálogo como contenido (sin programar). La generación automática con IA en tiempo real queda como evolución post-MVP (HU-15). → *Decisión a confirmar por el PO (D-01).*

## 3. Tecnología propuesta

| Capa | Elección | Por qué |
|---|---|---|
| Interfaz | **React 18 + TypeScript (strict) + Vite** | El producto es **solo web**: Vite es simple, rápido y genera archivos estáticos. React y TypeScript ya son el idioma del equipo (vienen de Expo/React Native), así que no hay curva de aprendizaje. |
| Navegación | **React Router** | Estándar, liviano, URLs claras por pantalla (`/`, `/introduccion`, `/laboratorios/:id`). |
| Estilos | **CSS Modules + variables CSS** | Sin dependencias pesadas; fácil de mantener un sistema de diseño simple y accesible. |
| Contenido | **Archivos JSON/Markdown en el repositorio** (`content/`) | Agregar un laboratorio = agregar un archivo. Sin base de datos ni costos en el MVP. Validado con un esquema (Zod). |
| Videos | ~~Archivos MP4 locales~~ → **YouTube Shorts incrustados** (actualizado 2026-11-19, D-03 rev.) | Los videos del PO ya están en YouTube; la app los muestra con el reproductor de YouTube y detecta cuándo terminan. Requiere conexión a internet. |
| Progreso | **localStorage del navegador** | No requiere cuentas ni servidor. Limitación: el progreso queda en ese navegador/dispositivo. |
| Certificado | **jsPDF** (generación en el navegador) | El PDF se arma en la PC del usuario, sin servidor. Incluye nombre, nivel, fecha y código único. |
| Tests | **Vitest + React Testing Library** (unitarios) y **Playwright** (punta a punta en navegador) | Equivalentes web de Jest/RNTL y Maestro; Playwright prueba la app real en Chrome/Edge y saca capturas para la documentación. |
| Ejecución local | **`iniciar_app.bat`** (doble clic) | Instala dependencias si faltan, compila y abre la app en el navegador. Es el "archivo de ejecución" de cada sprint. Requiere Node.js (ya instalado: v26). |
| Versionado | **Git local** (repo en esta carpeta); GitHub opcional | Un commit (con tag `sprint-NN`) por sprint aprobado. Push solo con tu autorización. |
| Publicación (opcional) | **Netlify** (plan gratuito) | Sitio estático, ya previsto en el stack del equipo. Solo con aprobación explícita. |
| Post-MVP | **Supabase** (cuentas, progreso en la nube) y **Claude API** vía función de servidor (generar exámenes) | Se agrega cuando el producto lo necesite; la clave de API nunca va en el navegador. |

**¿Por qué no Expo/React Native (stack habitual del equipo)?** Porque el pedido es una app web. Expo Web agrega una capa innecesaria, tests más complejos (Maestro no prueba web) y menor control de accesibilidad web. Si en el futuro se quiere app de celular, la lógica y el contenido (JSON) se reutilizan.

## 4. Plan de sprints del MVP

Los sprints **no tienen duración fija**: cada uno termina cuando el PO lo aprueba. Cada sprint entrega algo que se puede probar con doble clic en `iniciar_app.bat`.

| Sprint | Objetivo | HU | Entregable que vas a poder probar | Lo que necesito de vos |
|---|---|---|---|---|
| **1** | Base del proyecto + bienvenida + introducción | HU-01, HU-02, HU-03 | Abrís la app, ves la bienvenida, elegís "Introducción a la IA", la leés y volvés al inicio. "Laboratorios" muestra "próximamente". | Aprobar el texto de bienvenida e introducción (lo redacta el Contenidista). |
| **2** | Laboratorios y videos | HU-04, HU-05, HU-06 | Ves el Nivel 1 con 3 laboratorios, abrís uno, mirás el video y el progreso queda guardado al cerrar y volver a abrir. | Los **3 videos** y, de ser posible, su **transcripción o resumen** (ver D-04). |
| **3** | Exámenes | HU-07, HU-08 | Rendís el examen de cada laboratorio, ves tu nota, qué respondiste mal y por qué, y podés reintentar. | Revisar y aprobar las preguntas de los 3 exámenes. |
| **4** | Niveles y certificado | HU-09, HU-10, HU-11 | Aprobás los 3 laboratorios, completás el Nivel 1, ingresás tu nombre y descargás el certificado PDF. Probás "Quiero más laboratorios". | Aprobar el diseño y el texto del certificado (logo/firma si querés). |
| **5** | Cierre del MVP: contenido nuevo, accesibilidad y publicación opcional | HU-12, HU-13, (HU-14) | Agregamos juntos un laboratorio nuevo desde un video sin tocar código; revisión de accesibilidad y celular. Opcional: link público en Netlify. | Un 4.º video (para probar HU-12). Decidir si se publica en internet. |

Después del MVP: HU-15 a HU-18 (ver `docs/backlog.md`), se planifican con el mismo esquema.

## 5. Equipo y responsabilidades

Equipo base: `C:\Users\norbe\proyectos\equipo_proyectos\.claude\agents\` (copia adaptada a web en `.claude\agents\` de este proyecto).

| Rol | Quién | Tareas en este proyecto | Entregables del sprint a su cargo |
|---|---|---|---|
| **Product Owner** | Norberto | Prioriza el backlog, aprueba la planificación, prueba la app (review) y aprueba el sprint. | — |
| **Scrum Master / Director** | Claude Code (sesión principal) | Propone cada sprint, coordina y delega, controla calidad, mantiene `docs/estado.md`, hace los commits, avisa al PO y registra la retrospectiva. | 1. Definición del Sprint · 7. Commit en Git · Retrospectiva |
| **Funcional** | `funcional` | Refina HU y criterios de aceptación de cada sprint. | 2. Documentación de las HU desarrolladas |
| **UX/UI** | `ux-ui` (ajustado a **web responsive**) | Pantallas, flujos, sistema de diseño, accesibilidad. | Aportes al doc. 4 (capturas y recorrido) |
| **Arquitecta** | `arquitecta` | Estructura del proyecto, formato del contenido (JSON), ADR. | `docs/arquitectura.md` (punto de control antes del Sprint 1 de código) |
| **Dev Web** | **NUEVO** `dev-web` (reemplaza a `dev-mobile` en este proyecto) | Programa la app React/Vite y sus tests unitarios; corrige bugs. | Código + tests unitarios |
| **Contenidista pedagógico** | **NUEVO** `contenidista` | Redacta bienvenida, introducción, preguntas de examen basadas en cada video, textos del certificado y el manual de uso en lenguaje simple. | 4. Documento de Capacitación y uso; contenido de laboratorios |
| **Tester** | `tester` (ajustado a **Vitest + Playwright**) | Plan de pruebas desde los criterios de aceptación, tests automáticos y manuales, reporte de bugs. | 3. Plan de Pruebas · 6. Documento de tests realizados |
| **DevOps/Release** | `devops-release` (ajustado a **web**) | `iniciar_app.bat`, scripts de build, CI opcional, Netlify (solo con aprobación). | 5. Archivo de ejecución de la app |
| Dev Backend | `dev-backend` | **No participa en el MVP.** Entra post-MVP (Supabase, función para Claude API). | — |
| Dev Mobile | `dev-mobile` | **No participa** (el producto es web). | — |

### Roles que faltan
1. **Dev Web** — el equipo tiene desarrolladora *mobile* (Expo). Para una app web conviene un agente propio con stack, tests y reglas web.
2. **Contenidista pedagógico** — es el corazón del producto: textos para no técnicos, exámenes fieles al video y manual de uso. Ningún agente actual cubre redacción didáctica.

El paso a paso para crearlos está en **`docs/equipo/nuevos-agentes.md`**.

## 6. Ceremonias (simplificadas)

| Ceremonia | Cómo se hace | Registro |
|---|---|---|
| **Planificación** | El Director propone el sprint (`01-definicion-sprint.md`) → el PO aprueba o pide cambios. Recién ahí se empieza. | `docs/sprints/sprint-NN/01-definicion-sprint.md` |
| **Daily** | No se hace. | — |
| **Review** | El PO prueba la app con `iniciar_app.bat` siguiendo el doc. 4 y revisa los documentos. | Resultado en `00-entrega.md` (Aprobado / Rechazado + observaciones) |
| **Retrospectiva** | Nota corta: qué salió bien, qué ajustar, acción concreta para el próximo sprint. | `docs/sprints/sprint-NN/07-retrospectiva.md` |

## 7. Entregables de cada sprint

Carpeta: `docs/sprints/sprint-NN/` (plantillas en `docs/sprints/_plantillas/`).

| # | Entregable | Archivo | Responsable |
|---|---|---|---|
| 0 | Aviso de entrega (qué se hizo, cómo probar, checklist) | `00-entrega.md` | Director |
| 1 | Definición del Sprint | `01-definicion-sprint.md` | Director |
| 2 | Documentación de las HU desarrolladas | `02-historias-desarrolladas.md` | Funcional |
| 3 | Plan de Pruebas | `03-plan-de-pruebas.md` | Tester |
| 4 | Capacitación y uso de la aplicación | `04-capacitacion-y-uso.md` | Contenidista + UX/UI |
| 5 | Archivo de ejecución de la app web | `iniciar_app.bat` (raíz del proyecto) | DevOps/Release |
| 6 | Tests realizados (resultados y evidencias) | `06-tests-realizados.md` | Tester |
| 7 | Commit en Git (tag `sprint-NN`) | historial de Git | Director |
| — | Retrospectiva | `07-retrospectiva.md` | Director (con tu opinión) |

**Regla de aprobación:** el sprint se aprueba solo si **todos** los documentos están completos y correctos **y** lo desarrollado funciona. Si algo falla, el sprint sigue abierto: se corrige y se vuelve a entregar.

## 8. Definición de Terminado (DoD)

Una **historia** está terminada cuando:
- [ ] Cumple **todos** sus criterios de aceptación (HU-XX-CAn).
- [ ] Tiene tests unitarios y, si es un flujo de usuario, un test punta a punta (Playwright) — todos en verde.
- [ ] Se probó manualmente en Chrome o Edge de escritorio y en vista de celular (ancho 375 px).
- [ ] Cumple accesibilidad básica: textos ≥ 16 px, contraste AA, se puede usar con teclado, imágenes/videos con texto alternativo o subtítulos cuando existan.
- [ ] Los textos visibles están en español simple, revisados por el Contenidista (sin jerga sin explicar).
- [ ] Compila sin errores ni advertencias de TypeScript (`strict`) y sin errores en la consola del navegador.
- [ ] No hay claves ni datos sensibles en el código.

Un **sprint** está terminado cuando:
- [ ] Todas sus historias cumplen la DoD de historia.
- [ ] Están los entregables 0 a 6 completos en `docs/sprints/sprint-NN/`.
- [ ] `iniciar_app.bat` levanta la app desde cero en una PC con Node.js instalado.
- [ ] `docs/backlog.md` y `docs/estado.md` actualizados.
- [ ] El **PO aprobó** la review.
- [ ] Commit en Git con mensaje en español y tag `sprint-NN`; retrospectiva registrada.

## 9. Aviso de cierre de sprint (propuesta)

Cuando un sprint esté listo para revisión, el Director te avisa por **tres vías** a la vez:
1. **Mensaje en la sesión de Claude Code** con: qué se hizo, cómo probarlo (3–5 pasos) y links a los entregables.
2. **Notificación de escritorio de Windows** ("Sprint N listo para revisión") para que te enteres aunque no estés mirando la terminal.
3. **Archivo `docs/sprints/sprint-NN/00-entrega.md`** con estado `LISTO PARA REVISIÓN`, el checklist de entregables y un espacio para tu veredicto. Así el aviso queda guardado entre sesiones.

(Si más adelante preferís email o WhatsApp, se puede agregar con una integración; no hace falta para arrancar.)

## 10. Memoria entre sesiones

| Archivo | Para qué |
|---|---|
| `docs/estado.md` | Punto de retome: sprint actual, qué está hecho, en curso, pendiente y próximos pasos. **Lo primero que se lee en cada sesión.** |
| `docs/backlog.md` | Product Backlog vivo: HU, prioridades, estado y sprint asignado. |
| `docs/proyecto.md` | Este documento (visión, alcance, reglas). |
| `docs/sprints/sprint-NN/` | Todo lo de cada sprint, incluida la retrospectiva. |
| `docs/decisiones.md` *(se crea en Sprint 1)* | Decisiones del PO con fecha. |

## 11. Decisiones pendientes del PO

| ID | Pregunta | Propuesta del Director |
|---|---|---|
| D-01 | ¿"Generar nuevos laboratorios" es un proceso del equipo (vos das el video, nosotros armamos el lab) o la app debe generarlos sola con IA? | MVP: proceso del equipo (HU-12). App con IA: post-MVP (HU-15). |
| D-02 | ¿Cómo se arman los niveles? | **Nivel 1 = los 3 laboratorios iniciales** → 1 certificado. Los labs nuevos forman el Nivel 2, 3… (3 labs por nivel). |
| D-03 | ¿Dónde viven los videos? | MP4 en la carpeta del proyecto para el MVP; YouTube no listado si se publica en internet. |
| D-04 | ¿Podés darme la transcripción o un resumen de cada video? | Necesario: los agentes no pueden "ver" un video. Con transcripción (o subtítulos .srt) las preguntas salen fieles al contenido. |
| D-05 | Nota mínima para aprobar un examen | 70 %, reintentos ilimitados, 5 a 8 preguntas de opción múltiple. |
| D-06 | ¿El examen se habilita solo después de ver el video completo? | Sí, se habilita al llegar al final del video. |
| D-07 | Nombre de la app y logo para el certificado | "EnseñaIA" provisorio; logo opcional. |
| D-08 | ¿Se agregan los 2 agentes nuevos (Dev Web y Contenidista)? | Sí (ver `docs/equipo/nuevos-agentes.md`). |

## 12. Próximo paso

Con tu aprobación de este documento (y respuestas a D-01 … D-08), el Director:
1. Instala el equipo en este proyecto y crea los 2 agentes nuevos.
2. Inicializa Git y crea el `CLAUDE.md` del proyecto (stack web).
3. Presenta la **Definición del Sprint 1** para tu aprobación.
