/** Minúsculas, sem acentos e com espaços normalizados, para buscas e comparações tolerantes ("Depressão" = "depressao"). */
export function normalizeText(text: string): string {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
}
