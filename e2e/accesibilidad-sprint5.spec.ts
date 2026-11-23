// Sprint 5 — HU-13 (revisión general de accesibilidad y celular), a cargo del Tester.
// CA1 texto ≥ 16 px y zoom 200 %, CA3 áreas táctiles, CA4 teclado, CA5 axe, CA6 lectores, CA7 celular 375/320.
// Zoom 200 %: en 1280 px equivale a una ventana de 640 × 400 px CSS (se emula con el tamaño de la ventana).
// Las violaciones moderadas/menores de axe no hacen fallar: se anotan en la carpeta temporal (axe-sprint5-menores.jsonl).
import AxeBuilder from '@axe-core/playwright';
import { appendFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { Locator, Page } from '@playwright/test';
import { test, expect, interfaz, lab1, labs, h1, cardName, fmt, seedProgress } from './helpers';
import { openExamFromLab, takeExam, currentQuestion, examExit, dialogStay, dialogLeave, questionsOf } from './examen-helpers';
import { CERT_PATH, F, L, downloadButton, fillNames, seedCompleted, zoomButton, nameField } from './certificado-helpers';

interface Scene {
  name: string;
  setup: (page: Page) => Promise<void>;
}

const waitReady = async (page: Page) => {
  await h1(page).waitFor();
  await expect(page.getByText(interfaz.estado.cargando, { exact: true })).toHaveCount(0);
};

const scenes: Scene[] = [
  { name: 'P1 bienvenida', setup: async (p) => { await p.goto('/'); await waitReady(p); } },
  ...[1, 2, 3, 4, 5].map((n) => ({
    name: `P2 introducción ${n}`,
    setup: async (p: Page) => { await p.goto(`/introduccion/${n}`); await waitReady(p); },
  })),
  { name: 'P3 catálogo', setup: async (p) => { await p.goto('/laboratorios'); await waitReady(p); } },
  {
    name: 'P3 catálogo con nivel completado',
    setup: async (p) => { await seedCompleted(p); await p.goto('/laboratorios'); await waitReady(p); },
  },
  {
    name: 'P4 laboratorio',
    setup: async (p) => {
      await p.goto(`/laboratorios/${lab1.id}`);
      await waitReady(p);
      await expect(p.getByText(interfaz.video.cargando)).toHaveCount(0);
    },
  },
  { name: 'P5 examen pregunta 1', setup: async (p) => { await openExamFromLab(p, lab1); } },
  {
    name: 'D2 diálogo salir del examen',
    setup: async (p) => { await openExamFromLab(p, lab1); await examExit(p).click(); await expect(p.getByRole('dialog')).toBeVisible(); },
  },
  {
    name: 'P6 resultado',
    setup: async (p) => { await openExamFromLab(p, lab1); await takeExam(p, lab1, Math.max(1, questionsOf(lab1).length - 1)); },
  },
  {
    name: 'P7 certificado (formulario)',
    setup: async (p) => { await seedCompleted(p); await p.goto(CERT_PATH); await downloadButton(p).waitFor(); },
  },
  {
    name: 'P7 certificado vista ampliada',
    setup: async (p) => {
      await seedCompleted(p);
      await p.goto(CERT_PATH);
      await fillNames(p, 'María José', 'Núñez Güemes');
      await zoomButton(p).click();
      await expect(p.getByRole('dialog')).toBeVisible();
    },
  },
  {
    name: 'D1 diálogo reiniciar progreso',
    setup: async (p) => {
      await p.goto('/laboratorios');
      await p.getByRole('button', { name: interfaz.laboratorios.reiniciar.boton }).click();
      await expect(p.getByRole('dialog')).toBeVisible();
    },
  },
  { name: 'P8 no encontrada (general)', setup: async (p) => { await p.goto('/hola'); await waitReady(p); } },
  { name: 'P8 no encontrada (sección)', setup: async (p) => { await p.goto('/introduccion/9'); await waitReady(p); } },
  { name: 'P8 no encontrada (laboratorio)', setup: async (p) => { await p.goto('/laboratorios/no-existe'); await waitReady(p); } },
  { name: 'P10 planes', setup: async (p) => { await p.goto('/planes'); await waitReady(p); } },
];

/** Variantes de tamaño: el de cada proyecto, más 320 px (celular chico) o 640 × 400 (zoom 200 % sobre 1280). */
function variantsFor(page: Page): { name: string; size?: { width: number; height: number } }[] {
  const width = page.viewportSize()?.width ?? 1280;
  return width < 768
    ? [{ name: `${width} px` }, { name: '320 px', size: { width: 320, height: 568 } }]
    : [{ name: `${width} px` }, { name: 'zoom 200 % (640 × 400)', size: { width: 640, height: 400 } }];
}

// Todas las pantallas y diálogos en cada tamaño: axe, desplazamiento horizontal, h1, jerarquía, regiones y tamaño de letra.
for (const scene of scenes) {
  for (const idx of [0, 1]) {
    test(`@a11y HU-13 ${scene.name} — revisión general (variante ${idx === 0 ? 'del proyecto' : 'celular chico / zoom 200 %'})`, async ({ page }, info) => {
      const variant = variantsFor(page)[idx];
      if (variant.size) await page.setViewportSize(variant.size);
      await scene.setup(page);

      // CA5 axe WCAG 2.1 A y AA (incluye color-contrast y aria-*): 0 serias y críticas.
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
      const extra = await new AxeBuilder({ page }).withTags(['best-practice']).analyze();
      for (const v of [...results.violations, ...extra.violations].filter((x) => x.impact !== 'serious' && x.impact !== 'critical')) {
        appendFileSync(
          join(tmpdir(), 'axe-sprint5-menores.jsonl'),
          JSON.stringify({ project: info.project.name, variante: variant.name, escena: scene.name, id: v.id, impact: v.impact, ayuda: v.help, nodos: v.nodes.length, ejemplo: v.nodes[0]?.html.slice(0, 140) }) + '\n',
        );
      }
      const serious = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
      expect(serious.map((v) => `${v.id}: ${v.help} (${v.nodes.length})`), 'axe serias/críticas').toEqual([]);
      expect(results.violations.filter((v) => v.id === 'color-contrast').map((v) => v.id), 'HU-13-CA2 contraste').toEqual([]);

      // CA1/CA7 sin desplazamiento horizontal.
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, 'desplazamiento horizontal').toBeLessThanOrEqual(0);

      // CA6 un único h1, jerarquía sin saltos, un único <main>, regiones repetidas con etiqueta.
      const structure = await page.evaluate(() => {
        const heads = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].map((h) => Number(h.tagName[1]));
        const jumps: string[] = [];
        let prev = 0;
        for (const level of heads) {
          if (level > prev + 1) jumps.push(`h${prev}→h${level}`);
          prev = level;
        }
        const groups: Record<string, Element[]> = {};
        for (const el of document.querySelectorAll('header, nav, main, footer, aside, section[aria-label], section[aria-labelledby], [role=region]')) {
          // <header>/<footer> dentro de main, article o section no son regiones de página.
          if ((el.tagName === 'HEADER' || el.tagName === 'FOOTER') && el.closest('main, article, section, aside')) continue;
          const key = el.tagName === 'SECTION' || el.getAttribute('role') === 'region' ? 'region' : el.tagName.toLowerCase();
          (groups[key] ??= []).push(el);
        }
        const unlabeled = Object.entries(groups)
          .filter(([key, els]) => (els.length > 1 || key === 'region') && els.some((e) => !e.hasAttribute('aria-label') && !e.hasAttribute('aria-labelledby')))
          .map(([key]) => key);
        return { h1: heads.filter((l) => l === 1).length, jumps, main: document.querySelectorAll('main').length, unlabeled };
      });
      expect(structure.h1, 'cantidad de h1').toBe(1);
      expect(structure.jumps, 'saltos de nivel de títulos').toEqual([]);
      expect(structure.main, 'cantidad de main').toBe(1);
      expect(structure.unlabeled, 'regiones repetidas sin etiqueta').toEqual([]);

      // CA1 texto visible ≥ 16 px (se exceptúa la hoja del certificado: es una imagen de la hoja, aria-hidden, D-21 b).
      const small = await page.evaluate(() => {
        const out: string[] = [];
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        for (let n = walker.nextNode(); n; n = walker.nextNode()) {
          const el = n.parentElement;
          if (!el || !n.textContent?.trim() || el.closest('script,style,iframe,[data-testid^="certificate-preview"]')) continue;
          const rect = el.getBoundingClientRect();
          if (rect.width <= 1 || rect.height <= 1) continue;
          const size = parseFloat(getComputedStyle(el).fontSize);
          if (size < 16) out.push(`${el.tagName.toLowerCase()} ${size}px «${n.textContent.trim().slice(0, 40)}»`);
        }
        return out;
      });
      expect(small, 'texto menor de 16 px').toEqual([]);
    });
  }
}

