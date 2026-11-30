import { ALLOWED_PHONE_NUMBERS, CONTACTS, contactSources } from './emergency-contacts.data';
import { AUTHORIZED_ORGS, SOURCES, findSource } from './sources.data';

describe('Registro de fontes', () => {
  it('ids únicos, URLs https e data de conferência', () => {
    expect(new Set(SOURCES.map((s) => s.id)).size).toBe(SOURCES.length);
    for (const s of SOURCES) {
      expect(s.url.startsWith('https://')).toBe(true);
      expect(s.checkedAt).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(s.supports.length).toBeGreaterThan(20);
    }
  });

  it('só organizações autorizadas pela equipe contam como fonte', () => {
    const orgs = SOURCES.map((s) => s.org);
    expect(orgs.every((o) => (AUTHORIZED_ORGS as readonly string[]).includes(o))).toBe(true);
  });

  it('fontes ainda não lidas ficam visíveis (a-ler), e nunca são a única base de um número', () => {
    const toRead = SOURCES.filter((s) => s.status === 'a-ler').map((s) => s.id);
    expect(toRead).toEqual(['ms-burnout']);
    for (const c of CONTACTS) {
      const usable = contactSources(c).filter((s) => s && s.status !== 'a-ler');
      expect(usable.length, `${c.name} precisa de ao menos uma fonte lida`).toBeGreaterThan(0);
    }
  });
});

describe('Fontes antigas ou parciais', () => {
  it('fonte de antes de 2022 ou lida só em parte exige a limitação por escrito', () => {
    for (const s of SOURCES) {
      if ((s.publishedYear && s.publishedYear < 2022) || s.id === 'paho-manual-midia') {
        expect(s.limitation, `${s.id} precisa de "limitation"`).toBeTruthy();
      }
    }
  });

  it('o folder de 2018 não é usado como fonte de nenhum telefone', () => {
    for (const c of CONTACTS) expect(c.sourceIds).not.toContain('ms-suicidio-2018');
  });
});

describe('Contatos de ajuda', () => {
  it('cada contato aponta para fontes que existem', () => {
    for (const c of CONTACTS) for (const id of c.sourceIds) expect(findSource(id), `${c.id}: ${id}`).toBeTruthy();
  });

  it('números verificados: CVV 188, SAMU 192, OuvSUS 136 (e o 136 é Ouvidoria, não "Disque Saúde")', () => {
    expect([...ALLOWED_PHONE_NUMBERS].sort()).toEqual(['136', '188', '192']);
    expect(CONTACTS.find((c) => c.id === 'ouvsus')?.name).toContain('Ouvidoria-Geral do SUS');
  });

  it('o chat do CVV vem da fonte do próprio CVV', () => {
    const cvv = CONTACTS.find((c) => c.id === 'cvv')!;
    expect(cvv.channels?.[0].url).toBe('https://cvv.org.br/chat');
    expect(findSource('cvv-relatorio-2024')?.supports).toContain('cvv.org.br/chat');
  });
});
