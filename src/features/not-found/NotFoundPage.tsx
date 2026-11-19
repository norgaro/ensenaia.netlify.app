// P8 — Página no encontrada (HU-03-CA3, HU-02-CA7). Variantes: general, laboratorio, sección.
import { ButtonLink } from '@/components/Button.tsx';
import { MessageScreen } from '@/components/MessageScreen.tsx';
import { useInterface } from '@/content/ContentProvider.tsx';
import { formatTemplate } from '@/content/format.ts';
import { useDocumentTitle } from '@/hooks/useDocumentTitle.ts';

export type NotFoundVariant = 'general' | 'laboratorio' | 'seccion';

/** Destino del botón principal y del secundario según la variante. */
const TARGETS: Record<NotFoundVariant, { primary: string; secondary: string }> = {
  general: { primary: '/', secondary: '/laboratorios' },
  laboratorio: { primary: '/laboratorios', secondary: '/' },
  seccion: { primary: '/introduccion/1', secondary: '/' },
};

interface NotFoundPageProps {
  variant?: NotFoundVariant;
  /** Cantidad de secciones de la introducción (variante "seccion"). */
  totalSections?: number;
}

export function NotFoundPage({ variant = 'general', totalSections = 0 }: NotFoundPageProps) {
  const { comun, noEncontrada } = useInterface();
  useDocumentTitle(comun.tituloPagina.noEncontrada);

  const texts = noEncontrada[variant];
  const targets = TARGETS[variant];
  const text = formatTemplate(texts.texto, { total: totalSections });

  return (
    <MessageScreen
      icon="compass"
      title={texts.titulo}
      text={text}
      actions={
        <>
          <ButtonLink to={targets.primary}>{texts.botonPrincipal}</ButtonLink>
          <ButtonLink to={targets.secondary} variant="secondary">
            {texts.botonSecundario}
          </ButtonLink>
        </>
      }
    />
  );
}
