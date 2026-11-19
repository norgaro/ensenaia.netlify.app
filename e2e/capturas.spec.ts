import { test, SCREENS } from './helpers';

// Capturas para el documento de capacitación (solo Chrome). Se generan con: npm run capturas
for (const s of SCREENS) {
  test(`@captura ${s.name}`, async ({ page }, info) => {
    test.skip(!info.project.name.startsWith('chrome'), 'solo Chrome');
    const width = info.project.name.endsWith('375') ? 375 : 1280;
    await page.goto(s.path);
    await page.getByRole('heading', { level: 1 }).waitFor();
    // Se agranda la ventana al alto del contenido: así la barra inferior fija queda abajo y no tapa texto.
    const height = await page.evaluate(() => document.documentElement.scrollHeight);
    await page.setViewportSize({ width, height: Math.max(height, 667) });
    await page.screenshot({ path: `docs/sprints/sprint-01/capturas/${s.name}-${width}.png` });
  });
}
