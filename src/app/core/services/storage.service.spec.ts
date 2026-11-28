import { TestBed } from '@angular/core/testing';
import { ensureWebCrypto } from '../../testing/webcrypto';
import { AuthService } from './auth.service';
import { KDF_ITERATIONS } from './crypto.service';
import { StorageService } from './storage.service';

function configure() {
  TestBed.configureTestingModule({ providers: [{ provide: KDF_ITERATIONS, useValue: 1000 }] });
}
const scopedEntries = () =>
  Object.entries(localStorage).filter(([k]) => k.startsWith('bm:u:'));

describe('StorageService (cifrado)', () => {
  beforeAll(ensureWebCrypto);
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    configure();
  });

  it('grava os dados do usuário cifrados no disco, sem texto legível', async () => {
    await TestBed.inject(AuthService).register({ name: 'A', email: 'a@ex.com', password: 'senha-segura-1' });
    const storage = TestBed.inject(StorageService);
    storage.set('nota', { texto: 'segredo-123' });
    await storage.flush();

    const raw = scopedEntries().map(([, v]) => v).join('');
    expect(raw).toContain('v1.');
    expect(raw).not.toContain('segredo-123');
    expect(storage.get('nota')).toEqual({ texto: 'segredo-123' }); // leitura síncrona, do cache
  });

  it('descarta valores adulterados ou trocados de lugar', async () => {
    await TestBed.inject(AuthService).register({ name: 'A', email: 'a@ex.com', password: 'senha-segura-1' });
    const storage = TestBed.inject(StorageService);
    storage.set('um', 'valor-1');
    storage.set('dois', 'valor-2');
    await storage.flush();

    const [[k1, v1], [k2]] = scopedEntries();
    localStorage.setItem(k2, v1); // copia o cifrado de uma chave para outra

    TestBed.resetTestingModule();
    configure();
    await TestBed.inject(StorageService).restoreSession();
    const reopened = TestBed.inject(StorageService);
    const values = [reopened.get('um'), reopened.get('dois')];
    expect(values.filter((v) => v !== null)).toHaveLength(1); // só a entrada íntegra sobrevive
    expect(k1).not.toBe(k2);
  });

  it('chaves globais (contas) ficam em texto simples; sem sessão, nada é lido do cache', () => {
    const storage = TestBed.inject(StorageService);
    storage.set('accounts', [{ id: '1' }]);
    expect(localStorage.getItem('bm:accounts')).toContain('"id"');
    expect(storage.get('nota')).toBeNull();
  });
});
