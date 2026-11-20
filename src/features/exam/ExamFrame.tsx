// Marco del «modo concentración» (ux.md §7.1, HU-07-CA9): sin navegación principal ni pie;
// cabecera mínima con el nombre del examen y «Salir del examen».
import { useRef, type ReactNode } from 'react';
import { Button } from '@/components/Button.tsx';
import { OfflineBanner } from '@/app/OfflineBanner.tsx';
import { SkipLink } from '@/app/SkipLink.tsx';
import styles from './ExamFrame.module.css';

interface ExamFrameProps {
  /** «Examen: [título del laboratorio]». */
  title: string;
  exitLabel: string;
  onExit(): void;
  children: ReactNode;
}

export function ExamFrame({ title, exitLabel, onExit, children }: ExamFrameProps) {
  const mainRef = useRef<HTMLElement>(null);

  return (
    <div className={styles.layout}>
      <SkipLink targetRef={mainRef} />
      <header className={styles.header}>
        <div className={styles.inner}>
          <p className={styles.title}>{title}</p>
          <Button variant="secondary" className={styles.exit} onClick={onExit}>
            {exitLabel}
          </Button>
        </div>
      </header>
      <main id="contenido" ref={mainRef} tabIndex={-1} className={styles.main}>
        <OfflineBanner />
        {children}
      </main>
    </div>
  );
}
