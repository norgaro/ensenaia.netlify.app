// Al cambiar de pantalla (o de sección): la vista vuelve arriba y el <h1> recibe el foco,
// así los lectores de pantalla anuncian el cambio (docs/ux.md §4.1, HU-03-CA9).
// También en la primera carga (dirección escrita, favorito o recarga): el foco va al <h1>
// (docs/ux.md §19.3, OBS-S4-03, HU-13-CA8). En la entrada inicial del historial (clave "default")
// no se sube la vista, para respetar la posición que restaura el navegador al recargar; si el marco
// se vuelve a montar al navegar (p. ej. del examen al resultado), sí.
// Si la pantalla se carga en diferido, el <h1> todavía no existe: se espera a que aparezca.
import { useEffect, useRef, type RefObject } from 'react';
import { useLocation } from 'react-router';

export function useFocusOnRouteChange(containerRef: RefObject<HTMLElement | null>): void {
  const { pathname, key } = useLocation();
  const isFirstRender = useRef(true);
  const startedOnInitialEntry = useRef(key === 'default');

  useEffect(() => {
    const isInitialLoad = isFirstRender.current && startedOnInitialEntry.current;
    isFirstRender.current = false;
    const container = containerRef.current;
    if (container === null) return undefined;
    if (!isInitialLoad) window.scrollTo(0, 0);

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
