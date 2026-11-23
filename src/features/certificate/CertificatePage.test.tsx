// P7 — Nivel completado y certificado (HU-09, HU-10): formulario, vista previa, descarga y estados.
// jsPDF no se usa acá: la descarga se reemplaza por un doble que recibe el armado y el nombre de archivo.
import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import certificado from '@content/certificado.json';
import interfaz from '@content/interfaz.json';
import { formatTemplate } from '@/content/format.ts';
import { emptyProgress, PROGRESS_KEY, type CertificateRecord, type Progress } from '@/progress/progressSchema.ts';
import { createProgressStore } from '@/progress/progressStore.ts';
import { FakeStorage } from '@/test/fakeStorage.ts';
import { realContent, renderApp } from '@/test/renderApp.tsx';
import type { CertificateLayout } from './buildCertificateLayout.ts';
import { CODE_PATTERN } from './certificateCode.ts';
import { downloadCertificate } from './downloadCertificate.ts';
import { formatIssueDate } from './issueDate.ts';

vi.mock('./downloadCertificate.ts', () => ({ downloadCertificate: vi.fn(() => Promise.resolve()) }));
vi.mock('./pdfTools.ts', () => ({ preloadPdfTools: vi.fn(), loadPdfTools: vi.fn() }));

const download = vi.mocked(downloadCertificate);
const { formulario, pdf } = certificado;
const { comun, nivel, laboratorios: catalogo, noEncontrada } = interfaz;
const labs = (realContent().laboratorios ?? []).filter((lab) => lab.nivel === 1);
const PATH = '/niveles/1/certificado';
const ISSUED: CertificateRecord = {
  nombre: 'María',
  apellido: 'Pérez',
  codigo: 'EIA-N1-7K3M-Q9XD',
  emitidoEn: '2026-11-20T12:00:00.000Z',
};

beforeEach(() => {
  download.mockReset();
  download.mockResolvedValue(undefined);
});

function storeWith({ approved = labs.length, certificate }: { approved?: number; certificate?: CertificateRecord } = {}) {
  const progress: Progress = {
    ...emptyProgress(new Date('2026-11-20T12:00:00.000Z')),
    laboratorios: Object.fromEntries(
      labs.slice(0, approved).map((lab, index) => [
        lab.id,
        { videoVisto: true, intentos: 1, aprobado: true, mejorNota: 80 + index * 10 },
      ]),
    ),
    certificados: certificate === undefined ? {} : { '1': certificate },
  };
  const storage = new FakeStorage({ [PROGRESS_KEY]: JSON.stringify(progress) });
  return { storage, store: createProgressStore({ storage }) };
}

async function openCertificate(options: { approved?: number; certificate?: CertificateRecord } = {}) {
  const user = userEvent.setup();
  const { storage, store } = storeWith(options);
  const rendered = renderApp(PATH, { progressStore: store });
  await screen.findByRole('heading', { level: 1, name: formatTemplate(nivel.felicitacion.titulo, { nivel: 1 }) });
  return { ...rendered, user, storage, store };
}

const firstNameInput = () => screen.getByRole('textbox', { name: formulario.nombre.etiqueta });
const lastNameInput = () => screen.getByRole('textbox', { name: formulario.apellido.etiqueta });
const downloadButton = () => screen.getByRole('button', { name: formulario.botones.descargar });
const preview = () => screen.getByTestId('certificate-preview');
const previewTexts = () => [...preview().querySelectorAll('text')].map((node) => node.textContent);

/** Armado y nombre de archivo de la última descarga. */
function lastDownload(): { layout: CertificateLayout; fileName: string } {
  const call = download.mock.calls.at(-1);
  if (call === undefined) throw new Error('No hubo descarga.');
  return { layout: call[0], fileName: call[1] };
}

