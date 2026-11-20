// BUG-S2-05: `iniciar_app.bat` debe tener fin de línea CRLF en todas sus líneas (con LF, cmd.exe lo interpreta mal).
// @vitest-environment node
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

const read = (relative: string): Buffer => readFileSync(fileURLToPath(new URL(relative, import.meta.url)));

describe('iniciar_app.bat', () => {
  const bytes = read('../iniciar_app.bat');

  it('todas sus líneas terminan en CRLF (ningún LF suelto)', () => {
    let looseLf = 0;
    let lf = 0;
    for (let i = 0; i < bytes.length; i++) {
      if (bytes[i] === 0x0a) {
        lf++;
        if (i === 0 || bytes[i - 1] !== 0x0d) looseLf++;
      }
    }
    expect(lf).toBeGreaterThan(0);
    expect(looseLf, 'saltos de línea LF sin CR').toBe(0);
  });

  it('no tiene CR sueltos (sin LF a continuación)', () => {
    let looseCr = 0;
    for (let i = 0; i < bytes.length; i++) {
      if (bytes[i] === 0x0d && bytes[i + 1] !== 0x0a) looseCr++;
    }
    expect(looseCr).toBe(0);
  });

  it('`.gitattributes` fuerza CRLF para los .bat', () => {
    expect(read('../.gitattributes').toString('utf-8')).toMatch(/^\*\.bat\s+text\s+eol=crlf/m);
  });
});
