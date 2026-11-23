// Campo «Nombre» o «Apellido» (HU-10-CA1, CA6): etiqueta visible, error con icono debajo
// y aviso al llegar al límite de caracteres (ux.md §9.1).
import { forwardRef, useId } from 'react';
import { Icon } from '@/components/Icon.tsx';
import { MAX_NAME_LENGTH, nameLength } from './personName.ts';
import styles from './CertificatePage.module.css';

interface NameFieldProps {
  label: string;
  value: string;
  autoComplete: 'given-name' | 'family-name';
  /** Mensaje de error ya resuelto, o null. */
  error: string | null;
  /** Texto «Llegaste al máximo…», que se muestra al llegar al límite. */
  limitText: string;
  /** id de la ayuda común de los dos campos. */
  helpId: string;
  readOnly: boolean;
  onChange(value: string): void;
}

export const NameField = forwardRef<HTMLInputElement, NameFieldProps>(function NameField(
  { label, value, autoComplete, error, limitText, helpId, readOnly, onChange },
  ref,
) {
  const inputId = useId();
  const errorId = useId();
  const limitId = useId();
  const atLimit = error === null && nameLength(value.trim()) === MAX_NAME_LENGTH;
  const describedBy = [helpId, error !== null ? errorId : null, atLimit ? limitId : null].filter(Boolean).join(' ');

  return (
    <div className={styles.field}>
      <label htmlFor={inputId} className={styles.label}>
        {label}
      </label>
      <input
        ref={ref}
        id={inputId}
        type="text"
        className={styles.input}
        value={value}
        autoComplete={autoComplete}
        spellCheck={false}
        aria-required="true"
        aria-invalid={error !== null}
        aria-describedby={describedBy}
        readOnly={readOnly}
        onChange={(event) => onChange(event.target.value)}
      />
      {error !== null && (
        <p id={errorId} className={styles.fieldError}>
          <Icon name="error" />
          {error}
        </p>
      )}
      {atLimit && (
        <p id={limitId} className={styles.fieldHint}>
          {limitText}
        </p>
      )}
    </div>
  );
});
