// P3 — Catálogo de laboratorios (HU-04) y progreso en el catálogo (HU-06).
import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import interfaz from '@content/interfaz.json';
import niveles from '@content/niveles.json';
import certificado from '@content/certificado.json';
import { ContentProvider } from '@/content/ContentProvider.tsx';
import type { Lab } from '@/content/schemas.ts';
import { formatTemplate } from '@/content/format.ts';
import { PROGRESS_KEY, emptyProgress } from '@/progress/progressSchema.ts';
import { createProgressStore } from '@/progress/progressStore.ts';
import { LOADING_DELAY_MS } from '@/components/LoadingState.tsx';
import { FakeStorage } from '@/test/fakeStorage.ts';
import { realContent, renderApp } from '@/test/renderApp.tsx';
import { CatalogSkeleton } from './CatalogSkeleton.tsx';
import { levelNotCompletedFrom, NOTICE_LEVEL_NOT_COMPLETED } from './catalogNotice.ts';

const { laboratorios: texts, comun } = interfaz;
const labs = realContent().laboratorios ?? [];
const NOW = new Date('2026-11-20T12:00:00.000Z');

afterEach(() => {
  vi.useRealTimers();
});

const escapeRegExp = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Nombre accesible de la tarjeta: sale del contenido visible (título … estado … botón). */
function cardName(lab: Lab, status: keyof typeof texts.estados): RegExp {
  const { titulo } = lab;
  const estado = texts.estados[status];
  const boton = texts.botonTarjeta[status];
  return new RegExp(`^${escapeRegExp(titulo)}\\s.*${escapeRegExp(estado)}\\s*${escapeRegExp(boton)}$`);
}

/** Almacén con progreso ya guardado. */
function storeWith(laboratorios: Record<string, { videoVisto: boolean; intentos: number; aprobado: boolean }>) {
  const storage = new FakeStorage({ [PROGRESS_KEY]: JSON.stringify({ ...emptyProgress(NOW), laboratorios }) });
  return { storage, store: createProgressStore({ storage }) };
}

async function openCatalog(options: Parameters<typeof renderApp>[1] = {}) {
  const result = renderApp('/laboratorios', options);
  await screen.findByRole('heading', { level: 1, name: texts.titulo });
  return result;
}

