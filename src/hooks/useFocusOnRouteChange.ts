// Al cambiar de pantalla (o de sección): la vista vuelve arriba y el <h1> recibe el foco,
// así los lectores de pantalla anuncian el cambio (docs/ux.md §4.1, HU-03-CA9).
// Si la pantalla se carga en diferido, el <h1> todavía no existe: se espera a que aparezca.
import { useEffect, useRef, type RefObject } from 'react';
import { useLocation } from 'react-router';

export function useFocusOnRouteChange(containerRef: RefObject<HTMLElement | null>): void {
  const { pathname, key } = useLocation();
  const isFirstRender = useRef(true);
  const startedOnInitialEntry = useRef(key === 'default');

  useEffect(() => {
    // En la primera carga de la app (entrada inicial del historial, clave "default") no se mueve
    // el foco: el primer Tab debe llegar a «Saltar al contenido». Si el marco se vuelve a montar al
    // navegar (p. ej. del examen al resultado), sí se lleva el foco al <h1>.
    if (isFirstRender.current) {
      isFirstRender.current = false;
      if (startedOnInitialEntry.current) return undefined;
    }
    window.scrollTo(0, 0);
    const container = containerRef.current;
    if (container === null) return undefined;

    const focusHeading = (): boolean => {
      const heading = container.querySelector<HTMLElement>('h1');
      if (heading === null) return false;
      heading.focus({ preventScroll: true });
      return true;
    };
    if (focusHeading()) return undefined;

    const observer = new MutationObserver(() => {
      if (focusHeading()) observer.disconnect();
    });
    observer.observe(container, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [pathname, containerRef]);
}
