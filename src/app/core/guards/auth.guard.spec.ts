import { TestBed } from '@angular/core/testing';
import { UrlTree, provideRouter } from '@angular/router';
import { ensureWebCrypto } from '../../testing/webcrypto';
import { AuthService } from '../services/auth.service';
import { KDF_ITERATIONS } from '../services/crypto.service';
import { authGuard, guestGuard } from './auth.guard';

describe('authGuard / guestGuard', () => {
  beforeAll(ensureWebCrypto);
  beforeEach(() => {
    localStorage.clear();
    sessionStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: KDF_ITERATIONS, useValue: 1000 }],
    });
  });
  const run = (guard: typeof authGuard, url = '/calendario') =>
    TestBed.runInInjectionContext(() => guard({} as never, { url } as never));

  it('authGuard manda para /entrar guardando a rota pedida', () => {
    const tree = run(authGuard) as UrlTree;
    expect(tree.queryParams['returnUrl']).toBe('/calendario');
    expect(tree.toString()).toContain('/entrar');
  });

  it('authGuard libera quem está logado', async () => {
    await TestBed.inject(AuthService).register({ name: 'A', email: 'a@ex.com', password: 'senha-segura-1' });
    expect(run(authGuard)).toBe(true);
  });

  it('guestGuard manda quem já está logado para a Home', async () => {
    await TestBed.inject(AuthService).register({ name: 'A', email: 'a@ex.com', password: 'senha-segura-1' });
    expect((run(guestGuard) as UrlTree).toString()).toBe('/home');
  });
});