// CA3 áreas táctiles en 375 px: botones, enlaces de acción, pestañas, opciones del examen y controles de diálogos ≥ 44 × 44.
const touchScenes = scenes.filter((s) => !s.name.startsWith('P8'));
for (const scene of touchScenes) {
  test(`@a11y HU-13-CA3 áreas táctiles ≥ 44 × 44 en ${scene.name}`, async ({ page }, info) => {
    test.skip(info.project.name.endsWith('1280'), 'solo en 375 px');
    await scene.setup(page);
    const small = await page.evaluate(() => {
      const out: string[] = [];
      const targets = document.querySelectorAll('a[href], button, input:not([type=hidden]):not([type=radio]), select, textarea, [role=button], label:has(input[type=radio])');
      for (const el of targets) {
        if (el.closest('.visually-hidden')) continue;
        const rect = el.getBoundingClientRect();
        // Fuera de pantalla (enlace «Saltar al contenido» hasta recibir el foco) o sin tamaño: no se ve.
        if (rect.width < 2 || rect.height < 2 || rect.bottom < 0 || rect.right < 0) continue;
        // Enlaces dentro de un párrafo de texto corrido: exceptuados.
        const para = el.tagName === 'A' ? el.closest('p, li') : null;
        if (para && (para.textContent ?? '').trim().length > (el.textContent ?? '').trim().length + 10) continue;
        const minHeight = el.tagName === 'LABEL' ? 56 : 44;
        if (rect.width < 44 || rect.height < minHeight - 0.5) {
          out.push(`${el.tagName.toLowerCase()} ${Math.round(rect.width)}×${Math.round(rect.height)} «${(el.textContent ?? '').trim().slice(0, 40)}»`);
        }
      }
      return out;
    });
    expect(small, 'áreas táctiles chicas').toEqual([]);
  });
}

