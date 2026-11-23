// P5 — Examen (HU-07): una pregunta por vista, no avanzar sin elegir, «Anterior», mezcla, D2,
// aviso nativo, modo concentración y accesos.
import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import interfaz from '@content/interfaz.json';
import { formatTemplate } from '@/content/format.ts';
import type { Lab } from '@/content/schemas.ts';
import { seededRandom } from '@/lib/shuffle.ts';
import { answerExam, choose, nextButton, storeWithLabs, visibleQuestion } from '@/test/examHelpers.ts';
import { realContent, renderApp } from '@/test/renderApp.tsx';

const { examen, comun, noEncontrada, laboratorio } = interfaz;
const labs = realContent().laboratorios ?? [];
const lab = labs[0] as Lab;
const LAB_PATH = `/laboratorios/${lab.id}`;
const EXAM_PATH = `${LAB_PATH}/examen`;
const TOTAL = lab.examen.preguntas.length;
// HU-07-CA4 recorre tres exámenes completos: con la PC cargada supera los 5 s por defecto
// (OBS-S4-04, HU-13-CA11).
const HU07_CA4_TIMEOUT_MS = 15_000;

const counter = (actual: number) => formatTemplate(examen.contador, { actual, total: TOTAL });

async function openExam(options: { seed?: number; paths?: string[] } = {}) {
  const user = userEvent.setup();
  const { store } = storeWithLabs({ [lab.id]: {} });
  const result = renderApp(options.paths ?? [EXAM_PATH], {
    progressStore: store,
    random: seededRandom(options.seed ?? 1),
  });
  await screen.findByText(counter(1));
  return { ...result, user, store };
}

/** Orden de preguntas y opciones que se ve al recorrer el examen respondiendo la primera opción. */
async function visibleOrder(user: ReturnType<typeof userEvent.setup>): Promise<string[]> {
  const order: string[] = [];
  for (let index = 0; index < TOTAL; index += 1) {
    const question = visibleQuestion(lab);
    const options = screen.getAllByRole('radio').map((radio) => (radio as HTMLInputElement).value);
    order.push(`${question.id}:${options.join('')}`);
    const first = screen.getAllByRole('radio')[0];
    if (first !== undefined) await user.click(first);
    if (index < TOTAL - 1) await user.click(nextButton());
  }
  return order;
}

