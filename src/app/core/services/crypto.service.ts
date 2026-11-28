import { Injectable, InjectionToken, inject } from '@angular/core';

/**
 * Iterações do PBKDF2-SHA256. 600.000 é a recomendação atual da OWASP para SHA-256.
 * Os testes sobrescrevem com um valor baixo para ficarem rápidos.
 */
export const KDF_ITERATIONS = new InjectionToken<number>('KDF_ITERATIONS', {
  providedIn: 'root',
  factory: () => 600_000,
});

export interface DerivedSecrets {
  /** Verificador da senha (base64). Pode ser guardado: não revela a senha nem a chave dos dados. */
  verifier: string;
  /** Chave AES-GCM-256 dos dados do usuário. Nunca é gravada em disco. */
  dataKey: CryptoKey;
}

const enc = new TextEncoder();
const dec = new TextDecoder();
const FORMAT = 'v1';

/**
 * Primitivas de criptografia sobre a Web Crypto API (nativa do navegador, sem bibliotecas).
 *
 *  senha ──PBKDF2(salt, N iterações)──► chave-mestra ──HKDF("verifier")──► verificador (guardado)
 *                                                    └─HKDF("data-key") ──► chave AES-GCM (só em memória)
 *
 * Verificador e chave dos dados saem de rótulos HKDF diferentes: conhecer o verificador (que fica no
 * armazenamento) não permite recuperar a chave que decifra os dados.
 */
@Injectable({ providedIn: 'root' })
export class CryptoService {
  readonly iterations = inject(KDF_ITERATIONS);

  private get subtle(): SubtleCrypto {
    const subtle = globalThis.crypto?.subtle;
    if (!subtle) throw new Error('webcrypto-unavailable'); // exige HTTPS ou localhost
    return subtle;
  }

  randomBytes(length: number): Uint8Array {
    return globalThis.crypto.getRandomValues(new Uint8Array(length));
  }

  async deriveSecrets(password: string, salt: Uint8Array, iterations = this.iterations): Promise<DerivedSecrets> {
    const base = await this.subtle.importKey('raw', enc.encode(password.normalize('NFKC')), 'PBKDF2', false, [
      'deriveBits',
    ]);
    const master = await this.subtle.deriveBits(
      { name: 'PBKDF2', hash: 'SHA-256', salt: salt as BufferSource, iterations },
      base,
      256,
    );
    const hkdf = await this.subtle.importKey('raw', master, 'HKDF', false, ['deriveBits', 'deriveKey']);
    const params = (label: string) => ({
      name: 'HKDF',
      hash: 'SHA-256',
      salt: new Uint8Array(0) as BufferSource,
      info: enc.encode(label) as BufferSource,
    });
    const verifierBits = await this.subtle.deriveBits(params('bm-auth-verifier-v1'), hkdf, 256);
    const dataKey = await this.subtle.deriveKey(
      params('bm-data-key-v1'),
      hkdf,
      { name: 'AES-GCM', length: 256 },
      true, // exportável só para sobreviver a um reload da aba (ver StorageService.openSession)
      ['encrypt', 'decrypt'],
    );
    return { verifier: this.toBase64(verifierBits), dataKey };
  }

  /**
   * AES-256-GCM com IV aleatório de 96 bits. `aad` (dados autenticados adicionais) amarra o texto
   * cifrado à sua posição: copiar um valor cifrado para outra chave faz a decifragem falhar.
   * Formato: `v1.<iv>.<cifrado>` (base64).
   */
  async encrypt(key: CryptoKey, plaintext: string, aad: string): Promise<string> {
    const iv = this.randomBytes(12);
    const data = await this.subtle.encrypt(
      { name: 'AES-GCM', iv: iv as BufferSource, additionalData: enc.encode(aad) as BufferSource },
      key,
      enc.encode(plaintext),
    );
    return `${FORMAT}.${this.toBase64(iv)}.${this.toBase64(data)}`;
  }

  /** Lança erro se o formato, a chave, o `aad` ou o conteúdo (adulterado) não conferirem. */
  async decrypt(key: CryptoKey, payload: string, aad: string): Promise<string> {
    const [version, iv, data] = payload.split('.');
    if (version !== FORMAT || !iv || !data) throw new Error('invalid-payload');
    const plain = await this.subtle.decrypt(
      { name: 'AES-GCM', iv: this.fromBase64(iv) as BufferSource, additionalData: enc.encode(aad) as BufferSource },
      key,
      this.fromBase64(data) as BufferSource,
    );
    return dec.decode(plain);
  }

  exportKey(key: CryptoKey): Promise<JsonWebKey> {
    return this.subtle.exportKey('jwk', key);
  }

  importKey(jwk: JsonWebKey): Promise<CryptoKey> {
    return this.subtle.importKey('jwk', jwk, { name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt']);
  }

  /** Comparação em tempo constante (evita vazar, pelo tempo, quantos caracteres batem). */
  timingSafeEqual(a: string, b: string): boolean {
    let diff = a.length ^ b.length;
    for (let i = 0; i < Math.max(a.length, b.length); i++) {
      diff |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
    }
    return diff === 0;
  }

  toBase64(data: ArrayBuffer | Uint8Array): string {
    const bytes = data instanceof Uint8Array ? data : new Uint8Array(data);
    let binary = '';
    for (const b of bytes) binary += String.fromCharCode(b);
    return btoa(binary);
  }

  fromBase64(text: string): Uint8Array {
    return Uint8Array.from(atob(text), (c) => c.charCodeAt(0));
  }
}
