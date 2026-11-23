// Diálogo «Ver más grande» (ux.md §9.1.2, D-22): la hoja completa al mayor tamaño que entra en la
// ventana; en celular, mínimo 640 px en un área con desplazamiento propio (D-21 b). Foco atrapado;
// Esc, «Cerrar» y doble clic sobre la hoja lo cierran y devuelven el foco a «Ver más grande».
// La hoja sigue oculta a lectores (D-20 a): se describe con «Se va a incluir».
import { useId, useRef, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { Button } from '@/components/Button.tsx';
import type { Certificate } from '@/content/schemas.ts';
import { useModalFocus } from '@/hooks/useModalFocus.ts';
import type { CertificateLayout } from './buildCertificateLayout.ts';
import { CertificatePreview } from './CertificatePreview.tsx';
import styles from './CertificatePage.module.css';

interface CertificateZoomDialogProps {
  layout: CertificateLayout;
  texts: Certificate['formulario']['vistaPrevia'];
  /** Texto «Se va a incluir…» ya completado: lo que leen los lectores de pantalla. */
  description: string;
  onClose(): void;
  /** Dónde vuelve el foco al cerrar (si se abrió con doble clic, no había nada enfocado). */
  returnFocusRef?: RefObject<HTMLElement | null>;
}

export function CertificateZoomDialog({
  layout,
  texts,
  description,
  onClose,
  returnFocusRef,
}: CertificateZoomDialogProps) {
  const titleId = useId();
  const descriptionId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  useModalFocus(dialogRef, closeRef, onClose, returnFocusRef);

  return createPortal(
    <div className={styles.zoomBackdrop}>
      <div
        ref={dialogRef}
        className={styles.zoomDialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
      >
        <div className={styles.zoomHeader}>
          <h2 id={titleId} className={styles.zoomTitle}>
            {texts.ampliadaEtiqueta}
          </h2>
          <Button ref={closeRef} variant="secondary" className={styles.zoomClose} onClick={onClose}>
            {texts.cerrar}
          </Button>
        </div>
        <p id={descriptionId} className={styles.help}>
          {description}
        </p>
        {/* Área con desplazamiento propio (solo se desplaza en pantallas chicas): enfocable para moverla con las flechas del teclado
            (WCAG 2.1.1; es la excepción de áreas desplazables a esta regla). */}
        {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex */}
        <div className={styles.zoomScroll} role="region" aria-label={texts.ampliadaEtiqueta} tabIndex={0}>
          <CertificatePreview layout={layout} zoomed onDoubleClick={onClose} />
        </div>
      </div>
    </div>,
    document.body,
  );
}
