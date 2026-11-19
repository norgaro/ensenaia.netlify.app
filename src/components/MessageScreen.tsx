// Plantilla de pantalla de mensaje (P8 no encontrada, P9 error inesperado):
// ilustración decorativa, título, texto y dos acciones, en una columna de lectura centrada.
import type { ReactNode } from 'react';
import { Icon, type IconName } from './Icon.tsx';
import { PageTitle } from './PageTitle.tsx';
import styles from './MessageScreen.module.css';

interface MessageScreenProps {
  icon: IconName;
  title: string;
  text: string;
  /** Botón principal y secundario, en ese orden. */
  actions: ReactNode;
}

export function MessageScreen({ icon, title, text, actions }: MessageScreenProps) {
  return (
    <div className={styles.screen}>
      <Icon name={icon} size={64} className={styles.illustration} />
      <PageTitle>{title}</PageTitle>
      <p className={styles.text}>{text}</p>
      <div className={styles.actions}>{actions}</div>
    </div>
  );
}
