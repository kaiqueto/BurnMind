import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { AppReloadService } from './app-reload.service';
import { AuthService } from './auth.service';

/** Tempo sem interação até encerrar a sessão (computador compartilhado, aba esquecida aberta). */
export const IDLE_TIMEOUT_MS = 15 * 60_000;
export const IDLE_LOGIN_URL = '/entrar?motivo=inatividade';

const ACTIVITY_EVENTS = ['pointerdown', 'keydown', 'scroll', 'touchstart'] as const;

@Injectable({ providedIn: 'root' })
export class IdleLogoutService {
  private readonly auth = inject(AuthService);
  private readonly reloader = inject(AppReloadService);
  private readonly document = inject(DOCUMENT);
  private timer: ReturnType<typeof setTimeout> | null = null;
  private started = false;

  start(): void {
    if (this.started) return;
    this.started = true;
    const reset = () => this.reset();
    for (const name of ACTIVITY_EVENTS) this.document.addEventListener(name, reset, { passive: true });
    this.reset();
  }

  private reset(): void {
    if (this.timer) clearTimeout(this.timer);
    this.timer = this.auth.isAuthenticated() ? setTimeout(() => this.expire(), IDLE_TIMEOUT_MS) : null;
  }

  private expire(): void {
    if (!this.auth.isAuthenticated()) return;
    this.auth.logout();
    void this.reloader.reload(IDLE_LOGIN_URL);
  }
}
