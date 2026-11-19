// «Saltar al contenido»: primer elemento enfocable, visible solo con foco.
import type { MouseEvent, RefObject } from 'react';
import { useInterface } from '@/content/ContentProvider.tsx';
import styles from './SkipLink.module.css';

interface SkipLinkProps {
  targetRef: RefObject<HTMLElement | null>;
}

export function SkipLink({ targetRef }: SkipLinkProps) {
  const { comun } = useInterface();

  // Se mueve el foco a <main> sin agregar "#contenido" a la dirección.
  function handleClick(event: MouseEvent<HTMLAnchorElement>) {
    const target = targetRef.current;
    if (target === null) return;
    event.preventDefault();
    target.focus();
  }

  return (
    <a href="#contenido" className={styles.skipLink} onClick={handleClick}>
      {comun.saltarAlContenido}
    </a>
  );
}
