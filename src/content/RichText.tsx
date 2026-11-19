// Dibuja textos del contenido: la negrita **así** como <strong> y los bloques como HTML semántico.
// Nunca usa HTML crudo (ADR-05).
import { Fragment } from 'react';
import { parseBold } from './textRules.ts';
import type { Block } from './schemas.ts';
import styles from './RichText.module.css';

interface RichTextProps {
  text: string;
}

/** Texto en línea con negrita. */
export function RichText({ text }: RichTextProps) {
  const segments = parseBold(text);
  // El validador impide negritas mal cerradas; si llegara una, se muestra el texto tal cual.
  if (segments === null) return <>{text}</>;
  return (
    <>
      {segments.map((segment, index) =>
        segment.bold ? <strong key={index}>{segment.text}</strong> : <Fragment key={index}>{segment.text}</Fragment>,
      )}
    </>
  );
}

interface RichBlocksProps {
  blocks: readonly Block[];
  /** Nivel de los bloques "subtitulo": h2 o h3 según la jerarquía de la pantalla. */
  subtitleLevel?: 2 | 3;
}

/** Lista de bloques: párrafos, subtítulos, listas con viñetas y listas numeradas. */
export function RichBlocks({ blocks, subtitleLevel = 3 }: RichBlocksProps) {
  const Subtitle = subtitleLevel === 2 ? 'h2' : 'h3';
  return (
    <div className={styles.blocks}>
      {blocks.map((block, index) => {
        switch (block.tipo) {
          case 'parrafo':
            return (
              <p key={index}>
                <RichText text={block.texto} />
              </p>
            );
          case 'subtitulo':
            return <Subtitle key={index}>{block.texto}</Subtitle>;
          case 'lista':
            return (
              <ul key={index} className={styles.list}>
                {block.items.map((item, itemIndex) => (
                  <li key={itemIndex}>
                    <RichText text={item} />
                  </li>
                ))}
              </ul>
            );
          case 'pasos':
            return (
              <ol key={index} className={styles.list}>
                {block.items.map((item, itemIndex) => (
                  <li key={itemIndex}>
                    <RichText text={item} />
                  </li>
                ))}
              </ol>
            );
        }
      })}
    </div>
  );
}
