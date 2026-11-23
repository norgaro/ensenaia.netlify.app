// Esquemas Zod del contenido (fuente única de los tipos, docs/arquitectura.md §4.2).
// Los usan loadContent() al arrancar la app y scripts/validate-content.ts por consola.
// Solo sintaxis TS "borrable" (sin enum ni namespace): Node ejecuta el validador sin compilar.
import { z } from 'zod';
import {
  countWordsIn,
  findPlaceholders,
  hasBraces,
  hasUnbalancedBraces,
  hasValidBold,
} from './textRules.ts';

// Mensajes de Zod en español para los casos que no tienen mensaje propio.
z.config(z.locales.es());

/** Tope de palabras de la bienvenida (HU-01-CA2). */
export const MAX_WELCOME_WORDS = 1000;
/** Tope de palabras por sección de la introducción (≈ 3 min de lectura, HU-02-CA4). */
export const MAX_SECTION_WORDS = 450;
/** Largo máximo de un texto corto. */
export const MAX_SHORT_TEXT = 300;

const MSG_EMPTY = 'no puede estar vacío';
const MSG_NO_VARS = 'este texto no admite variables entre llaves { }';
const MSG_BOLD =
  'la negrita está mal escrita: cada ** de apertura necesita su ** de cierre, sin asteriscos sueltos ni negritas vacías';

/** Mensaje si falta el campo o no es texto. */
const textTypeError = (issue: { input?: unknown }) =>
  issue.input === undefined ? 'falta este texto' : 'debe ser un texto (entre comillas)';

const baseText = () => z.string({ error: textTypeError }).trim().min(1, { error: MSG_EMPTY });

/** Texto corto sin variables ni negrita. */
export const ShortText = baseText()
  .max(MAX_SHORT_TEXT, { error: `es demasiado largo (máximo ${MAX_SHORT_TEXT} caracteres)` })
  .refine((text) => !hasBraces(text), { error: MSG_NO_VARS })
  .refine((text) => !text.includes('*'), { error: 'este texto no admite negrita ni asteriscos' });

/** Texto que admite **negrita** (sin variables). */
export const RichText = baseText()
  .refine((text) => !hasBraces(text), { error: MSG_NO_VARS })
  .refine(hasValidBold, { error: MSG_BOLD });

/** Texto con variables: debe usar exactamente las variables indicadas, ni más ni menos. */
export const Template = (allowed: readonly string[]) =>
  baseText()
    .max(MAX_SHORT_TEXT, { error: `es demasiado largo (máximo ${MAX_SHORT_TEXT} caracteres)` })
    .superRefine((text, ctx) => {
      if (hasUnbalancedBraces(text)) {
        ctx.addIssue({ code: 'custom', message: 'hay una llave { o } sin cerrar' });
        return;
      }
      const used = new Set(findPlaceholders(text));
      for (const name of used) {
        if (!allowed.includes(name)) {
          ctx.addIssue({
            code: 'custom',
            message: `la variable {${name}} no existe acá (se pueden usar: ${allowed.map((v) => `{${v}}`).join(', ')})`,
          });
        }
      }
      for (const name of allowed) {
        if (!used.has(name)) {
          ctx.addIssue({ code: 'custom', message: `falta la variable {${name}}` });
        }
      }
    });

/** Identificador estable: minúsculas, números y guiones (p. ej. "que-es-la-ia"). */
export const Slug = z
  .string({ error: 'debe ser un texto' })
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, {
    error: 'el identificador solo puede tener minúsculas sin tilde, números y guiones (p. ej. "que-es-la-ia")',
  });

// Bloques de texto largo (ADR-05).
export const Block = z.discriminatedUnion(
  'tipo',
  [
    z.strictObject({ tipo: z.literal('parrafo'), texto: RichText }),
    z.strictObject({ tipo: z.literal('subtitulo'), texto: ShortText }),
    z.strictObject({ tipo: z.literal('lista'), items: z.array(RichText).min(1, { error: 'la lista necesita al menos un ítem' }) }),
    z.strictObject({ tipo: z.literal('pasos'), items: z.array(RichText).min(1, { error: 'la lista necesita al menos un ítem' }) }),
  ],
  { error: 'el bloque debe tener "tipo": "parrafo", "subtitulo", "lista" o "pasos"' },
);

