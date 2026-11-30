/*
 * REGISTRO DE FONTES — Fase 0 do chat.
 * Regra: todo fato, número ou serviço exibido ao usuário deve apontar para uma fonte daqui.
 * Só organizações da lista autorizada pela equipe (AUTHORIZED_ORGS) contam como fonte.
 */

export const AUTHORIZED_ORGS = [
  'OMS', // inclui OPAS/OMS (escritório regional)
  'Ministério da Saúde', // inclui gov.br/saude, SUS, RAPS, OuvSUS
  'CFM',
  'CFP',
  'CVV',
  'Fiocruz',
  'Artigo científico indexado',
] as const;
export type AuthorizedOrg = (typeof AUTHORIZED_ORGS)[number];

/** verificada = li o conteúdo na fonte · parcial = li só um trecho/resumo · a-ler = existe, ainda não lida */
export type SourceStatus = 'verificada' | 'parcial' | 'a-ler';

export interface Source {
  id: string;
  org: AuthorizedOrg | 'Fora da lista';
  title: string;
  url: string;
  kind: 'primaria' | 'secundaria';
  status: SourceStatus;
  /** Data da última conferência (reconferir periodicamente). */
  checkedAt: string;
  /** O que esta fonte sustenta (em palavras próprias, sem copiar o texto). */
  supports: string;
  /** Ano de publicação, quando conhecido. Fontes antigas exigem `limitation`. */
  publishedYear?: number;
  /** Limites conhecidos: desatualização, leitura parcial, escopo diferente do uso no app. */
  limitation?: string;
}

const DATE = '2026-11-24';

