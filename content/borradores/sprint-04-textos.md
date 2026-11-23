# Textos del Sprint 4 — BORRADOR

> **Estado:** BORRADOR de la Contenidista, 2026-11-20. Pendiente de revisión del Director y **aprobación del PO** (documento legible: `content/borradores/sprint-04-certificado.md`).
> **Historias:** HU-09 (completar un nivel), HU-10 (descargar el certificado).
> **Archivos:** `content/certificado.json` (nuevo) y `content/interfaz.json` (claves nuevas: `comun.tituloPagina.certificado`, `laboratorios.nivelCompletado`, `laboratorios.botonCertificado`, sección `nivel`).

## Cómo leer este borrador
- Cada fila es una **clave** del JSON con su texto. Lo que está entre llaves es un **dato que completa la app**; cada plantilla usa todas sus variables y solo esas.
- Las «Nota:» son para el equipo, no se muestran.

Nota para la Dev Web: el esquema `Certificado` de arquitectura §4.2 deja `formulario` sin detallar; abajo está la forma propuesta. Hay que agregarlo a `src/content/schemas.ts` (y las claves nuevas de `interfaz.json`, que es estricto) para que `npm run validate:content` pase. **No hay campo `logo`** (D-17): el logo es el ícono ✦ `sparkle` + `comun.nombreApp`.

---

## 1. `certificado.json` → `pdf` (texto dentro del PDF)

| Clave | Texto | Variables |
|---|---|---|
| `pdf.titulo` | Certificado de aprobación | — |
| `pdf.otorgadoA` | Se otorga a | — |
| `pdf.motivo` | por haber completado el Nivel {nivel} de la capacitación en inteligencia artificial de EnseñaIA. | `{nivel}` = número del nivel (1) |
| `pdf.laboratoriosTitulo` | Laboratorios aprobados | — (debajo, la lista de `titulo` de cada laboratorio del nivel, en orden) |
| `pdf.fecha` | Fecha de emisión: {fecha} | `{fecha}` = `emitidoEn` en palabras, `es-AR` `dateStyle: 'long'` («20 de noviembre de 2026») |
| `pdf.codigo` | Código del certificado: {codigo} | `{codigo}` = `EIA-N1-XXXX-XXXX` |
| `pdf.pie` | Este certificado lo emite EnseñaIA, la app para aprender inteligencia artificial paso a paso. | — |

Nota: la marca de arriba («✦ EnseñaIA») sale de `comun.nombreApp` + ícono; no se agregó clave propia. Si la Dev Web prefiere que el certificado sea autosuficiente, se puede sumar `pdf.marca: "EnseñaIA"`. El nombre completo (`{nombre} {apellido}`) se arma en el código, sin plantilla.

## 2. `certificado.json` → `formulario` (pantalla P7)

