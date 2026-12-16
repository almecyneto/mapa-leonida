/*
 * Conversor da base aberta "Open GTA 6 Map" (fbritoferreira), CC BY 4.0.
 *   https://github.com/fbritoferreira/gta6  ·  dados: https://fbritoferreira.github.io/gta6/data/locations.json
 *
 * Usado em dois lugares, com o mesmo código:
 *   - no app (src/App.tsx), quando não há arquivo local: baixa e converte no navegador;
 *   - no script scripts/importar-fontes.mjs, que gera public/data/fontes/opengta6.json
 *     (o GitHub Actions roda esse script todo dia, sem ninguém mexer).
 *
 * Coordenadas: a base usa x = (gx + 16384) / 32 e y = (16384 − gy) / 32 (gx, gy = coordenadas do
 * jogo), o mesmo sistema dos blocos do gtadb. Aqui vira a unidade do nosso mapa (pôster 1000 × 1396).
 *
 * Nada é inventado: registro sem tipo conhecido ou sem posição fica de fora e aparece no relatório.
 */

import { SUBS_FORA } from '../dados/fora-do-mapa.js';
import { guiaDe, guiaVeiculoDe, ligarGuias, mesclarGuia, dinheiroDe, SUBS_VEICULO } from './guias.js';
import { GUIAS_CURADAS } from '../dados/guias-curadas.js';
import { CORRECOES_DE_PINS } from '../dados/conferido-no-jogo.js';

export { FONTE_OPENGTA6 } from './opengta6-fonte.js';
import { FONTE_OPENGTA6 } from './opengta6-fonte.js';
import { compilarNomes, semHistoria } from './sem-historia.js';

/** Foto real do lugar (captura do jogo), quando a base tem. Só aceita um arquivo de imagem dentro de screenshots/. */
export function fotoDe(r) {
  const shot = typeof r?.screenshot === 'string' ? r.screenshot.trim() : '';
  if (!/^screenshots\/[\w.-]+\.(?:webp|jpe?g|png)$/i.test(shot) || shot.includes('..')) return null;
  return { src: FONTE_OPENGTA6.base + shot, legenda: 'Captura do local no jogo', credito: FONTE_OPENGTA6.creditoFoto };
}

/* Mesma afinidade dos blocos do gtadb no App.tsx (P0 = a·mundo + b). */
const AX = 0.447038, BX = 175.4749, AY = 0.446994, BY = 174.9066;

/* Séries de cartas: id da subcategoria no app → palavras que identificam a série. */
export const SERIES_CARTAS = [
  ['carta-top-hooker', ['top hooker']], ['carta-backyard', ['backyard']], ['carta-delights', ['delights']],
  ['carta-ed-comics', ['ed comics']], ['carta-jack-hearts', ['jack of hearts']], ['carta-lc-penetrators', ['penetrators']],
  ['carta-lc-swingers', ['swingers']], ['carta-lc-wrath', ['wrath']], ['carta-ls-corkers', ['corkers']],
  ['carta-ls-panic', ['panic']], ['carta-ls-pounders', ['pounders']], ['carta-nine1nine', ['nine1nine', 'nine 1 nine']],
  ['carta-right-wing', ['right wing']], ['carta-ratface', ['ratface']], ['carta-vc-futbol', ['futbol', 'fútbol', 'club de f']],
  ['carta-vc-flamingos', ['flamingos']], ['carta-vc-manatees', ['manatees']], ['carta-vc-narcos', ['narcos']],
];

/*
 * Regras: [kind da fonte, padrão no "type" (ou null = qualquer), subcategoria do app].
 * A primeira que bater vale. 'CARTA' e 'BANCO' têm tratamento próprio; null = fica de fora.
 */
const REGRAS = [
  ['flamingo', null, 'flamingo'],
  ['card', null, 'CARTA'],
  ['waink', /sculpt/i, 'escultura'], ['waink', /curios/i, 'curiosidade'], ['waink', /flusher/i, 'flusher'],
  ['waink', /peewee|billboard/i, 'placa'], ['waink', null, 'ponto'],
  ['magazine', /styl|tattoo/i, 'revista-estilo'], ['magazine', null, 'revista'],
  ['meditation', null, 'meditacao'], ['underwater', null, 'subaquatico'], ['playlist', null, 'playlist'],
  ['hoop', null, 'basquete'], ['bret', null, 'caca-local'], ['stunt', null, 'salto'],
  ['race', /challenge|\btrial\b|stunt run/i, 'contra'], ['race', /meet/i, 'encontro'], ['race', null, 'corrida-rua'],
  ['drone', null, 'drone'], ['range', null, 'tiro'],
  ['arcade', /pool|billiard|snooker/i, 'sinuca'], ['arcade', /mini ?golf/i, 'minigolfe'], ['arcade', null, 'fliperama'],
  ['gang', /compound/i, 'complexo'], ['gang', null, 'gangue'],
  ['bank', null, 'BANCO'],
  ['smash', /pawn/i, 'penhor'], ['smash', null, 'joalheria'],
  ['store', /liquor/i, 'bebidas'], ['store', /fast ?food|burger|diner|taco|chicken|pizza|donut|waffle/i, 'lanchonete'], ['store', null, 'conveniencia'],
  ['fence', /pay ?'?n'? ?spray/i, 'repintura'], ['fence', null, 'receptador'],
  ['package', null, 'pacote'], ['meteorite', null, 'meteorito'], ['treasure', null, 'tesouro'], ['bottle', null, 'garrafa'],
  ['bookswap', null, 'livro'], ['mural', null, 'mural'], ['streetart', null, 'arte'], ['vehicle', null, 'especial'],
  ['bridge', null, 'ponte'], ['knife', null, 'faca'],
  ['basejump', /parachute/i, 'paraquedas'], ['basejump', null, 'basejump'],
  ['fishing', null, 'pesca'], ['hunting', /\bspot\b|ground|\barea\b|location|lodge|^albino gators$/i, 'caca-local'], ['hunting', null, 'caca'],
  ['event', null, 'evento'], ['safe', null, 'cofre'], ['towatm', null, 'caixa'], ['payday', null, 'agiota'],
  ['weapon', /unique/i, 'arma-unica'], ['weapon', /parachute/i, 'paraquedas'], ['weapon', /armou?r|vest|ammo/i, 'protecao'], ['weapon', null, 'arma'],
  ['safehouse', /garage/i, 'garagem'], ['safehouse', null, 'esconderijo'],
  ['shop', /gas/i, 'posto'], ['shop', /mod shop|customs|tuning/i, 'tuning'], ['shop', /pay ?'?n'? ?spray/i, 'repintura'],
  ['shop', /ammu|gun/i, 'loja-armas'], ['shop', /hair|barber|salon|beauty/i, 'beleza'], ['shop', /tattoo/i, 'tatuagem'],
  ['shop', /phone/i, 'celular'], ['shop', /electronic/i, 'eletronico'], ['shop', /shoe/i, 'calcado'], ['shop', /thrift|second.?hand/i, 'brecho'],
  ['shop', /sport/i, 'esportiva'], ['shop', /formal|suit|tailor/i, 'social'], ['shop', /beach|souvenir|swim/i, 'praia'],
  ['shop', /cloth|apparel|fashion|wear/i, 'casual'], ['shop', /car ?wash/i, 'lavajato'], ['shop', /rental/i, 'aluguel'],
  ['shop', /charg/i, 'recarga'], ['shop', /gym/i, 'academia'], ['shop', /\batm\b/i, 'atm'], ['shop', null, 'predio'],
  ['food', /night ?club|cabaret|strip/i, 'boate'], ['food', /\bbar\b|pub|tavern|lounge/i, 'bar'],
  ['food', /truck|stand|vendor|street/i, 'comida-rua'], ['food', /caf[eé]|coffee|fast ?food|takeaway/i, 'cafe'], ['food', null, 'restaurante'],
  ['hotel', null, 'predio'],
  ['transport', /marina/i, 'marina'], ['transport', /airport|airfield|air strip|airstrip/i, 'aeroporto'], ['transport', /heli/i, 'heliponto'],
  ['transport', /ferry/i, 'balsa'], ['transport', /bus/i, 'onibus'], ['transport', /station|metro|train/i, 'trem'], ['transport', null, 'predio'],
  ['civic', /police|sheriff/i, 'policia'], ['civic', /fire/i, 'bombeiros'], ['civic', /hospital|medical/i, 'hospital'], ['civic', null, 'predio'],
  ['leisure', /mini ?golf/i, 'minigolfe'], ['leisure', /golf/i, 'golfe'], ['leisure', /gym/i, 'academia'], ['leisure', null, 'predio'],
  ['nature', null, 'natural'], ['building', null, 'predio'],
  ['other', /yellow loot/i, 'caixa-amarela'], ['other', /scoop/i, 'container'], ['other', /easter/i, 'easter'],
  ['other', /watch/i, 'relogio'], ['other', /flamingo/i, 'flamingo'], ['other', /\batm\b/i, 'atm'], ['other', /meteor/i, 'meteorito'],
  ['other', /heli/i, 'heliponto'], ['other', /car meet/i, 'encontro'], ['other', /lockbox|cash box/i, 'caixa-amarela'],
  ['kenton', null, 'tesouro'],
  // 'other' de tipo desconhecido (ex.: peças dos carros do Wyman) não vira pacote: cai em "Outros pontos das bases" e sai no relatório
];
/* Tipos da fonte que valem mais que o "kind" (a mesma coisa aparece com kinds diferentes, ex.: encomenda como vehicle e como shop). */
const POR_TIPO = [
  [/^vehicle request$/i, 'encomenda'], [/^wyman car$/i, 'wyman'], [/^vehicle spawn$/i, 'spawn'], [/^kitty litter lab$/i, 'lab'],
  [/^waink no ?flusher$/i, 'flusher'], [/^comics?$/i, 'revista'],
  [/^easter egg$/i, 'easter'], // a base guarda alguns easter eggs na camada de pacotes ("Exploding Beached Whale"): o tipo diz o que são
  [/^shipwreck$/i, 'naufragio'], [/^clothing pickups?$/i, 'peca'], // 3.25: antes caíam em "Outros pontos das bases"
  [/^parking garage$/i, 'outro'], // estacionamento: sai na limpeza (src/dados/fora-do-mapa.js), sem aparecer como tipo novo no relatório
];
/* O id da fonte também diz o que o ponto é (easter-egg-049, random-event-358…), mesmo quando o nome não diz. */
const POR_ID = [
  [/^easter-egg-/, 'easter'], [/^random-event-/, 'evento'], [/^yellow-loot-box-/, 'caixa-amarela'],
  [/^scoop-container-/, 'container'], [/^luxury-watch-/, 'relogio'], [/^cocaine-flamingo-/, 'flamingo'],
];
/*
 * O nome manda mais que o tipo: a base guarda alguns flamingos, easter eggs e relógios como
 * "Hidden Package"/"other". Estes nomes levam o ponto para a subcategoria certa, seja qual for o tipo.
 */
