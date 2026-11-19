// Título de la pestaña del navegador por pantalla (texto desde interfaz.json).
import { useEffect } from 'react';

export function useDocumentTitle(title: string): void {
  useEffect(() => {
    document.title = title;
  }, [title]);
}