describe('P7 — Certificado: acceso', () => {
  it.each(['/niveles/99/certificado', '/niveles/abc/certificado', '/niveles/0/certificado'])(
    'HU-10-CA11: %s muestra la página no encontrada',
    async (path) => {
      renderApp(path);
      expect(await screen.findByRole('heading', { level: 1, name: noEncontrada.general.titulo })).toBeInTheDocument();
    },
  );

  it('HU-10-CA5: con el Nivel 1 incompleto lleva al catálogo con aviso y sin formulario', async () => {
    const { store } = storeWith({ approved: 2 });
    const { router } = renderApp(PATH, { progressStore: store });
    expect(await screen.findByRole('heading', { level: 1, name: catalogo.titulo })).toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/laboratorios');
    expect(screen.getByText(formatTemplate(nivel.avisoNoCompletado, { nivel: 1 }))).toBeInTheDocument();
    expect(screen.queryByRole('textbox')).toBeNull();
    expect(screen.queryByRole('button', { name: formulario.botones.descargar })).toBeNull();
  });

  it('HU-13-CA8: al entrar por dirección al certificado el foco va al título', async () => {
    await openCertificate();
    const heading = screen.getByRole('heading', { level: 1 });
    await waitFor(() => expect(heading).toHaveFocus());
  });

  it('HU-10-CA5: el Nivel 2 (sin laboratorios) también lleva al catálogo con aviso', async () => {
    const { store } = storeWith();
    renderApp('/niveles/2/certificado', { progressStore: store });
    expect(await screen.findByRole('heading', { level: 1, name: catalogo.titulo })).toBeInTheDocument();
    expect(screen.getByText(formatTemplate(nivel.avisoNoCompletado, { nivel: 2 }))).toBeInTheDocument();
  });

  it('HU-10-CA14: si falta el contenido del certificado se ve el error de contenido', async () => {
    const { store } = storeWith();
    renderApp(PATH, { progressStore: store, content: { certificado: null } });
    expect(
      await screen.findByRole('button', { name: interfaz.estado.errorContenido.botonReintentar }),
    ).toBeInTheDocument();
  });

  it('HU-09-CA4 / HU-10-CA10: un certificado emitido se puede volver a descargar aunque haya un laboratorio nuevo', async () => {
    const { store } = storeWith({ certificate: ISSUED });
    const extra = { ...labs[0]!, id: 'lab-04-prueba', orden: 4, titulo: 'Laboratorio de prueba' };
    renderApp(PATH, { progressStore: store, content: { laboratorios: [...(realContent().laboratorios ?? []), extra] } });
    expect(await screen.findByRole('button', { name: formulario.botones.descargarDeNuevo })).toBeInTheDocument();
    // El certificado lista los laboratorios aprobados, no el nuevo.
    expect(previewTexts().some((text) => text?.includes(extra.titulo))).toBe(false);
  });
});

