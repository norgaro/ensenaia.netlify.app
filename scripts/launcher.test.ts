// Sprint 5 (HU-19): comprobaciones estáticas del lanzador de Windows (carpeta launcher/).
// PowerShell 5.1 necesita BOM UTF-8 para leer bien ñ y tildes, y Windows espera CRLF en .bat/.ps1/.vbs.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = process.cwd();
const launcherDir = join(root, 'launcher');
const bytes = (path: string): Buffer => readFileSync(path);

const scriptFiles = [
  ...readdirSync(launcherDir).filter((f) => /\.(ps1|vbs)$/.test(f)).map((f) => join(launcherDir, f)),
  join(root, 'crear_acceso_directo.bat'),
];

function hasOnlyCrlf(buffer: Buffer): boolean {
  for (let i = 0; i < buffer.length; i++) {
    if (buffer[i] === 0x0a && buffer[i - 1] !== 0x0d) return false; // LF suelto
    if (buffer[i] === 0x0d && buffer[i + 1] !== 0x0a) return false; // CR suelto
  }
  return true;
}

describe('HU-19 archivos del lanzador', () => {
  it('existen los archivos esperados', () => {
    for (const f of ['abrir_ensenaia.vbs', 'lanzador.ps1', 'textos.json', 'ensenaia.ico', 'crear_acceso_directo.ps1']) {
      expect(existsSync(join(launcherDir, f)), f).toBe(true);
    }
    expect(existsSync(join(root, 'crear_acceso_directo.bat'))).toBe(true);
    expect(existsSync(join(root, 'iniciar_app.bat'))).toBe(true);
  });

  it.each(scriptFiles.map((p) => [p.replace(root, '')]))('%s usa finales de línea CRLF (sin LF sueltos)', (rel) => {
    expect(hasOnlyCrlf(bytes(join(root, rel)))).toBe(true);
  });

  it('los .ps1 llevan BOM UTF-8 (si no, PowerShell 5.1 rompe los acentos)', () => {
    for (const f of scriptFiles.filter((p) => p.endsWith('.ps1'))) {
      const head = bytes(f).subarray(0, 3);
      expect([...head], f).toEqual([0xef, 0xbb, 0xbf]);
    }
  });

  it('el .vbs es solo ASCII (la ruta con ñ se calcula al ejecutar)', () => {
    const data = bytes(join(launcherDir, 'abrir_ensenaia.vbs'));
    expect(data.every((b) => b < 0x80)).toBe(true);
  });

  it('el .vbs lanza PowerShell con la ventana oculta (estilo 0), sin permisos de administrador', () => {
    const text = readFileSync(join(launcherDir, 'abrir_ensenaia.vbs'), 'latin1');
    expect(text).toMatch(/-WindowStyle Hidden/);
    expect(text).toMatch(/,\s*0\s*,\s*False/);
    expect(text).not.toMatch(/runas|RunAs|Verb/i);
  });

  it('el lanzador usa el puerto fijo 4173 y no abre oyentes en todas las interfaces', () => {
    const ps1 = readFileSync(join(launcherDir, 'lanzador.ps1'), 'utf-8');
    expect(ps1).toMatch(/\$Puerto = 4173/);
    expect(ps1).not.toMatch(/0\.0\.0\.0|--host/);
    expect(ps1).not.toMatch(/RunAs|-Verb/i);
  });

  it('el .ico es un ícono válido con 6 tamaños (16, 24, 32, 48, 64 y 256)', () => {
    const ico = bytes(join(launcherDir, 'ensenaia.ico'));
    expect(ico.readUInt16LE(0)).toBe(0);
    expect(ico.readUInt16LE(2)).toBe(1);
    const count = ico.readUInt16LE(4);
    const sizes = Array.from({ length: count }, (_, i) => ico[6 + i * 16] || 256).sort((a, b) => a - b);
    expect(sizes).toEqual([16, 24, 32, 48, 64, 256]);
  });
});

describe('HU-19 textos.json', () => {
  const raw = bytes(join(launcherDir, 'textos.json'));
  const parsed = JSON.parse(raw.toString('utf-8')) as Record<string, string>;

  // Claves y textos del borrador de la Contenidista: filas de tabla «| `clave` | texto | ...».
  const draft = readFileSync(join(root, 'content', 'borradores', 'sprint-05-lanzador.md'), 'utf-8');
  const fromDraft = new Map<string, string>();
  for (const line of draft.split(/\r?\n/)) {
    const m = /^\|\s*`(launcher\.[\w.]+)`\s*\|\s*(.*?)\s*(?:\|[^|]*)?\|\s*$/.exec(line);
    if (m) fromDraft.set(m[1]!, m[2]!);
  }

  it('es JSON UTF-8 válido, sin BOM, y conserva ñ, tildes, ¿ y …', () => {
    expect([...raw.subarray(0, 3)]).not.toEqual([0xef, 0xbb, 0xbf]);
    expect(raw.toString('utf-8')).not.toContain('�');
    expect(parsed['launcher.shortcut.name']).toBe('EnseñaIA');
    expect(parsed['launcher.preparing.heading']).toBe('Preparando EnseñaIA…');
    expect(parsed['launcher.error.nodeMissing.action']).toContain('¿');
  });

  it('tiene todas las claves del borrador (y ninguna de más) y todos los valores son texto', () => {
    expect(fromDraft.size).toBeGreaterThanOrEqual(30);
    expect(Object.keys(parsed).sort()).toEqual([...fromDraft.keys()].sort());
    for (const [key, value] of Object.entries(parsed)) {
      expect(typeof value, key).toBe('string');
      expect(value.trim().length, key).toBeGreaterThan(0);
    }
  });

  it('los textos coinciden con los del borrador (todas las claves)', () => {
    for (const [key, text] of fromDraft) expect(parsed[key], key).toBe(text);
  });

  it('el lanzador solo pide claves que existen en textos.json', () => {
    const ps1 = readFileSync(join(launcherDir, 'lanzador.ps1'), 'utf-8');
    const used = new Set<string>();
    for (const m of ps1.matchAll(/Texto '(launcher\.[\w.]+)'/g)) used.add(m[1]!);
    for (const m of ps1.matchAll(/Texto "\$base\.(\w+)"/g)) {
      for (const caso of ['nodeMissing', 'noInternet', 'setupFailed', 'portBusy', 'startFailed']) used.add(`launcher.error.${caso}.${m[1]}`);
    }
    expect(used.size).toBeGreaterThan(10);
    for (const key of used) expect(parsed[key], key).toBeDefined();
  });

  it('los avisos no tienen términos técnicos de consola (npm, puerto, localhost, error de código)', () => {
    for (const [key, value] of Object.entries(parsed).filter(([k]) => k.startsWith('launcher.error.'))) {
      expect(value, key).not.toMatch(/npm|localhost|\bpuerto\b|ECONN|exit code|stack/i);
    }
  });
});
