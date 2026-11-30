import { ALLOWED_PHONE_NUMBERS } from '../../core/content/emergency-contacts.data';
import { findSource } from '../../core/content/sources.data';
import { ChatIntent, REPLIES, REPLY_AUDIT } from './chat-responder';

const intents = Object.keys(REPLIES) as ChatIntent[];

describe('Auditoria de conteúdo do chat (Fase 0)', () => {
  it('toda resposta tem uma entrada de auditoria e as fontes citadas existem', () => {
    expect(Object.keys(REPLY_AUDIT).sort()).toEqual([...intents].sort());
    for (const i of intents) for (const id of REPLY_AUDIT[i].sourceIds) expect(findSource(id), `${i}: ${id}`).toBeTruthy();
  });

  it('"ok" exige fonte (ou ser estrutural); tipo C não existe', () => {
    for (const i of intents) {
      const a = REPLY_AUDIT[i];
      if (a.status === 'ok' && a.tipo !== 'estrutural') expect(a.sourceIds.length, i).toBeGreaterThan(0);
      if (a.status === 'sem-fonte') expect(a.sourceIds.length, i).toBe(0);
      expect(['A', 'B', 'estrutural']).toContain(a.tipo);
    }
  });

  it('LINHA DE BASE: respostas ainda sem fonte autorizada (a Fase 2 deve zerar esta lista)', () => {
    const semFonte = intents.filter((i) => REPLY_AUDIT[i].status === 'sem-fonte').sort();
    const parcial = intents.filter((i) => REPLY_AUDIT[i].status === 'parcial').sort();
    expect(semFonte).toEqual(['rest', 'try']);
    expect(parcial).toEqual(['burnout', 'crisis', 'diagnosis', 'support']);
  });

  it('nenhum número de telefone fora do registro aparece nas respostas', () => {
    for (const i of intents) {
      const found = REPLIES[i].match(/\b1\d{2}\b/g) ?? [];
      for (const n of found) expect(ALLOWED_PHONE_NUMBERS.has(n), `${i}: número ${n} não está no registro`).toBe(true);
    }
  });

  it('a resposta de crise só cita serviços que a fonte lista (SAMU, UPA, pronto-socorro, hospital, CVV)', () => {
    expect(REPLY_AUDIT.crisis.sourceIds).toContain('ms-suicidio-2018');
    expect(REPLIES.crisis).toMatch(/UPA.*pronto-socorro.*hospital/);
    expect(REPLIES.crisis).not.toMatch(/pronto-atendimento|CAPS|polícia|190/i);
    expect(REPLIES.crisis).toContain('cvv.org.br/chat');
  });
});