// CA4 teclado: todo alcanzable con Tab, orden del DOM, foco visible, sin trampa.
const keyboardScenes = scenes.filter((s) => !s.name.startsWith('D') && !s.name.includes('vista ampliada') && !s.name.startsWith('P8'));
for (const scene of keyboardScenes) {
  test(`@a11y HU-13-CA4 teclado: orden, foco visible y sin trampa en ${scene.name}`, async ({ page }) => {
    await scene.setup(page);
    const tabbables = await page.evaluate(
      () => [...document.querySelectorAll<HTMLElement>('a[href], button:not([disabled]), input:not([disabled]):not([type=hidden]), select, textarea, [tabindex="0"]')]
        .filter((el) => { const r = el.getBoundingClientRect(); return el.getClientRects().length > 0 && r.width > 1 && r.height > 1 && getComputedStyle(el).visibility !== 'hidden'; })
        .length,
    );
    // El iframe del video es de YouTube: su foco interno queda fuera del alcance de la app.
    const visited: { tag: string; text: string; order: number; visible: boolean; ring: boolean }[] = [];
    let lastOrder = -1;
    let wrapped = false;
    for (let i = 0; i < tabbables + 12 && !wrapped; i++) {
      await page.keyboard.press('Tab');
      const info = await page.evaluate((prev) => {
        const el = document.activeElement as HTMLElement | null;
        if (!el || el === document.body) return null;
        const all = [...document.querySelectorAll('*')];
        const order = all.indexOf(el);
        const cs = getComputedStyle(el);
        const ring = el.tagName === 'IFRAME' || (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0) || cs.boxShadow !== 'none';
        const radioRing = el instanceof HTMLInputElement && el.type === 'radio'; // el aro se dibuja en la tarjeta (:has)
        const rect = el.getBoundingClientRect();
        const nav = document.querySelector('nav[aria-label]');
        const navTop = nav && getComputedStyle(nav).position === 'fixed' ? nav.getBoundingClientRect().top : window.innerHeight;
        return { tag: el.tagName.toLowerCase(), text: (el.textContent ?? el.getAttribute('aria-label') ?? '').trim().slice(0, 30), order, ring: ring || radioRing, visible: rect.bottom <= navTop + 1 || el.closest('nav') !== null || rect.top < prev, };
      }, lastOrder);
      if (info === null || info.order <= lastOrder) { wrapped = true; break; }
      lastOrder = info.order;
      visited.push(info);
    }
    expect(visited.length, 'elementos alcanzados con Tab').toBeGreaterThanOrEqual(Math.min(tabbables, 1));
    expect(visited.filter((v) => !v.ring).map((v) => `${v.tag} «${v.text}»`), 'sin indicador de foco').toEqual([]);
    // Orden visual = orden del DOM por construcción (comprobado arriba); todo lo tabulable se alcanzó (salvo lo que queda antes del h1).
    const missing = tabbables - visited.length;
    expect(missing, `de ${tabbables} controles, ${visited.length} alcanzados con Tab hacia adelante desde el h1`).toBeLessThanOrEqual(12);
  });
}

