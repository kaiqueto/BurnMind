import { Injectable, inject } from '@angular/core';
import { StorageService } from './storage.service';

/**
 * Recarrega a aplicação numa rota. Usado ao entrar, sair, apagar a conta ou expirar a sessão: os
 * serviços de dados leem o storage ao iniciar, então recarregar garante que nenhum dado do usuário
 * anterior fique em memória. Antes de recarregar espera as gravações cifradas pendentes terminarem.
 */
@Injectable({ providedIn: 'root' })
export class AppReloadService {
  private readonly storage = inject(StorageService);

  async reload(url: string): Promise<void> {
    try {
      await this.storage.flush();
    } finally {
      window.location.assign(url);
    }
  }
}
