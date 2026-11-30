#!/usr/bin/env node
/*
 * Baixa as imagens dos veículos do GTA VI publicadas na galeria do GTA Wiki
 * (https://gta.wiki/w/Vehicles_in_GTA_VI/images) e liga cada uma ao veículo
 * certo do catálogo (mesmos ids de src/veiculos-base.ts).
 *
 * DIREITOS: essas imagens são capturas e artes da Rockstar Games. O wiki as usa
 * como "uso justo" (fair use); elas NÃO estão sob a licença CC do texto do wiki.
 * O script guarda origem e crédito de cada uma em manifesto.json. Publicar no
 * site é decisão sua: dê o crédito (Rockstar Games, via GTA Wiki), mantenha o
 * site sem fins comerciais e retire a imagem se o dono pedir. O caminho mais
 * seguro, com o tempo, é trocar por capturas suas do jogo.
 *
 * Educação com o servidor do wiki: usa só a API oficial do MediaWiki, uma
 * requisição por vez, com pausa entre os downloads, pede versões reduzidas
 * (não os originais em 4K) e não baixa de novo o que já existe.
 *
 * Uso (Node 20+, sem dependências):
 *   node scripts/baixar-imagens-veiculos.mjs                    baixa para ./imagens-veiculos
 *   node scripts/baixar-imagens-veiculos.mjs --contato=seu@email   (recomendado: identifica você para o wiki)
 *   node scripts/baixar-imagens-veiculos.mjs --aplicar          também copia para public/imagens/veiculos
 *                                                               e põe as fotos em public/data/veiculos.json
 * Opções: --largura=1280  --pausa=1500 (ms entre downloads)  --saida=pasta  --forcar (baixa de novo)
 *         --sem-webp (com o pacote "sharp" instalado, as imagens viram .webp; isto desliga)
 *
 * Só as fotos que faltam (o robô roda todo dia, 3.21):
 *   node scripts/baixar-imagens-veiculos.mjs --fotos-faltando
 *     baixa só a imagem dos veículos que ainda não têm foto em public/imagens/veiculos (inclusive os que acabaram de
 *     entrar no catálogo), só quando a galeria liga a imagem à página do veículo (sem chute pelo nome), no máximo 60
 *     por vez, e já publica (copia, liga no veiculos.json e anota o crédito em creditos.json).
 *
 * Fichas (texto, sem imagens):
 *   node scripts/baixar-imagens-veiculos.mjs --fichas
 *     lê a infobox de cada veículo no wiki e preenche em public/data/veiculos.json o que valer
 *     para o GTA VI: fabricante, lugares, carroceria (estilo), era e preço de compra. Campo que
 *     já tem valor (preenchido no editor ou por você) não é trocado; --forcar-fichas troca.
 *     Desempenho fica de fora: o wiki só tem números do GTA Online/GTA V, não do GTA VI.
 *     Veículo que aparece na lista do wiki e ainda não está no catálogo entra sozinho (3.20): nome, variante,
 *     classe e se é novo ou volta de outro jogo; a ficha vem na mesma rodada. Foto não (é da Rockstar).
 *     O GitHub Action roda este modo todo dia. Texto do wiki: CC BY-NC-SA 3.0, com crédito.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync, copyFileSync } from 'node:fs';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { fichaDoInfobox } from './lib/wiki.mjs';
import { incluirNovosVeiculos } from './lib/veiculos-novos.mjs';

const RAIZ = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const arg = (nome, padrao) => {
  const a = process.argv.find(x => x === `--${nome}` || x.startsWith(`--${nome}=`));
  if (!a) return padrao;
  return a.includes('=') ? a.slice(a.indexOf('=') + 1) : true;
};
const API = String(arg('api', 'https://gta.wiki/api.php')); // --api só para testes
const LARGURA = Math.max(320, Math.min(2560, Number(arg('largura', 1280)) || 1280));
const PAUSA = Math.max(0, Number(arg('pausa', 1500)) || 0);
const SAIDA = resolve(RAIZ, String(arg('saida', 'imagens-veiculos')));
const FORCAR = !!arg('forcar', false), APLICAR = !!arg('aplicar', false), SEM_WEBP = !!arg('sem-webp', false);
const CONTATO = arg('contato', process.env.CONTATO_WIKI ?? '');
const FICHAS = !!arg('fichas', false), FORCAR_FICHAS = !!arg('forcar-fichas', false);
const FALTANDO = !!arg('fotos-faltando', false), MAX_FOTOS = 60;
const DEST_FOTOS = join(RAIZ, 'public', 'imagens', 'veiculos');
const temFoto = id => ['.webp', '.jpg', '.jpeg', '.png', '.gif'].some(e => existsSync(join(DEST_FOTOS, id + e)));
// identificação honesta, só ASCII, no formato recomendado pelo MediaWiki: nome/versão (contato) biblioteca/versão
const UA = `MapaLeonidaBot/1.1 (fan map, non-commercial${CONTATO ? `; ${String(CONTATO).replace(/[^\x20-\x7e]/g, '')}` : ''}) node/${process.versions.node}`;
const CREDITO = 'Rockstar Games (via GTA Wiki)';
const espera = ms => new Promise(r => setTimeout(r, ms));

/* ---------- mesmas regras de nome/id de scripts/gerar_veiculos.py ---------- */
const CLASSES_EN = ['Sports & supercars', 'Muscle & personal luxury cars', 'Compacts & hatchbacks', 'Sedans & station wagons', 'SUVs',
  'Pickup trucks & off-road', 'Vans', 'Trucks', 'Trailers', 'Industrial, construction & public service', 'Emergency, rescue & government',
  'Motorcycles', 'Bicycles & mobility devices', 'Boats', 'Airplanes & airships', 'Helicopters', 'Trains'];
