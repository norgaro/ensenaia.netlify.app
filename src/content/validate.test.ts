import { describe, expect, it } from 'vitest';
import { bundledContent, loadContent } from './loadContent.ts';
import { formatIssue, formatPath, validateContent } from './validate.ts';

describe('formatPath y formatIssue', () => {
  it('arma la ruta legible de un error', () => {
    expect(formatPath(['secciones', 2, 'cuerpo', 0, 'texto'])).toBe('secciones[2].cuerpo[0].texto');
    expect(formatPath([])).toBe('');
  });

  it('muestra archivo › ubicación: mensaje', () => {
    expect(formatIssue({ file: 'a.json', path: 'x.y', message: 'corregir' })).toBe('a.json › x.y: corregir');
    expect(formatIssue({ file: 'a.json', path: '', message: 'corregir' })).toBe('a.json: corregir');
  });
});

describe('validateContent / loadContent', () => {
  it('carga el contenido empaquetado sin errores', () => {
    const content = loadContent();
    expect(content.issues).toEqual([]);
    expect(content.interfaz?.comun.nombreApp).toBe((bundledContent.interfaz as { comun: { nombreApp: string } }).comun.nombreApp);
  });

  it('un archivo inválido queda en null sin afectar a los demás', () => {
    const content = validateContent({ ...bundledContent, bienvenida: { titulo: 'solo esto' } });
    expect(content.bienvenida).toBeNull();
    expect(content.interfaz).not.toBeNull();
    expect(content.introduccion).not.toBeNull();
    expect(content.issues.every((issue) => issue.file === 'bienvenida.json')).toBe(true);
    expect(content.issues.length).toBeGreaterThan(0);
  });
});
