// Título de pantalla (<h1>). Recibe el foco al cambiar de pantalla (tabindex="-1", docs/ux.md §4.1).
import type { ReactNode } from 'react';

interface PageTitleProps {
  children: ReactNode;
  className?: string;
  /** id de un texto que se lee junto al título al recibir el foco (p. ej. el resultado del examen). */
  describedBy?: string;
}

export function PageTitle({ children, className, describedBy }: PageTitleProps) {
  return (
    <h1 tabIndex={-1} className={className} aria-describedby={describedBy}>
      {children}
    </h1>
  );
}