export type Block = z.infer<typeof Block>;

/** Todos los textos visibles de una lista de bloques. */
export function blockTexts(blocks: readonly Block[]): string[] {
  return blocks.flatMap((block) => ('texto' in block ? [block.texto] : block.items));
}

// ---------------------------------------------------------------------------
// bienvenida.json (HU-01)

const WelcomeOption = z.strictObject({ titulo: ShortText, apoyo: ShortText });

const WelcomeShape = z.strictObject({
  titulo: ShortText,
  introCorta: ShortText,
  opciones: z.strictObject({
    introduccion: WelcomeOption,
    laboratorios: WelcomeOption,
  }),
  descripcion: z
    .array(
      z.strictObject({
        subtitulo: ShortText,
        cuerpo: z.array(Block).min(1, { error: 'el cuerpo necesita al menos un bloque' }),
      }),
    )
    .min(1, { error: 'la descripción necesita al menos una parte' }),
});

type WelcomeShape = z.infer<typeof WelcomeShape>;

/** Palabras visibles de la pantalla de bienvenida (sin contar las marcas de negrita). */
export function countWelcomeWords(welcome: WelcomeShape): number {
  return countWordsIn([
    welcome.titulo,
    welcome.introCorta,
    welcome.opciones.introduccion.titulo,
    welcome.opciones.introduccion.apoyo,
    welcome.opciones.laboratorios.titulo,
    welcome.opciones.laboratorios.apoyo,
    ...welcome.descripcion.flatMap((part) => [part.subtitulo, ...blockTexts(part.cuerpo)]),
  ]);
}

export const Welcome = WelcomeShape.superRefine((welcome, ctx) => {
  const words = countWelcomeWords(welcome);
  if (words > MAX_WELCOME_WORDS) {
    ctx.addIssue({
      code: 'custom',
      message: `la bienvenida tiene ${words} palabras y el máximo es ${MAX_WELCOME_WORDS} (HU-01-CA2): acortá la descripción`,
    });
  }
});

export type Welcome = z.infer<typeof Welcome>;

// ---------------------------------------------------------------------------
// introduccion.json (HU-02)

const IntroSection = z.strictObject({
  id: Slug,
  titulo: ShortText,
  tituloCorto: ShortText,
  cuerpo: z.array(Block).min(1, { error: 'el cuerpo necesita al menos un bloque' }),
  paraRecordar: RichText,
});

export type IntroSection = z.infer<typeof IntroSection>;

/** Palabras visibles de una sección (título, cuerpo y «Para recordar»). */
export function countSectionWords(section: IntroSection): number {
  return countWordsIn([section.titulo, ...blockTexts(section.cuerpo), section.paraRecordar]);
}

export const Intro = z
  .strictObject({
    rotulo: ShortText,
    contador: Template(['actual', 'total']),
    anuncioCambio: Template(['actual', 'total', 'tituloSeccion']),
    botonAnterior: ShortText,
    botonSiguiente: ShortText,
    botonIrALaboratorios: ShortText,
    terminaste: ShortText,
    indice: z.strictObject({ titulo: ShortText, etiqueta: ShortText, leida: ShortText }),
    paraRecordar: ShortText,
    secciones: z
      .array(IntroSection)
      .min(1, { error: 'la introducción necesita al menos una sección' })
      .max(8, { error: 'la introducción admite como máximo 8 secciones' }),
  })
  .superRefine((intro, ctx) => {
    const seen = new Set<string>();
    intro.secciones.forEach((section, index) => {
      if (seen.has(section.id)) {
        ctx.addIssue({
          code: 'custom',
          path: ['secciones', index, 'id'],
          message: `el identificador "${section.id}" está repetido: cada sección necesita uno distinto`,
        });
      }
      seen.add(section.id);
      const words = countSectionWords(section);
      if (words > MAX_SECTION_WORDS) {
        ctx.addIssue({
          code: 'custom',
          path: ['secciones', index],
          message: `la sección tiene ${words} palabras y el máximo es ${MAX_SECTION_WORDS} (menos de 3 minutos de lectura, HU-02-CA4)`,
        });
      }
    });
  });

