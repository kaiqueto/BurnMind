import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PageHeaderComponent } from '../../layout/components/page-header/page-header.component';
import { CardComponent } from '../../shared/components/card/card.component';
import { DisclaimerComponent } from '../../shared/components/disclaimer/disclaimer.component';

/**
 * Política de Privacidade (/privacidade) — LGPD (Lei 13.709/2018).
 * [PENDENTE — REVISÃO JURÍDICA] Rascunho para a versão de demonstração. Preencher controlador,
 * encarregado (DPO) e contato, e validar os textos com a área jurídica antes de qualquer uso real.
 */
@Component({
  selector: 'bm-privacy-page',
  standalone: true,
  imports: [RouterLink, PageHeaderComponent, CardComponent, DisclaimerComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="bm-page">
      <bm-page-header
        eyebrow="Privacidade"
        backLink="/sobre"
        title="Política de Privacidade"
        subtitle="Como o BurnoutMind trata seus dados."
      />

      <div class="d-flex flex-column gap-4">
        <bm-card tone="brand-soft">
          <p class="mb-0 fw-bold">
            Esta é uma versão de demonstração, sem servidor: tudo fica salvo apenas neste navegador e nada é
            enviado pela internet.
          </p>
        </bm-card>

        <section aria-labelledby="p1">
          <h2 id="p1" class="bm-card-title">1. Quais dados tratamos</h2>
          <ul>
            <li><strong>Conta:</strong> nome e e-mail.</li>
            <li><strong>Check-ins diários:</strong> humor, energia e uma nota opcional escrita por você.</li>
            <li><strong>Questionário:</strong> 3 respostas sobre os últimos 14 dias e a data do seu consentimento.</li>
            <li><strong>Região (opcional):</strong> texto livre que você informa para a busca de assistência próxima. Nenhuma localização é acessada.</li>
            <li><strong>Resumo em PDF (opcional):</strong> gerado no seu dispositivo, a seu pedido. O arquivo baixado não é cifrado e pode conter dados pessoais.</li>
          </ul>
          <p class="bm-muted mb-0">
            Humor, energia e respostas do questionário são dados de saúde, considerados dados pessoais sensíveis
            (LGPD, art. 5º, II e art. 11). Evite escrever dados de outras pessoas nas notas.
          </p>
        </section>

        <section aria-labelledby="p2">
          <h2 id="p2" class="bm-card-title">2. Para que usamos</h2>
          <p class="mb-0">
            Para mostrar seu calendário, seus insights e seu resultado educativo. Não há diagnóstico, pontuação
            clínica, venda de dados nem compartilhamento com terceiros.
          </p>
        </section>

        <section aria-labelledby="p3">
          <h2 id="p3" class="bm-card-title">3. Base legal</h2>
          <p class="mb-0">
            Seu consentimento (art. 7º, I e art. 11, I), dado de forma específica antes do questionário. Você pode
            revogá-lo a qualquer momento em <a routerLink="/meus-dados">Meus dados</a>.
          </p>
        </section>

        <section aria-labelledby="p4">
          <h2 id="p4" class="bm-card-title">4. Onde ficam e por quanto tempo</h2>
          <p>
            Neste navegador, separados por conta. Seus check-ins, respostas, notas, região e consentimento são gravados
            <strong>cifrados</strong> (AES-256-GCM) com uma chave derivada da sua senha. A senha nunca é guardada:
            só um verificador derivado dela (PBKDF2-SHA256 com sal aleatório). Por isso, <strong>se você esquecer a
            senha, os dados não podem ser recuperados</strong>.
          </p>
          <p class="mb-0">
            Ficam até você apagá-los ou limpar os dados do navegador. Nome e e-mail ficam sem cifra, para localizar a
            conta ao entrar. A sessão termina ao fechar a aba ou após 15 minutos sem uso. Mesmo assim, evite usar
            em computador compartilhado.
          </p>
        </section>

        <section aria-labelledby="p5">
          <h2 id="p5" class="bm-card-title">5. Seus direitos</h2>
          <p class="mb-0">
            Em <a routerLink="/meus-dados">Meus dados</a> você pode ver o que está salvo, exportar uma cópia,
            revogar o consentimento e apagar a conta com todos os registros (art. 18).
          </p>
        </section>

        <section aria-labelledby="p6">
          <h2 id="p6" class="bm-card-title">6. Controlador e contato</h2>
          <p class="mb-0">[PENDENTE] Nome da instituição responsável, encarregado de dados (DPO) e e-mail de contato.</p>
        </section>

        <bm-disclaimer>
          O BurnoutMind é educativo e não substitui avaliação, diagnóstico ou acompanhamento profissional. Em
          sofrimento intenso, procure o CVV (188) ou o SAMU (192).
        </bm-disclaimer>
      </div>
    </div>
  `,
})
export class PrivacyPageComponent {}
