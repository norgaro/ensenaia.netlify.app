// Fecha de emisión en palabras, en español de Argentina: «20 de noviembre de 2026» (arquitectura §7.1).

// Zona horaria del navegador: la fecha es la del día en que la persona descargó el certificado.
const FORMATTER = new Intl.DateTimeFormat('es-AR', { dateStyle: 'long' });

/** Fecha ISO guardada (o Date) → fecha en palabras. */
export function formatIssueDate(date: Date | string): string {
  return FORMATTER.format(typeof date === 'string' ? new Date(date) : date);
}
