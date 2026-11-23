// Aviso que llega al catálogo tras una redirección, como clave en location.state (arquitectura §3).

/** Se pidió el certificado de un nivel no completado (HU-10-CA5). */
export const NOTICE_LEVEL_NOT_COMPLETED = 'nivelNoCompletado';

export interface CatalogNoticeState {
  aviso: typeof NOTICE_LEVEL_NOT_COMPLETED;
  nivel: number;
}

/** Nivel del aviso «Todavía no completaste el Nivel N», o null si no hay aviso. */
export function levelNotCompletedFrom(state: unknown): number | null {
  if (typeof state !== 'object' || state === null) return null;
  const { aviso, nivel } = state as Partial<Record<keyof CatalogNoticeState, unknown>>;
  return aviso === NOTICE_LEVEL_NOT_COMPLETED && typeof nivel === 'number' ? nivel : null;
}
