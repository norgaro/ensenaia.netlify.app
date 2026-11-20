// Adaptador de video en uso: YouTube real en la app, un doble en los tests (ADR-10).
import { createContext, useContext } from 'react';
import type { VideoPlayerAdapter } from './videoAdapter.ts';
import { youTubeAdapter } from './youTubeAdapter.ts';

const VideoAdapterContext = createContext<VideoPlayerAdapter>(youTubeAdapter);

export const VideoAdapterProvider = VideoAdapterContext.Provider;

export function useVideoAdapter(): VideoPlayerAdapter {
  return useContext(VideoAdapterContext);
}
