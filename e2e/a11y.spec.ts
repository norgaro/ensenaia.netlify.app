import AxeBuilder from '@axe-core/playwright';
import { test, expect, SCREENS } from './helpers';

// Auditoría axe en cada pantalla: sin violaciones serias ni críticas (HU-13-CA5 anticipado).
for (const s of SCREENS) {
  test(`@a11y axe sin violaciones serias/críticas en ${s.name}`, async ({ page }) => {
    await page.goto(s.path);
    await page.getByRole('heading', { level: 1 }).waitFor();
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    const serious = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
    expect(serious.map((v) => `${v.id}: ${v.help} (${v.nodes.length})`)).toEqual([]);
  });
}
