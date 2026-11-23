// El validador por consola acepta el contenido real y rechaza uno roto con mensajes en español.
// @vitest-environment node
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, describe, expect, it } from 'vitest';

const script = fileURLToPath(new URL('./validate-content.ts', import.meta.url));
const contentDir = fileURLToPath(new URL('../content/', import.meta.url));
const tempDirs: string[] = [];

function run(folder?: string): { code: number; output: string } {
  // spawnSync junta stdout y stderr también cuando termina bien (los avisos salen por stderr).
  const result = spawnSync(process.execPath, folder ? [script, folder] : [script], { encoding: 'utf8' });
  return { code: result.status ?? 1, output: `${result.stdout}${result.stderr}` };
}

function brokenCopy(): string {
  const dir = mkdtempSync(join(tmpdir(), 'ensenaia-contenido-'));
  tempDirs.push(dir);
  // Todos los JSON fijos de content/ (así no queda afuera ninguno que se agregue, como certificado.json).
  for (const file of readdirSync(contentDir).filter((name) => name.endsWith('.json'))) {
    cpSync(join(contentDir, file), join(dir, file));
  }
  cpSync(join(contentDir, 'laboratorios'), join(dir, 'laboratorios'), { recursive: true });
  return dir;
}

afterAll(() => {
  for (const dir of tempDirs) rmSync(dir, { recursive: true, force: true });
});

describe('npm run validate:content', () => {
  it('acepta el contenido real', () => {
    const result = run();
    expect(result.code).toBe(0);
    expect(result.output).toMatch(/Contenido válido: 8 archivos revisados \(3 laboratorios\)/);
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

  it('rechaza un laboratorio con la respuesta correcta inexistente (HU-12-CA3)', () => {
    const dir = brokenCopy();
    const file = join(dir, 'laboratorios', 'lab-02-animar-imagen-con-ia.json');
    const lab = JSON.parse(readFileSync(file, 'utf8')) as { examen: { preguntas: { correcta: string }[] } };
    lab.examen.preguntas[2]!.correcta = 'z';
    writeFileSync(file, JSON.stringify(lab));
    const result = run(dir);
    expect(result.code).toBe(1);
    expect(result.output).toContain(
      'laboratorios/lab-02-animar-imagen-con-ia.json › examen.preguntas[2].correcta: "z" no es ninguna de las opciones',
    );
  });

  it('un laboratorio de más es válido pero da un aviso (D-02)', () => {
    const dir = brokenCopy();
    const lab = JSON.parse(readFileSync(join(dir, 'laboratorios', 'lab-01-editar-foto-con-ia.json'), 'utf8')) as {
      id: string;
      orden: number;
    };
    lab.id = 'lab-04-prueba';
    lab.orden = 4;
    writeFileSync(join(dir, 'laboratorios', 'lab-04-prueba.json'), JSON.stringify(lab));
    const result = run(dir);
    expect(result.code).toBe(0);
    expect(result.output).toContain('Aviso: laboratorios: el Nivel 1 tiene 4 laboratorio(s)');
  });
});
