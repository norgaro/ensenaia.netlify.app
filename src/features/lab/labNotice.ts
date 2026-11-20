// Avisos que llegan a P4 tras una redirección, como clave en location.state (arquitectura §3).

/** Se intentó abrir el examen sin haber visto el video. */
export const NOTICE_FIRST_VIDEO = 'primeroVideo';

export interface LabNoticeState {
  aviso: typeof NOTICE_FIRST_VIDEO;
}

/** true si el estado de la navegación pide el aviso «Primero mirá el video». */
export function hasFirstVideoNotice(state: unknown): boolean {
  return (
    typeof state === 'object' &&
    state !== null &&
    'aviso' in state &&
    (state as { aviso: unknown }).aviso === NOTICE_FIRST_VIDEO
  );
}
