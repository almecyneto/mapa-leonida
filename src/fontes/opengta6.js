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

export const FONTE_OPENGTA6 = {
  id: 'opengta6',
  nome: 'Open GTA 6 Map',
  autor: 'fbritoferreira e colaboradores',
  licenca: 'CC BY 4.0',
  url: 'https://github.com/fbritoferreira/gta6',
  dados: 'https://fbritoferreira.github.io/gta6/data/locations.json',
  credito: 'Open GTA 6 Map (fbritoferreira), CC BY 4.0',
};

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
  ['race', /challenge/i, 'contra'], ['race', /meet/i, 'encontro'], ['race', null, 'corrida-rua'],
  ['drone', null, 'drone'], ['range', null, 'tiro'],
  ['arcade', /pool|billiard|snooker/i, 'sinuca'], ['arcade', /mini ?golf/i, 'minigolfe'], ['arcade', null, 'fliperama'],
  ['gang', /compound/i, 'complexo'], ['gang', null, 'gangue'],
  ['bank', null, 'BANCO'],
  ['smash', /pawn/i, 'penhor'], ['smash', null, 'joalheria'],
  ['store', /liquor/i, 'bebidas'], ['store', /fast ?food|burger|diner|taco|chicken|pizza|donut|waffle/i, 'lanchonete'], ['store', null, 'conveniencia'],
  ['fence', /pay ?n'? ?spray/i, 'repintura'], ['fence', null, 'receptador'],
  ['package', null, 'pacote'], ['meteorite', null, 'meteorito'], ['treasure', null, 'tesouro'], ['bottle', null, 'garrafa'],
  ['bookswap', null, 'livro'], ['mural', null, 'mural'], ['streetart', null, 'arte'], ['vehicle', null, 'especial'],
  ['bridge', null, 'ponte'], ['knife', null, 'faca'],
  ['basejump', /parachute/i, 'paraquedas'], ['basejump', null, 'basejump'],
  ['fishing', null, 'pesca'], ['hunting', /spot|ground|area|location|lodge/i, 'caca-local'], ['hunting', null, 'caca'],
  ['event', null, 'evento'], ['safe', null, 'cofre'], ['towatm', null, 'caixa'], ['payday', null, 'agiota'],
  ['weapon', /unique/i, 'arma-unica'], ['weapon', /parachute/i, 'paraquedas'], ['weapon', /armou?r|vest|ammo/i, 'protecao'], ['weapon', null, 'arma'],
  ['safehouse', /garage/i, 'garagem'], ['safehouse', null, 'esconderijo'],
  ['shop', /gas/i, 'posto'], ['shop', /mod shop|customs|tuning/i, 'tuning'], ['shop', /pay ?n'? ?spray/i, 'repintura'],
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
];

/* Nomes genéricos em inglês → português (o resto do nome fica como na fonte). */
const TITULOS = [
  [/^yellow loot box\b/i, 'Caixa amarela'], [/^scoop container\b/i, 'Contêiner SCOOP'], [/^safe\b/i, 'Cofre'],
  [/^meteorite fragment\b/i, 'Fragmento de meteorito'], [/^meteorite\b/i, 'Meteorito'], [/^styling magazine:/i, 'Revista de estilo:'],
  [/^style magazine:/i, 'Revista de estilo:'], [/^ahol street art:/i, 'Arte Ahol:'], [/^message in a bottle\b/i, 'Mensagem na garrafa'],
  [/^hidden package\b/i, 'Pacote escondido'], [/^treasure\b/i, 'Tesouro'], [/^book swap\b/i, 'Troca de livros'],
  [/^towable atm\b/i, 'Caixa eletrônico para rebocar'], [/^cocaine flamingo\b/i, 'Flamingo de cocaína'], [/^easter egg:/i, 'Easter egg:'],
];
const SUFIXOS = [[/\s+stunt jump$/i, 'Salto'], [/\s+knife flight$/i, 'Voo de faca'], [/\s+base jump$/i, 'Salto BASE'], [/\s+under the bridge$/i, 'Debaixo da ponte']];

function titulo(nome) {
  let t = String(nome || '').trim();
  for (const [re, pt] of TITULOS) if (re.test(t)) return t.replace(re, pt);
  for (const [re, pt] of SUFIXOS) if (re.test(t)) return `${pt} · ${t.replace(re, '')}`;
  return t;
}

const dinheiroBR = v => '$' + String(v).replace(/[^\d]/g, '').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const slug = s => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 76);

