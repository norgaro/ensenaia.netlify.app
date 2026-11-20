// Doble del reproductor de video (ADR-10): registra los iframes conectados y permite
// emitir «listo», «terminó» y «error» a pedido desde el test.
import type { VideoPlayerAdapter, VideoPlayerEvents } from '@/features/video/videoAdapter.ts';

interface Attachment {
  iframe: HTMLIFrameElement;
  events: VideoPlayerEvents;
  detached: boolean;
}

export class FakeVideoAdapter implements VideoPlayerAdapter {
  readonly attachments: Attachment[] = [];

  attach(iframe: HTMLIFrameElement, events: VideoPlayerEvents) {
    const attachment: Attachment = { iframe, events, detached: false };
    this.attachments.push(attachment);
    return {
      detach: () => {
        attachment.detached = true;
      },
    };
  }

  /** Conexión vigente (la última que no se soltó). */
  get current(): Attachment {
    const active = this.attachments.filter((item) => !item.detached);
    const last = active[active.length - 1];
    if (last === undefined) throw new Error('No hay ningún reproductor conectado.');
    return last;
  }

  ready(): void {
    this.current.events.onReady();
  }

  end(): void {
    this.current.events.onEnded();
  }

  fail(code: number | null = 150): void {
    this.current.events.onError(code);
  }
}
