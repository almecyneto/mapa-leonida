/*
 * Banco de tipos de pin (pinTypesConfig): o desenho de cada tipo e a legenda.
 * Cada tipo tem uma silhueta própria (carro de luxo ≠ carro comum ≠ moto; banco ≠ joalheria ≠ cofre…),
 * desenhada em 24×24 para caber na cabeça do pin, que leva a cor da categoria.
 * Partes em "furo" usam var(--c) (a cor da cabeça do pin) para aparecer recortadas.
 * Desenhos próprios do projeto.
 */
import type { ReactNode } from 'react';

export type TipoIcone =
  | 'carro-luxo' | 'carro' | 'moto' | 'barco' | 'aviao' | 'carro-forte'
  | 'banco' | 'joalheria' | 'cofre' | 'grana' | 'loja' | 'garrafa' | 'caveira' | 'atm'
  | 'relogio' | 'meteorito' | 'easter'
  | 'pata' | 'peixe' | 'ave' | 'reptil' | 'mira'
  | 'sapato' | 'cabide' | 'sacola' | 'tatuagem'
  | 'evento' | 'camera'
  | 'arma' | 'salto' | 'bandeira' | 'missao' | 'cruz' | 'chave' | 'colecao' | 'garfo' | 'onibus' | 'pino';

const F = (d: string) => <path d={d} />;
const FURO = (d: string) => <path d={d} fill="var(--c)" />;
const RISCO = (d: string, w = 2, cor = 'currentColor') => <path d={d} fill="none" stroke={cor} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />;
const RODA = (x: number, y: number, r = 2.1) => <circle cx={x} cy={y} r={r} />;

