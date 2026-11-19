// Una sección de la introducción: contador, barra, título, cuerpo, «Para recordar» y botones.
import { useState } from 'react';
import { Alert } from '@/components/Alert.tsx';
import { BackLink } from '@/components/BackLink.tsx';
import { Icon } from '@/components/Icon.tsx';
import { PageTitle } from '@/components/PageTitle.tsx';
import { ProgressBar } from '@/components/ProgressBar.tsx';
import { useInterface } from '@/content/ContentProvider.tsx';
import { formatTemplate } from '@/content/format.ts';
import { RichBlocks, RichText } from '@/content/RichText.tsx';
import type { Intro, IntroSection as IntroSectionContent } from '@/content/schemas.ts';
import { useDocumentTitle } from '@/hooks/useDocumentTitle.ts';
import { SectionIndex } from './SectionIndex.tsx';
import { SectionNav } from './SectionNav.tsx';
import styles from './IntroSection.module.css';

const COUNTER_ID = 'introduccion-contador';
const REMEMBER_ID = 'introduccion-para-recordar';

interface IntroSectionProps {
  intro: Intro;
  /** Número de sección, de 1 a total (ya validado). */
  current: number;
  /** Contenido de la sección número `current`. */
  section: IntroSectionContent;
}

export function IntroSection({ intro, current, section }: IntroSectionProps) {
  const { comun } = useInterface();
  const total = intro.secciones.length;

  useDocumentTitle(formatTemplate(comun.tituloPagina.introduccion, { tituloSeccion: section.titulo }));

  const counter = formatTemplate(intro.contador, { actual: current, total });
  const announcementText = formatTemplate(intro.anuncioCambio, {
    actual: current,
    total,
    tituloSeccion: section.titulo,
  });

  // El anuncio para lectores de pantalla solo cambia al pasar de sección (no en la primera carga).
  const [previous, setPrevious] = useState(current);
  const [announcement, setAnnouncement] = useState('');
  if (previous !== current) {
    setPrevious(current);
    setAnnouncement(announcementText);
  }

  const isLast = current === total;
  const showCounter = total > 1;

  return (
    <div className={styles.page}>
      <BackLink to="/">{comun.volverAlInicio}</BackLink>
      <div className={styles.layout}>
        <SectionIndex intro={intro} current={current} />
        <article className={styles.article}>
          <div className={styles.progress}>
            <p className={styles.label}>{intro.rotulo}</p>
            {showCounter && (
              <>
                <p id={COUNTER_ID} className={styles.counter}>
                  {counter}
                </p>
                <ProgressBar value={current} max={total} valueText={counter} labelledBy={COUNTER_ID} />
              </>
            )}
          </div>

          <PageTitle>{section.titulo}</PageTitle>
          <RichBlocks blocks={section.cuerpo} subtitleLevel={2} />

          <section aria-labelledby={REMEMBER_ID} className={styles.remember}>
            <h2 id={REMEMBER_ID} className={styles.rememberTitle}>
              <Icon name="lightbulb" />
              {intro.paraRecordar}
            </h2>
            <p>
              <RichText text={section.paraRecordar} />
            </p>
          </section>

          {isLast && (
            <Alert variant="success">
              <p>{intro.terminaste}</p>
            </Alert>
          )}

          <SectionNav intro={intro} current={current} />
        </article>
      </div>
      <p className="visually-hidden" aria-live="polite">
        {announcement}
      </p>
    </div>
  );
}
