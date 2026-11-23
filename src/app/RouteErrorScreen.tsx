// P9 — Error inesperado (errorElement de React Router). Sin detalles técnicos visibles (HU-03-CA6).
import { useEffect, useRef } from 'react';
import { useRouteError } from 'react-router';
import { Button } from '@/components/Button.tsx';
import { MessageScreen } from '@/components/MessageScreen.tsx';
import { useInterface } from '@/content/ContentProvider.tsx';
import { useDocumentTitle } from '@/hooks/useDocumentTitle.ts';
import { useFocusOnRouteChange } from '@/hooks/useFocusOnRouteChange.ts';
import { reloadPage } from '@/lib/reloadPage.ts';
import buttonStyles from '@/components/Button.module.css';
import styles from './RouteErrorScreen.module.css';

interface RouteErrorScreenProps {
  /** true cuando falló el propio marco de la app: la pantalla lleva su propio <main>. */
  standalone?: boolean;
}

export function RouteErrorScreen({ standalone = false }: RouteErrorScreenProps) {
  const error = useRouteError();
  const { comun, errorInesperado } = useInterface();
  useDocumentTitle(comun.tituloPagina.error);
  // Sola (sin el marco común), la pantalla lleva el foco a su <h1> igual que las demás (HU-13-CA8).
  const standaloneMainRef = useRef<HTMLElement>(null);
  useFocusOnRouteChange(standaloneMainRef);

  useEffect(() => {
    // El detalle queda solo en la consola, para el equipo.
    if (import.meta.env.DEV) console.error(error);
  }, [error]);

  const screen = (
    <MessageScreen
      icon="error"
      title={errorInesperado.titulo}
      text={errorInesperado.texto}
      actions={
        <>
          {/* Enlace normal (no del router): recarga la app desde cero tras un error. */}
          <a href="/" className={`${buttonStyles.button} ${buttonStyles.primary}`}>
            {errorInesperado.botonPrincipal}
          </a>
          <Button variant="secondary" onClick={reloadPage}>
            {errorInesperado.botonSecundario}
          </Button>
        </>
      }
    />
  );

  if (!standalone) return screen;
  return (
    <main id="contenido" ref={standaloneMainRef} className={styles.standalone}>
      {screen}
    </main>
  );
}
