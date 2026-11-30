import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { LucideLogIn } from '@lucide/angular';
import { AppReloadService } from '../../core/services/app-reload.service';
import { AuthService, safeReturnUrl } from '../../core/services/auth.service';
import { CardComponent } from '../../shared/components/card/card.component';
import { DisclaimerComponent } from '../../shared/components/disclaimer/disclaimer.component';

/** Entrar (/entrar). Autenticação local, sem backend: ver aviso em auth.service.ts. */
@Component({
  selector: 'bm-login-page',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, CardComponent, DisclaimerComponent, LucideLogIn],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="bm-page">
      <div class="row justify-content-center">
        <div class="col-md-9 col-lg-6">
          <p class="bm-eyebrow">Bem-vinda(o) de volta</p>
          <h1 class="bm-page-title">Entrar</h1>
          <p class="bm-page-subtitle mb-4">Entre para continuar no seu ritmo.</p>

          <bm-card>
            <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
              <div class="mb-3">
                <label for="email" class="form-label fw-bold">E-mail</label>
                <input id="email" class="form-control" type="email" autocomplete="email" formControlName="email"
                  [attr.aria-invalid]="invalid('email') ? 'true' : null" />
                @if (invalid('email')) {
                  <p class="bm-error mt-1 mb-0" role="alert">Informe um e-mail válido.</p>
                }
              </div>

              <div class="mb-3">
                <label for="password" class="form-label fw-bold">Senha</label>
                <input id="password" class="form-control" type="password" autocomplete="current-password" formControlName="password"
                  [attr.aria-invalid]="invalid('password') ? 'true' : null" />
                @if (invalid('password')) {
                  <p class="bm-error mt-1 mb-0" role="alert">Informe a sua senha.</p>
                }
              </div>

              @if (motivo() === 'inatividade') {
                <p class="small bm-muted" role="status">Por segurança, encerramos sua sessão após um tempo sem uso.</p>
              }
              @if (error(); as message) {
                <p class="bm-error" role="alert">{{ message }}</p>
              }

              <button class="btn btn-primary btn-lg w-100" type="submit" [disabled]="busy()">
                <svg lucideLogIn [size]="18"></svg>{{ busy() ? 'Entrando…' : 'Entrar' }}
              </button>
            </form>
            <p class="small mt-3 mb-0">Ainda não tem conta? <a routerLink="/cadastro" class="fw-bold">Criar conta</a></p>
            <p class="small mt-2 mb-0"><a routerLink="/inicio">Conhecer o BurnoutMind</a></p>
          </bm-card>

          <bm-disclaimer class="mt-3">
            Versão de demonstração, sem servidor: a conta e os dados ficam apenas neste navegador, cifrados com a
            sua senha. Se esquecer a senha, os dados não podem ser recuperados. Veja a
            <a routerLink="/privacidade">Política de Privacidade</a>.
          </bm-disclaimer>
        </div>
      </div>
    </div>
  `,
})
export class LoginPageComponent {
  /** Vem de ?returnUrl= (withComponentInputBinding). */
  readonly returnUrl = input<string | undefined>();
  /** Vem de ?motivo= (ex.: inatividade). */
  readonly motivo = input<string | undefined>();

  private readonly auth = inject(AuthService);
  private readonly reloader = inject(AppReloadService);

  protected readonly error = signal<string | null>(null);
  protected readonly busy = signal(false);
  protected readonly form = new FormGroup({
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    password: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  });

  protected invalid(name: 'email' | 'password'): boolean {
    const c = this.form.controls[name];
    return c.touched && c.invalid;
  }

  protected async submit(): Promise<void> {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.busy()) return;

    this.busy.set(true);
    this.error.set(null);
    try {
      const { email, password } = this.form.getRawValue();
      const result = await this.auth.login(email, password);
      if (result.ok) {
        void this.reloader.reload(safeReturnUrl(this.returnUrl()));
        return;
      }
      this.form.controls.password.reset('');
      switch (result.error) {
        case 'locked':
          this.error.set(`Muitas tentativas. Tente de novo em ${result.retryAfterSec} segundos.`);
          break;
        case 'legacy-account':
          this.error.set('Esta conta foi criada antes da atualização de segurança. Crie a conta novamente.');
          break;
        case 'invalid-credentials':
          this.error.set('E-mail ou senha incorretos.');
          break;
        default:
          this.error.set('Não foi possível entrar. Verifique se o armazenamento do navegador está liberado.');
      }
    } catch {
      this.error.set('Não foi possível entrar. Este navegador precisa de conexão segura (HTTPS) para criptografia.');
    } finally {
      this.busy.set(false);
    }
  }
}
