// Límite de errores propio del reproductor: si algo falla dentro del video, el resto de la
// pantalla (título, objetivo, navegación) sigue funcionando (docs/arquitectura.md §5.4).
import { Component, type ReactNode } from 'react';

interface VideoErrorBoundaryProps {
  /** Qué mostrar si falla; `reset` vuelve a intentar. */
  fallback: (reset: () => void) => ReactNode;
  children: ReactNode;
}

interface VideoErrorBoundaryState {
  failed: boolean;
}

export class VideoErrorBoundary extends Component<VideoErrorBoundaryProps, VideoErrorBoundaryState> {
  state: VideoErrorBoundaryState = { failed: false };

  static getDerivedStateFromError(): VideoErrorBoundaryState {
    return { failed: true };
  }

  componentDidCatch(error: unknown): void {
    if (import.meta.env.DEV) console.error(error);
  }

  reset = (): void => {
    this.setState({ failed: false });
  };

  render(): ReactNode {
    return this.state.failed ? this.props.fallback(this.reset) : this.props.children;
  }
}
