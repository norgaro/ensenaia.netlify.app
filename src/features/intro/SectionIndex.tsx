// Índice lateral de secciones (solo escritorio, ≥ 1024 px). La actual lleva aria-current="step";
// las anteriores se marcan como leídas con icono y texto.
import { Link } from 'react-router';
import { Icon } from '@/components/Icon.tsx';
import type { Intro } from '@/content/schemas.ts';
import { sectionPath } from './sectionNumber.ts';
import styles from './SectionIndex.module.css';

interface SectionIndexProps {
  intro: Intro;
  current: number;
}

export function SectionIndex({ intro, current }: SectionIndexProps) {
  return (
    <nav aria-label={intro.indice.etiqueta} className={styles.index}>
      {/* Rótulo visible (no es encabezado: el índice va antes del <h1> en el orden de lectura). */}
      <p className={styles.title}>{intro.indice.titulo}</p>
      <ol className={styles.list}>
        {intro.secciones.map((section, index) => {
          const number = index + 1;
          const isCurrent = number === current;
          const isRead = number < current;
          return (
            <li key={section.id}>
              <Link
                to={sectionPath(number)}
                aria-current={isCurrent ? 'step' : undefined}
                className={isCurrent ? `${styles.link} ${styles.current}` : styles.link}
              >
                <span className={styles.number}>{number}</span>
                <span className={styles.label}>{section.tituloCorto}</span>
                {isRead && (
                  <>
                    <Icon name="check" className={styles.check} />
                    <span className="visually-hidden">{intro.indice.leida}</span>
                  </>
                )}
              </Link>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