describe('P3 Catálogo', () => {
  it('HU-04-CA1/CA2: Nivel 1 con 3 tarjetas en orden, enlazadas y «No iniciado»', async () => {
    await openCatalog();
    const level1 = screen.getByRole('region', { name: niveles.niveles[0]!.titulo });
    const cards = within(level1).getAllByRole('link');
    expect(cards.map((card) => card.getAttribute('href'))).toEqual(labs.map((lab) => `/laboratorios/${lab.id}`));
    labs.forEach((lab, index) => {
      const card = cards[index]!;
      expect(card).toHaveAccessibleName(cardName(lab, 'noIniciado'));
      expect(card).toHaveTextContent(lab.titulo);
      expect(card).toHaveTextContent(lab.descripcion);
      expect(card).toHaveTextContent(formatTemplate(interfaz.video.duracion, { minutos: 1 }));
      expect(card).toHaveTextContent(texts.estados.noIniciado);
      expect(card).toHaveTextContent(texts.botonTarjeta.noIniciado);
    });
    expect(within(level1).getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual(
      labs.map((lab) => lab.titulo),
    );
  });

  it('BUG-S2-01 (WCAG 2.5.3): el nombre accesible de cada tarjeta contiene su texto visible y el estado', async () => {
    await openCatalog();
    const level1 = screen.getByRole('region', { name: niveles.niveles[0]!.titulo });
    within(level1)
      .getAllByRole('link')
      .forEach((card) => {
        expect(card).not.toHaveAttribute('aria-label');
        expect(card).not.toHaveAttribute('aria-labelledby');
        // El número es decorativo (aria-hidden); el resto del texto visible forma el nombre.
        expect(card).toHaveAccessibleName(expect.stringContaining(texts.botonTarjeta.noIniciado));
        expect(card).toHaveAccessibleName(expect.stringContaining(texts.estados.noIniciado));
      });
  });

  it('HU-04-CA3: el Nivel 2 se ve bloqueado con su texto y no es enlace', async () => {
    await openCatalog();
    const level2 = screen.getByRole('region', { name: niveles.niveles[1]!.titulo });
    expect(level2).toHaveTextContent(texts.nivelBloqueado);
    expect(level2).toHaveTextContent(niveles.niveles[1]!.textoBloqueado);
    expect(within(level2).queryByRole('link')).toBeNull();
    expect(within(level2).queryByText(texts.nivelDisponible.texto)).toBeNull();
  });

  it('D-15: con el Nivel 1 incompleto (2 de 3), el Nivel 2 sigue «Bloqueado» y sin «Activar»', async () => {
    const { store } = storeWith(
      Object.fromEntries(labs.slice(0, 2).map((lab) => [lab.id, { videoVisto: true, intentos: 1, aprobado: true }])),
    );
    await openCatalog({ progressStore: store });
    const level2 = screen.getByRole('region', { name: niveles.niveles[1]!.titulo });
    expect(level2).toHaveTextContent(texts.nivelBloqueado);
    expect(level2).toHaveTextContent(niveles.niveles[1]!.textoBloqueado);
    expect(within(level2).queryByRole('link', { name: texts.nivelDisponible.botonActivar })).toBeNull();
  });

  it('D-15: con el Nivel 1 completo, el Nivel 2 pierde «Bloqueado» y «Activar» lleva a /planes', async () => {
    const user = userEvent.setup();
    const { store } = storeWith(
      Object.fromEntries(labs.map((lab) => [lab.id, { videoVisto: true, intentos: 1, aprobado: true }])),
    );
    const { router } = await openCatalog({ progressStore: store });
    const level2 = screen.getByRole('region', { name: niveles.niveles[1]!.titulo });
    expect(level2).not.toHaveTextContent(texts.nivelBloqueado);
    expect(level2).not.toHaveTextContent(niveles.niveles[1]!.textoBloqueado);
    expect(level2).toHaveTextContent(texts.nivelDisponible.texto);
    const activate = within(level2).getByRole('link', { name: texts.nivelDisponible.botonActivar });
    expect(activate).toHaveAttribute('href', '/planes');
    await user.click(activate);
    expect(router.state.location.pathname).toBe('/planes');
    // P10 se carga en diferido: el foco llega al h1 cuando aparece.
    const heading = await screen.findByRole('heading', { level: 1, name: interfaz.planes.titulo });
    await waitFor(() => expect(heading).toHaveFocus());
  });

  it('HU-06-CA2/CA4: avance «0 de 3 aprobados» con barra, aviso de guardado y recomendación de orden', async () => {
    await openCatalog();
    const progressText = formatTemplate(texts.avance, { aprobados: 0, total: 3 });
    expect(screen.getByText(progressText)).toBeInTheDocument();
    const bar = screen.getByRole('progressbar', { name: texts.avanceEtiqueta });
    expect(bar).toHaveAttribute('aria-valuenow', '0');
    expect(bar).toHaveAttribute('aria-valuemax', '3');
    expect(bar).toHaveAttribute('aria-valuetext', progressText);
    expect(screen.getByText(texts.avisoGuardado)).toBeInTheDocument();
    expect(screen.getByText(texts.recomendacionOrden)).toBeInTheDocument();
  });

  it('HU-04-CA2 / HU-06-CA1: muestra «Video visto» y «Aprobado» según el progreso guardado', async () => {
    const [lab1, lab2] = labs as [Lab, Lab];
    const { store } = storeWith({
      [lab1.id]: { videoVisto: true, intentos: 1, aprobado: true },
      [lab2.id]: { videoVisto: true, intentos: 0, aprobado: false },
      'lab-que-ya-no-existe': { videoVisto: true, intentos: 1, aprobado: true },
    });
    await openCatalog({ progressStore: store });
    expect(screen.getByRole('link', { name: cardName(lab1, 'aprobado') })).toHaveTextContent(texts.botonTarjeta.aprobado);
    expect(screen.getByRole('link', { name: cardName(lab2, 'videoVisto') })).toHaveTextContent(
      texts.botonTarjeta.videoVisto,
    );
    // HU-06-CA7: el laboratorio que ya no existe no cuenta.
    expect(screen.getByText(formatTemplate(texts.avance, { aprobados: 1, total: 3 }))).toBeInTheDocument();
  });

  it('HU-04-CA4: un laboratorio nuevo en el contenido aparece en la posición de su orden', async () => {
    const extra: Lab = { ...labs[0]!, id: 'lab-04-prueba', orden: 4, titulo: 'Laboratorio de prueba' };
    await openCatalog({ content: { laboratorios: [...labs, extra] } });
    const level1 = screen.getByRole('region', { name: niveles.niveles[0]!.titulo });
    const hrefs = within(level1).getAllByRole('link').map((card) => card.getAttribute('href'));
    expect(hrefs[3]).toBe('/laboratorios/lab-04-prueba');
    expect(screen.getByText(formatTemplate(texts.avance, { aprobados: 0, total: 4 }))).toBeInTheDocument();
  });

  it('HU-04-CA5: si el contenido de laboratorios falla se ve el error con «Probar de nuevo» e inicio', async () => {
    renderApp('/laboratorios', { content: { laboratorios: null } });
    expect(
      await screen.findByRole('heading', { level: 1, name: interfaz.estado.errorContenido.titulo }),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: interfaz.estado.errorContenido.botonReintentar })).toBeInTheDocument();
    expect(
      within(screen.getByRole('main')).getByRole('link', { name: interfaz.estado.errorContenido.botonInicio }),
    ).toHaveAttribute('href', '/');
    await waitFor(() => expect(document.title).toBe(comun.tituloPagina.error));
  });

  it('HU-04-CA8: pestaña marcada, título de la pestaña del navegador', async () => {
    await openCatalog();
    const nav = screen.getByRole('navigation', { name: comun.nav.etiqueta });
    expect(within(nav).getByRole('link', { name: comun.nav.laboratorios })).toHaveAttribute('aria-current', 'page');
    await waitFor(() => expect(document.title).toBe(comun.tituloPagina.laboratorios));
  });

  it('HU-06-CA5: navegador sin guardado → aviso y la app sigue', async () => {
    await openCatalog({ progressStore: createProgressStore({ storage: null }) });
    expect(screen.getByText(texts.avisos.sinGuardado)).toBeInTheDocument();
  });

  it('HU-06-CA6: datos dañados → aviso suave y todo «No iniciado»', async () => {
    const storage = new FakeStorage({ [PROGRESS_KEY]: '{roto' });
    await openCatalog({ progressStore: createProgressStore({ storage }) });
    expect(screen.getByText(texts.avisos.datosDanados)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: cardName(labs[0]!, 'noIniciado') })).toBeInTheDocument();
  });
});

