// Insignia de estado: pastilla con icono + texto (docs/ux.md §3.5). Nunca depende solo del color.
import { Icon, type IconName } from './Icon.tsx';
import styles from './StatusBadge.module.css';

export type BadgeTone = 'neutral' | 'info' | 'success' | 'warning';

const ICONS: Record<BadgeTone, IconName> = {
  neutral: 'circle',
  info: 'eye',
  success: 'check',
  warning: 'lock',
};

interface StatusBadgeProps {
  tone: BadgeTone;
  children: string;
}

export function StatusBadge({ tone, children }: StatusBadgeProps) {
  return (
    <span className={`${styles.badge} ${styles[tone]}`}>
      <Icon name={ICONS[tone]} size={20} />
      {children}
    </span>
  );
}
