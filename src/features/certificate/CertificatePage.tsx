// P7 — Nivel completado y certificado (`/niveles/:nivel/certificado`) — HU-09, HU-10 (docs/ux.md §9.1).
// Nivel inválido o inexistente → P8 (HU-10-CA11). Nivel no completado y sin certificado emitido →
// catálogo con aviso (HU-10-CA5). Un certificado ya emitido se conserva aunque el nivel deje de
// figurar completado por contenido nuevo (HU-10-CA10, HU-09-CA4).
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Navigate, useParams } from 'react-router';
import { Alert } from '@/components/Alert.tsx';
import { BackLink } from '@/components/BackLink.tsx';
import { Button } from '@/components/Button.tsx';
import { ContentErrorPage } from '@/components/ContentErrorPage.tsx';
import { Icon } from '@/components/Icon.tsx';
import { PageTitle } from '@/components/PageTitle.tsx';
import { useContent, useInterface } from '@/content/ContentProvider.tsx';
import { formatTemplate } from '@/content/format.ts';
import type { Certificate, Lab } from '@/content/schemas.ts';
import { NOTICE_LEVEL_NOT_COMPLETED, type CatalogNoticeState } from '@/features/catalog/catalogNotice.ts';
import { StorageNotices } from '@/features/catalog/StorageNotices.tsx';
import { NotFoundPage } from '@/features/not-found/NotFoundPage.tsx';
import { useDocumentTitle } from '@/hooks/useDocumentTitle.ts';
import { useProgressState } from '@/progress/ProgressProvider.tsx';
import type { Progress } from '@/progress/progressSchema.ts';
import { isLevelCompleted, labsOfLevel, labStatus } from '@/progress/selectors.ts';
import { buildCertificateLayout } from './buildCertificateLayout.ts';
import { CertificateForm, type NameDraft } from './CertificateForm.tsx';
import { CertificatePreview } from './CertificatePreview.tsx';
import { CertificateZoomDialog } from './CertificateZoomDialog.tsx';
import { formatIssueDate } from './issueDate.ts';
import { parseLevelParam } from './levelParam.ts';
import { preloadPdfTools } from './pdfTools.ts';
import { normalizeName } from './personName.ts';
import { useCertificateDownload, type DownloadStatus } from './useCertificateDownload.ts';
import styles from './CertificatePage.module.css';

export function CertificatePage() {
  const { nivel: param } = useParams();
  const { niveles, laboratorios, certificado } = useContent();
  const { progress } = useProgressState();

  if (niveles === null || laboratorios === null || certificado === null) return <ContentErrorPage />;
  const level = parseLevelParam(param);
  if (level === null || !niveles.niveles.some((item) => item.numero === level)) {
    return <NotFoundPage variant="general" />;
  }
  const issued = progress.certificados[String(level)];
  if (!isLevelCompleted(progress, laboratorios, level) && issued === undefined) {
    const state: CatalogNoticeState = { aviso: NOTICE_LEVEL_NOT_COMPLETED, nivel: level };
    return <Navigate to="/laboratorios" replace state={state} />;
  }
  return <CertificateView key={level} level={level} labs={approvedLabs(progress, laboratorios, level)} texts={certificado} />;
}

/** Laboratorios aprobados del nivel, en el orden del catálogo (son los que van en el certificado). */
function approvedLabs(progress: Progress, labs: readonly Lab[], level: number): Lab[] {
  return labsOfLevel(labs, level).filter((lab) => labStatus(progress, lab.id) === 'aprobado');
}

interface CertificateViewProps {
  level: number;
  labs: Lab[];
  texts: Certificate;
}

