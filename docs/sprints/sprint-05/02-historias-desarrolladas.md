# Sprint 05 — Historias de usuario desarrolladas

**Estado del documento:** cierre de desarrollo (2026-11-23). «Cumple» y «Qué se construyó» completados según `06-tests-realizados.md` (Tester, vuelta 1: 0 bugs) y lo verificado por el PO a mano.
**Alcance:** solo lo aprobado en D-23. HU-12, HU-14 y lo demás quedó fuera del proyecto.
**Criterios completos:** `docs/backlog.md` (HU-13 y HU-19). Aquí se resumen para seguir el cumplimiento.

Leyenda de «Cumple»: Pendiente · Sí · Parcial · No.

---

## HU-13 · Accesibilidad y uso en celular (revisión general)
- **Historia:** Como usuario (incluidas personas mayores o con baja visión), quiero una app fácil de leer y usar, para no quedar afuera.
- **Criterios de aceptación y estado:**
  | CA | Descripción | Cumple |
  |---|---|---|
  | HU-13-CA1 | Texto base ≥ 16 px y todas las pantallas usables con zoom 200 % (sin scroll horizontal, sin cortes) | Parcial |
  | HU-13-CA2 | Contraste AA en todos los estados (axe `color-contrast` sin violaciones) | Sí |
  | HU-13-CA3 | Áreas táctiles ≥ 44 × 44 px en 375 px (opciones del examen ≥ 56 px) | Sí |
  | HU-13-CA4 | Todo usable solo con teclado; foco visible y ordenado; diálogos D1/D2 sin trampa de foco | Sí |
  | HU-13-CA5 | axe (WCAG 2.1 A y AA) sin violaciones críticas ni serias en todas las pantallas y diálogos, a 375 px y con zoom 200 % | Sí |
  | HU-13-CA6 | Lectores de pantalla: un `h1`, jerarquía, regiones, textos alternativos, etiquetas, anuncios de estado | Parcial |
  | HU-13-CA7 | Celular 375 px y 320 px sin scroll horizontal; barra inferior no tapa contenido; escritorio conserva su disposición | Sí |
  | HU-13-CA8 | OBS-S4-03: al entrar escribiendo la dirección o recargando, el foco va al `h1` en todas las pantallas | Sí |
  | HU-13-CA9 | Sin regresiones: la suite de Sprints 1 a 4 sigue verde | Sí |
  | HU-13-CA10 | OBS-S4-01: el aviso «Todavía no completaste el Nivel N» reaparece al recargar (F5) el catálogo | Sí |
  | HU-13-CA11 | OBS-S4-04: el test HU-07-CA4 tiene más tiempo y no falla con la PC cargada | Sí |
  | HU-13-CA12 | OBS-S4-05: en celular, la hoja ampliada del certificado sin blanco de más arriba y abajo | Sí |
  | HU-13-CA13 | OBS-S4-06: vista ampliada sin los textos visibles de arriba (quedan para lectores de pantalla) y «Cerrar» abajo a la derecha | Sí |
- **Qué se construyó:** Se revisó toda la app para que se lea y se use mejor en celular, con zoom y solo con teclado: textos de al menos 16 px, buen contraste, botones táctiles grandes, foco visible y diálogos que no atrapan el teclado. El control automático de accesibilidad (axe) no encontró ninguna violación en todas las pantallas y diálogos. También se arreglaron las cinco observaciones del Sprint 4: el foco va al título al entrar o recargar, la hoja ampliada del certificado se ve sin blancos de más en celular, la vista ampliada tiene el botón «Cerrar» abajo a la derecha y sin textos repetidos a la vista, y se dio más tiempo a una prueba que fallaba con la PC cargada.
- **Decisiones tomadas durante el sprint:**
  - Las observaciones OBS-S4-01/03/04/05/06 se agrupan en HU-13 como criterios de ajuste (CA8 y CA10 a CA13), por ser pulido y accesibilidad.
  - «Todas las pantallas» incluye P1 a P9 y los diálogos D1 y D2, más la vista ampliada del certificado.
  - Meta de axe: 0 violaciones críticas y serias; las moderadas o menores que queden se justifican en el plan de pruebas.
- **Limitaciones conocidas:**
  - La evaluación con lectores de pantalla reales (NVDA, TalkBack) no se automatiza: axe detecta una parte de los problemas, el resto es revisión manual del Tester.
  - HU-13-CA6 (Parcial): la estructura, las etiquetas y los avisos pasan las pruebas automáticas, pero no se probó con un lector de pantalla real (sin NVDA/TalkBack).
  - HU-13-CA1 (Parcial): el zoom 200 % pasa en pruebas automáticas y capturas; falta que el PO lo mire con Ctrl + + en su navegador.
  - El video de YouTube incrustado lo controla YouTube: su accesibilidad interna queda fuera del alcance de la app.

