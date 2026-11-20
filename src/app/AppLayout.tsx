// Marco común de las pantallas: cabecera, navegación, <main>, pie y foco al cambiar de pantalla.
import { Suspense, useRef, type ReactNode } from 'react';
import { Outlet } from 'react-router';
import { LoadingState } from '@/components/LoadingState.tsx';
import { useFocusOnRouteChange } from '@/hooks/useFocusOnRouteChange.ts';
import { OfflineBanner } from './OfflineBanner.tsx';
import { SiteFooter } from './SiteFooter.tsx';
import { SiteHeader } from './SiteHeader.tsx';
import { SkipLink } from './SkipLink.tsx';
import styles from './AppLayout.module.css';

export function AppLayout() {
  return <AppFrame />;
}

interface AppFrameProps {
  /** Contenido de <main>; si no se pasa, la pantalla de la ruta hija. */
  children?: ReactNode;
}

/** Marco común; lo usa también la ruta del examen para mostrar P8 o errores con navegación. */
export function AppFrame({ children }: AppFrameProps) {
  const mainRef = useRef<HTMLElement>(null);
  useFocusOnRouteChange(mainRef);

  return (
    <div className={styles.layout}>
      <SkipLink targetRef={mainRef} />
      <SiteHeader />
      <main id="contenido" ref={mainRef} tabIndex={-1} className={styles.main}>
        <OfflineBanner />
        <Suspense fallback={<LoadingState />}>{children ?? <Outlet />}</Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}