function CertificateView({ level, labs, texts }: CertificateViewProps) {
  const { comun, nivel } = useInterface();
  const { progress } = useProgressState();
  const issued = progress.certificados[String(level)];
  const { formulario } = texts;
  const headingId = useId();
  const labTitles = useMemo(() => labs.map((lab) => lab.titulo), [labs]);
  // Fecha de hoy para la vista previa antes de la primera descarga (se fija al abrir la pantalla).
  const [today] = useState(() => new Date());
  const [changing, setChanging] = useState(false);
  const [zoomed, setZoomed] = useState(false);
  const [draft, setDraft] = useState<NameDraft>(() => ({
    firstName: issued?.nombre ?? '',
    lastName: issued?.apellido ?? '',
  }));
  const lastAttempt = useRef<NameDraft | null>(null);
  // Al cerrar la vista ampliada el foco vuelve a «Ver más grande», también si se abrió con doble clic.
  const zoomButtonRef = useRef<HTMLButtonElement>(null);
  const { status, stored, download, resetStatus } = useCertificateDownload({
    level,
    brandName: comun.nombreApp,
    labTitles,
    texts,
    issued,
  });
  useDocumentTitle(formatTemplate(comun.tituloPagina.certificado, { nivel: level }));

  // jsPDF y la fuente se preparan al abrir la pantalla: si después se corta internet, igual funciona.
  useEffect(() => preloadPdfTools(), []);

  const editing = issued === undefined || changing;
  const preparing = status === 'preparing';
  const previewName: NameDraft = editing
    ? { firstName: normalizeName(draft.firstName), lastName: normalizeName(draft.lastName) }
    : { firstName: issued.nombre, lastName: issued.apellido };
  const layout = buildCertificateLayout(
    {
      brandName: comun.nombreApp,
      ...previewName,
      level,
      labTitles,
      issuedOn: formatIssueDate(issued?.emitidoEn ?? today),
      code: issued?.codigo ?? null,
      namePlaceholder: formulario.vistaPrevia.nombreDeEjemplo,
      codePlaceholder: formulario.vistaPrevia.codigoPendiente,
    },
    texts.pdf,
  );

  const includes = formatTemplate(formulario.vistaPrevia.seIncluye, { total: labs.length });

  async function startDownload(names: NameDraft) {
    lastAttempt.current = names;
    const ok = await download(names.firstName, names.lastName);
    if (ok) setChanging(false);
  }

  function startChanging() {
    resetStatus();
    setDraft({ firstName: issued?.nombre ?? '', lastName: issued?.apellido ?? '' });
    setChanging(true);
  }

  function cancelChanging() {
    resetStatus();
    setChanging(false);
  }

  return (
    <div className={styles.page}>
      <BackLink to="/laboratorios">{nivel.volver}</BackLink>
      <StorageNotices showAll={false} />
      <LevelCongrats level={level} labs={labs} />
      <section aria-labelledby={headingId} className={styles.certificate}>
        <h2 id={headingId}>{formulario.titulo}</h2>
        <p className={styles.intro}>{formulario.intro}</p>
        <div className={styles.layout}>
          <div className={styles.formColumn}>
            <DownloadNotices
              texts={formulario}
              status={status}
              stored={stored}
              code={issued?.codigo ?? null}
              onRetry={() => {
                if (lastAttempt.current !== null) void startDownload(lastAttempt.current);
              }}
            />
            {editing ? (
              <CertificateForm
                texts={formulario}
                draft={draft}
                onDraftChange={setDraft}
                changing={changing}
                preparing={preparing}
                onSubmit={(firstName, lastName) => void startDownload({ firstName, lastName })}
                onCancel={cancelChanging}
              />
            ) : (
              <IssuedActions
                texts={formulario}
                level={level}
                issuedOn={formatIssueDate(issued.emitidoEn)}
                code={issued.codigo}
                showSummary={status !== 'success'}
                preparing={preparing}
                onDownload={() => void startDownload({ firstName: issued.nombre, lastName: issued.apellido })}
                onChangeName={startChanging}
              />
            )}
          </div>
          <div className={styles.previewColumn}>
            <p className={styles.previewTitle} aria-hidden="true">
              {formulario.vistaPrevia.titulo}
            </p>
            <CertificatePreview layout={layout} onDoubleClick={() => setZoomed(true)} />
            {/* La nota habla de la hoja, que está oculta a lectores (D-20 a): se oculta igual que el título. */}
            <p className={styles.help} aria-hidden="true">
              {formulario.vistaPrevia.notaReducida}
            </p>
            <Button ref={zoomButtonRef} variant="secondary" onClick={() => setZoomed(true)}>
              {formulario.vistaPrevia.verMasGrande}
            </Button>
            <p className={styles.help}>{includes}</p>
          </div>
        </div>
      </section>
      {zoomed && (
        <CertificateZoomDialog
          layout={layout}
          texts={formulario.vistaPrevia}
          description={includes}
          onClose={() => setZoomed(false)}
          returnFocusRef={zoomButtonRef}
        />
      )}
    </div>
  );
}

