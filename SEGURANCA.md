# Segurança e criptografia — BurnoutMind

Escopo: aplicação só de frontend (sem servidor). O que está aqui reduz o risco **local** (quem acessa o
navegador/disco) e melhora a higiene do código. Não substitui um backend com autenticação de verdade.

## O que foi implementado

| Tema | Como funciona |
|---|---|
| Senha | Nunca é guardada. Guarda-se um **verificador**: PBKDF2-SHA256 (600.000 iterações, sal aleatório de 16 bytes) → HKDF. Comparação em tempo constante. |
| Dados em repouso | Check-ins, respostas, notas e consentimento são gravados **cifrados** com AES-256-GCM, IV aleatório por gravação. |
| Chave dos dados | Derivada da senha (HKDF com rótulo diferente do verificador). Existe só em memória e, durante a sessão, em `sessionStorage`. Nunca vai para o `localStorage`. |
| Integridade | O GCM autentica o conteúdo. O nome da chave entra como AAD: valor adulterado, ou copiado para outra chave, é descartado ao abrir a sessão. |
| Sessão | Dura enquanto a **aba** estiver aberta (sessionStorage). Expira após **15 min sem interação** e redireciona para o login. |
| Força bruta | Após 5 falhas seguidas o login bloqueia por 30 s, dobrando a cada falha (máx. 15 min). A derivação roda mesmo para e-mail inexistente e o erro é genérico ("E-mail ou senha incorretos"), então não revela se o e-mail existe. |
| Isolamento | Cada conta só lê os próprios dados (`bm:u:<id>:…`). Excluir a conta apaga tudo do disco. |
| Redirecionamento | `?returnUrl=` só aceita rotas internas (evita open redirect). |
| Dados corrompidos | Repositórios validam o formato (`Array.isArray`) antes de usar. |
| Código | Nenhum uso de `innerHTML`, `eval`, `bypassSecurityTrust*`: o Angular escapa as notas dos usuários (anti-XSS). |
| Referrer | `<meta name="referrer" content="no-referrer">`. |

Implementação: `core/services/crypto.service.ts`, `storage.service.ts`, `auth.service.ts`, `idle-logout.service.ts`.

## Limites (leia antes de usar com dados reais)
- **Esqueceu a senha = dados perdidos.** A chave vem da senha; não há recuperação nem troca de senha com re-cifragem.
- **XSS ainda é o maior risco.** Um script injetado na página consegue ler a chave da sessão (`sessionStorage`) e os dados em memória. A criptografia protege o disco, não uma página comprometida. Por isso os cabeçalhos abaixo importam.
- Nome e e-mail ficam em texto simples (necessários para localizar a conta no login).
- O bloqueio por tentativas e o controle de sessão são só no cliente: quem tem acesso ao navegador pode apagar o storage. É atrito, não barreira.
- O arquivo exportado em "Meus dados" **não é cifrado**. A tela avisa o usuário.
- A Web Crypto só existe em **HTTPS** (ou `localhost`). Em HTTP simples o login falha.
- Contas criadas antes desta atualização (sem verificador) precisam ser recriadas.

## Cabeçalhos HTTP recomendados (configurar no servidor/hospedagem)
Não coloquei CSP em `<meta>` porque o build do Angular injeta scripts/estilos inline que isso pode quebrar, e não consegui testar aqui. Configure no servidor e teste em um build de produção:

```
Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'
Strict-Transport-Security: max-age=31536000; includeSubDomains
X-Content-Type-Options: nosniff
Referrer-Policy: no-referrer
Permissions-Policy: camera=(), microphone=(), geolocation=()
Cross-Origin-Opener-Policy: same-origin
```
Se as fontes vierem de outro domínio (ex.: Google Fonts), inclua-o em `style-src`/`font-src`. O Angular 19+ também oferece `autoCsp` para gerar CSP com hashes.

## Para produção (checklist)
1. Backend com autenticação real: hash de senha no servidor (Argon2id ou bcrypt), sessão por cookie `HttpOnly; Secure; SameSite`, rate limit no servidor, HTTPS obrigatório.
2. Trocar `CheckInRepository` (já abstrato) e `AuthService` por chamadas à API; dados de saúde cifrados em repouso no servidor.
3. Política de privacidade revisada pelo jurídico, encarregado (DPO) definido, e relatório de impacto (RIPD) por tratar dado sensível de saúde (LGPD art. 38).
4. Plano de resposta a incidentes (comunicação à ANPD e aos titulares — art. 48).
5. Higiene de dependências: `npm audit`, atualizações regulares, `package-lock.json` versionado.
6. Revisão externa de segurança antes de abrir para usuários reais.
