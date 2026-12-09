/*
 * Looks (roupas) e tatuagens do GTA Town (gtatown.com), usados com autorização escrita do dono do site
 * (resumo em docs/licencas/gtatown.md). Regras puras, sem rede e sem React: usadas pelo importador
 * (scripts/importar-gtatown-estilo.mjs), pela checagem (scripts/validar-dados.mjs), pela janela
 * "Looks e tatuagens" (src/telas/looks.tsx), pela ficha das lojas e pelos testes.
 *
 * Os dados ficam em public/data/gtatown/ (looks.json, tatuagens.json e indice.json). Se a pasta sumir
 * (o GTA Town pode revogar), o site segue funcionando: a janela avisa que os dados não estão disponíveis
 * e a ficha das lojas simplesmente não mostra "O que vende aqui".
 */

import { idDoYoutube } from '../videos.js';
import { YOUTUBERS_PERMITIDOS } from '../dados/youtubers-permitidos.js';

export const GTATOWN = {
  site: 'https://gtatown.com',
  credito: 'Dados e conteúdo: GTA Town',
  licenca: 'docs/licencas/gtatown.md',
  pasta: 'data/gtatown/',
};

/** Links aceitos nos dados: páginas do GTA Town e vídeos do YouTube (nada de imagem de terceiros). */
export const LINK_OK = /^https:\/\/(?:gtatown\.com|www\.youtube\.com|youtu\.be)(?:\/|$)/;

/**
 * Endereço do player do vídeo (youtube-nocookie.com), já no segundo do look, ou null se o vídeo não servir:
 * código de 11 caracteres (letras, números, _ ou -) e início inteiro >= 0. Sem endereço, a janela mostra só o link.
 */
export function embedDoVideo(v) {
  const id = v && typeof v === 'object' ? idDoYoutube(v.url) : null;
  const inicio = v?.inicio ?? 0;
  if (!id || !/^[A-Za-z0-9_-]{11}$/.test(id) || !Number.isInteger(inicio) || inicio < 0) return null;
  return `https://www.youtube-nocookie.com/embed/${id}?start=${inicio}&autoplay=1&rel=0&playsinline=1`;
}

/**
 * Vídeos que o O Corre não usa de jeito nenhum (nem player, nem link): o look ou a tatuagem que aponta para um deles
 * sai dos dados, no importador e no --reprocessar. Código do YouTube → motivo.
 */
export const VIDEOS_BLOQUEADOS = {
  RrtfIcgtvNI: 'glitch de nudez (RoadblockersLP)',
  'C-8pJ059OIk': 'glitch de nudez (Mercena GTA V)',
  iVy48YPhCOk: 'glitch de nudez (ØRIG4M3R)',
};
/** true se o vídeo do item está na lista de bloqueados. */
export function videoBloqueado(v) {
  const id = v && typeof v === 'object' ? idDoYoutube(v.url) : null;
  return !!id && Object.hasOwn(VIDEOS_BLOQUEADOS, id);
}
/** A lista sem os itens de vídeo bloqueado (looks ou tatuagens). */
export function semVideoBloqueado(itens) {
  return (itens ?? []).filter(x => !videoBloqueado(x?.video));
}

/**
 * Só vídeos dos YouTubers principais (lista em src/dados/youtubers-permitidos.js). true se o item não tem vídeo ou
 * se o criador do vídeo está na lista.
 */
const PERMITIDOS = new Set(YOUTUBERS_PERMITIDOS.map(y => y.nome));
export function videoPermitido(v) {
  return !v || (typeof v === 'object' && PERMITIDOS.has(v.criador));
}
/**
 * Tira o vídeo (player e link) dos itens de canal fora da lista. Com tirarVazios (looks), o item que perdeu o vídeo
 * e não tem nenhuma peça identificada sai da lista. Devolve { itens, semVideo: [{ id, criador }], tirados: [{ id, criador }] }.
 */
