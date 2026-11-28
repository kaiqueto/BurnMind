import { Injectable, computed, inject, signal } from '@angular/core';
import { User } from '../../shared/models/burnoutmind.models';
import { CryptoService } from './crypto.service';
import { StorageService } from './storage.service';

/*
 * [AUTENTICAÇÃO LOCAL — SEM BACKEND]
 * - A senha NUNCA é guardada. Guarda-se um verificador (PBKDF2-SHA256 + HKDF) com sal aleatório.
 * - A mesma senha gera a chave AES-GCM que cifra os dados do usuário (ver StorageService).
 *   Consequência: esquecer a senha = perder os dados (não há recuperação).
 * - Nome e e-mail ficam em texto simples (precisam ser lidos antes do login para achar a conta).
 * - Continua sendo proteção local: não substitui autenticação no servidor. Ver SEGURANCA.md.
 */

interface Account extends User {
  email: string;
  /** Campos abaixo ausentes = conta criada antes da atualização de segurança. */
  salt?: string;
  iterations?: number;
  verifier?: string;
}

export type AuthResult =
  | { ok: true; user: User }
  | { ok: false; error: 'email-in-use' | 'invalid-credentials' | 'legacy-account' | 'storage-unavailable' }
  | { ok: false; error: 'locked'; retryAfterSec: number };

export const DEFAULT_AFTER_LOGIN = '/home';
export const MIN_PASSWORD_LENGTH = 8;

/** Após 5 falhas seguidas, bloqueia por 30 s, dobrando a cada nova falha (máx. 15 min). */
const MAX_FREE_ATTEMPTS = 5;
const BASE_LOCK_MS = 30_000;
const MAX_LOCK_MS = 15 * 60_000;

export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/** Aceita só rotas internas (evita redirecionamento para outro site via ?returnUrl=). */
export function safeReturnUrl(url: string | null | undefined): string {
  if (!url || !url.startsWith('/') || url.startsWith('//')) return DEFAULT_AFTER_LOGIN;
  if (url.startsWith('/entrar') || url.startsWith('/cadastro')) return DEFAULT_AFTER_LOGIN;
  return url;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly storage = inject(StorageService);
  private readonly crypto = inject(CryptoService);
  private readonly _user = signal<User | null>(this.restore());

  readonly user = this._user.asReadonly();
  readonly isAuthenticated = computed(() => this._user() !== null);

  async register(input: { name: string; email: string; password: string }): Promise<AuthResult> {
    const email = normalizeEmail(input.email);
    if (this.accounts().some((a) => a.email === email)) return { ok: false, error: 'email-in-use' };

    const salt = this.crypto.randomBytes(16);
    const iterations = this.crypto.iterations;
    const { verifier, dataKey } = await this.crypto.deriveSecrets(input.password, salt, iterations);

    const account: Account = {
      id: globalThis.crypto.randomUUID(),
      name: input.name.trim(),
      email,
      salt: this.crypto.toBase64(salt),
      iterations,
      verifier,
    };
    if (!this.storage.set('accounts', [...this.accounts(), account])) return { ok: false, error: 'storage-unavailable' };
    return this.start(account, dataKey);
  }

  async login(email: string, password: string): Promise<AuthResult> {
    const wait = this.lockRemainingMs();
    if (wait > 0) return { ok: false, error: 'locked', retryAfterSec: Math.ceil(wait / 1000) };

    const account = this.accounts().find((a) => a.email === normalizeEmail(email));
    if (account && !account.verifier) return { ok: false, error: 'legacy-account' };

    // Deriva sempre, mesmo sem conta: o tempo de resposta não revela se o e-mail existe.
    const salt = account?.salt ? this.crypto.fromBase64(account.salt) : this.crypto.randomBytes(16);
    const { verifier, dataKey } = await this.crypto.deriveSecrets(
      password,
      salt,
      account?.iterations ?? this.crypto.iterations,
    );

    if (!account || !this.crypto.timingSafeEqual(verifier, account.verifier ?? '')) {
      this.recordFailure();
      return { ok: false, error: 'invalid-credentials' };
    }
    this.storage.remove('lock');
    return this.start(account, dataKey);
  }

  logout(): void {
    this.storage.closeSession();
    this._user.set(null);
  }

  /** Exclui a conta e todos os dados dela neste navegador (LGPD art. 18, VI). */
  async deleteAccount(): Promise<void> {
    const user = this._user();
    if (!user) return;
    await this.storage.flush(); // evita que uma gravação pendente recrie dados depois de apagados
    this.storage.clearScope(user.id);
    this.storage.set(
      'accounts',
      this.accounts().filter((a) => a.id !== user.id),
    );
    this.logout();
  }

  private async start(account: Account, dataKey: CryptoKey): Promise<AuthResult> {
    if (!(await this.storage.openSession(account.id, dataKey))) return { ok: false, error: 'storage-unavailable' };
    const user = toUser(account);
    this._user.set(user);
    return { ok: true, user };
  }

  private accounts(): Account[] {
    const list = this.storage.get<Account[]>('accounts');
    return Array.isArray(list) ? list : [];
  }

  private restore(): User | null {
    const id = this.storage.sessionUserId();
    const account = id ? this.accounts().find((a) => a.id === id) : undefined;
    if (id && !account) this.storage.closeSession();
    return account ? toUser(account) : null;
  }

  private lockRemainingMs(): number {
    const lock = this.storage.get<{ count: number; until: number }>('lock');
    return lock && lock.until > Date.now() ? lock.until - Date.now() : 0;
  }

  private recordFailure(): void {
    const prev = this.storage.get<{ count: number }>('lock')?.count ?? 0;
    const count = prev + 1;
    const until =
      count >= MAX_FREE_ATTEMPTS ? Date.now() + Math.min(BASE_LOCK_MS * 2 ** (count - MAX_FREE_ATTEMPTS), MAX_LOCK_MS) : 0;
    this.storage.set('lock', { count, until });
  }
}

/** Expõe só os campos públicos (nunca sal nem verificador). */
function toUser(a: Account): User {
  return { id: a.id, name: a.name, email: a.email };
}
