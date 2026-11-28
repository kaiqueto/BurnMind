import { TestBed } from '@angular/core/testing';
import { ensureWebCrypto } from '../../testing/webcrypto';
import { CryptoService, KDF_ITERATIONS } from './crypto.service';

describe('CryptoService', () => {
  let crypto: CryptoService;
  const salt = new Uint8Array(16).fill(7);

  beforeAll(ensureWebCrypto);
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [{ provide: KDF_ITERATIONS, useValue: 1000 }] });
    crypto = TestBed.inject(CryptoService);
  });

  it('deriva o mesmo resultado para a mesma senha e sal, e outro para senha diferente', async () => {
    const a = await crypto.deriveSecrets('senha-forte-1', salt);
    const b = await crypto.deriveSecrets('senha-forte-1', salt);
    const c = await crypto.deriveSecrets('outra-senha-2', salt);
    expect(a.verifier).toBe(b.verifier);
    expect(a.verifier).not.toBe(c.verifier);
  });

  it('sal diferente gera verificador diferente', async () => {
    const a = await crypto.deriveSecrets('senha-forte-1', salt);
    const b = await crypto.deriveSecrets('senha-forte-1', new Uint8Array(16).fill(9));
    expect(a.verifier).not.toBe(b.verifier);
  });

  it('o verificador não é a chave dos dados', async () => {
    const { verifier, dataKey } = await crypto.deriveSecrets('senha-forte-1', salt);
    const jwk = await crypto.exportKey(dataKey);
    expect(jwk.k).toBeTruthy();
    expect(verifier).not.toContain(jwk.k!);
  });

  it('cifra e decifra; o texto cifrado não contém o original e muda a cada vez (IV aleatório)', async () => {
    const { dataKey } = await crypto.deriveSecrets('senha-forte-1', salt);
    const one = await crypto.encrypt(dataKey, 'meu segredo', 'bm:u:1:nota');
    const two = await crypto.encrypt(dataKey, 'meu segredo', 'bm:u:1:nota');
    expect(one).not.toContain('segredo');
    expect(one).not.toBe(two);
    expect(await crypto.decrypt(dataKey, one, 'bm:u:1:nota')).toBe('meu segredo');
  });

  it('rejeita chave errada, AAD diferente e conteúdo adulterado', async () => {
    const { dataKey } = await crypto.deriveSecrets('senha-forte-1', salt);
    const other = (await crypto.deriveSecrets('outra-senha-2', salt)).dataKey;
    const payload = await crypto.encrypt(dataKey, 'meu segredo', 'bm:u:1:nota');

    await expect(crypto.decrypt(other, payload, 'bm:u:1:nota')).rejects.toBeTruthy();
    await expect(crypto.decrypt(dataKey, payload, 'bm:u:1:outra')).rejects.toBeTruthy();

    const [v, iv, ct] = payload.split('.');
    const flipped = (ct[0] === 'A' ? 'B' : 'A') + ct.slice(1);
    await expect(crypto.decrypt(dataKey, `${v}.${iv}.${flipped}`, 'bm:u:1:nota')).rejects.toBeTruthy();
  });

  it('exporta e reimporta a chave', async () => {
    const { dataKey } = await crypto.deriveSecrets('senha-forte-1', salt);
    const payload = await crypto.encrypt(dataKey, 'x', 'aad');
    const again = await crypto.importKey(await crypto.exportKey(dataKey));
    expect(await crypto.decrypt(again, payload, 'aad')).toBe('x');
  });

  it('timingSafeEqual compara corretamente', () => {
    expect(crypto.timingSafeEqual('abc', 'abc')).toBe(true);
    expect(crypto.timingSafeEqual('abc', 'abd')).toBe(false);
    expect(crypto.timingSafeEqual('abc', 'abcd')).toBe(false);
  });
});