describe('P5 Examen', () => {
  it('HU-07-CA2/CA9/CA12: una pregunta, «Pregunta 1 de M», barra accesible, modo concentración y título', async () => {
    await openExam();
    const bar = screen.getByRole('progressbar', { name: examen.progresoEtiqueta });
    expect(bar).toHaveAttribute('aria-valuenow', '1');
    expect(bar).toHaveAttribute('aria-valuemax', String(TOTAL));
    expect(bar).toHaveAttribute('aria-valuetext', counter(1));
    const question = visibleQuestion(lab);
    expect(screen.getByRole('group', { name: question.enunciado })).toBeInTheDocument();
    expect(screen.getAllByRole('radio')).toHaveLength(question.opciones.length);
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    // Sin navegación principal; con cabecera mínima y «Salir del examen».
    expect(screen.queryByRole('navigation', { name: comun.nav.etiqueta })).toBeNull();
    expect(screen.getByText(formatTemplate(examen.encabezado, { tituloLaboratorio: lab.titulo }))).toBeInTheDocument();
    expect(screen.getByRole('button', { name: examen.botonSalir })).toBeInTheDocument();
    await waitFor(() =>
      expect(document.title).toBe(formatTemplate(comun.tituloPagina.examen, { tituloLaboratorio: lab.titulo })),
    );
  });

  it('HU-07-CA3: sin elegir no avanza; elegir no avanza solo; la última dice «Ver mi resultado»', async () => {
    const { user } = await openExam();
    const next = nextButton();
    expect(next).toHaveAccessibleName(examen.botonSiguiente);
    expect(next).toHaveAttribute('aria-disabled', 'true');
    expect(next).toHaveAccessibleDescription(examen.ayudaElegir);
    await user.click(next);
    expect(screen.getByText(counter(1))).toBeInTheDocument();
    await choose(user, lab, true);
    expect(screen.getByText(counter(1))).toBeInTheDocument();
    expect(nextButton()).not.toHaveAttribute('aria-disabled');
    expect(screen.queryByText(examen.ayudaElegir)).toBeNull();
    await user.click(nextButton());
    expect(screen.getByText(counter(2))).toBeInTheDocument();
    for (let index = 2; index < TOTAL; index += 1) {
      await choose(user, lab, true);
      await user.click(nextButton());
    }
    expect(screen.getByText(counter(TOTAL))).toBeInTheDocument();
    expect(screen.getByRole('button', { name: examen.botonVerResultado })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: examen.botonSiguiente })).toBeNull();
  });

  it('HU-07-CA13: al avanzar el foco va al enunciado; las opciones se eligen con teclado', async () => {
    const { user } = await openExam();
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus();
    await user.tab();
    expect(screen.getAllByRole('radio')[0]).toHaveFocus();
    await user.keyboard(' ');
    expect(screen.getAllByRole('radio')[0]).toBeChecked();
    await user.click(nextButton());
    expect(screen.getByRole('heading', { level: 1 })).toHaveFocus();
    expect(screen.getByText(counter(2))).toHaveAttribute('aria-live', 'polite');
  });

  it('HU-07-CA6: «Anterior» no está en la 1; conserva y deja cambiar respuestas', async () => {
    const { user } = await openExam();
    expect(screen.queryByRole('button', { name: examen.botonAnterior })).toBeNull();
    const first = visibleQuestion(lab);
    await choose(user, lab, true);
    await user.click(nextButton());
    const second = visibleQuestion(lab);
    await choose(user, lab, false);
    await user.click(screen.getByRole('button', { name: examen.botonAnterior }));
    expect(visibleQuestion(lab).id).toBe(first.id);
    const correct = first.opciones.find((option) => option.id === first.correcta);
    expect(screen.getByRole('radio', { name: correct?.texto })).toBeChecked();
    await choose(user, lab, false);
    await user.click(nextButton());
    expect(visibleQuestion(lab).id).toBe(second.id);
    const wrong = second.opciones.find((option) => option.id !== second.correcta);
    expect(screen.getByRole('radio', { name: wrong?.texto })).toBeChecked();
  });

  it('HU-07-CA4: el orden cambia entre intentos (aleatorio inyectado) y es fijo dentro del intento', async () => {
    const first = await openExam({ seed: 1 });
    const orderA = await visibleOrder(first.user);
    // Ir y volver no cambia el orden.
    await first.user.click(screen.getByRole('button', { name: examen.botonAnterior }));
    expect(visibleQuestion(lab).id).toBe(orderA[TOTAL - 2]?.split(':')[0]);
    first.unmount();
    const second = await openExam({ seed: 2 });
    const orderB = await visibleOrder(second.user);
    expect(orderB).not.toEqual(orderA);
    second.unmount();
    const repeated = await openExam({ seed: 1 });
    expect(await visibleOrder(repeated.user)).toEqual(orderA);
  }, HU07_CA4_TIMEOUT_MS);

  it('HU-07-CA7: «Salir del examen» abre D2 con foco en «Seguir»; Esc sigue y devuelve el foco', async () => {
    const { user, router } = await openExam();
    await choose(user, lab, true);
    const exit = screen.getByRole('button', { name: examen.botonSalir });
    await user.click(exit);
    const dialog = screen.getByRole('dialog', { name: examen.dialogoSalir.titulo });
    expect(dialog).toHaveAccessibleDescription(examen.dialogoSalir.texto);
    expect(within(dialog).getByRole('button', { name: examen.dialogoSalir.botonQuedarse })).toHaveFocus();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(exit).toHaveFocus();
    expect(router.state.location.pathname).toBe(EXAM_PATH);
    // Se conservó la respuesta.
    expect(nextButton()).not.toHaveAttribute('aria-disabled');
    await user.click(exit);
    await user.click(screen.getByRole('button', { name: examen.dialogoSalir.botonQuedarse }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByText(counter(1))).toBeInTheDocument();
  });

  it('HU-07-CA7: «Salir y perder las respuestas» vuelve a P4 sin tocar el progreso', async () => {
    const { user, router, store } = await openExam();
    const before = store.getState().progress;
    await choose(user, lab, true);
    await user.click(screen.getByRole('button', { name: examen.botonSalir }));
    await user.click(screen.getByRole('button', { name: examen.dialogoSalir.botonSalir }));
    expect(await screen.findByRole('heading', { level: 1, name: lab.titulo })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe(LAB_PATH);
    expect(store.getState().progress).toBe(before);
    expect(screen.getByRole('navigation', { name: comun.nav.etiqueta })).toBeInTheDocument();
  });

  it('HU-07-CA7: «atrás» del navegador abre D2; seguir se queda y salir vuelve a P4', async () => {
    const { user, router } = await openExam({ paths: [LAB_PATH, EXAM_PATH] });
    await act(() => router.navigate(-1));
    expect(screen.getByRole('dialog', { name: examen.dialogoSalir.titulo })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe(EXAM_PATH);
    await user.click(screen.getByRole('button', { name: examen.dialogoSalir.botonQuedarse }));
    expect(router.state.location.pathname).toBe(EXAM_PATH);
    await act(() => router.navigate(-1));
    await user.click(screen.getByRole('button', { name: examen.dialogoSalir.botonSalir }));
    expect(await screen.findByRole('heading', { level: 1, name: lab.titulo })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe(LAB_PATH);
  });

  it('HU-07-CA7: si «atrás» lleva a otra pantalla, salir igual termina en P4', async () => {
    const { user, router } = await openExam({ paths: ['/laboratorios', EXAM_PATH] });
    await act(() => router.navigate(-1));
    await user.click(screen.getByRole('button', { name: examen.dialogoSalir.botonSalir }));
    expect(await screen.findByRole('heading', { level: 1, name: lab.titulo })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe(LAB_PATH);
  });

  it('HU-07-CA8: con intento en curso, cerrar o recargar pide el aviso nativo; al terminar, no', async () => {
    const { user } = await openExam();
    const during = new Event('beforeunload', { cancelable: true });
    window.dispatchEvent(during);
    expect(during.defaultPrevented).toBe(true);
    await answerExam(user, lab, TOTAL);
    await screen.findByText(interfaz.resultado.aprobaste.titulo);
    const after = new Event('beforeunload', { cancelable: true });
    window.dispatchEvent(after);
    expect(after.defaultPrevented).toBe(false);
  });

  it('HU-07-CA10: sin el video visto vuelve a P4 con «Primero mirá el video» y no empieza', async () => {
    const { router } = renderApp(EXAM_PATH);
    expect(await screen.findByText(laboratorio.avisoPrimeroVideo)).toBeInTheDocument();
    expect(router.state.location.pathname).toBe(LAB_PATH);
    expect(router.state.historyAction).toBe('REPLACE');
  });

  it('HU-07-CA11: laboratorio inexistente → P8 variante laboratorio, con la navegación', async () => {
    renderApp('/laboratorios/no-existe/examen');
    expect(await screen.findByRole('heading', { level: 1, name: noEncontrada.laboratorio.titulo })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: comun.nav.etiqueta })).toBeInTheDocument();
  });

  it('con el contenido de laboratorios dañado muestra el error de contenido', async () => {
    renderApp(EXAM_PATH, { content: { laboratorios: null } });
    expect(await screen.findByText(interfaz.estado.errorContenido.titulo)).toBeInTheDocument();
  });
});
