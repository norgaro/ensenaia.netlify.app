// Estado "Cargando…": solo aparece si la espera supera 300 ms, para no parpadear.
import { useEffect, useState } from 'react';
import { useInterface } from '@/content/ContentProvider.tsx';
import styles from './LoadingState.module.css';

/** Demora antes de mostrar el esqueleto (docs/ux.md §2, estados transversales). */
export const LOADING_DELAY_MS = 300;

export function LoadingState() {
  const { estado } = useInterface();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setVisible(true), LOADING_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div aria-live="polite" aria-busy={visible}>
      {visible && (
        <div className={styles.loading}>
          <div className={`${styles.bar} ${styles.barShort}`} aria-hidden="true" />
          <div className={styles.bar} aria-hidden="true" />
          <div className={styles.bar} aria-hidden="true" />
          <p className={styles.text}>{estado.cargando}</p>
        </div>
      )}
    </div>
  );
}
