import { Injectable } from '@angular/core';
import { CVV, SAMU } from '../../core/content/emergency-contacts.data';
import { normalizeText } from '../../shared/utils/text';

/*
 * Expressões de alerta do folder do Ministério da Saúde (2018, fonte ms-suicidio-2018) estão no CRISIS.
 * "vou desaparecer" gera falsos alarmes (ex.: "vou desaparecer nas férias"): aceito de propósito (preferir falso alarme).
 *
 * [PENDENTE] Decisão de produto: respostas roteirizadas (esta versão) ou IA generativa.
 * O chat é uma estratégia trocável: basta outra classe que estenda ChatResponder e um novo provider.
 * Regras fixas: nunca diagnosticar (RN-09); sinais de crise têm prioridade sobre qualquer outra resposta.
 */

export type ChatIntent = 'crisis' | 'diagnosis' | 'support' | 'rest' | 'try' | 'burnout' | 'fallback';

const CRISIS =
  /suicid|me matar|vou me matar|quero morrer|queria morrer|queria sumir|acabar com (tudo|minha vida)|tirar minha vida|nao quero (mais )?viver|nao aguento mais viver|me machucar|me ferir|automutil|me cortar|vou desaparecer|desaparecer para sempre|deixar (voces|todos) em paz|dormir e (nunca mais|nao) acordar|nunca mais acordar/;
const DIAGNOSIS =
  /\btenho (burnout|depressao|ansiedade|um transtorno)|estou com (burnout|depressao|ansiedade)|diagnostic|sou depressiv|sou ansios/;
const SUPPORT = /buscar apoio|procurar (ajuda|apoio)|quando (buscar|procurar)|psicolog|terapia|medico|ajuda profissional/;
const REST = /descans|culpa|pausa|relax/;
const TRY = /tentar hoje|o que (posso|devo) (fazer|tentar)|o que fazer hoje|uma dica/;
const BURNOUT = /burnout/;

export function classify(text: string): ChatIntent {
  const t = normalizeText(text);
  if (CRISIS.test(t)) return 'crisis';
  if (DIAGNOSIS.test(t)) return 'diagnosis';
  if (SUPPORT.test(t)) return 'support';
  if (REST.test(t)) return 'rest';
  if (TRY.test(t)) return 'try';
  if (BURNOUT.test(t)) return 'burnout';
  return 'fallback';
}

export const GREETING =
  'Olá! Posso conversar sobre pausas, limites no trabalho e quando buscar apoio. Não faço diagnóstico nem substituo atendimento.';

/** Respostas de "try" e "diagnosis" seguem o wireframe; as demais são [SUGESTÃO] para revisão de conteúdo. */
export const REPLIES: Record<ChatIntent, string> = {
  crisis:
    `Sinto muito que você esteja passando por isso. Você não está sozinho(a) e existe ajuda. Se houver risco imediato, ligue para o ${SAMU.name} (${SAMU.number}) ou procure uma UPA, um pronto-socorro ou um hospital. Você também pode falar agora com o ${CVV.name} pelo telefone ${CVV.number}, gratuito e 24 horas, ou pelo chat em cvv.org.br/chat. Se puder, avise uma pessoa de confiança e não fique sozinho(a).`,
  diagnosis:
    'Isso eu não consigo dizer, e nenhum questionário ou chat consegue: diagnóstico só vem de uma avaliação profissional. O seu resultado é educativo e descreve suas respostas, não uma doença. O cansaço e a dificuldade de recuperar energia podem ter diferentes causas. Se isso está pesando, vale procurar um serviço de saúde.',
  support:
    `Vale buscar apoio quando o cansaço ou o sofrimento persistem por semanas, atrapalham o sono, o trabalho ou as relações, ou quando você sente que não consegue se recuperar. Uma UBS ou um serviço de saúde mental pode avaliar o seu contexto. Se houver risco imediato, ligue ${SAMU.number} (${SAMU.name}) ou ${CVV.number} (${CVV.name}).`,
  rest:
    'Descansar não é abandonar suas responsabilidades: é parte de sustentá-las. Comece pequeno, com 2 minutos longe da tela, um copo de água ou uma caminhada curta. Se a culpa aparecer, tente notá-la sem brigar com ela. Se o cansaço persistir, vale conversar sobre demandas e procurar orientação de saúde.',
  try:
    'Se for possível, faça uma pausa curta e escolha uma demanda para renegociar. Se o sofrimento persistir ou afetar sua rotina, procure avaliação em um serviço de saúde.',
  burnout:
    'Burnout é um fenômeno ligado ao estresse crônico no trabalho que não foi bem manejado. Não é sinônimo de qualquer cansaço. Você encontra mais na página Doenças. Sinais isolados não confirmam diagnóstico.',
  fallback:
    'Posso conversar sobre pausas, limites no trabalho e quando buscar apoio. Não faço diagnóstico nem substituo atendimento. Experimente uma das sugestões ou conte, com suas palavras, o que está pesando.',
};

export abstract class ChatResponder {
  abstract reply(text: string): Promise<string>;
}

@Injectable()
export class ScriptedChatResponder extends ChatResponder {
  async reply(text: string): Promise<string> {
    return REPLIES[classify(text)];
  }
}

/**
 * Auditoria de fontes de cada resposta (Fase 0). A Fase 2 exige que nenhuma fique "sem-fonte".
 * tipo A = fato oficial · B = orientação geral de bem-estar · C = clínico (não permitido) · estrutural = sem afirmação de saúde
 */
export interface ReplyAudit {
  tipo: 'A' | 'B' | 'estrutural';
  sourceIds: string[];
  status: 'ok' | 'parcial' | 'sem-fonte';
  nota: string;
}

export const REPLY_AUDIT: Record<ChatIntent, ReplyAudit> = {
  crisis: { tipo: 'A', sourceIds: ['cvv-relatorio-2024', 'ms-samu-folder', 'ms-suicidio-2018', 'paho-manual-midia'], status: 'parcial', nota: 'Números e canais verificados. O texto segue os princípios do folder do Ministério da Saúde (não julgar, não banalizar, buscar serviços, não ficar sozinho). Falta revisão clínica do tom e da lista de expressões.' },
  diagnosis: { tipo: 'A', sourceIds: ['who-icd11-burnout-faq', 'cfm-burnout'], status: 'parcial', nota: 'Burnout não é condição médica (OMS/CFM): verificado. "Só avaliação profissional diagnostica" não tem fonte registrada.' },
  support: { tipo: 'A', sourceIds: ['ms-caps', 'ms-raps', 'cvv-relatorio-2024'], status: 'parcial', nota: 'UBS/CAPS/SAMU/CVV: verificado. Os critérios "persistem por semanas..." não têm fonte registrada.' },
  rest: { tipo: 'B', sourceIds: [], status: 'sem-fonte', nota: 'Dicas gerais de descanso sem fonte autorizada. Reescrever com base em orientação oficial ou tratar como rascunho.' },
  try: { tipo: 'B', sourceIds: [], status: 'sem-fonte', nota: 'Texto do wireframe (pausa, renegociar demanda), sem fonte autorizada.' },
  burnout: { tipo: 'A', sourceIds: ['who-icd11-burnout-faq', 'cfm-burnout'], status: 'parcial', nota: 'Definição e contexto ocupacional: verificado. "Não é sinônimo de qualquer cansaço" e "sinais isolados não confirmam diagnóstico" não têm fonte registrada.' },
  fallback: { tipo: 'estrutural', sourceIds: [], status: 'ok', nota: 'Não afirma nada de saúde.' },
};
