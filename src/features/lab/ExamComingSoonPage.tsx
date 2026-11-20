// P5 provisoria (`/laboratorios/:labId/examen`): en el Sprint 2 muestra «Próximamente».
// Si el video no fue visto, vuelve a P4 con el aviso «Primero mirá el video» (arquitectura §3).
import { Navigate, useParams } from 'react-router';
import { ButtonLink } from '@/components/Button.tsx';
import { ContentErrorPage } from '@/components/ContentErrorPage.tsx';
import { MessageScreen } from '@/components/MessageScreen.tsx';
import { useContent, useInterface } from '@/content/ContentProvider.tsx';
import { formatTemplate } from '@/content/format.ts';
import type { Lab } from '@/content/schemas.ts';
import { useDocumentTitle } from '@/hooks/useDocumentTitle.ts';
import { NotFoundPage } from '@/features/not-found/NotFoundPage.tsx';
import { useProgressState } from '@/progress/ProgressProvider.tsx';
import { isVideoWatched } from '@/progress/selectors.ts';
import { NOTICE_FIRST_VIDEO, type LabNoticeState } from './labNotice.ts';

export function ExamComingSoonPage() {
  const { labId } = useParams();
  const { laboratorios } = useContent();
  const { progress } = useProgressState();
  if (laboratorios === null) return <ContentErrorPage />;
  const lab = laboratorios.find((item) => item.id === labId);
  if (lab === undefined) return <NotFoundPage variant="laboratorio" />;
  if (!isVideoWatched(progress, lab.id)) {
    const state: LabNoticeState = { aviso: NOTICE_FIRST_VIDEO };
    return <Navigate to={`/laboratorios/${lab.id}`} replace state={state} />;
  }
  return <ExamComingSoon lab={lab} />;
}

function ExamComingSoon({ lab }: { lab: Lab }) {
  const { comun, laboratorio } = useInterface();
  const texts = laboratorio.examenProximamente;
  useDocumentTitle(formatTemplate(comun.tituloPagina.examen, { tituloLaboratorio: lab.titulo }));

  return (
    <MessageScreen
      icon="hourglass"
      title={texts.titulo}
      text={texts.texto}
      actions={
        <>
          <ButtonLink to={`/laboratorios/${lab.id}`}>{texts.botonLaboratorio}</ButtonLink>
          <ButtonLink to="/laboratorios" variant="secondary">
            {texts.botonCatalogo}
          </ButtonLink>
        </>
      }
    />
  );
}
