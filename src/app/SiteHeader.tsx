// Cabecera: nombre de la app (enlace al inicio) y navegación principal.
import { Link } from 'react-router';
import { Icon } from '@/components/Icon.tsx';
import { useInterface } from '@/content/ContentProvider.tsx';
import { MainNav } from './MainNav.tsx';
import styles from './SiteHeader.module.css';

export function SiteHeader() {
  const { comun } = useInterface();
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link to="/" className={styles.brand}>
          <Icon name="sparkle" className={styles.brandIcon} />
          {comun.nombreApp}
        </Link>
        <MainNav />
      </div>
    </header>
  );
}
