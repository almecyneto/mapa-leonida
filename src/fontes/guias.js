/*
 * Guias de interação dos easter eggs e dos eventos aleatórios (3.10): um esquema só para os dois.
 *
 *   tipoAtivacao   como a coisa começa: passivo (só ver), interacao (fazer algo no lugar), horario-clima
 *                  (só num horário/clima do jogo), etapas (sequência ou série), encontro (cena do mundo
 *                  aberto), pistas (seguir pistas, códigos, fotos).
 *   prerequisitos  { horario, clima, missao, personagem, itens[], outros[] }
 *   etapas         passo a passo numerado, em português
 *   recompensaOuReferencia { desfecho[], recompensa[], dinheiro, custo, itens[], referencia, explicacao,
 *                  confirmada, relatos[] }
 *   alertas, dicas, faltaSaber, cadeia { id, nome, total }, ligados [{ id, titulo }], curado
 *
 * Tudo sai do texto da fonte (Open GTA 6 Map, frase a frase, pelo dicionário de tradução). O que a fonte não
 * diz não é inventado: vai para "faltaSaber" ("a fonte ainda não diz: horário · se repete"). Os guias
 * revisados à mão (src/dados/guias-curadas.js) completam ou corrigem o automático, campo a campo.
 * Usado pelo conversor (src/fontes/opengta6.js), pelo app, por scripts/gerar-paginas.mjs e por
 * scripts/exportar-guias.mjs.
 */

import { TIPOS_ATIVACAO, ORDEM_TIPOS, naturezaDe, subtituloDe, nomeCompletoDe, rotuloTipo } from './guias-rotulos.js';
export { TIPOS_ATIVACAO, ORDEM_TIPOS, naturezaDe, subtituloDe, nomeCompletoDe, rotuloTipo };

/** Séries (cadeias): pontos que a fonte liga pelo mesmo mistério. Só valem com 2 pontos ou mais. */
export const CADEIAS = [
  ['skunk-ape', 'Mistério do Skunk Ape', /skunk ?ape/i],
  ['ovni', 'Mistério dos OVNIs', /\b(ufos?|aliens?|abduct\w*|spaceship|tractor beam|x-files|close encounter)\b/i],
  ['bases-submarinas', 'Bases submarinas e meteoritos', /underwater facilit|yellow buoy|\bmeteorite\b/i, 'easter'],
  ['noflushers', 'Movimento #NoFlushers', /no[- ]?flushers?|non-flusher/i],
  ['culto-passaros', 'Culto dos pássaros', /bird cult|trust the birds|bird obsession/i],
  ['desaparecidos', 'Desaparecidos de Port Gellhorn', /missing person/i],
  ['torres-vigia', 'Mistério das torres de vigia', /watchtower/i],
  ['mapa-cocaina', 'Avião caído e o iate da cocaína', /\bmap\b[^.]{0,40}\b(cocaine|plane)\b|\b(plane|cocaine)\b[^.]{0,40}\bmap\b/i],
  ['pantano', 'Conversas do pântano (volte dias depois)', /witch of the swamp|swamp mother/i],
  ['fantasma-rockledge', 'Fantasma da Rockledge Road', /rockledge (road|rd)\b/i],
];

/* Referências culturais conhecidas: nome e uma explicação curta (texto nosso, conhecimento geral). */
const REFERENCIAS = [
  [/\bdexter\b/i, 'Dexter (série)', 'Série de TV (2006–2013) sobre Dexter Morgan, analista forense da polícia de Miami que leva uma vida dupla de serial killer. A “sala de matar” forrada de plástico é a marca dele.'],
  [/breaking bad|vamonos pest/i, 'Breaking Bad (série)', 'Série de TV (2008–2013). No episódio “Hazard Pay” (temporada 5), Walter White e Jesse Pinkman passam a cozinhar dentro de casas cobertas por tendas de dedetização, com a Vamonos Pest como fachada.'],
  [/\bscarface\b/i, 'Scarface (filme)', 'Filme de 1983 com Al Pacino como Tony Montana, um imigrante cubano que vira chefão do tráfico em Miami. A cena do quarto de hotel é uma das mais lembradas do cinema.'],
  [/\bmario\b/i, 'Super Mario (Nintendo)', 'Os blocos dos jogos do Mario que soltam itens quando o personagem bate neles.'],
  [/\bSaw\b(?! you)|jigsaw/, 'Jogos Mortais (Saw)', 'Franquia de terror iniciada em 2004, em que o assassino Jigsaw prende as vítimas em armadilhas e “jogos” mortais.'],
  [/grove street/i, 'Grove Street (GTA San Andreas)', 'A rua da gangue Grove Street Families, de Carl “CJ” Johnson, em GTA San Andreas (2004).'],
  [/michael de santa|\bfather\/son\b/i, 'Michael De Santa (GTA V)', 'Um dos três protagonistas de GTA V (2013). “Father/Son” é uma das primeiras missões do jogo, com o filho dele, Jimmy.'],
  [/vercetti/i, 'Tommy Vercetti (GTA Vice City)', 'Protagonista de GTA Vice City (2002), jogo ambientado em 1986 na Vice City da Rockstar.', false],
  [/arthur morgan/i, 'Arthur Morgan (Red Dead Redemption 2)', 'Protagonista de Red Dead Redemption 2 (2018), também da Rockstar.'],
  [/x-files/i, 'Arquivo X (série)', 'Série de TV sobre dois agentes do FBI que investigam casos de OVNIs e fenômenos paranormais.'],
  [/bugstar/i, 'Bugstar (GTA V)', 'Empresa de dedetização de Los Santos, a cidade de GTA V. Mais um elo entre os mapas da Rockstar.'],
  [/definitive edition/i, 'GTA San Andreas: The Definitive Edition', 'Em 2021 a casa foi achada no remaster de San Andreas e a comunidade achou que era uma pista de um lugar do GTA VI.'],
  [/skunk ?ape/i, 'Skunk Ape (lenda da Flórida)', 'Criatura do folclore da Flórida, uma espécie de pé-grande dos pântanos famoso pelo cheiro forte.'],
  [/hollow earth/i, 'Terra oca', 'Teoria da conspiração de que o planeta é oco por dentro, com um mundo escondido no interior.'],
  [/\bbigfoot\b/i, 'Pé-grande (Bigfoot)', 'Criatura lendária da América do Norte: um primata gigante que viveria nas florestas.'],
  [/fountain of youth/i, 'Fonte da Juventude', 'Lenda de uma fonte que devolve a juventude a quem bebe dela; na Flórida, é ligada ao explorador espanhol Ponce de León.'],
  [/gta 6 trailer|from the trailer/i, 'Trailers do GTA VI', 'A personagem aparece nos trailers oficiais do jogo.'],
];

