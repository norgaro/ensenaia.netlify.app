// Botón «Hacer el examen»: no disponible (aria-disabled, sigue enfocable y con ayuda) hasta que
// el video se vea entero; después lleva a /laboratorios/:labId/examen (HU-05-CA4, D-06).
// Si el laboratorio ya está aprobado: «Hacer el examen de nuevo», secundario (HU-08-CA10).
import { useId } from 'react';
import { Button, ButtonLink } from '@/components/Button.tsx';
import { useInterface } from '@/content/ContentProvider.tsx';
import styles from './LabPage.module.css';

interface ExamActionProps {
  labId: string;
  enabled: boolean;
  /** Laboratorio ya aprobado: «Hacer el examen de nuevo» como secundario (HU-08-CA10). */
  approved?: boolean;
}

export function ExamAction({ labId, enabled, approved = false }: ExamActionProps) {
  const { laboratorio } = useInterface();
  const helpId = useId();

  if (approved) {
    return (
      <div className={styles.action}>
        <ButtonLink to={`/laboratorios/${labId}/examen`} variant="secondary">
          {laboratorio.aprobado.botonRepetir}
        </ButtonLink>
      </div>
    );
  }

  if (enabled) {
    return (
      <div className={styles.action}>
        <ButtonLink to={`/laboratorios/${labId}/examen`}>{laboratorio.botonExamen}</ButtonLink>
      </div>
    );
  }

  return (
    <div className={styles.action}>
      {/* No disponible: al activarlo no hace nada; la ayuda explica cómo habilitarlo. */}
      <Button aria-disabled="true" aria-describedby={helpId} onClick={(event) => event.preventDefault()}>
        {laboratorio.botonExamen}
      </Button>
      <p id={helpId} className={styles.help}>
        {laboratorio.ayudaExamen}
      </p>
    </div>
  );
}
