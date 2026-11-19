// Aviso con icono y texto. Nunca desaparece solo.
import type { ReactNode } from 'react';
import { Icon, type IconName } from './Icon.tsx';
import styles from './Alert.module.css';

export type AlertVariant = 'info' | 'success' | 'error' | 'warning';

const ICONS: Record<AlertVariant, IconName> = {
  info: 'info',
  success: 'check',
  error: 'error',
  warning: 'warning',
};

interface AlertProps {
  variant: AlertVariant;
  /** Título del aviso (opcional). */
  title?: ReactNode;
  /** Icono distinto del de la variante. */
  icon?: IconName;
  /** "status" para avisos informativos, "alert" para errores que requieren atención. */
  role?: 'status' | 'alert';
  children?: ReactNode;
  className?: string;
}

export function Alert({ variant, title, icon, role, children, className }: AlertProps) {
  return (
    <div role={role} className={[styles.alert, styles[variant], className].filter(Boolean).join(' ')}>
      <Icon name={icon ?? ICONS[variant]} className={styles.icon} />
      <div className={styles.body}>
        {title !== undefined && <p className={styles.title}>{title}</p>}
        {children}
      </div>
    </div>
  );
}
