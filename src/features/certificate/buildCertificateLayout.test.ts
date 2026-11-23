// Armado del certificado (ux.md §9.1.1): textos, posiciones y reglas de textos largos.
import { describe, expect, it } from 'vitest';
import certificado from '@content/certificado.json';
import interfaz from '@content/interfaz.json';
import { formatTemplate } from '@/content/format.ts';
import { buildCertificateLayout, PAGE, type CertificateData, type LayoutText } from './buildCertificateLayout.ts';
import { textWidthMm } from './textMeasure.ts';

const { pdf } = certificado;
const LABS = ['Editar una foto con IA', 'Animar una imagen con IA', 'Escribir un buen prompt'];
const LONG_FIRST = 'María de los Ángeles Guadalupe Ñañez';
const LONG_LAST = 'Fernández-Pérez de la Santísima Ñ';

function data(overrides: Partial<CertificateData> = {}): CertificateData {
  return {
    brandName: interfaz.comun.nombreApp,
    firstName: 'Ana',
    lastName: 'Pérez Güemes',
    level: 1,
    labTitles: LABS,
    issuedOn: '20 de noviembre de 2026',
    code: 'EIA-N1-7K3M-Q9XD',
    ...overrides,
  };
}

const byRole = (texts: readonly LayoutText[], role: LayoutText['role']) => texts.filter((item) => item.role === role);

/** Borde izquierdo y derecho de un texto en mm. */
function extent(item: LayoutText): [number, number] {
  const width = textWidthMm(item.text, item.sizePt, item.weight);
  if (item.align === 'left') return [item.x, item.x + width];
  if (item.align === 'right') return [item.x - width, item.x];
  return [item.x - width / 2, item.x + width / 2];
}