const DESCRITIVOS = {
  'Baggage trailer': 'Reboque de bagagem', 'Bike trailer': 'Reboque de bicicletas', 'Boat trailer': 'Reboque de barco',
  'Car trailer': 'Reboque de carro', 'Jet ski trailer': 'Reboque de jet ski', 'Passenger stair trailer': 'Escada de embarque (reboque)',
  'Rally trailer': 'Reboque de rali', 'Utility trailer': 'Reboque utilitário',
  'GE Genesis-inspired locomotive': 'Locomotiva (inspirada na GE Genesis)', 'VCMM train': 'Trem VCMM', 'Vice-Dale train': 'Trem de Vice-Dale',
  'Viewliner-inspired railroad car': 'Vagão de passageiros (inspirado no Viewliner)',
};
const VARIANTES = { taxi: 'táxi', police: 'polícia', 'monster truck': 'monster truck', truck: 'caminhão', 'air ambulance': 'ambulância aérea',
  lifeguard: 'salva-vidas', civilian: 'civil', 'second generation': '2ª geração', box: 'baú', container: 'contêiner', flatbed: 'prancha',
  tanker: 'tanque', boxcar: 'vagão fechado', 'well car': 'vagão porta-contêiner' };
const SUFIXO = { 13: 'barco', 3: 'sedan' };
const slug = t => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const INVISIVEIS = /[​-‏‪-‮⁠-⁤﻿]/g;
const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const texto = h => h.replace(/<[^>]+>/g, '').replace(/&(#x?[0-9a-f]+|\w+);/gi, (m, e) => e[0] === '#'
  ? String.fromCodePoint(e[1].toLowerCase() === 'x' ? parseInt(e.slice(2), 16) : Number(e.slice(1))) : ENT[e.toLowerCase()] ?? m)
  .replace(INVISIVEIS, '').replace(/\s+/g, ' ').trim();
const semFragmento = href => decodeURIComponent(href.split('#')[0]).replace(/_/g, ' ');
/** "Bison 900", "(monster truck) (1995)" -> título e id do catálogo */
function tituloId(nome, extraTexto, classe) {
  const extras = [...extraTexto.matchAll(/\(([^)]*)\)/g)].map(m => m[1].trim()).map(p => (/^\d{4}$/.test(p) ? p : VARIANTES[p] ?? p));
  const base = DESCRITIVOS[nome] ?? nome;
  const titulo = base + (extras.length ? ` (${extras.join(', ')})` : '');
  let id = 'v-' + slug(titulo);
  if (titulo === 'Fortune') id += '-' + (SUFIXO[classe] ?? slug(CLASSES_EN[classe] ?? 'x').split('-')[0]);
  return { titulo, id };
}

