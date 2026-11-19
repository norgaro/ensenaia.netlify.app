// Estado de la conexión a internet (navigator.onLine + eventos online/offline).
// Además de "con / sin conexión" recuerda si la conexión acaba de volver, para anunciarlo.
import { useSyncExternalStore } from 'react';

export type ConnectionStatus = 'online' | 'offline' | 'recovered';

let status: ConnectionStatus | null = null;
const listeners = new Set<() => void>();

function notify(): void {
  for (const listener of listeners) listener();
}

function handleOnline(): void {
  status = status === 'offline' ? 'recovered' : 'online';
  notify();
}

function handleOffline(): void {
  status = 'offline';
  notify();
}

function subscribe(listener: () => void): () => void {
  if (listeners.size === 0) {
    status = navigator.onLine ? 'online' : 'offline';
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
  }
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      status = null;
    }
  };
}

function getSnapshot(): ConnectionStatus {
  return status ?? (navigator.onLine ? 'online' : 'offline');
}

function getServerSnapshot(): ConnectionStatus {
  return 'online';
}

/** "online", "offline" o "recovered" (volvió la conexión después de haberse cortado). */
export function useConnectionStatus(): ConnectionStatus {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/** true si hay conexión a internet. */
export function useOnlineStatus(): boolean {
  return useConnectionStatus() !== 'offline';
}
