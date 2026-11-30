# Fase 0B — integrada ao BurnMind-main

Copie o conteúdo de `src/` e `docs/` por cima do projeto. Nenhuma dependência nova.

## Arquivos
| Arquivo | Situação |
|---|---|
| `core/content/sources.data.ts` + `.spec.ts` | novos (registro de fontes) |
| `core/content/emergency-contacts.data.ts` | **novo e RECONSTRUÍDO** (ver abaixo) |
| `features/chat/chat-responder.ts` | substitui o atual (detector + resposta de crise + `REPLY_AUDIT`) |
| `features/chat/chat-audit.spec.ts`, `crisis-expressions.spec.ts` | novos |
| `features/nearby-care/nearby-care-page.component.ts` | substitui o atual (bloco de risco imediato) |
| `features/nearby-care/nearby-care-page.component.spec.ts` | **ajustado por mim** (ver abaixo) |
| `shared/utils/text.ts` + `.spec.ts` | substituem (colapsa espaços) |

## O que eu precisei adicionar/ajustar (o patch original não cobria)
1. **`emergency-contacts.data.ts` não existia no projeto.** O patch 0B depende dele (Fase 0). Recriei a partir do que os testes exigem: CVV 188 (+ canais chat/e-mail), SAMU 192, OuvSUS 136, `CONTACTS`, `ALLOWED_PHONE_NUMBERS`, `contactSources`. **Se você tem o arquivo original da Fase 0, use o original e descarte este.**
2. **Conflito de teste:** `nearby-care-page.component.spec.ts` esperava exatamente 2 links `target=_blank` (UBS e CAPS). O patch adiciona um link externo (chat do CVV) no bloco de risco, o que quebraria o teste "sem região, os links buscam…". Troquei o seletor para `bm-service-card a[target=_blank]` e acrescentei 2 asserções (menção à UPA e link do chat do CVV com `rel=noopener`).

## Mudança visível ao usuário
- Resposta de crise: cita UPA, pronto-socorro e hospital, o chat do CVV, e pede para avisar alguém de confiança.
- Assistência próxima: o "Disque Saúde 136" vira "Ouvidoria-Geral do SUS (OuvSUS): 136" (o 136 é canal da Ouvidoria, não de informações de serviços).
- O detector passa a reconhecer: "vou desaparecer", "vou deixar vocês em paz", "queria dormir e nunca mais acordar".

## Verificado (sem `node_modules`/rede: nada de `ng build`/`ng test` aqui)
- Imports e exports resolvem em todo o projeto; sem erro de sintaxe.
- 86 verificações da lógica rodadas em Node com os módulos reais: testes novos do patch + testes de chat que **já existiam** no projeto (continuam passando).
- **Rode:** `ng build && ng test`.

## Pendências e lacunas conhecidas (do patch, não resolvidas aqui)
- Detector ainda **não pega**: "Todo mundo ficaria melhor sem mim", "Não vejo mais sentido em nada", "Não quero acordar amanhã" e "quero sumir" (só "queria sumir" está na lista). Vale incluir antes de usuários reais, com revisão clínica.
- Falsos alarmes: "vão me cortar o orçamento" (casa com "me cortar") e "o que é suicídio?". O de "vou desaparecer nas férias" é aceito e documentado por teste.
- Nenhuma revisão clínica do tom da resposta de crise.
- Folder do MS é de 2018 (cita o 141 e está desatualizado): nenhum telefone vem dele.
- `docs/FONTES-E-AUDITORIA.md` diz "conferência 26/11/2026", e `sources.data.ts` usa `2026-11-24`: alinhar.
