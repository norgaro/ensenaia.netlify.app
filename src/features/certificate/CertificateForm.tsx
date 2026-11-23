// Formulario de nombre y apellido (HU-10-CA1, CA6, CA9, CA10; ux.md §9.1).
// Con un campo vacío el botón queda «no disponible» (aria-disabled, sigue enfocable): al tocarlo
// se muestran los errores, un resumen role="alert" y el foco va al primer campo con error.
import { useId, useRef, useState, type FormEvent } from 'react';
import { Alert } from '@/components/Alert.tsx';
import { Button } from '@/components/Button.tsx';
import type { Certificate } from '@/content/schemas.ts';
import { NameField } from './NameField.tsx';
import { normalizeName, validateName, type NameError } from './personName.ts';
import styles from './CertificatePage.module.css';

export interface NameDraft {
  firstName: string;
  lastName: string;
}

interface CertificateFormProps {
  texts: Certificate['formulario'];
  draft: NameDraft;
  onDraftChange(draft: NameDraft): void;
  /** true = se está cambiando el nombre de un certificado ya emitido (CA10). */
  changing: boolean;
  preparing: boolean;
  /** Descarga con los datos ya limpios. */
  onSubmit(firstName: string, lastName: string): void;
  onCancel(): void;
}

type Field = 'nombre' | 'apellido';

function errorText(texts: Certificate['formulario'], field: Field, error: NameError): string {
  const { errores } = texts;
  if (error === 'vacio') return field === 'nombre' ? errores.nombreVacio : errores.apellidoVacio;
  if (error === 'largo') return field === 'nombre' ? errores.nombreLargo : errores.apellidoLargo;
  return field === 'nombre' ? errores.nombreCaracteres : errores.apellidoCaracteres;
}

export function CertificateForm({
  texts,
  draft,
  onDraftChange,
  changing,
  preparing,
  onSubmit,
  onCancel,
}: CertificateFormProps) {
  const helpId = useId();
  const buttonHelpId = useId();
  const firstRef = useRef<HTMLInputElement>(null);
  const lastRef = useRef<HTMLInputElement>(null);
  const [attempted, setAttempted] = useState(false);

  const firstError = validateName(draft.firstName);
  const lastError = validateName(draft.lastName);
  // «Falta…» solo después de intentar; letras no permitidas o largo, mientras se escribe.
  const visible = (error: NameError | null) => (error === 'vacio' && !attempted ? null : error);
  const shownFirst = visible(firstError);
  const shownLast = visible(lastError);
  const missing = firstError === 'vacio' || lastError === 'vacio';

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (preparing) return;
    if (firstError !== null || lastError !== null) {
      setAttempted(true);
      (firstError !== null ? firstRef : lastRef).current?.focus();
      return;
    }
    onSubmit(normalizeName(draft.firstName), normalizeName(draft.lastName));
  }

  return (
    <form className={styles.form} noValidate onSubmit={handleSubmit} aria-busy={preparing}>
      {attempted && (shownFirst !== null || shownLast !== null) && (
        <Alert variant="error" role="alert">
          <p>{texts.errores.resumen}</p>
        </Alert>
      )}
      <p id={helpId} className={styles.help}>
        {texts.ayudaCampos}
      </p>
      <NameField
        ref={firstRef}
        label={texts.nombre.etiqueta}
        value={draft.firstName}
        autoComplete="given-name"
        error={shownFirst === null ? null : errorText(texts, 'nombre', shownFirst)}
        limitText={texts.limiteAlcanzado}
        helpId={helpId}
        readOnly={preparing}
        onChange={(firstName) => onDraftChange({ ...draft, firstName })}
      />
      <NameField
        ref={lastRef}
        label={texts.apellido.etiqueta}
        value={draft.lastName}
        autoComplete="family-name"
        error={shownLast === null ? null : errorText(texts, 'apellido', shownLast)}
        limitText={texts.limiteAlcanzado}
        helpId={helpId}
        readOnly={preparing}
        onChange={(lastName) => onDraftChange({ ...draft, lastName })}
      />
      {changing && <p className={styles.help}>{texts.cambiarNombreAyuda}</p>}
      <p className={styles.help}>{texts.privacidad}</p>
      <div className={styles.actions}>
        <Button
          type="submit"
          aria-disabled={missing || preparing ? 'true' : undefined}
          aria-busy={preparing}
          aria-describedby={missing ? buttonHelpId : undefined}
        >
          {preparing && <span className={styles.spinner} aria-hidden="true" />}
          {preparing ? texts.estados.preparando : texts.botones.descargar}
        </Button>
        {changing && (
          <Button variant="secondary" onClick={onCancel} disabled={preparing}>
            {texts.botones.cancelarCambio}
          </Button>
        )}
      </div>
      {missing && (
        <p id={buttonHelpId} className={styles.help}>
          {texts.ayudaDescargar}
        </p>
      )}
    </form>
  );
}
