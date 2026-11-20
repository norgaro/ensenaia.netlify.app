// Migraciones del progreso guardado, en cadena: migrations[1] lleva de v1 a v2, etc. (§6.3).
import { CURRENT_VERSION, ProgressV1, type Progress } from './progressSchema.ts';

export type Migration = (data: Record<string, unknown>) => Record<string, unknown>;

/** Hoy no hay migraciones: el modelo está en su versión 1. */
export const migrations: Readonly<Record<number, Migration>> = {};

export type MigrationResult = { ok: true; progress: Progress } | { ok: false; reason: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Lleva datos ya leídos (JSON.parse) hasta la versión actual y los valida.
 * Falla si no tienen versión, si la versión es mayor que la conocida o si no cumplen el esquema.
 */
export function migrateProgress(
  data: unknown,
  available: Readonly<Record<number, Migration>> = migrations,
  currentVersion: number = CURRENT_VERSION,
): MigrationResult {
  if (!isRecord(data)) return { ok: false, reason: 'no es un objeto' };
  let version = data.version;
  if (typeof version !== 'number' || !Number.isInteger(version) || version < 1) {
    return { ok: false, reason: 'versión ausente o inválida' };
  }
  if (version > currentVersion) return { ok: false, reason: `versión ${version} desconocida` };

  let current: Record<string, unknown> = data;
  while (version < currentVersion) {
    const migrate = available[version];
    if (migrate === undefined) return { ok: false, reason: `falta la migración desde la versión ${version}` };
    current = migrate(current);
    version += 1;
  }

  const parsed = ProgressV1.safeParse(current);
  if (!parsed.success) return { ok: false, reason: 'no cumple el esquema' };
  return { ok: true, progress: parsed.data };
}
