// P2 — Introducción a la IA, una sección por vista (HU-02). Ruta /introduccion/:seccion.
import { useParams } from 'react-router';
import { ContentErrorState } from '@/components/ContentErrorState.tsx';
import { useContent } from '@/content/ContentProvider.tsx';
import { useDocumentTitle } from '@/hooks/useDocumentTitle.ts';
import { NotFoundPage } from '@/features/not-found/NotFoundPage.tsx';
import { IntroSection } from './IntroSection.tsx';
import { parseSectionNumber } from './sectionNumber.ts';

export function IntroSectionPage() {
  const { seccion } = useParams();
  const { introduccion } = useContent();

  if (introduccion === null) return <IntroContentError />;

  const total = introduccion.secciones.length;
  const current = parseSectionNumber(seccion, total);
  const section = current === null ? undefined : introduccion.secciones[current - 1];
  if (current === null || section === undefined) {
    return <NotFoundPage variant="seccion" totalSections={total} />;
  }
  return <IntroSection intro={introduccion} current={current} section={section} />;
}

/** Estado de error de contenido de la introducción (HU-02-CA8). */
function IntroContentError() {
  const { comun } = useContent().interfaz;
  useDocumentTitle(comun.tituloPagina.error);
  return <ContentErrorState />;
}
