// Reglas del nombre y apellido del certificado (HU-10-CA1, CA6; arquitectura §7.3).

/** Máximo de caracteres por campo. */
export const MAX_NAME_LENGTH = 40;

export type NameError = 'vacio' | 'largo' | 'caracteres';

// Letras latinas (incluye tildes, ü, ñ y otras de nombres europeos), espacio, apóstrofo y guion.
// Se limita a letras latinas porque son las que tiene la fuente del PDF (Noto Sans).
const ALLOWED = /^[\p{Script=Latin}' ’-]+$/u;
const HAS_LETTER = /\p{Script=Latin}/u;

/**
 * Limpia lo escrito: forma NFC (tildes como un solo carácter), apóstrofo tipográfico → ',
 * espacios de los extremos fuera y espacios repetidos en uno.
 */
export function normalizeName(raw: string): string {
  return raw.normalize('NFC').replace(/’/g, "'").trim().replace(/\s+/g, ' ');
}

/** Cantidad de caracteres que ve la persona (las tildes compuestas cuentan como uno). */
export function nameLength(value: string): number {
  return [...value.normalize('NFC')].length;
}

/** Error del campo, o null si es válido. Recibe el texto tal como se escribió. */
export function validateName(raw: string): NameError | null {
  const value = normalizeName(raw);
  if (value.length === 0) return 'vacio';
  if (nameLength(value) > MAX_NAME_LENGTH) return 'largo';
  if (!ALLOWED.test(value) || !HAS_LETTER.test(value)) return 'caracteres';
  return null;
}
