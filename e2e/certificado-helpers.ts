// Utilidades de los E2E del certificado (Sprint 4). Los textos salen de content/ (no se copian a mano).
/* eslint-disable @typescript-eslint/no-explicit-any */
import { mkdirSync, readFileSync } from 'node:fs';
import type { Locator, Page } from '@playwright/test';
import { expect, fmt, interfaz, labs, niveles, seedProgress } from './helpers';
import { pdfTextLines } from './pdf-text';

export const CERT = JSON.parse(readFileSync('content/certificado.json', 'utf-8')) as any;
export const F = CERT.formulario;
export const PDF = CERT.pdf;
export const L = interfaz.laboratorios;
export const N = interfaz.nivel;
export const CODE_RE = /^EIA-N1-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}$/;
export const CERT_PATH = '/niveles/1/certificado';

export const level1 = (page: Page): Locator => page.getByRole('region', { name: niveles.niveles[0].titulo });
export const nameField = (page: Page): Locator => page.getByLabel(F.nombre.etiqueta, { exact: true });
export const lastNameField = (page: Page): Locator => page.getByLabel(F.apellido.etiqueta, { exact: true });
export const downloadButton = (page: Page): Locator => page.getByRole('button', { name: F.botones.descargar, exact: true });
export const downloadAgain = (page: Page): Locator => page.getByRole('button', { name: F.botones.descargarDeNuevo, exact: true });
export const changeName = (page: Page): Locator => page.getByRole('button', { name: F.botones.cambiarNombre, exact: true });
export const cancelChange = (page: Page): Locator => page.getByRole('button', { name: F.botones.cancelarCambio, exact: true });
export const zoomButton = (page: Page): Locator => page.getByRole('button', { name: F.vistaPrevia.verMasGrande, exact: true });
export const preview = (page: Page): Locator => page.getByTestId('certificate-preview');
export const getCertificateLink = (page: Page): Locator => page.getByRole('link', { name: L.botonCertificado, exact: true });
export const viewCertificateLink = (page: Page): Locator => page.getByRole('link', { name: L.botonVerCertificado, exact: true });

/** Los 3 laboratorios aprobados (nivel 1 completado). */
export const allApproved = (): { id: string; aprobado: boolean; nota: number }[] =>
  labs.map((lab, i) => ({ id: lab.id, aprobado: true, nota: 80 + i * 5 }));

export async function seedCompleted(page: Page): Promise<void> {
  await seedProgress(page, allApproved());
}

export interface SeedCertificate {
  nombre: string;
  apellido: string;
  codigo: string;
  emitidoEn: string;
}

/** Nivel 1 completado y certificado ya emitido (como si se hubiera descargado antes). */
export async function seedIssued(page: Page, cert: SeedCertificate, approved = allApproved()): Promise<void> {
  await seedProgress(page, approved);
  await page.evaluate((c) => {
    const data = JSON.parse(localStorage.getItem('ensenaia.progreso') ?? '{}');
    data.certificados = { '1': c };
    localStorage.setItem('ensenaia.progreso', JSON.stringify(data));
  }, cert);
}

export async function savedCertificates(page: Page): Promise<Record<string, any>> {
  const text = await page.evaluate(() => localStorage.getItem('ensenaia.progreso'));
  return text === null ? {} : (JSON.parse(text).certificados ?? {});
}

export interface DownloadedPdf {
  fileName: string;
  buffer: Buffer;
  lines: string[];
  path: string;
}

let counter = 0;

/** Toca `trigger`, espera la descarga y devuelve el PDF leído (nombre de archivo, texto). */
export async function downloadPdf(page: Page, trigger: Locator, saveAs?: string): Promise<DownloadedPdf> {
  const [download] = await Promise.all([page.waitForEvent('download'), trigger.click()]);
  mkdirSync('test-results/pdfs', { recursive: true });
  const path = saveAs ?? `test-results/pdfs/cert-${Date.now()}-${counter++}.pdf`;
  await download.saveAs(path);
  const buffer = readFileSync(path);
  return { fileName: download.suggestedFilename(), buffer, lines: pdfTextLines(buffer), path };
}

/** Fecha en palabras como la arma la app (es-AR, `dateStyle: long`). */
export const longDate = (value: Date | string): string =>
  new Intl.DateTimeFormat('es-AR', { dateStyle: 'long' }).format(typeof value === 'string' ? new Date(value) : value);

export const pdfDate = (date: string): string => fmt(PDF.fecha, { fecha: date });
export const pdfCode = (code: string): string => fmt(PDF.codigo, { codigo: code });

/** Escribe nombre y apellido en el formulario. */
export async function fillNames(page: Page, first: string, last: string): Promise<void> {
  await nameField(page).fill(first);
  await lastNameField(page).fill(last);
}

export async function noOverflow(page: Page): Promise<void> {
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
}
