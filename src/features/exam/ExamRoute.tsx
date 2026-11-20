// Ruta de P5: decide qué mostrar antes de cargar el examen (arquitectura §3).
// - Contenido con errores o laboratorio inexistente: con el marco común (navegación incluida).
// - Video no visto: vuelve a P4 con el aviso «Primero mirá el video» (HU-07-CA10).
// - Si no: el examen en modo concentración (se carga en diferido).
import { lazy, Suspense } from 'react';
import { Navigate, useParams } from 'react-router';
import { AppFrame } from '@/app/AppLayout.tsx';
import { ContentErrorPage } from '@/components/ContentErrorPage.tsx';
import { LoadingState } from '@/components/LoadingState.tsx';
import { useContent } from '@/content/ContentProvider.tsx';
import { NOTICE_FIRST_VIDEO, type LabNoticeState } from '@/features/lab/labNotice.ts';
import { NotFoundPage } from '@/features/not-found/NotFoundPage.tsx';
import { useProgressState } from '@/progress/ProgressProvider.tsx';
import { isVideoWatched } from '@/progress/selectors.ts';

const ExamPage = lazy(() => import('./ExamPage.tsx').then((m) => ({ default: m.ExamPage })));

export function ExamRoute() {
  const { labId } = useParams();
  const { laboratorios } = useContent();
  const { progress } = useProgressState();

  if (laboratorios === null) {
    return (
      <AppFrame>
        <ContentErrorPage />
      </AppFrame>
    );
  }
  const lab = laboratorios.find((item) => item.id === labId);
  if (lab === undefined) {
    return (
      <AppFrame>
        <NotFoundPage variant="laboratorio" />
      </AppFrame>
    );
  }
  if (!isVideoWatched(progress, lab.id)) {
    const state: LabNoticeState = { aviso: NOTICE_FIRST_VIDEO };
    return <Navigate to={`/laboratorios/${lab.id}`} replace state={state} />;
  }
  return (
    <Suspense fallback={<LoadingState />}>
      <ExamPage key={lab.id} lab={lab} />
    </Suspense>
  );
}
