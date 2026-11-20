// Nivel con el anterior completado pero sin laboratorios propios (D-15):
// sin «Bloqueado»; explica que se puede continuar y ofrece «Activar» → /planes.
import { useId } from 'react';
import { ButtonLink } from '@/components/Button.tsx';
import { useInterface } from '@/content/ContentProvider.tsx';
import type { Level } from '@/content/schemas.ts';
import styles from './Catalog.module.css';

interface AvailableLevelProps {
  level: Level;
}

export function AvailableLevel({ level }: AvailableLevelProps) {
  const { laboratorios } = useInterface();
  const headingId = useId();
  const { nivelDisponible } = laboratorios;

  return (
    <section aria-labelledby={headingId} className={styles.available}>
      <h2 id={headingId}>{level.titulo}</h2>
      <p>{nivelDisponible.texto}</p>
      <ButtonLink to="/planes">{nivelDisponible.botonActivar}</ButtonLink>
    </section>
  );
}