export const ICONES: Record<TipoIcone, ReactNode> = {
  // carro de luxo: baixo, capô longo, teto caído e aerofólio
  'carro-luxo': <>{F('M1.5 14.6 3 12.3l4.6-1.2 3.3-2.6c.4-.3.9-.5 1.4-.5h3.3c.6 0 1.1.2 1.5.6l2.3 2.2 2.7.6c.8.2 1.3.8 1.3 1.6v1.7H1.5z')}{F('M18.6 9.4h3.6v1.1h-3.6z')}{FURO('M10.9 9.6h4l1.7 1.7H8.9z')}{RODA(6.4, 16.1)}{RODA(17.6, 16.1)}</>,
  // carro comum: mais alto e quadrado, duas janelas
  carro: <>{F('M2 15.2v-2.5c0-.6.4-1.1 1-1.3l1.6-.5 1.8-3.6c.3-.6.9-1 1.6-1h7.6c.6 0 1.2.3 1.5.9l1.9 3.7 1.1.4c.6.2.9.7.9 1.3v2.6z')}{FURO('M8 7.9h3.4v2.6H6.7z')}{FURO('M12.6 7.9h3.6l1.3 2.6h-4.9z')}{RODA(6.5, 16.3)}{RODA(17.5, 16.3)}</>,
  moto: <>{RISCO('M5 16.5l4-6h5l2 3h3.5M9 10.5 8 8.5H6M14 10.5l2-3h2.5', 2.2)}<circle cx="5" cy="16.5" r="3" fill="none" stroke="currentColor" strokeWidth="2.2" /><circle cx="19" cy="16.5" r="3" fill="none" stroke="currentColor" strokeWidth="2.2" /></>,
  barco: <>{F('M2.5 14h19l-2.6 4.6c-.3.5-.8.9-1.4.9H6.7c-.6 0-1.1-.3-1.4-.8z')}{F('M11 3v9.5H5.2z')}{F('M12.6 5l5.6 7.5h-5.6z')}</>,
  aviao: <>{F('M21 16v-2l-8-5V3.6a1.5 1.5 0 0 0-3 0V9l-8 5v2l8-2.5V19l-2 1.5V22l3.5-1 3.5 1v-1.5L13 19v-5.5z')}</>,
  'carro-forte': <>{F('M1 6h13v10.2H1z')}{F('M14.5 9h4.7l3 3.6v3.6h-7.7z')}{FURO('M15.9 10.3h2.8l1.7 2h-4.5z')}{RODA(5, 17.4, 2.2)}{RODA(17.8, 17.4, 2.2)}</>,
  // banco: fachada clássica com colunas
  banco: <>{F('M12 2 2.5 7v2h19V7z')}{F('M4.5 10.4H7v7H4.5zM9 10.4h2.5v7H9zM12.5 10.4H15v7h-2.5zM17 10.4h2.5v7H17z')}{F('M2.5 18.4h19V21h-19z')}</>,
  // joalheria: diamante lapidado
  joalheria: <>{F('M7 3h10l4.6 5.6L12 21 2.4 8.6z')}{RISCO('M2.6 8.6h18.8M9.6 3.2 8 8.6l4 12M14.4 3.2 16 8.6l-4 12', 1.3, 'var(--c)')}</>,
  // cofre: porta blindada com segredo redondo
  cofre: <>{F('M4 3h16a2 2 0 0 1 2 2v12.6a2 2 0 0 1-2 2h-.6V21h-2.8v-1.4H7.4V21H4.6v-1.4H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z')}<circle cx="11" cy="11.3" r="4.1" fill="none" stroke="var(--c)" strokeWidth="1.9" />{RISCO('M11 8.6v1.4M18.2 8v6.6', 2, 'var(--c)')}</>,
  // grana e roubos: saco de dinheiro com cifrão
  grana: <>{F('M9 2.5h6L13.6 6h-3.2z')}{F('M10 7h4c3.6 2.1 6 5.6 6 9.1 0 3-2.2 5.1-5 5.1H9c-2.8 0-5-2.1-5-5.1C4 12.6 6.4 9.1 10 7z')}{RISCO('M14.1 11.4c-.5-.7-1.3-1.1-2.2-1.1-1.2 0-2 .6-2 1.5 0 2.1 4.3 1.1 4.3 3.3 0 .9-.9 1.7-2.3 1.7-1 0-1.9-.4-2.4-1.1M12 9.4v.9M12 16.8v.9', 1.6, 'var(--c)')}</>,
  // loja (assalto rápido): toldo listrado e porta
  loja: <>{F('M3 3.5h18l1 5.2c0 1.4-1.1 2.5-2.5 2.5S17 10.1 17 8.7c0 1.4-1.1 2.5-2.5 2.5S12 10.1 12 8.7c0 1.4-1.1 2.5-2.5 2.5S7 10.1 7 8.7c0 1.4-1.1 2.5-2.5 2.5S2 10.1 2 8.7z')}{F('M4 12.4h16V21H4z')}{FURO('M10 14.6h4V21h-4z')}</>,
  // loja de bebidas: garrafa com rótulo e uma taça (não confunde com o "!" do evento)
  garrafa: <>{F('M6.4 2h3.2v3.3c0 .5.3 1 .7 1.3 1.1.8 1.8 2.1 1.8 3.5V21H3.9V10.1c0-1.4.7-2.7 1.8-3.5.4-.3.7-.8.7-1.3z')}{FURO('M5.2 13h5.6v4.2H5.2z')}{F('M14 8.6h7.4c0 2.8-1.6 4.9-3.7 5.3V19h2.1v2h-5.6v-2h2.1v-5.1c-2.1-.4-3.7-2.5-3.7-5.3z')}</>,
  // operação ilegal de gangue: caveira
  caveira: <>{F('M12 2C7 2 3.5 5.5 3.5 10c0 2.8 1.3 4.7 3 5.8V19c0 .6.4 1 1 1h9c.6 0 1-.4 1-1v-3.2c1.7-1.1 3-3 3-5.8C20.5 5.5 17 2 12 2z')}<circle cx="8.7" cy="10.4" r="2.1" fill="var(--c)" /><circle cx="15.3" cy="10.4" r="2.1" fill="var(--c)" />{RISCO('M10 16.6v3.2M14 16.6v3.2', 1.5, 'var(--c)')}</>,
  atm: <>{F('M3 3h18v11H3z')}{FURO('M5 5h14v5H5z')}{F('M7 15.5h10V21H7z')}</>,
  // relógio de pulso: pulseira, mostrador e ponteiros
  relogio: <>{F('M8.4 2h7.2l.9 4.3H7.5zM7.5 17.7h9l-.9 4.3H8.4z')}<circle cx="12" cy="12" r="6.4" />{RISCO('M12 8.6v3.6l2.2 1.4', 1.8, 'var(--c)')}</>,
  // meteorito: rocha com rastro de fogo
  meteorito: <>{F('M15.5 10.2a5.6 5.6 0 1 1-1.7 11 5.6 5.6 0 0 1 1.7-11z')}{RISCO('M2.8 2.8l7.4 7.4M6.2 2.2l5.6 5.6M2.2 6.4l5.2 4.6', 2.1)}<circle cx="14.2" cy="15.3" r="1.2" fill="var(--c)" /><circle cx="17.4" cy="17.6" r=".9" fill="var(--c)" /></>,
  // easter egg: interrogação e um brilho secreto
  easter: <>{RISCO('M8.6 8.7A3.4 3.4 0 0 1 12 6c1.9 0 3.4 1.3 3.4 3.1 0 2.6-3.4 2.7-3.4 5.2', 2.7)}<circle cx="12" cy="18.6" r="1.6" />{F('M19.2 2.4l.7 1.9 1.9.7-1.9.7-.7 1.9-.7-1.9-1.9-.7 1.9-.7z')}</>,
  pata: <><circle cx="6.8" cy="9.4" r="1.9" /><circle cx="10.4" cy="6.2" r="1.9" /><circle cx="14.6" cy="6.2" r="1.9" /><circle cx="18.2" cy="9.4" r="1.9" />{F('M7.8 16.6c0-3 2-5.6 4.7-5.6s4.7 2.6 4.7 5.6c0 2.2-2.1 2.6-4.7 2.6s-4.7-.4-4.7-2.6z')}</>,
  peixe: <>{F('M2.5 12c2.6-3.6 6.1-5.1 9.7-5.1 3 0 5.6 1.5 7.6 3.6L22 8.2v7.6l-2.2-2.3c-2 2.1-4.6 3.6-7.6 3.6-3.6 0-7.1-1.5-9.7-5.1z')}<circle cx="7.6" cy="11" r="1.1" fill="var(--c)" /></>,
  ave: <>{F('M21.5 6.2 18.4 6.7c-1.2-1.2-3-1.6-4.6-.6L11 8.2 2 6.6l6 4.6-2.1 4.3h3.2l2.6-2.6c3 .5 6.1-1 7.6-4.2z')}{F('M9.2 15.5h1.4v4.5H9.2z')}</>,
  reptil: <>{F('M12 2.2c1.3 0 2.1 1.2 2.1 2.7v1.4l3.1-1.6.9 1.5-4 2.3v4.9l4 2.3-.9 1.5-3.1-1.6v1.3c0 1.7-.6 2.9-1.4 4l-.7 2.9-.7-2.9c-.8-1.1-1.4-2.3-1.4-4v-1.3l-3.1 1.6-.9-1.5 4-2.3V8.5l-4-2.3.9-1.5 3.1 1.6V4.9c0-1.5.8-2.7 2.1-2.7z')}<circle cx="11" cy="4.3" r=".7" fill="var(--c)" /><circle cx="13" cy="4.3" r=".7" fill="var(--c)" /></>,
  // área de caça: mira
  mira: <><circle cx="12" cy="12" r="6.8" fill="none" stroke="currentColor" strokeWidth="2.2" />{RISCO('M12 2v4.2M12 17.8V22M2 12h4.2M17.8 12H22', 2.2)}<circle cx="12" cy="12" r="2.2" /></>,
  sapato: <>{F('M2 15.6V11c0-.6.4-1 1-1h1.6l1.5 1.6 2.2-.8 2.3 2.4c1.5 1.1 3.6 1.3 5.6 1.5l3.4.4c1.4.2 2.4 1.3 2.4 2.7V18H2z')}{RISCO('M2.4 16.4h19.2', 1.2, 'var(--c)')}</>,
  cabide: <>{RISCO('M12 7.6a2 2 0 1 1 2-2c0 1.1-.9 2-2 2.1v1.6L3 15.1c-.8.5-.5 1.8.5 1.8h17c1 0 1.3-1.3.5-1.8l-9-5.8', 2.2)}</>,
  sacola: <>{F('M5 8h14l-1.1 13.2H6.1z')}{RISCO('M9 9.6V6.6a3 3 0 0 1 6 0v3', 2.1)}</>,
  // tatuagem: coração com faixa, como um desenho de flash
  tatuagem: <>{F('M12 20.5s-8-4.9-8-10.4A4.4 4.4 0 0 1 12 7.6a4.4 4.4 0 0 1 8 2.5c0 5.5-8 10.4-8 10.4z')}{FURO('M2.2 10.9h19.6v3.2H2.2z')}{F('M5 11.8h14v1.4H5z')}</>,
  // evento aleatório: losango com exclamação
  evento: <>{F('M12 1.8 22.2 12 12 22.2 1.8 12z')}{FURO('M10.9 6.8h2.2v7.2h-2.2zM10.9 15.4h2.2v2.2h-2.2z')}</>,
  // arma: pistola de perfil (cano, empunhadura e o furo do gatilho)
  arma: <>{F('M2.5 6.4h17.6l1.4 1.1v2.7H2.5z')}{F('M8.4 10.2h5.6l-.8 2c-.2.5.2 1.1.8 1.1h.9l-1.8 6.4H8.6c-.7 0-1.2-.7-1-1.4z')}{FURO('M10.8 11.6h1.9l-.7 1.7h-1.9z')}</>,
  // saltos e manobras: rampa e o arco do pulo
  salto: <>{F('M2 20.5h11.5L2 13.8z')}{RISCO('M6.2 11.6C9 5.4 15.6 4.2 19.8 7.6', 2.3)}{F('M22.2 5.2l-.2 5.4-4.7-2.4z')}</>,
  // corridas e atividades: bandeira quadriculada
  bandeira: <>{RISCO('M4.8 2.8v18.6', 2.2)}{F('M6 3.6h14.2l-2.4 4.3 2.4 4.3H6z')}{FURO('M9.3 3.6h3.4v2.9H9.3zM16.1 3.6h3.4l-.4.7v2.2h-3zM12.7 6.5h3.4v2.9h-3.4zM6 6.5h3.3v2.9H6zM9.3 9.4h3.4v2.8H9.3zM16.1 9.4h2.1l1.6 2.8h-3.7z')}</>,
  // missão: estrela dentro do círculo, como um marcador de missão
  missao: <><circle cx="12" cy="12" r="9.6" />{FURO('M12 5.9l1.8 3.7 4 .5-3 2.8.8 4L12 15l-3.6 1.9.8-4-3-2.8 4-.5z')}</>,
  // serviço de saúde: cruz
  cruz: <>{F('M9 2.8h6v6.2h6.2v6H15v6.2H9V15H2.8V9H9z')}</>,
  // serviços e oficinas: chave inglesa
  chave: <>{F('M21 7.3a5.2 5.2 0 0 1-6.9 4.9l-7.5 7.5a2.3 2.3 0 0 1-3.3-3.3l7.5-7.5A5.2 5.2 0 0 1 15.7 2l-2.9 2.9.6 2.7 2.7.6L19 5.3c.6.6 1 1.3 1 2z')}</>,
  // colecionáveis: troféu
  colecao: <>{F('M7 3h10v2h3.2v2.2c0 2.6-1.8 4.6-4.3 5A5 5 0 0 1 13 14.9V17h3v3.4H8V17h3v-2.1a5 5 0 0 1-2.9-2.7C5.6 11.8 3.8 9.8 3.8 7.2V5H7z')}{FURO('M5.6 6.8h1.4v3.4c-.8-.4-1.4-1.3-1.4-2.4zM17 6.8h1.4v1c0 1.1-.6 2-1.4 2.4z')}</>,
  // comer e beber: garfo e faca
  garfo: <>{RISCO('M7.5 2.8v6.4c0 1.2.9 2.1 2 2.1v10M5.4 2.8v4.8M9.6 2.8v4.8', 2)}{F('M15 2.8c2.4.8 3.8 3.4 3.8 6.6v3.8h-2.5v8.2h-2.4V2.8z')}</>,
  // transporte: ônibus de frente
  onibus: <>{F('M5 2.8h14c1.1 0 2 .9 2 2V17H3V4.8c0-1.1.9-2 2-2z')}{FURO('M5 5.4h14v5.6H5zM5.5 13.3h2.6v1.8H5.5zM15.9 13.3h2.6v1.8h-2.6z')}{F('M5 17h3v3.2H5zM16 17h3v3.2h-3z')}</>,
  // lugares: pino de mapa
  pino: <>{F('M12 2a7.2 7.2 0 0 1 7.2 7.2c0 5.2-7.2 12.8-7.2 12.8S4.8 14.4 4.8 9.2A7.2 7.2 0 0 1 12 2z')}<circle cx="12" cy="9.2" r="2.7" fill="var(--c)" /></>,
  // lugar do WAiNK: câmera fotográfica
  camera: <>{F('M8.2 4h7.6l1.5 2.4H20a2 2 0 0 1 2 2V18a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8.4a2 2 0 0 1 2-2h2.7z')}<circle cx="12" cy="12.9" r="4" fill="var(--c)" /><circle cx="12" cy="12.9" r="2.2" /></>,
};