const frasesDe = texto => String(texto || '').trim().split(/(?<=[.!?;])\s+/).map(f => f.trim()).filter(Boolean);
const dinheiroBR = v => '$' + String(v).replace(/[^\d]/g, '').replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const maiusc = s => s.replace(/^\s*(\S)/, (_, c) => c.toUpperCase());
const fimPonto = s => { const t = s.trim().replace(/[\s;,:]+$/, ''); return /[.!?…)"”]$/.test(t) ? t : t + '.'; };
const sem = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/* Verbos no imperativo (como aparecem no dicionário de tradução), sem acento. */
const IMPERATIVOS = new Set(('va vai ajude ajude-o ajude-a ajude-os ajude-as de pegue siga fale deixe entre ache abra entregue escute roube mate venha leve assalte ' +
  'acesse descubra devolva convenca pule vire-se coloque encontre tire liberte desafie testemunhe faca mova questione converse abata escaneie chame ' +
  'confronte diga suba coma volte examine sente empurre bata dirija junte-se destrua esvazie fique exploda chegue conheca arrombe recuse venda ' +
  'interaja intervenha mantenha invada levante acalme desca seja provoque beba olhe ande esconda saqueie desamarre ofereca salve atire espere peca ' +
  'pergunte ganhe fuja derrube compre procure use quebre corra nade mergulhe leia aperte puxe estacione resolva lamba grave persiga proteja defenda ' +
  'resgate investigue tente embosque jogue toque monte pilote voe mostre caminhe passe agache-se agache mire cace fotografe pague pesque cave ' +
  'destrave ligue desligue solte carregue guarde atraia alimente mande reboque conserte colete recolha reuna aguarde observe veja repare confira ' +
  'verifique venca saia atravesse escale segure arraste aproxime-se termine complete conclua visite ative aceite escolha responda atenda acelere ' +
  'sobreviva deite durma pare bloqueie ataque cuide prepare dance fume receba consiga junte chute retorne avise denuncie prenda amarre leve-o leve-a ' +
  'leve-os leve-as tome cante grite ignore pare-o siga-o siga-a impeca evite ganhe-o pegue-o libere desbloqueie escaneie-o').split(/\s+/));
/* Começo de frase que pode ir para minúscula depois de "Procure a cena:". */
const MINUSCULA = new Set(('um uma uns umas o a os as dois duas tres quatro cinco seis varios varias tem ha outro outra outros outras alguem ele ela eles elas voce ' +
  'num numa no na nos nas este esta neste nesta mais muitos muitas manifestantes ativistas policiais ladroes criminosos bandidos vizinhos membros bebado ' +
  'aviao monstro cartaz escritos manequins codigo parte tentam campistas atras dentro drogas embaixo debaixo perto em ao do da pessoas gente homem mulher casal grupo turista turistas cacadores').split(/\s+/));
/* Começos que narram uma sequência (ficam como passo, sem "Procure a cena"). */
const NARRA = /^(voc[eê]|ao |quando |passando|dirigindo|andando|seguindo|logo |enquanto |depois d|em seguida|assim que|mais (à|a) frente|l[áa] dentro|do outro lado)/i;

const primeiraCrua = s => String(s).trim().replace(/^[("“'¿¡]+/, '').split(/[\s,.:;!?]+/)[0]?.toLowerCase() || '';
const primeira = s => sem(primeiraCrua(s));
/* "dê"/"faça" só valem com acento ("de" e "faca" são outra coisa). */
const verbo = s => { const w = primeiraCrua(s), k = sem(w); return IMPERATIVOS.has(k) && !(k === 'de' && w !== 'dê') && !(k === 'faca' && w !== 'faça'); };
/** O trecho começa com um verbo no imperativo (pulando "À noite, ", "Com a faca, ", "No banheiro: "…)? */
export function ehImperativo(pt) {
  const t = String(pt || '').trim().replace(/^só com (jason|lucia):\s*/i, '');
  if (verbo(t)) return true;
  const m = t.match(/^[^,:;]{2,48}[,:]\s+(.+)$/);
  return !!m && verbo(m[1]) && !/^(se |quando |depois de |enquanto )/i.test(t);
}

/** Horário do jogo, como a fonte diz ("at midnight", "around 3 am", "late at night"). */
export function horarioDe(texto) {
  const d = String(texto || '');
  if (/\bright after midnight\b/i.test(d)) return { texto: 'logo depois da meia-noite', exato: true };
  if (/\bmidnight\b/i.test(d)) return { texto: 'à meia-noite', exato: true };
  const h = d.match(/\b(around|about|roughly|at|by)?\s*(\d{1,2})(?::(\d{2}))?\s?(am|pm|a\.m\.|p\.m\.)(?![a-z])/i);
  const h24 = h ? null : d.match(/\b(around|about|roughly|at|by)\s+([01]?\d|2[0-3]):([0-5]\d)\b/i);
  if (h24) {
    const n = Number(h24[2]), mm = h24[3] !== '00' ? h24[3] : '';
    const hora = `${n}h${mm}${n <= 5 ? ' da madrugada' : n <= 11 ? ' da manhã' : ''}`;
    const aprox = /around|about|roughly/i.test(h24[1]);
    return { texto: `${aprox ? 'por volta d' : ''}${n === 1 ? (aprox ? 'a' : 'à') : (aprox ? 'as' : 'às')} ${hora}`, exato: true };
  }
  if (h) {
    const n = Number(h[2]) % 12 + (/^p/i.test(h[4]) ? 12 : 0), mm = h[3] && h[3] !== '00' ? h[3] : '';
    const hora = `${n}h${mm}${n <= 5 ? ' da madrugada' : n <= 11 ? ' da manhã' : ''}`;
    const aprox = !h[1] || /around|about|roughly/i.test(h[1]);
    return { texto: `${aprox ? 'por volta d' : ''}${n === 1 ? (aprox ? 'a' : 'à') : (aprox ? 'as' : 'às')} ${hora}`, exato: true };
  }
  if (/\blate at night\b/i.test(d)) return { texto: 'tarde da noite', exato: false };
  if (/\b(at night|only at night|nighttime|night time|after dark|in the evening)\b/i.test(d)) return { texto: 'à noite', exato: false };
  if (/\b(during the day|daytime|day time|in daylight)\b/i.test(d)) return { texto: 'de dia', exato: false };
  if (/\b(at sunset|at dusk)\b/i.test(d)) return { texto: 'ao pôr do sol', exato: false };
  if (/\b(at sunrise|at dawn)\b/i.test(d)) return { texto: 'ao amanhecer', exato: false };
  return null;
}
/** Clima como condição (não como efeito: "a neblina cobre a estrada" não conta). */
export function climaDe(texto) {
  const d = String(texto || '');
  if (/\b(when it rains|while it rains|in the rain|during (the )?rain|raining|rainy)\b/i.test(d)) return 'com chuva';
  if (/\b(thunderstorms?|during a storm|in a storm|stormy)\b/i.test(d)) return 'com tempestade';
  if (/\b(when (it'?s )?foggy|in (the )?fog\b|during (the )?fog)\b/i.test(d)) return 'com neblina';
  return '';
}
/** Progresso na história que a fonte cita. */
export function missaoDe(texto) {
  const d = String(texto || '');
  const m1 = d.match(/\bafter (?:completing|finishing) (?:the )?chapter (\d) missions? ["“]([^"”]{2,60})["”]/i);
  if (m1) return `Depois da missão “${m1[2].trim()}” (capítulo ${m1[1]})`;
  const m2 = d.match(/\bafter (?:completing |finishing )?(?:the )?missions? ["“]([^"”]{2,60})["”]/i);
  if (m2) return `Depois da missão “${m2[1].trim()}”`;
  const c1 = d.match(/\bduring chapter (\d)\b/i);
  if (c1) return `Durante o capítulo ${c1[1]}`;
  const c2 = d.match(/\bunlocked:\s*chapter (\d)\b|\bfrom chapter (\d)\b/i);
  if (c2) return `A partir do capítulo ${c2[1] || c2[2]}`;
  return '';
}
/** Ganho e custo em dinheiro citados ("$200 se ganhar" é ganho; "pede $500", "conselho por $5" é custo). */
export function dinheiroDe(texto) {
  let ganho = 0, custo = 0;
  const d = String(texto || '');
  for (const m of d.matchAll(/\$\s?(\d[\d.,]*)\s?(k|mil)?\b/gi)) {
    const bruto = m[1].replace(/[.,]$/, '');
    const n = m[2] ? Number(bruto.replace(',', '.')) * 1000 : Number(bruto.replace(/[.,](\d{3})(?!\d)/g, '$1').replace(/[.,](\d{3})(?!\d)/g, '$1'));
    if (!Number.isFinite(n) || n <= 0 || n >= 1e9) continue;
    const antes = d.slice(Math.max(0, m.index - 40), m.index).split(/[.;!?]/).pop() || '';
    const ehCusto = /\b(ask(s|ed|ing)?|demand(s|ed|ing)?|beg(s|ging)?)\b[^$]{0,25}$/i.test(antes)
      || /\b(pay|pays|paying|costs?|charg(e|es|ed|ing)|fee|bribe|price|advice|secret|future|reading)\b[^$]{0,14}$/i.test(antes);
    if (ehCusto) custo = Math.max(custo, Math.round(n)); else ganho = Math.max(ganho, Math.round(n));
  }
  return { ganho, custo };
}
function itensDe(d) {
  const out = [];
  if (/\b(?:carrying|have|has|need|needs|with) (?:a )?knife\b/i.test(d)) out.push('Uma faca');
  if (/\bgive (?:him|her|them|the [a-z]+) a cigarette\b|\bif you give\b[^.]{0,30}\bcigarette/i.test(d)) out.push('Um cigarro para dar');
  if (/\bas you boat\b|\bjump off a boat\b|\bboat through\b/i.test(d)) out.push('Um barco');
  return out;
}
export function referenciaExplicadaDe(texto) {
  const d = String(texto || '');
  for (const [re, nome, explicacao, confirmada] of REFERENCIAS) if (re.test(d)) return { referencia: nome, explicacao, confirmada: confirmada !== false };
  return null;
}
export function cadeiaDe(texto, sub) {
  for (const [id, nome, re, soSub] of CADEIAS) if ((!soSub || soSub === sub) && re.test(String(texto || ''))) return { id, nome };
  return null;
}

/** Divide pelo separador só fora de parênteses ("(4 ou 5 inimigos; arma com silenciador)" fica junto). */
function foraDeParenteses(t, sep) {
  const out = []; let nivel = 0, ini = 0;
  for (let i = 0; i < t.length; i++) {
    if (t[i] === '(') nivel++; else if (t[i] === ')') nivel = Math.max(0, nivel - 1);
    else if (!nivel) { const m = t.slice(i).match(sep); if (m && m.index === 0) { out.push(t.slice(ini, i)); i += m[0].length - 1; ini = i + 1; } }
  }
  out.push(t.slice(ini));
  return out;
}
/* Unidades da descrição: frase da fonte + tradução, quebradas em "a > b > c" e em "contexto: faça x, y e z". */
function unidades(desc, frases) {
  const out = [];
  const ens = frasesDe(desc);
  let pts = ens.map(f => (frases && typeof frases[f] === 'string' ? frases[f] : null));
  if (pts.some(p => p === null)) pts = null;
  if (!pts) return []; // sem tradução frase a frase: o guia fica só com o que dá para tirar do inglês
  ens.forEach((en, i) => {
    const pt = pts[i].trim();
    if (!pt) { if (out.length) out[out.length - 1].en += ' ' + en; return; } // a tradução juntou esta frase na anterior
    // frase que continua a anterior ("uncover a... weird encounter", "Return her... or don't")
    if (out.length && /^[a-z]/.test(en) && !/[.!?]["”]?$/.test(out[out.length - 1].pt.replace(/\.\.\.$/, ''))) {
      const ant = out[out.length - 1]; ant.en += ' ' + en; ant.pt = `${ant.pt.replace(/\.\.\.$/, '…')} ${pt.replace(/^\s*(\S)/, (_, c) => c.toLowerCase())}`; return;
    }
    out.push({ en, pt });
  });
  const lista = s => foraDeParenteses(s.replace(/[.;]\s*$/, ''), /,\s+(?:e\s+)?|\s+e\s+(?=\S+\s)/).map(x => x.trim()).filter(Boolean);
  const quebradas = [];
  for (const u0 of out) {
    // "a > b > c" e "isto; aquilo" viram trechos separados
    const pedacos = u0.pt.includes(' > ') ? u0.pt.split(/\s+>\s+/) : foraDeParenteses(u0.pt, /;\s+/);
    for (const p0 of pedacos) {
      const pt = maiusc(p0.trim()); if (!pt) continue;
      const u = { en: u0.en, pt };
      const c = pt.match(/^([^:]{3,110}):\s+(.+)$/);
      if (c) {
        const partes = lista(c[2]);
        if (partes.length >= 2 && partes.every(verbo)) {
          quebradas.push({ en: u.en, pt: c[1].trim(), pre: true });
          partes.forEach(p => quebradas.push({ en: u.en, pt: maiusc(p) }));
          continue;
        }
      }
      const partes = lista(pt);
      if (partes.length >= 2 && partes.every(p => verbo(p.replace(/^(depois|ent[ãa]o|a[íi])\s+/i, '')))) { partes.forEach(p => quebradas.push({ en: u.en, pt: maiusc(p) })); continue; }
      quebradas.push(u);
    }
  }
  return quebradas;
}

const RE_ALERTA_PT = /^(cuidado|aten[çc][ãa]o|aviso|não chegue|evite)\b/i;
const RE_PRE_EN = /^(if you(?:'ve| have| had)? (?:done|finished|completed|already|beaten)|only (as|after|when|if)|may only|you (need|must)|must have|requires?|after (completing|finishing))\b/i;
/* "During chapter 2, …", "At night, …": a condição já vira etiqueta; o resto da frase segue como cena/passo. */
const RE_PREFIXO_EN = /^(during chapter \d|at night|late at night|only at night|at midnight|right after midnight|around [\d:]+( ?(am|pm))?|in chapter \d)\b[^,:]{0,20}[,:]\s*/i;
const RE_PRE_PT = /^(se voc[eê] (j[áa] )?(fez|terminou|concluiu|completou|tiver feito|tiver terminado)|s[óo] (aparece|depois)|talvez s[óo]|pode aparecer s[óo]|depois de (concluir|terminar|completar)|precisa|[ée] preciso)/i;
const RE_RELATO = /^(encontrei|acordei|vi|achei|fui|desmaiei|questionei|consegui)\b|\b(membros|jogadores) (relatam|dizem|contam|acharam|encontraram)\b|\bum(a)? (jogador(a)?|membro) (achou|encontrou|saqueou|pegou|relata|diz|conta)\b/i;
const RE_RECOMPENSA = /\$\s?\d|\b(libera|liberam|desbloqueia|desbloqueiam|ganha|ganhe|rende|rendem|recompensa|aumento|b[ôo]nus)\b|\bpara (pegar|vender)\b|(?<!\p{L})[úu]nic[ao]s?(?!\p{L})/iu;
const RE_DICA = /^(h[áa] |tem |tamb[ée]m|perto|ao lado|do lado|aqui tamb[ée]m)|\bpodem? ser achad|\bfica(m)? (bem )?perto\b/i;
const RE_PEDIDO = /\b(pedem?|pediu) (para voc[eê]|que voc[eê]|sua ajuda|ajuda|carona|uma carona)|\bdesafiam? voc[eê]|\bconvidam? voc[eê]|\bquer(em)? que voc[eê]|\bchamam? voc[eê]/i;
const RE_SEGUE = /\bvolt(e|ar) (alguns|uns|em alguns) dias\b|\bcome back (a few|in a few) days\b/i;
const RE_UNICO_EN = /\b(one[- ]time|only once|won'?t (come back|reappear|respawn)|lose it for good|lose it forever|gone for good)\b/i;

/**
 * Guia automático de um easter egg ou evento, a partir do registro da fonte.
 * @param {{ name?: string, description?: string, area?: string }} r registro de locations.json
 * @param {'easter'|'evento'} sub
 * @param {{ frases?: Record<string, string> | null }} [opcoes] dicionário de tradução frase a frase
 */
export function guiaDe(r, sub, { frases } = {}) {
  const nome = String(r?.name || ''), desc = String(r?.description || '').trim(), area = typeof r?.area === 'string' ? r.area.trim() : '';
  const tudo = `${nome}. ${desc}`;
  const hor = horarioDe(desc), clima = climaDe(desc), missao = missaoDe(desc);
  const pers = desc.match(/\bonly as (jason|lucia)\b|\b(jason|lucia) only\b/i);
  const prerequisitos = {};
  if (hor) prerequisitos.horario = maiusc(hor.texto);
  if (clima) prerequisitos.clima = maiusc(clima);
  if (missao) prerequisitos.missao = missao;
  if (pers) prerequisitos.personagem = maiusc((pers[1] || pers[2]).toLowerCase());
  const itens = itensDe(desc);
  if (itens.length) prerequisitos.itens = itens;
  const outros = [];
  const etapas = [], desfecho = [], recompensa = [], relatos = [], dicas = [], alertas = [];
  let cena = '', acoes = 0;
  const us = unidades(desc, frases);
  us.forEach((u, i) => {
    let pt = u.pt.trim();
    if (!pt) return;
    if (/^\(.*\)\.?$/.test(pt)) return; // nota entre parênteses da fonte
    if (/^s[óo] com (jason|lucia)\.?$/i.test(pt) && prerequisitos.personagem) return;
    if (hor && /^(talvez )?s[óo] (apare[çc]a|aparece|acontece) (à|de) noite\.?$/i.test(pt)) return;
    if (RE_PREFIXO_EN.test(u.en) && !u.pre) { const r2 = pt.replace(/^[^,:]{2,28}[,:]\s*/, ''); if (r2 !== pt && r2.length > 8) pt = maiusc(r2); }
    const imper = ehImperativo(pt);
    if (RE_ALERTA_PT.test(pt)) { alertas.push(fimPonto(maiusc(pt))); return; }
    if (/marker (may|might) need/i.test(u.en) && /marcador/i.test(pt)) { alertas.push('Posição aproximada: a própria fonte avisa que o marcador pode precisar de ajuste.'); return; }
    if (!imper && (RE_PRE_PT.test(pt) || (RE_PRE_EN.test(u.en) && !u.pre && i === us.findIndex(x => x.en === u.en)))) {
      if (!(missao && /cap[íi]tulo|miss[ãa]o/i.test(pt) && pt.length < 70)) outros.push(fimPonto(pt));
      return;
    }
    if (!imper && RE_RELATO.test(pt)) { relatos.push(fimPonto(maiusc(pt))); return; }
    if (i > 0 && /^(h[áa]|tem|tamb[ée]m)\s/i.test(pt)) { dicas.push(fimPonto(maiusc(pt))); return; }
    if (/^d[áa] para\b/i.test(pt) && i > 0) {
      if (RE_RECOMPENSA.test(pt)) { recompensa.push(fimPonto(maiusc(pt))); return; }
      if (/\b(achar|ver|encontrar|olhar|ouvir falar)\b/i.test(pt) && !/\b(oferecer|ajudar|aceitar|participar|seguir|perseguir|levar|roubar|salvar|escolher|recusar|dar carona)\b/i.test(pt)) { dicas.push(fimPonto(maiusc(pt))); return; }
      acoes++; etapas.push(fimPonto(maiusc(pt))); return;
    }
    if (imper && i > 0 && RE_RECOMPENSA.test(pt) && /^(ganhe|pegue|leve)\b/i.test(pt) && /\$\s?\d/.test(pt)) { recompensa.push(fimPonto(maiusc(pt))); return; }
    if (imper || RE_PEDIDO.test(pt) || /^se voc[eê](?=[\s,])/i.test(pt) || /^d[áa] para\b/i.test(pt)) {
      acoes++;
      // "faça isto: o resultado" → o passo e, no último, o que acontece
      const c = pt.match(/^([^:]{3,140}):\s+(.+)$/);
      if (c && ehImperativo(c[1]) && !ehImperativo(c[2])) { etapas.push(fimPonto(c[1])); desfecho.push(fimPonto(maiusc(c[2]))); }
      else etapas.push(fimPonto(maiusc(pt)));
      return;
    }
    if (RE_RECOMPENSA.test(pt) && (i > 0 || etapas.length)) { recompensa.push(fimPonto(maiusc(pt))); return; }
    if (!cena && !etapas.length) { cena = pt; return; }
    if (RE_DICA.test(pt)) { dicas.push(fimPonto(maiusc(pt))); return; }
    if (u.pre) { etapas.push(fimPonto(maiusc(pt))); return; }
    if (/^melhor\b/i.test(pt)) { dicas.push(fimPonto(maiusc(pt))); return; }
    if (sub === 'easter' && !etapas.length) { dicas.push(fimPonto(maiusc(pt))); return; }
    etapas.push(fimPonto(maiusc(pt)));
  });
  if (cena) {
    // a cena vira o 2º passo ("Procure a cena: …"); se ela já narra ("Você ouve um tiro…"), fica como está
    const t = NARRA.test(cena) ? fimPonto(maiusc(cena)) : `Procure a cena: ${MINUSCULA.has(primeira(cena)) ? cena.replace(/^\s*(\S)/, (_, c) => c.toLowerCase()) : cena}`;
    etapas.unshift(fimPonto(t));
  }
  // 1º passo: ir até o ponto (quando a fonte já não começa com "Vá…" / "Dirija até aqui…")
  if (!/^(v[áa]|dirija até)(?=[\s,]|$)/i.test(etapas[0] || '') || cena) {
    const quando = hor ? `, ${hor.texto}` : '';
    etapas.unshift(`Vá até o ponto marcado no mapa${area ? `, em ${area}` : ''}${quando}.`);
  }
  if (!us.length && desc) {
    // sem tradução frase a frase: o passo a passo fica só com o caminho; a descrição aparece acima
    etapas.push('Siga a descrição acima.');
  }
  const { ganho, custo } = dinheiroDe(desc);
  if (custo) outros.push(`Leve dinheiro: na cena pedem até ${dinheiroBR(custo)}.`);
  if (outros.length) prerequisitos.outros = [...new Set(outros)];
  if (RE_SEGUE.test(desc) || RE_SEGUE.test(us.map(u => u.pt).join(' '))) alertas.push('A história continua: volte ao local alguns dias depois (no jogo).');
  if (/lose it for good|lose it forever|gone for good/i.test(desc)) alertas.push('Se não pegar na hora, pode perder o item para sempre.');
  const rr = {};
  if (desfecho.length) rr.desfecho = desfecho;
  if (recompensa.length) rr.recompensa = recompensa;
  if (ganho) rr.dinheiro = ganho;
  if (custo) rr.custo = custo;
  if (relatos.length) rr.relatos = relatos;
  if (/\bunlocks? (?:the |a )?side mission|\bunlock a side mission/i.test(desc) && !recompensa.some(x => /miss[ãa]o/i.test(x))) (rr.recompensa ??= []).push('Libera uma missão secundária.');
  const ref = referenciaExplicadaDe(tudo);
  if (ref) Object.assign(rr, ref);
  const cadeia = cadeiaDe(tudo, sub);
  // tipo de ativação: o mais específico que a fonte permite dizer
  const nAcoes = acoes;
  let tipoAtivacao;
  if (/\b(clues?|investigat\w*|puzzle|riddle|logbook|(?<!qr )codes?|photos?|posters?|find out|work ?out where)\b/i.test(desc)) tipoAtivacao = 'pistas';
  else if (nAcoes >= 3 || desc.includes(' > ') || RE_SEGUE.test(desc) || /\b(story ?line|quest ?line|starts the|chain|series of|one of the (three|four|five|\d))\b/i.test(desc)) tipoAtivacao = 'etapas';
  else if (hor || clima) tipoAtivacao = 'horario-clima';
  else if (sub === 'evento') tipoAtivacao = 'encontro';
  else tipoAtivacao = acoes ? 'interacao' : 'passivo';
  const faltaSaber = [];
  if (!desc) faltaSaber.push('o que acontece no local');
  if (sub === 'evento') {
    if (!hor) faltaSaber.push('horário');
    if (!ganho && !recompensa.length && !desfecho.length) faltaSaber.push('recompensa');
    if (!RE_UNICO_EN.test(desc)) faltaSaber.push('se repete ou é único');
  }
  return {
    tipoAtivacao, prerequisitos, etapas,
    ...(Object.keys(rr).length ? { recompensaOuReferencia: rr } : {}),
    ...(alertas.length ? { alertas: [...new Set(alertas)] } : {}),
    ...(dicas.length ? { dicas } : {}),
    ...(faltaSaber.length ? { faltaSaber } : {}),
    ...(cadeia ? { cadeia } : {}),
  };
}

/* ==========================================================================================
 * Veículos (3.11): o mesmo guia, com o MÉTODO de obtenção no lugar do tipo de ativação
 *   rua · garagem · escondido · container · recompensa · spawn · encomenda · etapas · horario-clima · encontro
 * e a RARIDADE: "secreto" (garagem fechada, galpão, contêiner, etapas, recompensa, condição) ou
 * "raro" (variante rosa, dourada ou roxa, homenagem). Tudo do texto da fonte.
 * ========================================================================================== */
export const SUBS_VEICULO = new Set(['especial', 'spawn', 'encomenda', 'wyman', 'unico', 'abandonado', 'gratis']);
const RE_GARAGEM_V = /\b(?:in|inside|found in|parked in|parked inside|kept in|stashed in)\b[^.;]{0,30}\bgarages?\b(?!\s*(?:in|at)?\s*the\s+(?:alley|driveway))|\bgarage (?:it|they) (?:is|are) in\b|\bgarage downstairs\b|\binto the garage\b|\b(?:open|break into|enter) the (?:\w+ )?garage\b|\bin the (?:first|second|last|grey|green) garage\b/i;
const RE_ESTACIONAMENTO = /\bparking garage\b|\bcar park\b/i;
const RE_ESCONDIDO_V = /\b(hidden|barn|warehouse|hangar|shed|bunker|basement|lockup|hideout|under the house|behind a locked gate|abandoned building|indoors|stashed)\b/i;
const RE_CONTAINER_V = /\b(scoop container|shipping container|yellow container|container)\b/i;
const RE_RECOMPENSA_V = /\b(rewards?|awarded|gifted|given to you|unlocks? (?:it|here)|can be unlocked|after all \d|at the end of the [\w\s]+ trail|for completing|in return for|stolen to order|GTA\+)\b/i;
const RE_ENCONTRO_V = /\b(random encounter|NPC you meet|linked to an NPC|after (?:a|the) strange experience|after the mission)\b/i;
const RE_SPAWN_V = /\b(save and reload|doesn'?t always spawn|not always|\d out of \d visits|may not be a fixed spawn|most of the time|every time for one member|spawns? here consistently|always parked here|always here)\b/i;
const RE_DOURADO = /\b(gold|golden|gilded|rose gold)\b(?!\s+mine)/i;
/* A frase descreve o carro (cor, pintura, placa, modelo), e não o lugar ou a história. */
const RE_APARENCIA = /\b(pintura|placa|preto|preta|branco|branca|vermelho|vermelha|azul|verde|amarelo|amarela|laranja|rosa|roxo|roxa|dourad[oa]|prata|ouro|listras|adesivos?|grafite|acabamento|rodas|pneus|réplica|estilo|modificad[oa]|personalizad[oa]|versão|clássico|retrô|lowrider|capô|cílios|kit)\b/i;
export const TIPOS_VEICULO = ['rua', 'garagem', 'escondido', 'container', 'recompensa', 'spawn', 'encomenda'];

/** Raridade de um veículo, com os motivos (do texto da fonte). */
export function raridadeVeiculoDe(nome, desc, sub, tipo) {
  const t = `${nome}. ${desc}`, motivos = [];
  if (sub === 'wyman') motivos.push('Peça de um carro clássico do Wyman');
  if (tipo === 'garagem') motivos.push('Dentro de garagem fechada');
  if (tipo === 'escondido') motivos.push('Escondido em lugar fechado');
  if (tipo === 'container') motivos.push('Trancado num contêiner');
  if (tipo === 'recompensa') motivos.push('Recompensa de desafio ou missão');
  if (tipo === 'etapas') motivos.push('Só sai com várias etapas');
  if (tipo === 'encontro') motivos.push('Aparece num evento ou depois de missão');
  if (tipo === 'horario-clima') motivos.push('Só aparece em certo horário');
  const secreto = motivos.length > 0;
  if (/tribute|homage|paul walker/i.test(t)) motivos.push('Homenagem');
  if (/\bpink\b/i.test(t)) motivos.push('Variante rosa');
  if (RE_DOURADO.test(t)) motivos.push('Variante dourada');
  if (/\bpurple\b/i.test(t)) motivos.push('Variante roxa');
  if (tipo === 'spawn') motivos.push('Nem sempre aparece');
  if (!motivos.length) return null;
  return { nivel: secreto ? 'secreto' : 'raro', motivos };
}
/** Como a fonte descreve o veículo: homenagem, variante de cor ou peça única (vira a 1ª parte do subtítulo). */
export function varianteDe(nome, desc, sub) {
  const t = `${nome}. ${desc}`;
  if (sub === 'wyman') return 'Peça de Clássico do Wyman';
  if (sub === 'encomenda') { const q = nome.match(/\((\w+)'s? request\)/i); return q ? `Encomenda do ${q[1]}` : 'Encomenda'; }
  if (/tribute|homage|paul walker/i.test(t)) return 'Homenagem';
  if (/\bpink\b/i.test(t)) return 'Variante Rosa';
  if (RE_DOURADO.test(t)) return 'Variante Dourada';
  if (/\bpurple\b/i.test(t)) return 'Variante Roxa';
  if (/\b(unique|one-off|one-of-a-kind|one of a kind)\b/i.test(t)) return 'Variante Única';
  return sub === 'spawn' ? 'Ponto de Veículo' : 'Veículo Especial';
}
const ITENS_VEICULO = [
  [/key cloner/i, 'Clonador de chave'], [/slim jim/i, 'Slim Jim'], [/cut-?off tool|\bcutter\b/i, 'Cortador (Cut-Off Tool)'],
  [/bigger truck/i, 'Um caminhão maior, para subir nos contêineres'], [/\bwith a vehicle\b/i, 'Um veículo para empurrar o que está na frente'],
  [/\bwaink\b|\bscan it\b/i, 'O celular com o WAiNK, para escanear'],
];
/**
 * Guia de obtenção de um veículo (especiais, spawns, encomendas e peças do Wyman).
 * @param {{ name?: string, description?: string, area?: string }} r registro da fonte
 * @param {string} sub
 * @param {{ frases?: Record<string, string> | null }} [opcoes]
 */
export function guiaVeiculoDe(r, sub, { frases } = {}) {
  const nome = String(r?.name || ''), desc = String(r?.description || '').trim(), area = typeof r?.area === 'string' ? r.area.trim() : '';
  const hor = horarioDe(desc) ?? (/\bin the evening\b/i.test(desc) ? { texto: 'à noitinha', exato: false } : null);
  const prerequisitos = {};
  if (hor) prerequisitos.horario = maiusc(hor.texto);
  const cap = desc.match(/\(chapter (\d)\)/i)?.[1];
  const missao = missaoDe(desc) || (cap ? `A partir do capítulo ${cap}` : '') || (/\bafter the mission for (\w+)/i.test(desc) ? `Depois da missão para o ${desc.match(/\bafter the mission for (\w+)/i)[1]}` : '');
  if (missao) prerequisitos.missao = missao;
  const itens = ITENS_VEICULO.filter(([re]) => re.test(desc)).map(([, x]) => x);
  if (itens.length) prerequisitos.itens = itens;
  const outros = [];
  const etapas = [], desfecho = [], dicas = [], alertas = [], relatos = [];
  let local = '', aparencia = '', colecao = '', acoes = 0;
  const RE_LOCAL = /^(estacionad|achad|encontrad|descobert|guardad|parad|na |no |nos |nas |num |numa |dentro|atr[áa]s|perto|em frente|ao lado|do lado|embaixo|debaixo|rio acima|em cima|nos fundos|entre |à |ao |o carro |sempre |um .*(?:aparece|fica)|aparece)/i;
  for (const u of unidades(desc, frases)) {
    let pt = u.pt.trim().replace(/;$/, '');
    if (!pt) continue;
    const col = pt.match(/^cole[çc][ãa]o:\s*(.+?)\.?$/i);
    if (col) { colecao = col[1].trim(); continue; }
    if (/^precisa d/i.test(pt) && /clonador|cortador|slim/i.test(pt)) continue; // já está em "Antes de ir"
    if (/^(trancado|com alarme|sem alarme|sem rastreador)/i.test(pt)) { alertas.push(fimPonto(maiusc(pt))); continue; }
    if (RE_SPAWN_V.test(u.en) && /salve|carregue|nem sempre|n[ãa]o aparece sempre/i.test(pt)) continue; // vira alerta abaixo
    if (!ehImperativo(pt) && RE_RELATO.test(pt)) { relatos.push(fimPonto(maiusc(pt))); continue; }
    if (ehImperativo(pt)) {
      const c = pt.match(/^([^:]{3,140}):\s+(.+)$/);
      if (c && !ehImperativo(c[1]) && ehImperativo(c[2])) { if (!local) local = c[1]; etapas.push(fimPonto(maiusc(c[2]))); }
      else if (c && ehImperativo(c[1]) && !ehImperativo(c[2])) { etapas.push(fimPonto(maiusc(c[1]))); desfecho.push(fimPonto(maiusc(c[2]))); }
      else etapas.push(fimPonto(maiusc(pt)));
      acoes++; continue;
    }
    const c = pt.match(/^([^:]{3,140}):\s+(.+)$/);
    if (c && ehImperativo(c[2])) { if (!local) local = c[1]; etapas.push(fimPonto(maiusc(c[2]))); acoes++; continue; }
    if (RE_RECOMPENSA_V.test(u.en) || RE_ENCONTRO_V.test(u.en)) { outros.push(fimPonto(maiusc(pt))); continue; } // condição para ganhar: "Antes de ir"
    if (!local && sub === 'wyman') { local = pt; continue; }
    if (!local && (RE_LOCAL.test(pt) || /garagem|galp[ãa]o|celeiro|hangar|armaz[ée]m|cont[êe]iner|estacionamento|mans[ãa]o|resid[êe]ncia|casa|pr[ée]dio|doca|marina|pista|aut[óo]dromo|heliponto|telhado|parque|trailer|beco|lagoa|ponte|pasto|loja|posto/i.test(pt))) { local = pt; continue; }
    if (/c[óo]digo|senha|\bpin\b/i.test(pt)) { etapas.push(fimPonto(maiusc(pt))); acoes++; continue; } // pista do código: é um passo
    if (!aparencia && RE_APARENCIA.test(pt)) { aparencia = pt; continue; }
    dicas.push(fimPonto(maiusc(pt)));
  }
  const tracker = desc.match(/\b(no|standard|advanced) tracker\b/i)?.[1]?.toLowerCase();
  if (tracker === 'no') dicas.push('Sem rastreador, segundo a fonte.');
  else if (tracker) alertas.push(`Tem rastreador ${tracker === 'standard' ? 'padrão' : 'avançado'}, segundo a fonte.`);
  if (/\balarm(ed)?\b/i.test(desc) && !/\bno alarm\b/i.test(desc) && !alertas.some(a => /alarme/i.test(a))) alertas.push('Tem alarme, segundo a fonte.');
  if (/save and reload/i.test(desc)) alertas.push('Se não estiver lá, salve e carregue o jogo de novo até aparecer (dica da fonte).');
  else if (/doesn'?t always spawn|not always|may not be a fixed spawn/i.test(desc)) alertas.push('Nem sempre está lá, segundo a fonte.');
  if (/attacks? you/i.test(desc)) alertas.push('Cuidado: a fonte avisa que você é atacado no local.');
  // método de obtenção (do mais específico ao mais simples)
  let tipo;
  if (sub === 'wyman') tipo = 'etapas';
  else if (RE_CONTAINER_V.test(desc)) tipo = 'container';
  else if (RE_RECOMPENSA_V.test(desc)) tipo = 'recompensa';
  else if (RE_ENCONTRO_V.test(desc)) tipo = 'encontro';
  else if (acoes >= 2 || /\bcode\b/i.test(desc)) tipo = 'etapas';
  else if (hor) tipo = 'horario-clima';
  else if (RE_SPAWN_V.test(desc)) tipo = 'spawn';
  else if (sub === 'encomenda') tipo = 'encomenda';
  else if (RE_GARAGEM_V.test(desc) && !RE_ESTACIONAMENTO.test(desc)) tipo = 'garagem';
  else if (RE_ESCONDIDO_V.test(desc) && !RE_ESTACIONAMENTO.test(desc)) tipo = 'escondido';
  else tipo = 'rua';
  // passo a passo
  const passos = [`Vá até o ponto marcado no mapa${area ? `, em ${area}` : ''}${hor ? `, ${hor.texto}` : ''}.`];
  if (sub === 'encomenda') {
    const q = nome.match(/^(.*?)\s*\((\w+)'s? request\)/i);
    if (q) passos.push(`Procure o ${q[1].trim()}: é uma encomenda do ${q[2]}.`);
  }
  if (local) passos.push(fimPonto(`Procure ${sub === 'wyman' ? 'a peça' : 'o veículo'}: ${MINUSCULA.has(primeira(local)) || RE_LOCAL.test(local) || /^(ouro|avi[ãa]o|helic[óo]ptero|carro|moto|barco|um|uma)$/i.test(primeira(local)) ? local.replace(/^\s*(\S)/, (_, ch) => ch.toLowerCase()) : local}`));
  passos.push(...etapas);
  if (itens.includes('Cortador (Cut-Off Tool)') && !passos.some(x => /cortador|cut-off/i.test(x))) passos.push('Abra o contêiner com o cortador (Cut-Off Tool).');
  if (itens.includes('Clonador de chave')) passos.push('Use o clonador de chave para destravar e ligar o veículo.');
  if (sub !== 'wyman' && desc && !passos.slice(1).some(x => /\b(pegue|leve|dirija|saia com|ligue)\b/i.test(x))) passos.push(sub === 'encomenda' ? 'Pegue o veículo para a encomenda.' : 'Entre no veículo e saia com ele.');
  if (sub === 'wyman') {
    const p = nome.match(/^(.*?)\s+part (\d+)\/(\d+)/i);
    if (p) passos.push(`Pegue a peça ${p[2]} de ${p[3]} do ${p[1].trim()}.`);
  }
  const rr = {};
  if (desfecho.length) rr.desfecho = desfecho;
  if (relatos.length) rr.relatos = relatos;
  const ref = /paul walker/i.test(`${nome} ${desc}`) ? { referencia: "Brian O'Conner (Velozes e Furiosos)", explicacao: "Homenagem ao ator Paul Walker, que viveu Brian O'Conner na franquia Velozes e Furiosos.", confirmada: true } : referenciaExplicadaDe(`${nome}. ${desc}`);
  if (ref) Object.assign(rr, ref);
  if (aparencia) dicas.unshift(fimPonto(`Como reconhecer: ${MINUSCULA.has(primeira(aparencia)) ? aparencia.replace(/^\s*(\S)/, (_, ch) => ch.toLowerCase()) : aparencia}`));
  if (colecao) dicas.push(`Faz parte da coleção “${colecao.replace(/^\S/, ch => ch.toUpperCase())}” de veículos.`);
  if (sub === 'wyman') { const p = nome.match(/^(.*?)\s+part (\d+)\/(\d+)/i); if (p) dicas.push(`Faz parte do projeto do Wyman: junte as ${p[3]} peças do ${p[1].trim()}.`); }
  if (outros.length) prerequisitos.outros = outros;
  const faltaSaber = [];
  if (!desc) faltaSaber.push('como pegar (a fonte só marca o lugar)');
  if (sub === 'encomenda' && !/waink|scan/i.test(desc)) faltaSaber.push('onde entregar a encomenda');
  const raridade = raridadeVeiculoDe(nome, desc, sub, tipo);
  const cadeia = cadeiaVeiculoDe(`${nome}. ${desc}`, sub);
  return {
    tipoAtivacao: tipo, variante: varianteDe(nome, desc, sub), prerequisitos, etapas: passos,
    ...(Object.keys(rr).length ? { recompensaOuReferencia: rr } : {}),
    ...(alertas.length ? { alertas: [...new Set(alertas)] } : {}),
    ...(dicas.length ? { dicas: [...new Set(dicas)] } : {}),
    ...(faltaSaber.length ? { faltaSaber } : {}),
    ...(raridade ? { raridade } : {}),
    ...(cadeia ? { cadeia } : {}),
  };
}
/** Projetos do Wyman: as peças, a encomenda e o carro-projeto do mesmo modelo viram uma série. */
const PROJETOS_WYMAN = [['transgressor', "Transgressor '67"], ['riata', "Riata '70"], ['mamba', "Mamba GT '64"], ['kit car', 'Kit Car Reynolds']];
export function cadeiaVeiculoDe(texto, sub) {
  const t = String(texto || '');
  if (sub === 'wyman' || /\bwyman\b/i.test(t)) for (const [k, nome] of PROJETOS_WYMAN) if (t.toLowerCase().includes(k)) return { id: `wyman-${k.replace(/\s+/g, '-')}`, nome: `Projeto do Wyman: ${nome}` };
  return null;
}

/* Ligações entre pontos: série (cadeia) com 2+ pontos e itens que a fonte diz serem recompensa de um evento. */
const PALAVRAS_FORA = new Set(['the', 'two', 'with', 'random', 'event', 'events', 'easter', 'egg', 'mission', 'secret', 'reward', 'from', 'after', 'and', 'you',
  'this', 'that', 'get', 'once', "you've", 'his', 'her', 'their', 'here', 'there', 'for', 'off', 'out', 'into', 'near', 'take', 'can', 'will', 'one', 'who']);
const chaves = s => (String(s).toLowerCase().match(/[a-z0-9']+/g) ?? []).map(w => w.replace(/'s$/, '').replace(/(?<=[a-z]{3})s$/, '')).filter(w => w.length >= 3 && !PALAVRAS_FORA.has(w));
/**
 * @param {Record<string, any>[]} marcadores saída do conversor (com guia nos easter eggs/eventos)
 * @param {Map<string, { name: string, description: string }>} fontes registro original de cada id
 */
export function ligarGuias(marcadores, fontes) {
  const comGuia = marcadores.filter(m => m.guia);
  const porCadeia = new Map();
  comGuia.forEach(m => { if (m.guia.cadeia) porCadeia.set(m.guia.cadeia.id, [...(porCadeia.get(m.guia.cadeia.id) ?? []), m]); });
  for (const [, ms] of porCadeia) {
    if (ms.length < 2) { ms.forEach(m => { delete m.guia.cadeia; }); continue; }
    ms.forEach(m => {
      m.guia.cadeia.total = ms.length;
      if (['passivo', 'encontro', 'interacao', 'rua', 'garagem', 'escondido', 'encomenda'].includes(m.guia.tipoAtivacao)) m.guia.tipoAtivacao = 'etapas';
      if (SUBS_VEICULO.has(m.subcategory) && !m.guia.raridade) m.guia.raridade = { nivel: 'secreto', motivos: ['Faz parte de um projeto de carro do Wyman'] };
    });
  }
  const nomes = comGuia.filter(m => m.subcategory === 'easter' || m.subcategory === 'evento').map(m => ({ m, ks: new Set(chaves(fontes.get(m.id)?.name ?? m.tituloOriginal ?? m.title)) }));
  ligarVeiculos(marcadores, fontes);
  for (const x of marcadores) {
    if (x.guia) continue;
    const f = fontes.get(x.id); if (!f) continue;
    const d = `${f.name || ''} ${f.description || ''}`;
    const alvo = d.match(/\breward for the (.+?) easter egg/i)?.[1] ?? d.match(/\bafter the random event with (?:the )?([^,.]+)/i)?.[1]
      ?? d.match(/\bmission \(([^)]+)\)/i)?.[1] ?? d.match(/\((.+?) event reward\)/i)?.[1];
    if (!alvo) continue;
    const ks = chaves(alvo);
    if (!ks.length) continue;
    // com uma palavra só ("hunters"), o evento também precisa dividir outra palavra com o item ("hospital", "laird")
    const doItem = new Set(chaves(d).filter(k => !ks.includes(k)));
    const confere = m => ks.length > 1 || chaves(`${fontes.get(m.id)?.name ?? ''} ${fontes.get(m.id)?.description ?? ''}`).some(k => doItem.has(k) && !ks.includes(k));
    nomes.filter(n => ks.every(k => n.ks.has(k)) && confere(n.m)).forEach(({ m }) => {
      const rr = (m.guia.recompensaOuReferencia ??= {});
      rr.itens = [...new Set([...(rr.itens ?? []), x.title])];
      m.guia.ligados = [...(m.guia.ligados ?? []).filter(l => l.id !== x.id), { id: x.id, titulo: x.title }];
      if (m.guia.faltaSaber) { m.guia.faltaSaber = m.guia.faltaSaber.filter(s => s !== 'recompensa'); if (!m.guia.faltaSaber.length) delete m.guia.faltaSaber; }
    });
  }
}

/*
 * Veículos que a fonte liga a outros pontos: as encomendas do Moses ao carro que ele dá de presente, o Cheetah do 1010
 * aos 5 murais (e à garagem que vem com ele) e o carro das marcações de bueiro às 10 marcações e ao QG.
 */
function ligarVeiculos(marcadores, fontes) {
  const txt = m => { const f = fontes.get(m.id); return `${f?.name ?? ''} ${f?.description ?? ''}`; };
  const liga = (m, alvos) => {
    if (!m?.guia || !alvos.length) return;
    const novos = alvos.filter(a => a.id !== m.id && !(m.guia.ligados ?? []).some(l => l.id === a.id)).map(a => ({ id: a.id, titulo: a.title }));
    m.guia.ligados = [...(m.guia.ligados ?? []), ...novos].sort((a, b) => a.titulo.localeCompare(b.titulo, 'pt-BR', { numeric: true })).slice(0, 12);
  };
  const presentes = marcadores.filter(m => m.guia && /\bgifted by (\w+)/i.test(txt(m)));
  for (const m of marcadores) {
    if (!m.guia || m.subcategory !== 'encomenda') continue;
    const quem = (fontes.get(m.id)?.name ?? '').match(/\((\w+)'s? request\)/i)?.[1];
    const premio = quem && presentes.find(p => txt(p).match(/\bgifted by (\w+)/i)[1].toLowerCase() === quem.toLowerCase());
    if (premio) {
      liga(m, [premio]); liga(premio, [m]);
      (m.guia.dicas ??= []).push(`O ${quem} dá de presente o ${premio.title} em troca de ajuda com a oficina dele (veja o ponto ligado).`);
      if (!(premio.guia.dicas ?? []).some(d => d.startsWith('As encomendas'))) (premio.guia.dicas ??= []).push(`As encomendas do ${quem} estão nos pontos ligados.`);
    }
  }
  for (const m of marcadores) {
    if (!m.guia || !SUBS_VEICULO.has(m.subcategory)) continue;
    const t = txt(m);
    if (/\b(?:1010 )?murals?\b/i.test(t) && /\bafter all \d|reward/i.test(t)) liga(m, marcadores.filter(x => x.subcategory === 'mural' || (x.subcategory === 'garagem' && /1010 mural/i.test(txt(x)))));
    if (/manhole tags?/i.test(t)) liga(m, marcadores.filter(x => x !== m && /manhole tag/i.test(fontes.get(x.id)?.name ?? '')));
  }
}

/** Junta o guia automático com o revisado à mão: o revisado vale campo a campo. */
export function mesclarGuia(auto, curado) {
  if (!curado) return auto;
  const g = { ...auto, ...curado, curado: true };
  // passo a passo revisado que não diz como chegar ganha o 1º passo do automático ("Vá até o ponto marcado no mapa…")
  if (curado.etapas?.length && /^Vá até o ponto marcado no mapa/.test(auto?.etapas?.[0] ?? '')
    && !curado.etapas.some(e => /^(v[áa]|dirija|nade|mergulhe|siga|entre|suba|espere)(?=[\s,])|\bv[áa] (até|ao|à|para|no|na)(?=\s)|ponto marcado/i.test(e))) g.etapas = [auto.etapas[0], ...curado.etapas];
  g.prerequisitos = { ...(auto?.prerequisitos ?? {}), ...(curado.prerequisitos ?? {}) };
  for (const k of Object.keys(g.prerequisitos)) if (g.prerequisitos[k] === null) delete g.prerequisitos[k];
  if (auto?.recompensaOuReferencia || curado.recompensaOuReferencia) {
    g.recompensaOuReferencia = { ...(auto?.recompensaOuReferencia ?? {}), ...(curado.recompensaOuReferencia ?? {}) };
    for (const k of Object.keys(g.recompensaOuReferencia)) if (g.recompensaOuReferencia[k] === null) delete g.recompensaOuReferencia[k];
    if (!Object.keys(g.recompensaOuReferencia).length) delete g.recompensaOuReferencia;
  }
  if (auto?.cadeia && !('cadeia' in curado)) g.cadeia = auto.cadeia;
  if (auto?.ligados) g.ligados = [...auto.ligados, ...(curado.ligados ?? []).filter(l => !auto.ligados.some(a => a.id === l.id))];
  for (const k of ['alertas', 'dicas', 'faltaSaber']) if (g[k] === null || (Array.isArray(g[k]) && !g[k].length)) delete g[k];
  if (g.cadeia === null) delete g.cadeia;
  if (g.faltaSaber) {
    const rr = g.recompensaOuReferencia ?? {};
    g.faltaSaber = g.faltaSaber.filter(s => !(s === 'horário' && g.prerequisitos.horario) && !(s === 'recompensa' && (rr.desfecho?.length || rr.recompensa?.length || rr.dinheiro || rr.itens?.length))
      && !(s === 'o que acontece no local' && g.etapas?.length > 1) && !(s === 'se repete ou é único' && g.repete));
    if (!g.faltaSaber.length) delete g.faltaSaber;
  }
  return g;
}