const ALL_APPROVED = () =>
  Object.fromEntries(labs.map((lab) => [lab.id, { videoVisto: true, intentos: 1, aprobado: true }]));
const ISSUED = { nombre: 'María', apellido: 'Pérez', codigo: 'EIA-N1-7K3M-Q9XD', emitidoEn: NOW.toISOString() };

describe('HU-09 — Nivel completado en el catálogo', () => {
  it('HU-09-CA2/CA3: nivel completo → insignia «Completado» y «Obtener mi certificado» al certificado', async () => {
    const { store } = storeWith(ALL_APPROVED());
    await openCatalog({ progressStore: store });
    const level1 = screen.getByRole('region', { name: niveles.niveles[0]!.titulo });
    expect(within(level1).getByText(texts.nivelCompletado)).toBeInTheDocument();
    expect(within(level1).getByText(formatTemplate(interfaz.nivel.felicitacion.titulo, { nivel: 1 }))).toBeInTheDocument();
    expect(within(level1).getByRole('link', { name: texts.botonCertificado })).toHaveAttribute(
      'href',
      '/niveles/1/certificado',
    );
    // La recomendación de orden ya no hace falta con el nivel terminado.
    expect(within(level1).queryByText(texts.recomendacionOrden)).toBeNull();
  });

  it('HU-09-CA2/CA3: con 2 de 3 no hay «Completado» ni botón de certificado', async () => {
    const { store } = storeWith(
      Object.fromEntries(labs.slice(0, 2).map((lab) => [lab.id, { videoVisto: true, intentos: 1, aprobado: true }])),
    );
    await openCatalog({ progressStore: store });
    expect(screen.queryByText(texts.nivelCompletado)).toBeNull();
    expect(screen.queryByRole('link', { name: texts.botonCertificado })).toBeNull();
  });

  it('HU-09-CA2: con el certificado ya emitido muestra su código y «Ver mi certificado» lleva al certificado', async () => {
    const storage = new FakeStorage({
      [PROGRESS_KEY]: JSON.stringify({ ...emptyProgress(NOW), laboratorios: ALL_APPROVED(), certificados: { '1': ISSUED } }),
    });
    await openCatalog({ progressStore: createProgressStore({ storage }) });
    const level1 = screen.getByRole('region', { name: niveles.niveles[0]!.titulo });
    expect(
      within(level1).getByText(formatTemplate(certificado.formulario.estados.codigo, { codigo: ISSUED.codigo })),
    ).toBeInTheDocument();
    expect(within(level1).getByRole('link', { name: texts.botonVerCertificado })).toHaveAttribute(
      'href',
      '/niveles/1/certificado',
    );
    expect(within(level1).queryByRole('link', { name: texts.botonCertificado })).toBeNull();
  });

  it('HU-09-CA4: un 4.º laboratorio sin aprobar quita «Completado» y el botón', async () => {
    const extra: Lab = { ...labs[0]!, id: 'lab-04-prueba', orden: 4, titulo: 'Laboratorio de prueba' };
    const { store } = storeWith(ALL_APPROVED());
    await openCatalog({ progressStore: store, content: { laboratorios: [...labs, extra] } });
    expect(screen.queryByText(texts.nivelCompletado)).toBeNull();
    expect(screen.queryByRole('link', { name: texts.botonCertificado })).toBeNull();
  });

  it('HU-09-CA3 / HU-10-CA12: «Reiniciar mi progreso» quita la insignia, el botón y el certificado', async () => {
    const user = userEvent.setup();
    const storage = new FakeStorage({
      [PROGRESS_KEY]: JSON.stringify({ ...emptyProgress(NOW), laboratorios: ALL_APPROVED(), certificados: { '1': ISSUED } }),
    });
    const store = createProgressStore({ storage });
    await openCatalog({ progressStore: store });
    await user.click(screen.getByRole('button', { name: texts.reiniciar.boton }));
    await user.click(screen.getByRole('button', { name: texts.reiniciar.dialogo.botonConfirmar }));
    expect(screen.queryByText(texts.nivelCompletado)).toBeNull();
    expect(screen.queryByRole('link', { name: texts.botonCertificado })).toBeNull();
    expect(store.getState().progress.certificados).toEqual({});
  });

  it('HU-10-CA5: llegando desde un certificado no disponible, avisa que el nivel no está completo', async () => {
    await openCatalog({ state: { aviso: NOTICE_LEVEL_NOT_COMPLETED, nivel: 2 } });
    expect(screen.getByText(formatTemplate(interfaz.nivel.avisoNoCompletado, { nivel: 2 }))).toBeInTheDocument();
  });

  it('HU-13-CA10: el aviso se borra del historial: al recargar (F5) ya no aparece', async () => {
    const notice = formatTemplate(interfaz.nivel.avisoNoCompletado, { nivel: 2 });
    const { router, unmount } = await openCatalog({ state: { aviso: NOTICE_LEVEL_NOT_COMPLETED, nivel: 2 } });
    // La entrada del historial queda sin el aviso, pero en pantalla se sigue viendo.
    await waitFor(() => expect(router.state.location.state).toBeNull());
    expect(router.state.location.pathname).toBe('/laboratorios');
    expect(screen.getByText(notice)).toBeInTheDocument();
    // Recargar: la app arranca otra vez con la misma entrada del historial.
    const reloadedState: unknown = router.state.location.state;
    unmount();
    await openCatalog({ state: reloadedState });
    expect(screen.queryByText(notice)).toBeNull();
  });

  it('HU-13-CA10: el aviso no reaparece al volver al catálogo con «Atrás»', async () => {
    const notice = formatTemplate(interfaz.nivel.avisoNoCompletado, { nivel: 2 });
    const { router } = await openCatalog({ state: { aviso: NOTICE_LEVEL_NOT_COMPLETED, nivel: 2 } });
    await waitFor(() => expect(router.state.location.state).toBeNull());
    await act(() => router.navigate('/'));
    await act(() => router.navigate(-1));
    await screen.findByRole('heading', { level: 1, name: texts.titulo });
    expect(screen.queryByText(notice)).toBeNull();
  });

  it('sin aviso en la navegación no se muestra el aviso de nivel no completado', async () => {
    await openCatalog();
    expect(screen.queryByText(formatTemplate(interfaz.nivel.avisoNoCompletado, { nivel: 1 }))).toBeNull();
  });
});

