// Estados derivados del progreso (no se guardan): estado de cada laboratorio, avance
// y niveles completados o desbloqueados (docs/arquitectura.md §6.2).
import type { Lab } from '@/content/schemas.ts';
import type { Progress } from './progressSchema.ts';

export type LabStatus = 'noIniciado' | 'videoVisto' | 'aprobado';

/** Aprobado → «Aprobado»; si no, video visto → «Video visto»; si no, «No iniciado». */
export function labStatus(progress: Progress, labId: string): LabStatus {
  const lab = progress.laboratorios[labId];
  if (lab === undefined) return 'noIniciado';
  if (lab.aprobado) return 'aprobado';
  return lab.videoVisto ? 'videoVisto' : 'noIniciado';
}

/** true si el video del laboratorio ya se vio (o el laboratorio ya se aprobó). */
export function isVideoWatched(progress: Progress, labId: string): boolean {
  return labStatus(progress, labId) !== 'noIniciado';
}

/** Laboratorios de un nivel, en su orden. */
export function labsOfLevel(labs: readonly Lab[], level: number): Lab[] {
  return labs.filter((lab) => lab.nivel === level).sort((a, b) => a.orden - b.orden);
}

export interface LevelProgress {
  approved: number;
  total: number;
}

/**
 * Avance del nivel: laboratorios aprobados sobre los que existen en el contenido.
 * Los laboratorios guardados que ya no existen se ignoran (HU-06-CA7).
 */
export function levelProgress(progress: Progress, labs: readonly Lab[], level: number): LevelProgress {
  const ofLevel = labsOfLevel(labs, level);
  const approved = ofLevel.filter((lab) => labStatus(progress, lab.id) === 'aprobado').length;
  return { approved, total: ofLevel.length };
}

/** Nivel completado: tiene al menos un laboratorio y todos están aprobados. */
export function isLevelCompleted(progress: Progress, labs: readonly Lab[], level: number): boolean {
  const { approved, total } = levelProgress(progress, labs, level);
  return total > 0 && approved === total;
}

export type LevelAccess = 'unlocked' | 'available' | 'locked';

/**
 * Cómo se muestra un nivel en el catálogo (D-15):
 * - 'unlocked': se puede cursar (Nivel 1, o N+1 con laboratorios y el N completado).
 * - 'available': el nivel anterior está completado pero este no tiene laboratorios →
 *   se ofrece «Activar» (lleva a /planes).
 * - 'locked': el nivel anterior no está completado.
 */
export function levelAccess(progress: Progress, labs: readonly Lab[], level: number): LevelAccess {
  if (level <= 1) return 'unlocked';
  if (!isLevelCompleted(progress, labs, level - 1)) return 'locked';
  return labsOfLevel(labs, level).length > 0 ? 'unlocked' : 'available';
}