export type Intro = z.infer<typeof Intro>;

// ---------------------------------------------------------------------------
// niveles.json (HU-04, HU-09, HU-11)

const Level = z.strictObject({
  numero: z
    .number({ error: 'debe ser un número' })
    .int({ error: 'debe ser un número entero' })
    .min(1, { error: 'los niveles se numeran desde 1' }),
  titulo: ShortText,
  descripcion: ShortText,
  textoBloqueado: ShortText,
});

export type Level = z.infer<typeof Level>;

export const Levels = z
  .strictObject({
    niveles: z.array(Level).min(1, { error: 'hace falta al menos un nivel' }),
  })
  .superRefine((levels, ctx) => {
    // Números consecutivos desde 1, sin repetir, en orden.
    levels.niveles.forEach((level, index) => {
      if (level.numero !== index + 1) {
        ctx.addIssue({
          code: 'custom',
          path: ['niveles', index, 'numero'],
          message: `se esperaba el nivel ${index + 1}: los niveles van en orden, desde 1, sin repetir ni saltear números`,
        });
      }
    });
  });

export type Levels = z.infer<typeof Levels>;

// ---------------------------------------------------------------------------
// laboratorios/<id>.json (HU-04, HU-05, HU-07, HU-08)

/** Cantidad de preguntas admitida por examen (D-05, D-09). */
export const MIN_QUESTIONS = 5;
export const MAX_QUESTIONS = 8;

/** Texto sin variables ni negrita, con un largo máximo propio. */
const PlainText = (max: number) =>
  baseText()
    .max(max, { error: `es demasiado largo (máximo ${max} caracteres)` })
    .refine((text) => !hasBraces(text), { error: MSG_NO_VARS })
    .refine((text) => !text.includes('*'), { error: 'este texto no admite negrita ni asteriscos' });

const PositiveInt = (minMessage: string) =>
  z
    .number({ error: 'debe ser un número' })
    .int({ error: 'debe ser un número entero' })
    .min(1, { error: minMessage });

const Option = z.strictObject({ id: Slug, texto: ShortText });

const Question = z.strictObject({
  id: Slug,
  enunciado: PlainText(200),
  opciones: z
    .array(Option)
    .min(3, { error: 'cada pregunta necesita entre 3 y 4 opciones' })
    .max(4, { error: 'cada pregunta necesita entre 3 y 4 opciones' }),
  correcta: Slug,
  explicacion: PlainText(400),
});

export type Question = z.infer<typeof Question>;

const LabShape = z.strictObject({
  id: Slug,
  nivel: PositiveInt('el nivel empieza en 1'),
  orden: PositiveInt('el orden empieza en 1'),
  titulo: ShortText,
  descripcion: PlainText(200),
  objetivo: ShortText,
  video: z.strictObject({
    proveedor: z.literal('youtube', { error: 'por ahora el único proveedor de video es "youtube"' }),
    youtubeId: z.string({ error: 'debe ser un texto' }).regex(/^[A-Za-z0-9_-]{11}$/, {
      error: 'el código de YouTube tiene 11 caracteres (letras, números, - y _), p. ej. "HrKwGN-9W20"',
    }),
    duracionSegundos: PositiveInt('la duración debe ser de al menos 1 segundo'),
    tieneSubtitulos: z.boolean({ error: 'debe ser true o false' }),
  }),
  fuente: z.string({ error: 'debe ser un texto' }).trim().min(1, { error: MSG_EMPTY }),
  examen: z.strictObject({
    preguntas: z
      .array(Question)
      .min(MIN_QUESTIONS, { error: `el examen necesita entre ${MIN_QUESTIONS} y ${MAX_QUESTIONS} preguntas` })
      .max(MAX_QUESTIONS, { error: `el examen necesita entre ${MIN_QUESTIONS} y ${MAX_QUESTIONS} preguntas` }),
  }),
});

