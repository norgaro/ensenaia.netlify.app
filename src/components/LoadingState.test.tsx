// Estado «Cargando…» (estados transversales).
import { act, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import interfaz from '@content/interfaz.json';
import { ContentProvider } from '@/content/ContentProvider.tsx';
import { realContent } from '@/test/renderApp.tsx';
import { LOADING_DELAY_MS, LoadingState } from './LoadingState.tsx';

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

function renderLoading() {
  return render(
    <ContentProvider content={realContent()}>
      <LoadingState />
    </ContentProvider>,
  );
}

describe('LoadingState', () => {
  it('no muestra nada si la carga dura menos de 300 ms (sin parpadeo)', () => {
    renderLoading();
    act(() => {
      vi.advanceTimersByTime(LOADING_DELAY_MS - 1);
    });
    expect(screen.queryByText(interfaz.estado.cargando)).toBeNull();
  });

  it('pasados 300 ms muestra el esqueleto con «Cargando…» en una región viva', () => {
    const { container } = renderLoading();
    act(() => {
      vi.advanceTimersByTime(LOADING_DELAY_MS);
    });
    expect(screen.getByText(interfaz.estado.cargando)).toBeInTheDocument();
    expect(container.querySelector('[aria-live="polite"]')).toHaveAttribute('aria-busy', 'true');
  });
});
