# Integração do login no BurnMind

Patch `patch_login_seguranca` aplicado sobre o projeto atual (que já tinha Chat, Biblioteca, Assistência próxima e PDF).
Detalhes de segurança: `SEGURANCA.md`.

## O que entrou
- Telas **/entrar** e **/cadastro**, **/meus-dados** (LGPD) e **/privacidade**.
- Rotas protegidas por `authGuard` (todas, menos entrar, cadastro, sobre e privacidade). Inclui Chat, Doenças e Assistência próxima.
- Senha com PBKDF2-SHA256 + dados cifrados (AES-256-GCM), logout após 15 min sem uso, bloqueio após 5 falhas.
- Header: "Entrar" / nome + "Meus dados" + "Sair". Rodapé: link da Política de Privacidade.

## O que foi mesclado à mão (o projeto estava à frente do patch)
- `app.routes.ts`: rotas reais de Chat, Doenças e Assistência próxima dentro do grupo protegido (o patch as trocava por "Em breve").
- `app.config.ts`: mantém o `ChatResponder` e acrescenta `provideAppInitializer(restoreSession)`.
- `_components.scss`: só a classe `.bm-header__actions`; os ajustes de acessibilidade do projeto foram preservados.
- `burnoutmind.models.ts`: só `email?` em `User` (o projeto tem tipos novos que o patch não conhecia).
- `results-page`, `calendar-page`: mantidos como no projeto (PDF e botões de 44px).
- **Meus dados** e **Privacidade** passaram a citar a região informada na assistência próxima e o PDF exportado.
- Testes: `app.flow.spec.ts` agora entra logado e cobre redirecionamento; `a11y.spec.ts` inclui as telas novas; e2e Playwright cria conta antes (`e2e/auth.ts`).

## Pendências
- Não foi possível rodar `ng build` / `ng test` / Playwright aqui (sem `node_modules` nem rede). Rode: `npm install && ng build && ng test`.
- `src/app/features/coming-soon` ficou sem uso (o patch usava para rotas "Em breve"). Pode apagar.
- `a11y.spec.ts` importa `axe-core`, que não está no `package.json`: `npm i -D axe-core @axe-core/playwright`.
- Contas/dados antigos (sem login) ficam órfãos. Esqueceu a senha = dados perdidos.
- Política de Privacidade: preencher os campos `[PENDENTE]` e passar por revisão jurídica.
- Só funciona em `localhost` ou HTTPS (Web Crypto).