/* ---------- HTTP educado ---------- */
async function pedir(url, tipo = 'json', tentativa = 1) {
  const r = await fetch(url, { headers: { 'User-Agent': UA, 'Api-User-Agent': UA, Accept: tipo === 'json' ? 'application/json' : 'image/*' } });
  if (r.status === 429 || r.status >= 500) {
    if (tentativa >= 5) throw new Error(`HTTP ${r.status} em ${url}`);
    const s = Number(r.headers.get('retry-after')) || 5 * tentativa;
    console.log(`  servidor ocupado (HTTP ${r.status}); tentando de novo em ${s}s…`);
    await espera(s * 1000);
    return pedir(url, tipo, tentativa + 1);
  }
  if (r.status === 403) {
    const corpo = (await r.text().catch(() => '')).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 300);
    const cab = ['server', 'cf-mitigated', 'cf-ray', 'content-type'].map(h => r.headers.get(h) && `${h}: ${r.headers.get(h)}`).filter(Boolean).join(' | ');
    throw new Error(`HTTP 403 (acesso recusado pelo site)\n  ${cab}\n  resposta: ${corpo || '(vazia)'}\n\n` +
      'O wiki recusou o acesso automático. O script não tenta contornar bloqueios. Opções: pedir liberação à equipe do GTA Wiki\n' +
      '(Discord do wiki), salvar as imagens que quiser pelo navegador, ou usar capturas suas do jogo.');
  }
  if (!r.ok) throw new Error(`HTTP ${r.status} em ${url}`);
  if (tipo !== 'json') return Buffer.from(await r.arrayBuffer());
  const j = await r.json();
  if (j.error?.code === 'maxlag') { await espera(5000 * tentativa); return pedir(url, tipo, tentativa + 1); }
  if (j.error) throw new Error(`API: ${j.error.code} ${j.error.info ?? ''}`);
  return j;
}
const api = params => pedir(`${API}?${new URLSearchParams({ format: 'json', formatversion: '2', maxlag: '5', ...params })}`);
const htmlDe = async pagina => (await api({ action: 'parse', page: pagina, prop: 'text', disablelimitreport: '1' })).parse.text;

