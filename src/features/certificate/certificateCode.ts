// Código único del certificado (arquitectura §7.2, HU-10-CA8): EIA-N{nivel}-XXXX-XXXX.
// 8 caracteres del alfabeto Crockford Base32 (sin I, L, O ni U; tampoco 0 ni 1, que se confunden).

/** Alfabeto sin caracteres que se confunden al leerlos o copiarlos a mano. */
export const CODE_ALPHABET = '23456789ABCDEFGHJKMNPQRSTVWXYZ';

/** Llena un arreglo con bytes aleatorios (por defecto, crypto.getRandomValues). */
export type RandomBytes = (bytes: Uint8Array<ArrayBuffer>) => Uint8Array<ArrayBuffer>;

const cryptoRandomBytes: RandomBytes = (bytes) => crypto.getRandomValues(bytes);

/** Formato válido de un código (para tests y para leer el progreso). */
export const CODE_PATTERN = new RegExp(`^EIA-N[1-9][0-9]*-[${CODE_ALPHABET}]{4}-[${CODE_ALPHABET}]{4}$`);

/** Genera un código nuevo para el nivel. Se usa una sola vez por nivel (primera descarga). */
export function generateCertificateCode(level: number, randomBytes: RandomBytes = cryptoRandomBytes): string {
  const chars: string[] = [];
  // Muestreo por rechazo: solo se aceptan bytes que no sesgan el reparto entre los 30 caracteres.
  const limit = 256 - (256 % CODE_ALPHABET.length);
  while (chars.length < 8) {
    for (const byte of randomBytes(new Uint8Array(16))) {
      if (byte < limit && chars.length < 8) chars.push(CODE_ALPHABET.charAt(byte % CODE_ALPHABET.length));
    }
  }
  const body = chars.join('');
  return `EIA-N${level}-${body.slice(0, 4)}-${body.slice(4)}`;
}
