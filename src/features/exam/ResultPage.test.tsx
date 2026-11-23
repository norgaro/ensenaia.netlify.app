// P6 — Resultado (HU-08): nota, aprobado o no, repaso de errores, acciones, guardado y avance.
import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import interfaz from '@content/interfaz.json';
import { formatTemplate } from '@/content/format.ts';
import type { Lab } from '@/content/schemas.ts';
import { seededRandom } from '@/lib/shuffle.ts';
import type { LabProgress } from '@/progress/progressSchema.ts';
import { answerExam, storeWithLabs } from '@/test/examHelpers.ts';
import { realContent, renderApp } from '@/test/renderApp.tsx';
import { requiredCorrect, scorePercent } from './scoring.ts';

const { resultado, comun, laboratorio, laboratorios: catalogo, examen } = interfaz;
const labs = realContent().laboratorios ?? [];
const lab = labs[0] as Lab;
const LAB_PATH = `/laboratorios/${lab.id}`;
const EXAM_PATH = `${LAB_PATH}/examen`;
const RESULT_PATH = `${LAB_PATH}/resultado`;
const TOTAL = lab.examen.preguntas.length;
const REQUIRED = requiredCorrect(TOTAL);

async function finishExam(correct: number, options: { labState?: Partial<LabProgress>; others?: Record<string, Partial<LabProgress>> } = {}) {
  const user = userEvent.setup();
  const { store, storage } = storeWithLabs({ [lab.id]: options.labState ?? {}, ...options.others });
  const rendered = renderApp([LAB_PATH, EXAM_PATH], { progressStore: store, random: seededRandom(3) });
  await screen.findByText(formatTemplate(examen.contador, { actual: 1, total: TOTAL }));
  await answerExam(user, lab, correct);
  await screen.findByRole('heading', {
    level: 1,
    name: formatTemplate(resultado.titulo, { tituloLaboratorio: lab.titulo }),
  });
  return { ...rendered, user, store, storage };
}

