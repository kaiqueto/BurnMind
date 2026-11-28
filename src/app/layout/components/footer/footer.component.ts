import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'bm-footer',
  standalone: true,
  imports: [RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <footer class="bm-footer">
      <div class="bm-footer__inner">
        <p class="bm-footer__brand">BurnoutMind</p>
        <p class="bm-footer__text">
          Conteúdo educativo. Não substitui diagnóstico, tratamento ou acompanhamento profissional. Em
          sofrimento intenso, procure o CVV (188) ou o SAMU (192).
        </p>
        <p class="bm-footer__text mt-2"><a routerLink="/privacidade">Política de Privacidade</a></p>
      </div>
    </footer>
  `,
})
export class FooterComponent {}
