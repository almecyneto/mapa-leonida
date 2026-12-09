// Looks e tatuagens do GTA Town (src/fontes/gtatown-estilo.js e public/data/gtatown/). Rode com: npm test
// Sem contagens exatas: o GTA Town cresce e o importador roda de novo.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import {
  GTATOWN, LINK_OK, idTatuagem, ajustarLook, ajustarTatuagem, indiceDe, chaveDeLoja, casarPin, nomeDaZona,
  filtrarLooks, filtrarTatuagens, precoDoLook, embedDoVideo, VIDEOS_BLOQUEADOS, videoBloqueado, semVideoBloqueado, videoPermitido, soYoutubersPermitidos, soComImagem, traduzirLook, FAIXAS_LOOK, FAIXAS_TATUAGEM, validarGtaTown, carregarEstilo, carregarIndice,
} from '../src/fontes/gtatown-estilo.js';
import { YOUTUBERS_PERMITIDOS } from '../src/dados/youtubers-permitidos.js';

const pasta = new URL('../public/data/gtatown/', import.meta.url);
const temDados = existsSync(new URL('looks.json', pasta));
const ler = nome => JSON.parse(readFileSync(new URL(nome, pasta), 'utf8'));

const peca = (x = {}) => ({ nome: 'Tee', cor: 'Black', marca: 'Adorn', loja: 'Suburban', lojaUrl: 'https://gtatown.com/style/stores/suburban', lojas: [{ nome: 'Suburban', url: 'https://gtatown.com/style/stores/suburban' }], preco: 50, url: 'https://gtatown.com/style/clothes/tee', identificada: true, ...x });
const look = (x = {}) => ({ id: 'black-tee-abc12', nome: 'Black tee', personagem: 'Jason', estilos: ['Casual'], pecas: [peca()], video: null, urlGtaTown: 'https://gtatown.com/style/outfits/black-tee-abc12', ...x });
const tat = (x = {}) => ajustarTatuagem({ nome: 'Rose', zona: 'left-arm', zonaNome: 'braço esquerdo', personagens: ['Lucia'], preco: 300, estudio: 'Dominion Ink', estudios: [{ nome: 'Dominion Ink', url: 'https://gtatown.com/style/parlors/dominion-ink' }], condicao: null, video: null, urlGtaTown: 'https://gtatown.com/appearance/tattoos', ...x });
const cab = { fonte: 'gtatown', licenca: GTATOWN.licenca };

