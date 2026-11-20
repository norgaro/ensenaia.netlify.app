// P4 — Laboratorio: objetivo + video (`/laboratorios/:labId`) — HU-05 (docs/ux.md §6.2).
import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useParams } from 'react-router';
import { Alert } from '@/components/Alert.tsx';
import { BackLink } from '@/components/BackLink.tsx';
import { ContentErrorPage } from '@/components/ContentErrorPage.tsx';
import { PageTitle } from '@/components/PageTitle.tsx';
import { useContent, useInterface } from '@/content/ContentProvider.tsx';
import { formatTemplate } from '@/content/format.ts';
import type { Lab } from '@/content/schemas.ts';
import { useDocumentTitle } from '@/hooks/useDocumentTitle.ts';
import { NotFoundPage } from '@/features/not-found/NotFoundPage.tsx';
import { StorageNotices } from '@/features/catalog/StorageNotices.tsx';
import { useProgressState, useProgressStore } from '@/progress/ProgressProvider.tsx';
import { isVideoWatched, labStatus } from '@/progress/selectors.ts';
import { ExamAction } from './ExamAction.tsx';
import { labNoticeFrom, NOTICE_FIRST_VIDEO, NOTICE_RESULT_UNAVAILABLE } from './labNotice.ts';
import { LabVideo } from './LabVideo.tsx';
import { VideoStatusMessage } from './VideoStatusMessage.tsx';
import styles from './LabPage.module.css';

export function LabPage() {
  const { labId } = useParams();
  const { laboratorios } = useContent();
  if (laboratorios === null) return <ContentErrorPage />;
  const lab = laboratorios.find((item) => item.id === labId);
  // Laboratorio inexistente: página no encontrada, variante «laboratorio» (HU-04-CA6).
  if (lab === undefined) return <NotFoundPage variant="laboratorio" />;
  return <LabView key={lab.id} lab={lab} />;
}

/** Desplaza suavemente hasta el elemento si quedó fuera de la vista (sin movimiento si se pidió). */
function scrollIntoViewIfNeeded(element: HTMLElement | null): void {
  if (element === null || typeof element.scrollIntoView !== 'function') return;
  const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  element.scrollIntoView({ block: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' });
}

function LabView({ lab }: { lab: Lab }) {
  const { comun, laboratorio, video, resultado } = useInterface();
  const store = useProgressStore();
  const { progress } = useProgressState();
  const location = useLocation();
  const [finishedNow, setFinishedNow] = useState(false);
  const actionRef = useRef<HTMLDivElement>(null);
  useDocumentTitle(formatTemplate(comun.tituloPagina.laboratorio, { tituloLaboratorio: lab.titulo }));

  const watched = isVideoWatched(progress, lab.id);
  const labProgress = progress.laboratorios[lab.id];
  // Mejor nota si el laboratorio está aprobado (HU-08-CA10); si no, null.
  const approvedScore = labStatus(progress, lab.id) === 'aprobado' ? (labProgress?.mejorNota ?? null) : null;
  const notice = labNoticeFrom(location.state);
  const showFirstVideoNotice = !watched && notice === NOTICE_FIRST_VIDEO;
  const showResultUnavailable = notice === NOTICE_RESULT_UNAVAILABLE;

  const markWatched = useCallback(
    (origin: 'reproductor' | 'manual') => {
      // El aviso «¡Terminaste el video!» es para la primera vez; después se ve «Video visto».
      if (!isVideoWatched(store.getState().progress, lab.id)) setFinishedNow(true);
      store.markVideoWatched(lab.id, origin);
    },
    [store, lab.id],
  );
  const handleEnded = useCallback(() => markWatched('reproductor'), [markWatched]);
  const handleManualWatched = useCallback(() => markWatched('manual'), [markWatched]);

  useEffect(() => {
    // Al habilitarse el examen se acerca el botón a la vista, sin robar el foco.
    if (finishedNow) scrollIntoViewIfNeeded(actionRef.current);
  }, [finishedNow]);

  return (
    <div className={styles.page}>
      <BackLink to="/laboratorios">{laboratorio.volver}</BackLink>
      {showFirstVideoNotice && (
        <Alert variant="info" role="status">
          <p>{laboratorio.avisoPrimeroVideo}</p>
        </Alert>
      )}
      {showResultUnavailable && (
        <Alert variant="info" role="status">
          <p>{resultado.noDisponible}</p>
        </Alert>
      )}
      <StorageNotices showAll={false} />
      <div className={styles.layout}>
        <header className={styles.header}>
          <p className={styles.label}>{formatTemplate(laboratorio.rotulo, { numero: lab.orden })}</p>
          <PageTitle>{lab.titulo}</PageTitle>
          <h2 className={styles.objectiveTitle}>{laboratorio.objetivoTitulo}</h2>
          <p className={styles.objective}>{lab.objetivo}</p>
        </header>
        <div className={styles.video}>
          <LabVideo lab={lab} onEnded={handleEnded} onManualWatched={handleManualWatched} />
          {lab.video.tieneSubtitulos && <p className={styles.help}>{video.ayudaSubtitulos}</p>}
        </div>
        <div className={styles.status} ref={actionRef}>
          <VideoStatusMessage watched={watched} finishedNow={finishedNow} approvedScore={approvedScore} />
          <ExamAction labId={lab.id} enabled={watched} approved={approvedScore !== null} />
        </div>
      </div>
    </div>
  );
}