| Clave | Texto | Variables |
|---|---|---|
| `formulario.titulo` | Tu certificado | — |
| `formulario.intro` | Escribí tu nombre y tu apellido tal como querés que aparezcan en el certificado. | — |
| `formulario.nombre.etiqueta` | Nombre | — |
| `formulario.apellido.etiqueta` | Apellido | — |
| `formulario.ayudaCampos` | Podés usar acentos, la ñ, espacios, guiones (-) y apóstrofo ('). Hasta 40 letras en cada uno. | — |
| `formulario.limiteAlcanzado` | Llegaste al máximo de 40 letras. | — (bajo el campo que llegó a 40) |
| `formulario.privacidad` | Tu nombre se guarda solo en este navegador, para que puedas volver a descargar el certificado. | — |
| `formulario.ayudaDescargar` | Escribí tu nombre y apellido para seguir. | — (botón con `aria-disabled`) |
| `formulario.errores.resumen` | Revisá los datos marcados para poder descargar el certificado. | — (`role="alert"`) |
| `formulario.errores.nombreVacio` | Falta tu nombre. | — |
| `formulario.errores.apellidoVacio` | Falta tu apellido. | — |
| `formulario.errores.nombreLargo` | El nombre puede tener hasta 40 letras. Acortalo un poco. | — |
| `formulario.errores.apellidoLargo` | El apellido puede tener hasta 40 letras. Acortalo un poco. | — |
| `formulario.errores.nombreCaracteres` | El nombre solo puede tener letras, espacios, guiones (-) y apóstrofo ('). Sacá los números u otros signos. | — |
| `formulario.errores.apellidoCaracteres` | El apellido solo puede tener letras, espacios, guiones (-) y apóstrofo ('). Sacá los números u otros signos. | — |
| `formulario.vistaPrevia.titulo` | Así va a quedar: | — |
| `formulario.vistaPrevia.nombreDeEjemplo` | Tu nombre y apellido | — (en la vista previa, mientras los campos están vacíos) |
| `formulario.vistaPrevia.seIncluye` | Se va a incluir: tu nombre, el nivel, los {total} laboratorios aprobados, la fecha y un código único. | `{total}` = cantidad de laboratorios del nivel |
| `formulario.botones.descargar` | Descargar mi certificado | — |
| `formulario.botones.descargarDeNuevo` | Descargar de nuevo | — |
| `formulario.botones.cambiarNombre` | Cambiar mi nombre | — |
| `formulario.botones.cancelarCambio` | Dejar el nombre como estaba | — |
| `formulario.botones.reintentar` | Probar de nuevo | — (aviso de error) |
| `formulario.cambiarNombreAyuda` | Si cambiás el nombre, el código y la fecha del certificado siguen siendo los mismos. | — |
| `formulario.estados.preparando` | Preparando tu certificado… | — (`aria-busy`) |
| `formulario.estados.exito` | Listo. Tu certificado se descargó. Si no lo ves, buscalo en la carpeta Descargas. | — |
| `formulario.estados.codigo` | Código de tu certificado: {codigo} | `{codigo}` |
| `formulario.estados.yaEmitido` | Ya tenés tu certificado del Nivel {nivel}, emitido el {fecha}. Lo podés descargar de nuevo cuando quieras. | `{nivel}`, `{fecha}` (en palabras) |
| `formulario.estados.error` | No pudimos crear el certificado. Probá de nuevo. | — |

Nota: los mensajes de validación siguen arquitectura §7.3 (letras con tildes y ñ, espacios, apóstrofo y guion; máx. 40). Se valida después de quitar espacios al principio y al final.

## 3. `certificado.json` → `nombreArchivo`

| Clave | Texto | Variables |
|---|---|---|
| `nombreArchivo` | Certificado-EnsenaIA-Nivel{nivel}-{nombre}-{apellido} | `{nivel}`, `{nombre}`, `{apellido}` (limpiados según arquitectura §7.1; la app agrega `.pdf`) |

Ejemplo: «Ñandú» / «Peña Güemes» → `Certificado-EnsenaIA-Nivel1-Nandu-Pena-Guemes.pdf`.

## 4. `interfaz.json` (claves nuevas)

| Clave | Texto | Dónde | Variables |
|---|---|---|---|
| `comun.tituloPagina.certificado` | Certificado del Nivel {nivel} — EnseñaIA | Pestaña de P7 | `{nivel}` |
| `laboratorios.nivelCompletado` | Completado | Insignia del encabezado del nivel en P3 (HU-09-CA3) | — |
| `laboratorios.botonCertificado` | Obtener mi certificado | Botón del nivel completado en P3 (HU-09-CA2) → `/niveles/:nivel/certificado` | — |
| `nivel.volver` | Volver a los laboratorios | Enlace arriba de P7 | — |
| `nivel.felicitacion.titulo` | ¡Completaste el Nivel {nivel}! | Aviso de éxito de P7 (HU-09-CA1) | `{nivel}` |
| `nivel.felicitacion.texto` | Aprobaste todos los laboratorios de este nivel: | Antes de la lista | — |
| `nivel.felicitacion.notaLaboratorio` | Mejor nota: {nota} % | Junto a cada laboratorio | `{nota}` |
| `nivel.avisoNoCompletado` | Todavía no completaste el Nivel {nivel}. El certificado se obtiene cuando aprobás todos sus laboratorios. | Aviso en P3 tras la redirección (HU-10-CA5) | `{nivel}` |

Nota: el aviso `nivelDisponible` («¡Completaste el Nivel 1! Ya podés activar el siguiente nivel.») y el diálogo de reinicio (ya menciona el certificado, D-13) no cambian.

## 5. Propuesta pendiente de aprobación (NO aplicada)

`resultado.nivelCompleto` hoy: «¡Felicitaciones! Aprobaste todos los laboratorios del Nivel {nivel}. En la lista de laboratorios ya podés activar el siguiente nivel.»

Propuesta: «¡Felicitaciones! Aprobaste todos los laboratorios del Nivel {nivel}. Ya podés descargar tu certificado y activar el siguiente nivel.» + clave nueva `resultado.botonCertificado`: «Obtener mi certificado» (botón en P6 cuando se completa el nivel). Requiere OK del PO y cambio de esquema/pantalla de la Dev Web.

## Cambios del Director (2026-11-20)
- `resultado.nivelCompleto` → «¡Felicitaciones! Aprobaste todos los laboratorios del Nivel {nivel}. Ya podés descargar tu certificado y activar el siguiente nivel.» (propuesta aplicada; HU-09-CA1).
- Nueva `resultado.botonCertificado` = «Obtener mi certificado» (botón en P6 al completar el nivel).

## Agregados 2026-11-23

Textos para la vista previa de P7 y el catálogo (ux.md §9.1.2 y §9.1.4). Pendientes de aprobación del PO.

| Clave | Texto | Dónde |
|---|---|---|
| `certificado.json` → `formulario.vistaPrevia.verMasGrande` | Ver más grande | Botón secundario bajo la vista previa (solo celular y tablet); abre el diálogo |
| `certificado.json` → `formulario.vistaPrevia.cerrar` | Cerrar | Botón del diálogo de vista ampliada |
| `certificado.json` → `formulario.vistaPrevia.ampliadaEtiqueta` | Vista ampliada del certificado | Etiqueta (para lectores de pantalla) del área con desplazamiento dentro del diálogo; también sirve de título del diálogo |
| `certificado.json` → `formulario.vistaPrevia.notaReducida` | Es una vista achicada. El certificado que descargues se ve completo y más grande. | Nota debajo de la vista previa |
| `interfaz.json` → `laboratorios.botonVerCertificado` | Ver mi certificado | Botón del nivel completado en P3 cuando el certificado ya se descargó |

Cambio de redacción:

| Clave | Antes | Ahora |
|---|---|---|
| `certificado.json` → `formulario.estados.noSeGuardo` | Tu certificado se descargó, pero no pudimos guardarlo en este navegador. Guardá bien el archivo: si lo volvés a pedir, va a tener otro código. | Tu certificado se descargó, pero este navegador no pudo recordarlo. Guardá bien el archivo: si cerrás la página y lo volvés a pedir, va a tener otro código. |

Motivo: «guardarlo» se confundía con el archivo, que sí se guardó en la computadora; «recordarlo» explica qué falló. Se suma «otra fecha» porque al volver a descargar también cambia la fecha de emisión.

Nota: «Se asigna al descargar» (lugar del código en la vista previa antes de la primera descarga, ux.md §9.1.2) **no tiene clave en el esquema** y no se agregó, porque `vistaPrevia` es estricto y la validación fallaría. Texto propuesto: «Se asigna al descargar». Clave sugerida: `formulario.vistaPrevia.codigoPendiente`. Requiere que la Dev Web la sume al esquema.
