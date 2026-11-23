// Almacén del progreso: guardado, datos dañados, modo en memoria, reinicio y otras pestañas (HU-06).
import { describe, expect, it, vi } from 'vitest';
import { FakeStorage } from '@/test/fakeStorage.ts';
import { migrateProgress, type Migration } from './migrations.ts';
import { emptyProgress, PROGRESS_BACKUP_KEY, PROGRESS_KEY, type Progress } from './progressSchema.ts';
import { createProgressStore, getBrowserStorage } from './progressStore.ts';

const NOW = new Date('2026-11-20T12:00:00.000Z');
const now = () => NOW;

function saved(storage: FakeStorage): Progress {
  return JSON.parse(storage.items.get(PROGRESS_KEY) ?? 'null') as Progress;
}

describe('createProgressStore', () => {
  it('sin nada guardado empieza con el progreso vacío v1', () => {
    const store = createProgressStore({ storage: new FakeStorage(), now });
    expect(store.getState()).toEqual({
      progress: emptyProgress(NOW),
      persistence: 'local',
      damaged: false,
      saveFailed: false,
    });
  });

  it('HU-06-CA1: marcar visto guarda en ensenaia.progreso y se recupera al reabrir', () => {
    const storage = new FakeStorage();
    createProgressStore({ storage, now }).markVideoWatched('lab-01-editar-foto-con-ia', 'reproductor');
    expect(saved(storage).laboratorios['lab-01-editar-foto-con-ia']).toEqual({
      videoVisto: true,
      videoVistoOrigen: 'reproductor',
      videoVistoEn: NOW.toISOString(),
      intentos: 0,
      aprobado: false,
    });
    const reopened = createProgressStore({ storage, now });
    expect(reopened.getState().progress.laboratorios['lab-01-editar-foto-con-ia']?.videoVisto).toBe(true);
  });

  it('«Ya lo vi» guarda el origen manual (D-10)', () => {
    const storage = new FakeStorage();
    createProgressStore({ storage, now }).markVideoWatched('lab-02-animar-imagen-con-ia', 'manual');
    expect(saved(storage).laboratorios['lab-02-animar-imagen-con-ia']?.videoVistoOrigen).toBe('manual');
  });

  it('HU-06-CA8: marcar visto es idempotente y no pisa «Aprobado»', () => {
    const approved: Progress = {
      ...emptyProgress(NOW),
      laboratorios: { 'lab-01-x': { videoVisto: true, intentos: 2, mejorNota: 83, aprobado: true } },
    };
    const storage = new FakeStorage({ [PROGRESS_KEY]: JSON.stringify(approved) });
    const store = createProgressStore({ storage, now });
    const listener = vi.fn();
    store.subscribe(listener);
    const before = store.getState();
    store.markVideoWatched('lab-01-x', 'reproductor');
    store.markVideoWatched('lab-01-x', 'manual');
    expect(store.getState()).toBe(before);
    expect(listener).not.toHaveBeenCalled();
    expect(saved(storage).laboratorios['lab-01-x']).toEqual(approved.laboratorios['lab-01-x']);
  });

  it('avisa a los suscriptores cuando cambia y deja de avisar al desuscribirse', () => {
    const store = createProgressStore({ storage: new FakeStorage(), now });
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);
    store.markVideoWatched('lab-a', 'reproductor');
    expect(listener).toHaveBeenCalledTimes(1);
    unsubscribe();
    store.markVideoWatched('lab-b', 'reproductor');
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it.each([
    ['JSON roto', '{ esto no es json'],
    ['esquema inválido', JSON.stringify({ version: 1, laboratorios: 'x' })],
    ['versión mayor desconocida', JSON.stringify({ ...emptyProgress(NOW), version: 99 })],
    ['sin versión', JSON.stringify({ laboratorios: {} })],
  ])('HU-06-CA6: datos dañados (%s) → respaldo, empezar de cero y aviso', (_, text) => {
    const storage = new FakeStorage({ [PROGRESS_KEY]: text });
    const store = createProgressStore({ storage, now });
    expect(store.getState().damaged).toBe(true);
    expect(store.getState().progress).toEqual(emptyProgress(NOW));
    expect(storage.items.get(PROGRESS_BACKUP_KEY)).toBe(text);
    // El dato dañado se quita: en la próxima visita no se vuelve a avisar.
    expect(storage.items.has(PROGRESS_KEY)).toBe(false);
    expect(createProgressStore({ storage, now }).getState().damaged).toBe(false);
  });

  it('HU-06-CA5: sin almacenamiento trabaja en memoria', () => {
    const store = createProgressStore({ storage: null, now });
    expect(store.getState().persistence).toBe('memory');
    store.markVideoWatched('lab-a', 'reproductor');
    expect(store.getState().progress.laboratorios['lab-a']?.videoVisto).toBe(true);
    expect(store.getState().saveFailed).toBe(false);
  });

  it('HU-06-CA5: si leer falla, pasa a memoria', () => {
    const storage = new FakeStorage();
    storage.failOnRead = true;
    expect(createProgressStore({ storage, now }).getState().persistence).toBe('memory');
  });

  it('si guardar falla (espacio lleno) sigue en memoria y lo avisa', () => {
    const storage = new FakeStorage();
    const store = createProgressStore({ storage, now });
    storage.failOnWrite = true;
    store.markVideoWatched('lab-a', 'reproductor');
    expect(store.getState().saveFailed).toBe(true);
    expect(store.getState().progress.laboratorios['lab-a']?.videoVisto).toBe(true);
    storage.failOnWrite = false;
    store.markVideoWatched('lab-b', 'reproductor');
    expect(store.getState().saveFailed).toBe(false);
  });

  it('HU-06-CA7: conserva laboratorios que ya no existen en el contenido', () => {
    const old: Progress = {
      ...emptyProgress(NOW),
      laboratorios: { 'lab-viejo': { videoVisto: true, intentos: 0, aprobado: false } },
    };
    const storage = new FakeStorage({ [PROGRESS_KEY]: JSON.stringify(old) });
    const store = createProgressStore({ storage, now });
    store.markVideoWatched('lab-nuevo', 'reproductor');
    expect(Object.keys(saved(storage).laboratorios).sort()).toEqual(['lab-nuevo', 'lab-viejo']);
  });

  it('HU-06-CA3 / D-13: reiniciar borra todo (incluidos certificado y respaldo)', () => {
    const full: Progress = {
      ...emptyProgress(NOW),
      laboratorios: { 'lab-a': { videoVisto: true, intentos: 1, aprobado: true } },
      certificados: { '1': { nombre: 'Ana', apellido: 'Pérez', codigo: 'EIA-N1-AAAA-BBBB', emitidoEn: NOW.toISOString() } },
    };
    const storage = new FakeStorage({ [PROGRESS_KEY]: JSON.stringify(full), [PROGRESS_BACKUP_KEY]: 'viejo' });
    const store = createProgressStore({ storage, now });
    store.reset();
    expect(storage.items.has(PROGRESS_KEY)).toBe(false);
    expect(storage.items.has(PROGRESS_BACKUP_KEY)).toBe(false);
    expect(store.getState().progress).toEqual(emptyProgress(NOW));
  });

  it('evento storage: toma los cambios de otra pestaña e ignora otras claves', () => {
    const storage = new FakeStorage();
    const store = createProgressStore({ storage, now });
    const other = createProgressStore({ storage, now });
    other.markVideoWatched('lab-a', 'reproductor');
    store.handleStorageChange('otra.clave');
    expect(store.getState().progress.laboratorios['lab-a']).toBeUndefined();
    store.handleStorageChange(PROGRESS_KEY);
    expect(store.getState().progress.laboratorios['lab-a']?.videoVisto).toBe(true);
    other.reset();
    store.handleStorageChange(null);
    expect(store.getState().progress.laboratorios).toEqual({});
  });
});

describe('getBrowserStorage', () => {
  it('devuelve localStorage si deja escribir', () => {
    expect(getBrowserStorage()).toBe(window.localStorage);
  });

  it('devuelve null si el navegador lo bloquea', () => {
    const spy = vi.spyOn(window, 'localStorage', 'get').mockImplementation(() => {
      throw new Error('SecurityError');
    });
    expect(getBrowserStorage()).toBeNull();
    spy.mockRestore();
  });
});

describe('migrateProgress', () => {
  it('un progreso v1 válido pasa sin migrar', () => {
    expect(migrateProgress(emptyProgress(NOW))).toEqual({ ok: true, progress: emptyProgress(NOW) });
  });

  it('aplica las migraciones en cadena, en orden, antes de validar', () => {
    const calls: number[] = [];
    const step =
      (from: number): Migration =>
      (data) => {
        calls.push(from);
        return { ...data, version: from + 1 };
      };
    // Mecanismo genérico: de v1 a v3 con dos migraciones. El resultado no es un v1, así que no valida.
    const result = migrateProgress(emptyProgress(NOW), { 1: step(1), 2: step(2) }, 3);
    expect(calls).toEqual([1, 2]);
    expect(result).toEqual({ ok: false, reason: 'no cumple el esquema' });
  });

  it('falla si falta una migración intermedia', () => {
    expect(migrateProgress({ version: 1 }, {}, 3)).toEqual({ ok: false, reason: 'falta la migración desde la versión 1' });
  });

  it('rechaza lo que no es un objeto', () => {
    expect(migrateProgress([1, 2]).ok).toBe(false);
    expect(migrateProgress(null).ok).toBe(false);
  });
});

describe('recordExamResult (HU-08-CA4, CA6, CA7)', () => {
  const LAB = 'lab-01-x';
  const LATER = new Date('2026-11-21T09:00:00.000Z');

  function storeWith(lab?: Progress['laboratorios'][string]) {
    const progress: Progress = { ...emptyProgress(NOW), laboratorios: lab === undefined ? {} : { [LAB]: lab } };
    const storage = new FakeStorage({ [PROGRESS_KEY]: JSON.stringify(progress) });
    let current = NOW;
    const store = createProgressStore({ storage, now: () => current });
    return { storage, store, advance: () => (current = LATER) };
  }

  it('al aprobar guarda Aprobado, mejor nota, 1 intento y fecha; sobrevive a reabrir', () => {
    const { storage, store } = storeWith({ videoVisto: true, intentos: 0, aprobado: false });
    store.recordExamResult(LAB, { percent: 83, passed: true });
    expect(saved(storage).laboratorios[LAB]).toEqual({
      videoVisto: true,
      intentos: 1,
      mejorNota: 83,
      aprobado: true,
      aprobadoEn: NOW.toISOString(),
    });
    const reopened = createProgressStore({ storage, now });
    expect(reopened.getState().progress.laboratorios[LAB]?.aprobado).toBe(true);
  });

  it('sin aprobar suma el intento y guarda la nota, sin aprobado ni fecha', () => {
    const { storage, store } = storeWith({ videoVisto: true, intentos: 0, aprobado: false });
    store.recordExamResult(LAB, { percent: 50, passed: false });
    expect(saved(storage).laboratorios[LAB]).toEqual({ videoVisto: true, intentos: 1, mejorNota: 50, aprobado: false });
  });

  it('la mejor nota solo sube; cada intento suma 1', () => {
    const { storage, store } = storeWith({ videoVisto: true, intentos: 2, mejorNota: 71, aprobado: true, aprobadoEn: NOW.toISOString() });
    store.recordExamResult(LAB, { percent: 57, passed: false });
    expect(saved(storage).laboratorios[LAB]).toMatchObject({ intentos: 3, mejorNota: 71 });
    store.recordExamResult(LAB, { percent: 71, passed: true });
    expect(saved(storage).laboratorios[LAB]).toMatchObject({ intentos: 4, mejorNota: 71 });
    store.recordExamResult(LAB, { percent: 100, passed: true });
    expect(saved(storage).laboratorios[LAB]).toMatchObject({ intentos: 5, mejorNota: 100 });
  });

  it('un intento peor no quita Aprobado ni cambia la fecha de aprobación', () => {
    const { storage, store, advance } = storeWith({ videoVisto: true, intentos: 0, aprobado: false });
    store.recordExamResult(LAB, { percent: 80, passed: true });
    advance();
    store.recordExamResult(LAB, { percent: 20, passed: false });
    store.recordExamResult(LAB, { percent: 100, passed: true });
    expect(saved(storage).laboratorios[LAB]).toMatchObject({
      aprobado: true,
      aprobadoEn: NOW.toISOString(),
      mejorNota: 100,
      intentos: 3,
    });
  });

  it('crea el registro si el laboratorio no tenía progreso', () => {
    const { store } = storeWith();
    store.recordExamResult(LAB, { percent: 60, passed: false });
    expect(store.getState().progress.laboratorios[LAB]).toEqual({
      videoVisto: false,
      intentos: 1,
      mejorNota: 60,
      aprobado: false,
    });
  });

  it('HU-08-CA13: si falla el guardado sigue en memoria y lo avisa', () => {
    const { storage, store } = storeWith({ videoVisto: true, intentos: 0, aprobado: false });
    storage.failOnWrite = true;
    store.recordExamResult(LAB, { percent: 90, passed: true });
    expect(store.getState().saveFailed).toBe(true);
    expect(store.getState().progress.laboratorios[LAB]?.aprobado).toBe(true);
  });
});

describe('saveCertificate (HU-10-CA4, CA10, CA12)', () => {
  const record = { nombre: 'María', apellido: 'Pérez', codigo: 'EIA-N1-7K3M-Q9XD', emitidoEn: NOW.toISOString() };

  it('guarda el certificado del nivel y sobrevive a reabrir', () => {
    const storage = new FakeStorage();
    const store = createProgressStore({ storage, now });
    expect(store.saveCertificate(1, record)).toBe(true);
    expect(saved(storage).certificados['1']).toEqual(record);
    expect(createProgressStore({ storage, now }).getState().progress.certificados['1']).toEqual(record);
  });

  it('reemplaza el nombre sin tocar lo demás de quien lo guarda', () => {
    const storage = new FakeStorage();
    const store = createProgressStore({ storage, now });
    store.saveCertificate(1, record);
    store.saveCertificate(1, { ...record, nombre: 'Ana' });
    expect(saved(storage).certificados['1']).toEqual({ ...record, nombre: 'Ana' });
  });

  it('si falla el guardado queda en memoria, avisa y devuelve false', () => {
    const storage = new FakeStorage();
    const store = createProgressStore({ storage, now });
    storage.failOnWrite = true;
    expect(store.saveCertificate(1, record)).toBe(false);
    expect(store.getState().saveFailed).toBe(true);
    expect(store.getState().progress.certificados['1']).toEqual(record);
  });

  it('sin almacenamiento del navegador devuelve false (no quedará guardado)', () => {
    const store = createProgressStore({ storage: null, now });
    expect(store.saveCertificate(1, record)).toBe(false);
    expect(store.getState().progress.certificados['1']).toEqual(record);
  });

  it('D-13: «Reiniciar mi progreso» borra el certificado', () => {
    const storage = new FakeStorage();
    const store = createProgressStore({ storage, now });
    store.saveCertificate(1, record);
    store.reset();
    expect(store.getState().progress.certificados).toEqual({});
    expect(storage.items.has(PROGRESS_KEY)).toBe(false);
  });
});
