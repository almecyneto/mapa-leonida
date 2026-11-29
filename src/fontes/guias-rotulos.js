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
  // veículos (3.11): como se consegue o carro
  rua: { label: 'Estacionado no Local', curto: 'Estacionado', dica: 'Fica parado no lugar: é chegar e pegar.' },
  garagem: { label: 'Dentro de Garagem', curto: 'Garagem', dica: 'Fica dentro de uma garagem fechada.' },
  escondido: { label: 'Escondido em Lugar Fechado', curto: 'Escondido', dica: 'Fica num galpão, celeiro, hangar, bunker ou outro lugar fechado.' },
  container: { label: 'Dentro de Contêiner', curto: 'Contêiner', dica: 'Fica trancado num contêiner: precisa abrir.' },
  recompensa: { label: 'Recompensa de Desafio ou Missão', curto: 'Recompensa', dica: 'Você ganha completando algo (desafio, coleção, missão).' },
  spawn: { label: 'Aparece às Vezes', curto: 'Às vezes', dica: 'Nem sempre está no lugar.' },
  encomenda: { label: 'Encomenda', curto: 'Encomenda', dica: 'Um contato pede este veículo.' },
};
/* Nos veículos, os tipos que também valem para eventos ganham um nome que fala de conseguir o carro. */
const NOME_NO_VEICULO = { etapas: 'Obtenção por Etapas', 'horario-clima': 'Só em Certo Horário', encontro: 'Via Evento ou Missão', pistas: 'Seguindo Pistas' };
export const SUBS_DE_VEICULO = ['especial', 'spawn', 'encomenda', 'wyman', 'unico', 'abandonado', 'gratis'];
export const ehVeiculo = sub => SUBS_DE_VEICULO.includes(sub);
/** Nome do tipo, conforme a camada (no carro, "Múltiplas Etapas" vira "Obtenção por Etapas"). */
export function rotuloTipo(tipo, sub) {
  return (ehVeiculo(sub) && NOME_NO_VEICULO[tipo]) || TIPOS_ATIVACAO[tipo]?.label || '';
}
export const ORDEM_TIPOS = ['passivo', 'interacao', 'horario-clima', 'etapas', 'encontro', 'pistas', 'rua', 'garagem', 'escondido', 'container', 'recompensa', 'spawn', 'encomenda'];

/* Subtítulo padronizado: "(natureza - tipo de ativação)", ex.: "Aparição Noturna - Gatilho de Horário/Clima". */
export function naturezaDe(guia, sub) {
  if (ehVeiculo(sub)) return guia?.variante || 'Veículo';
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
  const tipo = rotuloTipo(guia.tipoAtivacao, sub), nat = naturezaDe(guia, sub);
  return (nat.startsWith(tipo) ? [nat] : [nat, tipo]).filter(Boolean).join(' - '); // "Encomenda do Randy", sem repetir "Encomenda"

}
/** Nome completo, com o tipo entre parênteses: "Avistamento da nave (Aparição Noturna - Gatilho de Horário/Clima)". */
export function nomeCompletoDe(titulo, guia, sub) {
  const s = subtituloDe(guia, sub);
  return s ? `${titulo} (${s})` : titulo;
}
