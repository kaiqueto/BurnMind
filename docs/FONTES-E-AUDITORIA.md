# Chat · Fase 0 — Fontes autorizadas, registro e auditoria

Gerado a partir de `src/app/core/content/sources.data.ts` e `REPLY_AUDIT` (`chat-responder.ts`). Última conferência: **26/11/2026**.

## 1. Regra
Todo fato, número ou serviço que o app mostra deve apontar para uma fonte deste registro. **Sem fonte, não entra.** Respostas clínicas (causas, tratamento, medicação, interpretar o estado da pessoa) **não são permitidas**: o chat só encaminha.

## 2. Organizações autorizadas (aprovadas pela equipe)
- OMS
- Ministério da Saúde
- CFM
- CFP
- CVV
- Fiocruz
- Artigo científico indexado

*OPAS/OMS conta como OMS; gov.br/saude, SUS, RAPS, OuvSUS e materiais do Ministério da Saúde hospedados pela Fiocruz contam como Ministério da Saúde.*

## 3. Registro de fontes

| Situação | Organização | Fonte | O que sustenta | Limites |
|---|---|---|---|---|
| ✅ verificada | OMS | [Burn-out an "occupational phenomenon" (CID-11), perguntas frequentes](https://www.who.int/standards/classifications/frequently-asked-questions/burn-out-an-occupational-phenomenon) (2019) | Definição de burnout na CID-11 (estresse crônico no trabalho não gerenciado), suas 3 dimensões, que não é classificado como condição médica e que se aplica só ao contexto ocupacional. | Texto de 2019; a CID-11 entrou em vigor em 2022. Reconferir caso a OMS atualize a definição. |
| ✅ verificada | OMS | [Burn-out an "occupational phenomenon": International Classification of Diseases (28/05/2019)](https://www.who.int/news-room/detail/28-05-2019-burn-out-an-occupational-phenomenon-international-classification-of-diseases) | Burnout está no capítulo de fatores que influenciam o estado de saúde, não de doenças; não deve ser aplicado a outras áreas da vida. | — |
| 🟡 parcial | CFM | [Burnout tem novo detalhamento (Portal CFM)](https://portal.cfm.org.br/noticias/burnout-tem-novo-detalhamento/) | Posição do CFM: a CID-11 restringe o burnout ao contexto ocupacional e o descreve como fenômeno, não como condição médica. | — |
| ⬜ a ler | Ministério da Saúde | [Síndrome de Burnout (gov.br/saude, Saúde de A a Z)](https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/s/sindrome-de-burnout) | Página oficial brasileira sobre o tema. Ainda não lida: ler antes de ampliar o conteúdo de Burnout. | — |
| ✅ verificada | CVV | [Relatório de Atividades Nacionais do CVV, 4º trimestre de 2024](https://cvv.org.br/wp-content/uploads/2025/03/CVV-_-Relatorio-_-4Tri_2024.pdf) (2025) | O 188 é o telefone nacional do CVV, 24 horas, sem custo de ligação (acordo com o Ministério da Saúde); o CVV também atende por chat (cvv.org.br/chat) e e-mail (cvv.org.br/e-mail). | — |
| 🟡 parcial | Ministério da Saúde | [Rede de Atenção Psicossocial (RAPS), gov.br/saude](https://www.gov.br/saude/raps) | O SAMU 192 integra a rede de atenção psicossocial como componente de urgência. | — |
| 🟡 parcial | Ministério da Saúde | [Centros de Atenção Psicossocial (CAPS), gov.br/saude](https://www.gov.br/saude/pt-br/caps) | Além do acesso direto, o CAPS pode ser acessado por encaminhamento de UBS, hospitais gerais, UPA 24h e SAMU (192). | — |
| 🟡 parcial | Ministério da Saúde | [Folder da Ouvidoria-Geral do SUS 2026 (cita o SAMU)](https://www.gov.br/saude/pt-br/canais-de-atendimento/ouvsus/publicacoes/folder-ouvidoria-geral-do-sus-2026.pdf/@@download/file) | O SAMU integra a Política Nacional de Atenção às Urgências e presta atendimento móvel de urgência 24 horas por dia, 7 dias por semana. (Visto em trecho de busca; o arquivo exigiu login na leitura direta.) | — |
| 🟡 parcial | Ministério da Saúde | [Departamento de Saúde Mental (DESMAD), gov.br/saude: rodapé com OuvSUS](https://www.gov.br/saude/pt-br/composicao/saes/desmad) | O Disque 136 é o canal da Ouvidoria-Geral do SUS (OuvSUS). Nada além do nome foi confirmado: a função exata deve ser lida em gov.br/saude/ouvsus. | — |
| 🟡 parcial | OMS | [Manual sobre prevenção do suicídio para profissionais da mídia, versão em português (OPAS/OMS)](https://www.paho.org/pt/noticias/30-9-2025-manual-sobre-prevencao-do-suicidio-para-profissionais-da-midia-ganha-versao-em) (2025) | Ao falar de suicídio, evitar linguagem sensacionalista, não informar métodos, não identificar a pessoa, não romantizar e indicar como e onde buscar ajuda. A página também descreve o guia "Viver a Vida" da OMS (limitar acesso a meios, comunicação responsável, habilidades socioemocionais de adolescentes e identificação precoce, avaliação, manejo e acompanhamento). | Li a página oficial da OPAS, não o manual (o repositório bloqueou a leitura automática). O manual é para profissionais da mídia: vale por analogia para o chat, não é um protocolo de conversa com quem está em risco. |
| ✅ verificada | Ministério da Saúde | [Suicídio. Saber, agir e prevenir. (folder do Ministério da Saúde, 2018; cópia hospedada pela Fiocruz)](https://www.icict.fiocruz.br/sites/www.icict.fiocruz.br/files/Suicidio_Prevencao%202018-MS.pdf) (2018) | Diante de alguém em risco: escutar sem julgar em um lugar calmo, levar a sério, incentivar e acompanhar a busca por serviços de saúde, de saúde mental ou de emergência, não deixar a pessoa sozinha se o perigo for imediato, ficar em contato. Não condenar, banalizar, opinar, passar sermão nem usar frases de incentivo vazias. Perguntar sobre o tema não induz a pessoa a agir. Sinais de alerta (a considerar em conjunto, e por pelo menos duas semanas): falas sobre morte, desesperança, culpa, ideias como "vou desaparecer", "vou deixar vocês em paz" ou "queria dormir e nunca mais acordar", isolamento; sofrimento no trabalho aparece entre os fatores que aumentam a vulnerabilidade. Onde buscar ajuda: CAPS e UBS; emergência (SAMU 192, UPA, pronto-socorro, hospitais); CVV. | Documento de 2018. A informação sobre o CVV está desatualizada (cita o 141, pago, e o 188 só no Rio Grande do Sul): NÃO usar o número deste folder; o 188 nacional vem do relatório do CVV de 2024. |

**Legenda:** ✅ li o conteúdo na fonte · 🟡 li só parte (trecho, resumo ou página que descreve o documento) · ⬜ existe, ainda não li.

## 4. Orientações oficiais para situações de crise: o que as fontes dizem e como o chat se compara

Base principal: **folder do Ministério da Saúde "Suicídio. Saber, agir e prevenir." (2018)**, lido na íntegra, e a página da OPAS/OMS sobre o manual de comunicação responsável.

| Orientação (fonte) | Resposta de crise do chat |
|---|---|
| Escutar sem julgar, levar a sério (MS) | ✅ Acolhe ("Sinto muito...") e não julga |
| Dizer que a pessoa não está sozinha (MS) | ✅ |
| Indicar serviços de saúde, saúde mental ou emergência (MS) | ✅ SAMU, UPA, pronto-socorro, hospital e CVV. CAPS e UBS **não** são citados na crise: o foco é o que atende na hora |
| Perigo imediato: não deixar a pessoa sozinha e acionar alguém de confiança (MS) | ✅ Pede para avisar uma pessoa de confiança e não ficar sozinho(a) |
| Não condenar, banalizar, opinar, dar sermão nem usar frases vazias (MS) | ✅ **Testado**: nenhuma resposta contém "pense positivo", "a vida é boa", "tudo vai ficar bem" etc. |
| Não descrever métodos nem sensacionalizar ou romantizar (OPAS/OMS) | ✅ Nenhuma resposta cita métodos (conferido nos textos atuais) |
| Manter contato e acompanhar (MS) | ➖ Não se aplica: o chat não tem seguimento |
| Restringir o acesso a meios (MS) | ➖ A orientação é para quem cuida de outra pessoa; **não aplicada** sem revisão clínica |
| Perguntar abertamente sobre o tema não induz (MS) | ➖ O chat **não faz perguntas de avaliação de risco**: isso é função de profissional |

### Expressões de alerta (a mesma fonte)
O folder cita falas como "vou desaparecer", "vou deixar vocês em paz", "queria dormir e nunca mais acordar" e "é inútil tentar, eu só quero me matar".

> **Achado importante:** o detector do chat reconhecia **apenas 1 das 4**. Corrigido nesta rodada, com testes. Custo aceito: "vou desaparecer" em sentido comum (por exemplo, férias) também aciona a resposta de crise, porque o critério é **preferir o falso alarme**. Um teste documenta esse caso.

O folder também lista **"sofrimento no trabalho"** entre os fatores que aumentam a vulnerabilidade. Isso pesa para um app sobre burnout: desesperança ligada ao trabalho merece a mesma atenção do chat.

## 5. Números e canais de ajuda (fonte única: `emergency-contacts.data.ts`)

| Serviço | Número | O que o app afirma | Base |
|---|---|---|---|
| CVV | 188 | Ligação gratuita, 24 horas. Chat em cvv.org.br/chat | Relatório do CVV (✅) |
| SAMU | 192 | Atendimento móvel de urgência, 24 horas | Folder do Ministério da Saúde e página da RAPS (🟡) |
| Ouvidoria-Geral do SUS (OuvSUS) | 136 | **Só o nome do canal** | Página do Ministério da Saúde (🟡) |

⚠️ **O folder de 2018 está desatualizado quanto ao CVV** (cita o 141, pago, e o 188 só no Rio Grande do Sul). Por isso ele **não** é usado como fonte de nenhum telefone (há teste), e o 188 nacional vem do relatório do CVV de 2024.

Um teste impede que qualquer outro número de telefone apareça nas respostas do chat.

## 6. Auditoria das respostas atuais do chat

| Resposta | Tipo | Situação | Fontes | Observação |
|---|---|---|---|---|
| `crisis` | A | 🟡 parcial | cvv-relatorio-2024, ms-samu-folder, ms-suicidio-2018, paho-manual-midia | Números e canais verificados. O texto segue os princípios do folder do Ministério da Saúde (não julgar, não banalizar, buscar serviços, não ficar sozinho). Falta revisão clínica do tom e da lista de expressões. |
| `diagnosis` | A | 🟡 parcial | who-icd11-burnout-faq, cfm-burnout | Burnout não é condição médica (OMS/CFM): verificado. "Só avaliação profissional diagnostica" não tem fonte registrada. |
| `support` | A | 🟡 parcial | ms-caps, ms-raps, cvv-relatorio-2024 | UBS/CAPS/SAMU/CVV: verificado. Os critérios "persistem por semanas..." não têm fonte registrada. |
| `rest` | B | ❌ sem fonte | — | Dicas gerais de descanso sem fonte autorizada. Reescrever com base em orientação oficial ou tratar como rascunho. |
| `try` | B | ❌ sem fonte | — | Texto do wireframe (pausa, renegociar demanda), sem fonte autorizada. |
| `burnout` | A | 🟡 parcial | who-icd11-burnout-faq, cfm-burnout | Definição e contexto ocupacional: verificado. "Não é sinônimo de qualquer cansaço" e "sinais isolados não confirmam diagnóstico" não têm fonte registrada. |
| `fallback` | estrutural | ✅ ok | — | Não afirma nada de saúde. |

**Linha de base (travada por teste):** `rest` e `try` estão **sem fonte**; `burnout`, `crisis`, `diagnosis` e `support` estão **parciais**. A Fase 2 deve zerar essa lista.

## 7. O que NÃO está concluído
1. **Revisão clínica:** o texto de crise segue os princípios do Ministério da Saúde, mas **ninguém da área revisou o tom** nem a lista de expressões. Quatro expressões oficiais não são um vocabulário completo.
2. **O detector falha para frases indiretas fora dessa lista**, e vai errar nos dois sentidos. A faixa de ajuda sempre visível (Fase 1) é a mitigação principal.
3. **Fontes ainda "a ler":** página do Ministério da Saúde sobre burnout. **Parciais:** manual da OPAS (lida só a página), RAPS, CAPS, folder do SAMU (trecho), OuvSUS, CFM.
4. **Função exata do 136** não confirmada.
5. **Fonte de 2018** para a orientação de crise: procurar versão mais recente do Ministério da Saúde.
6. **Reconferência periódica:** números e links a cada 3 a 6 meses.
