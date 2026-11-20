// Una pregunta: grupo de botones de radio con el enunciado como leyenda (HU-07-CA2, CA13).
// Elegir no avanza solo ni dice si es correcta (HU-07-CA3, CA9).
import type { Ref } from 'react';
import { Icon } from '@/components/Icon.tsx';
import type { Question } from '@/content/schemas.ts';
import styles from './ExamPage.module.css';

interface QuestionViewProps {
  question: Question;
  /** Id de la opción elegida, si hay. */
  selected: string | undefined;
  onAnswer(optionId: string): void;
  /** El enunciado (<h1>) recibe el foco al cambiar de pregunta. */
  headingRef: Ref<HTMLHeadingElement>;
}

export function QuestionView({ question, selected, onAnswer, headingRef }: QuestionViewProps) {
  return (
    <fieldset className={styles.fieldset}>
      <legend className={styles.legend}>
        <h1 ref={headingRef} tabIndex={-1} className={styles.question}>
          {question.enunciado}
        </h1>
      </legend>
      <div className={styles.options}>
        {question.opciones.map((option) => {
          const isSelected = selected === option.id;
          return (
            <label key={option.id} className={isSelected ? `${styles.option} ${styles.selected}` : styles.option}>
              <input
                type="radio"
                className={styles.radio}
                name={`pregunta-${question.id}`}
                value={option.id}
                checked={isSelected}
                onChange={() => onAnswer(option.id)}
              />
              <span className={styles.optionText}>{option.texto}</span>
              {isSelected && <Icon name="check" className={styles.check} />}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
