// Botones «Anterior» / «Siguiente» / «Ir a los laboratorios» de la introducción (HU-02-CA2, CA3).
import { ButtonLink } from '@/components/Button.tsx';
import { Icon } from '@/components/Icon.tsx';
import type { Intro } from '@/content/schemas.ts';
import { sectionPath } from './sectionNumber.ts';
import styles from './SectionNav.module.css';

const LABS_PATH = '/laboratorios';

interface SectionNavProps {
  intro: Intro;
  current: number;
}

export function SectionNav({ intro, current }: SectionNavProps) {
  const total = intro.secciones.length;
  const isFirst = current === 1;
  const isLast = current === total;

  const previous = isFirst ? null : (
    <ButtonLink to={sectionPath(current - 1)} variant="secondary" className={styles.previous}>
      <Icon name="chevronLeft" />
      {intro.botonAnterior}
    </ButtonLink>
  );

  if (isLast) {
    return (
      <div className={`${styles.nav} ${styles.last}`}>
        <ButtonLink to={LABS_PATH} className={styles.primary}>
          {intro.botonIrALaboratorios}
          <Icon name="chevronRight" />
        </ButtonLink>
        {previous}
      </div>
    );
  }

  return (
    <div className={`${styles.nav} ${isFirst ? styles.first : styles.middle}`}>
      {previous}
      <ButtonLink to={sectionPath(current + 1)} className={styles.primary}>
        {intro.botonSiguiente}
        <Icon name="chevronRight" />
      </ButtonLink>
    </div>
  );
}