/* ---------- 1. tabela de veículos -> href do wiki => id do catálogo ---------- */
function lerTabela(html) {
  const i = html.indexOf('id="Returning_vehicles"');
  const partes = i > 0 ? [[html.slice(0, i), 1], [html.slice(i), 0]] : [[html, 1]];
  const porHref = new Map(), lista = [];
  for (const [trecho, novo] of partes) {
    const tabela = trecho.match(/<table[\s\S]*?<\/table>/)?.[0] ?? '';
    let cab = [];
    for (const tr of tabela.match(/<tr[\s\S]*?<\/tr>/g) ?? []) {
      const ths = [...tr.matchAll(/<th[^>]*>([\s\S]*?)<\/th>/g)].map(m => texto(m[1]));
      if (ths.length) { cab = ths.map(t => CLASSES_EN.indexOf(t)); continue; }
      [...tr.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].forEach((td, col) => {
        const classe = cab[col] ?? -1;
        for (const li of td[1].match(/<li[\s\S]*?<\/li>/g) ?? []) {
          const a = li.match(/<a[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>([\s\S]*?)<\/li>/);
          if (!a) continue;
          const { titulo, id } = tituloId(texto(a[2]), texto(a[3]), classe);
          const item = { id, titulo, href: semFragmento(a[1]), classe, novo };
          lista.push(item);
          if (!porHref.has(item.href)) porHref.set(item.href, item);
        }
      });
    }
  }
  return { porHref, lista };
}

/* ---------- 2. galeria -> (href, arquivo, legenda) ---------- */
function lerGaleria(html) {
  const i = html.indexOf('id="Returning_vehicles"');
  const out = [];
  for (const g of html.matchAll(/<div class="wiki-flexi-gallery-heading">([\s\S]*?)<\/div>/g)) {
    const classe = CLASSES_EN.indexOf(texto(g[1])), ini = g.index, fim = html.indexOf('wiki-flexi-gallery-heading', ini + g[0].length);
    const bloco = html.slice(ini, fim < 0 ? undefined : fim), novo = i < 0 || ini < i ? 1 : 0;
    for (const it of bloco.split('class="wiki-flexi-gallery-image"').slice(1)) {
      const href = it.match(/<a href="([^"]+)"/)?.[1];
      const arquivo = it.match(/resource="\/w\/File:([^"]+)"/)?.[1];
      const legenda = it.match(/wiki-flexi-gallery-caption-text">([\s\S]*?)<\/span>/)?.[1];
      if (href && arquivo) out.push({ href: semFragmento(href), arquivo: decodeURIComponent(arquivo), legenda: texto(legenda ?? ''), classe, novo });
    }
  }
  return out;
}

/* ---------- catálogo do projeto ---------- */
function lerCatalogo() {
  const ts = readFileSync(join(RAIZ, 'src', 'veiculos-base.ts'), 'utf8');
  const classes = JSON.parse(ts.match(/CLASSES_VEICULO = (\[[^\]]*\])/)[1]);
  const base = ts.split('\n').filter(l => l.trim().startsWith('["v-')).map(l => JSON.parse(l.trim().replace(/,$/, '')));
  const porId = new Map(base.map(([id, title, ci, novo]) => [id, { id, title, classe: classes[ci], estreia: novo ? 'novo' : 'retorno' }]));
  const pub = join(RAIZ, 'public', 'data', 'veiculos.json');
  if (existsSync(pub)) for (const v of JSON.parse(readFileSync(pub, 'utf8')).veiculos ?? []) if (!porId.has(v.id)) porId.set(v.id, { id: v.id, title: v.title, classe: v.ficha?.classe, estreia: v.estreia });
  return { porId, classes };
}

