import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LucideCalendar, LucideInfo, LucideLogIn, LucidePenLine, LucideShieldCheck } from '@lucide/angular';
import { BrandComponent } from '../../shared/components/brand/brand.component';
import { CardComponent } from '../../shared/components/card/card.component';
import { ChipComponent } from '../../shared/components/chip/chip.component';
import { DisclaimerComponent } from '../../shared/components/disclaimer/disclaimer.component';

/**
 * Apresentação do serviço (/inicio), antes do login. Pública.
 * Só descreve o que o app faz e seus limites; não traz fato de saúde novo (RN-08 não se aplica).
 */
@Component({
  selector: 'bm-intro-page',
  standalone: true,
  imports: [
    RouterLink,
    BrandComponent,
    CardComponent,
    ChipComponent,
    DisclaimerComponent,
    LucideCalendar,
    LucideInfo,
    LucideLogIn,
    LucidePenLine,
    LucideShieldCheck,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="bm-page">
      <section class="text-center mx-auto mb-5" style="max-width: 44rem" aria-labelledby="intro-title">
        <bm-brand class="mb-3 d-inline-block" />
        <p class="bm-eyebrow">No seu ritmo</p>
        <h1 id="intro-title" class="bm-page-title">Cuidar começa por entender</h1>
        <p class="bm-page-subtitle mb-4">
          Um espaço para conhecer o burnout, observar o seu cotidiano e encontrar possibilidades de cuidado.
          Sem metas de produtividade e sem transformar cansaço em culpa.
        </p>
        <div class="d-flex flex-wrap justify-content-center gap-2">
          <a class="btn btn-primary btn-lg" routerLink="/entrar"><svg lucideLogIn [size]="18" aria-hidden="true"></svg>Entrar</a>
          <a class="btn btn-outline-secondary btn-lg" routerLink="/cadastro">Criar conta</a>
        </div>
      </section>

      <section aria-labelledby="how-title" class="mb-5">
        <h2 id="how-title" class="bm-card-title mb-3">O que você encontra aqui</h2>
        <div class="row g-4">
          <div class="col-md-6 col-lg-4">
            <bm-card class="h-100 d-block">
              <h3 class="bm-card-title fs-5">Check-in e calendário</h3>
              <p class="bm-muted mb-0">Registre como o dia foi e acompanhe os seus registros ao longo do tempo.</p>
            </bm-card>
          </div>
          <div class="col-md-6 col-lg-4">
            <bm-card class="h-100 d-block">
              <h3 class="bm-card-title fs-5">Questionário de autorrelato</h3>
              <p class="bm-muted mb-0">
                Você conta como se percebeu nos últimos 14 dias e vê um retorno educativo, sem pontuação clínica.
              </p>
            </bm-card>
          </div>
          <div class="col-md-6 col-lg-4">
            <bm-card class="h-100 d-block">
              <h3 class="bm-card-title fs-5">Perfis e biblioteca</h3>
              <p class="bm-muted mb-0">
                Textos educativos sobre burnout, ansiedade, depressão, estresse crônico e sono, com fontes oficiais.
              </p>
            </bm-card>
          </div>
          <div class="col-md-6 col-lg-6">
            <bm-card class="h-100 d-block">
              <h3 class="bm-card-title fs-5">Chat educativo</h3>
              <p class="bm-muted mb-0">
                Um assistente para conversar e tirar dúvidas. As respostas podem ter limitações, e em situação de
                risco ele indica o CVV (188) e o SAMU (192).
              </p>
            </bm-card>
          </div>
          <div class="col-md-12 col-lg-6">
            <bm-card class="h-100 d-block">
              <h3 class="bm-card-title fs-5">Assistência próxima</h3>
              <p class="bm-muted mb-0">Caminhos de acolhimento na rede de saúde, para quando você quiser apoio.</p>
            </bm-card>
          </div>
        </div>
      </section>

      <div class="row g-4 mb-4">
        <div class="col-lg-6">
          <bm-card tone="care-soft" class="h-100 d-block">
            <h2 class="bm-card-title">Informação, não diagnóstico</h2>
            <p class="mb-0">
              Os conteúdos, os perfis e o chat apoiam a reflexão. Não substituem diagnóstico, tratamento ou
              acompanhamento profissional. Procure um serviço de saúde quando precisar.
            </p>
          </bm-card>
        </div>
        <div class="col-lg-6">
          <bm-card tone="brand-soft" class="h-100 d-block">
            <h2 class="bm-card-title">Por que pedimos uma conta</h2>
            <p>
              Para guardar os seus registros com privacidade. Esta é uma versão de demonstração, sem servidor: os
              dados ficam apenas neste navegador, cifrados com a sua senha.
            </p>
            <bm-chip><svg lucideShieldCheck [size]="14" aria-hidden="true"></svg>Você escolhe o que compartilhar</bm-chip>
          </bm-card>
        </div>
      </div>

      <bm-disclaimer class="mb-4">
        Se esquecer a senha, os dados não podem ser recuperados. Leia a
        <a routerLink="/privacidade">Política de Privacidade</a> e saiba <a routerLink="/sobre">mais sobre o projeto</a>.
      </bm-disclaimer>

      <div class="text-center">
        <a class="btn btn-primary" routerLink="/cadastro">Começar agora</a>
        <p class="small mt-2 mb-0">Já tem conta? <a routerLink="/entrar" class="fw-bold">Entrar</a></p>
      </div>
    </div>
  `,
})
export class IntroPageComponent {}
