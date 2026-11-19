// P1 — Bienvenida (HU-01). Las dos opciones van arriba de la descripción larga.
import { ContentErrorState } from '@/components/ContentErrorState.tsx';
import { PageTitle } from '@/components/PageTitle.tsx';
import { useContent } from '@/content/ContentProvider.tsx';
import { RichBlocks } from '@/content/RichText.tsx';
import { useDocumentTitle } from '@/hooks/useDocumentTitle.ts';
import { OptionCard } from './OptionCard.tsx';
import { WelcomeIllustration } from './WelcomeIllustration.tsx';
import styles from './WelcomePage.module.css';

/** Destinos de las dos opciones (HU-01-CA4). */
const INTRO_PATH = '/introduccion/1';
const LABS_PATH = '/laboratorios';

export function WelcomePage() {
  const { interfaz, bienvenida } = useContent();
  useDocumentTitle(interfaz.comun.tituloPagina.bienvenida);

  // Si bienvenida.json falla, las dos opciones siguen disponibles con los nombres de la navegación.
  if (bienvenida === null) {
    return (
      <div className={styles.page}>
        <ContentErrorState showHomeButton={false} />
        <div className={styles.options}>
          <OptionCard to={INTRO_PATH} icon="book" title={interfaz.comun.nav.introduccion} />
          <OptionCard to={LABS_PATH} icon="flask" title={interfaz.comun.nav.laboratorios} />
        </div>
      </div>
    );
  }

  const { opciones } = bienvenida;

  return (
    <div className={styles.page}>
      <div className={styles.hero}>
        <WelcomeIllustration />
        <div className={styles.heroText}>
          <PageTitle>{bienvenida.titulo}</PageTitle>
          <p className={styles.intro}>{bienvenida.introCorta}</p>
        </div>
      </div>

      <div className={styles.options}>
        <OptionCard
          to={INTRO_PATH}
          icon="book"
          title={opciones.introduccion.titulo}
          support={opciones.introduccion.apoyo}
        />
        <OptionCard
          to={LABS_PATH}
          icon="flask"
          title={opciones.laboratorios.titulo}
          support={opciones.laboratorios.apoyo}
        />
      </div>

      <div className={styles.description}>
        {bienvenida.descripcion.map((part, index) => {
          const headingId = `bienvenida-parte-${index + 1}`;
          return (
            <section key={headingId} aria-labelledby={headingId} className={styles.part}>
              <h2 id={headingId}>{part.subtitulo}</h2>
              <RichBlocks blocks={part.cuerpo} subtitleLevel={3} />
            </section>
          );
        })}
      </div>
    </div>
  );
}
