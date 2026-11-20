// Estado de carga del catálogo: 3 tarjetas esqueleto con «Cargando…» (HU-04-CA5).
// Aparece solo si la espera supera 300 ms, para no parpadear.
import { useEffect, useState } from 'react';
import { LOADING_DELAY_MS } from '@/components/LoadingState.tsx';
import { useInterface } from '@/content/ContentProvider.tsx';
import styles from './Catalog.module.css';

const SKELETON_CARDS = 3;

export function CatalogSkeleton() {
  const { estado } = useInterface();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => setVisible(true), LOADING_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div aria-live="polite" aria-busy={visible}>
      {visible && (
        <div className={styles.skeleton}>
          <p className={styles.skeletonText}>{estado.cargando}</p>
          <div className={styles.cards} aria-hidden="true">
            {Array.from({ length: SKELETON_CARDS }, (_, index) => (
              <div key={index} className={styles.skeletonCard} data-testid="tarjeta-esqueleto" />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
