import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { RichBlocks, RichText } from './RichText.tsx';

describe('RichText', () => {
  it('dibuja la negrita como <strong> sin usar HTML crudo', () => {
    const { container } = render(
      <p>
        <RichText text="Texto con **énfasis** y <b>etiquetas</b>" />
      </p>,
    );
    const strong = container.querySelector('strong');
    expect(strong).toHaveTextContent('énfasis');
    // Las etiquetas dentro del texto se muestran como texto, no se interpretan.
    expect(container.querySelector('b')).toBeNull();
    expect(container).toHaveTextContent('Texto con énfasis y <b>etiquetas</b>');
  });

  it('si la negrita estuviera mal cerrada, muestra el texto tal cual', () => {
    const { container } = render(<RichText text="hola **mal" />);
    expect(container).toHaveTextContent('hola **mal');
  });
});

describe('RichBlocks', () => {
  it('dibuja párrafos, subtítulos, viñetas y pasos numerados', () => {
    render(
      <RichBlocks
        subtitleLevel={2}
        blocks={[
          { tipo: 'parrafo', texto: 'Un párrafo' },
          { tipo: 'subtitulo', texto: 'Un subtítulo' },
          { tipo: 'lista', items: ['viñeta 1', '**viñeta 2**'] },
          { tipo: 'pasos', items: ['paso 1', 'paso 2', 'paso 3'] },
        ]}
      />,
    );
    expect(screen.getByText('Un párrafo').tagName).toBe('P');
    expect(screen.getByRole('heading', { level: 2, name: 'Un subtítulo' })).toBeInTheDocument();
    const lists = screen.getAllByRole('list');
    expect(lists[0]?.tagName).toBe('UL');
    expect(lists[1]?.tagName).toBe('OL');
    expect(screen.getAllByRole('listitem')).toHaveLength(5);
    expect(screen.getByText('viñeta 2').tagName).toBe('STRONG');
  });

  it('usa h3 para los subtítulos por defecto', () => {
    render(<RichBlocks blocks={[{ tipo: 'subtitulo', texto: 'Sub' }]} />);
    expect(screen.getByRole('heading', { level: 3, name: 'Sub' })).toBeInTheDocument();
  });
});
