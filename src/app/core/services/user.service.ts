import { Injectable, computed, inject } from '@angular/core';
import { User } from '../../shared/models/burnoutmind.models';
import { AuthService } from './auth.service';

const GUEST: User = { id: 'guest', name: 'Visitante' };

/** Usuário atual (conta logada, ou "Visitante" quando ninguém entrou). */
@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly auth = inject(AuthService);
  readonly user = computed<User>(() => this.auth.user() ?? GUEST);
}
