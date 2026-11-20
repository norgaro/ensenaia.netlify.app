// Nivel bloqueado: no es enlace; explica cómo desbloquearlo (HU-04-CA3).
import { useId } from 'react';
import { StatusBadge } from '@/components/StatusBadge.tsx';
import { useInterface } from '@/content/ContentProvider.tsx';
import type { Level } from '@/content/schemas.ts';
import styles from './Catalog.module.css';

interface LockedLevelProps {
  level: Level;
}

export function LockedLevel({ level }: LockedLevelProps) {
  const { laboratorios } = useInterface();
  const headingId = useId();

  return (
    <section aria-labelledby={headingId} className={styles.locked}>
      <div className={styles.lockedHeader}>
        <h2 id={headingId}>{level.titulo}</h2>
        <StatusBadge tone="warning">{laboratorios.nivelBloqueado}</StatusBadge>
      </div>
      <p>{level.textoBloqueado}</p>
    </section>
  );
}
