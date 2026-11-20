// P6 — Resultado (`/laboratorios/:labId/resultado`) — HU-08 (ux.md §7.2, arquitectura §3).
// Sin un intento terminado en memoria (recarga, enlace guardado) vuelve a P4 con aviso (HU-08-CA8).
import { Navigate, useParams } from 'react-router';
import { ContentErrorPage } from '@/components/ContentErrorPage.tsx';
import { useContent } from '@/content/ContentProvider.tsx';
import { NOTICE_RESULT_UNAVAILABLE, type LabNoticeState } from '@/features/lab/labNotice.ts';
import { NotFoundPage } from '@/features/not-found/NotFoundPage.tsx';
import { useExamAttempt } from './ExamAttemptContext.tsx';
import { ResultView } from './ResultView.tsx';

export function ResultPage() {
  const { labId } = useParams();
  const { laboratorios } = useContent();
  const { result } = useExamAttempt();

  if (laboratorios === null) return <ContentErrorPage />;
  const lab = laboratorios.find((item) => item.id === labId);
  if (lab === undefined) return <NotFoundPage variant="laboratorio" />;
  if (result === null || result.labId !== lab.id) {
    const state: LabNoticeState = { aviso: NOTICE_RESULT_UNAVAILABLE };
    return <Navigate to={`/laboratorios/${lab.id}`} replace state={state} />;
  }
  return <ResultView lab={lab} result={result} />;
}
