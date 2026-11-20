// Pantalla completa de error de contenido: título de pestaña de error + bloque «Probar de nuevo».
import { useInterface } from '@/content/ContentProvider.tsx';
import { useDocumentTitle } from '@/hooks/useDocumentTitle.ts';
import { ContentErrorState } from './ContentErrorState.tsx';

export function ContentErrorPage() {
  const { comun } = useInterface();
  useDocumentTitle(comun.tituloPagina.error);
  return <ContentErrorState />;
}