## HU-19 · Abrir y cerrar la app sin consola
- **Historia:** Como persona sin conocimientos técnicos, quiero abrir EnseñaIA con doble clic en un ícono del escritorio y cerrarla desde un ícono junto al reloj, sin ver ventanas negras, para usarla como cualquier otro programa.
- **Criterios de aceptación y estado:**
  | CA | Descripción | Cumple |
  |---|---|---|
  | HU-19-CA1 | Acceso directo «EnseñaIA» en el escritorio, con ícono propio, fácil de recrear | Sí |
  | HU-19-CA2 | Doble clic abre la app en el navegador sin ninguna ventana de consola | Sí |
  | HU-19-CA3 | Ícono junto al reloj con menú «Abrir EnseñaIA» / «Cerrar EnseñaIA» | Sí |
  | HU-19-CA4 | «Cerrar EnseñaIA» detiene la app, libera el puerto, quita el ícono y no deja procesos | Sí |
  | HU-19-CA5 | Con la app ya abierta, el doble clic solo abre el navegador (sin error de puerto, sin segunda copia) | Sí |
  | HU-19-CA6 | Primera instalación: aviso «Preparando EnseñaIA…»; no aparece en usos siguientes | Sí |
  | HU-19-CA7 | Fallas (falta Node.js, sin internet en la primera instalación, error al preparar, app que no arranca o puerto ocupado): ventanita en español con qué hacer | Sí |
  | HU-19-CA8 | `iniciar_app.bat` sigue funcionando como alternativa con consola y convive con el lanzador | Sí |
  | HU-19-CA9 | Funciona con la ruta real del proyecto (con ñ y tildes) y desde el escritorio del usuario | Sí |
  | HU-19-CA10 | Manual de uso: abrir, cerrar, aviso del antivirus y significado de cada aviso; sin permisos de administrador | Parcial |
- **Qué se construyó:** Un acceso directo «EnseñaIA» con ícono propio en el escritorio: con doble clic la app se abre en el navegador sin ventanas negras. Junto al reloj aparece un ícono con menú «Abrir EnseñaIA» / «Cerrar EnseñaIA»; al cerrar, la app se detiene del todo y libera el puerto. Si ya estaba abierta, el doble clic solo abre el navegador. La primera vez muestra «Preparando EnseñaIA…» y, si algo falla (falta Node.js, sin internet, error al preparar, la app no arranca o el puerto está ocupado), una ventanita en español dice qué hacer. `iniciar_app.bat` sigue disponible como alternativa. Funciona con la ruta con ñ y no pide permisos de administrador.
- **Decisiones tomadas durante el sprint:**
  - Se toma como base la propuesta de la definición del sprint; se agregaron los casos de puerto ocupado, ruta con ñ y ausencia de permisos de administrador, que se desprenden de ella.
  - Los textos de los avisos los redacta el Contenidista y los aprueba el PO.
- **Limitaciones conocidas:**
  - La primera instalación sigue necesitando internet.
  - Algunos antivirus pueden avisar la primera vez que se abre un acceso directo que ejecuta un script: se documenta cómo permitirlo.
  - HU-19-CA10 (Parcial): se comprobó que el lanzador no pide administrador, pero el aviso real del antivirus no se probó y el manual de uso (doc 04) falta que lo revise el Director.
  - Sin verificar en un equipo real: los globos junto al reloj con otra configuración y los flujos sin Node.js o sin internet (solo simulados con `-Simular`).

---

## Fuera de alcance (D-23)
HU-12 (laboratorios nuevos), HU-14 (Netlify), backend en Render, cuentas, APK y HU-15 a HU-18. No se trabajan en este sprint ni en el proyecto.

## Dudas del refinamiento (resueltas, D-24)
1. **OBS-S4-01:** el aviso **no** reaparece al recargar (F5), según la definición aprobada.
2. **Accesibilidad:** 0 violaciones críticas y serias con axe; las moderadas o menores se justifican en el plan de pruebas.
3. **«Cerrar EnseñaIA»:** cierra sin pedir confirmación (el progreso no se pierde).
4. **Puerto ocupado por otro programa:** se avisa con una ventanita en español; no se busca otro puerto.
