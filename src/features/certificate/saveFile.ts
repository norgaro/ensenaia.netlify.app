// Descarga un archivo generado en el navegador (enlace temporal con `download`).

export function saveBlob(blob: Blob, fileName: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.rel = 'noopener';
  document.body.append(link);
  link.click();
  link.remove();
  // Se libera después: algunos navegadores leen el enlace tras el clic.
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
