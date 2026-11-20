// Barra de progreso accesible; el texto visible ("Sección 2 de 5") lo pone quien la usa.
import styles from './ProgressBar.module.css';

interface ProgressBarProps {
  value: number;
  max: number;
  /** Texto que leen los lectores de pantalla, p. ej. "Sección 2 de 5". */
  valueText: string;
  /** id del texto visible que nombra la barra. */
  labelledBy?: string;
  /** Nombre accesible de la barra, si no hay un texto visible que la nombre. */
  label?: string;
}

export function ProgressBar({ value, max, valueText, labelledBy, label }: ProgressBarProps) {
  const percent = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  return (
    <div
      className={styles.track}
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={valueText}
      aria-labelledby={labelledBy}
      aria-label={label}
    >
      <div className={styles.fill} style={{ width: `${percent}%` }} />
    </div>
  );
}
