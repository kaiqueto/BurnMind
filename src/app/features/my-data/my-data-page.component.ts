import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { LucideDownload, LucideShieldOff, LucideTrash2 } from '@lucide/angular';
import { AppReloadService } from '../../core/services/app-reload.service';
import { AuthService } from '../../core/services/auth.service';
import { ConsentService } from '../../core/services/consent.service';
import { PageHeaderComponent } from '../../layout/components/page-header/page-header.component';
import { CardComponent } from '../../shared/components/card/card.component';
import { DisclaimerComponent } from '../../shared/components/disclaimer/disclaimer.component';
import { CheckInService } from '../check-in/services/check-in.service';
import { RegionService } from '../nearby-care/services/region.service';
import { QuestionnaireService } from '../questionnaire/services/questionnaire.service';

/** Meus dados (/meus-dados): acesso, portabilidade, revogação e exclusão (LGPD art. 18). */
@Component({
  selector: 'bm-my-data-page',
  standalone: true,
  imports: [RouterLink, PageHeaderComponent, CardComponent, DisclaimerComponent, LucideDownload, LucideShieldOff, LucideTrash2],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="bm-page">
      <bm-page-header
        eyebrow="Privacidade"
        backLink="/home"
        title="Meus dados"
        subtitle="Você decide o que fica guardado e por quanto tempo."
      />

      <div class="row g-4">
        <div class="col-lg-6 d-flex flex-column gap-4">
          <bm-card>
            <h2 class="bm-card-title">O que está salvo neste navegador</h2>
            <ul class="mb-0">
              <li>Conta: {{ account()?.name }} ({{ account()?.email }})</li>
              <li>Check-ins: {{ checkInCount() }}</li>
              <li>Questionários respondidos: {{ submissionCount() }}</li>
              <li>Região informada: {{ region() || 'não informada' }}</li>
              <li>Consentimento: {{ consentText() }}</li>
            </ul>
          </bm-card>

          <bm-card>
            <h2 class="bm-card-title">Levar meus dados</h2>
            <p class="bm-muted mb-2">Baixe uma cópia de tudo em um arquivo JSON.</p>
            <p class="small bm-muted">
              Atenção: o arquivo baixado <strong>não é criptografado</strong> e contém dados de saúde. Guarde em
              local seguro e não envie por canais abertos.
            </p>
            <button type="button" class="btn btn-primary" (click)="exportData()">
              <svg lucideDownload [size]="18"></svg>Exportar meus dados
            </button>
          </bm-card>
        </div>

        <div class="col-lg-6 d-flex flex-column gap-4">
          <bm-card>
            <h2 class="bm-card-title">Revogar consentimento</h2>
            <p class="bm-muted">
              Você deixa de poder responder ao questionário até consentir de novo. Seus registros não são apagados.
            </p>
            <button type="button" class="btn btn-outline-secondary" [disabled]="!hasConsent()" (click)="revoke()">
              <svg lucideShieldOff [size]="18"></svg>Revogar consentimento
            </button>
          </bm-card>

          <bm-card tone="brand-soft">
            <h2 class="bm-card-title">Apagar minha conta e meus dados</h2>
            <p>Remove a conta, os check-ins, as respostas, a região informada e o consentimento deste navegador. Não dá para desfazer.</p>
            @if (!confirmingDelete()) {
              <button type="button" class="btn btn-outline-secondary" (click)="confirmingDelete.set(true)">
                <svg lucideTrash2 [size]="18"></svg>Apagar tudo
              </button>
            } @else {
              <p class="fw-bold" role="alert">Tem certeza? Tudo será apagado.</p>
              <div class="d-flex gap-2">
                <button type="button" class="btn btn-primary" (click)="deleteAll()">Sim, apagar tudo</button>
                <button type="button" class="btn btn-outline-secondary" (click)="confirmingDelete.set(false)">Cancelar</button>
              </div>
            }
          </bm-card>
        </div>
      </div>

      <bm-disclaimer class="mt-4">
        Versão de demonstração: os dados ficam só neste navegador, cifrados com a sua senha. Veja a
        <a routerLink="/privacidade">Política de Privacidade</a>.
      </bm-disclaimer>
    </div>
  `,
})
export class MyDataPageComponent {
  private readonly auth = inject(AuthService);
  private readonly consent = inject(ConsentService);
  private readonly checkIns = inject(CheckInService);
  private readonly questionnaire = inject(QuestionnaireService);
  private readonly regionService = inject(RegionService);
  private readonly router = inject(Router);
  private readonly reloader = inject(AppReloadService);
  private readonly document = inject(DOCUMENT);

  protected readonly confirmingDelete = signal(false);
  protected readonly account = this.auth.user;
  protected readonly hasConsent = this.consent.hasConsent;
  protected readonly region = this.regionService.region;
  protected readonly checkInCount = computed(() => this.checkIns.checkIns().length);
  protected readonly submissionCount = computed(() => this.questionnaire.submissions().length);
  protected readonly consentText = computed(() => {
    const at = this.consent.consentAt();
    return at ? `dado em ${new Date(at).toLocaleDateString('pt-BR')}` : 'não dado';
  });

  /** Estrutura exportada (portabilidade). Pública para teste. */
  buildExport() {
    return {
      exportedAt: new Date().toISOString(),
      account: this.auth.user(),
      consentAt: this.consent.consentAt(),
      checkIns: this.checkIns.checkIns(),
      questionnaireSubmissions: this.questionnaire.submissions(),
      region: this.regionService.region() || null,
    };
  }

  protected exportData(): void {
    const blob = new Blob([JSON.stringify(this.buildExport(), null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = this.document.createElement('a');
    link.href = url;
    link.download = 'meus-dados-burnoutmind.json';
    link.click();
    URL.revokeObjectURL(url);
  }

  protected revoke(): void {
    this.consent.revoke();
    void this.router.navigateByUrl('/boas-vindas');
  }

  protected async deleteAll(): Promise<void> {
    await this.auth.deleteAccount();
    void this.reloader.reload('/entrar');
  }
}