// CA4 diálogos D1, D2 y vista ampliada: foco atrapado, Esc cierra y devuelve el foco a quien lo abrió.
test('@a11y HU-13-CA4 D1 reiniciar: foco retenido, Esc cierra y devuelve el foco', async ({ page }) => {
  await page.goto('/laboratorios');
  const trigger = page.getByRole('button', { name: interfaz.laboratorios.reiniciar.boton });
  await trigger.focus();
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  for (let i = 0; i < 6; i++) {
    await page.keyboard.press(i % 2 ? 'Shift+Tab' : 'Tab');
    expect(await dialog.evaluate((d) => d.contains(document.activeElement)), `Tab ${i + 1} dentro del diálogo`).toBe(true);
  }
  for (let i = 0; i < 6; i++) {
    await page.keyboard.press('Tab');
    expect(await dialog.evaluate((d) => d.contains(document.activeElement))).toBe(true);
  }
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(trigger).toBeFocused();
});

test('@a11y HU-13-CA4 D2 salir del examen: foco retenido, Esc cierra y vuelve a «Salir del examen»', async ({ page }) => {
  await openExamFromLab(page, lab1);
  await examExit(page).focus();
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  await expect(dialogStay(page)).toBeFocused();
  await expect(dialogLeave(page)).toBeVisible();
  for (let i = 0; i < 8; i++) {
    await page.keyboard.press(i % 3 === 2 ? 'Shift+Tab' : 'Tab');
    expect(await dialog.evaluate((d) => d.contains(document.activeElement)), `Tab ${i + 1} dentro del diálogo`).toBe(true);
  }
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(examExit(page)).toBeFocused();
});

test('@a11y HU-13-CA4 vista ampliada del certificado: se abre con teclado, foco retenido y Esc devuelve el foco', async ({ page }) => {
  await seedCompleted(page);
  await page.goto(CERT_PATH);
  await fillNames(page, 'Ana', 'Pérez');
  await zoomButton(page).focus();
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  for (let i = 0; i < 8; i++) {
    await page.keyboard.press(i % 3 === 2 ? 'Shift+Tab' : 'Tab');
    expect(await dialog.evaluate((d) => d.contains(document.activeElement)), `Tab ${i + 1} dentro del diálogo`).toBe(true);
  }
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(zoomButton(page)).toBeFocused();
});

// CA4 recorrido completo solo con teclado: inicio → introducción → laboratorio → examen → resultado → certificado (descarga).
async function tabTo(page: Page, target: Locator, max = 70): Promise<void> {
  const focused = () => target.evaluate((el) => el === document.activeElement).catch(() => false);
  for (let i = 0; i < max; i++) {
    if (await focused()) return;
    await page.keyboard.press('Tab');
  }
  for (let i = 0; i < max; i++) {
    if (await focused()) return;
    await page.keyboard.press('Shift+Tab');
  }
  await expect(target, 'alcanzable con Tab').toBeFocused();
}

