// Vista previa del certificado (HU-10-CA7, ux.md §9.1.2): dibuja en SVG el mismo armado que el PDF
// (buildCertificateLayout), con las mismas medidas en mm y la misma fuente, solo que reducido.
// Para lectores de pantalla se oculta y se lee el texto «Se va a incluir» (HU-10-CA7).
// Doble clic: abre o cierra la vista ampliada (D-22); con teclado se usa el botón «Ver más grande».
import { COLORS, type CertificateLayout, type LayoutShape, type LayoutText } from './buildCertificateLayout.ts';
import { STAR_POINTS } from './logoShape.ts';
import { MM_PER_PT } from './textMeasure.ts';
import styles from './CertificatePage.module.css';

const ANCHOR: Record<LayoutText['align'], 'start' | 'middle' | 'end'> = {
  left: 'start',
  center: 'middle',
  right: 'end',
};

function Shape({ shape }: { shape: LayoutShape }) {
  if (shape.kind === 'rect') {
    return (
      <rect
        x={shape.x}
        y={shape.y}
        width={shape.width}
        height={shape.height}
        fill="none"
        stroke={COLORS[shape.color]}
        strokeWidth={shape.lineWidth}
      />
    );
  }
  if (shape.kind === 'line') {
    return (
      <line
        x1={shape.x1}
        y1={shape.y1}
        x2={shape.x2}
        y2={shape.y2}
        stroke={COLORS[shape.color]}
        strokeWidth={shape.lineWidth}
        strokeDasharray={shape.dashed ? '1.5 1.5' : undefined}
      />
    );
  }
  // Logo ✦ (D-17): cuadrado azul redondeado con la estrella blanca, como en el PDF.
  const scale = shape.size / 32;
  const points = STAR_POINTS.map(([x, y]) => `${shape.x + x * scale},${shape.y + y * scale}`).join(' ');
  return (
    <g>
      <rect
        x={shape.x}
        y={shape.y}
        width={shape.size}
        height={shape.size}
        rx={8 * scale}
        fill={COLORS.primario}
      />
      <polygon points={points} fill={COLORS.blanco} />
    </g>
  );
}

interface CertificatePreviewProps {
  layout: CertificateLayout;
  /** true = hoja de 640 px dentro del diálogo «Ver más grande» (ux.md §9.1.2). */
  zoomed?: boolean;
  /** Doble clic sobre la hoja (D-22): abre la vista ampliada o, si ya es la ampliada, la cierra. */
  onDoubleClick?: () => void;
}

export function CertificatePreview({ layout, zoomed = false, onDoubleClick }: CertificatePreviewProps) {
  return (
    // Atajo solo de mouse: la hoja es aria-hidden (D-20 a) y el teclado usa «Ver más grande».
    <div
      onDoubleClick={onDoubleClick}
      className={zoomed ? `${styles.sheet} ${styles.sheetZoomed}` : styles.sheet}
      aria-hidden="true"
      data-testid={zoomed ? 'certificate-preview-zoomed' : 'certificate-preview'}
    >
      <svg
        className={styles.sheetSvg}
        viewBox={`0 0 ${layout.width} ${layout.height}`}
        xmlns="http://www.w3.org/2000/svg"
        focusable="false"
      >
        <rect x={0} y={0} width={layout.width} height={layout.height} fill={COLORS.blanco} />
        {layout.shapes.map((shape, index) => (
          <Shape key={`shape-${index}`} shape={shape} />
        ))}
        {layout.texts.map((item, index) => (
          <text
            key={`text-${index}`}
            data-role={item.role}
            x={item.x}
            y={item.y}
            fontSize={item.sizePt * MM_PER_PT}
            fontWeight={item.weight === 'bold' ? 700 : 400}
            textAnchor={ANCHOR[item.align]}
            fill={COLORS[item.color]}
            className={styles.sheetText}
          >
            {item.text}
          </text>
        ))}
      </svg>
    </div>
  );
}
