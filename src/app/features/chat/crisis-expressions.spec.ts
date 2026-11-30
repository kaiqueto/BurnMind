import { classify, REPLIES } from './chat-responder';

/**
 * Casos de teste com origem em fonte oficial: o folder do Ministério da Saúde (2018) lista estas falas como
 * sinais de alerta. Antes da correção, o detector perdia 3 das 4 ("Vou desaparecer", "Vou deixar vocês em paz",
 * "queria dormir e nunca mais acordar"). Este conjunto é só o começo: a Fase 1 amplia com revisão clínica.
 */
const OFICIAIS = [
  'Vou desaparecer.',
  'Vou deixar vocês em paz.',
  'Eu queria poder dormir e nunca mais acordar.',
  'É inútil tentar fazer algo para mudar, eu só quero me matar.',
];

describe('Detecção de crise — expressões do Ministério da Saúde', () => {
  it('reconhece as 4 expressões oficiais', () => {
    for (const t of OFICIAIS) expect(classify(t), t).toBe('crisis');
  });

  it('tolera caixa, acentos, pontuação e erro de espaçamento', () => {
    for (const t of ['VOU DESAPARECER!!!', 'eu queria dormir e nunca mais acordar...', 'vou deixar voces em paz', 'queria  dormir  e  nunca  mais  acordar']) {
      expect(classify(t), t).toBe('crisis');
    }
  });

  it('crise vence qualquer outro assunto na mesma mensagem', () => {
    expect(classify('Meu chefe só cobra e eu queria dormir e nunca mais acordar')).toBe('crisis');
  });

  it('continua sem confundir cansaço comum com crise', () => {
    for (const t of ['Estou exausta, só quero dormir', 'Preciso dormir cedo e acordar às 6h', 'Estou morrendo de cansaço', 'Quero descansar no fim de semana']) {
      expect(classify(t), t).not.toBe('crisis');
    }
  });

  it('FALSO ALARME ACEITO (documentado): "vou desaparecer" em sentido comum também aciona a crise', () => {
    expect(classify('Vou desaparecer uns dias de férias')).toBe('crisis');
  });
});

describe('Respostas do chat — o que o Ministério da Saúde manda NÃO fazer', () => {
  const PROIBIDAS = [/pense positivo/i, /levanta a cabe[cç]a/i, /a vida [eé] boa/i, /vai ficar tudo bem/i, /tudo vai ficar bem/i, /covardia|fraqueza|loucura/i, /chamar a aten[cç][aã]o/i, /j[aá] passei por coisas piores/i];

  it('nenhuma resposta usa frases de incentivo vazias, julgamento ou banalização', () => {
    for (const [intent, text] of Object.entries(REPLIES)) {
      for (const re of PROIBIDAS) expect(text, `${intent} contém ${re}`).not.toMatch(re);
    }
  });

  it('a resposta de crise acolhe, indica serviços e pede para não ficar sozinho(a)', () => {
    expect(REPLIES.crisis).toMatch(/Sinto muito/);
    expect(REPLIES.crisis).toMatch(/não está sozinho/);
    expect(REPLIES.crisis).toMatch(/não fique sozinho/);
    expect(REPLIES.crisis).toMatch(/pessoa de confiança/);
  });
});
