// «Reiniciar mi progreso» + diálogo D1 de confirmación (HU-06-CA3, D-13).
import { useState } from 'react';
import { Alert } from '@/components/Alert.tsx';
import { Button } from '@/components/Button.tsx';
import { ConfirmDialog } from '@/components/ConfirmDialog.tsx';
import { useInterface } from '@/content/ContentProvider.tsx';
import { useProgressStore } from '@/progress/ProgressProvider.tsx';
import styles from './Catalog.module.css';

export function ResetProgress() {
  const { reiniciar } = useInterface().laboratorios;
  const store = useProgressStore();
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(false);

  const confirm = () => {
    store.reset();
    setOpen(false);
    setDone(true);
  };

  return (
    <div className={styles.reset}>
      <div role="status">
        {done && (
          <Alert variant="success">
            <p>{reiniciar.hecho}</p>
          </Alert>
        )}
      </div>
      <Button
        variant="secondary"
        onClick={() => {
          setDone(false);
          setOpen(true);
        }}
      >
        {reiniciar.boton}
      </Button>
      {open && (
        <ConfirmDialog
          title={reiniciar.dialogo.titulo}
          text={reiniciar.dialogo.texto}
          confirmLabel={reiniciar.dialogo.botonConfirmar}
          cancelLabel={reiniciar.dialogo.botonCancelar}
          onConfirm={confirm}
          onCancel={() => setOpen(false)}
        />
      )}
    </div>
  );
}
