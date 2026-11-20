// P10 provisoria (`/planes`) — planes pagos para continuar la capacitación (D-15).
// Hasta que esa sección se desarrolle, muestra «Próximamente».
import { ButtonLink } from '@/components/Button.tsx';
import { MessageScreen } from '@/components/MessageScreen.tsx';
import { useInterface } from '@/content/ContentProvider.tsx';
import { useDocumentTitle } from '@/hooks/useDocumentTitle.ts';

export function PlansPage() {
  const { comun, planes } = useInterface();
  useDocumentTitle(comun.tituloPagina.planes);

  return (
    <MessageScreen
      icon="hourglass"
      title={planes.titulo}
      text={planes.texto}
      actions={
        <>
          <ButtonLink to="/laboratorios">{planes.botonCatalogo}</ButtonLink>
          <ButtonLink to="/" variant="secondary">
            {planes.botonInicio}
          </ButtonLink>
        </>
      }
    />
  );
}
