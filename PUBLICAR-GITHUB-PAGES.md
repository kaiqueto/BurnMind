# Publicar no GitHub Pages (exposição)

Endereço final: https://kaiqueto.github.io/burnmind/

1. Extraia o patch na raiz do projeto (cria `.github/workflows/deploy-pages.yml`).
2. No GitHub: Settings → Pages → **Source: GitHub Actions**. Deixe "Custom domain" vazio.
3. Faça commit e push na branch `main`. Acompanhe na aba **Actions**; ao terminar, o site está no ar.
4. Para atualizar, basta novo push (ou Actions → Run workflow).

## Se um dia usar domínio próprio
- Registre o domínio e aponte o DNS (4 registros A do GitHub no domínio raiz, ou CNAME para `kaiqueto.github.io` num subdomínio).
- Digite o domínio em Settings → Pages → Custom domain.
- No workflow, mude `BASE_HREF` para `/`.

## Cuidados
- Os dados de conta ficam no navegador de cada pessoa; contas de teste não aparecem em outro endereço.
- Preencha os campos [PENDENTE] da Política de Privacidade antes de divulgar.
- O repositório precisa ser público (ou plano que permita Pages em repositório privado).
