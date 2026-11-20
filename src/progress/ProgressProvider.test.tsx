// ProgressProvider: la pantalla se actualiza con el almacén y con cambios de otra pestaña.
import { act, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { FakeStorage } from '@/test/fakeStorage.ts';
import { PROGRESS_KEY } from './progressSchema.ts';
import { ProgressProvider, useProgressState } from './ProgressProvider.tsx';
import { createProgressStore } from './progressStore.ts';

function WatchedCount() {
  const { progress } = useProgressState();
  return <p>{Object.keys(progress.laboratorios).length}</p>;
}

describe('ProgressProvider', () => {
  it('se actualiza al cambiar el almacén y con el evento storage de otra pestaña', () => {
    const storage = new FakeStorage();
    const store = createProgressStore({ storage });
    render(
      <ProgressProvider store={store}>
        <WatchedCount />
      </ProgressProvider>,
    );
    expect(screen.getByText('0')).toBeInTheDocument();
    act(() => store.markVideoWatched('lab-a', 'reproductor'));
    expect(screen.getByText('1')).toBeInTheDocument();
    // Otra pestaña abierta después lee lo guardado y agrega un laboratorio.
    createProgressStore({ storage }).markVideoWatched('lab-b', 'reproductor');
    act(() => {
      window.dispatchEvent(new StorageEvent('storage', { key: PROGRESS_KEY }));
    });
    expect(screen.getByText('2')).toBeInTheDocument();
  });

  it('useProgressState fuera del proveedor da un error claro', () => {
    expect(() => render(<WatchedCount />)).toThrow(/fuera de <ProgressProvider>/);
  });
});
