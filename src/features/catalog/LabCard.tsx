// Tarjeta de un laboratorio: toda la tarjeta es un solo enlace (docs/ux.md §6.1, HU-04-CA2).
// Sin aria-label: el nombre accesible sale del contenido visible (título, descripción,
// duración, estado y texto del botón), así contiene la etiqueta visible (WCAG 2.5.3, BUG-S2-01)
// y el estado se lee porque la insignia es texto.
import { Link } from 'react-router';
import { Icon } from '@/components/Icon.tsx';
import { StatusBadge, type BadgeTone } from '@/components/StatusBadge.tsx';
import { useInterface } from '@/content/ContentProvider.tsx';
import { formatTemplate } from '@/content/format.ts';
import type { Lab } from '@/content/schemas.ts';
import { videoMinutes } from '@/lib/duration.ts';
import type { LabStatus } from '@/progress/selectors.ts';
import buttonStyles from '@/components/Button.module.css';
import styles from './Catalog.module.css';

const TONES: Record<LabStatus, BadgeTone> = {
  noIniciado: 'neutral',
  videoVisto: 'info',
  aprobado: 'success',
};

interface LabCardProps {
  lab: Lab;
  status: LabStatus;
}

export function LabCard({ lab, status }: LabCardProps) {
  const { laboratorios, video } = useInterface();
  const statusText = laboratorios.estados[status];
  const actionVariant = status === 'aprobado' ? buttonStyles.secondary : buttonStyles.primary;

  return (
    <li className={styles.cardItem}>
      <Link to={`/laboratorios/${lab.id}`} className={styles.card}>
        <div className={styles.cardHeader}>
          <span className={styles.number} aria-hidden="true">
            {lab.orden}
          </span>
          <h3 className={styles.cardTitle}>{lab.titulo}</h3>
        </div>
        <span className={styles.description}>{lab.descripcion}</span>
        <span className={styles.duration}>
          <Icon name="clock" size={20} />
          {formatTemplate(video.duracion, { minutos: videoMinutes(lab.video.duracionSegundos) })}
        </span>
        <StatusBadge tone={TONES[status]}>{statusText}</StatusBadge>
        <span className={`${buttonStyles.button} ${actionVariant} ${styles.cardAction}`}>
          {laboratorios.botonTarjeta[status]}
          <Icon name="chevronRight" size={20} />
        </span>
      </Link>
    </li>
  );
}