describe('levelNotCompletedFrom', () => {
  it('lee el nivel solo con la clave correcta', () => {
    expect(levelNotCompletedFrom({ aviso: NOTICE_LEVEL_NOT_COMPLETED, nivel: 1 })).toBe(1);
    expect(levelNotCompletedFrom({ aviso: 'otro', nivel: 1 })).toBeNull();
    expect(levelNotCompletedFrom({ aviso: NOTICE_LEVEL_NOT_COMPLETED, nivel: '1' })).toBeNull();
    expect(levelNotCompletedFrom(null)).toBeNull();
    expect(levelNotCompletedFrom('texto')).toBeNull();
  });
});

describe('D1 — Reiniciar mi progreso (HU-06-CA3)', () => {
  async function openDialog() {
    const user = userEvent.setup();
    const { storage, store } = storeWith({ [labs[0]!.id]: { videoVisto: true, intentos: 0, aprobado: false } });
    await openCatalog({ progressStore: store });
    const opener = screen.getByRole('button', { name: texts.reiniciar.boton });
    await user.click(opener);
    const dialog = screen.getByRole('dialog', { name: texts.reiniciar.dialogo.titulo });
    return { user, storage, opener, dialog };
  }

  it('aclara que borra el certificado (D-13) y enfoca primero «Cancelar»', async () => {
    const { dialog } = await openDialog();
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveAccessibleDescription(texts.reiniciar.dialogo.texto);
    expect(within(dialog).getByRole('button', { name: texts.reiniciar.dialogo.botonCancelar })).toHaveFocus();
  });

  it('confirmar borra el progreso, vuelve todo a «No iniciado» y avisa', async () => {
    const { user, storage, dialog, opener } = await openDialog();
    await user.click(within(dialog).getByRole('button', { name: texts.reiniciar.dialogo.botonConfirmar }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(storage.items.has(PROGRESS_KEY)).toBe(false);
    expect(screen.getByRole('link', { name: cardName(labs[0]!, 'noIniciado') })).toBeInTheDocument();
    expect(screen.getByText(formatTemplate(texts.avance, { aprobados: 0, total: 3 }))).toBeInTheDocument();
    expect(screen.getByText(texts.reiniciar.hecho)).toBeInTheDocument();
    expect(opener).toHaveFocus();
  });

  it('cancelar no borra nada y devuelve el foco', async () => {
    const { user, storage, dialog, opener } = await openDialog();
    await user.click(within(dialog).getByRole('button', { name: texts.reiniciar.dialogo.botonCancelar }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(storage.items.has(PROGRESS_KEY)).toBe(true);
    expect(opener).toHaveFocus();
  });

  it('Esc cierra sin borrar y devuelve el foco; Tab queda dentro del diálogo', async () => {
    const { user, storage, dialog, opener } = await openDialog();
    const cancel = within(dialog).getByRole('button', { name: texts.reiniciar.dialogo.botonCancelar });
    const confirm = within(dialog).getByRole('button', { name: texts.reiniciar.dialogo.botonConfirmar });
    await user.tab();
    expect(confirm).toHaveFocus();
    await user.tab();
    expect(cancel).toHaveFocus();
    await user.tab({ shift: true });
    expect(confirm).toHaveFocus();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(storage.items.has(PROGRESS_KEY)).toBe(true);
    expect(opener).toHaveFocus();
  });
});

describe('CatalogSkeleton (HU-04-CA5)', () => {
  it('pasados 300 ms muestra 3 tarjetas esqueleto con «Cargando…»', () => {
    vi.useFakeTimers();
    render(
      <ContentProvider content={realContent()}>
        <CatalogSkeleton />
      </ContentProvider>,
    );
    expect(screen.queryByText(interfaz.estado.cargando)).toBeNull();
    act(() => {
      vi.advanceTimersByTime(LOADING_DELAY_MS);
    });
    expect(screen.getByText(interfaz.estado.cargando)).toBeInTheDocument();
    expect(screen.getAllByTestId('tarjeta-esqueleto')).toHaveLength(3);
  });
});
