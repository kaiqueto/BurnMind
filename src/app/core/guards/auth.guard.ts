import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

/** Exige login; sem ele manda para /entrar guardando a rota pedida em ?returnUrl=. */
export const authGuard: CanActivateFn = (_route, state) =>
  inject(AuthService).isAuthenticated()
    ? true
    : inject(Router).createUrlTree(['/entrar'], { queryParams: { returnUrl: state.url } });

/** Para /entrar e /cadastro: quem já está logado vai direto para a Home. */
export const guestGuard: CanActivateFn = () =>
  inject(AuthService).isAuthenticated() ? inject(Router).createUrlTree(['/home']) : true;
