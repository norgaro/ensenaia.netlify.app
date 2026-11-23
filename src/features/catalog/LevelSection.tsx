// Nivel habilitado: título, avance «N de 3 aprobados» con barra y tarjetas (HU-04, HU-06-CA2).
// Completado: insignia «Completado» y botón al certificado (HU-09-CA2, CA3; se deriva del progreso).
import { useId } from 'react';
import { ProgressBar } from '@/components/ProgressBar.tsx';
import { StatusBadge } from '@/components/StatusBadge.tsx';
import { useInterface } from '@/content/ContentProvider.tsx';
import { formatTemplate } from '@/content/format.ts';
import type { Lab, Level } from '@/content/schemas.ts';
import type { Progress } from '@/progress/progressSchema.ts';
import { isLevelCompleted, labStatus, levelProgress } from '@/progress/selectors.ts';
import { LabCard } from './LabCard.tsx';
import { LevelCertificateCta } from './LevelCertificateCta.tsx';
import styles from './Catalog.module.css';

interface LevelSectionProps {
  level: Level;
  labs: readonly Lab[];
  progress: Progress;
}

export function LevelSection({ level, labs, progress }: LevelSectionProps) {
  const { laboratorios } = useInterface();
  const headingId = useId();
  const progressLabelId = useId();
  const { approved, total } = levelProgress(progress, labs, level.numero);
  const progressText = formatTemplate(laboratorios.avance, { aprobados: approved, total });
  const levelLabs = labs.filter((lab) => lab.nivel === level.numero);
  const completed = isLevelCompleted(progress, labs, level.numero);

  return (
    <section aria-labelledby={headingId} className={styles.level}>
      <div className={styles.levelHeader}>
        <div className={styles.levelTitle}>
          <h2 id={headingId}>{level.titulo}</h2>
          {completed && <StatusBadge tone="success">{laboratorios.nivelCompletado}</StatusBadge>}
        </div>
        <p className={styles.levelDescription}>{level.descripcion}</p>
        <div className={styles.progress}>
          <span id={progressLabelId} className="visually-hidden">
            {laboratorios.avanceEtiqueta}
          </span>
          <p className={styles.progressText}>{progressText}</p>
          <ProgressBar value={approved} max={total} valueText={progressText} labelledBy={progressLabelId} />
        </div>
        {completed ? (
          <LevelCertificateCta level={level.numero} certificate={progress.certificados[String(level.numero)]} />
        ) : (
          <p className={styles.recommendation}>{laboratorios.recomendacionOrden}</p>
        )}
      </div>
      <ul className={styles.cards}>
        {levelLabs.map((lab) => (
          <LabCard key={lab.id} lab={lab} status={labStatus(progress, lab.id)} />
        ))}
      </ul>
    </section>
  );
}
