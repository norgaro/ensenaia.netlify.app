// Arranque: valida el contenido, crea el router y monta la app (docs/arquitectura.md §4.3).
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router/dom';
import { createAppRouter } from '@/app/router.tsx';
import { ExamAttemptProvider } from '@/features/exam/ExamAttemptContext.tsx';
import { ContentProvider } from '@/content/ContentProvider.tsx';
import { loadContent } from '@/content/loadContent.ts';
import { formatIssue } from '@/content/validate.ts';
import { ProgressProvider } from '@/progress/ProgressProvider.tsx';
import { createProgressStore, getBrowserStorage } from '@/progress/progressStore.ts';
import '@/styles/global.css';

const content = loadContent();
const rootElement = document.getElementById('root');

if (content.issues.length > 0) {
  // Detalle para el equipo; la persona ve el estado de error de la pantalla afectada.
  console.error(`Contenido inválido:\n${content.issues.map(formatIssue).join('\n')}`);
}
if (import.meta.env.DEV && content.warnings.length > 0) {
  console.warn(`Avisos de contenido:\n${content.warnings.map(formatIssue).join('\n')}`);
}

if (rootElement !== null && content.interfaz !== null) {
  const router = createAppRouter();
  const progressStore = createProgressStore({ storage: getBrowserStorage() });
  createRoot(rootElement).render(
    <StrictMode>
      <ContentProvider
        content={{
          interfaz: content.interfaz,
          bienvenida: content.bienvenida,
          introduccion: content.introduccion,
          niveles: content.niveles,
          certificado: content.certificado,
          laboratorios: content.laboratorios,
        }}
      >
        <ProgressProvider store={progressStore}>
          <ExamAttemptProvider>
            <RouterProvider router={router} />
          </ExamAttemptProvider>
        </ProgressProvider>
      </ContentProvider>
    </StrictMode>,
  );
} else if (rootElement !== null && import.meta.env.DEV) {
  // Sin interfaz.json no hay textos para la app: queda el mensaje de respaldo de index.html (ADR-06)
  // y, solo en desarrollo, el detalle de los errores.
  const details = document.createElement('pre');
  details.textContent = content.issues.map(formatIssue).join('\n');
  rootElement.append(details);
}
