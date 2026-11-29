/*
 * Rótulos do guia de interação (tipo de ativação e subtítulo padronizado). Fica separado do gerador
 * (src/fontes/guias.js) para o app carregar só isto.
 */

/** Rótulos dos tipos de ativação (o nome que aparece no subtítulo e nos filtros). */
export const TIPOS_ATIVACAO = {
  passivo: { label: 'Passivo/Visual', curto: 'Só ver', dica: 'Basta chegar e ver: não precisa fazer nada no lugar.' },
  interacao: { label: 'Interação no Local', curto: 'Interação', dica: 'Precisa fazer alguma coisa no lugar (usar, quebrar, sentar, beber…).' },
  'horario-clima': { label: 'Gatilho de Horário/Clima', curto: 'Horário', dica: 'Só acontece num horário (ou clima) do jogo.' },
  etapas: { label: 'Múltiplas Etapas', curto: 'Etapas', dica: 'Tem uma sequência de passos ou faz parte de uma série.' },
  encontro: { label: 'Encontro Dinâmico', curto: 'Encontro', dica: 'Cena do mundo aberto que você encontra no local.' },
  pistas: { label: 'Investigação por Pistas', curto: 'Pistas', dica: 'Precisa seguir pistas, códigos, fotos ou bilhetes.' },
};
export const ORDEM_TIPOS = ['passivo', 'interacao', 'horario-clima', 'etapas', 'encontro', 'pistas'];

/* Subtítulo padronizado: "(natureza - tipo de ativação)", ex.: "Aparição Noturna - Gatilho de Horário/Clima". */
export function naturezaDe(guia, sub) {
  const h = String(guia?.prerequisitos?.horario ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const base = sub === 'easter' ? 'Easter Egg' : 'Evento Aleatório';
  if (!h) return base;
  if (h.includes('meia-noite')) return h.startsWith('logo') ? 'Logo Depois da Meia-noite' : 'À Meia-noite';
  const hora = h.match(/(\d{1,2}h\d{0,2})/);
  if (hora) return `${/por volta/.test(h) ? 'Por volta das' : 'Às'} ${hora[1]}`.replace('das 1h', 'da 1h').replace('Às 1h', 'À 1h');
  if (h.includes('noite')) return sub === 'easter' ? (['passivo', 'horario-clima'].includes(guia.tipoAtivacao) ? 'Aparição Noturna' : 'Easter Egg Noturno') : 'Evento Noturno';
  if (h.includes('dia')) return sub === 'easter' ? 'Easter Egg Diurno' : 'Evento Diurno';
  return base;
}
export function subtituloDe(guia, sub) {
  if (!guia) return '';
  const tipo = TIPOS_ATIVACAO[guia.tipoAtivacao]?.label ?? '';
  return [naturezaDe(guia, sub), tipo].filter(Boolean).join(' - ');
}
/** Nome completo, com o tipo entre parênteses: "Avistamento da nave (Aparição Noturna - Gatilho de Horário/Clima)". */
export function nomeCompletoDe(titulo, guia, sub) {
  const s = subtituloDe(guia, sub);
  return s ? `${titulo} (${s})` : titulo;
}
