// Pie de página (D-11).
import { useInterface } from '@/content/ContentProvider.tsx';
import styles from './SiteFooter.module.css';

export function SiteFooter() {
  const { comun } = useInterface();
  return (
    <footer className={styles.footer}>
      <p className={styles.inner}>{comun.pie}</p>
    </footer>
  );
}
