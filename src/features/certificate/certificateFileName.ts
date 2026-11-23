// Nombre del archivo PDF (HU-10-CA3, arquitectura §7.1):
// «María José» / «Pérez» → Certificado-EnsenaIA-Nivel1-Maria-Jose-Perez.pdf
import { formatTemplate } from '@/content/format.ts';

/** Quita tildes (NFD), cambia espacios por guion y saca todo lo que no sea letra, número o guion. */
export function slugifyFilePart(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/[ßæœøłđ]/gi, (char) => FOLD[char] ?? '')
    .replace(/\s+/g, '-')
    .replace(/[^A-Za-z0-9-]/g, '')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');
}

// Letras que no se descomponen con NFD.
const FOLD: Readonly<Record<string, string>> = {
  ß: 'ss', æ: 'ae', Æ: 'AE', œ: 'oe', Œ: 'OE', ø: 'o', Ø: 'O', ł: 'l', Ł: 'L', đ: 'd', Đ: 'D',
};

/** Nombre completo del archivo, con «.pdf». */
export function certificateFileName(template: string, level: number, firstName: string, lastName: string): string {
  const base = formatTemplate(template, {
    nivel: level,
    nombre: slugifyFilePart(firstName),
    apellido: slugifyFilePart(lastName),
  });
  return `${base.replace(/-+/g, '-').replace(/-$/, '')}.pdf`;
}