const POR_NOME = [
  [/\bcocaine flamingo/i, 'flamingo'], [/^easter egg\b/i, 'easter'], [/\byellow loot box\b/i, 'caixa-amarela'],
  [/\bscoop (shipping )?container\b/i, 'container'], [/\bmeteorite\b/i, 'meteorito'], [/\bluxury watch\b/i, 'relogio'],
  [/\bmagazine tattoo\b|\bstyl(e|ing) magazine\b/i, 'revista-estilo'], [/\bmessage in a bottle\b/i, 'garrafa'],
  [/\bbook swap\b/i, 'livro'], [/\btowable atm\b/i, 'caixa'],
  [/\bpee ?wee'?s? billboard\b/i, 'placa'], [/^(\d+ )?parachutes?\b/i, 'paraquedas'],
  // roupas e acessórios para pegar no chão (a fonte guarda como loja, pacote ou evento)
  [/^scuba gear\b|^(aviator sunglasses|donnie's aviators|snakeskin bucket hat|gentrificator mask|yard sale \(arthur morgan hat\))$/i, 'peca'],
];
/* Lojas de roupa: a fonte diz o estilo na descrição ("Style: Formal"); vale mais que o nome. */
const ESTILO_ROUPA = [[/sportswear/i, 'esportiva'], [/formal/i, 'social'], [/thrift/i, 'brecho'], [/souvenir|swimwear|beach/i, 'praia'], [/casual|streetwear/i, 'casual']];

/*
 * Nomes: primeiro o dicionário (public/data/traducoes/opengta6-pt.json, traduzido à mão); o que não estiver
 * lá (ponto novo na fonte) passa por estas regras: a parte genérica vira português e o nome próprio fica.
 */
const TITULOS = [
  [/^yellow loot box\b/i, 'Caixa amarela'], [/^scoop container\b/i, 'Contêiner SCOOP'], [/^safe\s*-\s*/i, 'Cofre: '], [/^safe\b/i, 'Cofre'],
  [/^meteorite fragments?\b/i, 'Fragmento de meteorito'], [/^meteorite\b/i, 'Meteorito'], [/^styling magazine:/i, 'Revista de estilo:'],
  [/^style magazine:/i, 'Revista de estilo:'], [/^tattoo magazine:/i, 'Revista de tatuagem:'], [/^ahol street art:/i, 'Arte de rua Ahol:'],
  [/^message in a bottle\b/i, 'Mensagem na garrafa'], [/^hidden package\b/i, 'Pacote escondido'], [/^treasure\b/i, 'Tesouro'],
  [/^book swap\b/i, 'Troca de livros'], [/^book:/i, 'Livro:'], [/^towable atm\b/i, 'Caixa eletrônico rebocável'],
  [/^cocaine flamingo\b/i, 'Flamingo da cocaína'], [/^easter egg:/i, 'Easter egg:'], [/^helipad:/i, 'Heliponto:'],
  [/^luxury watch:/i, 'Relógio de luxo:'], [/^luxury watch\b/i, 'Relógio de luxo'], [/^under the bridge:\s*/i, 'Debaixo da ponte: '],
  [/^opponent pool\s*-\s*/i, 'Sinuca contra adversário: '], [/^pool\s*-\s*/i, 'Sinuca: '], [/^hoop (\d+)\b/i, 'Cesta $1'],
  [/^hotspot\s*-\s*/i, 'Ponto de pesca: '], [/^random event:?\s*/i, 'Evento: '], [/^kitty litter lab:/i, 'Laboratório Kitty Litter:'],
  [/^knife flight:\s*/i, 'Voo de faca · '], [/^stun?s?t jump\s+/i, 'Salto · '],
];
const SUFIXOS = [
  [/\s+stunt jump$/i, 'Salto'], [/\s+knife flights?$/i, 'Voo de faca'], [/\s+base jump$/i, 'Salto BASE'], [/\s+under the bridge$/i, 'Debaixo da ponte'],
  [/\s+hunting spot$/i, 'Área de caça'],
];
/* "Nome (cor)" das cartas: cor ou raridade em português. */
const CORES = {
  standard: 'comum', silver: 'prata', gold: 'ouro', bronze: 'bronze', purple: 'roxa', 'deep red': 'vermelho-escura', pink: 'rosa',
  blue: 'azul', 'navy blue': 'azul-marinho', 'dusty pink': 'rosa-antigo', maroon: 'bordô', orange: 'laranja', teal: 'azul-petróleo',
  red: 'vermelha', yellow: 'amarela', white: 'branca', 'light blue': 'azul-clara', green: 'verde', 'bright orange': 'laranja-viva',
  black: 'preta', premium: 'premium', rookie: 'novata', 'hotshot rookie': 'novata promissora', underdog: 'azarã', primo: 'primo',
};
const POR_TIPO_NOME = {
  station: [[/^(.+?) train station$/i, 'Estação de trem de $1'], [/^(.+?) metromover station$/i, 'Estação do Metromover de $1'],
    [/^(.+?) metro station$/i, 'Estação de metrô de $1'], [/^(.+?) station$/i, 'Estação $1']],
  'police station': [[/^(.+?) police (station|department)$/i, 'Delegacia de $1']],
  'fire station': [[/^(.+?) fire (station|department|dept)$/i, 'Corpo de bombeiros de $1']],
  airport: [[/^(.+?) airfield$/i, 'Campo de pouso de $1'], [/^(.+?) airport$/i, 'Aeroporto de $1']],
  marina: [[/^(.+?) marina$/i, 'Marina de $1']],
  garage: [[/^(.+?) garage$/i, 'Garagem: $1']],
  hospital: [[/^(.+?) hospital$/i, 'Hospital de $1']],
  'gas station': [[/^(.+?) gas station\b(.*)$/i, 'Posto $1$2']],
  'convenience store': [[/^(.+?) convenience store\b(.*)$/i, 'Loja de conveniência $1$2']],
};

function titulo(nome, tipo = '') {
  let t = String(nome || '').trim();
  const carta = t.match(/^(?:the )?(.+?) card(?::\s*(.+?))?(?:\s*\(([^)]+)\))?$/i);
  if (carta && /card$/i.test(tipo)) {
    const cor = carta[3] ? CORES[carta[3].toLowerCase()] ?? carta[3] : '';
    return `Carta ${carta[1]}${carta[2] ? `: ${carta[2]}` : ''}${cor ? ` (${cor})` : ''}`;
  }
  for (const [re, pt] of TITULOS) if (re.test(t)) return t.replace(re, pt);
  for (const [re, pt] of SUFIXOS) if (re.test(t)) return `${pt} · ${t.replace(re, '')}`;
  for (const [re, pt] of POR_TIPO_NOME[String(tipo).toLowerCase()] ?? []) if (re.test(t)) return t.replace(re, pt);
  t = t.replace(/\s+part (\d+)\/(\d+)$/i, ': peça $1/$2').replace(/\s*\((\w+)'s? request\)$/i, ' (encomenda do $1)');
  return t;
}

const dinheiroBR = v => '$' + String(v).replace(/[^\d]/g, '').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const slug = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 76);

/* O que as lojas vendem, como a base descreve ("selling sandals, sneakers, and accessories"). Item sem tradução aqui fica de fora. */
const PRODUTOS = {
  'accessories': 'acessórios', 'footwear': 'calçados', 'headphones': 'fones de ouvido', 'earbuds': 'fones intra-auriculares',
  'phone cases': 'capinhas de celular', 'summer wear': 'roupas de verão', 'sandals': 'sandálias', 'boots': 'botas',
  'facial jewelry': 'joias faciais (piercing)', 'everyday attire': 'roupas do dia a dia', 'sneakers': 'tênis', 'denim': 'jeans',
  'athletic clothing': 'roupa esportiva', 'vibrant clubwear': 'roupas de balada', 'high-end clothes': 'roupas de grife', 'clothing': 'roupas',
  'accessories at a bargain': 'acessórios baratos', 'dress shoes': 'sapatos sociais', 'discount sneakers': 'tênis baratos', 'jerseys': 'camisas de time',
  'team apparel': 'roupas de time', 'streetwear': 'streetwear', 'branded apparel': 'roupas de marca', 'cuban apparel': 'roupas cubanas',
  'casual wear': 'roupa casual', 'swimwear': 'moda praia', 'simple everyday styles': 'estilos simples do dia a dia', 'classic styles': 'estilos clássicos',
  'quick trims': 'aparos rápidos', 'basic cuts': 'cortes básicos', 'braids': 'tranças', 'trendy braids': 'tranças da moda', 'waves': 'cabelo ondulado',
  'curls': 'cachos', 'fades': 'degradê', 'tapers': 'corte disfarçado', 'day-to-night styling': 'penteados de dia e de noite', 'uniquely conformative styles': 'estilos únicos',
};
/* Estilo da loja ou do estúdio ("Style: Sportswear"). */
const ESTILOS = {
  'sportswear': 'Esportiva', 'formal': 'Social', 'thrift': 'Brechó', 'souvenir': 'Lembranças', 'swimwear': 'Moda praia', 'beach': 'Praia',
  'casual': 'Casual', 'streetwear': 'Streetwear', 'unisex': 'Unissex', 'beauty salon': 'Salão de beleza', 'barber': 'Barbearia',
  'american traditional': 'Tradicional americano', 'black & gray': 'Preto e cinza', 'anime': 'Anime', 'illustrative': 'Ilustrativo',
  'new school': 'New school', 'old school': 'Old school', 'neo-traditional': 'Neotradicional', 'geometric & blackwork': 'Geométrico e blackwork',
  'lettering': 'Lettering (letras)', 'stick & poke': 'Stick and poke (à mão)',
};
const SUBS_LOJA = new Set(['casual', 'esportiva', 'social', 'praia', 'brecho', 'calcado', 'beleza', 'tatuagem', 'eletronico', 'celular']);
/* Bichos das áreas de caça ("a good place to find black bears and wild boars"), em português. */
const ANIMAIS = {
  'american alligator': 'Jacaré-americano', 'black fox': 'Raposa-negra', 'leonida panther': 'Pantera de Leonida', 'black bear': 'Urso-negro',
  'leonida bobcat': 'Lince de Leonida', 'wild boar': 'Javali', 'wild white turkey': 'Peru-branco selvagem', 'deer': 'Cervo', 'albino gator': 'Jacaré albino',
};
const singular = s => s.replace(/(fox)es$/, '$1').replace(/s$/, '');
export function animaisDe(texto) {
  const m = String(texto || '').match(/(?:place to find|spot for|good for)\s+([^.(]+)/i);
  if (!m) return [];
  return [...new Set(m[1].split(/,\s*(?:and\s+)?|\s+and\s+/).map(x => ANIMAIS[singular(x.trim().toLowerCase())]).filter(Boolean))];
}
function produtosDe(d) {
  const out = [];
  for (const m of d.matchAll(/(?:selling|sells|specializing in|specialising in|offering)\s+([^.;]+)/gi))
    for (let it of m[1].split(/,\s*(?:and\s+)?|\s+and\s+/)) {
      it = it.trim().toLowerCase().replace(/^(?:its|a range of|selling|also offering|offering|the best in)\s+/, '');
      if (PRODUTOS[it] && !out.includes(PRODUTOS[it])) out.push(PRODUTOS[it]);
    }
  return out;
}

/** Lê o que a descrição diz de útil para a ficha (valores, segurança, gangue, o que a loja vende, bichos da área de caça…). */
/* ------------------------------------------------------------------------------------------
 * Campos tirados do texto da própria fonte (nada inventado): onde e como pegar os veículos,
 * quando os eventos e easter eggs aparecem, quanto rendem e a que fazem referência.
 * ------------------------------------------------------------------------------------------ */
const SUBS_VEICULO_OG = new Set(['especial', 'spawn', 'encomenda']);
/** O veículo fica dentro de uma garagem ("in the garage", "found in a garage", "the garage it is in"), não só perto de uma. */
const RE_GARAGEM = /\b(?:in|inside|found in|parked in|parked inside)\b[^.;]{0,30}\bgarages?\b|\bgarage (?:it|they) (?:is|are) in\b|\bgarage downstairs\b/i;
/** Maior valor em dinheiro citado no texto ("$1.5K", "$1,500", "roughly $1.8k" → 1500, 1500, 1800). */
export function maiorValorDe(texto) {
  let maior = 0;
  for (const m of String(texto || '').matchAll(/\$\s?(\d[\d.,]*)\s?(k|mil)?\b/gi)) {
    const bruto = m[1].replace(/[.,]$/, '');
    const n = m[2] ? Number(bruto.replace(',', '.')) * 1000 : Number(bruto.replace(/[.,](\d{3})(?!\d)/g, '$1').replace(/[.,](\d{3})(?!\d)/g, '$1'));
    if (Number.isFinite(n) && n > maior && n < 1e9) maior = Math.round(n);
  }
  return maior;
}
/** Quando aparece, como a fonte descreve ("à noite", "durante o capítulo 2", "depois da missão “Slam Dunk”"). */
export function quandoDe(texto) {
  const d = String(texto || ''), out = [];
  if (/\b(late at night|at night|only at night|nighttime|night time|after dark|seen at night)\b/i.test(d)) out.push('à noite');
  else if (/\b(during the day|daytime|day time|in daylight)\b/i.test(d)) out.push('de dia');
  if (/\bmorning\b/i.test(d)) out.push('de manhã');
  if (/\b(raining|rain|thunderstorm|storm)\b/i.test(d)) out.push('com chuva');
  // 3.23 (zero spoiler): capítulo e missão não entram; quem precisa saber vê o aviso "com o avanço do jogo"
  return out;
}
/** A que o easter egg faz referência ("a nod to Dexter" → "Dexter"). */
export function referenciaDe(texto) {
  const d = String(texto || '');
  const serie = d.match(/\bfrom the ([A-Z][\w'&-]*(?: [A-Z][\w'&-]*)*) (series|show|movies?|films?)\b/) || d.match(/\btake on the ([A-Z][\w'&-]*(?: [A-Z][\w'&-]*)*) (series|show|movies?|films?)\b/);
  if (serie) return `${serie[1]} (${/series|show/i.test(serie[2]) ? 'série' : 'filme'})`;
  const m = d.match(/\b(?:a )?(?:nod|reference|homage|tribute|throwback) to (?:the )?([^.;:(\n]{2,80})/i);
  if (!m) return '';
  let r = m[1].replace(/\s+(and|with|where|which|that|in the)\b.*$/i, '').trim();
  const de = r.match(/^(.+?) from (GTA [IVX]+[^,]*|Grand Theft Auto[^,]*|[A-Z][\w' ]+)$/);
  if (de) r = `${de[1].trim()} (${de[2].trim()})`;
  return r.replace(/[,\s]+$/, '');
}
/** Etiquetas para os filtros finos (só quando o texto da fonte diz). */
export function etiquetasDe(r, sub) {
  const nome = String(r?.name || ''), d = String(r?.description || ''), t = `${nome} ${d}`, out = [];
  if (SUBS_VEICULO_OG.has(sub)) {
    if (RE_GARAGEM.test(d)) out.push('garagem');
    if (/\bpink\b/i.test(t)) out.push('rosa');
    if (/\b(tribute|homage|nod to|reference to|inspired by)\b/i.test(t)) out.push('homenagem');
    if (/\b(at night|nighttime|only at night)\b/i.test(d)) out.push('noite');
  }
  if (sub === 'evento' || sub === 'easter') {
    if (quandoDe(d).includes('à noite')) out.push('noite');
  }
  if ((sub === 'easter' || sub === 'evento') && referenciaDe(d)) out.push('referencia');
  return out;
}
function fichaDe(r, sub) {
  const d = String(r.description || ''), ficha = {};
  const take = d.match(/take value:\s*\$?([\d.,]+)\s*(?:-|–|to)\s*\$?([\d.,]+)/i);
  if (take) ficha.ganho = `${dinheiroBR(take[1])} a ${dinheiroBR(take[2])}`;
  const codigo = d.match(/\bcode:?\s*(\d{3,8})\b/i);
  if (codigo && sub === 'cofre') ficha.codigo = `Código: ${codigo[1]}`;
  const valor = String(r.name || '').match(/\(\$([\d,.]+)\)/) || d.match(/^\$([\d,.]+)\s/);
  if (valor && ['pacote', 'tesouro', 'subaquatico'].includes(sub)) ficha.valor = Number(valor[1].replace(/[^\d]/g, ''));
  const esp = d.match(/specialty:\s*([^;.]+)/i);
  if (esp && sub === 'tuning') ficha.oferece = [`Especialidade: ${esp[1].trim()}`];
  const tipoRoubo = d.match(/robbery:\s*(vault|teller)/i);
  if (tipoRoubo) ficha.tipo = /vault/i.test(tipoRoubo[1]) ? 'Cofre-forte' : 'Caixa do balcão';
  const nivel = d.match(/security:\s*(low|medium|high)/i);
  if (nivel) ficha.nivel = { low: 'Baixa', medium: 'Média', high: 'Alta' }[nivel[1].toLowerCase()];
  const gangue = d.match(/gang:\s*([^;.]+)/i);
  if (gangue) ficha.gangue = gangue[1].trim();
  if (/dye pack jammer/i.test(d)) ficha.precisa = 'Bloqueador de tinta (dye pack jammer)';
  if (/only open with the ultimate edition/i.test(d)) ficha.desbloqueio = 'Só com a Ultimate Edition';
  if (SUBS_LOJA.has(sub)) {
    const est = d.match(/style:\s*([^;.]+)/i);
    if (est && ESTILOS[est[1].trim().toLowerCase()]) ficha.estilo = ESTILOS[est[1].trim().toLowerCase()];
    const vende = produtosDe(d);
    if (/over 50 signature tattoos/i.test(d)) vende.unshift('mais de 50 tatuagens exclusivas do coletivo FAILE');
    if (sub === 'tatuagem' && ficha.estilo) vende.unshift(`tatuagens no estilo ${ficha.estilo.toLowerCase()}`);
    if (vende.length) ficha.destaques = vende;
    const faixa = d.match(/^(high-end|low-end|luxury|discount)\b/i) || d.match(/\b(high-end|low-end|discount)\s+(?:shoe|clothing|clothes)/i);
    if (faixa) ficha.faixa = { 'high-end': 'Luxo', luxury: 'Luxo', 'low-end': 'Popular', discount: 'Barata' }[faixa[1].toLowerCase()];
  }
  if (sub === 'caca-local') {
    const bichos = animaisDe(d);
    if (bichos.length) ficha.animais = bichos;
    const arma = d.match(/recommended weapon:\s*([^;.]+)/i);
    if (arma) ficha.arma = arma[1].trim().replace(/\s+rifle$/i, '').replace(/^/, 'Rifle ');
  }
  if (sub === 'caca') {
    const vale = d.match(/worth (?:up to |~)?\$([\d,.]+)/i);
    if (vale) ficha.valor = Number(vale[1].replace(/[^\d]/g, ''));
    if (/unique|legendary|albino|mutant/i.test(String(r.name || ''))) ficha.raridade = 'Único';
    if (/bret vogel/i.test(d)) ficha.comprador = 'Bret Vogel';
  }
  if (SUBS_VEICULO_OG.has(sub)) {
    const onde = [];
    if (RE_GARAGEM.test(d)) onde.push('Dentro de uma garagem');
    else if (/\bhidden\b/i.test(d)) onde.push('Escondido');
    else if (/\bparked\b/i.test(d)) onde.push('Estacionado');
    if (/random encounter/i.test(d)) onde.push('aparece num evento aleatório');
    if (/\b(at night|nighttime|only at night)\b/i.test(d)) onde.push('só à noite');
    if (/\bcode\b/i.test(d) && /\bphotos?\b/i.test(d)) onde.push('o código da porta está nas fotos do lugar');
    if (onde.length) ficha.aparece = onde.join(' · ');
    if (/key cloner/i.test(d)) ficha.ferramenta = ['Clonador de chave'];
    else if (/slim jim/i.test(d)) ficha.ferramenta = ['Slim Jim'];
    const seg = [];
    if (/\blocked\b/i.test(d) && !/\bunlocked\b/i.test(d)) seg.push('Trancado');
    if (/\balarm(ed)?\b/i.test(d) && !/\bno alarm\b/i.test(d)) seg.push('Alarme');
    if (seg.length) ficha.seguranca = seg;
    const rast = d.match(/\b(no|standard|advanced) tracker\b/i);
    if (rast) ficha.rastreador = { no: 'Sem rastreador', standard: 'Padrão', advanced: 'Avançado' }[rast[1].toLowerCase()];
  }
  if (sub === 'evento' || sub === 'easter') {
    const quando = quandoDe(d);
    if (quando.length) ficha.gatilho = quando.join(' · ').replace(/^./, c => c.toUpperCase());
    const valor = dinheiroDe(d).ganho; // o que a cena pede ("conselho por $5") é custo, não pagamento
    if (valor) { if (sub === 'evento') ficha.pagamento = valor; else ficha.recompensa = dinheiroBR(valor); }
  }
  if (sub === 'easter') { const ref = referenciaDe(d); if (ref) ficha.referencia = ref; }
  if (sub === 'evento') {
    const premio = d.match(/\breward:\s*(?:the )?([^.)]{2,60})/i);
    if (premio) ficha.consequencia = `Recompensa: ${premio[1].trim().replace(/^adrenaline$/i, 'adrenalina')}`;
    else if (/\bunlocks? (?:the |a )?side mission/i.test(d)) ficha.consequencia = 'Libera uma atividade nova';
    else if (/\bunlocks? more races/i.test(d)) ficha.consequencia = 'Libera mais corridas';
    const ref = referenciaDe(d); if (ref) ficha.referencia = ref;
  }
  if (SUBS_VEICULO_OG.has(sub)) {
    // homenagem dita no nome da fonte: "(Paul Walker tribute)"
    const hom = String(r.name || '').match(/\(([^)]+?) (?:tribute|homage)\)/i);
    if (hom) ficha.referencia = hom[1].trim() + (/^paul walker$/i.test(hom[1].trim()) ? " (o ator do Brian O'Conner, de Velozes e Furiosos)" : '');
  }
  if (r.area && typeof r.area === 'string') ficha.endereco = r.area;
  return ficha;
}

/* ------------------------------------------------------------------------------------------
 * Tradução das descrições (inglês → português), sem serviço externo: frases inteiras e
 * moldes comuns da base ("A gas station in Port Gellhorn.", "Take value: $X - $Y"…).
 * Só devolve texto quando traduz a descrição inteira; senão devolve null e o app mostra o
 * original com o botão "Traduzir" (tradutor do navegador ou Google Tradutor).
 * ------------------------------------------------------------------------------------------ */
const COISAS = {
  'streetwear store': ['loja de roupas urbanas', 'f'], 'clothing store': ['loja de roupas', 'f'], 'clothes store': ['loja de roupas', 'f'],
  'salon': ['salão de beleza', 'm'], 'hair salon': ['salão de beleza', 'm'], 'barber shop': ['barbearia', 'f'], 'barbershop': ['barbearia', 'f'],
  'tattoo parlor': ['estúdio de tatuagem', 'm'], 'tattoo shop': ['estúdio de tatuagem', 'm'], 'waffle diner': ['lanchonete de waffles', 'f'],
  'diner': ['lanchonete', 'f'], 'fast food restaurant': ['lanchonete', 'f'], 'burger joint': ['hamburgueria', 'f'], 'pizzeria': ['pizzaria', 'f'],
  'restaurant': ['restaurante', 'm'], 'cafe': ['café', 'm'], 'café': ['café', 'm'], 'coffee shop': ['café', 'm'], 'bar': ['bar', 'm'],
  'nightclub': ['boate', 'f'], 'strip club': ['casa de striptease', 'f'], 'metro station': ['estação de metrô', 'f'], 'train station': ['estação de trem', 'f'],
  'bus station': ['rodoviária', 'f'], 'ferry terminal': ['terminal de balsas', 'm'], 'marina club': ['clube náutico', 'm'], 'marina': ['marina', 'f'],
  'fire rescue station': ['quartel de bombeiros', 'm'], 'fire station': ['quartel de bombeiros', 'm'], 'police station': ['delegacia', 'f'],
  'fleeca bank': ['agência do Fleeca', 'f'], 'bank': ['banco', 'm'], '24/7 supermarket': ['supermercado 24/7', 'm'], 'supermarket': ['supermercado', 'm'],
  'convenience store': ['loja de conveniência', 'f'], 'liquor store': ['loja de bebidas', 'f'], 'gas station': ['posto de gasolina', 'm'],
  'pawn shop': ['loja de penhores', 'f'], 'jewelry store': ['joalheria', 'f'], 'pharmacy': ['farmácia', 'f'], 'hospital': ['hospital', 'm'], 'clinic': ['clínica', 'f'],
  'airfield': ['campo de pouso', 'm'], 'airport': ['aeroporto', 'm'], 'helipad': ['heliponto', 'm'], 'heliport': ['heliponto', 'm'],
  'personal garage': ['garagem particular', 'f'], 'garage': ['garagem', 'f'], 'gun store': ['loja de armas', 'f'], 'gun shop': ['loja de armas', 'f'],
  'mod shop': ['oficina de personalização', 'f'], 'body shop': ['funilaria', 'f'], 'repair shop': ['oficina', 'f'], 'car wash': ['lava-jato', 'm'],
  'car dealership': ['concessionária', 'f'], 'dealership': ['concessionária', 'f'], 'gym': ['academia', 'f'], 'hotel': ['hotel', 'm'], 'motel': ['motel', 'm'],
  'casino': ['cassino', 'm'], 'stadium': ['estádio', 'm'], 'church': ['igreja', 'f'], 'school': ['escola', 'f'], 'park': ['parque', 'm'], 'beach': ['praia', 'f'],
  'apartment building': ['prédio de apartamentos', 'm'], 'mansion': ['mansão', 'f'], 'house': ['casa', 'f'], 'safehouse': ['esconderijo', 'm'],
  'warehouse': ['armazém', 'm'], 'shopping mall': ['shopping', 'm'], 'mall': ['shopping', 'm'], 'bowling alley': ['boliche', 'm'], 'arcade': ['fliperama', 'm'],
  'golf course': ['campo de golfe', 'm'], 'shooting range': ['estande de tiro', 'm'], 'library': ['biblioteca', 'f'], 'museum': ['museu', 'm'],
  'art gallery': ['galeria de arte', 'f'], 'gallery': ['galeria', 'f'], 'theater': ['teatro', 'm'], 'theatre': ['teatro', 'm'], 'movie theater': ['cinema', 'm'],
  'cinema': ['cinema', 'm'], 'lighthouse': ['farol', 'm'], 'pier': ['píer', 'm'], 'bridge': ['ponte', 'f'], 'power plant': ['usina', 'f'], 'prison': ['prisão', 'f'],
  'military base': ['base militar', 'f'], 'trailer park': ['parque de trailers', 'm'], 'campground': ['área de camping', 'f'], 'boat ramp': ['rampa de barcos', 'f'],
  'record store': ['loja de discos', 'f'], 'music store': ['loja de música', 'f'], 'electronics store': ['loja de eletrônicos', 'f'], 'hardware store': ['loja de ferragens', 'f'],
  'bakery': ['padaria', 'f'], 'ice cream shop': ['sorveteria', 'f'], 'donut shop': ['loja de donuts', 'f'], 'bookstore': ['livraria', 'f'], 'store': ['loja', 'f'], 'shop': ['loja', 'f'],
  'motorcycle shop': ['loja de motos', 'f'], 'bike shop': ['loja de bicicletas', 'f'], 'surf shop': ['loja de surfe', 'f'], 'boat shop': ['loja de barcos', 'f'],
  'rooftop bar': ['bar na cobertura', 'm'], 'beach bar': ['bar de praia', 'm'], 'food truck': ['food truck', 'm'], 'taco stand': ['barraca de tacos', 'f'],
};
const PREPS = { in: 'em', on: 'em', at: 'em', near: 'perto de', by: 'perto de', off: 'perto de' };
const FRASES = {
  'part of the ultimate edition': 'Faz parte da Ultimate Edition', 'only open with the ultimate edition': 'Só abre com a Ultimate Edition',
  'teller robbery': 'Roubo no caixa', 'robbery: vault': 'Roubo: cofre-forte', 'large bank with marked bills on site': 'Banco grande, com notas marcadas no local',
  'mod shop known for its custom rims and interiors': 'Oficina conhecida pelas rodas e interiores personalizados', 'a salon with signature styles': 'Um salão com estilos exclusivos',
  'in a crate next to a vehicle: use focus to see it': 'Num caixote ao lado de um veículo: use o Foco para ver', 'on the floor by the pool': 'No chão, perto da piscina',
  'near the construction workers': 'Perto dos operários da obra', 'unique weapon, looted from the hunter': 'Arma única, saqueada do caçador',
  'just west of the waink spot': 'Logo a oeste do ponto de WAiNK', 'just east of the waink spot': 'Logo a leste do ponto de WAiNK',
  'just north of the waink spot': 'Logo ao norte do ponto de WAiNK', 'just south of the waink spot': 'Logo ao sul do ponto de WAiNK',
  'on the roof': 'No telhado', 'on the rooftop': 'Na cobertura', 'underwater': 'Debaixo d’água', 'inside the building': 'Dentro do prédio',
  'behind the building': 'Atrás do prédio', 'under the bridge': 'Debaixo da ponte', 'on the beach': 'Na praia', 'in the water': 'Na água',
  'use focus to see it': 'Use o Foco para ver', 'requires a boat': 'Precisa de barco', 'requires a helicopter': 'Precisa de helicóptero',
};
const fim = s => s.replace(/[\s.;:!]+$/, '');
// nome próprio (fica como na fonte): toda palavra começa com maiúscula ou número, fora conectivos curtos
const proprio = s => !/^(The|A|An)\s/.test(s) && s.split(/[\s,]+/).filter(Boolean).every(w => /^[A-Z0-9$'’"(]/.test(w) || /^(of|de|del|da|do|la|las|los|el|and|&|on|the)$/.test(w)) && /^[A-Z0-9$]/.test(s);
function trecho(t) {
  const s = fim(t.trim());
  if (!s) return '';
  const f = FRASES[s.toLowerCase()];
  if (f) return f;
  const valor = s.match(/^take value:\s*\$?([\d.,]+)\s*(?:-|–|to)\s*\$?([\d.,]+)$/i);
  if (valor) return `Valor do roubo: ${dinheiroBR(valor[1])} a ${dinheiroBR(valor[2])}`;
  const cod = s.match(/^code:?\s*(\d{3,8})$/i);
  if (cod) return `Código: ${cod[1]}`;
  const esp = s.match(/^specialty:\s*(.+)$/i);
  if (esp) return `Especialidade: ${esp[1]}`;
  const dep = s.match(/^the (police department|fire department|hospital|marina) of (.+)$/i);
  if (dep && proprio(dep[2])) return `${{ 'police department': 'Delegacia', 'fire department': 'Corpo de bombeiros', hospital: 'Hospital', marina: 'Marina' }[dep[1].toLowerCase()]} de ${dep[2]}`;
  // "A gas station in Port Gellhorn" / "An airfield in Ambrosia" / "A Fleeca bank on SW 4th Street, Vice Beach"
  const m = s.match(/^(a|an|the)\s+(.+?)\s+(in|on|at|near|by|off)\s+(.+)$/i);
  if (m) {
    const coisa = COISAS[m[2].toLowerCase()];
    if (coisa && proprio(m[4])) {
      const art = m[1].toLowerCase() === 'the' ? (coisa[1] === 'f' ? 'A' : 'O') : (coisa[1] === 'f' ? 'Uma' : 'Um');
      return `${art} ${coisa[0]} ${PREPS[m[3].toLowerCase()]} ${m[4]}`;
    }
  }
  const so = s.match(/^(a|an)\s+(.+)$/i), c2 = so && COISAS[so[2].toLowerCase()];
  if (c2) return `${c2[1] === 'f' ? 'Uma' : 'Um'} ${c2[0]}`;
  return null;
}
/** Divide a descrição em frases do mesmo jeito que o dicionário foi feito. */
export const frasesDe = texto => String(texto || '').trim().split(/(?<=[.!?;])\s+/).map(f => f.trim()).filter(Boolean);
/** Descrição pelo dicionário: só quando todas as frases estão lá (frase vazia = foi juntada na anterior). */
export function traduzirPeloDicionario(texto, frases) {
  if (!frases) return null;
  const pt = [];
  for (const f of frasesDe(texto)) {
    const t = frases[f];
    if (typeof t !== 'string') return null;
    if (t.trim()) pt.push(t.trim());
  }
  // 3.38.4: todas as frases conhecidas e vazias (spoiler ou lixo da fonte) = sem descrição, em vez de mostrar o inglês
  if (!pt.length) return '';
  return pt.join(' ').replace(/([.!?])\s*;/g, '$1').replace(/;\s*$/, '.');
}
/** Descrição inteira em português, ou null quando algum trecho não tem tradução segura. */
export function traduzirDescricao(texto) {
  const partes = String(texto || '').split(/;\s*|(?<=\.)\s+(?=[A-Z])/).filter(p => fim(p).length);
  if (!partes.length) return null;
  const pt = [];
  for (const p of partes) { const t = trecho(p); if (t === null) return null; pt.push(t); }
  return pt.join('. ') + '.';
}

/**
 * Converte a lista da fonte para marcações do app.
 * @param {unknown} lista conteúdo de locations.json (array de registros)
 * @param {{ traducoes?: { nomes?: Record<string, string>, frases?: Record<string, string> } }} [opcoes] dicionário de tradução (public/data/traducoes/opengta6-pt.json)
 * @returns {{ marcadores: object[], relatorio: { total: number, convertidos: number, porSub: Record<string, number>, ignorados: Record<string, number>, foraDoMapa: number } }}
 */
export function converterOpenGta6(lista, { traducoes, lugares, nomesHistoria } = {}) {
  const rel = { total: 0, convertidos: 0, porSub: {}, ignorados: {}, foraDoMapa: 0, traduzidos: { nomes: 0, descricoes: 0, descricoesEmIngles: 0 } };
  const dicNomes = traducoes?.nomes ?? {}, dicFrases = traducoes?.frases ?? null;
  const out = [], vistos = new Set(), originais = new Map();
  if (!Array.isArray(lista)) return { marcadores: out, relatorio: rel };
  for (const r of lista) {
    rel.total++;
    if (!r || typeof r !== 'object') continue;
    const kind = String(r.kind || ''), tipo = String(r.type || ''), nome = String(r.name || '');
    const regra = REGRAS.find(([k, re]) => k === kind && (!re || re.test(tipo) || re.test(nome)));
    const idFonte = String(r.id || '');
    let sub = POR_NOME.find(([re]) => re.test(nome))?.[1] ?? POR_TIPO.find(([re]) => re.test(tipo))?.[1] ?? POR_ID.find(([re]) => re.test(idFonte))?.[1] ?? (regra ? regra[2] : null);
    if (sub === 'CARTA') {
      // 3.38.8: o nome manda, depois o tipo, por último a dica (a dica "na mesma sala da carta do Nine1Nine" jogava a carta na série errada)
      const serie = (t) => SERIES_CARTAS.find(([, ks]) => ks.some(k => t.toLowerCase().includes(k)))?.[0];
      sub = serie(nome) ?? serie(tipo) ?? serie(String(r.description || '')) ?? 'carta-outras'; // série que não deu para ler: entra assim mesmo
    } else if (sub === 'BANCO') {
      sub = /vault/i.test(`${tipo} ${r.description || ''}`) ? 'banco-grande' : 'agencia';
    } else if (/^clothes shop$/i.test(tipo) && sub !== 'peca') {
      const estilo = String(r.description || '').match(/\bStyle:\s*([^.;]+)/i)?.[1];
      sub = (estilo && ESTILO_ROUPA.find(([re]) => re.test(estilo))?.[1]) ?? (/souvenir|gift/i.test(nome) ? 'praia' : sub);
    }
    const chave = `${kind}${tipo ? ' · ' + tipo : ''}`;
    if (!sub) { rel.ignorados[chave] = (rel.ignorados[chave] || 0) + 1; sub = 'outro'; } // tipo novo: entra em "Outros pontos das bases" e aparece no relatório
    if (SUBS_FORA.has(sub)) { rel.limpeza = (rel.limpeza || 0) + 1; continue; } // 3.25: o que só enche o mapa nem é convertido (src/dados/fora-do-mapa.js)
    const x = Number(r.x), y = Number(r.y);
    if (!Number.isFinite(x) || !Number.isFinite(y)) { rel.ignorados['sem posição'] = (rel.ignorados['sem posição'] || 0) + 1; continue; }
    const wx = Math.round(((x - BX) / AX) * 10) / 10, wy = Math.round(((y - BY) / AY) * 10) / 10;
    if (wx < 0 || wx > 1000 || wy < 0 || wy > 1396) { rel.foraDoMapa++; continue; }
    let id = 'og-' + slug(r.id || `${kind}-${nome}-${x}-${y}`);
    while (vistos.has(id)) id += '-b';
    vistos.add(id);
    const desc = String(r.description || '').trim(), nomeLimpo = nome.trim();
    const ue = /ultimate edition/i.test(desc);
    const ptDic = desc ? traduzirPeloDicionario(desc, dicFrases) : null, ptAuto = desc && ptDic === null ? traduzirDescricao(desc) : null;
    if (ptDic !== null) rel.traduzidos.descricoes++; else if (desc && !ptAuto) rel.traduzidos.descricoesEmIngles++;
    let tituloPt = dicNomes[nomeLimpo] ?? titulo(nomeLimpo, tipo);
    // a camada já diz que é easter egg (3.13): "Easter egg: casa de Halloween" vira "Casa de Halloween"
    if (sub === 'easter') tituloPt = tituloPt.replace(/^easter egg:\s*/i, '').replace(/^\S/, c => c.toUpperCase());
    if (dicNomes[nomeLimpo]) rel.traduzidos.nomes++;
    out.push({
      id, title: tituloPt || tipo || 'Sem nome', region: '', subcategory: sub, coordinates: [wx, wy],
      ...(nomeLimpo && tituloPt !== nomeLimpo ? { tituloOriginal: nomeLimpo } : {}),
      description: desc ? (ptDic ?? (ptAuto ? `${ptAuto} (tradução automática)` : `${desc} (texto da fonte, em inglês)`)) : '',
      howToSteps: [], requirements: { character: 'ambos', ...(ue ? { notes: 'Só com a Ultimate Edition' } : {}) }, rewards: [],
      status: r.confidence === 'verified' ? 'verificado' : 'nao-verificado',
      tags: ['fonte-externa', 'opengta6', ...etiquetasDe(r, sub)], ficha: fichaDe(r, sub), fonte: FONTE_OPENGTA6.credito,
      ...(fotoDe(r) ? { midia: [fotoDe(r)] } : {}),
      ...(sub === 'easter' || sub === 'evento' ? { guia: guiaDe(r, sub, { frases: dicFrases }) } : SUBS_VEICULO.has(sub) ? { guia: guiaVeiculoDe(r, sub, { frases: dicFrases }) } : {}),
    });
    // conferido no jogo: o lugar tem outro carro do que a base marca (troca o nome e avisa no painel)
    const cor = CORRECOES_DE_PINS[id];
    if (cor) {
      const m = out[out.length - 1], [ano, mes, dia] = cor.em.split("-");
      m.title = cor.title; m.tituloOriginal = cor.title;
      m.ficha = { ...m.ficha, nomeNaFonte: cor.nomeNaFonte, correcao: `${cor.nota} Conferido no jogo por ${cor.por} em ${dia}/${mes}/${ano}.` };
      rel.corrigidosNoJogo = (rel.corrigidosNoJogo || 0) + 1;
    }
    const pers = sub === 'evento' || sub === 'easter' ? desc.match(/\bonly as (jason|lucia)\b/i) : null;
    if (pers) out[out.length - 1].requirements.character = pers[1].toLowerCase();
    originais.set(id, { name: nomeLimpo, description: desc, x, y });
    if (fotoDe(r)) rel.comFoto = (rel.comFoto || 0) + 1;
    rel.convertidos++;
    rel.porSub[sub] = (rel.porSub[sub] || 0) + 1;
  }
  // guias: séries (cadeias), itens que são recompensa de um evento e os guias revisados à mão
  ligarGuias(out, originais);
  for (const m of out) if (m.guia?.recompensaOuReferencia?.referencia) {
    // referência explicada no guia também conta para o filtro "Referências" e para a ficha
    if (!m.tags.includes('referencia')) m.tags.push('referencia');
    if (!m.ficha.referencia) m.ficha.referencia = m.guia.recompensaOuReferencia.referencia;
  }
  for (const m of out) if (m.guia?.raridade) {
    // carros raros e escondidos (3.11): "raro" em todos, mais "secreto" ou "variante-rara"
    for (const t of ['raro', m.guia.raridade.nivel === 'secreto' ? 'secreto' : 'variante-rara']) if (!m.tags.includes(t)) m.tags.push(t);
  }
  for (const m of out) if (m.guia) { m.guia = mesclarGuia(m.guia, GUIAS_CURADAS[m.id]); rel.guias = (rel.guias || 0) + 1; if (m.guia.curado) rel.guiasRevisados = (rel.guiasRevisados || 0) + 1; }
  if (Array.isArray(lugares)) converterLugares(lugares, Array.isArray(lista) ? lista : [], { out, rel, vistos, dicNomes });
  for (let i = out.length - 1; i >= 0; i--) if (SUBS_FORA.has(out[i].subcategory)) { out.splice(i, 1); rel.limpeza = (rel.limpeza || 0) + 1; } // lugares com nome também
  // candidatos a "onde fica": os lugares com nome e os marcos (Landmark / WAiNK landmark) da própria base
  const marcos = (Array.isArray(lista) ? lista : []).filter(r => r && /landmark/i.test(String(r.type || '')));
  const comArea = (Array.isArray(lista) ? lista : []).filter(r => r && typeof r.area === 'string' && r.area.trim());
  arrematarGuias(out, originais, { lugares: [...(Array.isArray(lugares) ? lugares : []), ...marcos], areas: [...(Array.isArray(lugares) ? lugares : []), ...comArea] }, dicNomes, rel);
  // zero spoiler (3.23): nada que ligue à história; com os nomes das missões (só o robô tem), também a frase que cita uma pelo nome
  const nomesDeLugar = out.flatMap(m => [m.title, m.tituloOriginal]); // nome de missão que também é nome de lugar ou ponto ("Coffee Break Cafe") não entra
  const limpos = semHistoria(out, compilarNomes(Array.isArray(nomesHistoria) ? nomesHistoria : [], nomesDeLugar));
  const iguais = new Set(out);
  rel.semHistoria = { textosLimpos: limpos.filter(m => !iguais.has(m)).length, fora: out.length - limpos.length };
  return { marcadores: limpos, relatorio: rel };
}

/*
 * Arremate dos guias (3.13), depois dos revisados à mão e dos lugares com nome:
 *  - "ligados" que vêm só com o id ganham o título do pin (e somem se o pin não existe);
 *  - cada série é contada de novo (um guia revisado pode pôr um ponto numa série);
 *  - o movimento #NoFlushers liga os cartazes e QR codes do WAiNK que não têm guia;
 *  - onde fica (área, o lugar com nome colado ou perto, e a inspiração real desse lugar), tirado dos lugares
 *    com nome da mesma base: easter eggs, eventos e veículos; nos easter eggs, as etiquetas "adulto" e de tema.
 */
const RE_NOFLUSHERS = /no[- ]?flushers?|non-flusher|don'?t flush/i;
function arrematarGuias(out, originais, { lugares, areas }, dicNomes, rel) {
  const porId = new Map(out.map(m => [m.id, m]));
  // NoFlushers: cartazes, QR codes e marcações sem guia entram como pontos ligados dos easter eggs da série
  const semGuia = out.filter(m => !m.guia && RE_NOFLUSHERS.test(`${originais.get(m.id)?.name ?? ''} ${originais.get(m.id)?.description ?? ''}`)).slice(0, 24);
  for (const m of out) {
    const g = m.guia; if (!g) continue;
    if (g.cadeia?.id === 'noflushers' && m.subcategory === 'easter') g.ligados = [...(g.ligados ?? []), ...semGuia.map(x => ({ id: x.id }))];
    if (g.ligados) {
      const vistos = new Set([m.id]);
      g.ligados = g.ligados.filter(l => l && porId.has(l.id) && !vistos.has(l.id) && vistos.add(l.id)).map(l => ({ id: l.id, titulo: l.titulo || porId.get(l.id).title }));
      if (!g.ligados.length) delete g.ligados;
    }
  }
  const series = new Map();
  for (const m of out) { const c = m.guia?.cadeia; if (c) series.set(c.id, (series.get(c.id) ?? 0) + 1); }
  for (const m of out) {
    const c = m.guia?.cadeia; if (!c) continue;
    const n = series.get(c.id);
    if (n < 2) delete m.guia.cadeia; else m.guia.cadeia = { ...c, total: n };
  }
  // onde fica cada ponto com guia: easter eggs (3.13), eventos e veículos (3.14)
  const valido = p => p && Number.isFinite(Number(p.x)) && Number.isFinite(Number(p.y));
  const ls = lugares.filter(valido), as = areas.filter(valido);
  const comLocal = {};
  for (const m of out) {
    if (!m.guia) continue;
    const o = originais.get(m.id); if (!o || !Number.isFinite(o.x)) continue;
    const local = localDe(o, ls, out, dicNomes, as.filter(p => 'og-' + slug(p.id || '') !== m.id));
    if (local) { m.guia.local = local; comLocal[m.subcategory] = (comLocal[m.subcategory] || 0) + 1; if (local.area && !m.ficha.endereco) m.ficha.endereco = local.area; }
    if (m.subcategory !== 'easter') continue;
    if (m.guia.adulto && !m.tags.includes('adulto')) m.tags.push('adulto');
    for (const t of m.guia.temas ?? []) if (!m.tags.includes(`tema-${t}`)) m.tags.push(`tema-${t}`);
  }
  if (comLocal.easter) rel.easterComLocal = comLocal.easter;
  if (Object.keys(comLocal).length) rel.guiasComLocal = comLocal;
}

/** Nome de lugar que não diz qual é ("Bridge", "Bus Stop", "P", "Intersection") não serve para "fica no/perto de". */
const LUGAR_VAGO = new Set('intersection electronics shop station tower antenna mast'.split(' '));
const lugarComNome = nome => { const n = String(nome || '').trim(); if (n.replace(/[^a-z]/gi, '').length < 3 || /\?|\.\.\.|…/.test(n) || soGenerico(n)) return false; const ws = semNumero(n).match(/[a-z']+/g) ?? []; return !ws.every(w => GENERICAS.has(w.replace(/'s$/, '')) || LUGAR_VAGO.has(w)); };
/**
 * Onde fica um ponto, pelos lugares com nome da Open GTA 6 Map (places.json): a área do lugar mais perto
 * ("Catalan Key", "Key Lento"), o lugar com nome colado a ele (até 2,5 unidades da base; "junto" até 1,2, quando
 * a inspiração real desse lugar também vale) ou, se não, o lugar com nome mais perto (até 6 unidades).
 * Lugar = lugar com nome (places.json) ou marco (Landmark / WAiNK landmark); a área pode vir de qualquer ponto da base.
 * Entre lugares quase à mesma distância, ganha o que o próprio texto do ponto cita ("Ajax Gym").
 */
export function localDe(o, lugares, pins = [], dicNomes = {}, areas = lugares) {
  const d = p => Math.hypot(Number(p.x) - o.x, Number(p.y) - o.y);
  const perto = lugares.map(p => ({ p, d: d(p) })).filter(x => x.d <= 25).sort((a, b) => a.d - b.d);
  // área: a do lugar com nome mais perto (até 6 unidades, costuma dizer até a rua); se não, a de qualquer ponto até 25
  const comArea = l => l.map(p => ({ p, d: d(p) })).filter(x => x.d <= 25 && typeof x.p.area === 'string' && x.p.area.trim()).sort((a, b) => a.d - b.d);
  const daLugar = comArea(lugares).find(x => x.d <= 6), area = (daLugar ?? comArea(areas)[0])?.p.area.trim() ?? '';
  if (!perto.length && !area) return null;
  const texto = `${o.name ?? ''} ${o.description ?? ''}`.toLowerCase();
  const comNome = perto.filter(x => x.d <= 6 && lugarComNome(x.p.name));
  let alvo = comNome.find(x => x.d <= 2.5 && texto.includes(String(x.p.name).toLowerCase().replace(/^the /, ''))) ?? comNome[0];
  const local = {};
  if (area) local.area = area;
  if (alvo) {
    const nome = String(alvo.p.name).trim(), junto = alvo.d <= 1.2;
    // o pin desse lugar: o próprio lugar convertido ou um ponto da base com o mesmo nome a até 1 unidade
    const idLugar = 'og-' + slug(alvo.p.id || '');
    const pin = pins.find(x => x.id === idLugar)
      ?? pins.find(x => (x.tituloOriginal ?? x.title).toLowerCase() === nome.toLowerCase() && Math.hypot((x.coordinates[0] * AX + BX) - Number(alvo.p.x), (x.coordinates[1] * AY + BY) - Number(alvo.p.y)) <= 1.5);
    const real = typeof alvo.p.real_life === 'string' ? alvo.p.real_life.trim() : '';
    local.lugar = { nome: pin?.title ?? dicNomes[nome] ?? nome, ...(pin ? { id: pin.id } : {}), ...(junto && real && !/^[0-9A-Z]{4}\+[0-9A-Z]{2,3}\b/.test(real) ? { inspirado: real.replace(/\.$/, '') } : {}), junto };
  }
  return Object.keys(local).length ? local : null;
}

/*
 * Lugares com nome (places.json): prédios, hotéis, lojas, natureza, transporte. A própria base mostra uma vez só
 * o lugar que também está em locations.json (mesmo nome a até 1 unidade; mesma categoria no mesmo ponto ou a até
 * 0,5 unidade com uma palavra em comum; ou "same_as"): a mesma regra vale aqui. Nome só genérico ("Bridge",
 * "Parking Lot", "Bus Stop") fica de fora: não diz que lugar é e encheria o mapa de pins iguais.
 */
const GENERICAS = new Set(('bridge bridges bus stop parking lot lots train tunnel prison building buildings lake lakes lifeguard tower towers water park parks ' +
  'river construction site warehouse tank tanks cell tennis court courts street vendor radio church garage metro station canal mast guard booth pier ' +
  'footbridge lock turn food fence mod shop hair salon marina pool runway boat ramp railyard public restrooms shoe gun gas supermarket clothes ' +
  'gate hangar dock docks jetty power plant substation pump house beach island islands swamp pond creek bay inlet field farm barn silo shed ' +
  'office offices store market mall hotel motel apartments apartment condos condo school hospital clinic police fire rail yard road highway ' +
  'overpass underpass airfield airport heliport helipad helicopter landing pad terminal bar cafe restaurant diner liquor pawn the of and north south east west ' +
  'old new main big small upper lower central entrance exit area zone point container crane cranes turn turns pit pits grandstand ' +
  'stand stands track paddock control room sculpture statue racetrack interchange grandstands electric electrical substation transformer radar ' +
  'weather broadcast blimp sewage treatment fast tattoo parlour pharmacy casino cash jewelry jewellery grocery minimarket house houses refinery ' +
  'factory empty golf carts soccer baseball football stadium trailer dry submerged car excavator covered dam port cove lighthouse strip volleyball ' +
  'bingo hall sugar mill yellow white fake mural sign welcome smokestack a b c d e f').split(' '));
const semNumero = nome => String(nome).toLowerCase().replace(/\((\d+|[nsew]|ne|nw|se|sw)\)|#\s*\d+|\b\d+[a-z]?\b/g, ' ').replace(/\s+/g, ' ').trim();
const soGenerico = nome => { const ws = semNumero(nome).match(/[a-z']+/g) ?? []; return ws.length > 0 && ws.every(w => GENERICAS.has(w.replace(/'s$/, ''))); };
const palavras = s => new Set((String(s).toLowerCase().match(/[a-z0-9]+/g) ?? []).filter(w => w.length >= 4));

function converterLugares(lugares, locais, { out, rel, vistos, dicNomes }) {
  rel.lugares = { total: lugares.length, convertidos: 0, repetidos: 0, genericos: 0, ignorados: {} };
  const grade = new Map();
  for (const l of locais) {
    const x = Number(l?.x), y = Number(l?.y);
    if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
    const k = `${Math.floor(x)}|${Math.floor(y)}`; grade.set(k, [...(grade.get(k) ?? []), l]);
  }
  const repetido = p => {
    const x = Number(p.x), y = Number(p.y), nome = String(p.name || '').trim().toLowerCase(), pw = palavras(p.name);
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (const l of grade.get(`${Math.floor(x) + dx}|${Math.floor(y) + dy}`) ?? []) {
      const d = Math.hypot(Number(l.x) - x, Number(l.y) - y);
      if (d <= 1 && String(l.name || '').trim().toLowerCase().replace(/^the /, '') === nome.replace(/^the /, '')) return true;
      if (l.kind === p.kind && (d < 0.01 || (d <= 0.5 && [...palavras(l.name)].some(w => pw.has(w))))) return true;
    }
    return false;
  };
  // partes de um mesmo lugar com o mesmo nome ("Fuzzard Power Station (1)", "(N)"…): um pin só
  const jaTem = new Map();
  const parteDeOutro = p => {
    const k = semNumero(p.name), x = Number(p.x), y = Number(p.y);
    const l = jaTem.get(k) ?? [];
    if (l.some(([a, b]) => Math.hypot(a - x, b - y) <= 25)) return true;
    jaTem.set(k, [...l, [x, y]]); return false;
  };
  for (const p of lugares) {
    if (!p || typeof p !== 'object') continue;
    const nome = String(p.name || '').trim(), kind = String(p.kind || ''), tipo = String(p.service || '');
    if (p.same_as || repetido(p)) { rel.lugares.repetidos++; continue; }
    if (!nome || soGenerico(nome) || /\?|\.\.\.|…/.test(nome)) { rel.lugares.genericos++; continue; } // "?" e "..." = nome ainda incerto na base
    if (parteDeOutro(p)) { rel.lugares.repetidos++; continue; }
    const regra = REGRAS.find(([k, re]) => k === kind && (!re || re.test(tipo) || re.test(nome)));
    const sub = POR_NOME.find(([re]) => re.test(nome))?.[1] ??
      (kind === 'building' && (/\b(island|islands|keys?|bay|lake|river|creek|swamp|springs?|inlet|lagoon|reef|hill|marsh|sound|canyon|sandbars|ridge|point)$/i.test(nome) || /^(lake|mount|cape)\b/i.test(nome)) ? 'natural' : null) ??
      (/raceway|speedway|mud club|race ?track/i.test(nome) && ['building', 'leisure'].includes(kind) ? 'autodromo' : null) ??
      (/police|sheriff/i.test(nome) ? 'policia' : /fire (station|rescue|department|dept)/i.test(nome) ? 'bombeiros' : /hospital|medical center/i.test(nome) ? 'hospital' : null) ?? regra?.[2];
    if (!sub || sub === 'CARTA' || sub === 'BANCO') { const k = `${kind}${tipo ? ' · ' + tipo : ''}`; rel.lugares.ignorados[k] = (rel.lugares.ignorados[k] || 0) + 1; continue; }
    const x = Number(p.x), y = Number(p.y);
    if (!Number.isFinite(x) || !Number.isFinite(y)) continue;
    const wx = Math.round(((x - BX) / AX) * 10) / 10, wy = Math.round(((y - BY) / AY) * 10) / 10;
    if (wx < 0 || wx > 1000 || wy < 0 || wy > 1396) { rel.foraDoMapa++; continue; }
    let id = 'og-' + slug(p.id || `${kind}-${nome}-${x}-${y}`);
    while (vistos.has(id)) id += '-b';
    vistos.add(id);
    const area = typeof p.area === 'string' ? p.area.trim() : '', real = typeof p.real_life === 'string' ? p.real_life.trim() : '';
    const tituloPt = dicNomes[nome] ?? titulo(nome, tipo);
    const ficha = {};
    if (area) ficha.endereco = area;
    if (real) ficha.inspirado = real;
    out.push({
      id, title: tituloPt, region: '', subcategory: sub, coordinates: [wx, wy],
      ...(tituloPt !== nome ? { tituloOriginal: nome } : {}),
      description: `${area ? `Em ${area}.` : 'Lugar com nome no mapa.'}${real ? ` Inspiração na vida real: ${real.replace(/\.$/, '')}.` : ''}`,
      howToSteps: [], requirements: { character: 'ambos' }, rewards: [], status: 'nao-verificado',
      tags: ['fonte-externa', 'opengta6', 'lugar'], ficha, fonte: FONTE_OPENGTA6.credito,
    });
    rel.lugares.convertidos++; rel.convertidos++;
    rel.porSub[sub] = (rel.porSub[sub] || 0) + 1;
  }
}
