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
// interfaz.json (textos comunes, Sprint 1)

const NotFoundVariant = z.strictObject({
  titulo: ShortText,
  texto: ShortText,
  botonPrincipal: ShortText,
  botonSecundario: ShortText,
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
