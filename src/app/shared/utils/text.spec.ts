import { normalizeText } from './text';

describe('normalizeText', () => {
  it('ignora acentos, caixa e espaços nas pontas', () => {
    expect(normalizeText('  Depressão ')).toBe('depressao');
    expect(normalizeText('ANSIEDADE')).toBe('ansiedade');
    expect(normalizeText('Dificuldades de sono')).toBe('dificuldades de sono');
  });

  it('colapsa espaços repetidos e quebras de linha', () => {
    expect(normalizeText('queria   dormir\n e  acordar')).toBe('queria dormir e acordar');
  });
});