describe('P7 — Certificado: primera descarga', () => {
  it('HU-09-CA1 / HU-10-CA15: felicitación con los laboratorios y su nota, título de pestaña y enlace de vuelta', async () => {
    await openCertificate();
    labs.forEach((lab, index) => {
      expect(screen.getByText(lab.titulo)).toBeInTheDocument();
      expect(
        screen.getByText(formatTemplate(nivel.felicitacion.notaLaboratorio, { nota: 80 + index * 10 })),
      ).toBeInTheDocument();
    });
    expect(screen.getByRole('link', { name: nivel.volver })).toHaveAttribute('href', '/laboratorios');
    expect(screen.getByRole('heading', { level: 2, name: formulario.titulo })).toBeInTheDocument();
    await waitFor(() => expect(document.title).toBe(formatTemplate(comun.tituloPagina.certificado, { nivel: 1 })));
  });

  it('HU-10-CA1/CA15: campos con etiqueta y autocomplete; vacío → botón no disponible con ayuda', async () => {
    await openCertificate();
    expect(firstNameInput()).toHaveAttribute('autocomplete', 'given-name');
    expect(lastNameInput()).toHaveAttribute('autocomplete', 'family-name');
    expect(firstNameInput()).toHaveAttribute('aria-required', 'true');
    const button = downloadButton();
    expect(button).toHaveAttribute('aria-disabled', 'true');
    expect(button).toHaveAccessibleDescription(formulario.ayudaDescargar);
    expect(screen.getByText(formulario.privacidad)).toBeInTheDocument();
  });

  it('HU-10-CA1: al tocar con campos vacíos muestra los errores, el resumen y enfoca el primero', async () => {
    const { user } = await openCertificate();
    await user.click(downloadButton());
    expect(screen.getByRole('alert')).toHaveTextContent(formulario.errores.resumen);
    expect(screen.getByText(formulario.errores.nombreVacio)).toBeInTheDocument();
    expect(screen.getByText(formulario.errores.apellidoVacio)).toBeInTheDocument();
    expect(firstNameInput()).toHaveFocus();
    expect(firstNameInput()).toHaveAttribute('aria-invalid', 'true');
    expect(download).not.toHaveBeenCalled();
  });

  it('HU-10-CA1: con solo el apellido vacío el foco va al apellido', async () => {
    const { user } = await openCertificate();
    await user.type(firstNameInput(), 'Ana');
    await user.click(downloadButton());
    expect(lastNameInput()).toHaveFocus();
    expect(screen.queryByText(formulario.errores.nombreVacio)).toBeNull();
    expect(download).not.toHaveBeenCalled();
  });

  it('HU-10-CA6: números o símbolos muestran el error y no descargan; solo espacios cuenta como vacío', async () => {
    const { user } = await openCertificate();
    await user.type(firstNameInput(), 'Ana3');
    expect(screen.getByText(formulario.errores.nombreCaracteres)).toBeInTheDocument();
    await user.type(lastNameInput(), '   ');
    await user.click(downloadButton());
    expect(screen.getByText(formulario.errores.apellidoVacio)).toBeInTheDocument();
    expect(download).not.toHaveBeenCalled();
  });

  it('HU-10-CA6: más de 40 letras muestra el error; con 40 justas avisa el límite', async () => {
    const { user } = await openCertificate();
    await user.type(firstNameInput(), 'a'.repeat(41));
    expect(screen.getByText(formulario.errores.nombreLargo)).toBeInTheDocument();
    await user.type(lastNameInput(), 'b'.repeat(40));
    expect(screen.getByText(formulario.limiteAlcanzado)).toBeInTheDocument();
  });

  it('HU-10-CA7: la vista previa se oculta a lectores, se actualiza al escribir y hay texto «Se va a incluir»', async () => {
    const { user } = await openCertificate();
    expect(preview()).toHaveAttribute('aria-hidden', 'true');
    expect(previewTexts()).toContain(formulario.vistaPrevia.nombreDeEjemplo);
    expect(previewTexts()).toContain(formatTemplate(pdf.fecha, { fecha: formatIssueDate(new Date()) }));
    // Antes de descargar todavía no hay código: se avisa que se asigna al descargar.
    expect(previewTexts()).toContain(formatTemplate(pdf.codigo, { codigo: formulario.vistaPrevia.codigoPendiente }));
    expect(screen.getByText(formatTemplate(formulario.vistaPrevia.seIncluye, { total: labs.length }))).toBeInTheDocument();
    await user.type(firstNameInput(), '  Ñandú ');
    await user.type(lastNameInput(), 'Peña Güemes');
    expect(previewTexts()).toContain('Ñandú Peña Güemes');
    labs.forEach((lab, index) => expect(previewTexts()).toContain(`${index + 1}. ${lab.titulo}`));
  });

  it('HU-10-CA2/CA3/CA8/CA9: descarga con nombre de archivo limpio, código nuevo, aviso de éxito y guardado', async () => {
    const { user, store } = await openCertificate();
    await user.type(firstNameInput(), ' María José ');
    await user.type(lastNameInput(), 'Pérez');
    await user.click(downloadButton());
    expect(await screen.findByText(formulario.estados.exito)).toBeInTheDocument();
    const { layout, fileName } = lastDownload();
    expect(fileName).toBe('Certificado-EnsenaIA-Nivel1-Maria-Jose-Perez.pdf');
    const saved = store.getState().progress.certificados['1'];
    expect(saved).toMatchObject({ nombre: 'María José', apellido: 'Pérez' });
    expect(saved?.codigo).toMatch(CODE_PATTERN);
    expect(saved?.codigo.startsWith('EIA-N1-')).toBe(true);
    const texts = layout.texts.map((item) => item.text);
    expect(texts).toContain('María José Pérez');
    expect(texts).toContain(formatTemplate(pdf.codigo, { codigo: saved!.codigo }));
    expect(texts).toContain(formatTemplate(pdf.fecha, { fecha: formatIssueDate(saved!.emitidoEn) }));
    expect(texts).toContain(comun.nombreApp);
    // Éxito con el código visible y «Descargar de nuevo».
    expect(screen.getByText(formatTemplate(formulario.estados.codigo, { codigo: saved!.codigo }))).toBeInTheDocument();
    expect(screen.getByRole('button', { name: formulario.botones.descargarDeNuevo })).toBeInTheDocument();
    // HU-10-CA7: la vista previa muestra lo mismo que el PDF (mismo armado).
    expect(previewTexts()).toEqual(texts);
  });

  it('HU-10-CA9: mientras se prepara el botón avisa «Preparando…» con aria-busy y los campos se bloquean', async () => {
    let finish: () => void = () => undefined;
    download.mockImplementation(() => new Promise<void>((resolve) => (finish = resolve)));
    const { user } = await openCertificate();
    await user.type(firstNameInput(), 'Ana');
    await user.type(lastNameInput(), 'Paz');
    await user.click(downloadButton());
    const busy = screen.getByRole('button', { name: formulario.estados.preparando });
    expect(busy).toHaveAttribute('aria-busy', 'true');
    expect(firstNameInput()).toHaveAttribute('readonly');
    await user.click(busy);
    expect(download).toHaveBeenCalledTimes(1);
    finish();
    expect(await screen.findByText(formulario.estados.exito)).toBeInTheDocument();
  });

  it('HU-10-CA9: si falla el PDF avisa, no guarda nada y «Probar de nuevo» reintenta', async () => {
    download.mockRejectedValueOnce(new Error('falla'));
    const { user, store } = await openCertificate();
    await user.type(firstNameInput(), 'Ana');
    await user.type(lastNameInput(), 'Paz');
    await user.click(downloadButton());
    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent(formulario.estados.error);
    expect(store.getState().progress.certificados).toEqual({});
    await user.click(within(alert).getByRole('button', { name: formulario.botones.reintentar }));
    expect(await screen.findByText(formulario.estados.exito)).toBeInTheDocument();
    expect(download).toHaveBeenCalledTimes(2);
    expect(store.getState().progress.certificados['1']).toMatchObject({ nombre: 'Ana', apellido: 'Paz' });
  });

  it('HU-10-CA9: si falla el guardado en el navegador igual descarga y avisa', async () => {
    const { user, storage } = await openCertificate();
    storage.failOnWrite = true;
    await user.type(firstNameInput(), 'Ana');
    await user.type(lastNameInput(), 'Paz');
    await user.click(downloadButton());
    expect(await screen.findByText(formulario.estados.noSeGuardo)).toBeInTheDocument();
    expect(download).toHaveBeenCalledTimes(1);
  });
});

