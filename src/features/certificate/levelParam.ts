// Número de nivel de la dirección `/niveles/:nivel/certificado` (arquitectura §3, HU-10-CA11).

/** Nivel como número entero positivo, o null si no es un número válido («abc», «0», «1.5», «01»). */
export function parseLevelParam(param: string | undefined): number | null {
  if (param === undefined || !/^[1-9][0-9]{0,3}$/.test(param)) return null;
  return Number(param);
}
