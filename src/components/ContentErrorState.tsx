// Bloque "No pudimos cargar esta página" con «Probar de nuevo» e «Ir al inicio».
import { useInterface } from '@/content/ContentProvider.tsx';
import { reloadPage } from '@/lib/reloadPage.ts';
import { Alert } from './Alert.tsx';
import { Button, ButtonLink } from './Button.tsx';
import { PageTitle } from './PageTitle.tsx';
import styles from './ContentErrorState.module.css';

interface ContentErrorStateProps {
  /** En la pantalla de inicio no tiene sentido «Ir al inicio». */
  showHomeButton?: boolean;
}

export function ContentErrorState({ showHomeButton = true }: ContentErrorStateProps) {
  const { errorContenido } = useInterface().estado;
  return (
    <div className={styles.state}>
      <PageTitle>{errorContenido.titulo}</PageTitle>
      <Alert variant="error" role="alert">
        <p>{errorContenido.texto}</p>
      </Alert>
      <div className={styles.actions}>
        <Button onClick={reloadPage}>{errorContenido.botonReintentar}</Button>
        {showHomeButton && (
          <ButtonLink to="/" variant="secondary">
            {errorContenido.botonInicio}
          </ButtonLink>
        )}
      </div>
    </div>
  );
}
