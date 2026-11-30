import { EducationTopic } from '../../shared/models/burnoutmind.models';
import { normalizeText } from '../../shared/utils/text';

/*
 * [PENDENTE — RN-08] O conteúdo de saúde precisa ser revisado por profissional antes de publicar.
 * "Burnout" vem do wireframe. Ansiedade, depressão, estresse crônico e sono são RASCUNHOS escritos
 * com palavras próprias a partir das fontes listadas em TOPIC_AUDIT (OMS, Ministério da Saúde, RSP).
 * Regras: sem diagnóstico, sem tratamento, sem medicamento, sem prazos além dos que a fonte cita.
 * Fontes marcadas "parcial": reler o texto integral na revisão.
 */
import { CVV, SAMU } from '../../core/content/emergency-contacts.data';

export const TOPICS: readonly EducationTopic[] = [
  {
    slug: 'burnout',
    title: 'Burnout',
    summary: 'Exaustão e distanciamento ligados ao trabalho.',
    tag: 'Contexto ocupacional',
    icon: 'flame',
    content: {
      heading: 'Entendendo o burnout',
      definition:
        'Burnout é um fenômeno ligado ao estresse crônico no trabalho que não foi bem manejado. Não é sinônimo de qualquer cansaço ou de todo estresse da vida.',
      signs: [
        'Exaustão física ou emocional',
        'Distanciamento ou cinismo em relação ao trabalho',
        'Sensação de menor eficácia no trabalho',
      ],
      prevention:
        'Pausas e descanso ajudam, mas carga de trabalho, autonomia e apoio também importam. Se for seguro, converse sobre demandas e procure orientação de saúde.',
      disclaimer:
        'Sinais isolados não confirmam diagnóstico. Uma avaliação profissional considera duração, contexto e outras possíveis causas.',
    },
  },
  {
    slug: 'anxiety', title: 'Ansiedade', summary: 'Preocupação e alerta que podem afetar o dia a dia.', tag: 'Entenda os sinais', icon: 'wind',
    content: {
      heading: 'Entendendo a ansiedade',
      definition:
        'Ansiedade é um medo ou uma preocupação intensos e difíceis de controlar. Sentir-se ansioso diante de situações difíceis é comum; o que merece atenção é quando isso é excessivo, dura muito tempo e atrapalha o dia a dia.',
      signs: [
        'Dificuldade de concentração ou de tomar decisões',
        'Irritação, tensão ou inquietação',
        'Sintomas no corpo, como coração acelerado, suor, tremores ou desconforto na barriga',
        'Dificuldade para dormir',
        'Sensação de que algo ruim vai acontecer',
        'Evitar situações que despertam a preocupação',
      ],
      prevention:
        'Rotinas regulares de sono e alimentação, atividade física, respiração lenta e relaxamento e menos álcool e outras drogas podem ajudar. Se a ansiedade persiste ou atrapalha sua rotina, procure um serviço de saúde.',
      disclaimer:
        'Reconhecer esses sinais não confirma um transtorno: só uma avaliação profissional pode isso. Se o sofrimento estiver muito intenso, ligue para o CVV (' + CVV.number + ', 24 horas) ou para o SAMU (' + SAMU.number + ').',
    },
  },
  {
    slug: 'depression', title: 'Depressão', summary: 'Alterações persistentes no humor e no interesse.', tag: 'Informação e cuidado', icon: 'cloud',
    content: {
      heading: 'Entendendo a depressão',
      definition:
        'Depressão é um transtorno mental comum e diferente das oscilações habituais de humor. Costuma envolver humor deprimido ou perda de interesse na maior parte do dia, quase todos os dias, por pelo menos duas semanas.',
      signs: [
        'Humor muito baixo ou perda de interesse pelo que antes agradava',
        'Dificuldade de concentração',
        'Culpa, sensação de pouco valor ou falta de esperança',
        'Mudanças no sono ou no apetite',
        'Cansaço intenso',
        'Pensamentos de morte ou de se machucar',
      ],
      prevention:
        'Atividades que dão prazer, contato com pessoas de confiança, exercício, rotinas regulares e menos álcool ajudam no cuidado. Desemprego, luto e situações traumáticas pesam: o contexto social e de trabalho importa. O cuidado está disponível na Atenção Primária (UBS) e nos CAPS, e o tratamento não deve ser interrompido sem orientação médica.',
      disclaimer:
        'O diagnóstico é clínico e feito por profissional de saúde. Se você pensa em se machucar ou em morrer, fale agora com o CVV (' + CVV.number + ', 24 horas) ou com o SAMU (' + SAMU.number + '), ou procure uma UPA, um pronto-socorro ou um hospital.',
    },
  },
  {
    slug: 'chronic-stress', title: 'Estresse crônico', summary: 'Quando o estado de tensão se mantém por muito tempo.', tag: 'Demandas e recuperação', icon: 'activity',
    content: {
      heading: 'Entendendo o estresse crônico',
      definition:
        'Estresse é um estado de preocupação ou tensão mental diante de uma situação difícil, e é uma resposta normal. Vira problema quando se mantém por muito tempo e passa a interferir na vida.',
      signs: [
        'Dificuldade para relaxar',
        'Irritação ou ansiedade',
        'Dificuldade de concentração',
        'Dores de cabeça, dores no corpo ou desconforto no estômago',
        'Mudanças no sono ou no apetite',
      ],
      prevention:
        'Carga de trabalho irreal, insegurança no emprego e conflitos podem alimentar o estresse, então vale olhar também para as demandas, não só para a recuperação. Ajudam rotina, sono regular, menos telas e cafeína perto de dormir, manter contato com pessoas, refeições equilibradas, exercício e limitar o consumo de notícias. Converse com alguém de confiança ou com um profissional de saúde.',
      disclaimer:
        'O estresse prolongado no trabalho está na base do burnout, mas nem todo estresse é burnout. Os sinais não confirmam diagnóstico: uma avaliação profissional considera duração, contexto e outras causas.',
    },
  },
  {
    slug: 'sleep-difficulties', title: 'Dificuldades de sono', summary: 'Problemas para dormir ou sentir que o sono recupera.', tag: 'Descanso e bem-estar', icon: 'moon',
    content: {
      heading: 'Entendendo as dificuldades de sono',
      definition:
        'São problemas para dormir ou a sensação de que o sono não recupera. Em 2019, 35,1% das pessoas com 15 anos ou mais no Brasil relataram problemas de sono nas duas semanas anteriores à pesquisa (Pesquisa Nacional de Saúde).',
      signs: [
        'Dificuldade para pegar no sono ou para manter o sono',
        'Acordar sem sentir que descansou',
        'Cansaço durante o dia que atrapalha as atividades',
        'Sono ruim junto de estresse, ansiedade ou tristeza persistente',
      ],
      prevention:
        'Horários regulares para dormir, menos telas e cafeína perto da hora de dormir, menos álcool e atividade física podem ajudar. Problemas de sono aparecem associados a pior saúde, doenças crônicas, consumo elevado de álcool e tabagismo, o que não significa que um cause o outro. Se persistir, uma avaliação profissional ajuda a entender as causas.',
      disclaimer:
        'Dormir mal de vez em quando é comum e esses sinais não confirmam um transtorno do sono. Este conteúdo não indica tratamento nem medicamento.',
    },
  },
];

