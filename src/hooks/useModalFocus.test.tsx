// Comportamiento común de los diálogos modales (ux.md §3.5) y bloqueo del desplazamiento (ux.md §18, A-5).
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import interfaz from '@content/interfaz.json';
import { ConfirmDialog } from '@/components/ConfirmDialog.tsx';

const { dialogo } = interfaz.laboratorios.reiniciar;

function renderDialog(onCancel = vi.fn()) {
  return render(
    <ConfirmDialog
      title={dialogo.titulo}
      text={dialogo.texto}
      confirmLabel={dialogo.botonConfirmar}
      cancelLabel={dialogo.botonCancelar}
      onConfirm={vi.fn()}
      onCancel={onCancel}
    />,
  );
}

afterEach(() => {
  document.body.style.overflow = '';
});

describe('useModalFocus — bloqueo del desplazamiento (A-5)', () => {
  it('con el diálogo abierto la página no se desplaza; al cerrarlo se restaura', () => {
    const { unmount } = renderDialog();
    expect(document.body.style.overflow).toBe('hidden');
    unmount();
    expect(document.body.style.overflow).toBe('');
  });

  it('restaura el valor que había antes de abrir', () => {
    document.body.style.overflow = 'auto';
    const { unmount } = renderDialog();
    expect(document.body.style.overflow).toBe('hidden');
    unmount();
    expect(document.body.style.overflow).toBe('auto');
  });

  it('con un diálogo sobre otro, la página sigue bloqueada hasta cerrar el último', () => {
    const first = renderDialog();
    const second = renderDialog();
    second.unmount();
    expect(document.body.style.overflow).toBe('hidden');
    first.unmount();
    expect(document.body.style.overflow).toBe('');
  });

  it('no cambia el resto del diálogo: foco en la opción segura y Esc cierra', async () => {
    const user = userEvent.setup();
    const onCancel = vi.fn();
    renderDialog(onCancel);
    expect(screen.getByRole('button', { name: dialogo.botonCancelar })).toHaveFocus();
    await user.keyboard('{Escape}');
    expect(onCancel).toHaveBeenCalledTimes(1);
  });
});
