import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { AppReloadService } from '../../core/services/app-reload.service';
import { AuthService } from '../../core/services/auth.service';
import { KDF_ITERATIONS } from '../../core/services/crypto.service';
import { ensureWebCrypto } from '../../testing/webcrypto';
import { LoginPageComponent } from './login-page.component';

const PASSWORD = 'senha-segura-1';

describe('LoginPageComponent', () => {
  beforeAll(ensureWebCrypto);

  async function setup() {
    localStorage.clear();
    sessionStorage.clear();
    const reload = vi.fn();
    await TestBed.configureTestingModule({
      imports: [LoginPageComponent],
      providers: [
        provideRouter([]),
        { provide: AppReloadService, useValue: { reload } },
        { provide: KDF_ITERATIONS, useValue: 1000 },
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(LoginPageComponent);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const fill = (id: string, value: string) => {
      const input = el.querySelector(`#${id}`) as HTMLInputElement;
      input.value = value;
      input.dispatchEvent(new Event('input'));
    };
    const submit = () => {
      el.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
      fixture.detectChanges();
    };
    return { fixture, el, reload, fill, submit };
  }

  it('valida e-mail e senha antes de entrar', async () => {
    const { el, reload, submit } = await setup();
    submit();
    expect(el.querySelectorAll('[role=alert]').length).toBeGreaterThan(0);
    expect(reload).not.toHaveBeenCalled();
  });

  it('mostra erro genérico para credenciais inválidas (não revela se o e-mail existe)', async () => {
    const { fixture, el, reload, fill, submit } = await setup();
    fill('email', 'x@ex.com');
    fill('password', PASSWORD);
    submit();
    await vi.waitFor(() => {
      fixture.detectChanges();
      expect(el.textContent).toContain('E-mail ou senha incorretos.');
    });
    expect(reload).not.toHaveBeenCalled();
  });

  it('entra com a senha certa e recarrega na Home', async () => {
    const { reload, fill, submit } = await setup();
    const auth = TestBed.inject(AuthService);
    await auth.register({ name: 'Maria', email: 'm@ex.com', password: PASSWORD });
    auth.logout();
    fill('email', 'm@ex.com');
    fill('password', PASSWORD);
    submit();
    await vi.waitFor(() => expect(reload).toHaveBeenCalledWith('/home'));
  });
});