const tokens = t => slug(t).split('-').filter(Boolean);
function casarPorNome(item, tabela, usados) {
  // reserva: mesma seção e classe; nome igual ignorando anos (ex.: "Sentinel (1981)" x "Sentinel (1985)")
  const alvo = tokens(DESCRITIVOS[item.legenda.replace(/\s*\(.*$/, '')] ?? item.legenda.replace(/\s*\(.*$/, '')).join(' ');
  const c = tabela.lista.filter(t => t.novo === item.novo && t.classe === item.classe && !usados.has(t.id)
    && tokens(t.titulo.replace(/\s*\(.*$/, '')).join(' ') === alvo);
  return c.length === 1 ? c[0] : null;
}

async function main() {
  console.log(`Imagens de veículos do GTA VI (galeria do GTA Wiki)\nDestino: ${SAIDA}\n`);
  const { porId, classes } = lerCatalogo();
  console.log(`Catálogo do projeto: ${porId.size} veículos.`);

  console.log('Lendo a lista de veículos do wiki…');
  const tabela = lerTabela(await htmlDe('Vehicles_in_GTA_VI'));
  const novosNoWiki = tabela.lista.filter(t => !porId.has(t.id));
  console.log(`  ${tabela.lista.length} itens na tabela${novosNoWiki.length ? ` (${novosNoWiki.length} ainda fora do catálogo: veja relatorio.json)` : ', todos no catálogo'}.`);
  await espera(PAUSA);
  if (FICHAS) return fichas(tabela, porId, classes, novosNoWiki);
  if (FALTANDO && [...porId.keys()].every(temFoto)) { console.log('Todos os veículos do catálogo já têm foto.'); return; }
  console.log('Lendo a galeria de imagens…');
  const galeria = lerGaleria(await htmlDe('Vehicles_in_GTA_VI/images'));
  console.log(`  ${galeria.length} imagens na galeria.\n`);

  // ligar cada imagem a um veículo do catálogo
  const usados = new Set(), ligados = [], sobras = [];
  for (const g of galeria) {
    if (/^Unknown(\.\w+)?$/i.test(g.arquivo)) { sobras.push({ ...g, motivo: 'imagem provisória do wiki (Unknown)' }); continue; }
    let t = tabela.porHref.get(g.href), como = 'pagina';
    if (!t || usados.has(t.id)) { t = casarPorNome(g, tabela, usados); como = 'nome (confira)'; }
    if (!t) { sobras.push({ ...g, motivo: 'não achei na lista de veículos' }); continue; }
    if (!porId.has(t.id)) { sobras.push({ ...g, motivo: `veículo novo no wiki, fora do catálogo (${t.titulo})` }); continue; }
    // conferência: variante da legenda (táxi, polícia, monster truck…) precisa estar no título
    const variantes = [...g.legenda.matchAll(/\(([^)]*)\)/g)].flatMap(m => m[1].replace(/\d{4}/g, '').split(',').map(x => x.trim()).filter(Boolean));
    if (variantes.some(v => !slug(t.titulo).includes(slug(VARIANTES[v] ?? v)))) como += ' (confira a variante)';
    usados.add(t.id);
    ligados.push({ ...g, id: t.id, titulo: porId.get(t.id).title, como });
  }
  console.log(`Ligadas ao catálogo: ${ligados.length} · sem par: ${sobras.length}`);

  // --fotos-faltando: só quem ainda não tem foto, e só ligação pela página do veículo (sem chute pelo nome)
  let alvo = ligados;
  if (FALTANDO) {
    alvo = ligados.filter(x => x.como === 'pagina' && !temFoto(x.id)).slice(0, MAX_FOTOS);
    console.log(`Faltando foto e com imagem no wiki: ${alvo.length}${alvo.length ? ` (${alvo.map(x => x.titulo).join(', ')})` : ''}`);
    if (!alvo.length) return;
  }

  // endereços (versões reduzidas) em lotes de 50
  const info = new Map();
  for (let i = 0; i < alvo.length; i += 50) {
    const lote = alvo.slice(i, i + 50);
    const j = await api({ action: 'query', prop: 'imageinfo', iiprop: 'url|size|user', iiurlwidth: String(LARGURA), titles: lote.map(x => 'File:' + x.arquivo).join('|') });
    const norm = new Map((j.query.normalized ?? []).map(n => [n.to, n.from]));
    for (const p of j.query.pages ?? []) {
      const ii = p.imageinfo?.[0];
      if (!ii) continue;
      const nome = (norm.get(p.title) ?? p.title).replace(/^File:/, '');
      info.set(nome.replace(/ /g, '_'), ii); info.set(nome.replace(/_/g, ' '), ii);
    }
    await espera(PAUSA);
  }

  // conversão opcional para WebP (se o pacote "sharp" estiver instalado)
  let sharp = null;
  if (!SEM_WEBP) { try { sharp = (await import('sharp')).default; } catch { /* sem sharp: mantém o formato do wiki */ } }
  if (!sharp && !SEM_WEBP) console.log('Dica: com "npm i -D sharp" as imagens viram .webp (bem menores).');

  mkdirSync(SAIDA, { recursive: true });
  const manifesto = [];
  let n = 0, baixadas = 0, puladas = 0, falhas = 0;
  for (const x of alvo) {
    n++;
    const ii = info.get(x.arquivo) ?? info.get(x.arquivo.replace(/_/g, ' '));
    if (!ii) { falhas++; console.log(`  [${n}/${alvo.length}] ${x.titulo}: sem endereço da imagem`); continue; }
    const url = ii.thumburl ?? ii.url;
    const ext = sharp ? '.webp' : (extname(new URL(url).pathname).toLowerCase() || '.jpg');
    const arquivo = `${x.id}${ext}`, destino = join(SAIDA, arquivo);
    const reg = {
      id: x.id, titulo: x.titulo, arquivo, legendaNoWiki: x.legenda, ligadoPor: x.como,
      arquivoNoWiki: x.arquivo, paginaDoArquivo: ii.descriptionurl, enviadoPor: ii.user,
      tamanhoOriginal: `${ii.width}×${ii.height}`, credito: CREDITO,
      direitos: 'Captura/arte © Rockstar Games; no GTA Wiki como uso justo (fair use). Não coberta pela licença CC do wiki.',
    };
    if (existsSync(destino) && !FORCAR) { puladas++; manifesto.push(reg); continue; }
    try {
      let buf = await pedir(url, 'img');
      if (sharp) buf = await sharp(buf).resize({ width: LARGURA, withoutEnlargement: true }).webp({ quality: 82 }).toBuffer();
      writeFileSync(destino, buf);
      baixadas++; manifesto.push({ ...reg, baixadoEm: new Date().toISOString() });
      console.log(`  [${n}/${alvo.length}] ${x.titulo} → ${arquivo} (${Math.round(buf.length / 1024)} KB)`);
    } catch (e) { falhas++; console.log(`  [${n}/${alvo.length}] ${x.titulo}: falhou (${e.message})`); }
    await espera(PAUSA);
  }

  const semFoto = [...porId.values()].filter(v => !ligados.some(l => l.id === v.id)).map(v => `${v.id} · ${v.title}`);
  writeFileSync(join(SAIDA, 'manifesto.json'), JSON.stringify({ geradoEm: new Date().toISOString(), fonte: 'https://gta.wiki/w/Vehicles_in_GTA_VI/images', aviso: 'Imagens © Rockstar Games, usadas no GTA Wiki como uso justo. Dê o crédito e retire se o dono pedir.', imagens: manifesto }, null, 2));
  writeFileSync(join(SAIDA, 'relatorio.json'), JSON.stringify({ naListaDoWikiMasForaDoCatalogo: novosNoWiki.map(t => `${t.titulo} (${t.href})`), semPar: sobras.map(s => ({ legenda: s.legenda, arquivo: s.arquivo, pagina: s.href, motivo: s.motivo })), veiculosSemImagem: semFoto }, null, 2));
  console.log(`\nPronto: ${baixadas} baixadas, ${puladas} já existiam, ${falhas} falharam.`);
  console.log(`Sem imagem no wiki ainda: ${semFoto.length} veículos (lista em relatorio.json).`);
  const conferir = manifesto.filter(m => m.ligadoPor !== 'pagina');
  if (conferir.length) console.log(`Confira ${conferir.length} ligação(ões) (feitas pelo nome ou com variante diferente): ${conferir.map(m => `${m.titulo} ← "${m.legendaNoWiki}"`).join('; ')}`);

  if (APLICAR || FALTANDO) aplicar(manifesto, porId, classes);
  else console.log('\nNada foi publicado. Para colocar no site: rode de novo com --aplicar (copia para public/imagens/veiculos e atualiza public/data/veiculos.json).');
}

/* ---------- 3. --aplicar: copiar para public/ e ligar no veiculos.json ---------- */
function aplicar(manifesto, porId, classes) {
  const destDir = join(RAIZ, 'public', 'imagens', 'veiculos'), jsonPath = join(RAIZ, 'public', 'data', 'veiculos.json');
  mkdirSync(destDir, { recursive: true }); mkdirSync(dirname(jsonPath), { recursive: true });
  const arq = existsSync(jsonPath) ? JSON.parse(readFileSync(jsonPath, 'utf8')) : {
    app: 'gta6-leonida-mapa', tipo: 'veiculos', schemaVersion: 1,
    fonteDaLista: { titulo: 'GTA Wiki: Vehicles in Grand Theft Auto VI', url: 'https://gta.wiki/w/Vehicles_in_GTA_VI', licenca: 'CC BY-NC-SA 3.0',
      nota: 'Nomes, variantes e classes vêm do GTA Wiki sob CC BY-NC-SA 3.0; este arquivo segue sob a mesma licença.' },
    veiculos: [...porId.values()].map(v => ({ id: v.id, title: v.title, estreia: v.estreia, status: 'nao-verificado', ficha: { classe: v.classe ?? classes[0] }, fonte: 'Nome e classe: GTA Wiki (CC BY-NC-SA 3.0)' })),
  };
  const porId2 = new Map(arq.veiculos.map(v => [v.id, v]));
  let ligadas = 0;
  for (const m of manifesto) {
    const v = porId2.get(m.id), origem = join(SAIDA, m.arquivo);
    if (!v || !existsSync(origem)) continue;
    copyFileSync(origem, join(destDir, m.arquivo));
    const src = `imagens/veiculos/${m.arquivo}`, foto = { src, legenda: 'Imagem de divulgação', credito: CREDITO };
    v.midia = Array.isArray(v.midia) ? v.midia : [];
    const k = v.midia.findIndex(f => f.src === src);
    if (k >= 0) v.midia[k] = { ...v.midia[k], ...foto }; else v.midia.push(foto); // fotos suas continuam na frente (capa)
    ligadas++;
  }
  arq.atualizadoEm = new Date().toISOString();
  writeFileSync(jsonPath, JSON.stringify(arq, null, 2));
  // créditos de cada imagem (de onde veio, quem enviou ao wiki)
  try {
    const cPath = join(destDir, 'creditos.json');
    const cred = existsSync(cPath) ? JSON.parse(readFileSync(cPath, 'utf8')) : { sobre: 'Créditos das imagens dos veículos. Capturas e artes © Rockstar Games, usadas no GTA Wiki como uso justo (fair use); não cobertas pela licença CC do wiki.', imagens: [] };
    const ja = new Map((cred.imagens ?? []).map((c, i) => [c.id, i]));
    for (const m of manifesto) {
      if (!existsSync(join(destDir, m.arquivo))) continue;
      const c = { id: m.id, titulo: m.titulo, arquivoNoWiki: m.arquivoNoWiki, paginaDoArquivo: m.paginaDoArquivo, enviadoPor: m.enviadoPor, credito: m.credito, arquivo: `imagens/veiculos/${m.arquivo}` };
      if (ja.has(m.id)) cred.imagens[ja.get(m.id)] = { ...cred.imagens[ja.get(m.id)], ...c }; else (cred.imagens ??= []).push(c);
    }
    cred.geradoEm = new Date().toISOString();
    writeFileSync(cPath, JSON.stringify(cred, null, 1));
  } catch (e) { console.log(`  (créditos.json não atualizado: ${e.message})`); }
  console.log(`\n--aplicar: ${ligadas} imagens em public/imagens/veiculos e ligadas em public/data/veiculos.json.`);
  console.log('Rode "npm run dev" para conferir e publique como sempre. O crédito aparece em cada foto.');
}

/* ---------- 4. --fichas: infobox de cada veículo -> public/data/veiculos.json ---------- */
async function fichas(tabela, porId, classes = [], novosNoWiki = []) {
  const jsonPath = join(RAIZ, 'public', 'data', 'veiculos.json');
  if (!existsSync(jsonPath)) throw new Error('public/data/veiculos.json não existe ainda.');
  const arq = JSON.parse(readFileSync(jsonPath, 'utf8'));
  // veículos novos na lista do wiki: entram no catálogo antes de ler as fichas (assim já saem com fabricante, lugares…)
  const { adicionados, motivo } = incluirNovosVeiculos(arq, novosNoWiki, classes);
  if (motivo) console.log(process.env.GITHUB_ACTIONS ? `::warning::veículos novos do wiki: ${motivo}` : `  ! veículos novos do wiki: ${motivo}`);
  for (const v of adicionados) porId.set(v.id, { id: v.id, title: v.title, classe: v.ficha.classe, estreia: v.estreia });
  if (adicionados.length) console.log(`  ${adicionados.length} veículo(s) novo(s) no catálogo: ${adicionados.map(v => v.title).join(', ')}`);
  const porId2 = new Map((arq.veiculos ?? []).map(v => [v.id, v]));
  // página do wiki -> ids do catálogo (variantes podem dividir a mesma página; a ficha só vale quando a página é de um veículo só)
  const porPagina = new Map();
  for (const t of tabela.lista) if (porId.has(t.id)) { const l = porPagina.get(t.href) ?? []; if (!l.includes(t.id)) l.push(t.id); porPagina.set(t.href, l); }
  const paginas = [...porPagina.keys()].map(h => h.replace(/^\/w\//, '').replace(/^\/wiki\//, ''));
  console.log(`Lendo a ficha de ${paginas.length} páginas de veículos…`);
  let lidas = 0, preenchidos = 0, veiculosMudados = 0;
  for (let i = 0; i < paginas.length; i += 50) {
    const lote = paginas.slice(i, i + 50);
    const j = await api({ action: 'query', prop: 'revisions', rvprop: 'content', rvslots: 'main', redirects: '1', titles: lote.join('|') });
    const volta = new Map(lote.map(p => [p.replace(/_/g, ' '), p]));
    for (const n of j.query.normalized ?? []) volta.set(n.to, volta.get(n.from.replace(/_/g, ' ')) ?? n.from);
    for (const r of j.query.redirects ?? []) volta.set(r.to, volta.get(r.from) ?? r.from);
    for (const pg of j.query.pages ?? []) {
      const texto = pg.revisions?.[0]?.slots?.main?.content;
      if (!texto) continue;
      lidas++;
      const original = volta.get(pg.title) ?? pg.title, ids = porPagina.get('/w/' + original.replace(/ /g, '_')) ?? porPagina.get('/w/' + original) ?? porPagina.get(original);
      if (!ids) continue;
      const ficha = fichaDoInfobox(texto);
      if (ids.length > 1) delete ficha.preco; // variantes na mesma página: preço pode ser de outra
      for (const id of ids) {
        const v = porId2.get(id);
        if (!v) continue;
        v.ficha = v.ficha ?? {};
        let mudou = false;
        for (const [k, val] of Object.entries(ficha)) {
          const vazio = v.ficha[k] === undefined || v.ficha[k] === '' || (Array.isArray(v.ficha[k]) && !v.ficha[k].length);
          if ((vazio || FORCAR_FICHAS) && v.ficha[k] !== val) { v.ficha[k] = val; preenchidos++; mudou = true; }
        }
        if (mudou) {
          veiculosMudados++;
          if (!String(v.fonte ?? '').includes('Ficha:')) v.fonte = `${v.fonte ? v.fonte + ' · ' : ''}Ficha: GTA Wiki (CC BY-NC-SA 3.0)`;
        }
      }
    }
    await espera(PAUSA);
  }
  console.log(`  ${lidas} páginas lidas · ${preenchidos} campos preenchidos em ${veiculosMudados} veículos.`);
  if (!preenchidos && !adicionados.length) { console.log('  nada novo.'); return; }
  arq.atualizadoEm = new Date().toISOString();
  writeFileSync(jsonPath, JSON.stringify(arq, null, 2));
  console.log('  public/data/veiculos.json atualizado.');
}

main().catch(e => { console.error('\nErro:', e.message); process.exit(1); });
