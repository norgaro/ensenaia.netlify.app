// El validador por consola acepta el contenido real y rechaza uno roto con mensajes en español.
// @vitest-environment node
import { execFileSync } from 'node:child_process';
import { cpSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';

const script = fileURLToPath(new URL('./validate-content.ts', import.meta.url));
const contentDir = fileURLToPath(new URL('../content/', import.meta.url));
const tempDirs: string[] = [];

function run(folder?: string): { code: number; output: string } {
  try {
    const output = execFileSync(process.execPath, folder ? [script, folder] : [script], {
      encoding: 'utf8',
      stdio: 'pipe',
    });
    return { code: 0, output };
  } catch (error) {
    const failure = error as { status: number; stdout: string; stderr: string };
    return { code: failure.status, output: `${failure.stdout}${failure.stderr}` };
  }
}

function brokenCopy(): string {
  const dir = mkdtempSync(join(tmpdir(), 'ensenaia-contenido-'));
  tempDirs.push(dir);
  for (const file of ['interfaz.json', 'bienvenida.json', 'introduccion.json']) {
    cpSync(join(contentDir, file), join(dir, file));
  }
  return dir;
}

afterAll(() => {
  for (const dir of tempDirs) rmSync(dir, { recursive: true, force: true });
});

describe('npm run validate:content', () => {
  it('acepta el contenido real', () => {
    const result = run();
    expect(result.code).toBe(0);
    expect(result.output).toMatch(/Contenido válido/);
  });

  it('rechaza un JSON mal escrito y explica qué corregir', () => {
    const dir = brokenCopy();
    writeFileSync(join(dir, 'bienvenida.json'), '{ "titulo": "Hola", }');
    const result = run(dir);
    expect(result.code).toBe(1);
    expect(result.output).toMatch(/bienvenida\.json: no es un JSON válido/);
  });

  it('rechaza un contenido que no cumple el esquema e indica la ubicación', () => {
    const dir = brokenCopy();
    writeFileSync(
      join(dir, 'introduccion.json'),
      JSON.stringify({ rotulo: 'Introducción', contador: 'Sección {actual}' }),
    );
    const result = run(dir);
    expect(result.code).toBe(1);
    expect(result.output).toContain('introduccion.json › contador: falta la variable {total}');
    expect(result.output).toMatch(/La app no se compila/);
  });
});