test('gtatown: os dados gravados passam na checagem', { skip: !temDados && 'sem public/data/gtatown/' }, () => {
  const looks = ler('looks.json'), tatuagens = ler('tatuagens.json'), indice = ler('indice.json');
  assert.deepEqual(validarGtaTown({ looks, tatuagens, indice }), []);
  assert.ok(looks.looks.length > 100 && tatuagens.tatuagens.length > 100, 'as duas listas têm conteúdo');
  // o código de 5 letras do fim do slug se repete: a chave é o slug inteiro
  assert.equal(new Set(looks.looks.map(l => l.id)).size, looks.looks.length);
  assert.ok(looks.looks.every(l => l.urlGtaTown.endsWith(`/${l.id}`)), 'id = slug da página do look');
  assert.equal(new Set(tatuagens.tatuagens.map(t => t.id)).size, tatuagens.tatuagens.length);
  assert.ok(tatuagens.tatuagens.every(t => t.id === idTatuagem(t)), 'id da tatuagem é estável (nome + zona + personagens)');
  // nenhum estúdio ou loja com nome de slug ("inkomplete-tattoo-co-")
  const nomes = [...indice.lojas, ...indice.estudios].map(x => x.nome);
  assert.ok(!nomes.some(n => /^[a-z0-9]+(-[a-z0-9]*)+$/.test(n)), nomes.filter(n => /-/.test(n)).join(', '));
  assert.ok(indice.estudios.some(e => e.nome === 'Inkomplete Tattoo Co.' && e.url === 'https://gtatown.com/style/parlors/inkomplete-tattoo-co'));
  // nenhuma imagem: os dados só têm links para páginas do GTA Town e vídeos do YouTube
  const texto = readFileSync(new URL('looks.json', pasta), 'utf8') + readFileSync(new URL('tatuagens.json', pasta), 'utf8');
  assert.ok(!/\.(?:jpe?g|png|webp|avif|gif)\b/i.test(texto), 'sem links de imagem');
  for (const u of texto.match(/https?:\/\/[^"\s]+/g) ?? []) assert.match(u, LINK_OK);
  // vídeo no segundo certo
  const v = looks.looks.find(l => l.video?.inicio > 0)?.video;
  if (v) assert.match(v.url, new RegExp(`[?&]t=${v.inicio}s$`));
});

test('gtatown: a checagem pega os erros', () => {
  assert.deepEqual(validarGtaTown({ looks: { ...cab, looks: [look()] }, tatuagens: { ...cab, tatuagens: [tat()] } }), []);
  const dois = validarGtaTown({ looks: { ...cab, looks: [look(), look()] } });
  assert.ok(dois.some(e => /id repetido/.test(e)));
  const ruins = validarGtaTown({
    looks: { ...cab, looks: [look({ id: '', nome: '', personagem: 'Fulano', urlGtaTown: 'https://exemplo.com/x', pecas: [peca({ url: 'https://cdn.exemplo.com/foto.jpg', preco: -1 })], video: { criador: 'x', url: 'https://vimeo.com/1', inicio: 3 } })] },
    tatuagens: { ...cab, tatuagens: [{ ...tat(), id: '', personagens: [], estudios: [{ nome: 'inkomplete-tattoo-co-', url: 'https://gtatown.com/style/parlors/x' }] }] },
  });
  for (const re of [/id ausente/, /nome ausente/, /personagem/, /urlGtaTown com link fora/, /url com link fora/, /preço inválido/, /vídeo sem link do YouTube/, /personagens deveria/, /nome de slug/]) {
    assert.ok(ruins.some(e => re.test(e)), `esperava um erro ${re}`);
  }
  assert.ok(validarGtaTown({ looks: { fonte: 'outra', looks: [] } }).some(e => /fonte/.test(e)));
  assert.ok(validarGtaTown({ indice: { lojas: [{ nome: 'X', url: 'https://outro.site/x' }], estudios: [] } }).length > 0);
});

test('gtatown: ajustes (slug como id, estúdio com nome real, zona em português)', () => {
  assert.deepEqual(ajustarLook({ id: '9eca3', slug: 'red-dress-9eca3', nome: 'x' }), { id: 'red-dress-9eca3', nome: 'x' });
  const t = tat({ estudio: 'inkomplete-tattoo-co-', estudios: [{ nome: 'inkomplete-tattoo-co-', url: 'https://gtatown.com/style/parlors/inkomplete-tattoo-co-' }] });
  assert.deepEqual(t.estudios, [{ nome: 'Inkomplete Tattoo Co.', url: 'https://gtatown.com/style/parlors/inkomplete-tattoo-co' }]);
  assert.equal(t.estudio, 'Inkomplete Tattoo Co.');
  assert.equal(t.id, 'rose-left-arm-lucia');
  assert.equal(ajustarTatuagem(t).id, t.id, 'ajustar de novo não muda nada');
  assert.equal(tat({ personagens: ['Lucia', 'Jason'] }).id, tat({ personagens: ['Jason', 'Lucia'] }).id, 'ordem dos personagens não muda o id');
  assert.equal(nomeDaZona('legs', 'Front Legs'), 'pernas (frente)');
  assert.equal(nomeDaZona('back', 'costas'), 'costas');
  const idx = indiceDe([look(), look({ id: 'b', pecas: [peca(), peca()] })], [tat(), tat({ nome: 'Skull' })]);
  assert.deepEqual(idx.lojas, [{ nome: 'Suburban', url: 'https://gtatown.com/style/stores/suburban', pecas: 3, looks: 2 }]);
  assert.deepEqual(idx.estudios, [{ nome: 'Dominion Ink', url: 'https://gtatown.com/style/parlors/dominion-ink', tatuagens: 2 }]);
});

test('gtatown: o pin da loja casa com a loja do GTA Town', () => {
  assert.equal(chaveDeLoja('Slinger - Ocean Beach'), chaveDeLoja('Slinger'));
  assert.equal(chaveDeLoja('Layin’ Ink'), chaveDeLoja("Layin' Ink"));
  assert.equal(chaveDeLoja('Mid - Waning Sands'), chaveDeLoja('MID'));
  assert.equal(chaveDeLoja('This / That - Decor District'), chaveDeLoja('This / That'));
  assert.equal(chaveDeLoja('Coastal Auto Care (clothing)'), chaveDeLoja('Coastal Auto Care'));
  assert.equal(chaveDeLoja('The Wonder Whale'), chaveDeLoja('Wonder Whale'));
  assert.notEqual(chaveDeLoja('Thrillbilly Merch Store'), chaveDeLoja('Thrillbilly Mud Club'));
  const indice = { lojas: [{ nome: 'Slinger', url: 'https://gtatown.com/style/stores/slinger', pecas: 9, looks: 7 }, { nome: 'Souvenir Shop', url: null, pecas: 1, looks: 1 }], estudios: [{ nome: "Layin' Ink", url: 'https://gtatown.com/style/parlors/layin-ink', tatuagens: 4 }] };
  assert.deepEqual(casarPin({ title: 'Slinger - Downtown', subcategory: 'casual' }, indice), { tipo: 'loja', nome: 'Slinger', url: 'https://gtatown.com/style/stores/slinger', pecas: 9, looks: 7 });
  assert.equal(casarPin({ title: 'Layin’ Ink', subcategory: 'tatuagem' }, indice)?.tipo, 'estudio');
  assert.equal(casarPin({ title: 'Loja de lembrancinhas', tituloOriginal: 'Souvenir Shop', subcategory: 'praia' }, indice)?.nome, 'Souvenir Shop', 'casa pelo nome em inglês');
  assert.equal(casarPin({ title: 'Slinger', subcategory: 'restaurante' }, indice), null, 'só loja de roupa e estúdio');
  assert.equal(casarPin({ title: 'Slinger', subcategory: 'tatuagem' }, indice), null, 'estúdio só casa com estúdio');
  assert.equal(casarPin({ title: 'Slinger', subcategory: 'casual' }, null), null, 'sem índice (pasta apagada): nada');
});

test('gtatown: o pin das lojas de roupa e estúdios do mapa casa (maioria)', { skip: !temDados && 'sem public/data/gtatown/' }, () => {
  const base = new URL('../public/data/', import.meta.url);
  const pins = [JSON.parse(readFileSync(new URL('markers.json', base), 'utf8')).marcadores,
    ...readdirSync(new URL('fontes/', base)).filter(n => n.endsWith('.json') && n !== 'index.json').map(n => JSON.parse(readFileSync(new URL(`fontes/${n}`, base), 'utf8')).marcadores ?? [])].flat();
  const indice = ler('indice.json');
  const estudios = pins.filter(m => m.subcategory === 'tatuagem');
  if (estudios.length) assert.ok(estudios.every(m => casarPin(m, indice)), `estúdios sem par: ${estudios.filter(m => !casarPin(m, indice)).map(m => m.title)}`);
  const lojas = pins.filter(m => ['casual', 'esportiva', 'social', 'praia', 'brecho', 'calcado'].includes(m.subcategory));
  if (lojas.length) assert.ok(lojas.filter(m => casarPin(m, indice)).length / lojas.length > 0.8);
});

test('gtatown: filtros da janela', () => {
  const looks = [
    look({ id: 'a', personagem: 'Jason', estilos: ['Casual'], pecas: [peca({ preco: 40 }), peca({ preco: 30 })] }),
    look({ id: 'b', nome: 'Night dress', personagem: 'Lucia', estilos: ['Night out'], pecas: [peca({ nome: 'Slip Dress', marca: 'Nola', lojas: [{ nome: 'Nola', url: null }], preco: 900 })] }),
    look({ id: 'c', personagem: 'Lucia', estilos: [], pecas: [peca({ preco: null })] }),
  ];
  assert.deepEqual(filtrarLooks(looks, { personagem: 'Lucia' }).map(l => l.id), ['b', 'c']);
  assert.deepEqual(filtrarLooks(looks, { estilo: 'Night out' }).map(l => l.id), ['b']);
  assert.deepEqual(filtrarLooks(looks, { loja: 'Nola' }).map(l => l.id), ['b']);
  assert.deepEqual(filtrarLooks(looks, { faixa: 'ate-100' }).map(l => l.id), ['a']);
  assert.deepEqual(filtrarLooks(looks, { faixa: '500-1500' }).map(l => l.id), ['b']);
  assert.deepEqual(filtrarLooks(looks, { faixa: 'a-confirmar' }).map(l => l.id), ['c']);
  assert.deepEqual(filtrarLooks(looks, { busca: 'slip nola' }).map(l => l.id), ['b'], 'busca no nome do look e das peças');
  assert.deepEqual(precoDoLook(looks[2]), { total: 0, faltando: 1 });
  assert.equal(filtrarLooks(looks, {}).length, 3);
  const tats = [tat(), tat({ nome: 'Skull', zona: 'back', zonaNome: 'costas', personagens: ['Jason'], preco: 6000, estudios: [{ nome: 'Hyper Ink', url: null }] })];
  assert.deepEqual(filtrarTatuagens(tats, { zona: 'costas' }).map(t => t.nome), ['Skull']);
  assert.deepEqual(filtrarTatuagens(tats, { estudio: 'Dominion Ink' }).map(t => t.nome), ['Rose']);
  assert.deepEqual(filtrarTatuagens(tats, { personagem: 'Jason', faixa: 'acima-5000' }).map(t => t.nome), ['Skull']);
  assert.deepEqual(filtrarTatuagens(tats, { busca: 'ROSE' }).map(t => t.nome), ['Rose']);
  for (const f of [...FAIXAS_LOOK, ...FAIXAS_TATUAGEM]) assert.ok(f.id && f.nome);
});

test('gtatown: o site não quebra sem public/data/gtatown/', async () => {
  const nada = async () => ({ ok: false, status: 404, json: async () => { throw new Error('404'); } });
  const caiu = async () => { throw new TypeError('Failed to fetch'); };
  const html = async () => ({ ok: true, json: async () => { throw new SyntaxError('Unexpected token <'); } }); // servidor que devolve o index.html
  for (const buscar of [nada, caiu, html]) {
    assert.equal(await carregarEstilo('', buscar), null);
    assert.equal(await carregarIndice('', buscar), null);
  }
  // com os dados, carrega
  const ok = async url => ({ ok: true, json: async () => (url.endsWith('looks.json') ? { looks: [look()] } : url.endsWith('tatuagens.json') ? { tatuagens: [tat()] } : { lojas: [], estudios: [] }) });
  assert.equal((await carregarEstilo('', ok)).looks.length, 1);
  assert.deepEqual(await carregarIndice('', ok), { lojas: [], estudios: [] });
  // nenhum código do site importa os arquivos da pasta (só fetch sob demanda): apagar a pasta não quebra o build
  const src = new URL('../src/', import.meta.url);
  const arquivos = readdirSync(src, { recursive: true }).filter(n => /\.(tsx?|jsx?)$/.test(n));
  for (const n of arquivos) {
    const t = readFileSync(new URL(n, src), 'utf8');
    assert.ok(!/(?:from\s*|import\s*\(\s*|require\s*\(\s*)['"`][^'"`]*data\/gtatown/.test(t), `${n} importa public/data/gtatown`);
  }
});

test('gtatown: player do vídeo só com código e segundo válidos', () => {
  const v = (x = {}) => ({ criador: 'x', url: 'https://www.youtube.com/watch?v=5T-OHGEdjGQ&t=193s', inicio: 193, ...x });
  assert.equal(embedDoVideo(v()), 'https://www.youtube-nocookie.com/embed/5T-OHGEdjGQ?start=193&autoplay=1&rel=0&playsinline=1');
  assert.equal(embedDoVideo(v({ url: 'https://youtu.be/5T-OHGEdjGQ', inicio: 0 })), 'https://www.youtube-nocookie.com/embed/5T-OHGEdjGQ?start=0&autoplay=1&rel=0&playsinline=1');
  assert.equal(embedDoVideo(v({ inicio: undefined })), 'https://www.youtube-nocookie.com/embed/5T-OHGEdjGQ?start=0&autoplay=1&rel=0&playsinline=1');
  for (const ruim of [
    v({ url: 'https://www.youtube.com/watch?v=curto' }), v({ url: 'https://www.youtube.com/watch?v=5T-OHGEdjG"' }),
    v({ url: 'https://evil.com/watch?v=5T-OHGEdjGQ' }), v({ inicio: -1 }), v({ inicio: 1.5 }), v({ inicio: '10' }), null, undefined,
  ]) assert.equal(embedDoVideo(ruim), null);
  if (temDados) for (const l of ler('looks.json').looks) if (l.video) assert.ok(embedDoVideo(l.video), `${l.id} sem player`);
});

test('gtatown: vídeos bloqueados (glitch de nudez) não entram nos dados', () => {
  const v = id => ({ criador: 'x', url: `https://www.youtube.com/watch?v=${id}&t=47s`, inicio: 47 });
  for (const id of ['RrtfIcgtvNI', 'C-8pJ059OIk', 'iVy48YPhCOk']) {
    assert.ok(VIDEOS_BLOQUEADOS[id], `${id} na lista`);
    assert.equal(videoBloqueado(v(id)), true);
    assert.equal(videoBloqueado({ ...v(id), url: `https://youtu.be/${id}` }), true);
  }
  assert.equal(videoBloqueado(v('5T-OHGEdjGQ')), false);
  assert.equal(videoBloqueado(null), false);
  const ok = look({ id: 'a', video: v('5T-OHGEdjGQ') }), ruim = look({ id: 'b', video: v('RrtfIcgtvNI') }), sem = look({ id: 'c' });
  assert.deepEqual(semVideoBloqueado([ok, ruim, sem]).map(l => l.id), ['a', 'c']);
  // a checagem recusa look ou tatuagem de vídeo bloqueado
  assert.ok(validarGtaTown({ looks: { ...cab, looks: [ruim] } }).some(e => /vídeo bloqueado/.test(e)));
  assert.ok(validarGtaTown({ tatuagens: { ...cab, tatuagens: [tat({ video: v('iVy48YPhCOk') })] } }).some(e => /vídeo bloqueado/.test(e)));
  // o importador aplica a lista também no --reprocessar
  const imp = readFileSync(new URL('../scripts/importar-gtatown-estilo.mjs', import.meta.url), 'utf8');
  assert.match(imp, /bloquear\(L\.looks/, '--reprocessar tira os looks');
  assert.match(imp, /bloquear\(T\.tatuagens/, '--reprocessar tira as tatuagens');
  assert.match(imp, /bloquear\(looks\.map/, 'a importação tira os looks');
  if (temDados) {
    const todos = [...ler('looks.json').looks, ...ler('tatuagens.json').tatuagens];
    assert.equal(todos.filter(x => videoBloqueado(x.video)).length, 0, 'nenhum dado gravado usa vídeo bloqueado');
    assert.ok(!Object.keys(VIDEOS_BLOQUEADOS).some(id => readFileSync(new URL('indice.json', pasta), 'utf8').includes(id)));
  }
});

test('gtatown: só vídeos dos YouTubers principais (src/dados/youtubers-permitidos.js)', () => {
  assert.equal(new Set(YOUTUBERS_PERMITIDOS.map(y => y.nome)).size, YOUTUBERS_PERMITIDOS.length, 'sem canal repetido');
  for (const y of YOUTUBERS_PERMITIDOS) {
    assert.ok(y.nome && y.motivo, `${y.nome}: nome e motivo`);
    assert.match(y.handle, /^@[A-Za-z0-9._-]+$/, `${y.nome}: handle`);
  }
  const v = criador => ({ criador, url: 'https://www.youtube.com/watch?v=g0EBkvtEVYY&t=39s', inicio: 39 });
  assert.equal(videoPermitido(v('TJRH')), true);
  assert.equal(videoPermitido(v('Canal Qualquer')), false);
  assert.equal(videoPermitido(null), true, 'sem vídeo não é problema');
  // fora da lista: perde o vídeo; look sem nenhuma peça identificada sai; o resto fica igual
  const ok = look({ id: 'a', video: v('TJRH') });
  const comPeca = look({ id: 'b', video: v('Canal Qualquer') });
  const vazio = look({ id: 'c', video: v('Canal Qualquer'), pecas: [peca({ identificada: false })] });
  const semVideoAntes = look({ id: 'd', pecas: [] });
  const r = soYoutubersPermitidos([ok, comPeca, vazio, semVideoAntes], { tirarVazios: true });
  assert.deepEqual(r.itens.map(l => [l.id, l.video?.criador ?? null]), [['a', 'TJRH'], ['b', null], ['d', null]]);
  assert.deepEqual(r.semVideo, [{ id: 'b', criador: 'Canal Qualquer' }]);
  assert.deepEqual(r.tirados, [{ id: 'c', criador: 'Canal Qualquer' }]);
  assert.deepEqual(soYoutubersPermitidos(r.itens, { tirarVazios: true }).itens, r.itens, 'rodar de novo não muda nada');
  // tatuagem só perde o vídeo
  const t = soYoutubersPermitidos([tat({ video: v('Canal Qualquer') })]);
  assert.equal(t.itens.length, 1); assert.equal(t.itens[0].video, null);
  // a checagem recusa vídeo de canal fora da lista
  assert.ok(validarGtaTown({ looks: { ...cab, looks: [comPeca] } }).some(e => /fora de YOUTUBERS_PERMITIDOS/.test(e)));
  assert.ok(validarGtaTown({ tatuagens: { ...cab, tatuagens: [tat({ video: v('Canal Qualquer') })] } }).some(e => /fora de YOUTUBERS_PERMITIDOS/.test(e)));
  // o importador aplica a lista na importação e no --reprocessar
  const imp = readFileSync(new URL('../scripts/importar-gtatown-estilo.mjs', import.meta.url), 'utf8');
  assert.match(imp, /soPrincipais\(bloquear\(L\.looks/);
  assert.match(imp, /soPrincipais\(bloquear\(T\.tatuagens/);
  assert.match(imp, /soPrincipais\(bloquear\(looks\.map/);
  assert.match(imp, /soPrincipais\(bloquear\(\(await tatuagens\(\)\)/);
  if (temDados) {
    const todos = [...ler('looks.json').looks, ...ler('tatuagens.json').tatuagens];
    assert.equal(todos.filter(x => !videoPermitido(x.video)).length, 0, 'nenhum dado gravado usa canal fora da lista');
  }
});

test('gtatown: o --reprocessar não perde o lado das pernas ("pernas (frente)" / "pernas (atrás)")', () => {
  assert.equal(nomeDaZona('legs', 'Front Legs'), 'pernas (frente)');
  assert.equal(nomeDaZona('legs', 'pernas (frente)'), 'pernas (frente)');
  assert.equal(nomeDaZona('legs', 'pernas (atrás)'), 'pernas (atrás)');
  assert.equal(nomeDaZona('legs', null), 'pernas');
  const t = tat({ nome: 'Vida Loca', zona: 'legs', zonaNome: 'pernas (frente)' });
  assert.equal(ajustarTatuagem(t).zonaNome, 'pernas (frente)');
  assert.deepEqual(ajustarTatuagem(ajustarTatuagem(t)), ajustarTatuagem(t), 'ajustar duas vezes dá o mesmo');
  if (temDados) for (const x of ler('tatuagens.json').tatuagens) assert.deepEqual(ajustarTatuagem(x), x, `${x.id} não muda no --reprocessar`);
});

test('gtatown: só looks com imagem autorizada, em português (o inglês fica ao lado)', () => {
  const a = look(), b = look({ id: 'sem-imagem-xyz99' });
  const r = soComImagem([a, b], { [a.id]: { arquivo: 'x.webp' } });
  assert.deepEqual(r.itens.map(x => x.id), [a.id]);
  assert.deepEqual(r.tirados.map(x => x.id), [b.id]);
  assert.equal(soComImagem([a, b], null).itens.length, 2, 'sem o mapa das imagens, não tira nada');

  const tr = { looks: { 'Black tee': 'Camiseta preta' }, pecas: { tee: 'Camiseta' }, cores: { Black: 'Preto' } };
  const pt = traduzirLook(look({ pecas: [peca(), peca({ nome: 'Eris Rook 1 High', cor: 'Sandstone Mist' })] }), tr);
  assert.equal(pt.nome, 'Camiseta preta'); assert.equal(pt.nomeOriginal, 'Black tee');
  assert.equal(pt.pecas[0].nome, 'Camiseta', 'acha sem diferença de maiúsculas'); assert.equal(pt.pecas[0].nomeOriginal, 'Tee');
  assert.equal(pt.pecas[0].cor, 'Preto'); assert.equal(pt.pecas[0].corOriginal, 'Black');
  assert.equal(pt.pecas[0].marca, 'Adorn', 'marca fica como no jogo'); assert.equal(pt.pecas[0].loja, 'Suburban', 'loja fica como no jogo');
  assert.equal(pt.pecas[1].nome, 'Eris Rook 1 High', 'sem tradução, fica o original'); assert.ok(!('nomeOriginal' in pt.pecas[1]));
  assert.deepEqual(traduzirLook(pt, tr), pt, 'traduzir de novo dá o mesmo');
  assert.equal(filtrarLooks([pt], { busca: 'camiseta preta' }).length, 1, 'busca pelo nome em português');
  assert.equal(filtrarLooks([pt], { busca: 'black tee' }).length, 1, 'busca pelo nome original');
  assert.equal(filtrarLooks([pt], { busca: 'preto' }).length, 1, 'busca pela cor em português');

  const dic = JSON.parse(readFileSync(new URL('../scripts/dados/gtatown-looks-pt.json', import.meta.url), 'utf8'));
  for (const k of ['looks', 'pecas', 'cores']) for (const [en, ptTxt] of Object.entries(dic[k])) assert.ok(typeof ptTxt === 'string' && ptTxt.trim() && ptTxt !== en || ptTxt === en, `${k}: "${en}" com tradução vazia`);
  if (!temDados) return;
  const L = ler('looks.json').looks, I = ler('imagens-looks.json').imagens;
  assert.ok(L.length > 0);
  for (const l of L) {
    assert.ok(I[l.id], `${l.id}: look sem imagem autorizada`);
    assert.ok(l.nomeOriginal && l.nomeOriginal !== l.nome, `${l.id}: look sem tradução`);
    assert.deepEqual(traduzirLook(l, dic), l, `${l.id} não muda no --reprocessar`);
  }
  const lojasNosLooks = new Set(L.flatMap(l => l.pecas.flatMap(p => (p.lojas ?? []).map(s => s.nome))));
  for (const loja of ler('indice.json').lojas) assert.ok(lojasNosLooks.has(loja.nome), `${loja.nome}: loja no índice sem nenhum look`);
});
