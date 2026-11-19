// Ilustración decorativa de la bienvenida (sin texto, oculta a lectores de pantalla).
import styles from './WelcomePage.module.css';

export function WelcomeIllustration() {
  return (
    <svg
      className={styles.illustration}
      viewBox="0 0 200 120"
      aria-hidden="true"
      focusable="false"
    >
      <rect x="30" y="18" width="140" height="90" rx="14" fill="var(--color-primario-suave)" />
      <rect x="48" y="36" width="70" height="10" rx="5" fill="var(--color-primario)" />
      <rect x="48" y="56" width="104" height="8" rx="4" fill="var(--color-borde-suave)" />
      <rect x="48" y="72" width="88" height="8" rx="4" fill="var(--color-borde-suave)" />
      <path
        d="M156 10l4.4 12.6L173 27l-12.6 4.4L156 44l-4.4-12.6L139 27l12.6-4.4z"
        fill="var(--color-primario)"
      />
      <circle cx="40" cy="104" r="8" fill="var(--color-exito-fondo)" />
    </svg>
  );
}