describe('P6 Resultado', () => {
  it('HU-08-CA1/CA4/CA9/CA12/CA14: aprobado con 100 %: nota, cantidad, «Todas bien», guardado y acciones', async () => {
    const { router, store } = await finishExam(TOTAL);
    expect(screen.getByText(resultado.aprobaste.titulo)).toBeInTheDocument();
    expect(screen.getByText(formatTemplate(resultado.nota, { nota: 100 }))).toBeInTheDocument();
    expect(screen.getByText(formatTemplate(resultado.correctas, { correctas: TOTAL, total: TOTAL }))).toBeInTheDocument();
    expect(screen.getByText(formatTemplate(resultado.aprobaste.mejorNota, { nota: 100 }))).toBeInTheDocument();
    expect(screen.getByText(resultado.todasBien)).toBeInTheDocument();
    expect(screen.queryByRole('heading', { level: 2 })).toBeNull();
    expect(screen.getByRole('link', { name: resultado.botonLaboratorios })).toHaveAttribute('href', '/laboratorios');
    expect(screen.getByRole('link', { name: laboratorio.aprobado.botonRepetir })).toHaveAttribute('href', EXAM_PATH);
    expect(screen.queryByRole('link', { name: resultado.botonReintentar })).toBeNull();
    // Con navegación principal, título de pestaña y «atrás» que vuelve a P4 (replace).
    expect(screen.getByRole('navigation', { name: comun.nav.etiqueta })).toBeInTheDocument();
    await waitFor(() =>
      expect(document.title).toBe(formatTemplate(comun.tituloPagina.resultado, { tituloLaboratorio: lab.titulo })),
    );
    expect(router.state.location.pathname).toBe(RESULT_PATH);
    expect(router.state.historyAction).toBe('REPLACE');
    expect(store.getState().progress.laboratorios[lab.id]).toMatchObject({
      aprobado: true,
      mejorNota: 100,
      intentos: 1,
    });
    await act(() => router.navigate(-1));
    expect(router.state.location.pathname).toBe(LAB_PATH);
  });

  it('HU-08-CA1: al llegar, el foco va al título y se lee el resultado completo', async () => {
    await finishExam(TOTAL);
    const heading = screen.getByRole('heading', { level: 1 });
    await waitFor(() => expect(heading).toHaveFocus());
    expect(heading).toHaveAccessibleDescription(
      formatTemplate(resultado.anuncio.aprobaste, { nota: 100, correctas: TOTAL, total: TOTAL }),
    );
  });

  it('HU-08-CA2/CA3/CA5: no aprobado: cuántas necesitaba, repaso de errores y acciones', async () => {
    const correct = REQUIRED - 1;
    const percent = scorePercent(correct, TOTAL);
    const { store } = await finishExam(correct);
    expect(screen.getByText(resultado.noAprobaste.titulo)).toBeInTheDocument();
    expect(screen.getByText(formatTemplate(resultado.nota, { nota: percent }))).toBeInTheDocument();
    expect(
      screen.getByText(formatTemplate(resultado.noAprobaste.paraAprobar, { necesarias: REQUIRED, total: TOTAL })),
    ).toBeInTheDocument();
    expect(screen.getByText(resultado.noAprobaste.animo)).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1 })).toHaveAccessibleDescription(
      formatTemplate(resultado.anuncio.noAprobaste, { nota: percent, correctas: correct, total: TOTAL }),
    );
    const mistakes = TOTAL - correct;
    const review = screen.getByRole('region', { name: formatTemplate(resultado.repaso.titulo, { cantidad: mistakes }) });
    const items = within(review).getAllByRole('listitem');
    expect(items).toHaveLength(mistakes);
    const first = items[0] as HTMLElement;
    expect(within(first).getByText(resultado.repaso.tuRespuesta)).toBeInTheDocument();
    expect(within(first).getByText(resultado.repaso.respuestaCorrecta)).toBeInTheDocument();
    expect(within(first).getByText(resultado.repaso.porQue)).toBeInTheDocument();
    // Las preguntas incorrectas son las últimas del intento.
    expect(within(first).getByText(formatTemplate(resultado.repaso.pregunta, { numero: correct + 1 }))).toBeInTheDocument();
    expect(screen.getByRole('link', { name: resultado.botonReintentar })).toHaveAttribute('href', EXAM_PATH);
    expect(screen.getByRole('link', { name: resultado.botonVideo })).toHaveAttribute('href', LAB_PATH);
    expect(screen.queryByText(resultado.todasBien)).toBeNull();
    expect(store.getState().progress.laboratorios[lab.id]).toMatchObject({
      aprobado: false,
      mejorNota: percent,
      intentos: 1,
    });
  });

  it('HU-08-CA2: cada error muestra el enunciado, mi respuesta, la correcta y la explicación', async () => {
    await finishExam(0);
    const items = within(screen.getByRole('region')).getAllByRole('listitem');
    expect(items).toHaveLength(TOTAL);
    for (const question of lab.examen.preguntas) {
      const item = items.find((element) => within(element).queryByText(question.enunciado) !== null);
      expect(item).toBeDefined();
      const correct = question.opciones.find((option) => option.id === question.correcta);
      expect(item).toHaveTextContent(`${resultado.repaso.respuestaCorrecta} ${correct?.texto ?? ''}`);
      expect(item).toHaveTextContent(question.explicacion);
    }
  });

  it('HU-08-CA3/CA6: «Intentar de nuevo» empieza otro intento y suma intentos', async () => {
    const { user, store, router } = await finishExam(0);
    await user.click(screen.getByRole('link', { name: resultado.botonReintentar }));
    expect(await screen.findByText(formatTemplate(examen.contador, { actual: 1, total: TOTAL }))).toBeInTheDocument();
    expect(router.state.location.pathname).toBe(EXAM_PATH);
    await answerExam(user, lab, TOTAL);
    await screen.findByText(resultado.aprobaste.titulo);
    expect(store.getState().progress.laboratorios[lab.id]).toMatchObject({ intentos: 2, mejorNota: 100, aprobado: true });
  });

  it('HU-08-CA7: ya aprobado y ahora peor: sigue aprobado y aclara la mejor nota', async () => {
    const { store } = await finishExam(0, {
      labState: { intentos: 1, mejorNota: 86, aprobado: true, aprobadoEn: '2026-11-19T10:00:00.000Z' },
    });
    expect(screen.getByText(resultado.noAprobaste.tituloYaAprobado)).toBeInTheDocument();
    expect(screen.queryByText(resultado.noAprobaste.titulo)).not.toBeInTheDocument();
    expect(screen.getByText(formatTemplate(resultado.mejorNotaSigue, { nota: 86 }))).toBeInTheDocument();
    expect(store.getState().progress.laboratorios[lab.id]).toMatchObject({
      aprobado: true,
      mejorNota: 86,
      intentos: 2,
      aprobadoEn: '2026-11-19T10:00:00.000Z',
    });
  });

  it('HU-08-CA7: ya aprobado y ahora aprueba con menos: aclara que sigue la mejor nota', async () => {
    await finishExam(REQUIRED, { labState: { intentos: 1, mejorNota: 100, aprobado: true } });
    expect(screen.getByText(resultado.aprobaste.titulo)).toBeInTheDocument();
    expect(screen.getByText(formatTemplate(resultado.mejorNotaSigue, { nota: 100 }))).toBeInTheDocument();
    expect(screen.queryByText(formatTemplate(resultado.aprobaste.mejorNota, { nota: 100 }))).toBeNull();
  });

  it('HU-08-CA8: sin intento en memoria vuelve a P4 con aviso; la nota aprobada se sigue viendo', async () => {
    const { store } = storeWithLabs({ [lab.id]: { intentos: 1, mejorNota: 83, aprobado: true } });
    const { router } = renderApp(RESULT_PATH, { progressStore: store });
    expect(await screen.findByText(resultado.noDisponible)).toBeInTheDocument();
    expect(router.state.location.pathname).toBe(LAB_PATH);
    expect(router.state.historyAction).toBe('REPLACE');
    expect(screen.getByText(formatTemplate(laboratorio.aprobado.texto, { nota: 83 }))).toBeInTheDocument();
  });

  it('resultado de un laboratorio inexistente → P8 variante laboratorio', async () => {
    renderApp('/laboratorios/no-existe/resultado');
    expect(
      await screen.findByRole('heading', { level: 1, name: interfaz.noEncontrada.laboratorio.titulo }),
    ).toBeInTheDocument();
  });

  it('HU-08-CA13: si el navegador no deja guardar, igual se ve el resultado y un aviso', async () => {
    const user = userEvent.setup();
    const { store, storage } = storeWithLabs({ [lab.id]: {} });
    renderApp(EXAM_PATH, { progressStore: store, random: seededRandom(3) });
    await screen.findByText(formatTemplate(examen.contador, { actual: 1, total: TOTAL }));
    storage.failOnWrite = true;
    await answerExam(user, lab, TOTAL);
    expect(await screen.findByText(resultado.noSePudoGuardar)).toBeInTheDocument();
    expect(screen.getByText(resultado.aprobaste.titulo)).toBeInTheDocument();
  });

  it('HU-08-CA11 / D-15: al aprobar el 3.º se felicita el nivel y el catálogo muestra 3 de 3 y «Activar»', async () => {
    const others = Object.fromEntries(
      labs.filter((item) => item.id !== lab.id && item.nivel === lab.nivel).map((item) => [item.id, { intentos: 1, mejorNota: 80, aprobado: true }]),
    );
    const { user } = await finishExam(TOTAL, { others });
    expect(screen.getByText(formatTemplate(resultado.nivelCompleto, { nivel: lab.nivel }))).toBeInTheDocument();
    // HU-09-CA1: junto a la felicitación, el acceso al certificado del nivel.
    expect(screen.getByRole('link', { name: resultado.botonCertificado })).toHaveAttribute(
      'href',
      `/niveles/${lab.nivel}/certificado`,
    );
    await user.click(screen.getByRole('link', { name: resultado.botonLaboratorios }));
    const levelLabs = labs.filter((item) => item.nivel === lab.nivel).length;
    expect(
      await screen.findByText(formatTemplate(catalogo.avance, { aprobados: levelLabs, total: levelLabs })),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: catalogo.nivelDisponible.botonActivar })).toHaveAttribute('href', '/planes');
  });

  it('HU-08-CA11: con 2 de 3 no hay felicitación de nivel y el Nivel 2 sigue bloqueado', async () => {
    const third = labs.find((item) => item.id !== lab.id && item.nivel === lab.nivel) as Lab;
    const { user } = await finishExam(TOTAL, { others: { [third.id]: { intentos: 1, mejorNota: 80, aprobado: true } } });
    expect(screen.queryByText(formatTemplate(resultado.nivelCompleto, { nivel: lab.nivel }))).toBeNull();
    expect(screen.queryByRole('link', { name: resultado.botonCertificado })).toBeNull();
    await user.click(screen.getByRole('link', { name: resultado.botonLaboratorios }));
    expect(await screen.findByText(formatTemplate(catalogo.avance, { aprobados: 2, total: 3 }))).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: catalogo.nivelDisponible.botonActivar })).toBeNull();
  });
});
