/**
 * Helper de testes: garante `crypto.subtle` (Web Crypto) mesmo em ambientes jsdom que não o expõem.
 * Uso: `beforeAll(ensureWebCrypto)` nos specs que usam criptografia.
 */
export async function ensureWebCrypto(): Promise<void> {
  if (globalThis.crypto?.subtle) return;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const nodeCrypto: any = await import(/* @vite-ignore */ 'node:crypto' as string);
  Object.defineProperty(globalThis, 'crypto', { value: nodeCrypto.webcrypto, configurable: true });
}
