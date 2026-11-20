// Intento de examen y último resultado, solo en memoria (arquitectura §6.1, ux.md §8, ADR-07).
// Se pierden al recargar: así lo pide el diseño. El progreso guardado lo maneja progressStore.
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import type { Lab } from '@/content/schemas.ts';
import type { RandomSource } from '@/lib/shuffle.ts';
import {
  answerQuestion,
  createAttempt,
  goToNext,
  goToPrevious,
  type ExamAttempt,
  type ExamScore,
} from './attempt.ts';

/** Resultado del último intento terminado, para mostrar en P6. */
export interface ExamResult {
  labId: string;
  score: ExamScore;
  /** Mejor nota guardada después de este intento. */
  bestPercent: number;
  /** El laboratorio ya estaba aprobado antes de este intento. */
  wasApproved: boolean;
  /** false si el navegador no dejó guardar el resultado (HU-08-CA13). */
  saved: boolean;
  /** Número del nivel que quedó completo con este intento, o null. */
  completedLevel: number | null;
}

interface ExamAttemptContextValue {
  attempt: ExamAttempt | null;
  result: ExamResult | null;
  /** Empieza un intento nuevo con preguntas y opciones mezcladas; borra el resultado anterior. */
  start(lab: Lab): void;
  answer(questionId: string, optionId: string): void;
  next(): void;
  previous(): void;
  /** Termina el intento y guarda el resultado en memoria. */
  finish(result: ExamResult): void;
  /** Descarta el intento en curso sin guardar nada (D2, salir de la pantalla). */
  abandon(): void;
}

const ExamAttemptContext = createContext<ExamAttemptContextValue | null>(null);

interface ExamAttemptProviderProps {
  /** Generador aleatorio de la mezcla (inyectable para tests deterministas, ADR-11). */
  random?: RandomSource;
  children: ReactNode;
}

export function ExamAttemptProvider({ random = Math.random, children }: ExamAttemptProviderProps) {
  const [attempt, setAttempt] = useState<ExamAttempt | null>(null);
  const [result, setResult] = useState<ExamResult | null>(null);

  const start = useCallback(
    (lab: Lab) => {
      setResult(null);
      setAttempt(createAttempt(lab, random));
    },
    [random],
  );
  const answer = useCallback((questionId: string, optionId: string) => {
    setAttempt((current) => (current === null ? current : answerQuestion(current, questionId, optionId)));
  }, []);
  const next = useCallback(() => setAttempt((current) => (current === null ? current : goToNext(current))), []);
  const previous = useCallback(
    () => setAttempt((current) => (current === null ? current : goToPrevious(current))),
    [],
  );
  const finish = useCallback((finished: ExamResult) => {
    setAttempt(null);
    setResult(finished);
  }, []);
  const abandon = useCallback(() => setAttempt(null), []);

  const value = useMemo(
    () => ({ attempt, result, start, answer, next, previous, finish, abandon }),
    [attempt, result, start, answer, next, previous, finish, abandon],
  );

  return <ExamAttemptContext.Provider value={value}>{children}</ExamAttemptContext.Provider>;
}

export function useExamAttempt(): ExamAttemptContextValue {
  const value = useContext(ExamAttemptContext);
  if (value === null) throw new Error('useExamAttempt() se usó fuera de <ExamAttemptProvider>.');
  return value;
}
