// Interpreta el número de sección de la URL (/introduccion/:seccion).

/** Devuelve el número 1…total, o null si no es un número válido o está fuera de rango (→ P8). */
export function parseSectionNumber(param: string | undefined, total: number): number | null {
  if (param === undefined || !/^[1-9]\d*$/.test(param)) return null;
  const number = Number(param);
  return number <= total ? number : null;
}

/** Dirección de una sección. */
export function sectionPath(number: number): string {
  return `/introduccion/${number}`;
}
