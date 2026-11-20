// YouTube simulado para las pruebas E2E (docs/arquitectura.md §5, ADR-08/ADR-10).
// Intercepta el script `https://www.youtube.com/iframe_api` y la carga del iframe
// `youtube-nocookie.com/embed/...`. Nunca se llama a YouTube de verdad.
import type { Page } from '@playwright/test';

/** Cómo responde la descarga de la API: bien, falla (sin conexión) o carga pero nunca avisa «lista». */
export type ScriptMode = 'ok' | 'fail' | 'noready';
/** Cómo se comporta el reproductor simulado: listo, error 150 (no permite incrustar) o en silencio (nunca queda listo). */
export type PlayerMode = 'ready' | 'error' | 'silent';

interface FakePlayer {
  opts: { events: { onStateChange: (e: { target: unknown; data: number }) => void } };
  t: number;
  d: number;
}
interface FakeState {
  players: FakePlayer[];
  mode: string;
}

export class FakeYouTube {
  scriptMode: ScriptMode = 'ok';
  playerMode: PlayerMode = 'ready';
  scriptRequests = 0;
  embedUrls: string[] = [];

  constructor(private readonly page: Page) {}

  async install(): Promise<void> {
    await this.page.route('https://www.youtube.com/iframe_api', async (route) => {
      this.scriptRequests += 1;
      if (this.scriptMode === 'fail') {
        // Mismo código de error que el modo sin conexión: el guardián de consola lo ignora.
        await route.abort('internetdisconnected');
        return;
      }
      await route.fulfill({ contentType: 'application/javascript', body: this.scriptBody() });
    });
    await this.page.route(/^https:\/\/www\.youtube-nocookie\.com\/embed\//, async (route) => {
      this.embedUrls.push(route.request().url());
      await route.fulfill({
        contentType: 'text/html',
        body: '<!doctype html><html lang="es"><body style="margin:0;background:#222;color:#fff">Video simulado</body></html>',
      });
    });
  }

  private scriptBody(): string {
    const callReady = this.scriptMode === 'ok' ? 'if (window.onYouTubeIframeAPIReady) window.onYouTubeIframeAPIReady();' : '';
    return `(function () {
      var st = window.__fakeYT = window.__fakeYT || { players: [], mode: ${JSON.stringify(this.playerMode)} };
      window.YT = {
        PlayerState: { ENDED: 0, PLAYING: 1, PAUSED: 2 },
        Player: function (el, opts) {
          var self = this;
          self.opts = opts; self.t = 0; self.d = 60;
          self.getCurrentTime = function () { return self.t; };
          self.getDuration = function () { return self.d; };
          st.players.push(self);
          setTimeout(function () {
            if (st.mode === 'ready') opts.events.onReady({ target: self });
            else if (st.mode === 'error') opts.events.onError({ target: self, data: 150 });
          }, 50);
        }
      };
      ${callReady}
    })();`;
  }

  /** Cambia el comportamiento de los reproductores que se creen de ahí en adelante. */
  async setPlayerMode(mode: PlayerMode): Promise<void> {
    this.playerMode = mode;
    await this.page.evaluate((m) => {
      const st = (window as unknown as { __fakeYT?: { mode: string } }).__fakeYT;
      if (st) st.mode = m;
    }, mode);
  }

  /** Cantidad de reproductores creados en la página. */
  async players(): Promise<number> {
    return this.page.evaluate(
      () => (window as unknown as { __fakeYT?: { players: unknown[] } }).__fakeYT?.players.length ?? 0,
    );
  }

  /** Espera a que exista al menos un reproductor simulado (evita la carrera con la carga del script). */
  private async waitForPlayer(): Promise<void> {
    await this.page.waitForFunction(
      () => ((window as unknown as { __fakeYT?: { players: unknown[] } }).__fakeYT?.players.length ?? 0) > 0,
    );
  }

  /** El video llegó al final (YouTube informa ENDED). */
  async end(): Promise<void> {
    await this.waitForPlayer();
    await this.page.evaluate(() => {
      const st = (window as unknown as { __fakeYT: FakeState }).__fakeYT;
      const p = st.players[st.players.length - 1]!;
      p.opts.events.onStateChange({ target: p, data: 0 });
    });
  }

  /** El video está reproduciéndose y le quedan `remaining` segundos (red de seguridad ≤ 1 s). */
  async playNearEnd(remaining: number): Promise<void> {
    await this.waitForPlayer();
    await this.page.evaluate((rest) => {
      const st = (window as unknown as { __fakeYT: FakeState }).__fakeYT;
      const p = st.players[st.players.length - 1]!;
      p.t = p.d - rest;
      p.opts.events.onStateChange({ target: p, data: 1 });
    }, remaining);
  }
}
