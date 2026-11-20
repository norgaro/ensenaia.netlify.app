// P4 — Laboratorio (HU-05, HU-08-CA10) y accesos a P5, con el reproductor falso.
import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import interfaz from '@content/interfaz.json';
import type { Lab } from '@/content/schemas.ts';
import { formatTemplate } from '@/content/format.ts';
import { PROGRESS_KEY, emptyProgress, type Progress } from '@/progress/progressSchema.ts';
import { createProgressStore } from '@/progress/progressStore.ts';
import { FakeStorage } from '@/test/fakeStorage.ts';
import { FakeVideoAdapter } from '@/test/fakeVideoAdapter.ts';
import { realContent, renderApp } from '@/test/renderApp.tsx';

const { laboratorio, video, comun, noEncontrada } = interfaz;
const labs = realContent().laboratorios ?? [];
const lab = labs[0] as Lab;
const LAB_PATH = `/laboratorios/${lab.id}`;
const NOW = new Date('2026-11-20T12:00:00.000Z');

function watchedStore(origin: 'reproductor' | 'manual' = 'reproductor') {
  const progress: Progress = {
    ...emptyProgress(NOW),
    laboratorios: { [lab.id]: { videoVisto: true, videoVistoOrigen: origin, intentos: 0, aprobado: false } },
  };
  const storage = new FakeStorage({ [PROGRESS_KEY]: JSON.stringify(progress) });
  return createProgressStore({ storage });
}

async function openLab(options: Parameters<typeof renderApp>[1] = {}) {
  const videoAdapter = new FakeVideoAdapter();
  const result = renderApp(LAB_PATH, { videoAdapter, ...options });
  await screen.findByRole('heading', { level: 1, name: lab.titulo });
  return { ...result, adapter: videoAdapter };
}

/** «Hacer el examen»: botón no disponible antes del final, enlace después. */
function examButton(): HTMLElement {
  const main = within(screen.getByRole('main'));
  return (
    main.queryByRole('button', { name: laboratorio.botonExamen }) ??
    main.getByRole('link', { name: laboratorio.botonExamen })
  );
}