describe('buildCertificateLayout', () => {
  it('HU-10-CA2: incluye marca, título, nombre, nivel, laboratorios, fecha, código y pie, en ese orden', () => {
    const layout = buildCertificateLayout(data(), pdf);
    expect(layout.width).toBe(PAGE.width);
    expect(layout.height).toBe(PAGE.height);
    const roles = layout.texts.map((item) => item.role);
    const reasons = byRole(layout.texts, 'reason').length;
    const footers = byRole(layout.texts, 'footer').length;
    expect(roles).toEqual([
      'brand',
      'title',
      'grantedTo',
      'name',
      ...Array<string>(reasons).fill('reason'),
      'labsTitle',
      'lab',
      'lab',
      'lab',
      'date',
      'code',
      ...Array<string>(footers).fill('footer'),
    ]);
    expect(byRole(layout.texts, 'brand')[0]?.text).toBe(interfaz.comun.nombreApp);
    expect(byRole(layout.texts, 'title')[0]?.text).toBe(pdf.titulo);
    expect(byRole(layout.texts, 'grantedTo')[0]?.text).toBe(pdf.otorgadoA);
    expect(byRole(layout.texts, 'name')[0]?.text).toBe('Ana Pérez Güemes');
    expect(
      byRole(layout.texts, 'reason')
        .map((item) => item.text)
        .join(' '),
    ).toBe(formatTemplate(pdf.motivo, { nivel: 1 }));
    expect(byRole(layout.texts, 'labsTitle')[0]?.text).toBe(pdf.laboratoriosTitulo);
    expect(byRole(layout.texts, 'lab').map((item) => item.text)).toEqual(LABS.map((title, i) => `${i + 1}. ${title}`));
    expect(byRole(layout.texts, 'date')[0]?.text).toBe(formatTemplate(pdf.fecha, { fecha: '20 de noviembre de 2026' }));
    expect(byRole(layout.texts, 'code')[0]?.text).toBe(formatTemplate(pdf.codigo, { codigo: 'EIA-N1-7K3M-Q9XD' }));
    expect(
      byRole(layout.texts, 'footer')
        .map((item) => item.text)
        .join(' '),
    ).toBe(pdf.pie);
  });

  it('D-17: logo ✦ vectorial a la izquierda del nombre de la app; D-18: solo 2 marcos, sin firma', () => {
    const layout = buildCertificateLayout(data(), pdf);
    const logo = layout.shapes.find((shape) => shape.kind === 'logo');
    const brand = byRole(layout.texts, 'brand')[0];
    expect(logo?.kind).toBe('logo');
    if (logo?.kind !== 'logo' || brand === undefined) return;
    expect(logo.size).toBe(10);
    expect(brand.x).toBeCloseTo(logo.x + 13);
    // El grupo logo + nombre queda centrado.
    const right = brand.x + textWidthMm(brand.text, brand.sizePt, 'bold');
    expect((logo.x + right) / 2).toBeCloseTo(PAGE.width / 2);
    expect(layout.shapes.filter((shape) => shape.kind === 'rect')).toHaveLength(2);
  });

  it.each([
    ['el pie actual', pdf.pie],
    ['un pie el doble de largo', `${pdf.pie} ${pdf.pie}`],
  ])('D-19: %s entra en la hoja (partido en renglones si hace falta), debajo de fecha y código', (_, pie) => {
    const footer = byRole(buildCertificateLayout(data(), { ...pdf, pie }).texts, 'footer');
    expect(footer.map((line) => line.text).join(' ')).toBe(pie);
    if (pie.length > pdf.pie.length) expect(footer.length).toBeGreaterThanOrEqual(2);
    for (const line of footer) {
      const [left, right] = extent(line);
      expect(left).toBeGreaterThanOrEqual(28);
      expect(right).toBeLessThanOrEqual(PAGE.width - 28);
      expect(line.y).toBeLessThanOrEqual(190);
      expect(line.y).toBeGreaterThan(172);
    }
  });

  it('nombre corto: un renglón a 40 pt', () => {
    const [name] = byRole(buildCertificateLayout(data({ firstName: 'Ana', lastName: 'Paz' }), pdf).texts, 'name');
    expect(name?.sizePt).toBe(40);
  });

  it('nombre medio: achica de a 2 pt (mínimo 28) antes de partir', () => {
    const names = byRole(
      buildCertificateLayout(data({ firstName: 'Maximiliano Bartolomé', lastName: 'Rodríguez Echeverría' }), pdf).texts,
      'name',
    );
    expect(names).toHaveLength(1);
    const size = names[0]?.sizePt ?? 0;
    expect(size).toBeLessThan(40);
    expect(size).toBeGreaterThanOrEqual(28);
    expect(size % 2).toBe(0);
  });

  it('nombre largo (40 + 40): nombre / apellido en dos renglones dentro de 240 mm y lo de abajo baja 12 mm', () => {
    const layout = buildCertificateLayout(data({ firstName: LONG_FIRST, lastName: LONG_LAST }), pdf);
    const names = byRole(layout.texts, 'name');
    expect(names.map((item) => item.text)).toEqual([LONG_FIRST, LONG_LAST]);
    for (const item of names) {
      expect(item.sizePt).toBeLessThanOrEqual(32);
      expect(textWidthMm(item.text, item.sizePt, 'bold')).toBeLessThanOrEqual(240);
    }
    const shortReason = byRole(buildCertificateLayout(data(), pdf).texts, 'reason')[0];
    expect(byRole(layout.texts, 'reason')[0]?.y).toBe((shortReason?.y ?? 0) + 12);
  });

  it('ningún texto pasa los márgenes ni entra en la zona reservada (y ≥ 160), con nombre largo y 5 laboratorios', () => {
    const layout = buildCertificateLayout(
      data({
        firstName: LONG_FIRST,
        lastName: LONG_LAST,
        labTitles: [...LABS, 'Crear una presentación con IA paso a paso', 'Resumir un texto largo'],
      }),
      pdf,
    );
    for (const item of layout.texts) {
      const [left, right] = extent(item);
      expect(left).toBeGreaterThanOrEqual(16);
      expect(right).toBeLessThanOrEqual(PAGE.width - 16);
      if (!['date', 'code', 'footer'].includes(item.role)) expect(item.y).toBeLessThan(160);
    }
  });

  it('más de 5 laboratorios: dos columnas a 12 pt o menos', () => {
    const labs = Array.from({ length: 8 }, (_, i) => `Laboratorio de práctica número ${i + 1}`);
    const items = byRole(buildCertificateLayout(data({ labTitles: labs }), pdf).texts, 'lab');
    expect(new Set(items.map((item) => item.x)).size).toBe(2);
    expect(items.every((item) => item.sizePt <= 12 && item.y < 160)).toBe(true);
    expect(new Set(items.map((item) => item.item)).size).toBe(8);
  });

  it('un título de laboratorio de más de 220 mm se parte en 2 renglones del mismo ítem', () => {
    const long = 'Cómo pedirle a la inteligencia artificial que escriba un texto claro, corto y amable para tu familia';
    const items = byRole(buildCertificateLayout(data({ labTitles: [long] }), pdf).texts, 'lab');
    expect(items).toHaveLength(2);
    expect(items.every((item) => item.item === 0)).toBe(true);
  });

  it('vista previa: sin nombre muestra el ejemplo con línea punteada; sin código no hay renglón de código', () => {
    const placeholder = certificado.formulario.vistaPrevia.nombreDeEjemplo;
    const layout = buildCertificateLayout(
      data({ firstName: '', lastName: '', code: null, namePlaceholder: placeholder }),
      pdf,
    );
    expect(byRole(layout.texts, 'name')[0]).toMatchObject({ text: placeholder, placeholder: true, color: 'textoSuave' });
    expect(layout.shapes.find((shape) => shape.kind === 'line')).toMatchObject({ dashed: true });
    expect(byRole(layout.texts, 'code')).toHaveLength(0);
  });

  it('vista previa: sin código y con texto pendiente muestra «Código…: Se asigna al descargar» en gris', () => {
    const pending = certificado.formulario.vistaPrevia.codigoPendiente;
    const layout = buildCertificateLayout(data({ code: null, codePlaceholder: pending }), pdf);
    expect(byRole(layout.texts, 'code')).toEqual([
      expect.objectContaining({
        text: formatTemplate(pdf.codigo, { codigo: pending }),
        placeholder: true,
        color: 'textoSuave',
        align: 'right',
        y: 172,
      }),
    ]);
  });

  it('con código real se ignora el texto pendiente', () => {
    const layout = buildCertificateLayout(data({ code: 'EIA-N1-7K3M-Q9XD', codePlaceholder: 'x' }), pdf);
    expect(byRole(layout.texts, 'code')).toEqual([
      expect.objectContaining({ text: formatTemplate(pdf.codigo, { codigo: 'EIA-N1-7K3M-Q9XD' }) }),
    ]);
    expect(byRole(layout.texts, 'code')[0]?.placeholder).toBeUndefined();
  });

  it('es pura: mismos datos, mismo resultado', () => {
    expect(buildCertificateLayout(data(), pdf)).toEqual(buildCertificateLayout(data(), pdf));
  });
});