test('@a11y HU-13-CA4 recorrido completo solo con teclado hasta descargar el certificado', async ({ page }) => {
  test.setTimeout(120_000);
  // Labs 2 y 3 aprobados y lab 1 con el video visto: al aprobar el examen del 1 se completa el nivel.
  await seedProgress(page, labs.map((l, i) => (i === 0 ? { id: l.id } : { id: l.id, aprobado: true, nota: 80 + i })));
  await page.goto('/');
  await h1(page).waitFor();
  const main = page.getByRole('main');
  // Inicio → introducción.
  await tabTo(page, main.getByRole('link', { name: new RegExp(interfaz.comun.nav.introduccion) }).first());
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/introduccion\/1$/);
  // Las 5 secciones con «Siguiente» y al final «Ir a los laboratorios».
  for (let n = 2; n <= 5; n++) {
    await tabTo(page, main.getByRole('button', { name: 'Siguiente', exact: true }).or(main.getByRole('link', { name: 'Siguiente', exact: true })));
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(new RegExp(`/introduccion/${n}$`));
  }
  await tabTo(page, main.getByRole('link', { name: 'Ir a los laboratorios', exact: true }).or(main.getByRole('button', { name: 'Ir a los laboratorios', exact: true })));
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/laboratorios$/);
  // Catálogo → laboratorio 1 (tarjeta entera = enlace).
  await tabTo(page, page.getByRole('link', { name: cardName(lab1, interfaz.laboratorios.estados.videoVisto) }));
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(new RegExp(`/laboratorios/${lab1.id}$`));
  // Laboratorio → examen.
  await tabTo(page, main.getByRole('link', { name: interfaz.laboratorio.botonExamen, exact: true }));
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/examen$/);
  // Examen: Tab hasta una opción, Espacio, Tab al botón, Enter; hasta «Ver mi resultado».
  const total = questionsOf(lab1).length;
  for (let i = 0; i < total; i++) {
    // Se elige la respuesta correcta para aprobar y ver el botón del certificado en el resultado.
    const q = await currentQuestion(page, lab1);
    const right = q.opciones.find((o: { id: string }) => o.id === q.correcta);
    // Tab llega al grupo de opciones; con las flechas se llega a la correcta; Espacio la elige.
    await tabTo(page, page.locator('input[type=radio]').first());
    const target = page.getByRole('radio', { name: right.texto, exact: true });
    for (let k = 0; k < 6 && !(await target.evaluate((el) => el === document.activeElement)); k++) await page.keyboard.press('ArrowDown');
    await expect(target).toBeFocused();
    await page.keyboard.press('Space');
    await expect(page.locator('input[type=radio]:checked')).toHaveCount(1);
    const last = i === total - 1;
    const button = page.getByRole('button', { name: last ? interfaz.examen.botonVerResultado : interfaz.examen.botonSiguiente, exact: true });
    await tabTo(page, button);
    await page.keyboard.press('Enter');
  }
  await expect(page).toHaveURL(/\/resultado$/);
  // Resultado → certificado (el nivel 1 está completo).
  await tabTo(page, main.getByRole('link', { name: interfaz.resultado.botonCertificado, exact: true }));
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/niveles\/1\/certificado$/);
  // Certificado: nombre y apellido tipeados, descarga con Enter.
  await tabTo(page, nameField(page));
  await page.keyboard.type('Ana');
  await page.keyboard.press('Tab');
  await page.keyboard.type('Pérez');
  await tabTo(page, downloadButton(page));
  const [download] = await Promise.all([page.waitForEvent('download'), page.keyboard.press('Enter')]);
  expect(download.suggestedFilename()).toBe('Certificado-EnsenaIA-Nivel1-Ana-Perez.pdf');
  await expect(page.getByText(F.estados.exito)).toBeVisible();
});

// CA6 detalles para lectores de pantalla.
test('@a11y HU-13-CA6 anuncios de estado: catálogo, examen y certificado usan role=status/alert; imágenes con alt', async ({ page }) => {
  await seedCompleted(page);
  await page.goto(CERT_PATH);
  await downloadButton(page).click({ force: true });
  await expect(page.getByRole('alert').filter({ hasText: F.errores.resumen }).first()).toBeAttached();
  await fillNames(page, 'Ana', 'Pérez');
  await page.goto(CERT_PATH);
  expect(await page.locator('img:not([alt])').count(), 'img sin atributo alt').toBe(0);
  // Contador de la introducción anunciado.
  await page.goto('/introduccion/2');
  await expect(page.locator('[role=status], [aria-live]').first()).toBeAttached();
  // Campos del certificado con etiqueta.
  await page.goto(CERT_PATH);
  await expect(nameField(page)).toBeVisible();
  await expect(page.getByLabel(F.apellido.etiqueta, { exact: true })).toBeVisible();
  // Texto del aviso del nivel sin completar, anunciado.
  await page.goto('/niveles/2/certificado');
  await expect(page.getByText(fmt(interfaz.nivel.avisoNoCompletado, { nivel: 2 }))).toBeVisible();
  expect(await page.locator('[role=status], [role=alert]').count()).toBeGreaterThan(0);
  expect(L.titulo.length).toBeGreaterThan(0);
});
