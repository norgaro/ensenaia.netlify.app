// Esquema del progreso guardado en localStorage (docs/arquitectura.md §6.1, ADR-07).
import { z } from 'zod';
import { Slug } from '@/content/schemas.ts';

/** Clave de localStorage con el progreso. */
export const PROGRESS_KEY = 'ensenaia.progreso';
/** Copia del texto original cuando los datos guardados están dañados (§6.3). */
export const PROGRESS_BACKUP_KEY = 'ensenaia.progreso.respaldo';
/** Versión actual del modelo. Si cambia, se agrega una migración en migrations.ts. */
export const CURRENT_VERSION = 1;

const IsoDate = z.iso.datetime();
const LevelNumber = z.string().regex(/^[1-9][0-9]*$/);

export const LabProgress = z.object({
  videoVisto: z.boolean(),
  videoVistoOrigen: z.enum(['reproductor', 'manual']).optional(),
  videoVistoEn: IsoDate.optional(),
  intentos: z.number().int().min(0),
  mejorNota: z.number().int().min(0).max(100).optional(),
  aprobado: z.boolean(),
  aprobadoEn: IsoDate.optional(),
});

export type LabProgress = z.infer<typeof LabProgress>;

/** Cómo se marcó el video como visto: al terminar en el reproductor o con «Ya lo vi» (D-10). */
export type WatchOrigin = NonNullable<LabProgress['videoVistoOrigen']>;

/** Certificado emitido de un nivel (arquitectura §6.1): el código y la fecha no cambian. */
export const CertificateRecord = z.object({
  nombre: z.string().max(40),
  apellido: z.string().max(40),
  codigo: z.string(),
  emitidoEn: IsoDate,
});

export type CertificateRecord = z.infer<typeof CertificateRecord>;

export const ProgressV1 = z.object({
  version: z.literal(CURRENT_VERSION),
  laboratorios: z.record(Slug, LabProgress),
  certificados: z.record(LevelNumber, CertificateRecord),
  pedidosMasLaboratorios: z.record(LevelNumber, IsoDate),
  actualizadoEn: IsoDate,
});

export type Progress = z.infer<typeof ProgressV1>;

/** Progreso vacío de la versión actual. */
export function emptyProgress(now: Date): Progress {
  return {
    version: CURRENT_VERSION,
    laboratorios: {},
    certificados: {},
    pedidosMasLaboratorios: {},
    actualizadoEn: now.toISOString(),
  };
}

/** Progreso de un laboratorio que todavía no se empezó. */
export function emptyLabProgress(): LabProgress {
  return { videoVisto: false, intentos: 0, aprobado: false };
}