export const Lab = LabShape.superRefine((lab, ctx) => {
  const questionIds = new Set<string>();
  lab.examen.preguntas.forEach((question, qIndex) => {
    const base = ['examen', 'preguntas', qIndex];
    if (questionIds.has(question.id)) {
      ctx.addIssue({
        code: 'custom',
        path: [...base, 'id'],
        message: `el identificador "${question.id}" está repetido: cada pregunta necesita uno distinto`,
      });
    }
    questionIds.add(question.id);
    const optionIds = new Set<string>();
    const optionTexts = new Set<string>();
    question.opciones.forEach((option, oIndex) => {
      if (optionIds.has(option.id)) {
        ctx.addIssue({
          code: 'custom',
          path: [...base, 'opciones', oIndex, 'id'],
          message: `el identificador "${option.id}" está repetido en esta pregunta`,
        });
      }
      optionIds.add(option.id);
      const text = option.texto.toLocaleLowerCase('es');
      if (optionTexts.has(text)) {
        ctx.addIssue({
          code: 'custom',
          path: [...base, 'opciones', oIndex, 'texto'],
          message: 'hay dos opciones con el mismo texto en esta pregunta',
        });
      }
      optionTexts.add(text);
    });
    if (!optionIds.has(question.correcta)) {
      const valid = [...optionIds].map((id) => `"${id}"`).join(', ');
      ctx.addIssue({
        code: 'custom',
        path: [...base, 'correcta'],
        message: `"${question.correcta}" no es ninguna de las opciones (se puede usar: ${valid})`,
      });
    }
  });
});

export type Lab = z.infer<typeof Lab>;

// ---------------------------------------------------------------------------
// interfaz.json (textos comunes; desde el Sprint 2: laboratorios, laboratorio y video)

const NotFoundVariant = z.strictObject({
  titulo: ShortText,
  texto: ShortText,
  botonPrincipal: ShortText,
  botonSecundario: ShortText,
});

/** Un texto por estado del laboratorio (insignia y botón de la tarjeta). */
const LabStatusTexts = z.strictObject({
  noIniciado: ShortText,
  videoVisto: ShortText,
  aprobado: ShortText,
});

