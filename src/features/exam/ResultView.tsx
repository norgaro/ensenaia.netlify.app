// Contenido de P6: nota, aprobado o no, acciones y repaso de las respuestas incorrectas.
import { useId } from "react";
import { Alert } from "@/components/Alert.tsx";
import { ButtonLink } from "@/components/Button.tsx";
import { PageTitle } from "@/components/PageTitle.tsx";
import { useInterface } from "@/content/ContentProvider.tsx";
import { formatTemplate } from "@/content/format.ts";
import type { Lab } from "@/content/schemas.ts";
import { useDocumentTitle } from "@/hooks/useDocumentTitle.ts";
import type { ExamResult } from "./ExamAttemptContext.tsx";
import { MistakeList } from "./MistakeList.tsx";
import styles from "./ResultPage.module.css";

interface ResultViewProps {
  lab: Lab;
  result: ExamResult;
}

export function ResultView({ lab, result }: ResultViewProps) {
  const { comun, resultado, laboratorio } = useInterface();
  const announcementId = useId();
  const { score, bestPercent, wasApproved } = result;
  const labPath = `/laboratorios/${lab.id}`;
  const examPath = `${labPath}/examen`;
  useDocumentTitle(
    formatTemplate(comun.tituloPagina.resultado, {
      tituloLaboratorio: lab.titulo,
    }),
  );

  const values = {
    nota: score.percent,
    correctas: score.correct,
    total: score.total,
  };
  const announcement = formatTemplate(
    score.passed ? resultado.anuncio.aprobaste : resultado.anuncio.noAprobaste,
    values,
  );
  // Ya estaba aprobado y este intento sacó menos: se aclara que sigue aprobado (HU-08-CA7).
  const keepsBest = wasApproved && score.percent < bestPercent;

  return (
    <div className={styles.page}>
      {/* Al llegar, el foco va al título y se lee el resultado completo (HU-08-CA1). */}
      <PageTitle describedBy={announcementId}>
        {formatTemplate(resultado.titulo, { tituloLaboratorio: lab.titulo })}
      </PageTitle>
      <p id={announcementId} className="visually-hidden">
        {announcement}
      </p>

      {!result.saved && (
        <Alert variant="warning" role="alert">
          <p>{resultado.noSePudoGuardar}</p>
        </Alert>
      )}
      {result.completedLevel !== null && (
        <Alert variant="success" className={styles.levelComplete}>
          <p>
            {formatTemplate(resultado.nivelCompleto, {
              nivel: result.completedLevel,
            })}
          </p>
          {/* HU-09-CA1: junto a la felicitación, el acceso al certificado del nivel. */}
          <ButtonLink
            to={`/niveles/${result.completedLevel}/certificado`}
            className={styles.certificateAction}
          >
            {resultado.botonCertificado}
          </ButtonLink>
        </Alert>
      )}

      <div className={styles.summary}>
        <Alert
          variant={score.passed ? "success" : "warning"}
          title={
            score.passed
              ? resultado.aprobaste.titulo
              : keepsBest
                ? resultado.noAprobaste.tituloYaAprobado
                : resultado.noAprobaste.titulo
          }
          className={styles.scoreCard}
        >
          <p className={styles.score}>
            {formatTemplate(resultado.nota, { nota: score.percent })}
          </p>
          <p>
            {formatTemplate(resultado.correctas, {
              correctas: score.correct,
              total: score.total,
            })}
          </p>
          {score.passed && !keepsBest && (
            <p>
              {formatTemplate(resultado.aprobaste.mejorNota, {
                nota: bestPercent,
              })}
            </p>
          )}
          {keepsBest && (
            <p>
              {formatTemplate(resultado.mejorNotaSigue, { nota: bestPercent })}
            </p>
          )}
          {!score.passed && (
            <>
              <p>
                {formatTemplate(resultado.noAprobaste.paraAprobar, {
                  necesarias: score.required,
                  total: score.total,
                })}
              </p>
              <p>{resultado.noAprobaste.animo}</p>
            </>
          )}
        </Alert>

        <div className={styles.actions}>
          {score.passed ? (
            <>
              <ButtonLink to="/laboratorios">
                {resultado.botonLaboratorios}
              </ButtonLink>
              <ButtonLink to={examPath} variant="secondary">
                {laboratorio.aprobado.botonRepetir}
              </ButtonLink>
            </>
          ) : (
            <>
              <ButtonLink to={examPath}>{resultado.botonReintentar}</ButtonLink>
              <ButtonLink to={labPath} variant="secondary">
                {resultado.botonVideo}
              </ButtonLink>
              <ButtonLink to="/laboratorios" variant="secondary">
                {resultado.botonLaboratorios}
              </ButtonLink>
            </>
          )}
        </div>
      </div>

      {score.mistakes.length === 0 ? (
        <Alert variant="success">
          <p>{resultado.todasBien}</p>
        </Alert>
      ) : (
        <MistakeList mistakes={score.mistakes} />
      )}
    </div>
  );
}
