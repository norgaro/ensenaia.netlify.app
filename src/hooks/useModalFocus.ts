// Comportamiento común de los diálogos modales (docs/ux.md §3.5): foco inicial, foco atrapado
// con Tab y Mayús+Tab, Esc cierra y, al cerrar, el foco vuelve al elemento que abrió el diálogo
// (o a `returnFocusRef`, si se indica: sirve cuando el diálogo se abre sin un elemento enfocado,
// por ejemplo con doble clic sobre algo que no recibe foco). Mientras está abierto, la página de
// atrás no se desplaza (ux.md §18, A-5).
import { useEffect, useRef, type RefObject } from 'react';

const FOCUSABLE = 'button:not([disabled]), a[href], input:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function useModalFocus(
  dialogRef: RefObject<HTMLElement | null>,
  initialFocusRef: RefObject<HTMLElement | null>,
  onClose: () => void,
  returnFocusRef?: RefObject<HTMLElement | null>,
): void {
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    // Se recuerda quién abrió el diálogo para devolverle el foco al cerrar.
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const returnTarget = returnFocusRef?.current ?? opener;
    initialFocusRef.current?.focus();
    return () => returnTarget?.focus();
  }, [initialFocusRef, returnFocusRef]);

  useEffect(() => {
    // Se bloquea el desplazamiento de la página y, al cerrar, se restaura el valor que tenía
    // (si hay un diálogo sobre otro, cada uno restaura el anterior).
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onCloseRef.current();
        return;
      }
      if (event.key !== 'Tab') return;
      const focusable = Array.from(dialogRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? []);
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (first === undefined || last === undefined) return;
      const active = document.activeElement;
      const inside = active instanceof Node && dialogRef.current?.contains(active) === true;
      if (event.shiftKey && (active === first || !inside)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || !inside)) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [dialogRef]);
}