export const Interface = z.strictObject({
  comun: z.strictObject({
    nombreApp: ShortText,
    saltarAlContenido: ShortText,
    nav: z.strictObject({
      etiqueta: ShortText,
      inicio: ShortText,
      introduccion: ShortText,
      introduccionCorto: ShortText,
      laboratorios: ShortText,
    }),
    volverAlInicio: ShortText,
    irAlInicio: ShortText,
    pie: ShortText,
    tituloPagina: z.strictObject({
      bienvenida: ShortText,
      introduccion: Template(['tituloSeccion']),
      laboratorios: ShortText,
      laboratorio: Template(['tituloLaboratorio']),
      examen: Template(['tituloLaboratorio']),
      resultado: Template(['tituloLaboratorio']),
      planes: ShortText,
      certificado: Template(['nivel']),
      noEncontrada: ShortText,
      error: ShortText,
    }),
  }),
  estado: z.strictObject({
    cargando: ShortText,
    errorContenido: z.strictObject({
      titulo: ShortText,
      texto: ShortText,
      botonReintentar: ShortText,
      botonInicio: ShortText,
    }),
    sinConexion: ShortText,
    conexionRecuperada: ShortText,
  }),
  laboratorios: z.strictObject({
    titulo: ShortText,
    proximamente: z.strictObject({
      titulo: ShortText,
      texto: ShortText,
      botonIntroduccion: ShortText,
      botonInicio: ShortText,
    }),
    avisoGuardado: ShortText,
    recomendacionOrden: ShortText,
    avance: Template(['aprobados', 'total']),
    avanceEtiqueta: ShortText,
    nivelBloqueado: ShortText,
    // Sprint 4: nivel completado (HU-09-CA2, CA3).
    nivelCompletado: ShortText,
    botonCertificado: ShortText,
    /** «Ver mi certificado» si ya se emitió (ux.md §9.1.4). */
    botonVerCertificado: ShortText,
    // D-15: nivel anterior completado y este sin laboratorios → «Activar» (lleva a /planes).
    nivelDisponible: z.strictObject({
      texto: ShortText,
      botonActivar: ShortText,
    }),
    estados: LabStatusTexts,
    botonTarjeta: LabStatusTexts,
    reiniciar: z.strictObject({
      boton: ShortText,
      dialogo: z.strictObject({
        titulo: ShortText,
        texto: ShortText,
        botonConfirmar: ShortText,
        botonCancelar: ShortText,
      }),
      hecho: ShortText,
    }),
    avisos: z.strictObject({
      sinGuardado: ShortText,
      datosDanados: ShortText,
      noSePudoGuardar: ShortText,
    }),
  }),
  laboratorio: z.strictObject({
    volver: ShortText,
    rotulo: Template(['numero']),
    objetivoTitulo: ShortText,
    estadoVideo: z.strictObject({
      pendiente: ShortText,
      terminado: ShortText,
      yaVisto: ShortText,
    }),
    botonExamen: ShortText,
    ayudaExamen: ShortText,
    avisoPrimeroVideo: ShortText,
    // Sprint 3: laboratorio aprobado (HU-08-CA10).
    aprobado: z.strictObject({
      texto: Template(['nota']),
      botonRepetir: ShortText,
    }),
  }),
  // P5 — Examen y diálogo D2 (HU-07).
  examen: z.strictObject({
    encabezado: Template(['tituloLaboratorio']),
    botonSalir: ShortText,
    contador: Template(['actual', 'total']),
    progresoEtiqueta: ShortText,
    botonAnterior: ShortText,
    botonSiguiente: ShortText,
    botonVerResultado: ShortText,
    ayudaElegir: ShortText,
    dialogoSalir: z.strictObject({
      titulo: ShortText,
      texto: ShortText,
      botonQuedarse: ShortText,
      botonSalir: ShortText,
    }),
  }),
  // P6 — Resultado (HU-08).
  resultado: z.strictObject({
    titulo: Template(['tituloLaboratorio']),
    nota: Template(['nota']),
    correctas: Template(['correctas', 'total']),
    aprobaste: z.strictObject({
      titulo: ShortText,
      mejorNota: Template(['nota']),
    }),
    noAprobaste: z.strictObject({
      titulo: ShortText,
      tituloYaAprobado: ShortText, // OBS-S3-01: reintento peor en un lab ya aprobado
      paraAprobar: Template(['necesarias', 'total']),
      animo: ShortText,
    }),
    mejorNotaSigue: Template(['nota']),
    todasBien: ShortText,
    nivelCompleto: Template(['nivel']),
    botonCertificado: ShortText, // HU-09-CA1
    repaso: z.strictObject({
      titulo: Template(['cantidad']),
      pregunta: Template(['numero']),
      tuRespuesta: ShortText,
      respuestaCorrecta: ShortText,
      porQue: ShortText,
    }),
    botonReintentar: ShortText,
    botonVideo: ShortText,
    botonLaboratorios: ShortText,
    anuncio: z.strictObject({
      aprobaste: Template(['nota', 'correctas', 'total']),
      noAprobaste: Template(['nota', 'correctas', 'total']),
    }),
    noDisponible: ShortText,
    noSePudoGuardar: ShortText,
  }),
  video: z.strictObject({
    tituloReproductor: Template(['titulo']),
    duracion: Template(['minutos']),
    cargando: ShortText,
    ayudaSubtitulos: ShortText,
    error: z.strictObject({
      titulo: ShortText,
      texto: ShortText,
      botonReintentar: ShortText,
      botonYouTube: ShortText,
      avisoPestanaNueva: ShortText,
      botonYaLoVi: ShortText,
      ayudaYaLoVi: ShortText,
    }),
  }),
  // P7 — Nivel completado y certificado, textos fuera del PDF (HU-09, HU-10).
  nivel: z.strictObject({
    volver: ShortText,
    felicitacion: z.strictObject({
      titulo: Template(['nivel']),
      texto: ShortText,
      notaLaboratorio: Template(['nota']),
    }),
    avisoNoCompletado: Template(['nivel']),
  }),
  // P10 provisoria — planes pagos (D-15).
  planes: z.strictObject({
    titulo: ShortText,
    texto: ShortText,
    botonCatalogo: ShortText,
    botonInicio: ShortText,
  }),
  noEncontrada: z.strictObject({
    general: NotFoundVariant,
    laboratorio: NotFoundVariant,
    seccion: NotFoundVariant.extend({ texto: Template(['total']) }),
  }),
  errorInesperado: z.strictObject({
    titulo: ShortText,
    texto: ShortText,
    botonPrincipal: ShortText,
    botonSecundario: ShortText,
  }),
});