export function findTopic(slug: string): EducationTopic | undefined {
  return TOPICS.find((t) => t.slug === slug);
}

/** Busca por título, resumo ou tag, sem diferenciar acentos nem caixa. */
export function filterTopics(topics: readonly EducationTopic[], query: string): EducationTopic[] {
  const q = normalizeText(query);
  if (!q) return [...topics];
  return topics.filter((t) => normalizeText(`${t.title} ${t.summary} ${t.tag}`).includes(q));
}

/** Rastreabilidade: de onde vem o conteúdo de cada tema. Revisão profissional (RN-08) ainda pendente. */
export interface TopicAudit {
  readonly sourceIds: readonly string[];
  readonly status: 'wireframe' | 'parcial';
}

export const TOPIC_AUDIT: Readonly<Record<string, TopicAudit>> = {
  burnout: { sourceIds: ['who-icd11-burnout-faq', 'who-burnout-2019', 'cfm-burnout'], status: 'wireframe' },
  anxiety: { sourceIds: ['who-anxiety'], status: 'parcial' },
  depression: { sourceIds: ['who-depression', 'ms-depressao', 'ms-caps', 'cvv-relatorio-2024', 'ms-samu-folder'], status: 'parcial' },
  'chronic-stress': { sourceIds: ['who-stress-qa', 'who-burnout-2019'], status: 'parcial' },
  'sleep-difficulties': { sourceIds: ['rsp-sono-2022', 'who-stress-qa', 'who-anxiety'], status: 'parcial' },
};
