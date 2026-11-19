// Navegación principal: barra inferior en celular, superior desde 768 px (HU-03-CA1).
// La pestaña actual lleva aria-current="page" (lo pone NavLink).
import { NavLink } from 'react-router';
import { Icon, type IconName } from '@/components/Icon.tsx';
import { useInterface } from '@/content/ContentProvider.tsx';
import styles from './MainNav.module.css';

interface NavItem {
  to: string;
  icon: IconName;
  label: string;
  /** Texto corto para la barra inferior del celular (si difiere). */
  shortLabel?: string;
  end?: boolean;
}

export function MainNav() {
  const { nav } = useInterface().comun;
  const items: NavItem[] = [
    { to: '/', icon: 'home', label: nav.inicio, end: true },
    { to: '/introduccion', icon: 'book', label: nav.introduccion, shortLabel: nav.introduccionCorto },
    { to: '/laboratorios', icon: 'flask', label: nav.laboratorios },
  ];

  return (
    <nav aria-label={nav.etiqueta} className={styles.nav}>
      <ul className={styles.list}>
        {items.map((item) => (
          <li key={item.to} className={styles.item}>
            <NavLink
              to={item.to}
              end={item.end}
              className={({ isActive }) => (isActive ? `${styles.link} ${styles.active}` : styles.link)}
            >
              <Icon name={item.icon} />
              {item.shortLabel === undefined ? (
                <span>{item.label}</span>
              ) : (
                <>
                  <span className={styles.shortLabel}>{item.shortLabel}</span>
                  <span className={styles.longLabel}>{item.label}</span>
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