export function soYoutubersPermitidos(itens, { tirarVazios = false } = {}) {
  const out = [], semVideo = [], tirados = [];
  for (const x of itens ?? []) {
    if (videoPermitido(x?.video)) { out.push(x); continue; }
    const marca = { id: x.id ?? x.slug ?? x.nome, criador: x.video.criador };
    if (tirarVazios && !(Array.isArray(x.pecas) && x.pecas.some(p => p?.identificada === true))) { tirados.push(marca); continue; }
    semVideo.push(marca);
    out.push({ ...x, video: null });
  }
  return { itens: out, semVideo, tirados };
}

/** Texto em slug: sem acento, minúsculo, só letras, números e hífen. */
export function slug(t) {
  return String(t ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/['’`]/g, '').replace(/&/g, ' e ').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

/** Id estável da tatuagem: nome + zona do corpo + personagens (a mesma arte existe em zonas e personagens diferentes). */
export function idTatuagem(t) {
  return slug(`${t.nome} ${t.zona ?? ''} ${(t.personagens ?? []).slice().sort().join(' ')}`);
}

/* ---------- nomes que o importador não conseguiu ler ---------- */
/**
 * Estúdios e lojas cujo nome ficou como slug no HTML do GTA Town (o link do estúdio na lista termina em "-",
 * mas a página certa não tem o hífen final). Conferido nas páginas do GTA Town em 06/12/2026.
 */
export const CORRECOES_ESTUDIO = {
  'inkomplete-tattoo-co-': { nome: 'Inkomplete Tattoo Co.', url: 'https://gtatown.com/style/parlors/inkomplete-tattoo-co' },
};

/** Zonas do corpo, em português. "legs" aparece com o lado escrito pela fonte (frente ou atrás). */
export const ZONAS = {
  head: 'cabeça e pescoço', torso: 'tronco', back: 'costas', 'left-arm': 'braço esquerdo', 'right-arm': 'braço direito',
  'left-leg': 'perna esquerda', 'right-leg': 'perna direita', legs: 'pernas', hands: 'mãos', hand: 'mãos', face: 'rosto',
};
const LADO_PERNAS = { 'back legs': 'pernas (atrás)', 'front legs': 'pernas (frente)' };
export function nomeDaZona(zona, nomeDaFonte) {
  // no --reprocessar o nome já vem em português ("pernas (frente)"): mantém o lado
  if (Object.values(LADO_PERNAS).includes(nomeDaFonte)) return nomeDaFonte;
  const lado = LADO_PERNAS[String(nomeDaFonte ?? '').toLowerCase()];
  return lado ?? ZONAS[zona] ?? nomeDaFonte ?? zona ?? 'a confirmar';
}

/* ---------- ajustes depois de ler (o importador e o --reprocessar usam) ---------- */
/** Look: o slug vira o id (o código de 5 letras do fim do slug se repete entre looks). */
export function ajustarLook(l) {
  const { slug: s, ...resto } = l;
  return { ...resto, id: s ?? l.id };
}
/**
 * Só os looks com imagem autorizada (public/data/gtatown/imagens-looks.json). `imagens` é o mapa id → imagem.
 * Devolve { itens, tirados }. Sem o mapa (pasta das imagens apagada), não tira nada.
 */
export function soComImagem(looks, imagens) {
  if (!imagens || typeof imagens !== 'object') return { itens: looks, tirados: [] };
  const itens = [], tirados = [];
  for (const l of looks) (imagens[l.id ?? l.slug] ? itens : tirados).push(l);
  return { itens, tirados };
}
/** Procura a tradução: primeiro do jeito que está escrito, depois sem diferença de maiúsculas. */
function traduzido(mapa, t) {
  if (!mapa || typeof t !== 'string' || !t) return null;
  if (Object.hasOwn(mapa, t)) return mapa[t] || null;
  const k = t.toLowerCase();
  for (const [en, pt] of Object.entries(mapa)) if (en.toLowerCase() === k) return pt || null;
  return null;
}
/**
 * Look em português com o dicionário de scripts/dados/gtatown-looks-pt.json ({ looks, pecas, cores }, chave em inglês).
 * O inglês fica ao lado (nomeOriginal, corOriginal) para a busca e para conferir. Sem tradução: fica o original.
 * Pode rodar de novo sobre um look já traduzido (parte sempre do original).
 */
export function traduzirLook(l, tr) {
  const nomeEn = l.nomeOriginal ?? l.nome;
  const nome = traduzido(tr?.looks, nomeEn);
  const pecas = (l.pecas ?? []).map(p => {
    const { nomeOriginal: _n, corOriginal: _c, ...resto } = p;
    const pNomeEn = p.nomeOriginal ?? p.nome, corEn = p.corOriginal ?? p.cor;
    const pNome = traduzido(tr?.pecas, pNomeEn), cor = traduzido(tr?.cores, corEn);
    return { ...resto, nome: pNome ?? pNomeEn, ...(pNome ? { nomeOriginal: pNomeEn } : {}), cor: cor ?? corEn, ...(cor ? { corOriginal: corEn } : {}) };
  });
  const { nomeOriginal: _o, ...resto } = l;
  return { ...resto, nome: nome ?? nomeEn, ...(nome ? { nomeOriginal: nomeEn } : {}), pecas };
}
function estudioCorrigido(e) {
  const chave = String(e.url ?? '').replace(/^.*\/style\/parlors\//, '');
  const c = CORRECOES_ESTUDIO[chave] ?? CORRECOES_ESTUDIO[e.nome];
  return c ? { nome: c.nome, url: c.url } : e;
}
/** Tatuagem: id estável, nomes de estúdio corrigidos e zona em português. */
export function ajustarTatuagem(t) {
  const estudios = (t.estudios ?? []).map(estudioCorrigido);
  const estudio = t.estudio === 'todos' ? 'todos' : estudios.length === 1 ? estudios[0].nome : estudios.map(e => e.nome);
  const { id: _velho, ...resto } = t;
  const nova = { ...resto, zonaNome: nomeDaZona(t.zona, t.zonaNome), estudio, estudios };
  return { id: idTatuagem(nova), ...nova };
}

/* ---------- índice das lojas e estúdios (pequeno: a ficha do pin lê só ele) ---------- */
export function indiceDe(looks, tatuagens) {
  const lojas = new Map(), estudios = new Map();
  for (const l of looks) {
    const desteLook = new Set();
    for (const p of l.pecas) for (const s of p.lojas ?? []) {
      const x = lojas.get(s.nome) ?? { nome: s.nome, url: s.url ?? null, pecas: 0, looks: 0 };
      x.pecas++;
      if (!desteLook.has(s.nome)) { x.looks++; desteLook.add(s.nome); }
      lojas.set(s.nome, x);
    }
  }
  for (const t of tatuagens) for (const e of t.estudios ?? []) {
    const x = estudios.get(e.nome) ?? { nome: e.nome, url: e.url ?? null, tatuagens: 0 };
    x.tatuagens++;
    estudios.set(e.nome, x);
  }
  const ord = (a, b) => a.nome.localeCompare(b.nome, 'en');
  return { lojas: [...lojas.values()].sort(ord), estudios: [...estudios.values()].sort(ord) };
}

/* ---------- casar o pin do mapa com a loja ou o estúdio do GTA Town ---------- */
/** Subcategorias de loja de roupa e de estúdio de tatuagem (src/App.tsx, categoria "Estilo & visual"). */
export const SUBS_LOJA_ROUPA = ['casual', 'esportiva', 'social', 'praia', 'brecho', 'calcado'];
export const SUB_ESTUDIO = 'tatuagem';

/** Nomes do mapa que o GTA Town escreve diferente (só quando é claramente a mesma loja). */
const APELIDOS = {
  'washed ashore souvenirs': 'washed ashore',
  'little cuba souvenir store': 'little cuba souvenirs',
};
/**
 * Chave para comparar nomes de loja: minúsculas, sem acento e sem apóstrofo, sem o bairro do fim
 * ("Slinger - Downtown" → "slinger"), sem parênteses ("Coastal Auto Care (clothing)") e sem "The"/"A" do começo.
 */
export function chaveDeLoja(nome) {
  let k = String(nome ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/['’`]/g, '').replace(/\s+-\s+.*$/, '').replace(/\([^)]*\)/g, '').replace(/&/g, ' and ')
    .replace(/[^a-z0-9/]+/g, ' ').trim().replace(/^(the|a)\s+/, '');
  return APELIDOS[k] ?? k;
}

/**
 * A loja (pin de roupa) ou o estúdio (pin de tatuagem) do GTA Town com o mesmo nome do pin.
 * Tenta o nome em português e o original em inglês. null se não casar ou se o pin não for desse tipo.
 */
export function casarPin(pin, indice) {
  if (!pin || !indice) return null;
  const estudio = pin.subcategory === SUB_ESTUDIO;
  if (!estudio && !SUBS_LOJA_ROUPA.includes(pin.subcategory)) return null;
  const lista = estudio ? indice.estudios ?? [] : indice.lojas ?? [];
  const chaves = new Set([pin.title, pin.tituloOriginal].filter(Boolean).map(chaveDeLoja));
  const achou = lista.find(x => chaves.has(chaveDeLoja(x.nome)));
  if (!achou) return null;
  return estudio
    ? { tipo: 'estudio', nome: achou.nome, url: achou.url, tatuagens: achou.tatuagens }
    : { tipo: 'loja', nome: achou.nome, url: achou.url, pecas: achou.pecas, looks: achou.looks };
}

/* ---------- filtros da janela ---------- */
export const FAIXAS_LOOK = [
  { id: 'ate-100', nome: 'Até $100', min: 1, max: 100 },
  { id: '100-500', nome: '$100 a $500', min: 100.01, max: 500 },
  { id: '500-1500', nome: '$500 a $1.500', min: 500.01, max: 1500 },
  { id: 'acima-1500', nome: 'Acima de $1.500', min: 1500.01, max: Infinity },
  { id: 'a-confirmar', nome: 'Preço a confirmar', min: null, max: null },
];
export const FAIXAS_TATUAGEM = [
  { id: 'ate-500', nome: 'Até $500', min: 1, max: 500 },
  { id: '500-2000', nome: '$500 a $2.000', min: 500.01, max: 2000 },
  { id: '2000-5000', nome: '$2.000 a $5.000', min: 2000.01, max: 5000 },
  { id: 'acima-5000', nome: 'Acima de $5.000', min: 5000.01, max: Infinity },
  { id: 'a-confirmar', nome: 'Preço a confirmar', min: null, max: null },
];
/** Total do look com as peças que têm preço; faltando = quantas peças estão sem preço. */
export function precoDoLook(l) {
  let total = 0, faltando = 0;
  for (const p of l.pecas) { if (typeof p.preco === 'number' && p.preco > 0) total += p.preco; else faltando++; }
  return { total, faltando };
}
export function naFaixa(valor, faixa) {
  if (!faixa) return true;
  if (faixa.min === null) return !(valor > 0);
  return valor >= faixa.min && valor <= faixa.max;
}
const minusc = s => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const bate = (busca, ...textos) => {
  const palavras = minusc(busca).split(/\s+/).filter(Boolean);
  if (!palavras.length) return true;
  const alvo = minusc(textos.flat().filter(Boolean).join(' '));
  return palavras.every(p => alvo.includes(p));
};
/** Personagem do look: "Jason", "Lucia" ou "Jason e Lucia". */
export const doPersonagem = (quem, p) => !p || String(quem ?? '').split(' e ').includes(p);

/** f: { personagem, estilo, loja, faixa (id de FAIXAS_LOOK), busca } */
export function filtrarLooks(looks, f = {}) {
  const faixa = FAIXAS_LOOK.find(x => x.id === f.faixa);
  return looks.filter(l =>
    doPersonagem(l.personagem, f.personagem)
    && (!f.estilo || l.estilos.includes(f.estilo))
    && (!f.loja || l.pecas.some(p => (p.lojas ?? []).some(s => s.nome === f.loja)))
    && naFaixa(precoDoLook(l).total, faixa)
    && bate(f.busca, l.nome, l.nomeOriginal, l.pecas.map(p => [p.nome, p.nomeOriginal, p.marca, p.cor, p.corOriginal])));
}
/** f: { personagem, zona, estudio, faixa (id de FAIXAS_TATUAGEM), busca } */
export function filtrarTatuagens(tats, f = {}) {
  const faixa = FAIXAS_TATUAGEM.find(x => x.id === f.faixa);
  return tats.filter(t =>
    (!f.personagem || t.personagens.includes(f.personagem))
    && (!f.zona || t.zonaNome === f.zona)
    && (!f.estudio || t.estudios.some(e => e.nome === f.estudio))
    && naFaixa(t.preco ?? 0, faixa)
    && bate(f.busca, t.nome));
}

/* ---------- checagem (npm run validar-dados e testes) ---------- */
const texto = v => typeof v === 'string' && v.trim().length > 0;
function conferirLinks(onde, valores, erros) {
  for (const [nome, v] of valores) if (v !== null && v !== undefined && !(typeof v === 'string' && LINK_OK.test(v))) erros.push(`${onde}: ${nome} com link fora do GTA Town/YouTube (${v})`);
}
function conferirVideo(onde, v, erros) {
  if (v === null || v === undefined) return;
  if (typeof v !== 'object' || !texto(v.url) || !/^https:\/\/(?:www\.youtube\.com\/watch\?v=|youtu\.be\/)/.test(v.url)) erros.push(`${onde}: vídeo sem link do YouTube`);
  if (v && v.inicio !== undefined && !(Number.isInteger(v.inicio) && v.inicio >= 0)) erros.push(`${onde}: início do vídeo inválido`);
}
/** Confere looks.json e tatuagens.json (o que vier). Devolve a lista de erros (vazia = tudo certo). */
export function validarGtaTown({ looks, tatuagens, indice } = {}) {
  const erros = [];
  for (const [nome, d, chave] of [['looks.json', looks, 'looks'], ['tatuagens.json', tatuagens, 'tatuagens']]) {
    if (d === undefined) continue;
    if (!d || typeof d !== 'object' || !Array.isArray(d[chave])) { erros.push(`${nome}: sem a lista "${chave}"`); continue; }
    if (d.fonte !== 'gtatown') erros.push(`${nome}: fonte deveria ser "gtatown"`);
    if (d.licenca !== GTATOWN.licenca) erros.push(`${nome}: licenca deveria apontar ${GTATOWN.licenca}`);
  }
  if (looks?.looks) {
    const ids = new Set();
    looks.looks.forEach((l, i) => {
      const onde = `looks.json #${i} (${l?.id ?? 'sem id'})`;
      if (!l || typeof l !== 'object') return erros.push(`${onde}: não é um objeto`);
      if (!texto(l.id)) erros.push(`${onde}: id ausente`);
      else if (ids.has(l.id)) erros.push(`${onde}: id repetido`); else ids.add(l.id);
      if (!texto(l.nome)) erros.push(`${onde}: nome ausente`);
      if (!texto(l.personagem) || !String(l.personagem).split(' e ').every(p => p === 'Jason' || p === 'Lucia')) erros.push(`${onde}: personagem deveria ser Jason e/ou Lucia`);
      if (!Array.isArray(l.estilos) || !l.estilos.every(texto)) erros.push(`${onde}: estilos inválidos`);
      if (!Array.isArray(l.pecas)) erros.push(`${onde}: peças deveria ser uma lista`); // lista vazia vale: o GTA Town ainda não identificou as peças
      conferirLinks(onde, [['urlGtaTown', l.urlGtaTown]], erros);
      if (!texto(l.urlGtaTown)) erros.push(`${onde}: sem o link da página no GTA Town`);
      conferirVideo(onde, l.video, erros);
      if (videoBloqueado(l.video)) erros.push(`${onde}: vídeo bloqueado (${VIDEOS_BLOQUEADOS[idDoYoutube(l.video.url)]})`);
      if (!videoPermitido(l.video)) erros.push(`${onde}: vídeo de canal fora de YOUTUBERS_PERMITIDOS (${l.video.criador})`);
      for (const [k, p] of (Array.isArray(l.pecas) ? l.pecas : []).entries()) {
        const op = `${onde} peça ${k + 1}`;
        if (!p || !texto(p.nome)) { erros.push(`${op}: nome ausente`); continue; }
        if (p.preco !== null && p.preco !== undefined && !(typeof p.preco === 'number' && p.preco >= 0)) erros.push(`${op}: preço inválido`);
        if (!Array.isArray(p.lojas)) erros.push(`${op}: lojas deveria ser uma lista`);
        conferirLinks(op, [['url', p.url], ['lojaUrl', p.lojaUrl], ...(p.lojas ?? []).map(s => ['loja', s?.url])], erros);
        for (const s of p.lojas ?? []) if (!texto(s?.nome)) erros.push(`${op}: loja sem nome`);
      }
    });
  }
  if (tatuagens?.tatuagens) {
    const ids = new Set();
    tatuagens.tatuagens.forEach((t, i) => {
      const onde = `tatuagens.json #${i} (${t?.id ?? 'sem id'})`;
      if (!t || typeof t !== 'object') return erros.push(`${onde}: não é um objeto`);
      if (!texto(t.id)) erros.push(`${onde}: id ausente`);
      else if (ids.has(t.id)) erros.push(`${onde}: id repetido`); else ids.add(t.id);
      if (!texto(t.nome)) erros.push(`${onde}: nome ausente`);
      if (!texto(t.zona) || !texto(t.zonaNome)) erros.push(`${onde}: zona do corpo ausente`);
      if (!Array.isArray(t.personagens) || !t.personagens.length || !t.personagens.every(p => p === 'Jason' || p === 'Lucia')) erros.push(`${onde}: personagens deveria ter Jason e/ou Lucia`);
      if (!Array.isArray(t.estudios)) erros.push(`${onde}: estudios deveria ser uma lista`);
      for (const e of t.estudios ?? []) {
        if (!texto(e?.nome)) erros.push(`${onde}: estúdio sem nome`);
        else if (/^[a-z0-9-]+$/.test(e.nome) && e.nome.includes('-')) erros.push(`${onde}: estúdio com nome de slug (${e.nome})`);
      }
      if (t.preco !== null && t.preco !== undefined && !(typeof t.preco === 'number' && t.preco >= 0)) erros.push(`${onde}: preço inválido`);
      conferirLinks(onde, [['urlGtaTown', t.urlGtaTown], ...(t.estudios ?? []).map(e => ['estúdio', e?.url])], erros);
      conferirVideo(onde, t.video, erros);
      if (videoBloqueado(t.video)) erros.push(`${onde}: vídeo bloqueado (${VIDEOS_BLOQUEADOS[idDoYoutube(t.video.url)]})`);
      if (!videoPermitido(t.video)) erros.push(`${onde}: vídeo de canal fora de YOUTUBERS_PERMITIDOS (${t.video.criador})`);
    });
  }
  if (indice !== undefined) {
    if (!indice || !Array.isArray(indice.lojas) || !Array.isArray(indice.estudios)) erros.push('indice.json: sem as listas "lojas" e "estudios"');
    else conferirLinks('indice.json', [...indice.lojas, ...indice.estudios].map(x => [x.nome, x.url]), erros);
  }
  return erros;
}

/* ---------- carregar (o site; nunca quebra se a pasta não existir) ---------- */
async function lerJson(url, buscar) {
  try {
    const r = await buscar(url);
    if (!r || !r.ok) return null;
    return await r.json();
  } catch { return null; }
}
/**
 * Looks e tatuagens, sob demanda (só quando a janela abre). null se a pasta public/data/gtatown/ não existir,
 * se faltar algum arquivo ou se vier algo que não é a lista esperada.
 */
export async function carregarEstilo(base = '', buscar = globalThis.fetch) {
  const [l, t] = await Promise.all([lerJson(`${base}${GTATOWN.pasta}looks.json`, buscar), lerJson(`${base}${GTATOWN.pasta}tatuagens.json`, buscar)]);
  if (!Array.isArray(l?.looks) || !Array.isArray(t?.tatuagens)) return null;
  return { looks: l.looks, tatuagens: t.tatuagens };
}
/** Só o índice das lojas e estúdios (poucos KB), para a ficha dos pins. null se não existir. */
export async function carregarIndice(base = '', buscar = globalThis.fetch) {
  const i = await lerJson(`${base}${GTATOWN.pasta}indice.json`, buscar);
  return Array.isArray(i?.lojas) && Array.isArray(i?.estudios) ? { lojas: i.lojas, estudios: i.estudios } : null;
}
