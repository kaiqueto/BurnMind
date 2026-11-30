import { Source, findSource } from './sources.data';

/*
 * CONTATOS DE AJUDA — fonte única de nomes, números e canais exibidos ao usuário.
 * [RECONSTRUÍDO] Este arquivo pertence à Fase 0 (chat-fase-0-fontes) e não estava no projeto. Foi recriado
 * a partir do que o patch 0B e seus testes exigem. Se a Fase 0 original existir, USE O ORIGINAL e descarte este.
 * Regra: todo número aponta para fontes do registro (sources.data.ts). O folder de 2018 NUNCA é fonte de telefone.
 */

export interface ContactChannel {
  label: string;
  url: string;
}

export interface EmergencyContact {
  id: 'cvv' | 'samu' | 'ouvsus';
  name: string;
  number: string;
  sourceIds: string[];
  channels?: ContactChannel[];
}

export const CVV: EmergencyContact = {
  id: 'cvv',
  name: 'CVV',
  number: '188',
  sourceIds: ['cvv-relatorio-2024'],
  channels: [
    { label: 'chat do CVV (cvv.org.br/chat)', url: 'https://cvv.org.br/chat' },
    { label: 'e-mail do CVV (cvv.org.br/e-mail)', url: 'https://cvv.org.br/e-mail' },
  ],
};

export const SAMU: EmergencyContact = {
  id: 'samu',
  name: 'SAMU',
  number: '192',
  sourceIds: ['ms-samu-folder', 'ms-raps'],
};

/** O 136 é o canal da Ouvidoria-Geral do SUS (não "Disque Saúde"). Só o nome do canal foi confirmado. */
export const OUVSUS: EmergencyContact = {
  id: 'ouvsus',
  name: 'Ouvidoria-Geral do SUS (OuvSUS)',
  number: '136',
  sourceIds: ['ms-ouvsus'],
};

export const CONTACTS: readonly EmergencyContact[] = [CVV, SAMU, OUVSUS];

/** Únicos números de telefone permitidos nas respostas do chat (conferido por teste). */
export const ALLOWED_PHONE_NUMBERS: ReadonlySet<string> = new Set(CONTACTS.map((c) => c.number));

export function contactSources(contact: EmergencyContact): (Source | undefined)[] {
  return contact.sourceIds.map((id) => findSource(id));
}
