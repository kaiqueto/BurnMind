import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { LucideUserPlus } from '@lucide/angular';
import { AppReloadService } from '../../core/services/app-reload.service';
import { AuthService, MIN_PASSWORD_LENGTH } from '../../core/services/auth.service';
import { CardComponent } from '../../shared/components/card/card.component';
import { DisclaimerComponent } from '../../shared/components/disclaimer/disclaimer.component';

/** Criar conta (/cadastro). Autenticação local, sem backend: ver aviso em auth.service.ts. Coleta o mínimo (LGPD art. 6º, III). */
@Component({
  selector: 'bm-register-page',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, CardComponent, DisclaimerComponent, LucideUserPlus],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="bm-page">
      <div class="row justify-content-center">
        <div class="col-md-9 col-lg-6">
          <p class="bm-eyebrow">Um espaço para você</p>
          <h1 class="bm-page-title">Criar conta</h1>
          <p class="bm-page-subtitle mb-4">Pedimos só o necessário: nome, e-mail e senha.</p>

          <bm-card>
            <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
              <div class="mb-3">
                <label for="name" class="form-label fw-bold">Nome</label>
                <input id="name" class="form-control" type="text" autocomplete="given-name" formControlName="name"
                  [attr.aria-invalid]="invalid('name') ? 'true' : null" />
                @if (invalid('name')) {
                  <p class="bm-error mt-1 mb-0" role="alert">Informe seu nome (até 60 caracteres).</p>
                }
              </div>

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
                <input id="password" class="form-control" type="password" autocomplete="new-password" formControlName="password"
                  [attr.aria-invalid]="invalid('password') ? 'true' : null" aria-describedby="password-help" />
                <div id="password-help" class="form-text">
                  Mínimo de {{ minPassword }} caracteres. Ela cifra seus dados e não pode ser recuperada: se
                  esquecer, os dados se perdem.
                </div>
                @if (invalid('password')) {
                  <p class="bm-error mt-1 mb-0" role="alert">A senha deve ter ao menos {{ minPassword }} caracteres.</p>
                }
              </div>

              <div class="form-check mb-3">
                <input id="privacy" class="form-check-input" type="checkbox" formControlName="privacy"
                  [attr.aria-invalid]="invalid('privacy') ? 'true' : null" />
                <label class="form-check-label" for="privacy">
                  Li a <a routerLink="/privacidade" target="_blank">Política de Privacidade</a>.
                </label>
                @if (invalid('privacy')) {
                  <p class="bm-error mt-1 mb-0" role="alert">Marque a caixa para criar a conta.</p>
                }
              </div>

              @if (error(); as message) {
                <p class="bm-error" role="alert">{{ message }}</p>
              }

              <button class="btn btn-primary btn-lg w-100" type="submit" [disabled]="busy()">
                <svg lucideUserPlus [size]="18"></svg>{{ busy() ? 'Criando…' : 'Criar conta' }}
              </button>
            </form>
            <p class="small mt-3 mb-0">Já tem conta? <a routerLink="/entrar" class="fw-bold">Entrar</a></p>
          </bm-card>

          <bm-disclaimer class="mt-3">
            Versão de demonstração, sem servidor: a conta e os dados ficam apenas neste navegador, cifrados com a
            sua senha. A senha em si nunca é guardada.
          </bm-disclaimer>
        </div>
      </div>
    </div>
  `,
})
export class RegisterPageComponent {
  private readonly auth = inject(AuthService);
  private readonly reloader = inject(AppReloadService);

  protected readonly minPassword = MIN_PASSWORD_LENGTH;
  protected readonly error = signal<string | null>(null);
  protected readonly busy = signal(false);
  protected readonly form = new FormGroup({
    name: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.maxLength(60), Validators.pattern(/\S/)],
    }),
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    password: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(MIN_PASSWORD_LENGTH)] }),
    privacy: new FormControl(false, { nonNullable: true, validators: [Validators.requiredTrue] }),
  });

  protected invalid(name: 'name' | 'email' | 'password' | 'privacy'): boolean {
    const c = this.form.controls[name];
    return c.touched && c.invalid;
  }

  protected async submit(): Promise<void> {
    this.form.markAllAsTouched();
    if (this.form.invalid || this.busy()) return;

    this.busy.set(true);
    this.error.set(null);
    try {
      const { name, email, password } = this.form.getRawValue();
      const result = await this.auth.register({ name, email, password });
      if (result.ok) {
        // Conta nova ainda não deu o consentimento do questionário → boas-vindas.
        void this.reloader.reload('/boas-vindas');
        return;
      }
      this.error.set(
        result.error === 'email-in-use'
          ? 'Já existe uma conta com esse e-mail neste navegador. Tente entrar.'
          : 'Não foi possível criar a conta. Verifique se o armazenamento do navegador está liberado.',
      );
    } catch {
      this.error.set('Não foi possível criar a conta. Este navegador precisa de conexão segura (HTTPS) para criptografia.');
    } finally {
      this.busy.set(false);
    }
  }
}
