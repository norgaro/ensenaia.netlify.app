// Contexto React de solo lectura con el contenido ya validado.
import { createContext, useContext, type ReactNode } from 'react';
import type { Certificate, Interface, Intro, Lab, Levels, Welcome } from './schemas.ts';

export interface AppContent {
  interfaz: Interface;
  /** null si bienvenida.json no pasó la validación (la pantalla muestra el estado de error). */
  bienvenida: Welcome | null;
  /** null si introduccion.json no pasó la validación. */
  introduccion: Intro | null;
  /** null si niveles.json no pasó la validación. */
  niveles: Levels | null;
  /** null si certificado.json no pasó la validación (P7 muestra el estado de error). */
  certificado: Certificate | null;
  /** Laboratorios ordenados por nivel y orden; null si alguno no pasó la validación. */
  laboratorios: Lab[] | null;
}

const ContentContext = createContext<AppContent | null>(null);

interface ContentProviderProps {
  content: AppContent;
  children: ReactNode;
}

export function ContentProvider({ content, children }: ContentProviderProps) {
  return <ContentContext.Provider value={content}>{children}</ContentContext.Provider>;
}

export function useContent(): AppContent {
  const content = useContext(ContentContext);
  if (content === null) {
    throw new Error('useContent() se usó fuera de <ContentProvider>.');
  }
  return content;
}

/** Textos comunes de la interfaz (interfaz.json). */
export function useInterface(): Interface {
  return useContent().interfaz;
}
