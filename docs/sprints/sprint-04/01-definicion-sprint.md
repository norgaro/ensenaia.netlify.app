# Sprint 04 — Definición

**Estado:** APROBADO POR EL PO (2026-11-20) — logo de la página (D-17), sin firma, emitido por EnseñaIA (D-18)

## Objetivo del sprint
Al aprobar los 3 laboratorios del Nivel 1, el nivel figura como «Completado», tocás «Obtener mi certificado», escribís tu nombre y apellido, ves cómo va a quedar y descargás un certificado en PDF con tu nombre, el nivel, los laboratorios aprobados, la fecha y un código único. Más adelante lo podés volver a descargar igual.

## Historias incluidas
| ID | Historia | Prioridad |
|---|---|---|
| HU-09 | Completar un nivel: «Completado» en el catálogo y botón «Obtener mi certificado» (la felicitación ya existe desde el Sprint 3) | Must |
| HU-10 | Descargar mi certificado (P7, `/niveles/:nivel/certificado`, PDF con jsPDF en el navegador) | Must |

Reglas ya aprobadas que se aplican:
- El certificado se arma en el navegador, sin servidor ni internet (arquitectura §7, ADR-09).
- Nombre y apellido obligatorios, hasta 40 caracteres cada uno; acentos y ñ se ven bien en el PDF.
- El código se genera una sola vez y no cambia; la fecha es la de la primera emisión. Volver a descargar da el mismo certificado. Se puede corregir el nombre («Cambiar mi nombre») sin que cambie el código (ux.md §9.1).
- Un nivel no completado no permite certificado: la dirección lleva al catálogo con aviso (HU-10-CA5).
- «Reiniciar mi progreso» borra también los datos del certificado (D-13).
- HU-11 queda descartada: para seguir, solo «Activar» (D-15, D-16).

## Fuera de este sprint
- Verificar la validez de un certificado por internet (HU-17, post-MVP).
- Planes pagos detrás de «Activar» (sigue «Próximamente»).
- Calidad general y proceso para agregar un 4.º laboratorio (Sprint 5).

## Tareas y responsables
| # | Tarea | Agente |
|---|---|---|
| 0 | Cruzar ids, rutas y claves (P7, `certificado.json`, progreso `certificados`) | Director |
| 1 | Refinar HU-09/HU-10 (solo criterios alcanzables); `02-historias-desarrolladas.md` | Funcional |
| 2 | Textos del certificado (`content/certificado.json`: PDF y formulario) y de P7 / catálogo en `interfaz.json`; documento legible con el texto del certificado para el PO | Contenidista |
| 3 | Diseño del PDF (composición A4 horizontal, jerarquía, colores del sistema de diseño) si `ux.md` §9.1 no alcanza | UX/UI |
| 4 | Programar P7, formulario, vista previa, PDF (fuente con acentos incrustada), código único, nombre de archivo, «Completado» y «Obtener mi certificado» en el catálogo; tests unitarios | Dev Web |
| 5 | Plan de pruebas, e2e (puerto 4174; descarga del PDF y lectura de su texto), axe, capturas, `06-tests-realizados.md` | Tester |
| 6 | Revisar scripts y ejecutar el `.bat` real | DevOps/Release |
| 7 | Manual de uso del sprint | Contenidista |
| 8 | Control de calidad (incluye abrir un PDF real), `00-entrega.md` y aviso al PO | Director |

Orden: 0 → 1, 2 y 3 en paralelo → **el PO revisa el texto del certificado** (mientras la Dev Web programa) → 4 → 5 (hasta 3 vueltas) → 6 y 7 → 8.

## Insumos / decisiones del PO
- **Logo (D-07):** propuesta del Director: **sin logo aparte**; el certificado usa el nombre «EnseñaIA» con el mismo símbolo ✦ de la app. Si tenés un logo, pasalo como imagen (PNG o SVG).
- **Firma:** propuesta: sin firma ni nombre de responsable (el certificado lo emite «EnseñaIA»). Si querés que figure un nombre o cargo, decilo.
- Revisar el texto del certificado en el documento de la Contenidista.

## Riesgos / supuestos
- Se agrega la librería jsPDF y una fuente gratuita con acentos (se descarga una sola vez con internet al instalar).
- El certificado no tiene validez oficial ni se puede verificar en línea en el MVP; el código sirve como referencia.
- Las pruebas automáticas leen el texto del PDF; cómo se ve impreso lo confirmás vos en la review.

## Cómo lo vas a probar en la review
1. Con los 3 laboratorios aprobados, en «Laboratorios» el Nivel 1 dice «Completado» y aparece «Obtener mi certificado».
2. Escribí nombre y apellido (probá con acentos y ñ) → ves la vista previa → «Descargar».
3. Abrí el PDF: tu nombre, «Nivel 1», los 3 laboratorios, la fecha y el código.
4. Cerrá la app, volvé a abrirla → el certificado se descarga igual (mismo código). Probá «Cambiar mi nombre».
5. Escribí `http://localhost:4173/niveles/2/certificado` → te lleva al catálogo con aviso.

## Identificadores fijados por el Director (tarea 0)
- Ruta P7: `/niveles/:nivel/certificado` (`:nivel` numérico; inexistente → P8; no completado → `/laboratorios` con aviso). Arquitectura §3 y §7.
- Contenido: `content/certificado.json` (esquema `Certificado` de arquitectura §4.2: `pdf`, `formulario`, `nombreArchivo`; `logo` no se usa como archivo: el logo es el ícono ✦ de la app, D-17). Textos de P7 fuera del PDF y del catálogo («Completado», «Obtener mi certificado»): `interfaz.json` secciones `nivel` y `laboratorios`.
- Progreso: `certificados[nivel] = { nombre, apellido, codigo, emitidoEn }` del modelo v1 (§6.1), sin cambio de versión.
- Código `EIA-N{nivel}-XXXX-XXXX` (§7.2). Archivo `Certificado-EnsenaIA-Nivel{nivel}-{nombre}-{apellido}.pdf`.
- Lógica en `src/features/certificate/` (§7.1). Fuente OFL incrustada (§7.3).
- Documento para el PO: `content/borradores/sprint-04-certificado.md`.