describe('P4 Laboratorio', () => {
  it('HU-05-CA1/CA10: número, título, objetivo, video, volver, pestaña marcada y título', async () => {
    await openLab();
    expect(screen.getByText(formatTemplate(laboratorio.rotulo, { numero: lab.orden }))).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: laboratorio.objetivoTitulo })).toBeInTheDocument();
    expect(screen.getByText(lab.objetivo)).toBeInTheDocument();
    expect(screen.getByTitle(formatTemplate(video.tituloReproductor, { titulo: lab.titulo }))).toBeInTheDocument();
    expect(screen.getByRole('link', { name: laboratorio.volver })).toHaveAttribute('href', '/laboratorios');
    const nav = screen.getByRole('navigation', { name: comun.nav.etiqueta });
    expect(within(nav).getByRole('link', { name: comun.nav.laboratorios })).toHaveAttribute('aria-current', 'page');
    await waitFor(() =>
      expect(document.title).toBe(formatTemplate(comun.tituloPagina.laboratorio, { tituloLaboratorio: lab.titulo })),
    );
  });

  it('HU-05-CA3: sin subtítulos no se muestra la ayuda del botón CC; con subtítulos sí', async () => {
    // Desde D-14 los 3 Shorts reales tienen subtítulos: el caso «sin subtítulos» se arma a mano.
    const withoutCaptions = labs.map((item) =>
      item.id === lab.id ? { ...item, video: { ...item.video, tieneSubtitulos: false } } : item,
    );
    const first = await openLab({ content: { laboratorios: withoutCaptions } });
    expect(screen.queryByText(video.ayudaSubtitulos)).toBeNull();
    first.unmount();
    const withCaptions = labs.map((item) =>
      item.id === lab.id ? { ...item, video: { ...item.video, tieneSubtitulos: true } } : item,
    );
    await openLab({ content: { laboratorios: withCaptions } });
    expect(screen.getByText(video.ayudaSubtitulos)).toBeInTheDocument();
  });

  it('HU-05-CA4: antes del final el examen no está disponible (aria-disabled, enfocable, con ayuda)', async () => {
    const user = userEvent.setup();
    const { router } = await openLab();
    const button = examButton();
    expect(button.tagName).toBe('BUTTON');
    expect(button).toHaveAttribute('aria-disabled', 'true');
    expect(button).toHaveAccessibleDescription(laboratorio.ayudaExamen);
    expect(screen.getByText(laboratorio.estadoVideo.pendiente)).toBeInTheDocument();
    await user.click(button);
    expect(router.state.location.pathname).toBe(LAB_PATH);
  });

  it('HU-05-CA4 / HU-06-CA1: al terminar se guarda, se anuncia el éxito sin robar el foco y se habilita el examen', async () => {
    const { adapter, progressStore, router } = await openLab();
    const user = userEvent.setup();
    const focused = document.activeElement;
    act(() => {
      adapter.ready();
      adapter.end();
    });
    const status = screen.getByText(laboratorio.estadoVideo.terminado).closest('[role="status"]');
    expect(status).not.toBeNull();
    expect(document.activeElement).toBe(focused);
    expect(progressStore.getState().progress.laboratorios[lab.id]).toMatchObject({
      videoVisto: true,
      videoVistoOrigen: 'reproductor',
    });
    // HU-06-CA8: terminar de nuevo no cambia nada.
    const before = progressStore.getState();
    act(() => adapter.end());
    expect(progressStore.getState()).toBe(before);
    const link = examButton();
    expect(link).toHaveAttribute('href', `${LAB_PATH}/examen`);
    await user.click(link);
    expect(router.state.location.pathname).toBe(`${LAB_PATH}/examen`);
    expect(await screen.findByText(formatTemplate(interfaz.examen.contador, { actual: 1, total: lab.examen.preguntas.length }))).toBeInTheDocument();
  });

  it('HU-05-CA5/D-10: si el video no carga, «Ya lo vi» marca visto con origen manual y habilita el examen', async () => {
    const user = userEvent.setup();
    const { adapter, progressStore } = await openLab();
    act(() => adapter.fail(150));
    // El resto de la pantalla sigue funcionando.
    expect(screen.getByRole('heading', { level: 1, name: lab.titulo })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: video.error.botonYaLoVi }));
    expect(progressStore.getState().progress.laboratorios[lab.id]?.videoVistoOrigen).toBe('manual');
    expect(screen.getByText(laboratorio.estadoVideo.terminado)).toBeInTheDocument();
    expect(examButton()).toHaveAttribute('href', `${LAB_PATH}/examen`);
  });

  it('HU-05-CA6: con el video cargado no existe «Ya lo vi»', async () => {
    const { adapter } = await openLab();
    act(() => adapter.ready());
    expect(screen.queryByRole('button', { name: video.error.botonYaLoVi })).toBeNull();
  });

  it('HU-05-CA7: ya visto → examen disponible desde el inicio y «Video visto…», sin depender de YouTube', async () => {
    await openLab({ progressStore: watchedStore() });
    expect(screen.getByText(laboratorio.estadoVideo.yaVisto)).toBeInTheDocument();
    expect(examButton()).toHaveAttribute('href', `${LAB_PATH}/examen`);
  });

  it('HU-08-CA10: aprobado → «Aprobado. Tu mejor nota: X %» y «Hacer el examen de nuevo» secundario', async () => {
    const progress: Progress = {
      ...emptyProgress(NOW),
      laboratorios: { [lab.id]: { videoVisto: true, intentos: 2, mejorNota: 86, aprobado: true } },
    };
    const store = createProgressStore({ storage: new FakeStorage({ [PROGRESS_KEY]: JSON.stringify(progress) }) });
    await openLab({ progressStore: store });
    expect(screen.getByText(formatTemplate(laboratorio.aprobado.texto, { nota: 86 }))).toBeInTheDocument();
    expect(screen.queryByText(laboratorio.estadoVideo.yaVisto)).toBeNull();
    const again = screen.getByRole('link', { name: laboratorio.aprobado.botonRepetir });
    expect(again).toHaveAttribute('href', `${LAB_PATH}/examen`);
    expect(screen.queryByRole('link', { name: laboratorio.botonExamen })).toBeNull();
  });

  it('si falla el guardado lo avisa en la pantalla del laboratorio', async () => {
    const storage = new FakeStorage();
    const store = createProgressStore({ storage });
    storage.failOnWrite = true;
    const { adapter } = await openLab({ progressStore: store });
    act(() => adapter.end());
    expect(screen.getByText(interfaz.laboratorios.avisos.noSePudoGuardar)).toBeInTheDocument();
  });

  it('HU-04-CA6: un laboratorio inexistente muestra la página no encontrada, variante laboratorio', async () => {
    renderApp('/laboratorios/no-existe');
    expect(
      await screen.findByRole('heading', { level: 1, name: noEncontrada.laboratorio.titulo }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: noEncontrada.laboratorio.botonPrincipal })).toHaveAttribute(
      'href',
      '/laboratorios',
    );
    expect(screen.getByRole('link', { name: noEncontrada.laboratorio.botonSecundario })).toHaveAttribute('href', '/');
  });

  it('HU-06-CA2: el orden es recomendado: se puede abrir el laboratorio 3 sin haber hecho los anteriores', async () => {
    const third = labs[2] as Lab;
    renderApp(`/laboratorios/${third.id}`);
    expect(await screen.findByRole('heading', { level: 1, name: third.titulo })).toBeInTheDocument();
  });
});

describe('P5 — accesos desde el laboratorio', () => {
  it('sin el video visto vuelve al laboratorio con el aviso «Primero mirá el video»', async () => {
    const { router } = renderApp(`${LAB_PATH}/examen`);
    expect(await screen.findByText(laboratorio.avisoPrimeroVideo)).toBeInTheDocument();
    expect(router.state.location.pathname).toBe(LAB_PATH);
    expect(router.state.historyAction).toBe('REPLACE');
  });

  it('con un laboratorio inexistente muestra la página no encontrada', async () => {
    renderApp('/laboratorios/no-existe/examen');
    expect(
      await screen.findByRole('heading', { level: 1, name: noEncontrada.laboratorio.titulo }),
    ).toBeInTheDocument();
  });
});