describe('P7 — Certificado ya emitido', () => {
  it('HU-10-CA4: muestra los datos guardados y «Descargar de nuevo» da el mismo código y la misma fecha', async () => {
    const { user, store } = await openCertificate({ certificate: ISSUED });
    expect(screen.queryByRole('textbox')).toBeNull();
    expect(
      screen.getByText(formatTemplate(formulario.estados.yaEmitido, { nivel: 1, fecha: formatIssueDate(ISSUED.emitidoEn) })),
    ).toBeInTheDocument();
    expect(screen.getByText(formatTemplate(formulario.estados.codigo, { codigo: ISSUED.codigo }))).toBeInTheDocument();
    expect(previewTexts()).toContain('María Pérez');
    await user.click(screen.getByRole('button', { name: formulario.botones.descargarDeNuevo }));
    expect(await screen.findByText(formulario.estados.exito)).toBeInTheDocument();
    const texts = lastDownload().layout.texts.map((item) => item.text);
    expect(texts).toContain(formatTemplate(pdf.codigo, { codigo: ISSUED.codigo }));
    expect(texts).toContain(formatTemplate(pdf.fecha, { fecha: formatIssueDate(ISSUED.emitidoEn) }));
    expect(lastDownload().fileName).toBe('Certificado-EnsenaIA-Nivel1-Maria-Perez.pdf');
    expect(store.getState().progress.certificados['1']).toEqual(ISSUED);
  });

  it('HU-10-CA10: «Cambiar mi nombre» cambia el nombre y conserva código y fecha', async () => {
    const { user, store } = await openCertificate({ certificate: ISSUED });
    await user.click(screen.getByRole('button', { name: formulario.botones.cambiarNombre }));
    expect(firstNameInput()).toHaveValue(ISSUED.nombre);
    expect(lastNameInput()).toHaveValue(ISSUED.apellido);
    expect(screen.getByText(formulario.cambiarNombreAyuda)).toBeInTheDocument();
    await user.clear(firstNameInput());
    await user.type(firstNameInput(), 'Ana María');
    await user.click(downloadButton());
    expect(await screen.findByText(formulario.estados.exito)).toBeInTheDocument();
    expect(store.getState().progress.certificados['1']).toEqual({ ...ISSUED, nombre: 'Ana María' });
    expect(lastDownload().fileName).toBe('Certificado-EnsenaIA-Nivel1-Ana-Maria-Perez.pdf');
    expect(screen.queryByRole('textbox')).toBeNull();
  });

  it('HU-10-CA10: se puede cancelar el cambio sin tocar nada', async () => {
    const { user, store } = await openCertificate({ certificate: ISSUED });
    await user.click(screen.getByRole('button', { name: formulario.botones.cambiarNombre }));
    await user.clear(firstNameInput());
    await user.type(firstNameInput(), 'Otro');
    await user.click(screen.getByRole('button', { name: formulario.botones.cancelarCambio }));
    expect(screen.queryByRole('textbox')).toBeNull();
    expect(previewTexts()).toContain('María Pérez');
    expect(store.getState().progress.certificados['1']).toEqual(ISSUED);
    expect(download).not.toHaveBeenCalled();
  });
});

