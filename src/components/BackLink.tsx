// Enlace «← Volver…» arriba del título.
import { Link } from 'react-router';
import { Icon } from './Icon.tsx';
import styles from './BackLink.module.css';

interface BackLinkProps {
  to: string;
  children: string;
}

export function BackLink({ to, children }: BackLinkProps) {
  return (
    <Link to={to} className={styles.backLink}>
      <Icon name="arrowLeft" />
      {children}
    </Link>
  );
}