/** Tipo de desenho de cada camada (subcategoria). Camada que não está aqui usa o ícone dela (da biblioteca). */
export const ICONE_DA_CAMADA: Record<string, TipoIcone> = {
  conveniencia: 'loja', lanchonete: 'loja', bebidas: 'garrafa', penhor: 'loja', joalheria: 'joalheria',
  agencia: 'banco', 'banco-grande': 'banco', agiota: 'grana', gangue: 'caveira', 'carro-forte': 'carro-forte', caixa: 'atm', receptador: 'grana',
  cofre: 'cofre', grana: 'grana',
  relogio: 'relogio', meteorito: 'meteorito', easter: 'easter',
  'caca-local': 'mira', caca: 'pata', peixe: 'peixe', pesca: 'peixe', ave: 'ave', mamifero: 'pata', pet: 'pata', reptil: 'reptil', marinho: 'peixe', 'outros-animais': 'pata',
  moto: 'moto', barco: 'barco', aereo: 'aviao',
  calcado: 'sapato', casual: 'cabide', esportiva: 'cabide', social: 'cabide', brecho: 'cabide', peca: 'cabide', praia: 'sacola', tatuagem: 'tatuagem',
  evento: 'evento',
  ponto: 'camera', curiosidade: 'camera', escultura: 'camera', placa: 'camera', flusher: 'camera',
  arma: 'arma', 'arma-unica': 'arma', 'loja-armas': 'arma',
  salto: 'salto', basejump: 'salto', faca: 'salto', ponte: 'salto',
  'corrida-rua': 'bandeira', drone: 'bandeira', contra: 'bandeira', autodromo: 'bandeira', encontro: 'bandeira',
  principal: 'missao', secundaria: 'missao',
  hospital: 'cruz', tuning: 'chave', repintura: 'chave', garagem: 'chave', lavajato: 'chave', posto: 'chave', recarga: 'chave',
  cafe: 'garfo', restaurante: 'garfo', bar: 'garrafa', 'comida-rua': 'garfo',
  onibus: 'onibus', trem: 'onibus',
};
/** Camadas de veículo: o desenho sai da classe do carro (luxo/esportivo ou comum). */
export const CAMADAS_DE_CARRO = new Set(['especial', 'unico', 'encomenda', 'wyman', 'spawn', 'abandonado', 'gratis']);

