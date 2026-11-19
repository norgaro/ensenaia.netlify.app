// Título de pantalla (<h1>). Recibe el foco al cambiar de pantalla (tabindex="-1", docs/ux.md §4.1).
import type { ReactNode } from 'react';

interface PageTitleProps {
  children: ReactNode;
  className?: string;
}

export function PageTitle({ children, className }: PageTitleProps) {
  return (
    <h1 tabIndex={-1} className={className}>
      {children}
    </h1>
  );
}
