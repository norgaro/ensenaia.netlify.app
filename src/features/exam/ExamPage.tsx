// P5 — Examen (`/laboratorios/:labId/examen`) — HU-07 (ux.md §7.1, arquitectura §3).
// Una pregunta por vista, «Anterior» conserva respuestas, salir pide confirmación (D2).
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { useBlocker, useNavigate, type BlockerFunction } from 'react-router';
import { Button } from '@/components/Button.tsx';
import { ConfirmDialog } from '@/components/ConfirmDialog.tsx';
import { LoadingState } from '@/components/LoadingState.tsx';
import { ProgressBar } from '@/components/ProgressBar.tsx';
import { useContent, useInterface } from '@/content/ContentProvider.tsx';
import { formatTemplate } from '@/content/format.ts';
import type { Lab } from '@/content/schemas.ts';
import { useDocumentTitle } from '@/hooks/useDocumentTitle.ts';
import { useProgressStore } from '@/progress/ProgressProvider.tsx';
import { currentQuestion, gradeAttempt, isCurrentAnswered, isLastQuestion } from './attempt.ts';
import { useExamAttempt } from './ExamAttemptContext.tsx';
import { ExamFrame } from './ExamFrame.tsx';
import { QuestionView } from './QuestionView.tsx';
import { recordAttempt } from './recordAttempt.ts';
import styles from './ExamPage.module.css';

interface ExamPageProps {
  lab: Lab;
}

export function ExamPage({ lab }: ExamPageProps) {
  const { comun, examen } = useInterface();
  const labs = useContent().laboratorios ?? [];
  const store = useProgressStore();
  const navigate = useNavigate();
  const exam = useExamAttempt();
  const { start, abandon, answer, next, previous, finish } = exam;
  const attempt = exam.attempt?.labId === lab.id ? exam.attempt : null;
  const inProgress = attempt !== null;

  const labPath = `/laboratorios/${lab.id}`;
  const headingRef = useRef<HTMLHeadingElement>(null);
  const counterId = useId();
  const helpId = useId();
  const [exitOpen, setExitOpen] = useState(false);
  // true cuando la salida ya está decidida (terminar o confirmar D2): no se vuelve a bloquear.
  const leavingRef = useRef(false);

  useDocumentTitle(formatTemplate(comun.tituloPagina.examen, { tituloLaboratorio: lab.titulo }));

  useEffect(() => {
    // Cada vez que se entra a P5 empieza un intento nuevo (mezclado); al irse, se descarta.
    leavingRef.current = false;
    start(lab);
    return () => abandon();
  }, [lab, start, abandon]);

  // «Atrás» del navegador o cualquier navegación interna: se intercepta y se abre D2 (HU-07-CA7).
  const shouldBlock = useCallback<BlockerFunction>(
    ({ currentLocation, nextLocation }) =>
      !leavingRef.current && currentLocation.pathname !== nextLocation.pathname,
    [],
  );
  const blocker = useBlocker(shouldBlock);

  useEffect(() => {
    // Cerrar o recargar la pestaña con un intento en curso: aviso nativo (HU-07-CA8).
    if (!inProgress) return undefined;
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      // Navegadores más viejos necesitan returnValue para mostrar el aviso.
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [inProgress]);

  const questions = attempt?.questions;
  const current = attempt?.current;
  useEffect(() => {
    // Al empezar y al cambiar de pregunta, el foco va al enunciado (HU-07-CA13).
    if (current !== undefined) headingRef.current?.focus();
  }, [questions, current]);

  const dialogOpen = exitOpen || blocker.state === 'blocked';

  function stay() {
    if (blocker.state === 'blocked') blocker.reset();
    setExitOpen(false);
  }

  function leave() {
    // Salir sin guardar nada: el progreso no cambia (HU-07-CA7).
    leavingRef.current = true;
    setExitOpen(false);
    abandon();
    if (blocker.state === 'blocked') {
      if (blocker.location.pathname === labPath) {
        blocker.proceed();
        return;
      }
      blocker.reset();
    }
    navigate(labPath, { replace: true });
  }

  const title = formatTemplate(examen.encabezado, { tituloLaboratorio: lab.titulo });
  const openExit = () => setExitOpen(true);

  if (attempt === null) {
    return (
      <ExamFrame title={title} exitLabel={examen.botonSalir} onExit={openExit}>
        <LoadingState />
      </ExamFrame>
    );
  }

  const question = currentQuestion(attempt);
  const answered = isCurrentAnswered(attempt);
  const last = isLastQuestion(attempt);
  const total = attempt.questions.length;
  const counter = formatTemplate(examen.contador, { actual: attempt.current + 1, total });

  function handleNext() {
    if (attempt === null || !isCurrentAnswered(attempt)) return;
    if (!isLastQuestion(attempt)) {
      next();
      return;
    }
    const result = recordAttempt(store, lab, labs, gradeAttempt(attempt));
    leavingRef.current = true;
    finish(result);
    // Con replace: «atrás» desde el resultado vuelve a P4, no al examen (HU-08-CA9).
    navigate(`${labPath}/resultado`, { replace: true });
  }

  return (
    <ExamFrame title={title} exitLabel={examen.botonSalir} onExit={openExit}>
      <div className={styles.page}>
        <div className={styles.progress}>
          <p id={counterId} className={styles.counter} aria-live="polite">
            {counter}
          </p>
          <ProgressBar value={attempt.current + 1} max={total} valueText={counter} label={examen.progresoEtiqueta} />
        </div>
        <QuestionView
          key={question.id}
          question={question}
          selected={attempt.answers[question.id]}
          onAnswer={(optionId) => answer(question.id, optionId)}
          headingRef={headingRef}
        />
        <div className={styles.actions}>
          <div className={styles.nextAction}>
            <Button
              aria-disabled={answered ? undefined : 'true'}
              aria-describedby={answered ? undefined : helpId}
              onClick={handleNext}
            >
              {last ? examen.botonVerResultado : examen.botonSiguiente}
            </Button>
            {!answered && (
              <p id={helpId} className={styles.help}>
                {examen.ayudaElegir}
              </p>
            )}
          </div>
          {attempt.current > 0 && (
            <Button variant="secondary" className={styles.previous} onClick={previous}>
              {examen.botonAnterior}
            </Button>
          )}
        </div>
      </div>
      {dialogOpen && (
        <ConfirmDialog
          title={examen.dialogoSalir.titulo}
          text={examen.dialogoSalir.texto}
          cancelLabel={examen.dialogoSalir.botonQuedarse}
          confirmLabel={examen.dialogoSalir.botonSalir}
          onCancel={stay}
          onConfirm={leave}
        />
      )}
    </ExamFrame>
  );
}