/** Legenda do mapa: o que cada desenho quer dizer, agrupado como na barra de filtros. */
export const LEGENDA: { grupo: string; cor: string; itens: [TipoIcone, string][] }[] = [
  { grupo: 'Grana e roubos', cor: '#FFB84D', itens: [['banco', 'Banco'], ['joalheria', 'Joalheria'], ['cofre', 'Cofre'], ['grana', 'Grana, agiota, receptador'], ['loja', 'Loja para assaltar'], ['caveira', 'Operação ilegal'], ['atm', 'Caixa eletrônico'], ['carro-forte', 'Carro-forte']] },
  { grupo: 'Coleção', cor: '#C59BFF', itens: [['relogio', 'Relógio de luxo'], ['meteorito', 'Meteorito'], ['easter', 'Easter egg']] },
  { grupo: 'Animais', cor: '#7CF29C', itens: [['mira', 'Área de caça'], ['pata', 'Mamífero ou animal de caça'], ['peixe', 'Peixe'], ['ave', 'Ave'], ['reptil', 'Réptil']] },
  { grupo: 'Carros', cor: '#00F0FF', itens: [['carro-luxo', 'Carro de luxo ou esportivo'], ['carro', 'Carro comum'], ['moto', 'Moto'], ['barco', 'Barco'], ['aviao', 'Avião ou helicóptero']] },
  { grupo: 'Estilo', cor: '#FF5E62', itens: [['sapato', 'Calçados'], ['cabide', 'Roupas'], ['sacola', 'Lembranças'], ['tatuagem', 'Tatuagem']] },
  { grupo: 'Mundo', cor: '#FF2A85', itens: [['evento', 'Evento aleatório'], ['camera', 'Lugar do WAiNK'], ['missao', 'Missão']] },
  { grupo: 'Atividades e serviços', cor: '#34D399', itens: [['arma', 'Arma ou Ammu-Nation'], ['salto', 'Salto ou manobra'], ['bandeira', 'Corrida'], ['cruz', 'Hospital'], ['chave', 'Oficina, posto ou garagem'], ['garfo', 'Comer e beber'], ['onibus', 'Ônibus ou trem']] },
];

/** O desenho dentro da cabeça do pin (cor do desenho = currentColor; furos = var(--c)). */
export function IconeTipo({ tipo, size = 18 }: { tipo: TipoIcone; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">{ICONES[tipo]}</svg>;
}
