import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter, map, startWith } from 'rxjs';
import { AppReloadService } from '../../../core/services/app-reload.service';
import { AuthService } from '../../../core/services/auth.service';
import { UserService } from '../../../core/services/user.service';
import { BrandComponent } from '../../../shared/components/brand/brand.component';
import { NAV_ITEMS, NavItem, isNavActive } from '../../nav-items';

@Component({
  selector: 'bm-header',
  standalone: true,
  imports: [RouterLink, BrandComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="bm-header">
      <div class="bm-header__inner">
        <a class="bm-header__home" [routerLink]="authenticated() ? '/home' : '/inicio'" [attr.aria-label]="authenticated() ? 'BurnoutMind, ir para a Home' : 'BurnoutMind, ir para a apresentação'"><bm-brand /></a>

        @if (authenticated()) {
          <nav class="bm-header__nav" aria-label="Principal">
            @for (item of items; track item.path) {
              <a
                class="bm-header__nav-link"
                [class.bm-header__nav-link--active]="active(item)"
                [routerLink]="item.path"
                [attr.aria-current]="active(item) ? 'page' : null"
                >{{ item.label }}</a
              >
            }
          </nav>
        }

        <div class="bm-header__actions">
          @if (authenticated()) {
            <span class="bm-header__user">
              <span class="bm-avatar" aria-hidden="true">{{ initial() }}</span>
              <span>{{ name() }}</span>
            </span>
            <a class="btn btn-outline-secondary btn-sm" routerLink="/meus-dados">Meus dados</a>
            <button type="button" class="btn btn-outline-secondary btn-sm" (click)="logout()">Sair</button>
          } @else {
            <a class="btn btn-primary btn-sm" routerLink="/entrar">Entrar</a>
          }
        </div>
      </div>
    </header>
  `,
})
export class HeaderComponent {
  private readonly router = inject(Router);
  private readonly userService = inject(UserService);
  private readonly auth = inject(AuthService);
  private readonly reloader = inject(AppReloadService);
  protected readonly authenticated = this.auth.isAuthenticated;
  protected readonly items = NAV_ITEMS;
  protected readonly name = computed(() => this.userService.user().name);
  protected readonly initial = computed(() => this.name().charAt(0).toUpperCase());

  private readonly url = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects),
      startWith(this.router.url),
    ),
    { initialValue: this.router.url },
  );

  protected logout(): void {
    this.auth.logout();
    void this.reloader.reload('/entrar');
  }

  protected active(item: NavItem): boolean {
    return isNavActive(item, this.url());
  }
}
