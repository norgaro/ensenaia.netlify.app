// Expone el almacén del progreso a React con useSyncExternalStore (ADR-07).
import { createContext, useContext, useEffect, useSyncExternalStore, type ReactNode } from 'react';
import type { ProgressState, ProgressStore } from './progressStore.ts';

const ProgressContext = createContext<ProgressStore | null>(null);

interface ProgressProviderProps {
  store: ProgressStore;
  children: ReactNode;
}

export function ProgressProvider({ store, children }: ProgressProviderProps) {
  useEffect(() => {
    // Si hay otra pestaña abierta con la app, sus cambios llegan por el evento `storage`.
    const onStorage = (event: StorageEvent) => store.handleStorageChange(event.key);
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [store]);

  return <ProgressContext.Provider value={store}>{children}</ProgressContext.Provider>;
}

/** El almacén, para llamar a sus acciones (marcar visto, reiniciar). */
export function useProgressStore(): ProgressStore {
  const store = useContext(ProgressContext);
  if (store === null) throw new Error('useProgressStore() se usó fuera de <ProgressProvider>.');
  return store;
}

/** Estado actual del progreso; la pantalla se actualiza sola cuando cambia. */
export function useProgressState(): ProgressState {
  const store = useProgressStore();
  return useSyncExternalStore(store.subscribe, store.getState, store.getState);
}
