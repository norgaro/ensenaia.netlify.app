// «Para repasar (N)»: por cada respuesta incorrecta, el enunciado, mi respuesta, la correcta
// y la explicación, con icono y rótulo (no solo color). Sin «minuto del video» (HU-08-CA2, D-04).
import { useId } from 'react';
import { Icon } from '@/components/Icon.tsx';
import { useInterface } from '@/content/ContentProvider.tsx';
import { formatTemplate } from '@/content/format.ts';
import type { Mistake } from './attempt.ts';
import styles from './ResultPage.module.css';

interface MistakeListProps {
  mistakes: readonly Mistake[];
}

export function MistakeList({ mistakes }: MistakeListProps) {
  const { repaso } = useInterface().resultado;
  const titleId = useId();

  return (
    <section className={styles.review} aria-labelledby={titleId}>
      <h2 id={titleId}>{formatTemplate(repaso.titulo, { cantidad: mistakes.length })}</h2>
      <ul className={styles.mistakes}>
        {mistakes.map((mistake) => (
          <li key={mistake.question.id} className={styles.mistake}>
            <h3 className={styles.mistakeLabel}>{formatTemplate(repaso.pregunta, { numero: mistake.number })}</h3>
            <p className={styles.statement}>{mistake.question.enunciado}</p>
            <div className={`${styles.answer} ${styles.wrong}`}>
              <Icon name="error" className={styles.answerIcon} />
              <p>
                <span className={styles.answerLabel}>{repaso.tuRespuesta}</span> {mistake.chosenText}
              </p>
            </div>
            <div className={`${styles.answer} ${styles.right}`}>
              <Icon name="check" className={styles.answerIcon} />
              <p>
                <span className={styles.answerLabel}>{repaso.respuestaCorrecta}</span> {mistake.correctText}
              </p>
            </div>
            <p>
              <span className={styles.answerLabel}>{repaso.porQue}</span> {mistake.question.explicacion}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
