import { TestBed } from '@angular/core/testing';
import { ensureWebCrypto } from '../../testing/webcrypto';
import { KDF_ITERATIONS } from './crypto.service';
import { AuthService, safeReturnUrl } from './auth.service';
import { StorageService } from './storage.service';

const PASSWORD = 'senha-segura-1';

function configure() {
  TestBed.configureTestingModule({ providers: [{ provide: KDF_ITERATIONS, useValue: 1000 }] });
}

describe('AuthService', () => {
  beforeAll(ensureWebCrypto);
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    configure();
  });

  it('cadastra, normaliza o e-mail e inicia a sessão', async () => {
    const auth = TestBed.inject(AuthService);
    const result = await auth.register({ name: ' Maria Silva ', email: '  Maria@Ex.com ', password: PASSWORD });
    expect(result.ok).toBe(true);
    expect(auth.user()).toMatchObject({ name: 'Maria Silva', email: 'maria@ex.com' });
    expect(auth.isAuthenticated()).toBe(true);
  });

  it('nunca grava a senha, e o usuário público não expõe sal nem verificador', async () => {
    const auth = TestBed.inject(AuthService);
    await auth.register({ name: 'A', email: 'a@ex.com', password: PASSWORD });
    expect(JSON.stringify(localStorage)).not.toContain(PASSWORD);
    expect(Object.keys(auth.user()!).sort()).toEqual(['email', 'id', 'name']);
  });

  it('não permite dois cadastros com o mesmo e-mail', async () => {
    const auth = TestBed.inject(AuthService);
    await auth.register({ name: 'A', email: 'a@ex.com', password: PASSWORD });
    auth.logout();
    expect(await auth.register({ name: 'B', email: 'A@ex.com', password: PASSWORD })).toEqual({
      ok: false,
      error: 'email-in-use',
    });
  });

  it('login exige a senha certa', async () => {
    const auth = TestBed.inject(AuthService);
    await auth.register({ name: 'A', email: 'a@ex.com', password: PASSWORD });
    auth.logout();
    expect(await auth.login('a@ex.com', 'senha-errada-99')).toEqual({ ok: false, error: 'invalid-credentials' });
    expect(await auth.login('x@ex.com', PASSWORD)).toEqual({ ok: false, error: 'invalid-credentials' });
    expect(auth.isAuthenticated()).toBe(false);
    expect((await auth.login('a@ex.com', PASSWORD)).ok).toBe(true);
    expect(auth.isAuthenticated()).toBe(true);
  });

  it('bloqueia após 5 falhas seguidas, mesmo com a senha certa', async () => {
    const auth = TestBed.inject(AuthService);
    await auth.register({ name: 'A', email: 'a@ex.com', password: PASSWORD });
    auth.logout();
    for (let i = 0; i < 5; i++) await auth.login('a@ex.com', 'errada-errada');
    const locked = await auth.login('a@ex.com', PASSWORD);
    expect(locked).toMatchObject({ ok: false, error: 'locked' });
  });

  it('conta de versão anterior (sem verificador) pede novo cadastro', async () => {
    localStorage.setItem('bm:accounts', JSON.stringify([{ id: 'old', name: 'Ana', email: 'ana@ex.com' }]));
    expect(await TestBed.inject(AuthService).login('ana@ex.com', PASSWORD)).toEqual({
      ok: false,
      error: 'legacy-account',
    });
  });

  it('isola os dados de cada usuário e os mantém cifrados entre sessões', async () => {
    const auth = TestBed.inject(AuthService);
    const storage = TestBed.inject(StorageService);
    await auth.register({ name: 'A', email: 'a@ex.com', password: PASSWORD });
    storage.set('checkins', [1]);
    await storage.flush();
    auth.logout();
    await auth.register({ name: 'B', email: 'b@ex.com', password: PASSWORD });
    expect(storage.get('checkins')).toBeNull();
    auth.logout();
    await auth.login('a@ex.com', PASSWORD);
    expect(storage.get('checkins')).toEqual([1]);
  });

  it('apaga a conta e todos os dados dela', async () => {
    const auth = TestBed.inject(AuthService);
    const storage = TestBed.inject(StorageService);
    await auth.register({ name: 'A', email: 'a@ex.com', password: PASSWORD });
    storage.set('checkins', [1]);
    storage.set('consentAt', '2026-01-01T00:00:00Z');
    await auth.deleteAccount();
    expect(auth.isAuthenticated()).toBe(false);
    expect(await auth.login('a@ex.com', PASSWORD)).toEqual({ ok: false, error: 'invalid-credentials' });
    expect(Object.keys(localStorage).filter((k) => k.startsWith('bm:u:'))).toEqual([]);
  });

  it('restaura a sessão da aba ao reiniciar a aplicação', async () => {
    const first = TestBed.inject(AuthService);
    const storage = TestBed.inject(StorageService);
    await first.register({ name: 'Maria', email: 'm@ex.com', password: PASSWORD });
    storage.set('checkins', [1]);
    await storage.flush();

    TestBed.resetTestingModule();
    configure();
    await TestBed.inject(StorageService).restoreSession();
    const again = TestBed.inject(AuthService);
    expect(again.user()?.name).toBe('Maria');
    expect(TestBed.inject(StorageService).get('checkins')).toEqual([1]);
  });

  it('fechar a aba (sessionStorage vazio) encerra a sessão', async () => {
    await TestBed.inject(AuthService).register({ name: 'Maria', email: 'm@ex.com', password: PASSWORD });
    sessionStorage.clear();
    TestBed.resetTestingModule();
    configure();
    await TestBed.inject(StorageService).restoreSession();
    expect(TestBed.inject(AuthService).isAuthenticated()).toBe(false);
  });
});

describe('safeReturnUrl', () => {
  it('aceita só rotas internas', () => {
    expect(safeReturnUrl('/calendario')).toBe('/calendario');
    expect(safeReturnUrl('https://malicioso.com')).toBe('/home');
    expect(safeReturnUrl('//malicioso.com')).toBe('/home');
    expect(safeReturnUrl('/entrar')).toBe('/home');
    expect(safeReturnUrl(undefined)).toBe('/home');
  });
});
