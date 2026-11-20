// Avisos que llegan a P4 tras una redirección, como clave en location.state (arquitectura §3).

/** Se intentó abrir el examen sin haber visto el video. */
export const NOTICE_FIRST_VIDEO = 'primeroVideo';
/** Se abrió el resultado sin un intento terminado en memoria (p. ej. tras recargar). */
export const NOTICE_RESULT_UNAVAILABLE = 'resultadoNoDisponible';

export type LabNotice = typeof NOTICE_FIRST_VIDEO | typeof NOTICE_RESULT_UNAVAILABLE;

export interface LabNoticeState {
  aviso: LabNotice;
}

/** Aviso pedido en el estado de la navegación, o null. */
export function labNoticeFrom(state: unknown): LabNotice | null {
  if (typeof state !== 'object' || state === null || !('aviso' in state)) return null;
  const notice = (state as { aviso: unknown }).aviso;
  return notice === NOTICE_FIRST_VIDEO || notice === NOTICE_RESULT_UNAVAILABLE ? notice : null;
}

/** true si el estado de la navegación pide el aviso «Primero mirá el video». */
export function hasFirstVideoNotice(state: unknown): boolean {
  return labNoticeFrom(state) === NOTICE_FIRST_VIDEO;
}
