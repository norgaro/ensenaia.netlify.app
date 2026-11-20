// Doble de localStorage para tests: en memoria, con fallas a pedido.
import type { StorageLike } from '@/progress/progressStore.ts';

export class FakeStorage implements StorageLike {
  readonly items = new Map<string, string>();
  /** Si es true, setItem falla como con el espacio lleno. */
  failOnWrite = false;
  /** Si es true, getItem falla como en un navegador que bloquea el almacenamiento. */
  failOnRead = false;

  constructor(initial: Record<string, string> = {}) {
    for (const [key, value] of Object.entries(initial)) this.items.set(key, value);
  }

  getItem(key: string): string | null {
    if (this.failOnRead) throw new Error('lectura bloqueada');
    return this.items.get(key) ?? null;
  }

  setItem(key: string, value: string): void {
    if (this.failOnWrite) throw new Error('QuotaExceededError');
    this.items.set(key, value);
  }

  removeItem(key: string): void {
    this.items.delete(key);
  }
}
