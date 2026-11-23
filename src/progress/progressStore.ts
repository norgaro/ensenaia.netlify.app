// Almacén del progreso (TS puro, sin React): lectura y escritura segura de localStorage
// con versión, migraciones, respaldo ante datos dañados y modo en memoria (docs/arquitectura.md §6.3).
import { migrateProgress } from './migrations.ts';
import {
  emptyLabProgress,
  emptyProgress,
  type LabProgress,
  PROGRESS_BACKUP_KEY,
  PROGRESS_KEY,
  type CertificateRecord,
  type Progress,
  type WatchOrigin,
} from './progressSchema.ts';

/** Parte de la interfaz Storage que usa el almacén (permite un doble en tests). */
export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface ProgressState {
  progress: Progress;
  /** "local": se guarda en el navegador; "memory": el navegador no deja guardar (HU-06-CA5). */
  persistence: 'local' | 'memory';
  /** Los datos guardados estaban dañados: se respaldaron y se empezó de cero (HU-06-CA6). */
  damaged: boolean;
  /** Falló el último intento de guardar (p. ej. espacio lleno). */
  saveFailed: boolean;
}

export interface ProgressStore {
  getState(): ProgressState;
  subscribe(listener: () => void): () => void;
  /** Marca el video como visto. Idempotente: no cambia nada si ya estaba visto (HU-06-CA8). */
  markVideoWatched(labId: string, origin: WatchOrigin): void;
  /**
   * Registra un intento de examen terminado (HU-08-CA4, CA6, CA7): suma 1 a `intentos`,
   * la mejor nota solo sube y «Aprobado» (con su fecha) no vuelve atrás.
   */
  recordExamResult(labId: string, result: ExamOutcome): void;
  /**
   * Guarda los datos del certificado del nivel (HU-10-CA4, CA10). Quien llama decide código y fecha:
   * se generan una sola vez y se conservan al cambiar el nombre. Devuelve false si no se pudo guardar.
   */
  saveCertificate(level: number, certificate: CertificateRecord): boolean;
  /** Borra todo el avance, incluidos los datos del certificado (HU-06-CA3, D-13). */
  reset(): void;
  /** Otra pestaña cambió el almacenamiento (evento `storage`): se vuelve a leer. */
  handleStorageChange(key: string | null): void;
}

/** Lo que se guarda de un intento terminado (el detalle de las respuestas no se guarda). */
export interface ExamOutcome {
  /** Nota en porcentaje redondeado (0 a 100). */
  percent: number;
  passed: boolean;
}

interface CreateProgressStoreOptions {
  /** null = el navegador no deja guardar: se trabaja en memoria. */
  storage: StorageLike | null;
  now?: () => Date;
}

const PROBE_KEY = 'ensenaia.prueba';

/** localStorage si existe y deja escribir; si no, null (modo en memoria). */
export function getBrowserStorage(): StorageLike | null {
  try {
    const storage = window.localStorage;
    storage.setItem(PROBE_KEY, '1');
    storage.removeItem(PROBE_KEY);
    return storage;
  } catch {
    return null;
  }
}

interface LoadResult {
  progress: Progress;
  damaged: boolean;
  readable: boolean;
}

/** Lee el progreso guardado. Si está dañado lo copia al respaldo, lo quita y empieza de cero. */
function load(storage: StorageLike, now: Date): LoadResult {
  let text: string | null;
  try {
    text = storage.getItem(PROGRESS_KEY);
  } catch {
    return { progress: emptyProgress(now), damaged: false, readable: false };
  }
  if (text === null) return { progress: emptyProgress(now), damaged: false, readable: true };

  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    data = undefined;
  }
  const result = migrateProgress(data);
  if (result.ok) return { progress: result.progress, damaged: false, readable: true };

  try {
    storage.setItem(PROGRESS_BACKUP_KEY, text);
    // Se quita el dato dañado para no avisar de nuevo en cada visita.
    storage.removeItem(PROGRESS_KEY);
  } catch {
    // Si no se puede respaldar, igual se empieza de cero.
  }
  return { progress: emptyProgress(now), damaged: true, readable: true };
}

export function createProgressStore({ storage, now = () => new Date() }: CreateProgressStoreOptions): ProgressStore {
  const listeners = new Set<() => void>();
  const initial = storage === null ? null : load(storage, now());
  const activeStorage = initial !== null && initial.readable ? storage : null;

  let state: ProgressState = {
    progress: initial?.progress ?? emptyProgress(now()),
    persistence: activeStorage === null ? 'memory' : 'local',
    damaged: initial?.damaged ?? false,
    saveFailed: false,
  };

  function setState(next: ProgressState): void {
    state = next;
    for (const listener of listeners) listener();
  }

  /** Guarda el objeto entero; si falla, sigue en memoria y lo avisa. */
  function persist(progress: Progress): boolean {
    if (activeStorage === null) return true;
    try {
      activeStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
      return true;
    } catch {
      return false;
    }
  }

  return {
    getState: () => state,

    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },

    markVideoWatched(labId, origin) {
      const current = state.progress.laboratorios[labId] ?? emptyLabProgress();
      if (current.videoVisto) return;
      const date = now().toISOString();
      const progress: Progress = {
        ...state.progress,
        laboratorios: {
          ...state.progress.laboratorios,
          [labId]: { ...current, videoVisto: true, videoVistoOrigen: origin, videoVistoEn: date },
        },
        actualizadoEn: date,
      };
      setState({ ...state, progress, saveFailed: !persist(progress) });
    },

    recordExamResult(labId, { percent, passed }) {
      const current = state.progress.laboratorios[labId] ?? emptyLabProgress();
      const date = now().toISOString();
      const best = current.mejorNota === undefined ? percent : Math.max(current.mejorNota, percent);
      const approvedNow = passed && !current.aprobado;
      const updated: LabProgress = {
        ...current,
        intentos: current.intentos + 1,
        mejorNota: best,
        aprobado: current.aprobado || passed,
        ...(approvedNow ? { aprobadoEn: date } : {}),
      };
      const progress: Progress = {
        ...state.progress,
        laboratorios: { ...state.progress.laboratorios, [labId]: updated },
        actualizadoEn: date,
      };
      setState({ ...state, progress, saveFailed: !persist(progress) });
    },

    saveCertificate(level, certificate) {
      const progress: Progress = {
        ...state.progress,
        certificados: { ...state.progress.certificados, [String(level)]: { ...certificate } },
        actualizadoEn: now().toISOString(),
      };
      const saved = persist(progress);
      setState({ ...state, progress, saveFailed: !saved });
      return saved && activeStorage !== null;
    },

    reset() {
      let saveFailed = false;
      if (activeStorage !== null) {
        try {
          activeStorage.removeItem(PROGRESS_KEY);
          activeStorage.removeItem(PROGRESS_BACKUP_KEY);
        } catch {
          saveFailed = true;
        }
      }
      setState({ ...state, progress: emptyProgress(now()), damaged: false, saveFailed });
    },

    handleStorageChange(key) {
      if (activeStorage === null || (key !== null && key !== PROGRESS_KEY)) return;
      const loaded = load(activeStorage, now());
      setState({ ...state, progress: loaded.progress, damaged: state.damaged || loaded.damaged });
    },
  };
}