export const SOURCES: readonly Source[] = [
  {
    id: 'who-icd11-burnout-faq', org: 'OMS', kind: 'primaria', status: 'verificada', checkedAt: DATE, publishedYear: 2019,
    title: 'Burn-out an "occupational phenomenon" (CID-11), perguntas frequentes',
    url: 'https://www.who.int/standards/classifications/frequently-asked-questions/burn-out-an-occupational-phenomenon',
    supports: 'Definição de burnout na CID-11 (estresse crônico no trabalho não gerenciado), suas 3 dimensões, que não é classificado como condição médica e que se aplica só ao contexto ocupacional.',
    limitation: 'Texto de 2019; a CID-11 entrou em vigor em 2022. Reconferir caso a OMS atualize a definição.',
  },
  {
    id: 'who-burnout-2019', org: 'OMS', kind: 'primaria', status: 'verificada', checkedAt: DATE,
    title: 'Burn-out an "occupational phenomenon": International Classification of Diseases (28/05/2019)',
    url: 'https://www.who.int/news-room/detail/28-05-2019-burn-out-an-occupational-phenomenon-international-classification-of-diseases',
    supports: 'Burnout está no capítulo de fatores que influenciam o estado de saúde, não de doenças; não deve ser aplicado a outras áreas da vida.',
  },
  {
    id: 'cfm-burnout', org: 'CFM', kind: 'primaria', status: 'parcial', checkedAt: DATE,
    title: 'Burnout tem novo detalhamento (Portal CFM)',
    url: 'https://portal.cfm.org.br/noticias/burnout-tem-novo-detalhamento/',
    supports: 'Posição do CFM: a CID-11 restringe o burnout ao contexto ocupacional e o descreve como fenômeno, não como condição médica.',
  },
  {
    id: 'ms-burnout', org: 'Ministério da Saúde', kind: 'primaria', status: 'a-ler', checkedAt: DATE,
    title: 'Síndrome de Burnout (gov.br/saude, Saúde de A a Z)',
    url: 'https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/s/sindrome-de-burnout',
    supports: 'Página oficial brasileira sobre o tema. Ainda não lida: ler antes de ampliar o conteúdo de Burnout.',
  },
  {
    id: 'cvv-relatorio-2024', org: 'CVV', kind: 'primaria', status: 'verificada', checkedAt: DATE, publishedYear: 2025,
    title: 'Relatório de Atividades Nacionais do CVV, 4º trimestre de 2024',
    url: 'https://cvv.org.br/wp-content/uploads/2025/03/CVV-_-Relatorio-_-4Tri_2024.pdf',
    supports: 'O 188 é o telefone nacional do CVV, 24 horas, sem custo de ligação (acordo com o Ministério da Saúde); o CVV também atende por chat (cvv.org.br/chat) e e-mail (cvv.org.br/e-mail).',
  },
  {
    id: 'ms-raps', org: 'Ministério da Saúde', kind: 'primaria', status: 'parcial', checkedAt: DATE,
    title: 'Rede de Atenção Psicossocial (RAPS), gov.br/saude',
    url: 'https://www.gov.br/saude/raps',
    supports: 'O SAMU 192 integra a rede de atenção psicossocial como componente de urgência.',
  },
  {
    id: 'ms-caps', org: 'Ministério da Saúde', kind: 'primaria', status: 'parcial', checkedAt: DATE,
    title: 'Centros de Atenção Psicossocial (CAPS), gov.br/saude',
    url: 'https://www.gov.br/saude/pt-br/caps',
    supports: 'Além do acesso direto, o CAPS pode ser acessado por encaminhamento de UBS, hospitais gerais, UPA 24h e SAMU (192).',
  },
  {
    id: 'ms-samu-folder', org: 'Ministério da Saúde', kind: 'primaria', status: 'parcial', checkedAt: DATE,
    title: 'Folder da Ouvidoria-Geral do SUS 2026 (cita o SAMU)',
    url: 'https://www.gov.br/saude/pt-br/canais-de-atendimento/ouvsus/publicacoes/folder-ouvidoria-geral-do-sus-2026.pdf/@@download/file',
    supports: 'O SAMU integra a Política Nacional de Atenção às Urgências e presta atendimento móvel de urgência 24 horas por dia, 7 dias por semana. (Visto em trecho de busca; o arquivo exigiu login na leitura direta.)',
  },
  {
    id: 'ms-ouvsus', org: 'Ministério da Saúde', kind: 'primaria', status: 'parcial', checkedAt: DATE,
    title: 'Departamento de Saúde Mental (DESMAD), gov.br/saude: rodapé com OuvSUS',
    url: 'https://www.gov.br/saude/pt-br/composicao/saes/desmad',
    supports: 'O Disque 136 é o canal da Ouvidoria-Geral do SUS (OuvSUS). Nada além do nome foi confirmado: a função exata deve ser lida em gov.br/saude/ouvsus.',
  },
  {
    id: 'paho-manual-midia', org: 'OMS', kind: 'primaria', status: 'parcial', checkedAt: DATE, publishedYear: 2025,
    title: 'Manual sobre prevenção do suicídio para profissionais da mídia, versão em português (OPAS/OMS)',
    url: 'https://www.paho.org/pt/noticias/30-9-2025-manual-sobre-prevencao-do-suicidio-para-profissionais-da-midia-ganha-versao-em',
    supports: 'Ao falar de suicídio, evitar linguagem sensacionalista, não informar métodos, não identificar a pessoa, não romantizar e indicar como e onde buscar ajuda. A página também descreve o guia "Viver a Vida" da OMS (limitar acesso a meios, comunicação responsável, habilidades socioemocionais de adolescentes e identificação precoce, avaliação, manejo e acompanhamento).',
    limitation: 'Li a página oficial da OPAS, não o manual (o repositório bloqueou a leitura automática). O manual é para profissionais da mídia: vale por analogia para o chat, não é um protocolo de conversa com quem está em risco.',
  },
  {
    id: 'who-anxiety', org: 'OMS', kind: 'primaria', status: 'parcial', checkedAt: DATE,
    title: 'Anxiety disorders (ficha informativa da OMS)',
    url: 'https://www.who.int/news-room/fact-sheets/detail/anxiety-disorders',
    supports: 'Ansiedade como medo ou preocupação intensos, excessivos e difíceis de controlar, que podem durar muito tempo se não tratados; entre os problemas de saúde mental mais comuns; sintomas físicos e dificuldades de concentração e sono; evitação de situações que desencadeiam; hábitos de autocuidado e procura de serviço de saúde quando persiste.',
    limitation: 'Li a página por extração automática (resumo), não o texto integral. Reler o texto completo na revisão profissional.',
  },
  {
    id: 'who-depression', org: 'OMS', kind: 'primaria', status: 'parcial', checkedAt: DATE,
    title: 'Depression (ficha informativa da OMS)',
    url: 'https://www.who.int/news-room/fact-sheets/detail/depression',
    supports: 'Depressão como transtorno mental comum, diferente de oscilações habituais de humor; humor deprimido ou perda de interesse na maior parte do dia, quase todos os dias, por pelo menos duas semanas; outros sintomas (concentração, culpa, desesperança, sono, apetite, cansaço, pensamentos de morte); fatores como desemprego, luto e trauma; atividades prazerosas, pessoas de confiança, exercício e rotina como apoio.',
    limitation: 'Li a página por extração automática (resumo), não o texto integral. Reler o texto completo na revisão profissional.',
  },
  {
    id: 'ms-depressao', org: 'Ministério da Saúde', kind: 'primaria', status: 'parcial', checkedAt: DATE,
    title: 'Depressão (Ministério da Saúde)',
    url: 'https://www.gov.br/saude/depressao',
    supports: 'O diagnóstico é clínico; o cuidado é feito na Atenção Primária (UBS) e nos CAPS; não interromper tratamento sem orientação médica; em risco de morte, procurar CVV 188, SAMU 192 ou serviço de urgência.',
    limitation: 'Li a página por extração automática (resumo), não o texto integral. Reler o texto completo na revisão profissional.',
  },
  {
    id: 'who-stress-qa', org: 'OMS', kind: 'primaria', status: 'parcial', checkedAt: DATE,
    title: 'Stress (perguntas e respostas da OMS)',
    url: 'https://www.who.int/news-room/questions-and-answers/item/stress',
    supports: 'Estresse como estado de preocupação ou tensão mental diante de situação difícil e resposta normal; torna-se problema quando persistente e com interferência na vida; causas como carga de trabalho irreal, insegurança no emprego e conflitos; estratégias de enfrentamento (rotina, sono regular, menos telas e cafeína à noite, vínculos, alimentação, exercício, limitar notícias).',
    limitation: 'Li a página por extração automática (resumo), não o texto integral. Reler o texto completo na revisão profissional.',
  },
  {
    id: 'rsp-sono-2022', org: 'Artigo científico indexado', kind: 'primaria', status: 'parcial', checkedAt: DATE, publishedYear: 2022,
    title: 'Problemas de sono na população brasileira (Pesquisa Nacional de Saúde 2019), Revista de Saúde Pública, v. 56',
    url: 'https://scielosp.org/pdf/rsp/2022.v56/68/pt',
    supports: 'Prevalência de problemas de sono de 35,1% em pessoas com 15 anos ou mais (PNS 2019, referência às duas semanas anteriores) e associação (não causa) com pior saúde, doenças crônicas, consumo elevado de álcool e tabagismo.',
    limitation: 'Dado de 2019, retrato populacional. Li por extração automática; conferir o texto integral na revisão. Não sustenta recomendações clínicas.',
  },
  {
    id: 'ms-suicidio-2018', org: 'Ministério da Saúde', kind: 'primaria', status: 'verificada', checkedAt: DATE, publishedYear: 2018,
    title: 'Suicídio. Saber, agir e prevenir. (folder do Ministério da Saúde, 2018; cópia hospedada pela Fiocruz)',
    url: 'https://www.icict.fiocruz.br/sites/www.icict.fiocruz.br/files/Suicidio_Prevencao%202018-MS.pdf',
    supports: 'Diante de alguém em risco: escutar sem julgar em um lugar calmo, levar a sério, incentivar e acompanhar a busca por serviços de saúde, de saúde mental ou de emergência, não deixar a pessoa sozinha se o perigo for imediato, ficar em contato. Não condenar, banalizar, opinar, passar sermão nem usar frases de incentivo vazias. Perguntar sobre o tema não induz a pessoa a agir. Sinais de alerta (a considerar em conjunto, e por pelo menos duas semanas): falas sobre morte, desesperança, culpa, ideias como "vou desaparecer", "vou deixar vocês em paz" ou "queria dormir e nunca mais acordar", isolamento; sofrimento no trabalho aparece entre os fatores que aumentam a vulnerabilidade. Onde buscar ajuda: CAPS e UBS; emergência (SAMU 192, UPA, pronto-socorro, hospitais); CVV.',
    limitation: 'Documento de 2018. A informação sobre o CVV está desatualizada (cita o 141, pago, e o 188 só no Rio Grande do Sul): NÃO usar o número deste folder; o 188 nacional vem do relatório do CVV de 2024.',
  },
];

export function findSource(id: string): Source | undefined {
  return SOURCES.find((s) => s.id === id);
}