export type Interface = z.infer<typeof Interface>;

// ---------------------------------------------------------------------------
// certificado.json (HU-10): textos del PDF y del formulario de P7 (arquitectura §4.2, §7).
// Sin campo `logo`: el logo es el ícono ✦ de la app + comun.nombreApp (D-17).

export const Certificate = z.strictObject({
  pdf: z.strictObject({
    titulo: ShortText,
    otorgadoA: ShortText,
    motivo: Template(['nivel']),
    laboratoriosTitulo: ShortText,
    fecha: Template(['fecha']),
    codigo: Template(['codigo']),
    pie: ShortText,
  }),
  formulario: z.strictObject({
    titulo: ShortText,
    intro: ShortText,
    nombre: z.strictObject({ etiqueta: ShortText }),
    apellido: z.strictObject({ etiqueta: ShortText }),
    ayudaCampos: ShortText,
    limiteAlcanzado: ShortText,
    privacidad: ShortText,
    ayudaDescargar: ShortText,
    errores: z.strictObject({
      resumen: ShortText,
      nombreVacio: ShortText,
      apellidoVacio: ShortText,
      nombreLargo: ShortText,
      apellidoLargo: ShortText,
      nombreCaracteres: ShortText,
      apellidoCaracteres: ShortText,
    }),
    vistaPrevia: z.strictObject({
      titulo: ShortText,
      nombreDeEjemplo: ShortText,
      seIncluye: Template(['total']),
      // ux.md §9.1.2: lugar del código antes de la primera descarga, nota y diálogo «Ver más grande».
      codigoPendiente: ShortText,
      notaReducida: ShortText,
      verMasGrande: ShortText,
      ampliadaEtiqueta: ShortText,
      cerrar: ShortText,
    }),
    botones: z.strictObject({
      descargar: ShortText,
      descargarDeNuevo: ShortText,
      cambiarNombre: ShortText,
      cancelarCambio: ShortText,
      reintentar: ShortText,
    }),
    cambiarNombreAyuda: ShortText,
    estados: z.strictObject({
      preparando: ShortText,
      exito: ShortText,
      codigo: Template(['codigo']),
      yaEmitido: Template(['nivel', 'fecha']),
      error: ShortText,
      /** HU-10-CA9: el PDF se descargó pero no se pudo guardar en el navegador. */
      noSeGuardo: ShortText,
    }),
  }),
  nombreArchivo: Template(['nivel', 'nombre', 'apellido']).refine((text) => /^[A-Za-z0-9{}-]+$/.test(text), {
    error: 'el nombre de archivo solo puede tener letras sin tilde, números y guiones (sin espacios ni «.pdf»)',
  }),
});

export type Certificate = z.infer<typeof Certificate>;
