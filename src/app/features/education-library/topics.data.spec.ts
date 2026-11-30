import { TOPICS, TOPIC_AUDIT, filterTopics, findTopic } from './topics.data';
import { ALLOWED_PHONE_NUMBERS } from '../../core/content/emergency-contacts.data';
import { findSource } from '../../core/content/sources.data';

describe('topics.data', () => {
  it('tem os 5 temas do wireframe', () => {
    expect(TOPICS.map((t) => t.title)).toEqual(['Burnout', 'Ansiedade', 'Depressão', 'Estresse crônico', 'Dificuldades de sono']);
  });

  it('todos os 5 temas têm conteúdo completo', () => {
    for (const t of TOPICS) {
      expect(t.content, t.slug).toBeTruthy();
      expect(t.content!.signs.length, t.slug).toBeGreaterThanOrEqual(3);
      expect(t.content!.disclaimer.length, t.slug).toBeGreaterThan(20);
    }
    expect(findTopic('burnout')?.content?.signs.length).toBe(3);
  });

  describe('rastreabilidade e cuidado com o texto', () => {
    const texts = TOPICS.map((t) => ({ slug: t.slug, text: [t.content!.heading, t.content!.definition, ...t.content!.signs, t.content!.prevention, t.content!.disclaimer].join(' ') }));

    it('cada tema aponta para fontes que existem no registro, e os temas novos são "parcial"', () => {
      for (const t of TOPICS) {
        const a = TOPIC_AUDIT[t.slug];
        expect(a, t.slug).toBeTruthy();
        expect(a.sourceIds.length).toBeGreaterThan(0);
        for (const id of a.sourceIds) expect(findSource(id), `${t.slug} -> ${id}`).toBeTruthy();
        if (t.slug !== 'burnout') expect(a.status).toBe('parcial');
      }
    });

    it('só cita telefones do registro de contatos (136, 188, 192)', () => {
      for (const { slug, text } of texts) {
        for (const n of text.match(/\b\d{3}\b/g) ?? []) expect(ALLOWED_PHONE_NUMBERS.has(n), `${slug}: ${n}`).toBe(true);
      }
    });

    it('não cita medicamentos nem dosagens', () => {
      for (const { slug, text } of texts) expect(/fluoxetina|antidepressiv|benzodiazep|ISRS|ansiolític|\bmg\b/i.test(text), slug).toBe(false);
    });

    it('não usa frases proibidas nem rotula a pessoa', () => {
      for (const { slug, text } of texts) {
        expect(/pense positivo|a vida é boa|tudo vai ficar bem|você tem (depress|ansiedade|burnout)|você está (depress|doente)/i.test(text), slug).toBe(false);
      }
    });

    it('temas com sinais sensíveis trazem CVV e SAMU', () => {
      for (const slug of ['anxiety', 'depression']) {
        const d = findTopic(slug)!.content!.disclaimer;
        expect(d).toContain('188');
        expect(d).toContain('192');
      }
    });
  });

  it('busca sem acento e sem diferenciar caixa', () => {
    expect(filterTopics(TOPICS, 'depressao').map((t) => t.slug)).toEqual(['depression']);
    expect(filterTopics(TOPICS, 'SONO').map((t) => t.slug)).toEqual(['sleep-difficulties']);
    expect(filterTopics(TOPICS, 'trabalho').map((t) => t.slug)).toContain('burnout');
    expect(filterTopics(TOPICS, '').length).toBe(5);
    expect(filterTopics(TOPICS, 'xyz')).toEqual([]);
  });
});