/** Felicitación del nivel con los laboratorios aprobados y su mejor nota (ux.md §9.1, momento 1). */
function LevelCongrats({ level, labs }: { level: number; labs: Lab[] }) {
  const { nivel } = useInterface();
  const { progress } = useProgressState();
  return (
    <div className={styles.congrats}>
      <PageTitle>{formatTemplate(nivel.felicitacion.titulo, { nivel: level })}</PageTitle>
      <Alert variant="success">
        <p>{nivel.felicitacion.texto}</p>
        <ul className={styles.labList}>
          {labs.map((lab) => {
            const score = progress.laboratorios[lab.id]?.mejorNota;
            return (
              <li key={lab.id} className={styles.labItem}>
                <Icon name="check" className={styles.labIcon} />
                <span className={styles.labTitle}>{lab.titulo}</span>
                {score !== undefined && score !== null && (
                  <span className={styles.labScore}>
                    {formatTemplate(nivel.felicitacion.notaLaboratorio, { nota: score })}
                  </span>
                )}
              </li>
            );
          })}
        </ul>
      </Alert>
    </div>
  );
}

interface DownloadNoticesProps {
  texts: Certificate['formulario'];
  status: DownloadStatus;
  stored: boolean;
  code: string | null;
  onRetry(): void;
}

/** Avisos de la descarga (HU-10-CA9): éxito con el código, error con «Probar de nuevo». */
function DownloadNotices({ texts, status, stored, code, onRetry }: DownloadNoticesProps) {
  return (
    <>
      {/* Región viva siempre presente: el aviso de éxito se anuncia cuando aparece. */}
      <div role="status" className={styles.form}>
        {status === 'success' && (
          <Alert variant="success">
            <p>{texts.estados.exito}</p>
            {code !== null && <p className={styles.code}>{formatTemplate(texts.estados.codigo, { codigo: code })}</p>}
          </Alert>
        )}
        {status === 'success' && !stored && (
          <Alert variant="warning">
            <p>{texts.estados.noSeGuardo}</p>
          </Alert>
        )}
      </div>
      {status === 'error' && (
        <Alert variant="error" role="alert">
          <p>{texts.estados.error}</p>
          <div className={styles.actions}>
            <Button variant="secondary" onClick={onRetry}>
              {texts.botones.reintentar}
            </Button>
          </div>
        </Alert>
      )}
    </>
  );
}

interface IssuedActionsProps {
  texts: Certificate['formulario'];
  level: number;
  issuedOn: string;
  code: string;
  /** false tras descargar recién: el aviso de éxito ya muestra el código. */
  showSummary: boolean;
  preparing: boolean;
  onDownload(): void;
  onChangeName(): void;
}

/** Certificado ya emitido (HU-10-CA4): «Descargar de nuevo» y «Cambiar mi nombre». */
function IssuedActions({
  texts,
  level,
  issuedOn,
  code,
  showSummary,
  preparing,
  onDownload,
  onChangeName,
}: IssuedActionsProps) {
  return (
    <div className={styles.form} aria-busy={preparing}>
      {showSummary && (
        <Alert variant="info">
          <p>{formatTemplate(texts.estados.yaEmitido, { nivel: level, fecha: issuedOn })}</p>
          <p className={styles.code}>{formatTemplate(texts.estados.codigo, { codigo: code })}</p>
        </Alert>
      )}
      <div className={styles.actions}>
        <Button
          onClick={() => {
            if (!preparing) onDownload();
          }}
          aria-disabled={preparing ? 'true' : undefined}
          aria-busy={preparing}
        >
          {preparing && <span className={styles.spinner} aria-hidden="true" />}
          {preparing ? texts.estados.preparando : texts.botones.descargarDeNuevo}
        </Button>
        <Button variant="secondary" onClick={onChangeName} disabled={preparing}>
          {texts.botones.cambiarNombre}
        </Button>
      </div>
    </div>
  );
}
