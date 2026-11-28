import { Injectable, inject, signal } from '@angular/core';
import { CryptoService } from './crypto.service';

/** Chaves compartilhadas, em texto simples (não são dados de saúde): lista de contas e bloqueio de login. */
const GLOBAL_KEYS = new Set(['accounts', 'lock']);
const PREFIX = 'bm:';
/** A sessão (id + chave dos dados) vive em sessionStorage: some ao fechar a aba. */
const SESSION_KEY = 'bm:session';

/**
 * Armazenamento do app. API síncrona (get/set/remove), com criptografia por trás.
 *
 * Dados de um usuário logado:
 *  - ficam no localStorage CIFRADOS (AES-GCM-256) em `bm:u:<id>:<chave>`;
 *  - ao abrir a sessão são decifrados uma vez para um cache em memória, de onde `get` lê;
 *  - `set`/`remove` atualizam o cache na hora e gravam o valor cifrado em segundo plano (fila em ordem).
 *    Use `flush()` antes de recarregar a página para garantir que tudo foi gravado.
 *
 * Sem usuário logado (ex.: testes), mantém o comportamento antigo: texto simples em `bm:<chave>`.
 */
@Injectable({ providedIn: 'root' })
export class StorageService {
  private readonly crypto = inject(CryptoService);

  private scope: string | null = null;
  private key: CryptoKey | null = null;
  private readonly cache = new Map<string, string>();
  private queue: Promise<void> = Promise.resolve();

  /** true se alguma gravação cifrada falhou (cota cheia, storage bloqueado). */
  readonly persistFailed = signal(false);

  // ---------- Sessão ----------

  /** Id do usuário com sessão aberta, ou null. */
  sessionUserId(): string | null {
    return this.scope;
  }

  /** Recupera a sessão da aba após um reload. Chamado no início da aplicação. */
  async restoreSession(): Promise<void> {
    try {
      const raw = sessionStorage.getItem(SESSION_KEY);
      if (!raw) return;
      const { id, jwk } = JSON.parse(raw) as { id: string; jwk: JsonWebKey };
      await this.unlock(id, await this.crypto.importKey(jwk));
    } catch {
      this.closeSession();
    }
  }

  /** Abre a sessão do usuário com a chave derivada da senha e carrega os dados dele. */
  async openSession(userId: string, key: CryptoKey): Promise<boolean> {
    try {
      const jwk = await this.crypto.exportKey(key);
      sessionStorage.setItem(SESSION_KEY, JSON.stringify({ id: userId, jwk }));
    } catch {
      return false;
    }
    await this.unlock(userId, key);
    return true;
  }

  /** Esquece a chave e os dados em memória. O que já foi gravado continua cifrado no disco. */
  closeSession(): void {
    this.scope = null;
    this.key = null;
    this.cache.clear();
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch {
      /* ignora */
    }
  }

  /** Resolve quando todas as gravações pendentes terminaram. */
  flush(): Promise<void> {
    return this.queue;
  }

  // ---------- Leitura e escrita ----------

  get<T>(key: string): T | null {
    try {
      const raw = this.isScoped(key) ? (this.cache.get(key) ?? null) : localStorage.getItem(this.plainKey(key));
      return raw === null ? null : (JSON.parse(raw) as T);
    } catch {
      return null;
    }
  }

  set<T>(key: string, value: T): boolean {
    let json: string;
    try {
      json = JSON.stringify(value);
    } catch {
      return false;
    }
    if (!this.isScoped(key)) {
      try {
        localStorage.setItem(this.plainKey(key), json);
        return true;
      } catch {
        return false;
      }
    }
    this.cache.set(key, json);
    this.enqueue(this.scopedKey(key), json);
    return true;
  }

  remove(key: string): void {
    if (!this.isScoped(key)) {
      try {
        localStorage.removeItem(this.plainKey(key));
      } catch {
        /* ignora */
      }
      return;
    }
    this.cache.delete(key);
    this.enqueue(this.scopedKey(key), null);
  }

  /** Apaga do disco todos os dados de um usuário (direito de exclusão — LGPD art. 18). */
  clearScope(userId: string): void {
    try {
      const scopePrefix = `${PREFIX}u:${userId}:`;
      for (let i = localStorage.length - 1; i >= 0; i--) {
        const k = localStorage.key(i);
        if (k?.startsWith(scopePrefix)) localStorage.removeItem(k);
      }
    } catch {
      /* ignora */
    }
    if (userId === this.scope) this.cache.clear();
  }

  // ---------- Internos ----------

  private async unlock(userId: string, key: CryptoKey): Promise<void> {
    this.scope = userId;
    this.key = key;
    this.cache.clear();

    const scopePrefix = `${PREFIX}u:${userId}:`;
    const entries: [string, string][] = [];
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        const v = k ? localStorage.getItem(k) : null;
        if (k?.startsWith(scopePrefix) && v !== null) entries.push([k, v]);
      }
    } catch {
      return;
    }
    for (const [k, payload] of entries) {
      try {
        this.cache.set(k.slice(scopePrefix.length), await this.crypto.decrypt(key, payload, k));
      } catch {
        /* chave errada, formato antigo ou valor adulterado (GCM detecta): descarta a entrada */
      }
    }
  }

  /** Grava (ou remove, se `json` for null) em segundo plano, em ordem, com a chave capturada agora. */
  private enqueue(storageKey: string, json: string | null): void {
    const key = this.key;
    this.queue = this.queue
      .then(async () => {
        if (json === null) localStorage.removeItem(storageKey);
        else if (key) localStorage.setItem(storageKey, await this.crypto.encrypt(key, json, storageKey));
      })
      .catch(() => this.persistFailed.set(true));
  }

  private isScoped(key: string): boolean {
    return !GLOBAL_KEYS.has(key) && this.scope !== null && this.key !== null;
  }

  private scopedKey(key: string): string {
    return `${PREFIX}u:${this.scope}:${key}`;
  }

  private plainKey(key: string): string {
    return PREFIX + key;
  }
}