describe('P7 — Vista previa: nota y «Ver más grande» (ux.md §9.1.2)', () => {
  const zoomButton = () => screen.getByRole('button', { name: formulario.vistaPrevia.verMasGrande });

  it('muestra la nota de vista reducida (oculta a lectores, como la hoja) y el botón «Ver más grande»', async () => {
    await openCertificate();
    expect(screen.getByText(formulario.vistaPrevia.notaReducida)).toHaveAttribute('aria-hidden', 'true');
    expect(zoomButton()).toBeInTheDocument();
    // D-20 a: la lista «Se va a incluir» sigue visible y la hoja sigue oculta.
    expect(screen.getByText(formatTemplate(formulario.vistaPrevia.seIncluye, { total: labs.length }))).toBeVisible();
    expect(preview()).toHaveAttribute('aria-hidden', 'true');
  });

  it('abre un diálogo modal con título, «Se va a incluir» como descripción y foco en «Cerrar»', async () => {
    const { user } = await openCertificate();
    await user.type(firstNameInput(), 'Ana');
    await user.type(lastNameInput(), 'Paz');
    await user.click(zoomButton());
    const dialog = screen.getByRole('dialog', { name: formulario.vistaPrevia.ampliadaEtiqueta });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveAccessibleDescription(formatTemplate(formulario.vistaPrevia.seIncluye, { total: labs.length }));
    expect(within(dialog).getByRole('button', { name: formulario.vistaPrevia.cerrar })).toHaveFocus();
    const area = within(dialog).getByRole('region', { name: formulario.vistaPrevia.ampliadaEtiqueta });
    expect(area).toHaveAttribute('tabindex', '0');
    // La hoja ampliada es la misma vista previa (oculta a lectores), con el nombre escrito.
    const zoomed = within(dialog).getByTestId('certificate-preview-zoomed');
    expect(zoomed).toHaveAttribute('aria-hidden', 'true');
    expect([...zoomed.querySelectorAll('text')].map((node) => node.textContent)).toContain('Ana Paz');
  });

  it('HU-13-CA13: título y «Se va a incluir» solo para lectores; «Cerrar» en el pie, después de la hoja', async () => {
    const { user } = await openCertificate();
    await user.click(zoomButton());
    const dialog = screen.getByRole('dialog', { name: formulario.vistaPrevia.ampliadaEtiqueta });
    // Siguen en el árbol de accesibilidad (nombre y descripción del diálogo), ocultos a la vista.
    const title = within(dialog).getByRole('heading', { level: 2, name: formulario.vistaPrevia.ampliadaEtiqueta });
    expect(title).toHaveClass('visually-hidden');
    const description = within(dialog).getByText(formatTemplate(formulario.vistaPrevia.seIncluye, { total: labs.length }));
    expect(description).toHaveClass('visually-hidden');
    // Orden: hoja y después el pie con «Cerrar» (abajo; a la derecha lo verifica el E2E).
    const area = within(dialog).getByRole('region');
    const close = within(dialog).getByRole('button', { name: formulario.vistaPrevia.cerrar });
    expect(area.compareDocumentPosition(close) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(close.parentElement).not.toBe(dialog);
    expect(close).toHaveFocus();
  });

  it('A-5: con la vista ampliada abierta la página no se desplaza; al cerrar se restaura', async () => {
    const { user } = await openCertificate();
    expect(document.body.style.overflow).toBe('');
    await user.click(zoomButton());
    expect(document.body.style.overflow).toBe('hidden');
    await user.keyboard('{Escape}');
    expect(document.body.style.overflow).toBe('');
  });

  it('el foco queda atrapado entre «Cerrar» y el área con desplazamiento', async () => {
    const { user } = await openCertificate();
    await user.click(zoomButton());
    const dialog = screen.getByRole('dialog');
    const close = within(dialog).getByRole('button', { name: formulario.vistaPrevia.cerrar });
    const area = within(dialog).getByRole('region');
    await user.tab();
    expect(area).toHaveFocus();
    await user.tab();
    expect(close).toHaveFocus();
    await user.tab({ shift: true });
    expect(area).toHaveFocus();
  });

  it('«Cerrar» cierra el diálogo y devuelve el foco a «Ver más grande»', async () => {
    const { user } = await openCertificate();
    await user.click(zoomButton());
    await user.click(screen.getByRole('button', { name: formulario.vistaPrevia.cerrar }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(zoomButton()).toHaveFocus();
  });

  it('Esc cierra el diálogo y devuelve el foco a «Ver más grande»', async () => {
    const { user } = await openCertificate();
    await user.click(zoomButton());
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(zoomButton()).toHaveFocus();
  });

  it('D-22 d: «Ver más grande» también en escritorio (1280 px)', async () => {
    const previousWidth = window.innerWidth;
    window.innerWidth = 1280;
    try {
      await openCertificate();
      expect(zoomButton()).toBeVisible();
      // jsdom no aplica media queries: que el CSS no lo oculte en ≥ 1024 px lo verifica el E2E (certificado.spec.ts).
    } finally {
      window.innerWidth = previousWidth;
    }
  });

  it('D-22 a: doble clic sobre la vista previa abre la vista ampliada', async () => {
    await openCertificate();
    fireEvent.doubleClick(preview());
    const dialog = screen.getByRole('dialog', { name: formulario.vistaPrevia.ampliadaEtiqueta });
    expect(within(dialog).getByRole('button', { name: formulario.vistaPrevia.cerrar })).toHaveFocus();
    // La hoja sigue oculta a lectores (D-20 a).
    expect(preview()).toHaveAttribute('aria-hidden', 'true');
  });

  it('D-22 c: doble clic sobre la hoja ampliada cierra y el foco vuelve a «Ver más grande»', async () => {
    await openCertificate();
    fireEvent.doubleClick(preview());
    fireEvent.doubleClick(within(screen.getByRole('dialog')).getByTestId('certificate-preview-zoomed'));
    expect(screen.queryByRole('dialog')).toBeNull();
    // Abierto con doble clic no había nada enfocado: igual el foco vuelve al botón.
    expect(zoomButton()).toHaveFocus();
  });

  it('D-22 c: abierto con doble clic, Esc cierra y el foco vuelve a «Ver más grande»', async () => {
    const { user } = await openCertificate();
    await user.dblClick(preview());
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(zoomButton()).toHaveFocus();
  });

  it('D-22 c: abierto con el botón, doble clic sobre la hoja ampliada cierra y devuelve el foco', async () => {
    const { user } = await openCertificate();
    await user.click(zoomButton());
    await user.dblClick(within(screen.getByRole('dialog')).getByTestId('certificate-preview-zoomed'));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(zoomButton()).toHaveFocus();
  });

  it('con el certificado emitido la vista ampliada muestra el código real', async () => {
    const { user } = await openCertificate({ certificate: ISSUED });
    await user.click(zoomButton());
    const zoomed = within(screen.getByRole('dialog')).getByTestId('certificate-preview-zoomed');
    expect([...zoomed.querySelectorAll('text')].map((node) => node.textContent)).toContain(
      formatTemplate(pdf.codigo, { codigo: ISSUED.codigo }),
    );
  });
});
