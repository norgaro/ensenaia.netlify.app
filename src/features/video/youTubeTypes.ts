// Tipos mínimos de la API IFrame de YouTube (solo lo que usa la app; sin dependencias extra).

export interface YTPlayer {
  getCurrentTime(): number;
  getDuration(): number;
}

export interface YTPlayerEvent {
  target: YTPlayer;
}

export interface YTOnStateChangeEvent extends YTPlayerEvent {
  data: number;
}

export interface YTOnErrorEvent extends YTPlayerEvent {
  data: number;
}

export interface YTPlayerOptions {
  events: {
    onReady?: (event: YTPlayerEvent) => void;
    onStateChange?: (event: YTOnStateChangeEvent) => void;
    onError?: (event: YTOnErrorEvent) => void;
  };
}

export interface YTNamespace {
  Player: new (element: HTMLIFrameElement, options: YTPlayerOptions) => YTPlayer;
  PlayerState: { ENDED: number; PLAYING: number };
}

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}
