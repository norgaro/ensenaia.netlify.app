// Tarjeta-opción grande de la bienvenida: un enlace con aspecto de tarjeta.
// Su nombre accesible es el título + la línea de apoyo (docs/ux.md §5.1).
import { Link } from 'react-router';
import { Icon, type IconName } from '@/components/Icon.tsx';
import styles from './OptionCard.module.css';

interface OptionCardProps {
  to: string;
  icon: IconName;
  title: string;
  /** Línea de apoyo; puede faltar si el contenido de la bienvenida no se pudo cargar. */
  support?: string;
}

export function OptionCard({ to, icon, title, support }: OptionCardProps) {
  return (
    <Link to={to} className={styles.card}>
      <Icon name={icon} className={styles.icon} />
      <span className={styles.texts}>
        <span className={styles.title}>{title}</span>
        {support !== undefined && (
          <>
            {/* Espacio para que el nombre accesible no junte el título con la línea de apoyo. */}{' '}
            <span className={styles.support}>{support}</span>
          </>
        )}
      </span>
      <Icon name="chevronRight" className={styles.arrow} />
    </Link>
  );
}