/** Lê o que a descrição diz de útil para a ficha (valores, código do cofre, especialidade…). */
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
  if (/robbery:\s*vault/i.test(d)) ficha.procurado = 4;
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
 * @returns {{ marcadores: object[], relatorio: { total: number, convertidos: number, porSub: Record<string, number>, ignorados: Record<string, number>, foraDoMapa: number } }}
 */
export function converterOpenGta6(lista) {
  const rel = { total: 0, convertidos: 0, porSub: {}, ignorados: {}, foraDoMapa: 0 };
  const out = [], vistos = new Set();
  if (!Array.isArray(lista)) return { marcadores: out, relatorio: rel };
  for (const r of lista) {
    rel.total++;
    if (!r || typeof r !== 'object') continue;
    const kind = String(r.kind || ''), tipo = String(r.type || ''), nome = String(r.name || '');
    const regra = REGRAS.find(([k, re]) => k === kind && (!re || re.test(tipo) || re.test(nome)));
    const idFonte = String(r.id || '');
    let sub = POR_NOME.find(([re]) => re.test(nome))?.[1] ?? POR_ID.find(([re]) => re.test(idFonte))?.[1] ?? (regra ? regra[2] : null);
    if (sub === 'CARTA') {
      const txt = `${nome} ${tipo} ${r.description || ''}`.toLowerCase();
      sub = (SERIES_CARTAS.find(([, ks]) => ks.some(k => txt.includes(k))) || ['carta-outras'])[0]; // série que não deu para ler: entra assim mesmo
    } else if (sub === 'BANCO') {
      sub = /vault/i.test(`${tipo} ${r.description || ''}`) ? 'banco-grande' : 'agencia';
    }
    const chave = `${kind}${tipo ? ' · ' + tipo : ''}`;
    if (!sub) { rel.ignorados[chave] = (rel.ignorados[chave] || 0) + 1; sub = 'outro'; } // tipo novo: entra em "Outros pontos das bases" e aparece no relatório
    const x = Number(r.x), y = Number(r.y);
    if (!Number.isFinite(x) || !Number.isFinite(y)) { rel.ignorados['sem posição'] = (rel.ignorados['sem posição'] || 0) + 1; continue; }
    const wx = Math.round(((x - BX) / AX) * 10) / 10, wy = Math.round(((y - BY) / AY) * 10) / 10;
    if (wx < 0 || wx > 1000 || wy < 0 || wy > 1396) { rel.foraDoMapa++; continue; }
    let id = 'og-' + slug(r.id || `${kind}-${nome}-${x}-${y}`);
    while (vistos.has(id)) id += '-b';
    vistos.add(id);
    const desc = String(r.description || '').trim();
    const ue = /ultimate edition/i.test(desc), pt = desc ? traduzirDescricao(desc) : null;
    out.push({
      id, title: titulo(nome) || tipo || 'Sem nome', region: '', subcategory: sub, coordinates: [wx, wy],
      description: desc ? (pt ? `${pt} (tradução automática)` : `${desc} (texto da fonte, em inglês)`) : '',
      howToSteps: [], requirements: { character: 'ambos', ...(ue ? { notes: 'Só com a Ultimate Edition' } : {}) }, rewards: [],
      status: r.confidence === 'verified' ? 'verificado' : 'nao-verificado',
      tags: ['fonte-externa', 'opengta6'], ficha: fichaDe(r, sub), fonte: FONTE_OPENGTA6.credito,
    });
    rel.convertidos++;
    rel.porSub[sub] = (rel.porSub[sub] || 0) + 1;
  }
  return { marcadores: out, relatorio: rel };
}
