import { defineConfig, devices } from '@playwright/test';

// Pruebas punta a punta (docs/arquitectura.md §9). Se prueba el build real (vite preview).
// Proyectos: Chrome (Chromium) y Edge, en celular (375 px) y escritorio (1280 px).
// Puerto distinto de 4173: el PO puede tener la app abierta ahí. Se puede cambiar con E2E_PORT.
const PORT = Number(process.env.E2E_PORT ?? 4174);
const mobile = { width: 375, height: 667 };
const desktop = { width: 1280, height: 800 };

export default defineConfig({
  testDir: './e2e',
  outputDir: './test-results',
  fullyParallel: true,
  retries: 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: { baseURL: `http://localhost:${PORT}`, trace: 'retain-on-failure', locale: 'es-AR' },
  projects: [
    { name: 'chrome-375', use: { ...devices['Desktop Chrome'], viewport: mobile } },
    { name: 'chrome-1280', use: { ...devices['Desktop Chrome'], viewport: desktop } },
    { name: 'edge-375', use: { ...devices['Desktop Edge'], channel: 'msedge', viewport: mobile } },
    { name: 'edge-1280', use: { ...devices['Desktop Edge'], channel: 'msedge', viewport: desktop } },
  ],
  webServer: {
    command: `npm run build && npx vite preview --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: true,
    timeout: 180_000,
  },
});
