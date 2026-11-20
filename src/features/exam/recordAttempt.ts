// Al terminar un intento: guarda intentos / mejor nota / aprobado y arma el resultado para P6.
import type { Lab } from '@/content/schemas.ts';
import type { ProgressStore } from '@/progress/progressStore.ts';
import { isLevelCompleted, labStatus } from '@/progress/selectors.ts';
import type { ExamScore } from './attempt.ts';
import type { ExamResult } from './ExamAttemptContext.tsx';

export function recordAttempt(
  store: ProgressStore,
  lab: Lab,
  labs: readonly Lab[],
  score: ExamScore,
): ExamResult {
  const before = store.getState().progress;
  const wasApproved = labStatus(before, lab.id) === 'aprobado';
  const levelWasCompleted = isLevelCompleted(before, labs, lab.nivel);

  store.recordExamResult(lab.id, { percent: score.percent, passed: score.passed });

  const after = store.getState();
  const levelCompletedNow = !levelWasCompleted && isLevelCompleted(after.progress, labs, lab.nivel);
  return {
    labId: lab.id,
    score,
    bestPercent: after.progress.laboratorios[lab.id]?.mejorNota ?? score.percent,
    wasApproved,
    saved: after.persistence === 'local' && !after.saveFailed,
    completedLevel: levelCompletedNow ? lab.nivel : null,
  };
}
