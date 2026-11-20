// Estados derivados: estado de laboratorio, avance y niveles (arquitectura §6.2).
import { describe, expect, it } from 'vitest';
import type { Lab } from '@/content/schemas.ts';
import { realContent } from '@/test/renderApp.tsx';
import { emptyProgress, type Progress } from './progressSchema.ts';
import { isLevelCompleted, isVideoWatched, levelAccess, labStatus, labsOfLevel, levelProgress } from './selectors.ts';

const labs = realContent().laboratorios ?? [];
const [lab1, lab2, lab3] = labs as [Lab, Lab, Lab];
const NOW = new Date('2026-11-20T12:00:00.000Z');

function withLabs(laboratorios: Progress['laboratorios']): Progress {
  return { ...emptyProgress(NOW), laboratorios };
}

describe('labStatus', () => {
  it('No iniciado → Video visto → Aprobado', () => {
    expect(labStatus(emptyProgress(NOW), lab1.id)).toBe('noIniciado');
    expect(labStatus(withLabs({ [lab1.id]: { videoVisto: false, intentos: 0, aprobado: false } }), lab1.id)).toBe(
      'noIniciado',
    );
    expect(labStatus(withLabs({ [lab1.id]: { videoVisto: true, intentos: 0, aprobado: false } }), lab1.id)).toBe(
      'videoVisto',
    );
    expect(labStatus(withLabs({ [lab1.id]: { videoVisto: true, intentos: 1, aprobado: true } }), lab1.id)).toBe(
      'aprobado',
    );
  });

  it('isVideoWatched es verdadero para visto y aprobado', () => {
    expect(isVideoWatched(withLabs({ [lab1.id]: { videoVisto: true, intentos: 0, aprobado: false } }), lab1.id)).toBe(true);
    expect(isVideoWatched(emptyProgress(NOW), lab1.id)).toBe(false);
  });
});

describe('avance y niveles', () => {
  it('HU-06-CA2: «0 de 3» con progreso vacío y cuenta aprobados, no vistos', () => {
    expect(levelProgress(emptyProgress(NOW), labs, 1)).toEqual({ approved: 0, total: 3 });
    const progress = withLabs({
      [lab1.id]: { videoVisto: true, intentos: 1, aprobado: true },
      [lab2.id]: { videoVisto: true, intentos: 0, aprobado: false },
    });
    expect(levelProgress(progress, labs, 1)).toEqual({ approved: 1, total: 3 });
  });

  it('HU-06-CA7: ignora laboratorios guardados que ya no existen', () => {
    const progress = withLabs({ 'lab-viejo': { videoVisto: true, intentos: 1, aprobado: true } });
    expect(levelProgress(progress, labs, 1)).toEqual({ approved: 0, total: 3 });
  });

  it('nivel completado y acceso al siguiente (D-15)', () => {
    const all = withLabs(
      Object.fromEntries([lab1, lab2, lab3].map((lab) => [lab.id, { videoVisto: true, intentos: 1, aprobado: true }])),
    );
    expect(isLevelCompleted(emptyProgress(NOW), labs, 1)).toBe(false);
    expect(isLevelCompleted(all, labs, 1)).toBe(true);
    expect(isLevelCompleted(all, labs, 2)).toBe(false);
    expect(levelAccess(emptyProgress(NOW), labs, 1)).toBe('unlocked');
    // Nivel 1 incompleto: el 2 sigue bloqueado.
    expect(levelAccess(emptyProgress(NOW), labs, 2)).toBe('locked');
    // Nivel 1 completo y el 2 sin laboratorios: se ofrece «Activar».
    expect(levelAccess(all, labs, 2)).toBe('available');
    // El 3 depende del 2, que no está completado.
    expect(levelAccess(all, labs, 3)).toBe('locked');
    // Si el Nivel 2 tuviera laboratorios, se desbloquea normalmente.
    const level2Lab: Lab = { ...lab1, id: 'lab-n2', nivel: 2, orden: 1 };
    expect(levelAccess(all, [...labs, level2Lab], 2)).toBe('unlocked');
    expect(levelAccess(emptyProgress(NOW), [...labs, level2Lab], 2)).toBe('locked');
  });

  it('labsOfLevel ordena por orden', () => {
    expect(labsOfLevel([lab3, lab1, lab2], 1).map((lab) => lab.orden)).toEqual([1, 2, 3]);
  });
});
