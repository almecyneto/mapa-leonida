// Testes sem dependências (node --test): leitores do GTA Wiki e tradução das descrições.
// Rode com: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { lerMissoes, lerTrofeus, fichaDoInfobox, lerLocalMissao } from '../scripts/lib/wiki.mjs';
import { traduzirDescricao, converterOpenGta6 } from '../src/fontes/opengta6.js';

const fx = nome => readFileSync(new URL(`./fixtures/${nome}`, import.meta.url), 'utf8');

test('missões: capítulos, contatos, opcionais e secundárias', () => {
  for (const texto of [fx('wiki-missoes.txt'), fx('wiki-missoes.txt').replace(/\n/g, ' ')]) {
    const { missoes, capitulos } = lerMissoes(texto);
    const principais = missoes.filter(m => m.capitulo >= 0), secundarias = missoes.filter(m => m.capitulo < 0);
    assert.equal(principais.length, 93);
    assert.equal(secundarias.length, 71);
    assert.equal(capitulos[3], 'Tits Ass Drug Money');
    assert.deepEqual(missoes[0], { nome: 'Prologue', pagina: 'Prologue', capitulo: 0, capituloNome: 'Prologue', contato: '', opcional: false });
    const roupa = missoes.find(m => m.nome === 'If the Clothes Fit');
    assert.equal(roupa.opcional, true); assert.equal(roupa.contato, 'Andy Lee-Scott');
    assert.equal(missoes.find(m => m.nome === 'Home Sweet Home').pagina, 'Home Sweet Home (GTA VI)');
    assert.equal(missoes.find(m => m.nome === 'Bad Driver!').contato, 'Felipe');
    assert.ok(!missoes.some(m => /Wyman|Not A Mission/.test(m.nome)), 'fora das tabelas e prévias não entram');
  }
});

test('troféus: 55, graus e 1000 G', () => {
  const t = lerTrofeus(fx('wiki-trofeus.txt'));
  assert.equal(t.length, 55);
  assert.equal(t.reduce((a, x) => a + x.gamerscore, 0), 1000);
  assert.deepEqual(t.filter(x => x.grau === 'gold').map(x => x.nome), ['You Gotta Know When to Get Off', 'A Long Road']);
  assert.equal(t.find(x => x.nome === 'Trust').pagina, 'Trust (achievement)');
  assert.equal(t.find(x => x.nome === 'Dime on the Dollar').requisito, 'Earn $250,000 laundering Marked Bills through your contacts.');
});

test('ficha do veículo: só o que vale para o GTA VI', () => {
  assert.deepEqual(fichaDoInfobox(fx('wiki-zorrusso.txt')), { fabricante: 'GranForma', lugares: 2, estilo: 'roadster de 2 portas' });
  assert.deepEqual(fichaDoInfobox(fx('wiki-so-vi.txt')), { fabricante: 'Declasse', lugares: 4, estilo: 'cupê de 2 portas', era: '1970s', preco: 48500 });
  assert.deepEqual(fichaDoInfobox('sem infobox'), {});
});

test('tradução: moldes comuns e recusa quando não é seguro', () => {
  assert.equal(traduzirDescricao('A gas station in Port Gellhorn.'), 'Um posto de gasolina em Port Gellhorn.');
  assert.equal(traduzirDescricao('A Fleeca bank on SW 4th Street, Vice Beach. Teller robbery; Take value: $10,000 - $30,000'),
    'Uma agência do Fleeca em SW 4th Street, Vice Beach. Roubo no caixa. Valor do roubo: $10.000 a $30.000.');
  assert.equal(traduzirDescricao('The police department of Vice Beach.'), 'Delegacia de Vice Beach.');
  assert.equal(traduzirDescricao('A streetwear store in Stockyard with exclusive looks for Jason and Lucia.'), null);
  assert.equal(traduzirDescricao('Jimmy, drunk with a speargun, hangs out at the bar.'), null);
  const { marcadores } = converterOpenGta6([{ id: 'x1', kind: 'store', name: "Uncle Jack's Liquor", x: 600, y: 600, description: 'A liquor store in Port Gellhorn.' }]);
  assert.match(marcadores[0].description, /^Uma loja de bebidas em Port Gellhorn\. \(tradução automática\)$/);
});

import { lerPinsLeonida, lerTotalColecionavel, paraMundo } from '../scripts/lib/wiki.mjs';
import { converterPinsWiki } from '../scripts/lib/wiki-pins.mjs';

test('mapa do wiki: mesmas coordenadas do gtadb', () => {
  // Jack of Hearts: no gtadb fica em 704,8 · 670,6
  const [x, y] = paraMundo(-682, 1204);
  assert.ok(Math.abs(x - 704.8) < 1 && Math.abs(y - 670.6) < 1, `${x}, ${y}`);
});

test('mapa do wiki: pins com contexto e conversão por página', () => {
  const pins = lerPinsLeonida(fx('wiki-strangers.txt'));
  assert.equal(pins.length, 6); // 1 + 3 (efígies) + 2
  assert.equal(pins[0].linha, 'Catch a Bigger Fish');
  assert.equal(pins[1].linha, 'Search for Tree Effigies');
  const missoes = ['Catch a Bigger Fish', 'Search for Tree Effigies', 'Brother to Brother', 'Attend Eddie Acosta’s Party'].map(nome => ({ nome }));
  const veiculos = [{ id: 'v-hauler', title: 'Hauler' }];
  const { marcadores, relatorio } = converterPinsWiki([
    { titulo: 'Strangers & Freaks in GTA VI', texto: fx('wiki-strangers.txt') },
    { titulo: 'Unique Playlists', texto: fx('wiki-playlists.txt') },
    { titulo: 'Iron & Oak', texto: fx('wiki-loja.txt') },
    { titulo: 'Millport', texto: fx('wiki-cidade.txt') },
    { titulo: 'Hauler', texto: '{{LeonidaDayMap|x:-1000, y:1000}}' },
    { titulo: 'Some Random Page', texto: '{{LeonidaDayMap|x:0, y:0}}' },
  ], { missoes, veiculos });
  // 3.23 (zero spoiler): a página de missões (Strangers & Freaks) não vira pin nenhum, nem "outro"
  assert.ok(!marcadores.some(m => m.subcategory === 'secundaria' || m.id.startsWith('ms-')), 'missão não vira pin');
  assert.ok(!marcadores.some(m => /Effigies|Bigger Fish|Brother to Brother|Eddie Acosta/.test(m.title)), 'nada com nome de missão');
  assert.equal(relatorio.ignoradas['Strangers & Freaks in GTA VI'], 6, 'os 6 pins da página de missões ficam de fora (e vão para o relatório)');
  assert.equal(marcadores.filter(m => m.subcategory === 'playlist').length, 2);
  assert.match(marcadores.find(m => m.subcategory === 'playlist').title, /^Pôster de playlist \(The Sniper of La Perle\): Aunt Zola’s Soul Food - La Perle$/);
  assert.equal(marcadores.find(m => m.subcategory === 'loja-armas').title, 'Iron & Oak');
  assert.equal(marcadores.find(m => m.subcategory === 'spawn').title, 'Onde achar: Hauler');
  assert.ok(!marcadores.some(m => /Millport/.test(m.title)), 'polígono de cidade fica de fora');
  // 3.20: página sem regra vai para o relatório (para virar regra); 3.25: mas não entra no mapa ("Outros pontos" saiu)
  assert.equal(relatorio.semRegra['Some Random Page'], 1, 'página sem regra vai para o relatório');
  assert.ok(!marcadores.some(m => m.subcategory === 'outro'), '3.25: "Outros pontos das bases" saiu do mapa');
  assert.equal(relatorio.limpeza, 1);
  // 3.20.1: regras novas para páginas que apareceram no wiki
  const r2 = converterPinsWiki([
    { titulo: 'Gyms in GTA VI', texto: '== Zenith ==\n=== Locations ===\n{{LeonidaDayMap|x:1000, y:-1000, title:Zenith}}\n== Ajax Gym ==\n=== Locations ===\n{{LeonidaDayMap|x:1400, y:-900, title:Ajax Gym}}' },
    { titulo: "Gellhorn's Missing Tourists", texto: '== Second Body ==\n=== Locations ===\n{{LeonidaDayMap|x:-3000, y:3000, title:Second Body}}' },
    { titulo: 'Ilayda', texto: '== Ilayda ==\n=== Locations ===\n{{LeonidaDayMap|x:500, y:500}}' },
  ]);
  assert.deepEqual(r2.marcadores.filter(m => m.subcategory === 'academia').map(m => m.title), ['Zenith', 'Ajax Gym'], 'academias do wiki viram Academias, com o nome');
  const corpo = r2.marcadores.find(m => m.subcategory === 'desaparecidos');
  assert.deepEqual([corpo.title, corpo.id], ['Turistas desaparecidos: 2º corpo', 'gw-turistas-desaparecidos-2'], 'turistas desaparecidos têm camada própria, em ordem');
  assert.deepEqual(Object.keys(r2.relatorio.semRegra), ['Ilayda'], 'página sem regra: no relatório, fora do mapa');
  assert.ok(!r2.marcadores.some(m => m.title === 'Ilayda'));
  assert.equal(relatorio.ignoradas['Some Random Page'], undefined);
  assert.ok(marcadores.every(m => m.fonteUrl.startsWith('https://gta.wiki/w/') && m.tags.includes('gtawiki')));
});

test('totais dos colecionáveis do wiki', () => {
  const flam = "{{Infobox gameplay\n|style = VI\n|games = {{Games|VI=y}}\n|total = 125\n}}\n'''Cocaine Flamingos''' are collectibles that can be destroyed, and 100 of the 125 cocaine flamingos must be destroyed for [[100% Completion in GTA VI|100% Completion]].";
  assert.deepEqual(lerTotalColecionavel(flam), { total: 125, para100: 100 });
  const pl = "{{Infobox gameplay\n|games = {{Games|VI=y}}\n|total = 2\n}}\nThere are 2 Unique Playlists around the [[State of Leonida]], and a total of 5 collectibles have to be found to obtain them.";
  assert.deepEqual(lerTotalColecionavel(pl), { total: 2, itens: 5 });
  assert.equal(lerTotalColecionavel("{{Infobox gameplay\n|games = {{Games|V=y}}\n|total = 50\n}}"), null, 'só GTA VI');
});

test('conversor: nome manda mais que o tipo; tipo novo vai para o relatório; limpeza (3.25, revista na 3.28)', () => {
  const { marcadores, relatorio } = converterOpenGta6([
    { id: 'a', kind: 'package', name: 'Cocaine Flamingo', x: 600, y: 600 },
    { id: 'b', kind: 'card', name: 'Collectible card', x: 600, y: 600 },
    { id: 'c', kind: 'kenton', name: 'Kenton set', x: 600, y: 600 },
    { id: 'd', kind: 'tipo-novo', name: 'Algo', x: 600, y: 600 },
    { id: 'shipwreck-001', kind: 'other', type: 'Shipwreck', name: 'Urca de Santa Sierra', x: 600, y: 600 },
    { id: 'clothing-pickups-001', kind: 'other', type: 'Clothing Pickups', name: 'Surgical Mask', x: 600, y: 600 },
    { id: 'parking-001', kind: 'other', type: 'Parking Garage', name: 'VCIA Parking Garage', x: 600, y: 600 },
    { id: 'bus-stop-001', kind: 'transport', type: 'Bus stop', name: 'Bus Stop', x: 600, y: 600 },
  ]);
  assert.deepEqual(marcadores.map(m => m.subcategory), ['flamingo', 'carta-outras', 'tesouro', 'naufragio', 'peca', 'onibus'], 'naufrágio e roupa para pegar têm camada; ponto de ônibus voltou (3.28); estacionamento e tipo novo saem');
  assert.equal(relatorio.ignorados['tipo-novo'], 1, 'tipo novo continua no relatório, para virar regra');
  assert.equal(relatorio.ignorados['other · Parking Garage'], undefined, 'estacionamento tem regra (sair), não é tipo novo');
  assert.equal(relatorio.limpeza, 2);
});

test('tradução pelo dicionário: nomes e frases, original guardado para a busca', () => {
  const traducoes = {
    nomes: { 'Swamp Monster': 'Monstro do pântano' },
    frases: { 'On the sofa by the B.A.M.': 'No sofá perto da bandeira do B.A.M.', 'flag.': '', 'It eats a deer;': 'Ele come um cervo;', 'if you follow it, you pass out.': 'se você seguir, você desmaia.' },
  };
  const { marcadores, relatorio } = converterOpenGta6([
    { id: 'random-event-1', kind: 'event', type: 'Random event', name: 'Swamp Monster', description: 'It eats a deer; if you follow it, you pass out.', x: 600, y: 600 },
    { id: 'b', kind: 'package', name: 'Weed', description: 'On the sofa by the B.A.M. flag.', x: 600, y: 600 },
    { id: 'c', kind: 'package', name: 'Weed', description: 'A sentence nobody translated.', x: 600, y: 600 },
    { id: 'd', kind: 'card', type: 'Delights card', name: 'Delights card: Jason (Standard)', x: 600, y: 600 },
    { id: 'e', kind: 'hoop', name: 'Hoop 33 - Vice-Dale County', x: 600, y: 600 },
  ], { traducoes });
  assert.equal(marcadores[0].title, 'Monstro do pântano');
  assert.equal(marcadores[0].tituloOriginal, 'Swamp Monster');
  assert.equal(marcadores[0].description, 'Ele come um cervo; se você seguir, você desmaia.');
  assert.equal(marcadores[1].description, 'No sofá perto da bandeira do B.A.M.', 'frase vazia = juntada na anterior');
  assert.match(marcadores[2].description, /em inglês/, 'frase fora do dicionário: fica o original, avisado');
  assert.equal(marcadores[3].title, 'Carta Delights: Jason (comum)');
  assert.equal(marcadores[4].title, 'Cesta 33 - Vice-Dale County');
  assert.equal(marcadores[1].tituloOriginal, undefined, 'nome que não mudou não repete');
  assert.deepEqual(relatorio.traduzidos, { nomes: 1, descricoes: 2, descricoesEmIngles: 1 });
});

test('dicionário publicado: JSON válido, sem nome vazio', () => {
  const d = JSON.parse(readFileSync(new URL('../public/data/traducoes/opengta6-pt.json', import.meta.url), 'utf8'));
  assert.ok(Object.keys(d.frases).length > 3000 && Object.keys(d.nomes).length > 1000);
  for (const [en, pt] of Object.entries(d.frases)) assert.equal(typeof pt, 'string', en);
  assert.ok(!Object.values(d.nomes).some(v => !v.trim()), 'nome traduzido nunca vazio');
});

test('pins do wiki: etapas do Portal do Universo 3D viram easter eggs numerados', () => {
  const texto = `==Description==\n===Key Lento Radio Tower===\n{{LeonidaDayMap|x:-200, y:-3000|width=300}}\n====Substation Locations====\n{| class="wikitable"\n|-\n|1\n|L\n|{{LeonidaDayMap|x:-900, y:1300}}\n|-\n|2\n|iF\n|{{LeonidaDayMap|x:-500, y:900}}\n|}`;
  const { marcadores, relatorio } = converterPinsWiki([{ titulo: '3D Universe Portal', texto }, { titulo: 'Delmar', texto: '{{LeonidaDayMap|x:-1500, y:600}}' }]);
  assert.deepEqual(marcadores.map(m => [m.subcategory, m.title]), [
    ['easter', 'Portal do Universo 3D: Key Lento Radio Tower'],
    ['easter', 'Portal do Universo 3D: subestação 1'],
    ['easter', 'Portal do Universo 3D: subestação 2'],
    ['atracao', 'Navio Delmar'],
  ]);
  assert.deepEqual(relatorio.ignoradas, {});
});

test('mescla das fontes não engole itens diferentes da mesma base no mesmo lugar', () => {
  const src = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  assert.match(src, /absorveu\.get\(i\)\?\.has\(info\.id\)/, 'um ponto absorve no máximo um ponto de cada base');
});

test('lugares com nome: repetidos e só genéricos ficam de fora; resto vira pin com a inspiração real', () => {
  const locais = [{ id: 'bar-1', kind: 'food', type: 'Bar', name: 'The Rusty Anchor', x: 400, y: 400 }];
  const lugares = [
    { id: 'L1', kind: 'hotel', name: 'Vice Regal', x: 410, y: 410, area: 'Washington Beach', real_life: 'The Ritz-Carlton Bal Harbour' },
    { id: 'L2', kind: 'food', name: 'The Rusty Anchor', x: 400.3, y: 400.2 },
    { id: 'L3', kind: 'building', name: 'Bridge', x: 420, y: 420 },
    { id: 'L4', kind: 'building', name: 'Tola Bay', x: 430, y: 430 },
    { id: 'L5', kind: 'fence', name: 'Watkins Auto Parts', x: 440, y: 440, same_as: 'fence-007' },
  ];
  const { marcadores, relatorio } = converterOpenGta6(locais, { lugares });
  const lg = marcadores.filter(m => m.tags.includes('lugar'));
  // 3.25: prédio sem nada para fazer ("Vice Regal", um hotel) sai do mapa; o lugar natural fica
  assert.deepEqual(lg.map(m => [m.title, m.subcategory]), [['Tola Bay', 'natural']]);
  assert.ok(relatorio.limpeza >= 1);
  assert.deepEqual([relatorio.lugares.repetidos, relatorio.lugares.genericos], [2, 1]);
});

test('reclassificação pela fonte: estilo das lojas de roupa, Pay \'n\' Spray, provas e outdoors', () => {
  const { marcadores } = converterOpenGta6([
    { id: 'clothing-034', kind: 'shop', type: 'Clothes shop', name: 'Ferruccio Tucci - Capri', description: 'Fashion store. Style: Formal.', x: 600, y: 600 },
    { id: 'clothing-066', kind: 'shop', type: 'Clothes shop', name: 'Nifty Threads Island Wear', description: 'Thrift store. Style: Thrift.', x: 600, y: 600 },
    { id: 'clothing-071', kind: 'shop', type: 'Clothes shop', name: 'Scuba Gear', x: 600, y: 600 },
    { id: 'fence-010', kind: 'fence', type: 'Pay n Spray', name: "Pay 'n' Spray - Hamlet", x: 600, y: 600 },
    { id: 'race-020', kind: 'race', type: 'Race', name: 'Boone Speedway - Speedway Trial', x: 600, y: 600 },
    { id: 'waink-1', kind: 'waink', type: 'WAiNK curiosity', name: "Pee Wee's Billboard (Vice-Dale)", x: 600, y: 600 },
  ]);
  assert.deepEqual(marcadores.map(m => m.subcategory), ['social', 'brecho', 'peca', 'repintura', 'contra', 'placa']);
});

test('local das missões no wiki: infobox (com "(start)"), {{Location}} e frase de abertura', () => {
  const ib = loc => `{{Infobox gameplay\n|style = VI\n|location = ${loc}\n|fail = \n}}\n`;
  assert.deepEqual(lerLocalMissao(ib('[[Gambit Bay]], [[Mariana County]]')), ['Gambit Bay', 'Mariana County']);
  assert.deepEqual(lerLocalMissao(ib("*[[Jason's House]], [[Key Lento]] {{Small|(start)}}\n*[[Grassrivers Visitor Center|Visitor Center]], [[Grassrivers]]")), ["Jason's House", 'Key Lento']);
  assert.deepEqual(lerLocalMissao(ib("*[[Starlet Motel]], [[Kelly County]]\n*[[Hank's Waffles]] {{Small|(start)}}")), ["Hank's Waffles"]);
  assert.deepEqual(lerLocalMissao(ib('[[Hamlet Correctional Facility]], {{Location|vi-hamlet|2}}')), ['Hamlet Correctional Facility', 'Hamlet']);
  assert.deepEqual(lerLocalMissao(ib('[[Island Dreams (business)|Island Dreams]], [[Key Lento]]')), ['Island Dreams', 'Key Lento']);
  assert.deepEqual(lerLocalMissao(ib('') + "'''Pipework''' is a mission in {{VI}}, given to [[Jason Duval]] by [[Brian Heder]]. It begins once Jason arrives at [[Mandy|Mandy's]] house."), ["Mandy's house"]);
  assert.deepEqual(lerLocalMissao(ib('') + "'''Prologue''' is the first mission in {{VI}}, involving [[Jason Duval]] and [[Lucia Caminos]]."), []);
});

test('zero spoiler (3.23): nada da história no app, nos dados e no robô', async () => {
  const src = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  assert.doesNotMatch(src, /function pinsDeMissao|SpoilerCtx|MISSOES|CAPITULOS_WIKI|cat\('historia'/, 'sem missões, capítulos e modo sem spoiler no app');
  assert.match(src, /const lista: unknown\[\] = opcoes\.jaSemHistoria \? raw : semHistoria\(raw as unknown\[\]\)/, 'toda base passa pelo filtro ao entrar no app (menos a que o robô já filtrou)');
  assert.match(readFileSync(new URL('../scripts/importar-fontes.mjs', import.meta.url), 'utf8'), /semHistoria: 1, padrao/, 'o robô marca a base filtrada');
  const wb = readFileSync(new URL('../src/wiki-base.ts', import.meta.url), 'utf8');
  assert.doesNotMatch(wb, /MISSOES|CAPITULOS_WIKI|Complete Chapter|final mission/, 'o arquivo do wiki não traz missões nem troféus da história');
  const { tirarHistoria, semHistoriaMarcador, trofeuDaHistoria, compilarNomes, avisoDeProgresso } = await import('../src/fontes/sem-historia.js');
  // frase, trecho e parêntese
  assert.equal(tirarHistoria('Contêiner SCOOP. Precisa do cortador (Capítulo 3).'), 'Contêiner SCOOP. Precisa do cortador.');
  assert.equal(tirarHistoria('Depois do Capítulo 1, embaixo da escada: a cobra Dolores com os ovos.'), 'Embaixo da escada: a cobra Dolores com os ovos.');
  assert.equal(tirarHistoria('Brian paga por narcóticos; Liberado: Capítulo 1; Joias: baixo'), 'Brian paga por narcóticos; Joias: baixo');
  assert.equal(tirarHistoria('Arma única, perto do lago. Recompensa da missão do Kirk.'), 'Arma única, perto do lago.');
  assert.equal(tirarHistoria('Na frente do Isla Tropical do Brian há um Twinstripe Vigero.'), 'Na frente do Isla Tropical do Brian há um Twinstripe Vigero.', 'texto revisado: personagem sem história fica');
  // texto da fonte ainda em inglês: sem revisão, frase com personagem da história também sai
  assert.equal(tirarHistoria('After his death, in the office desk. (texto da fonte, em inglês)'), 'In the office desk. (texto da fonte, em inglês)');
  assert.equal(tirarHistoria('Unique pistol in a garage. The garage only opens after you finish the main story. (texto da fonte, em inglês)'), 'Unique pistol in a garage. (texto da fonte, em inglês)');
  assert.equal(tirarHistoria("Right behind Brian's lockup. Contents are random. (texto da fonte, em inglês)"), 'Contents are random. (texto da fonte, em inglês)');
  // nome de missão sem a palavra "missão" (só o robô conhece os nomes); nome de lugar não entra
  const re = compilarNomes(['Hey Arnold', 'Ocean Beach', 'Sunset'], ['Ocean Beach']);
  assert.equal(tirarHistoria('A casa de Brian e Lori. Como aparece no fim de Hey Arnold.', re), 'A casa de Brian e Lori.');
  assert.equal(tirarHistoria('Bar em Ocean Beach.', re), 'Bar em Ocean Beach.', 'Ocean Beach é bairro: fica');
  assert.equal(tirarHistoria('Como no fim de Hey Arnold. Fica em Key Lento.', compilarNomes(['Hey Arnold!'])), 'Fica em Key Lento.', 'pontuação do fim do nome não atrapalha');
  // aviso neutro
  assert.equal(avisoDeProgresso('na mesa, só no Capítulo 1'), 'Some com o avanço do jogo: pegue cedo.');
  assert.equal(avisoDeProgresso('Liberado no capítulo final.'), 'Só aparece com o avanço do jogo.');
  // ponto inteiro
  assert.equal(semHistoriaMarcador({ id: 'ms-x', subcategory: 'secundaria', title: 'Missão', description: '' }), null, 'missão sai inteira');
  const ev = semHistoriaMarcador({ id: 'og-y', subcategory: 'evento', title: 'Cartazes (missão secundária)', description: 'No Capítulo 2, alguém mexe na caçamba.', tags: ['historia', 'noite'],
    ficha: { gatilho: 'Durante o capítulo 2' }, guia: { prerequisitos: { missao: 'Durante o capítulo 2', horario: 'À noite' }, etapas: ['Vá até o ponto.'] } });
  assert.equal(ev.title, 'Cartazes');
  assert.equal(ev.description, 'Alguém mexe na caçamba.');
  assert.deepEqual(ev.tags, ['noite']);
  assert.equal(ev.ficha.gatilho, undefined);
  assert.deepEqual(ev.guia.prerequisitos, { horario: 'À noite' });
  // troféus da história
  assert.deepEqual(['Complete Chapter 2.', 'Complete Gone Fishing.', 'Complete the final mission for Andy.', 'Complete The Cartel Heist.', 'Complete 250 Stunts.', 'Complete an arcade game.', 'Try each type of activity once.'].map(trofeuDaHistoria),
    [true, true, true, true, false, false, false]);
  // revisados à mão: cada id existe na base e o texto revisado não tem história
  const { TEXTOS_SEM_HISTORIA } = await import('../src/dados/sem-historia.js');
  const { RE_HISTORIA } = await import('../src/fontes/sem-historia.js');
  for (const [id, r] of Object.entries(TEXTOS_SEM_HISTORIA)) {
    assert.match(id, /^og-/);
    for (const [k, v] of Object.entries(r)) if (k !== 'aviso') assert.doesNotMatch(JSON.stringify(v), RE_HISTORIA, `${id}.${k}`);
  }
});

test('tudo que abre leva ao mapa: peixes nos pontos de pesca, veículo vai aos pins ou a onde costuma aparecer', () => {
  const src = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  assert.match(src, /list = \[\.\.\.list, \.\.\.pinsDePeixe\(list\)\]/);
  assert.match(src, /\^hotspot\\s\*-\\s\*\(\.\+\)\$/);
  assert.match(src, /export function ondeProcurar/);
  assert.match(src, /export function alvosNoMapa/);
  assert.match(src, /const alvo = fly \? alvosNoMapa\(m\) : \[\]/);
  // itens numerados sem posição: só contador, nenhuma lista de botões que abre ficha sem mapa
  const ini = src.indexOf('function PendentesNumerados('), contador = src.slice(ini, src.indexOf('\n}\n', ini));
  assert.doesNotMatch(contador, /onOpen/);
  assert.match(contador, /ainda sem local/);
});

test('fichas pela descrição: o que a loja vende, estilo, segurança, gangue e os bichos de cada área de caça', () => {
  const { marcadores } = converterOpenGta6([
    { id: 'c1', kind: 'shop', type: 'Shoe shop', name: 'Callus - Capri', x: 295, y: 501, description: 'High-end shoe store specializing in dress shoes, boots, and sandals.' },
    { id: 't1', kind: 'shop', type: 'Tattoo parlour', name: 'Dominion Ink', x: 487, y: 521, description: 'Tattoo parlor known for designs inspired by Japanese animation, also offering facial jewelry.; Style: Anime' },
    { id: 'g1', kind: 'gang', type: 'Gang operation', name: 'Fishing Shacks', x: 300, y: 300, description: 'The Kingfishers traffic cocaine here.; Gang: Kingfishers; Security: High; Take value: $4,000 - $16,000' },
    { id: 'b1', kind: 'bank', type: 'Bank', name: 'Fleeca - Ocean Beach', x: 560, y: 520, description: 'Large bank with marked bills on site. A viable robbery target now that you have a dye pack jammer.; Robbery: Vault; Take value: $75,000 - $135,000' },
    { id: 'h1', kind: 'hunting', type: 'Hunting', name: 'Gellhorn Hunting Spot', x: 333, y: 461, description: 'A hunting magazine marks this as a good spot for wild boars, wild white turkeys, Leonida panthers and black foxes. Recommended weapon: Shrewsbury SM-69 rifle.' },
    { id: 'h2', kind: 'hunting', type: 'Hunting', name: 'Unique Rabbit (soot-spotted cottontail)', x: 340, y: 470, description: '' },
  ]);
  const por = id => marcadores.find(m => m.id.endsWith(id));
  assert.deepEqual(por('c1').ficha.destaques, ['sapatos sociais', 'botas', 'sandálias']);
  assert.equal(por('c1').ficha.faixa, 'Luxo');
  assert.equal(por('t1').ficha.estilo, 'Anime');
  assert.ok(por('t1').ficha.destaques.includes('joias faciais (piercing)'));
  assert.deepEqual([por('g1').ficha.gangue, por('g1').ficha.nivel, por('g1').ficha.ganho], ['Kingfishers', 'Alta', '$4.000 a $16.000']);
  assert.equal(por('b1').ficha.tipo, 'Cofre-forte');
  assert.equal(por('b1').ficha.procurado, undefined, 'nível de procurado não está na fonte: não inventa');
  assert.equal(por('h1').subcategory, 'caca-local');
  assert.deepEqual(por('h1').ficha.animais, ['Javali', 'Peru-branco selvagem', 'Pantera de Leonida', 'Raposa-negra']);
  assert.equal(por('h1').ficha.arma, 'Rifle Shrewsbury SM-69');
  assert.equal(por('h2').subcategory, 'caca', '"soot-spotted" não é "spot": o coelho único é um animal, não uma área');
});

test('rota de coleta: vizinho mais próximo + 2-opt não fica mais longa que a ordem ingênua; direção pelo norte do mapa', async () => {
  const src = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const ini = src.indexOf('const dist = (a: Coords'), fim = src.indexOf('/* Comparar com amigo');
  const ts = await import('typescript').catch(() => import('/opt/npm-tools/node_modules/typescript/lib/typescript.js')).catch(() => null);
  if (!ts) return; // sem o TypeScript à mão, o teste do app no navegador cobre a rota
  const js = ts.default.transpileModule(src.slice(ini, fim).replace(/export /g, ''), { compilerOptions: { target: 99 } }).outputText;
  const { calcularRota, tamanhoRota, direcao } = new Function(`${js}; return { calcularRota, tamanhoRota, direcao };`)();
  let s = 7; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647) * 600;
  const pins = Array.from({ length: 40 }, (_, i) => ({ id: `p${i}`, coordinates: [Math.round(r()), Math.round(r())] }));
  const rota = calcularRota([300, 300], pins, 25);
  assert.equal(rota.length, 25);
  assert.equal(new Set(rota.map(p => p.id)).size, 25);
  const ingenua = pins.map(p => ({ p, d: Math.hypot(p.coordinates[0] - 300, p.coordinates[1] - 300) })).sort((a, b) => a.d - b.d).slice(0, 25).map(x => x.p);
  assert.ok(tamanhoRota([300, 300], rota) <= tamanhoRota([300, 300], ingenua));
  assert.equal(direcao([100, 100], [100, 50]), 'norte');
  assert.equal(direcao([100, 100], [150, 150]), 'sudeste');
});

test('camadas: o mapa abre limpo; "Só os importantes" liga a lista certa; Platina saiu das abas', () => {
  const src = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  assert.match(src, /export const IMPORTANTES: SubcategoryId\[\] = \[/);
  // 3.25 (menos é mais): só o que dá dinheiro, conta para os 100% ou todo mundo procura primeiro
  const imp = src.slice(src.indexOf('export const IMPORTANTES'), src.indexOf('];', src.indexOf('export const IMPORTANTES')));
  for (const s of ['agencia', 'banco-grande', 'agiota', 'gangue', 'cofre', 'relogio', 'meteorito', 'easter', 'arma-unica', 'tesouro'])
    assert.ok(new RegExp(`'${s}'`).test(imp), s);
  for (const s of ['evento', 'caca', 'especial', 'tatuagem', 'curiosidade', 'caixa'])
    assert.ok(!new RegExp(`'${s}'`).test(imp), `${s} tem chip próprio e não abre junto`);
  assert.match(src, /const PADRAO_CAMADAS = 3;/);
  assert.match(src, /useState<Set<SubcategoryId>>\(\(\) => new Set\(ALL_SUBS\)\)/, 'todas as camadas começam escondidas');
  assert.match(src, /const mostrarImportantes = \(\) => \{ setHiddenSubs\(new Set\(OCULTAS_PADRAO\)\)/);
  assert.match(src, /const STORAGE_KEY = 'gta6-leonida-mapa:v1';/, 'a chave do progresso salvo não muda');
  assert.doesNotMatch(src, /\{ id: 'platina', label: 'Platina' \}/);
});

test('continuar de onde parei: lê a última escolha (3.0) ou as camadas ligadas de um save da 2.x', async () => {
  const src = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const ini = src.indexOf('export function selecaoSalva'), fim = src.indexOf('\n}\n', ini) + 2;
  const ts = await import('typescript').catch(() => import('/opt/npm-tools/node_modules/typescript/lib/typescript.js')).catch(() => null);
  if (!ts) return;
  const js = ts.default.transpileModule(src.slice(ini, fim).replace('export ', ''), { compilerOptions: { target: 99 } }).outputText;
  const SUB = { a: {}, b: {}, c: {} }, ALL_SUBS = ['a', 'b', 'c'];
  const selecaoSalva = new Function('SUB', 'ALL_SUBS', `${js}; return selecaoSalva;`)(SUB, ALL_SUBS);
  assert.deepEqual(selecaoSalva({ ultimaSelecao: ['b', 'x'] }), ['b'], 'camada que não existe mais é ignorada');
  assert.equal(selecaoSalva({}), null, 'primeira visita: nada para continuar');
  assert.deepEqual(selecaoSalva({ padrao: 2, hiddenSubs: ['a'], knownSubs: ['a', 'b'] }), ['b'], 'save 2.x: a camada nova (c) não conta');
  assert.equal(selecaoSalva({ padrao: 2, hiddenSubs: ['a', 'b', 'c'], knownSubs: ['a', 'b', 'c'] }), null);
});

test('tipos de pin: cada camada e cada chip da barra de filtros têm um desenho próprio; legenda só com desenhos que existem', () => {
  const tp = readFileSync(new URL('../src/dados/tipos-de-pin.tsx', import.meta.url), 'utf8');
  const tipos = [...tp.slice(tp.indexOf('export type TipoIcone'), tp.indexOf(';', tp.indexOf('export type TipoIcone'))).matchAll(/'([a-z-]+)'/g)].map(m => m[1]);
  const icones = tp.slice(tp.indexOf('export const ICONES'), tp.indexOf('\n};', tp.indexOf('export const ICONES')));
  for (const t of tipos) assert.ok(new RegExp(`\\n  '?${t}'?: <`).test(icones), `desenho de ${t}`);
  assert.ok(tipos.includes('carro-luxo') && tipos.includes('carro'), 'carro de luxo e carro comum são desenhos diferentes');
  const usados = (trecho) => [...trecho.matchAll(/:\s*'([a-z-]+)'/g)].map(m => m[1]);
  const camadas = tp.slice(tp.indexOf('export const ICONE_DA_CAMADA'), tp.indexOf('};', tp.indexOf('export const ICONE_DA_CAMADA')));
  for (const t of usados(camadas)) assert.ok(tipos.includes(t), `camada usa ${t}`);
  const legenda = tp.slice(tp.indexOf('export const LEGENDA'), tp.indexOf('];', tp.indexOf('export const LEGENDA')));
  for (const m of legenda.matchAll(/\['([a-z-]+)', '/g)) assert.ok(tipos.includes(m[1]), `legenda usa ${m[1]}`);
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const grupos = app.slice(app.indexOf('export const GRUPOS_FILTRO'), app.indexOf('];', app.indexOf('export const GRUPOS_MAIS')));
  // 3.26: 17 tipos em 6 famílias (Colecionáveis em 5 tipos; oficinas em Veículos); o transporte fica no "Mais"
  for (const id of ['locais', 'carros', 'reliquias', 'cartas', 'midia', 'exploracao', 'turismo', 'eventos', 'easter', 'atividades', 'roubos', 'cofres', 'armas', 'animais', 'estilo', 'servicos', 'comida', 'oficinas', 'transporte'])
    assert.match(grupos, new RegExp(`id: '${id}'`), id);
  for (const id of ['relogios', 'meteoritos', 'manobras', 'missoes', 'ilegais', 'waink', 'lugares', 'colecao'])
    assert.doesNotMatch(grupos, new RegExp(`id: '${id}'`), `${id} saiu`);
  assert.equal([...app.slice(app.indexOf('export const GRUPOS_FILTRO'), app.indexOf('];', app.indexOf('export const GRUPOS_FILTRO'))).matchAll(/\{ id: '/g)].length, 18, 'dezoito grupos (3.28: Comer e beber voltou)');
  for (const m of grupos.matchAll(/familia: '([a-z]+)'/g)) assert.ok(['grana', 'colecao', 'veiculos', 'misterios', 'atividades', 'lugares'].includes(m[1]), `família ${m[1]}`);
  for (const m of grupos.matchAll(/tipo: '([a-z-]+)'/g)) assert.ok(tipos.includes(m[1]), `chip usa ${m[1]}`);
});

test('barra de filtros: toda camada está em algum chip (ou no "Mais"), e nenhuma em dois', () => {
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const grupos = app.slice(app.indexOf('export const GRUPOS_FILTRO'), app.indexOf('];', app.indexOf('export const GRUPOS_MAIS')));
  const viaCategoria = new Set([...grupos.matchAll(/subsDe\(\[([^\]]*)\]/g)].flatMap(m => [...m[1].matchAll(/'([a-z-]+)'/g)].map(x => x[1])));
  const literais = [...grupos.replace(/subsDe\(\[[^\]]*\](, \[[^\]]*\])?\)/g, '').replace(/(id|tipo|label|cor|familia): '[^']*'/g, '').matchAll(/'([a-z0-9-]+)'/g)].map(m => m[1]);
  const cats = app.slice(app.indexOf('export const CATEGORIES'), app.indexOf('\n];', app.indexOf('export const CATEGORIES')));
  const blocos = cats.split(/\n  cat\(/).slice(1);
  assert.ok(blocos.length > 20);
  for (const b of blocos) {
    const id = b.match(/^'([a-z-]+)'/)[1];
    if (id === 'cem' || viaCategoria.has(id)) continue;
    for (const m of b.matchAll(/\['([a-z0-9-]+)', '/g)) assert.ok(literais.includes(m[1]), `camada ${m[1]} (${id}) sem chip`);
  }
  for (const m of grupos.matchAll(/subsDe\(\[[^\]]*\], \[([^\]]*)\]\)/g)) for (const x of m[1].matchAll(/'([a-z0-9-]+)'/g)) assert.ok(literais.includes(x[1]), `${x[1]} tirada de um grupo e sem outro`);
  const contagem = {}; literais.forEach(x => { contagem[x] = (contagem[x] ?? 0) + 1; });
  assert.deepEqual(Object.entries(contagem).filter(([, n]) => n > 1), [], 'camada em dois grupos');
});

test('guias revisados à mão: cada um aponta para um pin que existe e só usa campos do esquema', async () => {
  const { GUIAS_CURADAS } = await import('../src/dados/guias-curadas.js');
  const ids = Object.keys(GUIAS_CURADAS);
  assert.ok(ids.length >= 50);
  const CAMPOS = new Set(['tipoAtivacao', 'prerequisitos', 'etapas', 'recompensaOuReferencia', 'alertas', 'dicas', 'cadeia', 'ligados', 'faltaSaber', 'repete', 'temas', 'naFoto', 'contexto', 'acesso', 'adulto']);
  for (const [id, g] of Object.entries(GUIAS_CURADAS)) {
    assert.match(id, /^og-(easter-egg|random-event|hidden-package|vehicle-spawn|standout-vehicle|vehicle-request|wyman-car)-\d+$/, id);
    for (const k of Object.keys(g)) assert.ok(CAMPOS.has(k), `${id}: campo ${k}`);
    if (g.etapas) assert.ok(g.etapas.length >= 1 && g.etapas.every(e => typeof e === 'string' && e.length > 3), `${id}: etapas`);
  }
  let pins = null;
  try { pins = JSON.parse(readFileSync(new URL('../public/data/fontes/opengta6.json', import.meta.url), 'utf8')); } catch { /* sem o arquivo gerado: só confere o formato */ }
  if (pins) {
    const todos = new Map((Array.isArray(pins) ? pins : pins.marcadores).map(m => [m.id, m]));
    for (const id of ids) assert.ok(todos.has(id), `pin ${id}`);
    for (const id of ids) assert.equal(todos.get(id).guia?.curado, true, `${id} mesclado`);
  }
});

test('guia de interação: tipo de ativação, horário, dinheiro e passos saem do texto da fonte', async () => {
  const gs = await import('../src/fontes/guias.js');
  assert.equal(gs.horarioDe('At midnight, drink with the bikers').texto, 'à meia-noite');
  assert.equal(gs.horarioDe('Drive here around 3 am: fog covers').texto, 'por volta das 3h da madrugada');
  assert.equal(gs.horarioDe('At night (around 9:40 pm) the street goes foggy').texto, 'por volta das 21h40');
  assert.equal(gs.horarioDe('Around 19:00 you hear shouts').texto, 'por volta das 19h');
  assert.equal(gs.horarioDe('then dive there at 1:30 AM').texto, 'à 1h30 da madrugada');
  assert.equal(gs.horarioDe('robbing the liquor store late at night').texto, 'tarde da noite');
  assert.equal(gs.horarioDe('A nightclub on the beach'), null);
  assert.equal(gs.climaDe('fog covers this short stretch of road'), '', 'neblina como efeito não é condição');
  assert.equal(gs.climaDe('Only when it rains, a frog choir sings'), 'com chuva');
  assert.deepEqual(gs.dinheiroDe('bad advice for $1, good advice for $5, your future for $1,000'), { ganho: 0, custo: 1000 });
  assert.deepEqual(gs.dinheiroDe('help push it out for $200'), { ganho: 200, custo: 0 });
  assert.deepEqual(gs.dinheiroDe('a man asks you for $2,000'), { ganho: 0, custo: 2000 });
  assert.deepEqual(gs.dinheiroDe('roughly $1.8k in drugs'), { ganho: 1800, custo: 0 });
  // 3.23 (zero spoiler): missão e capítulo não viram requisito
  assert.equal(gs.missaoDe('After completing the chapter 2 mission "Slam Dunk" and gain'), '');
  assert.equal(gs.missaoDe('During Chapter 2, a dumpster diver'), '');
  assert.ok(gs.ehImperativo('Ajude a empurrar a van para fora da lama.'));
  assert.ok(gs.ehImperativo('Com a faca, suba ao topo do farol'));
  assert.ok(!gs.ehImperativo('Dois homens estão com a van atolada.'));
  assert.ok(!gs.ehImperativo('De noite, a rua fica vazia.'), '"de" sem acento não é o verbo "dê"');
  const frases = {
    'Two men are stuck with their van in the mud: help push it out for $200.': 'Dois homens estão com a van atolada: ajude a empurrar e ganhe $200.',
    'A warehouse full of sex dolls.': 'Um armazém cheio de bonecas sexuais.',
    'Go to the roof at night and sit on the chair: after a few seconds you see the spaceship.': 'Vá ao telhado à noite e sente na cadeira: depois de alguns segundos você vê a nave espacial.',
    'Plane crashed with a shipment of drugs > Collect it > Kill the NPCs > Watch out, cops are coming > Sell the drugs': 'Avião caiu com um carregamento de drogas > pegue a carga > mate os NPCs > cuidado, a polícia está chegando > venda as drogas',
    'Read the clues on the wall to find the code.': 'Leia as pistas na parede para achar o código.',
    'Break the block to unlock the hats.': 'Quebre o bloco para liberar os chapéus.',
  };
  const g = (name, description, sub = 'evento', area) => gs.guiaDe({ name, description, area }, sub, { frases });
  const van = g('Van Stuck in the Mud', 'Two men are stuck with their van in the mud: help push it out for $200.', 'evento', 'Hamlet');
  assert.equal(van.tipoAtivacao, 'encontro');
  assert.deepEqual(van.etapas, ['Vá até o ponto marcado no mapa, em Hamlet.', 'Procure a cena: dois homens estão com a van atolada.', 'Ajude a empurrar.']);
  assert.equal(van.recompensaOuReferencia.dinheiro, 200);
  assert.ok(van.faltaSaber.includes('horário') && van.faltaSaber.includes('se repete ou é único') && !van.faltaSaber.includes('recompensa'));
  assert.equal(g('Sex Doll Warehouse', 'A warehouse full of sex dolls.', 'easter').tipoAtivacao, 'passivo');
  const nave = g('Spaceship Sighting', 'Go to the roof at night and sit on the chair: after a few seconds you see the spaceship.', 'easter');
  assert.equal(nave.tipoAtivacao, 'horario-clima');
  assert.equal(nave.prerequisitos.horario, 'À noite');
  assert.deepEqual(nave.recompensaOuReferencia.desfecho, ['Depois de alguns segundos você vê a nave espacial.']);
  assert.equal(gs.subtituloDe(nave, 'easter'), 'Aparição Noturna - Gatilho de Horário/Clima');
  assert.equal(gs.nomeCompletoDe('Avistamento da nave', nave, 'easter'), 'Avistamento da nave (Aparição Noturna - Gatilho de Horário/Clima)');
  const aviao = g('Plane crash', 'Plane crashed with a shipment of drugs > Collect it > Kill the NPCs > Watch out, cops are coming > Sell the drugs');
  assert.equal(aviao.tipoAtivacao, 'etapas');
  assert.deepEqual(aviao.etapas.slice(2), ['Pegue a carga.', 'Mate os NPCs.', 'Venda as drogas.']);
  assert.deepEqual(aviao.alertas, ['Cuidado, a polícia está chegando.']);
  assert.equal(gs.subtituloDe(aviao, 'evento'), 'Evento Aleatório - Múltiplas Etapas');
  assert.equal(g('Wall Code', 'Read the clues on the wall to find the code.', 'easter').tipoAtivacao, 'pistas');
  assert.equal(g('Mario Block', 'Break the block to unlock the hats.', 'easter').tipoAtivacao, 'interacao');
  const vazio = g('Killer Whale', '', 'easter');
  assert.deepEqual([vazio.etapas.length, vazio.faltaSaber], [1, ['o que acontece no local']]);
  const dex = g("Dexter's Garage", "A serial killer's kill room in a garage, a nod to Dexter.", 'easter');
  assert.equal(dex.recompensaOuReferencia.referencia, 'Dexter (série)');
  assert.match(dex.recompensaOuReferencia.explicacao, /serial killer/);
  // mescla com o revisado à mão: vale campo a campo, null apaga
  const m = gs.mesclarGuia(van, { etapas: ['Empurre a van.'], prerequisitos: { horario: 'De dia' }, recompensaOuReferencia: { dinheiro: null } });
  assert.deepEqual([m.etapas, m.prerequisitos.horario, m.recompensaOuReferencia, m.curado], [['Vá até o ponto marcado no mapa, em Hamlet.', 'Empurre a van.'], 'De dia', { recompensa: ['Ganhe $200.'] }, true]);
  assert.deepEqual(gs.mesclarGuia(van, { etapas: ['Vá ao galpão.', 'Empurre a van.'] }).etapas, ['Vá ao galpão.', 'Empurre a van.'], 'quem já diz como chegar não ganha o 1º passo');
  assert.equal(van.recompensaOuReferencia.dinheiro, 200, 'a mescla não mexe no guia original');
  assert.ok(!m.faltaSaber.includes('horário'));
});

test('guia de interação: séries e itens que são recompensa ficam ligados no conversor', () => {
  const { marcadores, relatorio } = converterOpenGta6([
    { id: 'random-event-950', kind: 'event', type: 'Random event', name: 'Hunter Shoots His Friend', x: 500, y: 650, description: 'Get both hunters into your vehicle and drive them to the hospital.' },
    { id: 'random-event-951', kind: 'event', type: 'Random event', name: 'Bud the Alien Hunter', x: 502, y: 650, description: 'Bud hopes to draw aliens.' },
    { id: 'weapon-spawn-950', kind: 'weapon', type: 'Weapon pickup', name: 'Laird 350 Longarm Rifle (Hunters event reward)', x: 504, y: 650, description: "You get this rifle after the random event with the two hunters, once you've dropped the injured hunter at the hospital." },
    { id: 'easter-egg-950', kind: 'other', type: 'Easter Egg', name: 'Skunk Ape Flyer', x: 506, y: 650, description: 'Starts the Skunk Ape story line.' },
    { id: 'random-event-952', kind: 'event', type: 'Random event', name: 'Skunk Ape Effigy', x: 508, y: 650, description: 'One of the three skunk ape effigies.' },
    { id: 'random-event-953', kind: 'event', type: 'Random event', name: 'Blow Dart Kidnapping', x: 510, y: 650, description: 'Only as Jason: approach the wooden box on the beach, then survive.' },
  ]);
  const por = id => marcadores.find(m => m.id === `og-${id}`);
  assert.equal(relatorio.guias, 5);
  assert.deepEqual(por('random-event-950').guia.ligados.map(l => l.id), ['og-weapon-spawn-950']);
  assert.equal(por('random-event-951').guia.ligados, undefined, 'só "hunter" no nome não basta');
  assert.deepEqual([por('easter-egg-950').guia.cadeia.id, por('easter-egg-950').guia.cadeia.total, por('random-event-952').guia.tipoAtivacao], ['skunk-ape', 2, 'etapas']);
  assert.equal(por('random-event-951').guia.cadeia, undefined, 'série com 1 ponto só não vale');
  assert.equal(por('random-event-953').requirements.character, 'jason');
  assert.equal(por('random-event-953').guia.prerequisitos.personagem, 'Jason');
  assert.equal(por('weapon-spawn-950').guia, undefined);
});

test('foto real do lugar: só captura dentro de screenshots/, com o crédito da Rockstar', async () => {
  const { fotoDe } = await import('../src/fontes/opengta6.js');
  const f = fotoDe({ screenshot: 'screenshots/easter-egg-049.webp' });
  assert.equal(f.src, 'https://fbritoferreira.github.io/gta6/screenshots/easter-egg-049.webp');
  assert.match(f.credito, /Rockstar Games/);
  for (const ruim of ['screenshots/../x.jpg', 'https://outro.site/a.jpg', 'screenshots/a.svg', 'screenshots/a b.jpg', null]) assert.equal(fotoDe({ screenshot: ruim }), null, String(ruim));
  const { marcadores } = converterOpenGta6([
    { id: 'e1', kind: 'easter_egg', type: 'Easter egg', name: 'Old Goliath Tree Carving', x: 300, y: 300, description: '', screenshot: 'screenshots/easter-egg-049.webp' },
    { id: 'e2', kind: 'easter_egg', type: 'Easter egg', name: 'Sem foto', x: 310, y: 300, description: '' },
  ]);
  assert.equal(marcadores.find(m => m.id.endsWith('e1')).midia.length, 1);
  assert.equal(marcadores.find(m => m.id.endsWith('e2')).midia, undefined, 'sem captura: nada de imagem inventada');
});

test('salvar com código (3.17): código sem os caracteres parecidos, link/QR e nada de login ou Supabase no site', async () => {
  const C = await import('../src/codigo-salvo.js');
  assert.equal(C.ALFABETO.length, 31);
  assert.doesNotMatch(C.ALFABETO, /[01OIL]/, 'sem 0, O, 1, I e L');
  const vistos = new Set();
  for (let i = 0; i < 300; i++) { const c = C.gerarCodigo(); assert.ok(C.codigoValido(c), c); vistos.add(c); }
  assert.equal(vistos.size, 300, 'códigos sorteados não se repetem');
  // sem viés: com bytes que só dão "fora do limite" o sorteio pede mais, nunca usa o resto
  let chamadas = 0;
  const c2 = C.gerarCodigo(n => { chamadas++; return Uint8Array.from({ length: n }, (_, i) => (chamadas === 1 ? 250 : i)); });
  assert.equal(c2, C.ALFABETO.slice(0, 16)); assert.equal(chamadas, 2);
  assert.equal(C.normalizarCodigo(' k7qm-4xpa 9rtd_2hwe '), 'K7QM4XPA9RTD2HWE');
  assert.ok(C.codigoValido('k7qm-4xpa-9rtd-2hwe'));
  assert.ok(!C.codigoValido('K7QM4XPA9RTD2HW0') && !C.codigoValido('K7QM4XPA9RTD2HW') && !C.codigoValido(null), '0, curto e vazio: não');
  assert.equal(C.formatarCodigo('k7qm4xpa9r'), 'K7QM-4XPA-9R', 'formata enquanto digita');
  assert.equal(C.mascararCodigo('K7QM4XPA9RTD2HWE'), '••••-••••-••••-2HWE');
  const link = C.linkDoCodigo('https://www.onzeinicial.com.br/mapa-gta6/#og-1', 'K7QM4XPA9RTD2HWE');
  assert.equal(link, 'https://www.onzeinicial.com.br/mapa-gta6/#codigo=K7QM-4XPA-9RTD-2HWE');
  assert.equal(C.codigoDoLink('#codigo=K7QM-4XPA-9RTD-2HWE'), 'K7QM4XPA9RTD2HWE');
  assert.equal(C.codigoDoLink('#codigo=XXXX'), null); assert.equal(C.codigoDoLink('#og-1'), null);
  for (const e of ['rede', 'sem-servidor', 'nao-achei', 'codigo', 'muitos', 'grande', 'cheio', 'outro']) assert.ok(C.mensagemDoCodigo(e).length > 20, e);
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const jan = readFileSync(new URL('../src/telas/janelas.tsx', import.meta.url), 'utf8');
  for (const f of [app, jan]) {
    assert.doesNotMatch(f, /supabase|\/auth\/v1|nuvem\.json|CLOUD_ENABLED|sendCloudReport/i, 'sem login e sem Supabase');
  }
  assert.match(app, /export function useCodigoSync\(/);
  assert.match(app, /pedirProgresso<\{ dados\?: Partial<CloudData> \}>\('ler'/);
  assert.match(app, /navigator\.sendBeacon\(`\$\{PROGRESSO_PHP\}\?acao=salvar`/, 'fechou a aba: manda o que faltou');
  assert.match(app, /codigoDoLink\(location\.hash\)[\s\S]{0,200}history\.replaceState/, 'o link do código sai do endereço');
  assert.match(app, /setCodigoDoEndereco\(c\); setModal\('codigo'\)/, 'link de código: pergunta antes de usar');
  assert.match(jan, /export function CodigoModal\(/);
  assert.match(jan, /Guarde este código/); assert.match(jan, /Apagar do servidor/); assert.match(jan, /Esquecer o código neste aparelho/);
  assert.match(readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8'), /\(contador\|progresso\)\\\.php/, 'o service worker não guarda o progresso.php');
  // os arquivos do login (src/conta.ts, supabase/) podem sobrar numa pasta antiga: o que importa é ninguém usar
  for (const f of [app, jan]) assert.doesNotMatch(f, /from '\.{1,2}\/conta'/, 'o app não usa mais src/conta.ts');
  const priv = readFileSync(new URL('../public/privacidade.html', import.meta.url), 'utf8');
  assert.match(priv, /Código de salvamento/); assert.doesNotMatch(priv, /Supabase|Entrar com|login com o seu e-mail/i);
});

test('progresso.php (3.17): guarda por código com nome embaralhado, limpa o formato e recusa abuso', async () => {
  const php = readFileSync(new URL('../public/progresso.php', import.meta.url), 'utf8');
  assert.match(php, /hash\('sha256', 'o-corre\|' \. \$codigo\)/, 'o código não fica salvo, só o resumo');
  assert.match(php, /preg_match\('\/\^\[2-9A-HJKMNP-Z\]\{16\}\$\/'/, 'mesmo alfabeto do site');
  assert.match(php, /\$MAX_BYTES = 300 \* 1024/); assert.match(php, /\$POR_HORA = 120/);
  assert.match(php, /Require all denied/, 'pasta fechada para a web');
  assert.doesNotMatch(php, /REMOTE_ADDR'\]\s*;\s*\n[^\n]*file_put_contents/, 'IP não vai para arquivo');
  const { execFileSync } = await import('node:child_process');
  const { mkdtempSync, copyFileSync, rmSync, readdirSync, readFileSync: ler } = await import('node:fs');
  const { tmpdir } = await import('node:os'); const { join } = await import('node:path');
  try { execFileSync('php', ['-v'], { stdio: 'ignore' }); } catch { return; } // sem PHP aqui: só a leitura acima
  const dir = mkdtempSync(join(tmpdir(), 'progresso-'));
  try {
    copyFileSync(new URL('../public/progresso.php', import.meta.url), join(dir, 'progresso.php'));
    const rodar = (acao, corpo, metodo = 'POST') => {
      const arq = join(dir, 'corpo.json'); writeFileSync(arq, JSON.stringify(corpo));
      const out = execFileSync('php', ['-r', `$_GET=['acao'=>'${acao}'];$_SERVER['REQUEST_METHOD']='${metodo}';$_SERVER['REMOTE_ADDR']='10.0.0.9';stream_wrapper_unregister('php');stream_wrapper_register('php','E');class E{public $context;private $d;private $p=0;function stream_open($a,$b,$c,&$d){$this->d=file_get_contents('${arq}');return true;}function stream_read($n){$r=substr($this->d,$this->p,$n);$this->p+=strlen($r);return $r;}function stream_eof(){return $this->p>=strlen($this->d);}function stream_stat(){return [];}}include '${join(dir, 'progresso.php')}';`], { encoding: 'utf8' });
      return JSON.parse(out);
    };
    const C = 'K7QM4XPA9RTD2HWE';
    assert.deepEqual(rodar('ler', { codigo: C }), { erro: 'nao-achei' });
    const s = rodar('salvar', { codigo: 'k7qm-4xpa-9rtd-2hwe', dados: { completed: ['a', 'b', 7], notes: { a: 'nota' }, customMarkers: [], manualTrophies: [], favSubs: ['x'], lixo: 1 } });
    assert.equal(s.ok, true);
    const l = rodar('ler', { codigo: C });
    assert.deepEqual(l.dados.completed, ['a', 'b'], 'só textos'); assert.equal(l.dados.lixo, undefined, 'campo estranho fica de fora');
    assert.deepEqual(l.dados.notes, { a: 'nota' });
    const arquivos = readdirSync(join(dir, 'progresso-dados'));
    assert.ok(arquivos.some(f => /^[0-9a-f]{64}\.json$/.test(f)), 'arquivo com nome embaralhado');
    assert.ok(!arquivos.some(f => f.includes(C)), 'o código não aparece no nome');
    assert.doesNotMatch(arquivos.map(f => ler(join(dir, 'progresso-dados', f), 'utf8')).join(''), /K7QM|10\.0\.0\.9/, 'nem o código nem o IP ficam no disco');
    assert.deepEqual(rodar('ler', { codigo: 'K7QM4XPA9RTD2HW0' }), { erro: 'codigo' });
    assert.deepEqual(rodar('ler', { codigo: C }, 'GET'), { erro: 'metodo' });
    assert.deepEqual(rodar('salvar', { codigo: C, dados: { completed: Array(4000).fill('x'.repeat(100)) } }), { erro: 'grande' });
    assert.deepEqual(rodar('apagar', { codigo: C }), { ok: true });
    assert.deepEqual(rodar('ler', { codigo: C }), { erro: 'nao-achei' });
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('versão: package.json, src/versao.ts, cache do sw.js e o topo do CHANGELOG dizem o mesmo número', () => {
  const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version;
  const ts = readFileSync(new URL('../src/versao.ts', import.meta.url), 'utf8').match(/VERSAO = '([\d.]+)'/)?.[1];
  const sw = readFileSync(new URL('../public/sw.js', import.meta.url), 'utf8').match(/VERSAO = 'mapa-leonida-([\d.]+)'/)?.[1];
  const log = readFileSync(new URL('../CHANGELOG.md', import.meta.url), 'utf8').match(/^## ([\d.]+) /m)?.[1];
  assert.equal(ts, pkg); assert.equal(sw, pkg); assert.equal(log, pkg);
});

test('novidades: o CHANGELOG vira a lista de todas as versões (a mais nova primeiro), sem HTML solto', async () => {
  const { lerChangelog, mdParaHtml } = await import('../scripts/novidades.mjs');
  const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version;
  const vs = lerChangelog(readFileSync(new URL('../CHANGELOG.md', import.meta.url), 'utf8'));
  assert.equal(vs[0].versao, pkg, 'a versão atual é a primeira');
  assert.equal(vs.at(-1).versao, '1.0.0', 'a primeira versão também entra');
  const n = v => v.split('.').map(Number).reduce((a, x) => a * 1000 + x, 0);
  vs.forEach((v, i) => { assert.ok(v.itens.length > 0, `${v.versao} tem itens`); if (i) assert.ok(n(vs[i - 1].versao) > n(v.versao), 'em ordem, sem repetir'); });
  const hud = vs.find(v => v.versao === '3.0.0').itens.find(i => i.sub);
  assert.ok(hud.sub.length >= 4, 'subitens recuados viram lista dentro do item');
  assert.ok(!vs.some(v => v.itens.some(i => /^\s|\s$/.test(i.t))), 'linhas de continuação juntas no item');
  assert.equal(mdParaHtml('**Mapa** `x` <script>'), '<b>Mapa</b> <code>x</code> &lt;script&gt;');
});

test('perto daqui: só o que falta e conta para os 100%, do mais perto; próximo da mesma camada em qualquer distância', async () => {
  const src = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const ini = src.indexOf('export const RAIO_PERTO'), fim = src.indexOf('/** Onde fica: bairro');
  const ts = await import('typescript').catch(() => import('/opt/npm-tools/node_modules/typescript/lib/typescript.js')).catch(() => null);
  if (!ts) return;
  const js = ts.default.transpileModule(src.slice(ini, fim).replace(/export /g, ''), { compilerOptions: { target: 99 } }).outputText;
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), contaNoProgresso = m => m.conta !== false;
  const pins = [
    { id: 'aqui', subcategory: 'meteorito', coordinates: [100, 100] },
    { id: 'm-longe', subcategory: 'meteorito', coordinates: [400, 400] },
    { id: 'm-feito', subcategory: 'meteorito', coordinates: [101, 101] },
    { id: 'r-perto', subcategory: 'relogio', coordinates: [105, 100] },
    { id: 'r-mais-perto', subcategory: 'relogio', coordinates: [102, 100] },
    { id: 'loja', subcategory: 'comida', coordinates: [100, 103], conta: false },
    { id: 'sem-local', subcategory: 'relogio', coordinates: [100, 100], pendente: true },
  ];
  const faltandoPerto = new Function('dist', 'contaNoProgresso', 'markersData', `${js}; return faltandoPerto;`)(dist, contaNoProgresso, pins);
  const r = faltandoPerto(pins[0], new Set(['m-feito']));
  assert.deepEqual(r.perto.map(m => m.id), ['r-mais-perto', 'r-perto']);
  assert.equal(r.total, 2);
  assert.equal(r.proximo.id, 'm-longe', 'o próximo meteorito que falta, mesmo longe');
  assert.equal(faltandoPerto(pins[0], new Set(['m-feito', 'm-longe'])).proximo, null, 'camada completa: sem próximo');
  assert.deepEqual(faltandoPerto(pins[6], new Set()).perto, [], 'item sem local não tem "perto daqui"');
});

test('créditos e apoio: chave Pix aleatória (nunca CPF, e-mail ou telefone) e privacidade sem campos em branco', () => {
  const autor = readFileSync(new URL('../src/dados/autor.ts', import.meta.url), 'utf8');
  const pix = (autor.match(/PIX_APOIO = '([^']+)'/) ?? [])[1];
  assert.match(pix, /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/, 'chave aleatória (formato UUID)');
  assert.match(autor, /nome: '@eunetomachado'/);
  const priv = readFileSync(new URL('../public/privacidade.html', import.meta.url), 'utf8');
  assert.ok(!/\[seu /.test(priv), 'nenhum [seu nome]/[seu e-mail] esquecido');
  assert.ok(!/@gmail\.|@hotmail\.|@outlook\./i.test(priv), 'sem e-mail pessoal na página');
  assert.match(priv, /instagram\.com\/eunetomachado/);
  // A ajuda mora em src/telas/ desde a 3.16 (carrega só quando abre); o guia de ajuda, em src/telas/ajuda.tsx (3.27).
  const app = ['../src/App.tsx', '../src/telas/janelas.tsx', '../src/telas/ajuda.tsx'].map(f => readFileSync(new URL(f, import.meta.url), 'utf8')).join('\n');
  assert.ok((app.match(/<Apoio /g) ?? []).length >= 3, 'crédito na abertura, no rodapé do painel e na ajuda');
});

test('zip pronto no GitHub: a ação "Gerar site" escuta o robô pelo nome certo e publica na release site-pronto', () => {
  const ler = f => readFileSync(new URL(`../.github/workflows/${f}`, import.meta.url), 'utf8');
  const robo = ler('atualizar-dados.yml'), site = ler('gerar-site.yml');
  const nomeRobo = (robo.match(/^name: (.+)$/m) ?? [])[1]?.trim();
  assert.ok(nomeRobo, 'o robô tem nome');
  assert.ok(site.includes(`workflows: ['${nomeRobo}']`), 'workflow_run aponta para o nome atual do robô (se renomear um, renomeie o outro)');
  for (const trecho of ['workflow_dispatch', 'branches: [main]', 'contents: write', 'npm run build', 'site-pronto', 'o-corre-site.zip', 'VITE_SITE_URL'])
    assert.ok(site.includes(trecho), `gerar-site.yml tem ${trecho}`);
  assert.ok(!/vercel/i.test(robo), 'o robô não fala mais em Vercel');
  assert.ok(/push:\s*\n\s*branches: \[main\]\s*\n\s*paths:/.test(robo) && robo.includes("'public/data/fontes/**'"), 'envio que mexe nos dados roda o robô (os dados não voltam no tempo)');
});

test('Pix: BR Code com CRC certo (exemplo do Banco Central) e QR Code bem formado', async () => {
  const ts = await import('typescript').catch(() => import('/opt/npm-tools/node_modules/typescript/lib/typescript.js')).catch(() => null);
  if (!ts) return;
  const js = ts.default.transpileModule(readFileSync(new URL('../src/qr.ts', import.meta.url), 'utf8'), { compilerOptions: { target: 99, module: 99 } }).outputText;
  const q = await import('data:text/javascript;base64,' + Buffer.from(js).toString('base64'));
  const exemplo = '00020126580014br.gov.bcb.pix0136123e4567-e12b-12d1-a456-4266554400005204000053039865802BR5913Fulano de Tal6008BRASILIA62070503***6304';
  assert.equal(q.crc16(exemplo), '1D3D', 'CRC do exemplo do manual do BR Code');
  const autor = readFileSync(new URL('../src/dados/autor.ts', import.meta.url), 'utf8');
  const chave = autor.match(/PIX_APOIO = '([^']+)'/)[1];
  const pix = q.brCodePix({ chave, nome: 'O Corre', cidade: 'Brasil' });
  assert.ok(pix.startsWith('000201010211') && pix.includes(`br.gov.bcb.pix01${String(chave.length).padStart(2, '0')}${chave}`), 'chave dentro do campo 26');
  assert.equal(pix.slice(-4), q.crc16(pix.slice(0, -4)), 'CRC no fim confere');
  assert.ok(pix.includes('5907O CORRE6006BRASIL') && !pix.includes('@'), 'rótulo neutro no QR: nada de nome pessoal, CPF ou e-mail');
  const m = q.qrMatriz(pix);
  const v = (m.length - 17) / 4;
  assert.ok(Number.isInteger(v) && v >= 1 && v <= 10, `versão ${v}`);
  for (const [x, y] of [[0, 0], [m.length - 7, 0], [0, m.length - 7]]) {
    assert.ok(m[y][x] && m[y + 6][x + 6] && m[y + 3][x + 3] && !m[y + 1][x + 1], 'localizadores nos três cantos');
  }
  assert.equal(m[m.length - 8][8], true, 'módulo escuro fixo');
});

test('base compacta: ida e volta sem perder nada (crédito, etiquetas, fotos e campos vazios)', async () => {
  const { compactarMarcadores, expandirBase } = await import('../src/fontes/compactar.js');
  const foto = { base: 'https://exemplo.github.io/gta6/', legenda: 'Captura do local no jogo', credito: 'Rockstar Games (captura)' };
  const padrao = { fonte: 'Base X, CC BY 4.0', tags: ['fonte-externa', 'x'], foto };
  const pontos = [
    { id: 'a', title: 'A', region: '', coordinates: [1, 2], howToSteps: [], requirements: { character: 'ambos' }, rewards: [], status: 'nao-verificado', tags: ['fonte-externa', 'x'], fonte: padrao.fonte, midia: [{ src: foto.base + 'screenshots/a.webp', legenda: foto.legenda, credito: foto.credito }] },
    { id: 'b', title: 'B', region: 'vice-city', coordinates: [3, 4], howToSteps: ['passo'], requirements: { character: 'lucia', notes: 'n' }, rewards: ['$'], status: 'verificado', tags: ['fonte-externa', 'x', 'lugar'], fonte: 'outra fonte' },
    { id: 'c', title: 'C', region: '', coordinates: [5, 6], howToSteps: [], requirements: { character: 'ambos' }, rewards: [], status: 'nao-verificado', tags: ['fonte-externa', 'x'], fonte: padrao.fonte, midia: [{ src: 'https://outro.site/c.jpg', legenda: 'outra', credito: 'outro' }] },
  ];
  const c = compactarMarcadores(pontos, padrao);
  assert.deepEqual(c.marcadores[0], { id: 'a', title: 'A', coordinates: [1, 2], foto: 'screenshots/a.webp' }, 'só o que é próprio do ponto');
  assert.deepEqual(expandirBase({ padrao: c.padrao, marcadores: c.marcadores }), pontos, 'expandido = original');
  assert.deepEqual(expandirBase({ marcadores: pontos }), pontos, 'arquivo antigo (sem padrão) continua valendo');
  assert.equal(expandirBase({ padrao: { ...padrao, foto: { ...foto, base: 'javascript:' } }, marcadores: [{ id: 'd', coordinates: [0, 0], foto: 'x.jpg' }] })[0].midia, undefined, 'foto só com endereço https');
});

test('novos no mapa (e o modo sem spoiler saiu em 3.23)', async () => {
  const ts = await import('typescript').catch(() => import('/opt/npm-tools/node_modules/typescript/lib/typescript.js')).catch(() => null);
  if (!ts) return;
  const src = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const fatia = (a, b) => ts.default.transpileModule(src.slice(src.indexOf(a), src.indexOf(b)).replace(/export /g, ''), { compilerOptions: { target: 99 } }).outputText;
  const N = await import('../src/novos.js');
  const ids = Array.from({ length: 100 }, (_, i) => `p${i}`);
  const t0 = new Date('2026-11-29T12:00:00Z'), depois = h => new Date(t0.getTime() + h * 3600e3);
  const primeira = N.atualizarNovos(null, ids, t0);
  assert.deepEqual(primeira.novos, [], 'primeira visita: nada é novo');
  const cedo = N.atualizarNovos(primeira.estado, [...ids, 'remota-1'], depois(0.2));
  assert.deepEqual(cedo.novos, [], 'o que chega nos primeiros 30 min (base que carrega depois) não é novo');
  const salvo = N.serializar(cedo.estado);
  const volta = N.atualizarNovos(N.lerEstado(salvo), [...ids, 'remota-1', 'novo-1', 'novo-2'], depois(24));
  assert.deepEqual(volta.novos.sort(), ['novo-1', 'novo-2']);
  const outroDia = N.atualizarNovos(volta.estado, ids, depois(48));
  assert.deepEqual(outroDia.novos.sort(), ['novo-1', 'novo-2'], 'continua novo nos dias seguintes, mesmo se a base falhar');
  const semFalha = N.atualizarNovos(outroDia.estado, [...ids, 'remota-1'], depois(50));
  assert.ok(!semFalha.novos.includes('remota-1'), 'os vistos só crescem: a base que falhou não volta como nova');
  assert.deepEqual(N.atualizarNovos(volta.estado, ids, depois(24 * 8)).novos.sort(), ['novo-1', 'novo-2'], '3.20.1: fica até a pessoa ver (não some em 7 dias)');
  assert.deepEqual(N.atualizarNovos(volta.estado, ids, depois(24 * 31)).novos, [], 'sem abrir em 30 dias, sai sozinho');
  // 3.20.1: os veículos passam a contar; na primeira vez entram como já vistos (não viram 300 novidades de uma vez)
  const veic = Array.from({ length: 30 }, (_, i) => `v-carro-${i}`);
  const comVeic = N.atualizarNovos(N.lerEstado(salvo), [...ids, ...veic], depois(24), { silenciosos: veic });
  assert.deepEqual(comVeic.novos, [], 'veículos já existentes não viram novidade');
  assert.equal(JSON.parse(N.serializar(comVeic.estado)).v, N.VERSAO_NOVOS);
  assert.equal(N.lerEstado(salvo).versao, 2); assert.equal(N.lerEstado(JSON.stringify({ em: t0.toISOString(), h: 'a.b' })).versao, 1, 'resumo de antes da 3.20.1');
  assert.deepEqual(N.atualizarNovos(comVeic.estado, [...ids, ...veic, 'v-carro-novo'], depois(30)).novos, ['v-carro-novo'], 'veículo novo depois disso é novidade');
  assert.deepEqual(N.atualizarNovos(N.dispensarNovos(volta.estado), ids, depois(25)).novos, [], '"Já vi" tira a marca');
  assert.deepEqual(N.atualizarNovos(N.dispensarNovos(volta.estado, ['novo-1']), ids, depois(25)).novos, ['novo-2']);
  assert.deepEqual(N.atualizarNovos(primeira.estado, ids.map(i => 'x' + i), depois(24)).novos, [], 'fonte trocou quase todos os ids: não é "novo"');
  const grande = Array.from({ length: 4000 }, (_, i) => `g${i}`), leva = Array.from({ length: 1600 }, (_, i) => `n${i}`);
  const visitaGrande = N.atualizarNovos(N.atualizarNovos(null, grande, t0).estado, [...grande, ...leva], depois(24 * 4));
  assert.equal(visitaGrande.novos.length, 1600, '3.38.1: 1.600 pontos novos de uma vez (dias sem publicar) continuam sendo novidade');
  const rec = N.recuperarNovos(visitaGrande.estado, [...grande, ...leva], leva.slice(0, 5).map(N.hashId).concat(['naoexiste']), '2026-12-09T15:56:00.000Z');
  assert.equal(Object.keys(N.dispensarNovos(rec).novos).length, 0); assert.equal(N.ordenarNovos(N.recuperarNovos(N.dispensarNovos(visitaGrande.estado), grande.concat(leva), leva.slice(0, 5).map(N.hashId), '2026-12-09T15:56:00.000Z').novos).length, 5, '3.38.2: recupera só os ids da lista');
  assert.equal(N.lerEstado('{lixo'), null, 'resumo estragado: sem erro');
  const antigo = JSON.stringify({ em: '2026-11-01T00:00:00Z', h: ids.map(N.hashId).join('.') });
  const migrado = N.atualizarNovos(N.lerEstado(null, antigo), [...ids, 'novo-3'], depois(1));
  assert.deepEqual(migrado.novos, ['novo-3'], 'aceita o resumo da versão anterior');
  // 3.23 (zero spoiler): o modo sem spoiler saiu junto com a história (nada para esconder); a escolha antiga é apagada
  assert.match(src, /localStorage\.removeItem\('o-corre:capitulo'\)/);
});

test('dados tirados do texto da fonte: garagem, rosa, homenagem, quando aparece, recompensa e referência', async () => {
  const og = await import('../src/fontes/opengta6.js');
  assert.equal(og.maiorValorDe('get about $1.5K from the back of the van'), 1500);
  assert.equal(og.maiorValorDe('roughly $1.8k in drugs and $250 cash'), 1800);
  assert.equal(og.maiorValorDe('around $1,500'), 1500);
  assert.equal(og.maiorValorDe('sem dinheiro'), 0);
  assert.deepEqual(og.quandoDe('robbing the liquor store late at night'), ['à noite']);
  assert.deepEqual(og.quandoDe('After completing the chapter 2 mission "Slam Dunk" you can'), [], '3.23: missão não vira "quando aparece"');
  assert.deepEqual(og.quandoDe('During Chapter 2, a dumpster diver'), [], '3.23: capítulo também não');
  assert.equal(og.referenciaDe('a nod to Dexter: plastic wrap'), 'Dexter');
  assert.equal(og.referenciaDe('The apartment from the Dexter series, with items'), 'Dexter (série)');
  assert.equal(og.referenciaDe('A nod to Grove Street from GTA San Andreas.'), 'Grove Street (GTA San Andreas)');
  assert.equal(og.referenciaDe('Just a car parked here.'), '');
  const { marcadores } = og.converterOpenGta6([
    { id: 'standout-vehicle-128', kind: 'vehicle', type: 'Standout vehicle', name: 'Benefactor Gilded Dubsta', x: 500, y: 650, description: 'Solid gold, in the garage next to two gold jet skis. Needs the key cloner and has a standard tracker.' },
    { id: 'standout-vehicle-086', kind: 'vehicle', type: 'Standout vehicle', name: 'Maibatsu Penumbra FF (Paul Walker tribute)', x: 505, y: 650, description: 'Paul Walker Maibatsu Penumbra FF' },
    { id: 'standout-vehicle-119', kind: 'vehicle', type: 'Standout vehicle', name: 'Pink Gallivanter Baller II', x: 510, y: 650, description: 'In the garage.' },
    { id: 'random-event-900', kind: 'event', type: 'Random event', name: 'Gang Trade', x: 515, y: 650, description: 'Only at night: two gangs meet to trade goods. Ambush them and take the loot (around $1,500).' },
    { id: 'random-event-901', kind: 'event', type: 'Random event', name: 'Helping Hunters', x: 520, y: 650, description: 'A hunter got shot. Reward: the Laird 350.' },
    { id: 'easter-egg-900', kind: 'other', type: 'Easter egg', name: "Dexter's Garage", x: 525, y: 650, description: "A serial killer's kill room in a garage, a nod to Dexter." },
  ]);
  const por = id => marcadores.find(m => m.id === `og-${id}`);
  const dub = por('standout-vehicle-128');
  assert.ok(dub.tags.includes('garagem'));
  assert.deepEqual([dub.ficha.aparece, dub.ficha.ferramenta, dub.ficha.rastreador], ['Dentro de uma garagem', ['Clonador de chave'], 'Padrão']);
  const pw = por('standout-vehicle-086');
  assert.ok(pw.tags.includes('homenagem') && /Brian O'Conner/.test(pw.ficha.referencia), 'homenagem ao Paul Walker acha por "Brian O\'Conner"');
  assert.ok(por('standout-vehicle-119').tags.includes('rosa') && por('standout-vehicle-119').tags.includes('garagem'));
  const gang = por('random-event-900');
  assert.equal(gang.subcategory, 'evento');
  assert.deepEqual([gang.ficha.gatilho, gang.ficha.pagamento, gang.tags.includes('noite')], ['À noite', 1500, true]);
  assert.equal(por('random-event-901').ficha.consequencia, 'Recompensa: Laird 350');
  const ee = por('easter-egg-900');
  assert.equal(ee.subcategory, 'easter');
  assert.equal(ee.ficha.referencia, 'Dexter');
  assert.ok(ee.tags.includes('referencia'));
});

test('veículos: método de obtenção, raridade, ferramentas e passos saem do texto da fonte', async () => {
  const gs = await import('../src/fontes/guias.js');
  const { subtituloDe } = await import('../src/fontes/guias-rotulos.js');
  const frases = {
    'Solid gold, in the garage next to two gold jet skis.': 'Ouro maciço, na garagem ao lado de dois jet skis dourados.',
    'Needs the key cloner and has a standard tracker.': 'Precisa do clonador de chave e tem rastreador padrão.',
    'Set: Street Racer;': 'Coleção: Street Racer;',
    'Custom Emperor Sultan.': 'Emperor Sultan personalizado.',
    'Gifted by Moses Watkins in return for helping out with his auto business.': 'Presente de Moses Watkins em troca de ajuda com a oficina dele.',
    'Inside a yellow container at the back of the construction site: move the portable toilet and use the Cut-Off Tool.': 'Dentro de um contêiner amarelo no fundo da obra: tire o banheiro químico e use o cortador (Cut-Off Tool).',
    'Purple Infernus around the side of the building.': 'Infernus roxo na lateral do prédio.',
    'Discovered in a Balsero parking garage.': 'Achado num estacionamento de Balsero.',
    'Guaranteed Tempesta spawn: if it is not here, save and reload until it appears.': 'O Tempesta sempre aparece aqui: se não estiver, salve e carregue de novo até ele aparecer.',
    'East Gellhorn: open the garage of the grey farmhouse.': 'Leste de Gellhorn: abra a garagem da casa de fazenda cinza.',
  };
  const v = (name, description, sub = 'especial') => gs.guiaVeiculoDe({ name, description }, sub, { frases });
  const dub = v('Benefactor Gilded Dubsta', 'Solid gold, in the garage next to two gold jet skis. Needs the key cloner and has a standard tracker.');
  assert.deepEqual([dub.tipoAtivacao, dub.variante, dub.raridade.nivel], ['garagem', 'Variante Dourada', 'secreto']);
  assert.deepEqual(dub.prerequisitos.itens, ['Clonador de chave']);
  assert.ok(dub.etapas.includes('Use o clonador de chave para destravar e ligar o veículo.'));
  assert.ok(dub.alertas.includes('Tem rastreador padrão, segundo a fonte.'));
  assert.equal(subtituloDe(dub, 'especial'), 'Variante Dourada - Dentro de Garagem');
  const sultan = v("Emperor Moses' Sultan", 'Set: Street Racer; Custom Emperor Sultan. Gifted by Moses Watkins in return for helping out with his auto business.');
  assert.equal(sultan.tipoAtivacao, 'recompensa');
  assert.deepEqual(sultan.prerequisitos.outros, ['Presente de Moses Watkins em troca de ajuda com a oficina dele.']);
  assert.ok(sultan.dicas.includes('Faz parte da coleção “Street Racer” de veículos.'));
  const elegy = v('Annis Pixel Elegy', 'Inside a yellow container at the back of the construction site: move the portable toilet and use the Cut-Off Tool.');
  assert.deepEqual([elegy.tipoAtivacao, elegy.prerequisitos.itens], ['container', ['Cortador (Cut-Off Tool)']]);
  const inf = v('Pegassi Infernus (purple)', 'Purple Infernus around the side of the building.');
  assert.deepEqual([inf.tipoAtivacao, inf.raridade.nivel, inf.variante], ['rua', 'raro', 'Variante Roxa']);
  assert.equal(v('Vapid Anarchist Dominator', 'Discovered in a Balsero parking garage.').tipoAtivacao, 'rua', 'estacionamento não é garagem fechada');
  assert.equal(v('Pegassi Toros', 'Linked to an NPC near the MacAlister Gold Mine.').variante, 'Veículo Especial', '"Gold Mine" não é carro dourado');
  const tem = v('Pegassi Tempesta', 'Guaranteed Tempesta spawn: if it is not here, save and reload until it appears.', 'spawn');
  assert.equal(tem.tipoAtivacao, 'spawn');
  assert.ok(tem.alertas.some(a => /salve e carregue/.test(a)));
  const pw = v('Maibatsu Penumbra FF (Paul Walker tribute)', 'Paul Walker Maibatsu Penumbra FF');
  assert.deepEqual([pw.variante, pw.raridade.nivel], ['Homenagem', 'raro']);
  assert.match(pw.recompensaOuReferencia.referencia, /Brian O'Conner/);
  const peca = v("'64 Mamba GT part 1/4", 'East Gellhorn: open the garage of the grey farmhouse.', 'wyman');
  assert.deepEqual([peca.tipoAtivacao, peca.cadeia.id], ['etapas', 'wyman-mamba']);
  assert.ok(peca.etapas.includes('Abra a garagem da casa de fazenda cinza.') && peca.etapas.includes("Pegue a peça 1 de 4 do '64 Mamba GT."));
  assert.equal(v('Bombora S23', '').faltaSaber[0], 'como pegar (a fonte só marca o lugar)');
  // no conversor: etiquetas "raro"/"secreto" e as encomendas ligadas ao carro que o contato dá de presente
  const { marcadores } = converterOpenGta6([
    { id: 'standout-vehicle-950', kind: 'vehicle', type: 'Standout vehicle', name: "Emperor Moses' Sultan", x: 500, y: 650, description: 'Gifted by Moses Watkins in return for helping out with his auto business.' },
    { id: 'vehicle-request-950', kind: 'vehicle', type: 'Vehicle request', name: "Karin '85 Futo (Moses' request)", x: 505, y: 650, description: '' },
    { id: 'standout-vehicle-951', kind: 'vehicle', type: 'Standout vehicle', name: 'Pink Gallivanter Baller II', x: 510, y: 650, description: 'In the garage.' },
    { id: 'standout-vehicle-952', kind: 'vehicle', type: 'Standout vehicle', name: 'Imponte Ruiner Turbo', x: 515, y: 650, description: 'Parked in Key Lento.' },
  ]);
  const por = id => marcadores.find(m => m.id === `og-${id}`);
  assert.deepEqual(por('vehicle-request-950').guia.ligados.map(l => l.id), ['og-standout-vehicle-950']);
  assert.deepEqual(por('standout-vehicle-950').guia.ligados.map(l => l.id), ['og-vehicle-request-950']);
  assert.ok(por('standout-vehicle-951').tags.includes('raro') && por('standout-vehicle-951').tags.includes('secreto'));
  assert.ok(!por('standout-vehicle-952').tags.includes('raro'));
  assert.equal(por('vehicle-request-950').guia.tipoAtivacao, 'encomenda');
});

test('contador de acessos: todo acesso conta (F5 também), robô não, e o servidor começa em 200', async () => {
  const { deveContarVisita, totalValido, BASE_VISITAS } = await import('../src/visitas.js');
  const UA = 'Mozilla/5.0 (X11; Linux x86_64) Chrome/130';
  assert.equal(BASE_VISITAS, 200);
  assert.equal(deveContarVisita(UA), true, 'abrir o mapa conta, sempre (F5, outra aba, voltar logo depois)');
  assert.equal(deveContarVisita('Googlebot/2.1'), false);
  assert.equal(deveContarVisita('Mozilla/5.0 HeadlessChrome/130'), false);
  assert.equal(deveContarVisita('WhatsApp/2.23'), false, 'prévia de link não conta');
  assert.deepEqual([totalValido(232), totalValido('201'), totalValido(150), totalValido('x')], [232, 201, null, null]);
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  assert.doesNotMatch(app, /VISITA_SESSAO|sessionStorage\.setItem\('o-corre:visita/, 'sem a trava de uma vez por sessão');
  assert.match(app, /useEffect\(\(\) => \{ void buscarVisitas\(\); \}, \[\]\)/, 'conta assim que o mapa abre, com o número na tela ou não');
  // o contador.php de verdade (só se o PHP estiver instalado; no GitHub Actions está)
  const { spawnSync, spawn } = await import('node:child_process');
  if (spawnSync('php', ['-v']).status !== 0) return;
  const { mkdtempSync, copyFileSync, readFileSync: ler, writeFileSync } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const pasta = mkdtempSync(`${tmpdir()}/contador-`);
  copyFileSync(new URL('../public/contador.php', import.meta.url), `${pasta}/contador.php`);
  const porta = 18000 + Math.floor(Math.random() * 2000);
  const srv = spawn('php', ['-S', `127.0.0.1:${porta}`, '-t', pasta], { stdio: 'ignore' });
  try {
    const url = `http://127.0.0.1:${porta}/contador.php`;
    for (let i = 0; i < 30; i++) { try { await fetch(`${url}?acao=ler`); break; } catch { await new Promise(r => setTimeout(r, 100)); } }
    const pedir = async (acao, metodo = 'GET', ua = UA) => (await (await fetch(`${url}?acao=${acao}`, { method: metodo, headers: { 'User-Agent': ua } })).json()).total;
    assert.equal(await pedir('ler'), 200, 'começa em 200');
    assert.equal(await pedir('somar', 'POST'), 201);
    const arq = `${pasta}/contador-dados/visitas.json`;
    const marcarUltimo = t => { const d = JSON.parse(ler(arq, 'utf8')); for (const k of Object.keys(d.vistos)) d.vistos[k][2] = t; writeFileSync(arq, JSON.stringify(d)); };
    marcarUltimo(Math.floor(Date.now() / 1000) + 5); // o último pedido "agora mesmo"
    assert.equal(await pedir('somar', 'POST'), 201, 'repetido no mesmo segundo (pedido duplicado) não soma');
    marcarUltimo(0);
    assert.equal(await pedir('somar', 'POST'), 202, 'F5 do mesmo aparelho logo depois soma');
    assert.equal(await pedir('somar', 'POST', 'Outro navegador'), 203);
    assert.equal(await pedir('somar', 'GET', 'Mais um'), 203, 'somar só com POST');
    await Promise.all(Array.from({ length: 20 }, (_, i) => pedir('somar', 'POST', `nav ${i}`)));
    assert.equal(await pedir('ler'), 223, 'acessos juntos: nenhuma soma se perde');
    // robô martelando: o mesmo aparelho para de somar depois de 120 na mesma hora
    const d = JSON.parse(ler(arq, 'utf8'));
    for (const k of Object.keys(d.vistos)) d.vistos[k] = [d.vistos[k][0], 120, 0];
    writeFileSync(arq, JSON.stringify(d));
    assert.equal(await pedir('somar', 'POST'), 223, 'acima de 120 por hora do mesmo aparelho não soma');
    assert.equal(await pedir('somar', 'POST', 'Gente nova'), 224);
    // arquivo da regra antiga (30 min: só um número por chave) continua funcionando
    const velho = JSON.parse(ler(arq, 'utf8')); velho.vistos = { abc: Math.floor(Date.now() / 1000) }; writeFileSync(arq, JSON.stringify(velho));
    assert.equal(await pedir('somar', 'POST', 'Depois da troca'), 225);
  } finally { srv.kill(); }
});

test('conferido no jogo: ficha do jogo por modelo e correção de pin (o Zorrusso que é um Furia)', async () => {
  const { FICHAS_DO_JOGO, CORRECOES_DE_PINS } = await import('../src/dados/conferido-no-jogo.js');
  const base = readFileSync(new URL('../src/veiculos-base.ts', import.meta.url), 'utf8');
  for (const [id, f] of Object.entries(FICHAS_DO_JOGO)) {
    assert.ok(base.includes(`"${id}"`), `${id} existe no catálogo`);
    for (const x of f.ferramenta ?? []) assert.ok(['Nenhuma', 'Slim Jim', 'Clonador de chave'].includes(x), `${id}: acesso ${x}`);
    for (const x of f.seguranca ?? []) assert.ok(['Trancado', 'Alarme', 'Sem chave (keyless)'].includes(x), `${id}: segurança ${x}`);
    if (f.rastreador) assert.ok(['Sem rastreador', 'Padrão', 'Avançado'].includes(f.rastreador), `${id}: rastreador`);
    for (const k of ['venda', 'registro']) if (f[k] !== undefined) assert.ok(Number.isInteger(f[k]) && f[k] > 0, `${id}: ${k}`);
    assert.match(f.conferido.em, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(f.conferido.por.startsWith('@'));
  }
  assert.deepEqual([FICHAS_DO_JOGO['v-furia'].venda, FICHAS_DO_JOGO['v-furia'].registro, FICHAS_DO_JOGO['v-furia'].rastreador], [20950, 66250, 'Avançado']);
  const { marcadores, relatorio } = converterOpenGta6([
    { id: 'vehicle-spawn-055', kind: 'vehicle', type: 'Standout vehicle', name: 'Granforma Zorrusso', x: 500, y: 650, description: 'A very valuable supercar, in the garage.' },
    { id: 'standout-vehicle-953', kind: 'vehicle', type: 'Standout vehicle', name: 'Gold Dubsta', x: 505, y: 650, description: 'Locked, alarmed, standard tracker. Needs the key cloner.' },
  ]);
  const furia = marcadores.find(m => m.id === 'og-vehicle-spawn-055');
  assert.ok(CORRECOES_DE_PINS['og-vehicle-spawn-055']);
  assert.deepEqual([furia.title, furia.tituloOriginal, furia.ficha.nomeNaFonte, relatorio.corrigidosNoJogo], ['Piccia Furia', 'Piccia Furia', 'Granforma Zorrusso', 1]);
  assert.match(furia.ficha.correcao, /GranForma Zorrusso.*Piccia Furia.*@eunetomachado em 29\/11\/2026/);
  const dub = marcadores.find(m => m.id === 'og-standout-vehicle-953');
  assert.deepEqual([dub.ficha.seguranca, dub.ficha.rastreador, dub.ficha.ferramenta], [['Trancado', 'Alarme'], 'Padrão', ['Clonador de chave']]);
});


test('easter eggs (3.13): os 71 revisados, com tema, foto descrita, contexto, onde fica e o que mais tem no lugar', async () => {
  const { GUIAS_EASTER, TEMAS_EASTER } = await import('../src/dados/easter-eggs.js');
  const temas = new Set(TEMAS_EASTER.map(t => t.id));
  assert.equal(temas.size, TEMAS_EASTER.length);
  assert.equal(Object.keys(GUIAS_EASTER).length, 153, 'os 71 de antes e os 82 novos da 3.24');
  for (const [id, g] of Object.entries(GUIAS_EASTER)) {
    assert.ok(g.temas?.length >= 1 && g.temas.every(t => temas.has(t)), `${id}: tema`);
    assert.equal(!!g.adulto, g.temas.includes('adulto'), `${id}: +18 e tema adulto andam juntos`);
    assert.ok(g.etapas?.length >= 1, `${id}: passo a passo`);
    for (const e of g.etapas) assert.doesNotMatch(e, /^Procure a cena:/, `${id}: passo copiado da descrição`);
    for (const c of g.contexto ?? []) assert.ok(typeof c === 'string' && c.length > 20 && c.length <= 700, `${id}: contexto`);
    if (g.naFoto) assert.ok(g.naFoto.length > 20 && g.naFoto.length <= 400, `${id}: naFoto`);
    for (const l of g.ligados ?? []) assert.match(l.id, /^og-[a-z0-9-]+$/, `${id}: ligado`);
  }
  // localDe: o lugar colado (com a inspiração real) e o nome genérico que não serve
  const { localDe, converterOpenGta6 } = await import('../src/fontes/opengta6.js');
  const lugares = [
    { id: 'L1', name: "Bobby Hurricane's", kind: 'food', x: 100.3, y: 100, area: 'Shore Dr, Ocean Beach, Vice Beach', real_life: 'Johnny Rockets, 728 Ocean Dr, Miami Beach' },
    { id: 'L2', name: 'Bus Stop', kind: 'transport', x: 100.1, y: 100, area: 'Vice Beach' },
  ];
  const lc = localDe({ x: 100, y: 100, name: 'Scarface', description: 'The Scarface movie scene starts here' }, lugares);
  assert.deepEqual(lc, { area: 'Vice Beach', lugar: { nome: "Bobby Hurricane's", inspirado: 'Johnny Rockets, 728 Ocean Dr, Miami Beach', junto: true } }, 'a área do mais perto; o lugar com nome; o ponto de ônibus não conta');
  const longe = localDe({ x: 104, y: 100, name: 'x', description: '' }, lugares);
  assert.equal(longe.lugar.junto, false); assert.equal(longe.lugar.inspirado, undefined, 'a inspiração só vale para o lugar colado');
  // conversor: título sem "Easter egg:", série contada de novo e pontos ligados com título
  const { marcadores } = converterOpenGta6([
    { id: 'easter-egg-037', kind: 'other', type: 'Easter Egg', name: '#NoFlushers QR Code Flyer', x: 500, y: 640, description: 'In the Ajax Gym bathroom: scan the flyer with WAiNK to start the secret quest line.' },
    { id: 'easter-egg-013', kind: 'other', type: 'Easter Egg', name: 'Easter Egg: QR Code (real website)', x: 480, y: 600, description: 'A QR code that opens a real website.' },
    { id: 'hidden-package-022', kind: 'hidden_package', type: 'Hidden package', name: 'Easter Egg: QR Code (NoFlushers)', x: 300, y: 700, description: 'A QR code on a "Stop! Don\'t flush" poster.' },
    { id: 'waink-curiosity-044', kind: 'waink', type: 'WAiNK curiosity', name: '#NoFlushers QR Code', x: 470, y: 620, description: "In the women's bathroom: a QR code to scan with WAiNK." },
    { id: 'gym-001', kind: 'shop', type: 'Gym', name: 'Ajax Gym', x: 500.5, y: 640, description: 'A gym.' },
  ], { lugares: [{ id: 'L9', name: 'Ajax Gym', kind: 'shop', x: 500.6, y: 640, area: 'SW 4th St, Vice Beach', real_life: '768 W 41st St, Miami Beach' }] });
  const q = marcadores.find(m => m.id === 'og-easter-egg-013'), f = marcadores.find(m => m.id === 'og-easter-egg-037');
  assert.equal(q.title, 'QR Code (real website)', 'sem o "Easter egg:" na frente (sem o dicionário, o nome fica como na fonte)');
  assert.deepEqual([q.guia.cadeia.id, q.guia.cadeia.total], ['noflushers', 3], 'o guia revisado põe o 013 na série e a contagem acompanha');
  assert.ok(f.guia.ligados.some(l => l.id === 'og-waink-curiosity-044' && l.titulo), 'cartazes do WAiNK entram como pontos ligados, com título');
  assert.equal(f.guia.local.lugar.id, 'og-gym-001', 'o lugar aponta para o pin da academia');
  assert.equal(f.ficha.endereco, 'SW 4th St, Vice Beach');
  assert.ok(f.tags.includes('tema-enigma'));
  // no app: o que mais tem no mesmo lugar e os outros segredos perto
  const ts = await import('typescript').catch(() => import('/opt/npm-tools/node_modules/typescript/lib/typescript.js')).catch(() => null);
  if (ts) {
    const src = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
    const js = ts.default.transpileModule(src.slice(src.indexOf('/* o que só enche a lista'), src.indexOf('/** O ponto mais perto que passa')).replace(/export /g, ''), { compilerOptions: { target: 99 } }).outputText;
    const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    const { noMesmoLugar, segredosPerto } = new Function('dist', `${js}; return { noMesmoLugar, segredosPerto };`)(dist);
    const ee = { id: 'e', subcategory: 'easter', coordinates: [10, 10] };
    const base = [ee, { id: 'carta', subcategory: 'carta-ratface', coordinates: [11, 10] }, { id: 'atm', subcategory: 'atm', coordinates: [10, 11] },
      { id: 'longe', subcategory: 'cofre', coordinates: [20, 10] }, { id: 'e2', subcategory: 'easter', coordinates: [30, 10] }, { id: 'e3', subcategory: 'easter', coordinates: [90, 10] }];
    assert.deepEqual(noMesmoLugar(ee, base).map(x => x.id), ['carta'], 'caixa eletrônico não conta; longe também não');
    assert.deepEqual(segredosPerto(ee, base).map(x => x.m.id), ['e2'], 'só easter eggs até 45 unidades');
  }
  // dados gerados: os 71 com guia revisado, tema e quase todos com área
  let pins = null;
  try { pins = JSON.parse(readFileSync(new URL('../public/data/fontes/opengta6.json', import.meta.url), 'utf8')).marcadores; } catch { /* sem o arquivo gerado */ }
  if (pins) {
    const ees = pins.filter(m => m.subcategory === 'easter');
    // a base cresce sozinha (3.23: 154): os 71 revisados continuam lá, revisados e com tema; os novos entram com o guia automático
    assert.ok(ees.length >= 71, 'pelo menos os 71 revisados');
    for (const id of Object.keys(GUIAS_EASTER)) { const m = ees.find(x => x.id === id); assert.ok(m?.guia?.curado && m.guia.temas?.length, `${id}: revisado e com tema`); }
    for (const m of ees) {
      assert.ok(m.guia, `${m.id}: tem guia`);
      assert.doesNotMatch(m.title, /^easter egg:/i);
      if (m.foto && m.guia.curado) assert.ok(m.guia.naFoto, `${m.id}: tem foto e falta dizer o que aparece nela`);
      for (const l of m.guia.ligados ?? []) assert.ok(pins.some(x => x.id === l.id) && l.titulo, `${m.id}: ligado ${l.id}`);
    }
    assert.ok(ees.filter(m => m.guia.local?.area).length >= 60, 'onde fica');
    const serie = id => pins.filter(m => m.guia?.cadeia?.id === id);
    for (const id of ['noflushers', 'lab-caranguejos', 'bases-submarinas']) assert.ok(serie(id).every(m => m.guia.cadeia.total === serie(id).length), `série ${id} contada certo`);
  }
});

test('onde fica em tudo (3.14): eventos e veículos com área e lugar, páginas dos easter eggs e rota por tema', async () => {
  let pins = null;
  try { pins = JSON.parse(readFileSync(new URL('../public/data/fontes/opengta6.json', import.meta.url), 'utf8')).marcadores; } catch { /* sem o arquivo gerado */ }
  if (pins) {
    const ev = pins.filter(m => m.subcategory === 'evento'), ve = pins.filter(m => m.subcategory === 'especial');
    assert.ok(ev.filter(m => m.guia?.local?.area && m.ficha?.endereco).length >= 400, 'eventos com área');
    assert.ok(ve.filter(m => m.guia?.local?.area).length >= 400, 'veículos com área');
    for (const m of [...ev, ...ve]) if (m.guia?.local?.lugar?.inspirado) assert.equal(m.guia.local.lugar.junto, true, `${m.id}: inspiração só no lugar colado`);
    const cheetah = pins.find(m => m.guia?.local?.lugar?.nome === 'Vercetti Estate');
    assert.ok(cheetah, 'algum ponto colado à Vercetti Estate');
  }
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  // 3.26: um painel só para todos os tipos; "Onde fica" e "Aqui também" aparecem em todos (uma vez cada)
  assert.equal([...app.matchAll(/<SobreOPonto m=\{m\}/g)].length, 1, 'Onde fica em todos os pontos, uma vez');
  assert.equal([...app.matchAll(/<AquiTambem m=\{m\}/g)].length, 1, 'Aqui também em todos os pontos, uma vez');
  assert.match(app, /onRotaDe=\{rotaDe\}/, 'rota por tema ligada na lista');
  const pg = readFileSync(new URL('../scripts/gerar-paginas.mjs', import.meta.url), 'utf8');
  const slugify = new Function(`${pg.match(/const slugify = [^\n]+/)[0]}; return slugify;`)();
  assert.equal(slugify('Encontro alienígena (prédio abandonado)'), 'encontro-alienigena-predio-abandonado');
  assert.equal(slugify('"He Must Be Found"'), 'he-must-be-found');
  assert.ok(pg.includes("guia/easter-eggs/${sl}/") && pg.includes("gravar('guia/easter-eggs/'"), 'página de cada easter egg e o índice');
});

test('site mais leve e carros raros (3.15): conversor só sob demanda, .htaccess seguro e página de cada carro raro', async () => {
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  // o app não puxa o conversor (nem os guias revisados) na carga: só por import()
  for (const l of app.split('\n').filter(l => /^import /.test(l))) {
    if (/from '\.\/fontes\/opengta6\.js'/.test(l)) assert.match(l, /^import type /, 'só o tipo vem de opengta6.js');
    assert.doesNotMatch(l, /dados\/(easter-eggs|guias-curadas)\.js|fontes\/guias\.js'/, `o painel não importa os guias inteiros: ${l}`);
  }
  assert.match(app, /import\('\.\/fontes\/opengta6\.js'\)/);
  const { FONTE_OPENGTA6 } = await import('../src/fontes/opengta6.js');
  const { FONTE_OPENGTA6: F2 } = await import('../src/fontes/opengta6-fonte.js');
  assert.equal(FONTE_OPENGTA6, F2, 'o conversor reexporta o mesmo crédito');
  const { TEMAS_EASTER } = await import('../src/dados/easter-eggs.js');
  const { TEMAS_EASTER: T2 } = await import('../src/dados/temas-easter.js');
  assert.equal(TEMAS_EASTER, T2);
  // .htaccess: cada bloco só liga com o módulo do servidor; o service worker e os dados nunca ficam presos no cache
  const ht = readFileSync(new URL('../public/.htaccess', import.meta.url), 'utf8');
  const semComentario = ht.split('\n').filter(l => !/^\s*#/.test(l) && l.trim());
  let nivel = 0;
  for (const l of semComentario) {
    if (/^\s*<IfModule /.test(l)) nivel++; else if (/^\s*<\/IfModule>/.test(l)) nivel--;
    else assert.ok(nivel > 0, `fora de <IfModule>: ${l.trim()}`);
  }
  assert.equal(nivel, 0);
  assert.match(ht, /sw\\\.js/); assert.match(ht, /no-cache/); assert.match(ht, /\(contador\|progresso\|ia-busca\)\\\.php[\s\S]*no-store/);
  // páginas dos carros raros
  const pg = readFileSync(new URL('../scripts/gerar-paginas.mjs', import.meta.url), 'utf8');
  assert.ok(pg.includes('guia/carros-raros/${sl}/') && pg.includes("gravar('guia/carros-raros/'"), 'página de cada carro raro e o índice');
  for (const x of ['GRUPOS_RAROS', 'fichaDoJogoDe', 'CAMPOS_DO_JOGO', 'textoCampoJogo', 'setVeiculos']) assert.match(app, new RegExp(`export (const|function) ${x}\\b`), `${x} exportado para as páginas`);
});

test('mais leve (3.16): janelas pouco usadas num pedaço à parte, com aviso se não carregar', () => {
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const jan = readFileSync(new URL('../src/telas/janelas.tsx', import.meta.url), 'utf8');
  const JANELAS = ['HelpModal', 'CodigoModal', 'DatasetModal', 'MarkerEditorModal', 'CustomMarkerModal', 'SaveModal', 'ProgressModal', 'ReportModal', 'NovidadesModal', 'PixModal', 'InstalarIphoneModal', 'ContribuirModal'];
  for (const n of JANELAS) {
    assert.match(jan, new RegExp(`export function ${n}\\(`), `${n} mora em telas/janelas.tsx`);
    assert.doesNotMatch(app, new RegExp(`function ${n}\\(`), `${n} saiu do App.tsx`);
    assert.match(app, new RegExp(`const ${n} = janela\\('${n}'\\)`), `${n} entra por React.lazy`);
  }
  assert.ok(!app.split('\n').some(l => /^import .*telas\/janelas/.test(l) && !/^import type /.test(l)), 'o App não importa as janelas direto (só por import())');
  assert.match(app, /import\('\.\/telas\/janelas'\)/);
  assert.match(app, /<Suspense fallback=\{null\}>/);
  assert.match(app, /function SemJanela[\s\S]{0,900}Recarregar a página/, 'sem internet: aviso com Recarregar, a tela não quebra');
  assert.match(app, /requestIdleCallback/, 'o pedaço vem em segundo plano depois que o mapa abre (fica guardado para usar offline)');
});

test('"Eu sei como faz" e reportar (3.17): sem servidor de contas, o texto vai pronto por mensagem no Instagram', () => {
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const jan = readFileSync(new URL('../src/telas/janelas.tsx', import.meta.url), 'utf8');
  assert.match(app, /export const ContribuirCtx = createContext/);
  assert.match(app, /<ComunidadeConta m=\{m\} perguntas=\{g\.faltaSaber \?\? \[\]\} \/>/);
  assert.match(app, /data-eu-sei/); assert.match(app, /data-falta-saber/);
  assert.match(jan, /copiarTexto\(textoDaDica\([\s\S]{0,80}\)\);\s*window\.open\(AUTOR\.instagram/, 'dica: copia e abre o Instagram');
  assert.match(jan, /Não copiei de outro site, guia ou vídeo/, 'quem manda confirma que a dica é dele');
  assert.match(jan, /export function ReportModal[\s\S]{0,2500}copiarTexto\(texto\)[\s\S]{0,120}window\.open\(AUTOR\.instagram/, 'reportar: copia e abre o Instagram');
  assert.doesNotMatch(jan, /ModerarModal|moderador/i, 'sem moderação (não tem mais login)');
  const lim = app.match(/LIMITE_DICA = \{ min: (\d+), max: (\d+), apelido: (\d+) \}/);
  assert.ok(lim && Number(lim[1]) === 20 && Number(lim[2]) === 1500);
  const priv = readFileSync(new URL('../public/privacidade.html', import.meta.url), 'utf8');
  assert.match(priv, /Eu sei como faz/); assert.match(priv, /acessos houve em cada dia/);
});

test('acessos por dia (3.16): contador.php guarda os dias e a página estatisticas.html mostra o gráfico', async () => {
  const php = readFileSync(new URL('../public/contador.php', import.meta.url), 'utf8');
  assert.match(php, /\$acao !== 'dias'/); assert.match(php, /America\/Sao_Paulo/); assert.match(php, /\$MAX_DIAS = 400/);
  assert.match(php, /\$MAX_POR_HORA\) \{[\s\S]{0,400}\$dados\['dias'\]\[\$d\]/, 'o dia só soma quando o total soma (mesma regra)');
  const html = readFileSync(new URL('../public/estatisticas.html', import.meta.url), 'utf8');
  assert.match(html, /<meta name="robots" content="noindex,nofollow">/);
  assert.match(html, /<script type="module" src="estatisticas\.js">/);
  const E = await import('../public/estatisticas.js');
  assert.equal(E.hojeEm(new Date('2026-11-30T02:30:00Z')), '2026-11-29', 'dia em Brasília (UTC-3)');
  assert.equal(E.somarDias('2026-03-01', -1), '2026-02-28');
  const serie = E.serieDeDias({ '2026-11-29': 12, '2026-11-28': 5, '2026-11-20': 30, '2026-10-01': 99 }, 10, '2026-11-29');
  assert.equal(serie.length, 10); assert.equal(serie[0].dia, '2026-11-20'); assert.equal(serie[3].visitas, 0, 'dia sem registro vale 0');
  const r = E.resumo(serie);
  assert.deepEqual([r.soma, r.hoje, r.ontem, r.melhor.dia, r.media7, r.comAcesso], [47, 12, 5, '2026-11-20', 2.4, 3]);
  assert.match(E.graficoSvg(serie, '2026-11-29'), /class="barra hoje"/);
  // com PHP instalado, roda o contador de verdade num arquivo temporário (sem PHP, só a leitura acima)
  const { execFileSync } = await import('node:child_process');
  const { mkdtempSync, copyFileSync, rmSync } = await import('node:fs');
  const { tmpdir } = await import('node:os'); const { join } = await import('node:path');
  let temPhp = true;
  try { execFileSync('php', ['-v'], { stdio: 'ignore' }); } catch { temPhp = false; }
  if (!temPhp) return;
  const dir = mkdtempSync(join(tmpdir(), 'contador-'));
  try {
    copyFileSync(new URL('../public/contador.php', import.meta.url), join(dir, 'contador.php'));
    const rodar = (acao, metodo, ua) => JSON.parse(execFileSync('php', ['-r', `$_GET=['acao'=>'${acao}','n'=>'30'];$_SERVER['REQUEST_METHOD']='${metodo}';$_SERVER['REMOTE_ADDR']='10.0.0.1';$_SERVER['HTTP_USER_AGENT']='${ua}';include '${join(dir, 'contador.php').replace(/'/g, "\\'")}';`], { encoding: 'utf8' }));
    rodar('somar', 'POST', 'a'); rodar('somar', 'POST', 'b'); rodar('somar', 'POST', 'a');
    const d = rodar('dias', 'GET', 'a');
    assert.equal(d.total, 202, 'dois aparelhos, o mesmo de novo não soma');
    assert.deepEqual(Object.values(d.dias), [2]);
    assert.match(Object.keys(d.dias)[0], /^\d{4}-\d{2}-\d{2}$/);
  } finally { rmSync(dir, { recursive: true, force: true }); }
});

test('páginas dos eventos mais procurados (3.16): série numa página só, mesmo nome numa página só', () => {
  const pg = readFileSync(new URL('../scripts/gerar-paginas.mjs', import.meta.url), 'utf8');
  assert.ok(pg.includes('guia/eventos/${gr.slug}/') && pg.includes("gravar('guia/eventos/'"), 'página de cada evento/série e o índice');
  assert.match(pg, /m\.guia\.cadeia \? `cadeia:\$\{m\.guia\.cadeia\.id\}` : `nome:\$\{slugify\(m\.title\)\}`/, 'agrupa por série ou pelo nome');
  assert.match(pg, /eventoProcurado = m => m\.subcategory === 'evento'/);
  assert.match(pg, /slugEv\.get\(m\.id\) \? ` · <a href="\.\.\/eventos\//, 'a lista de eventos aponta para o guia completo');
});

test('busca que entende apelido (3.18): ordem, plural, acento, nomes em inglês e palavra parecida', async () => {
  const B = await import('../src/busca.js');
  const docs = {
    skunk: B.indiceBusca(['Monstro do pântano', 'Skunk Ape', 'Grassrivers', 'Evento']),
    pe: B.indiceBusca(['Susto do Pé-grande', 'Bigfoot scare']),
    ouro: B.indiceBusca(['Pegassi Tempesta dourado', 'Gold Rush Tempesta', 'Carros raros e escondidos']),
    ovni: B.indiceBusca(['Mistério dos OVNIs', 'UFO Mystery']),
    nave: B.indiceBusca(['Avistamento de nave espacial']),
    hellion: B.indiceBusca(['Hellion', 'veiculo']),
    jacare: B.indiceBusca(['Jacaré gigante', 'gator']),
    vice: B.indiceBusca(['Ocean Drive', 'Vice City']),
    atm: B.indiceBusca(['Caixa eletrônico', 'ATM']),
    gato: B.indiceBusca(['Casa dos gatos']),
    catedral: B.indiceBusca(['Catedral']),
  };
  const busca = q => {
    let c = B.prepararBusca(q);
    let r = Object.entries(docs).filter(([, d]) => B.bateBusca(c, d)).map(([k]) => k);
    if (!r.length) { const c2 = B.buscaParecida(c, B.vocabularioDe(Object.values(docs))); if (c2) r = Object.entries(docs).filter(([, d]) => B.bateBusca(c2, d)).map(([k]) => k); }
    return r.sort();
  };
  assert.deepEqual(busca('ovni'), ['nave', 'ovni'], 'OVNI também acha UFO e nave espacial');
  assert.deepEqual(busca('UFO'), ['nave', 'ovni']);
  assert.deepEqual(busca('pé grande'), ['pe', 'skunk'], 'pé grande, bigfoot e skunk ape são o mesmo bicho para quem procura');
  assert.deepEqual(busca('pe-grande'), ['pe', 'skunk'], 'hífen não atrapalha');
  assert.deepEqual(busca('carro de ouro'), ['ouro']); assert.deepEqual(busca('ouro carro'), ['ouro'], 'palavras em qualquer ordem');
  assert.deepEqual(busca('jacarés'), ['jacare'], 'plural e acento');
  assert.deepEqual(busca('ellion'), ['hellion'], 'pedaço do nome continua valendo');
  assert.deepEqual(busca('miami'), ['vice'], 'nome real da cidade');
  assert.deepEqual(busca('atm'), ['atm']); assert.deepEqual(busca('caixa eletronico'), ['atm']);
  assert.deepEqual(busca('cat'), ['catedral', 'gato'], 'o que o jogador digita vale em qualquer lugar; o apelido "cat" só como palavra inteira');
  assert.deepEqual(busca('skunck'), ['skunk'], 'uma letra errada');
  assert.deepEqual(busca('tempseta'), ['ouro'], 'letras trocadas');
  assert.deepEqual(busca('xyzw'), []);
  assert.equal(B.prepararBusca('   '), null);
  assert.equal(B.singular('missoes'), 'missao'); assert.equal(B.singular('flores'), 'flor'); assert.equal(B.singular('ovnis'), 'ovni'); assert.equal(B.singular('gas'), 'gas');
  assert.equal(B.distancia('skunck', 'skunk'), 1); assert.equal(B.distancia('tempseta', 'tempesta'), 1); assert.ok(B.distancia('casa', 'cobra') > 2);
  const c = B.prepararBusca('tempesta');
  assert.ok(B.notaBusca(c, 'Pegassi Tempesta') > B.notaBusca(c, 'Gold Rush'), 'o nome que tem a palavra vem primeiro');
  for (const g of B.APELIDOS) for (const t of g) assert.equal(t, B.normBusca(t), `apelido já normalizado: ${t}`);
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  assert.match(app, /export function consultaDe\(texto: string\)/);
  assert.match(app, /bateBusca\(consulta, SEARCH_INDEX\.get\(m\.id\)/, 'a lista e o mapa usam a mesma busca');
  assert.match(app, /data-busca-parecida/, 'avisa quando mostra resultado parecido');
});

test('bairros (3.19): conversão do Open GTA 6 Map, contorno simplificado e o bairro de cada ponto', async () => {
  const { compilarBairros, ogParaMapa, simplificar } = await import('../scripts/lib/og-geo.mjs');
  const { bairroEm, dentroDoAnel } = await import('../src/bairros.js');
  // quadrado na base: (300..340, 400..440) com um ponto a mais no meio de um lado (sai na simplificação)
  const q = [[300, 400], [320, 400.01], [340, 400], [340, 440], [300, 440], [300, 400]];
  const peq = [[310, 410], [320, 410], [320, 420], [310, 420]];
  const { bairros } = compilarBairros([{ name: ' Grande  Bairro ', x: 320, y: 420, rings: [q] }, { name: 'Pequeno', x: 315, y: 415, rings: [peq] }, { name: '', rings: [q] }, { name: 'Sem anel', rings: [] }]);
  assert.deepEqual(bairros.map(b => b[0]), ['Pequeno', 'Grande Bairro'], 'nome limpo, sem os vazios, do menor para o maior');
  const [, rotulo, aneis] = bairros[1];
  assert.equal(aneis[0].length, 8, '4 cantos, sem repetir o primeiro e sem o ponto que não muda o desenho');
  assert.deepEqual(rotulo, ogParaMapa([320, 420]).map(v => Math.round(v * 10) / 10));
  const dentro = ogParaMapa([330, 430]), noPequeno = ogParaMapa([315, 415]), fora = ogParaMapa([350, 430]);
  assert.equal(bairroEm(bairros, dentro), 'Grande Bairro');
  assert.equal(bairroEm(bairros, noPequeno), 'Pequeno', 'onde se sobrepõem, vale o menor');
  assert.equal(bairroEm(bairros, fora), '');
  assert.equal(bairroEm(bairros, [NaN, 1]), '');
  assert.ok(dentroDoAnel([0, 0, 10, 0, 10, 10, 0, 10], 5, 5)); assert.ok(!dentroDoAnel([0, 0, 10, 0, 10, 10, 0, 10], 15, 5));
  assert.deepEqual(simplificar([[0, 0], [1, 0.01], [2, 0]], 0.1), [[0, 0], [2, 0]]);
  assert.throws(() => compilarBairros({}), /lista/);
  // o arquivo gerado no repositório tem o formato que o app espera
  const ts = readFileSync(new URL('../src/bairros-base.ts', import.meta.url), 'utf8');
  assert.match(ts, /export const BAIRROS: BairroLinha\[\] = \[/);
  const linhas = ts.split('\n').filter(l => /^ {2}\["/.test(l)).map(l => JSON.parse(l.trim().replace(/,$/, '')));
  assert.ok(linhas.length >= 3);
  for (const [nome, r, an] of linhas) { assert.equal(typeof nome, 'string'); assert.equal(r.length, 2); assert.ok(an.every(a => a.length >= 6 && a.length % 2 === 0)); }
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  assert.match(app, /REGION\[m\.region\]\.label, bairroDe\(m\)/, 'o bairro entra na busca');
  assert.match(app, /const b = bairroDe\(m\);/, 'e no "onde fica"');
});

test('ruas (3.19): cruzamento vira esquina, ponta solta se liga, pedaço perto ganha ponte e a rota segue as ruas', async () => {
  const { compilarRuas, ogParaMapa } = await import('../scripts/lib/og-geo.mjs');
  const R = await import('../src/ruas.js');
  // coordenadas da base: x do mapa = (x − 175,47) / 0,447 → 400 na base ≈ 502 no mapa
  const L = (kind, ...pts) => ({ type: 'Feature', properties: { kind }, geometry: { type: 'LineString', coordinates: pts } });
  const ruas = { type: 'FeatureCollection', features: [
    L('street', [400, 400], [440, 400]),                // A: horizontal
    L('street', [420, 380], [420, 420]),                // B: cruza A no meio, sem ponto em comum
    L('minor', [440.5, 400], [440.5, 380]),             // C: começa a 0,5 da ponta de A (≈ 1,1 unidade): se liga
    L('highway', [380, 390], [460, 390]),               // D: rodovia passa por cima de B: não vira esquina
    L('street', [442.5, 380], [470, 380]),              // E: começa ~5 unidades depois de C: vira ponte
    L('street', [600, 600], [601, 600]),                // F: pedacinho isolado e pequeno: sai
  ] };
  const { grafo, relatorio } = compilarRuas(ruas, { minimo: 2 });
  assert.equal(relatorio.cruzamentos, 2, 'A×B (os dois lados), e a rodovia não');
  assert.ok(relatorio.pontasLigadas >= 1, 'a ponta de C se liga em A');
  assert.equal(relatorio.pedacos, 3, 'rede de ruas + rodovia sozinha + o pedacinho F');
  const g = R.lerRuas(JSON.parse(JSON.stringify(grafo)));
  assert.ok(g && g.nos === relatorio.nos && g.ligacoes === relatorio.ligacoes);
  // da ponta oeste de A até a ponta de E: precisa passar pela esquina de C e pela ponte
  const a = ogParaMapa([400, 400]), e = ogParaMapa([470, 380]), b = ogParaMapa([420, 380]);
  const r1 = R.rotaPelasRuas(g, [a, e]);
  assert.equal(r1.retos, 0, 'achou caminho pelas ruas');
  assert.ok(r1.unidades > r1.reta, 'pelas ruas é mais longo que a reta');
  assert.deepEqual(r1.pontos[0], a); assert.deepEqual(r1.pontos.at(-1), e);
  const r2 = R.rotaPelasRuas(g, [a, b]);
  assert.equal(r2.retos, 0); assert.ok(Math.abs(r2.unidades - (Math.hypot(b[0] - ogParaMapa([420, 400])[0], b[1] - ogParaMapa([420, 400])[1]) + Math.hypot(a[0] - ogParaMapa([420, 400])[0], a[1] - ogParaMapa([420, 400])[1]))) < 0.5, 'vira na esquina A×B');
  const r3 = R.rotaPelasRuas(g, [a, [5, 5]]);
  assert.equal(r3.retos, 1, 'longe de qualquer rua: linha reta');
  assert.deepEqual(r3.pontos, [a, [5, 5]]);
  assert.equal(R.rotaPelasRuas(null, [a, e]).retos, 1, 'sem o grafo: reta');
  assert.equal(R.lerRuas({ n: [1, 2, 3], e: [] }), null); assert.equal(R.lerRuas({ n: [0, 0, 10, 0], e: [0, 5] }), null, 'nó fora do grafo');
  assert.equal(R.lerRuas(null), null);
  assert.equal(R.textoDistancia(50), '720 m'); assert.equal(R.textoDistancia(300), '4,3 km'); assert.equal(R.textoDistancia(1000), '14 km');
  assert.throws(() => compilarRuas({}), /features/);
  // o arquivo gerado no repositório: formato certo e quase tudo numa rede só
  const arq = JSON.parse(readFileSync(new URL('../public/data/ruas.json', import.meta.url), 'utf8'));
  assert.equal(arq.tipo, 'ruas'); assert.match(arq.fonte.credito, /Open GTA 6 Map/);
  const G = R.lerRuas(arq);
  assert.ok(G && G.nos > 5000, 'grafo lido');
  assert.ok(G.tamanho[G.maior] / G.nos > 0.85, 'a rede principal tem quase todos os nós');
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  assert.match(app, /fetch\('data\/ruas\.json'\)/, 'o grafo só carrega quando precisa (na primeira rota)');
  assert.match(app, /rota=\{desenhoRota\?\.pontos \?\? null\}/);
});

test('o que mudou nos dados (3.19): compara com a última leitura, junta o dia e ignora leitura quebrada', async () => {
  const M = await import('../scripts/lib/mudancas.mjs');
  const V = await import('../src/mudancas.js');
  const pins = n => Array.from({ length: n }, (_, i) => ({ id: `p${i}`, subcategory: i % 2 ? 'bar' : 'evento', title: `Ponto ${i}` }));
  const gtadbTs = 'export const GTADB_BASE: GtadbLinha[] = [\n  ["L1","academia","Ajax Gym",1,2,"","",1,-1,""],\n  ["L2","bar","Bar \\"Zé\\"",1,2,"","",1,-1,""],\n];\nexport const GTADB_INSPIRA = {};';
  const wikiTs = 'export const MISSOES: WikiMissao[] = [\n  ["Prologue", 0, "", "", 0],\n  ["Gone Fishing", 1, "Cal", "", 0],\n];\nexport const TROFEUS_WIKI: WikiTrofeu[] = [\n  ["Vice Got a Price!", "platinum", 0, "x", ""],\n];';
  const d0 = M.coletar({ opengta6: { marcadores: pins(40) }, gtadbTs, wikiTs, veiculos: { veiculos: [{ id: 'v-1', title: 'Infernus' }] } });
  assert.equal(d0.opengta6.length, 40); assert.deepEqual(d0.gtadb.map(x => [x.id, x.sub, x.t]), [['gd-l1', 'academia', 'Ajax Gym'], ['gd-l2', 'bar', 'Bar "Zé"']]);
  assert.equal(d0.missoes, undefined, '3.23 (zero spoiler): missão não entra no resumo'); assert.equal(d0.trofeus.length, 1); assert.equal(d0.veiculos[0].sub, 'veiculo');
  const antes = M.retrato(d0.opengta6);
  assert.deepEqual(Object.keys(antes), ['bar', 'evento']);
  // hoje: saíram p0 e p1, entraram p40 e p41
  const hoje = M.coletar({ opengta6: { marcadores: pins(42).slice(2) } }).opengta6;
  const r = M.compararFonte(antes, hoje);
  assert.deepEqual(r.entraram.map(x => x.id), ['p40', 'p41']); assert.deepEqual(r.sairam, { evento: 1, bar: 1 }); assert.equal(r.suspeito, '');
  assert.match(M.compararFonte(antes, M.coletar({ opengta6: { marcadores: pins(10) } }).opengta6).suspeito, /sumiram/, 'leitura quebrada não vira notícia');
  const resumo1 = M.registrar(null, { dia: '2026-11-30', entraram: r.entraram, sairam: r.sairam, total: 40 });
  assert.equal(resumo1.dias.length, 1); assert.deepEqual(resumo1.dias[0].entraram, { evento: 1, bar: 1 });
  const resumo2 = M.registrar(resumo1, { dia: '2026-11-30', entraram: [{ id: 'trofeu:x', sub: 'trofeu', t: 'X' }], sairam: {}, total: 40 });
  assert.equal(resumo2.dias.length, 1, 'mesmo dia: soma'); assert.equal(resumo2.dias[0].entraram.trofeu, 1); assert.equal(resumo2.dias[0].novos.length, 3);
  assert.equal(resumo1.dias[0].entraram.trofeu, undefined, 'não mexe no resumo antigo');
  const resumo3 = M.registrar(resumo2, { dia: '2026-12-01', entraram: [], sairam: {}, total: 40 });
  assert.equal(resumo3.dias.length, 1, 'dia sem mudança não entra');
  assert.equal(M.frase(r.entraram, r.sairam), '+2 pontos, 2 saíram'); assert.equal(M.frase([{ id: 'a', sub: 'trofeu' }], { bar: 1 }), '1 saiu · +1 troféu'); assert.equal(M.frase([], {}), '');
  // leitura no app
  const lido = V.mudancasValidas(resumo2);
  assert.equal(lido.dias[0].novos[0].titulo, 'Ponto 40'); assert.equal(V.pinsNa(lido.dias[0].entraram), 2);
  assert.equal(V.mudancasValidas({ tipo: 'outro', dias: [] }), null); assert.equal(V.mudancasValidas(null), null);
  assert.deepEqual(V.mudancasValidas({ tipo: 'mudancas', dias: [{ dia: 'ontem', entraram: { a: 1 } }, { dia: '2026-01-01', entraram: { 'X Y': 1 } }] }).dias, [], 'dia ou subcategoria estranhos saem');
  assert.deepEqual(V.mudancasValidas({ tipo: 'mudancas', dias: [{ dia: '2026-11-30', entraram: { missao: 1 }, novos: [['ms-x', 'Nome da missão', 'missao']] }] }).dias, [], '3.23: missão de resumo antigo não aparece');
  assert.equal(V.diaCurto('2026-11-30', new Date(2026, 10, 30)), '30/11'); assert.equal(V.diaCurto('2025-11-30', new Date(2026, 10, 30)), '30/11/2025');
  // o robô roda o resumo e grava estado e resumo; os dois ficam fora do zip do projeto
  const wf = readFileSync(new URL('../.github/workflows/atualizar-dados.yml', import.meta.url), 'utf8');
  assert.match(wf, /node scripts\/resumir-mudancas\.mjs/); assert.match(wf, /git add scripts\/estado/); assert.match(wf, /git add public\/data\/mudancas\.json/); assert.match(wf, /resumo-mudancas\.txt/);
  const jan = readFileSync(new URL('../src/telas/janelas.tsx', import.meta.url), 'utf8');
  assert.match(jan, /fetch\('data\/mudancas\.json'/); assert.match(jan, /data-mudancas/);
});

test('veículos novos do wiki (3.20): entram no catálogo com nome e classe, sem duplicar e sem enxurrada', async () => {
  const { incluirNovosVeiculos } = await import('../scripts/lib/veiculos-novos.mjs');
  const classes = ['Esportivos e supercarros', 'Musculosos e de luxo'];
  const arq = { veiculos: [{ id: 'v-kit-car', title: 'Kit Car', ficha: { classe: 'Esportivos e supercarros' } }], fonteDaLista: { data: '2026-11-27' } };
  const novos = [
    { id: 'v-vapid-dominator', titulo: 'Vapid Dominator', href: '/w/Dominator', classe: 1, novo: 1 },
    { id: 'v-kit-car', titulo: 'Kit Car', classe: 0, novo: 1 },                  // já está
    { id: 'v-kit-car-2', titulo: 'Kit Car', classe: 0, novo: 1 },                // mesmo nome e classe com outro id: não duplica
    { id: 'v-classe-estranha', titulo: 'X', classe: -1, novo: 0 },               // classe desconhecida
    { id: 'V Errado', titulo: 'Y', classe: 0, novo: 0 },                         // id fora do padrão
    { id: 'v-vapid-dominator', titulo: 'Vapid Dominator', classe: 1, novo: 1 },  // repetido na tabela
    { id: 'v-pegassi-reaper', titulo: 'Pegassi Reaper', href: "/w/Reaper's_Car", classe: 0, novo: 0 },
  ];
  const r = incluirNovosVeiculos(arq, novos, classes, { hoje: '2026-11-30' });
  assert.equal(r.motivo, '');
  assert.deepEqual(r.adicionados.map(v => v.id), ['v-vapid-dominator', 'v-pegassi-reaper']);
  assert.deepEqual(arq.veiculos[1], { id: 'v-vapid-dominator', title: 'Vapid Dominator', estreia: 'novo', status: 'nao-verificado', ficha: { classe: 'Musculosos e de luxo' }, fonte: 'Nome e classe: GTA Wiki (CC BY-NC-SA 3.0)', fonteUrl: 'https://gta.wiki/w/Dominator', atualizadoEm: '2026-11-30' });
  assert.equal(arq.veiculos[2].estreia, 'retorno'); assert.equal(arq.veiculos[2].fonteUrl, 'https://gta.wiki/w/Reaper%27s_Car');
  assert.equal(arq.fonteDaLista.data, '2026-11-30');
  const muitos = Array.from({ length: 41 }, (_, i) => ({ id: `v-carro-${i}`, titulo: `Carro ${i}`, classe: 0, novo: 1 }));
  const r2 = incluirNovosVeiculos(arq, muitos, classes);
  assert.equal(r2.adicionados.length, 0); assert.match(r2.motivo, /41 de uma vez/);
  assert.equal(arq.veiculos.length, 3, 'nada entrou');
  const script = readFileSync(new URL('../scripts/baixar-imagens-veiculos.mjs', import.meta.url), 'utf8');
  assert.match(script, /incluirNovosVeiculos\(arq, novosNoWiki, classes\)/, 'o modo --fichas (robô) inclui os novos antes de ler as fichas');
});

test('fotos do jogo do gtadb (3.20): marca 64 no arquivo gerado e a foto vem do GitHub do gtadb', () => {
  const py = readFileSync(new URL('../scripts/gerar_gtadb.py', import.meta.url), 'utf8');
  assert.match(py, /flags \|= 64/);
  const ts = readFileSync(new URL('../src/gtadb-base.ts', import.meta.url), 'utf8');
  const linhas = ts.split('\n').filter(l => /^ {2}\["L/.test(l)).map(l => JSON.parse(l.trim().replace(/,$/, '')));
  assert.ok(linhas.some(l => l[7] & 64), 'tem pin com foto');
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  assert.match(app, /GTADB_FOTOS = 'https:\/\/raw\.githubusercontent\.com\/rolux\/gtadb\.org\/main\/map\/photos\/6\/'/);
  assert.match(app, /flags & 64 && \/\^L\\d\{1,6\}\$\/\.test\(chave\)/, 'só chave do gtadb vira endereço de foto');
  assert.ok(!/,rl\.jpg/.test(app), 'a foto da vida real fica de fora');
});

test('notas do robô (3.20): última mudança e o que falta classificar, para a release', async () => {
  const { notasRobo } = await import('../scripts/lib/notas-robo.mjs');
  assert.equal(notasRobo({}), '');
  const t = notasRobo({
    mudancas: { dias: [{ dia: '2026-11-30', entraram: { evento: 3, veiculo: 2 }, sairam: { bar: 1 } }] },
    opengta6: { ignorados: { 'other:wyman-part': 4 }, traduzidos: { descricoesEmIngles: 12 } },
    gtawiki: { semRegra: { Ilayda: 1, 'Still Waters': 2 } },
  });
  assert.match(t, /\*\*Última mudança nos dados \(30\/11\/2026\):\*\* \+3 pontos, 1 saiu, \+2 veículos\./);
  assert.match(t, /tipos novos sem regra.*other:wyman-part \(4\)/);
  assert.match(t, /12 descrições ainda em inglês/);
  assert.match(t, /páginas sem regra.*Still Waters \(2\), Ilayda \(1\)/);
  const wf = readFileSync(new URL('../.github/workflows/gerar-site.yml', import.meta.url), 'utf8');
  assert.match(wf, /NOTAS_ROBO=\$\(node scripts\/notas-robo\.mjs/);
  const dados = readFileSync(new URL('../.github/workflows/atualizar-dados.yml', import.meta.url), 'utf8');
  assert.match(dados, /cron: '17 3,15,21 \* \* \*'/, 'bases do GitHub 4 vezes por dia');
  assert.equal((dados.match(/github\.event\.schedule == '17 9 \* \* \*'/g) ?? []).length, 3, 'o wiki (missões, veículos e fotos), uma vez por dia');
});

test('aba Novidades (3.20.1): o mapa mostra só o que é novo, e abrir a ficha tira da aba', () => {
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  assert.match(app, /\{ id: 'novos', label: 'Novidades' \}/, 'aba no topo');
  assert.match(app, /if \(modoNovosSet\) return source\.filter\(m => m\.id === selectedId \|\| modoNovosSet\.has\(m\.id\)\)/, 'no modo Novidades, só as novidades no mapa');
  assert.match(app, /setSelectedId\(id\);\n {4}vistoRef\.current\(id\);/, 'abrir a ficha marca como vista');
  assert.match(app, /data-aba-novos-n/, 'contador na aba');
  assert.match(app, /data-modo-novos-sair/, 'dá para voltar ao mapa todo');
  assert.match(app, /silenciosos: antes && \(antes\.versao \?\? 1\) < 2 \? veic : \[\]/, 'veículos de antes não viram novidade de uma vez');
  assert.match(app, /'desaparecidos', 'Turistas desaparecidos \(Port Gellhorn\)'/);
  const jan = readFileSync(new URL('../src/telas/janelas.tsx', import.meta.url), 'utf8');
  assert.ok(!/export function NovosModal/.test(jan), 'a janela antiga de "Novos" saiu (virou a aba)');
});

test('fotos (3.21): galeria, prédios sem nome com foto e fotos dos veículos que faltam', () => {
  const jan = readFileSync(new URL('../src/telas/janelas.tsx', import.meta.url), 'utf8');
  assert.match(jan, /export function FotosModal/); assert.match(jan, /loading="lazy"/); assert.match(jan, /data-fotos-mais/);
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  assert.match(app, /\{ id: 'fotos', label: 'Explorar por fotos'/, 'no dock');
  const py = readFileSync(new URL('../scripts/gerar_gtadb.py', import.meta.url), 'utf8');
  assert.match(py, /INTERESSA_SEM_NOME = \{'enterable'/);
  const ts = readFileSync(new URL('../src/gtadb-base.ts', import.meta.url), 'utf8');
  const linhas = ts.split('\n').filter(l => /^ {2}\["L/.test(l)).map(l => JSON.parse(l.trim().replace(/,$/, '')));
  // 3.25: "Prédios e endereços" saiu do mapa (e o gerador nem põe no site); o resto continua com foto quando tem
  assert.ok(linhas.length > 300 && !linhas.some(l => l[1] === 'predio'), 'nenhum prédio sem nada para fazer');
  assert.ok(linhas.some(l => l[7] & 64), 'lugares com foto continuam');
  const sc = readFileSync(new URL('../scripts/baixar-imagens-veiculos.mjs', import.meta.url), 'utf8');
  assert.match(sc, /x\.como === 'pagina' && !temFoto\(x\.id\)/, 'só quem não tem foto e só ligação pela página');
  assert.match(sc, /if \(APLICAR \|\| FALTANDO\) aplicar/);
  const wf = readFileSync(new URL('../.github/workflows/atualizar-dados.yml', import.meta.url), 'utf8');
  assert.match(wf, /baixar-imagens-veiculos\.mjs --fotos-faltando/); assert.match(wf, /git add public\/imagens\/veiculos/);
  assert.ok(!/,rl\.jpg/.test(app), 'foto da vida real do gtadb continua de fora');
});

test('passo a passo do primeiro acesso (3.22, 3.38): oferecido no convite da primeira visita, cada passo com o seu destaque', async () => {
  const jan = readFileSync(new URL('../src/telas/janelas.tsx', import.meta.url), 'utf8');
  assert.match(jan, /export function TourPrimeiroAcesso/);
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  assert.match(app, /const TOUR_KEY = 'o-corre:tour:v1'/);
  // 3.38: o passo a passo não abre mais por cima do convite: na 1ª visita o convite do mapa vazio oferece; quem já usava recebe o convite
  assert.match(app, /if \(!PRIMEIRA_VISITA\) setConviteTour\(true\);/, 'quem já usava: convite');
  assert.match(app, /data-convite-acao="tour"/, 'primeira visita: o convite do mapa vazio oferece o passo a passo');
  assert.match(app, /if \(location\.hash\.slice\(1\)\) return;/, 'link direto de um ponto não abre o passo a passo');
  assert.match(app, /onTour=\{abrirTour\}/, 'dá para rever pela Ajuda');
  // todo alvo dos passos existe na tela (o atributo ou o rótulo está no App)
  const bloco = jan.slice(jan.indexOf('export const PASSOS_TOUR'), jan.indexOf('export function TourPrimeiroAcesso'));
  const alvos = [...bloco.matchAll(/alvo(?:Celular)?: '([^']+)'/g)].map(m => m[1]);
  assert.ok(alvos.length >= 6);
  for (const a of alvos) {
    const m = a.match(/^\[data-([a-z-]+)(?:="([^"]+)")?\]$/) ?? a.match(/^nav\[aria-label="([^"]+)"\]$/);
    assert.ok(m, `alvo conhecido: ${a}`);
    const busca = a.startsWith('nav') ? `aria-label="${m[1]}"` : m[2] ? new RegExp(`data-${m[1]}(=\\{?["']${m[2]}["']\\}?|=\\{it\\.id\\})`) : `data-${m[1]}`;
    assert.ok(typeof busca === 'string' ? app.includes(busca) : busca.test(app), `o App tem o alvo ${a}`);
  }
});

test('gtadb (3.22): prédio sem nome com foto não engole o prédio com nome ao lado', async () => {
  const { spawnSync } = await import('node:child_process');
  const { mkdtempSync, rmSync } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const { join } = await import('node:path');
  const py = spawnSync('python3', ['--version']);
  if (py.status !== 0) return; // sem Python: o robô roda com Python, mas aqui pula
  const dir = mkdtempSync(join(tmpdir(), 'gtadb-'));
  const entrada = join(dir, 'landmarks.json'), saida = join(dir, 'base.ts');
  writeFileSync(entrada, JSON.stringify({
    L1: ['?, Washington Beach, Vice Beach', [1409.4, 2803.2], [1142, 720], '', null, null, ['enterable', 'retail'], '', []],
    L2: ["Aline's Thrift Store, Washington Beach, Vice Beach", [1410.4, 2804.2], null, '', null, null, ['retail'], '', []],
    L3: ['?, Ocean Beach, Vice Beach', [1600, 2600], null, '', null, null, ['residential'], '', []],
  }));
  const r = spawnSync('python3', [new URL('../scripts/gerar_gtadb.py', import.meta.url).pathname, entrada, saida], { cwd: new URL('..', import.meta.url).pathname, encoding: 'utf8' });
  assert.equal(r.status, 0, r.stderr);
  const linhas = readFileSync(saida, 'utf8').split('\n').filter(l => /^ {2}\["L/.test(l)).map(l => JSON.parse(l.trim().replace(/,$/, '')));
  // 3.25: prédio (com ou sem nome) não vai mais para o site: a limpeza tira, e o log do robô conta
  assert.deepEqual(linhas, [], 'prédios ficam de fora');
  assert.match(r.stdout, /fora do mapa \(limpeza\): [1-9]/);
  rmSync(dir, { recursive: true, force: true });
});

test('robô sem commit à toa (3.22.1): índice só regrava quando muda e troféu com outra maiúscula não vira notícia', async () => {
  const { gravarIndice } = await import('../scripts/lib/indice.mjs');
  const { mkdtempSync, rmSync } = await import('node:fs');
  const { tmpdir } = await import('node:os');
  const { join } = await import('node:path');
  const dir = mkdtempSync(join(tmpdir(), 'indice-'));
  const arq = join(dir, 'index.json');
  const og = { id: 'opengta6', arquivo: 'opengta6.json', total: 10, geradoEm: '2026-11-28T00:00:00.000Z' };
  const wiki = { id: 'gtawiki', arquivo: 'gtawiki.json', total: 5, geradoEm: '2026-11-30T00:00:00.000Z' };
  assert.equal(gravarIndice(arq, [og, wiki], new Date('2026-12-01T00:00:00Z')).gravou, true, 'primeira vez grava');
  const t1 = readFileSync(arq, 'utf8');
  assert.equal(gravarIndice(arq, [og], new Date('2026-12-02T00:00:00Z')).gravou, false, 'nada mudou: não regrava');
  assert.equal(readFileSync(arq, 'utf8'), t1, 'a data do índice fica igual');
  assert.equal(gravarIndice(arq, [{ ...wiki, total: 6 }], new Date('2026-12-03T00:00:00Z')).gravou, true, 'mudou: grava');
  const d = JSON.parse(readFileSync(arq, 'utf8'));
  assert.equal(d.atualizadoEm, '2026-12-03T00:00:00.000Z'); assert.deepEqual(d.fontes.map(f => f.id), ['opengta6', 'gtawiki'], 'mantém as outras bases');
  rmSync(dir, { recursive: true, force: true });
  const M = await import('../scripts/lib/mudancas.mjs');
  const ts = nome => `export const TROFEUS_WIKI: WikiTrofeu[] = [\n  ["${nome}", "bronze", 5, "x", ""],\n];`;
  const a = M.coletar({ wikiTs: ts('Top Of The World') }).trofeus, b = M.coletar({ wikiTs: ts('Top of the World') }).trofeus;
  const r = M.compararFonte(M.retrato(a), b);
  assert.equal(r.entraram.length, 0); assert.deepEqual(r.sairam, {}, 'só mudou a maiúscula: nada entrou nem saiu');
  const res = readFileSync(new URL('../scripts/resumir-mudancas.mjs', import.meta.url), 'utf8');
  assert.match(res, /if \(estado && \(estado\.versao \?\? 1\) < 3\) \{ delete antes\.missoes; delete antes\.trofeus; \}/, 'estado antigo: troféus viram base de novo, sem notícia');
  assert.match(res, /delete antes\.missoes;/, '3.23: missões saem do estado do robô');
});

test('3.24: carros e armas do GTA Town, easter eggs novos revisados e missão disfarçada fora', async () => {
  const gt = await import('../src/fontes/gtatown.js');
  // nomes de bases diferentes chegam na mesma chave
  assert.equal(gt.chaveNome("'90 Willard Lasso", 'Willard'), 'lasso 1990');
  assert.equal(gt.chaveNome('Lasso (1990)', 'Willard'), 'lasso 1990');
  assert.equal(gt.chaveNome("'32 Vapid Hustler", 'Vapid'), 'hustler 1932', 'ano de 2 dígitos: até 30 é 20xx, depois 19xx');
  assert.equal(gt.chaveNome("Pegassi Dante's Vitello"), 'pegassi dantes vitello');
  const regs = gt.registrosDe({ entries: [
    { name: 'Pegassi Vitello', manufacturer: 'Pegassi', speed: 8.2, acceleration: 8.4, handling: 8.2, offroad: 3.8, strength: 3, url: 'https://gtatown.com/garage/vehicles/pegassi-vitello' },
    { name: "Dante's Vitello", manufacturer: 'Pegassi', speed: 8.6, acceleration: 8.9, handling: 8.6, offroad: 3.8, strength: 3, url: 'https://gtatown.com/garage/vehicles/dantes-vitello' },
    { name: "'67 Vapid Dominator Buggy", manufacturer: 'Vapid', speed: 5, acceleration: 6.1, handling: 3.5, offroad: 6.7, strength: 3, url: 'https://gtatown.com/garage/vehicles/vapid-dominator-buggy-67' },
    { name: 'Golfer', manufacturer: 'Vapid', speed: null, url: 'https://gtatown.com/garage/vehicles/vapid-golfer' },
    { name: 'Sem link', speed: 5, url: 'https://outro-site.com/x' },
    { name: 'Vatra SMG', damage: 4.5, fire_rate: 7.2, range: 3.1, clip: 30, price: 2500, url: 'https://gtatown.com/arsenal/weapons/vatra-smg' },
  ] });
  assert.equal(regs.length, 5, 'registro sem link do GTA Town fica de fora (a licença pede o link)');
  const idx = gt.indice(regs);
  assert.equal(gt.acharRegistro(idx, "Pegassi Dante's Vitello")?.name, "Dante's Vitello", 'o fabricante na frente do nosso nome sai');
  assert.equal(gt.acharRegistro(idx, 'Vitello', 'Pegassi')?.name, 'Pegassi Vitello');
  assert.equal(gt.acharRegistro(idx, 'Dominator Buggy', 'Vapid')?.name, "'67 Vapid Dominator Buggy", 'sem ano do nosso lado, com ano do lado deles');
  const r = gt.aplicar([
    { id: 'a', title: 'Vitello do Dante', tituloOriginal: "Pegassi Dante's Vitello", ficha: { endereco: 'Vice City' } },
    { id: 'b', title: 'Golfer', ficha: {} },
    { id: 'c', title: 'Carro que não existe', ficha: { velocidade: 9 }, dadosGtaTown: 'https://gtatown.com/garage/vehicles/velho' },
  ], regs, { tipo: 'veiculo', campoNome: m => [m.tituloOriginal, m.title] });
  assert.equal(r.casados, 1);
  assert.deepEqual(r.itens[0].ficha, { endereco: 'Vice City', velocidade: 8.6, aceleracao: 8.9, asfalto: 8.6, offroad: 3.8, resistencia: 3 });
  assert.equal(r.itens[0].dadosGtaTown, 'https://gtatown.com/garage/vehicles/dantes-vitello', 'cada registro leva o próprio link');
  assert.equal(r.itens[1].dadosGtaTown, undefined, 'sem números no GTA Town, sem crédito');
  assert.deepEqual([r.itens[2].ficha, r.itens[2].dadosGtaTown], [{}, undefined], 'número antigo do GTA Town que não casou mais sai junto com o link');
  assert.deepEqual(gt.desempenhoArma(regs.find(e => e.name === 'Vatra SMG')), { dano: 4.5, cadencia: 7.2, alcance: 3.1, pente: 30, precoArma: 2500 });
  // o app: link visível "Data: GTA Town" junto das barras, grupo das armas só nas armas, link só para o GTA Town
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  assert.match(app, />Data: GTA Town<\/a>/);
  assert.doesNotMatch(app.slice(app.indexOf('data-credito-gtatown') - 50, app.indexOf('data-credito-gtatown') + 400), /nofollow|sponsored|ugc/, 'a licença pede link normal');
  assert.match(app, /subs: \['arma', 'arma-unica'\], gtatown: true/);
  assert.match(app, /const gt = urlGtaTown\(o\.dadosGtaTown\)/);
  assert.equal(gt.urlGtaTown('https://gtatown.com/garage/vehicles/x'), 'https://gtatown.com/garage/vehicles/x');
  assert.equal(gt.urlGtaTown('javascript:alert(1)'), '');
  // o robô roda todo dia (a licença pede dados com menos de 30 dias) e a página estática do catálogo leva o link
  const wf = readFileSync(new URL('../.github/workflows/atualizar-dados.yml', import.meta.url), 'utf8');
  assert.match(wf, /node scripts\/importar-gtatown\.mjs/);
  assert.equal(gt.FONTE_GTATOWN.validadeDias, 30);
  const pag = readFileSync(new URL('../scripts/gerar-paginas.mjs', import.meta.url), 'utf8');
  assert.match(pag, /Data: GTA Town<\/a>/);
  // easter eggs novos: tradução no dicionário e missão de personagem marcada como easter egg fora do mapa
  const dic = JSON.parse(readFileSync(new URL('../public/data/traducoes/opengta6-pt.json', import.meta.url), 'utf8'));
  assert.equal(dic.nomes['Pizza on the Roof (Breaking Bad reference)'], 'Pizza no telhado (referência a Breaking Bad)');
  assert.equal(dic.frases['Set: Ultra-Luxe;'], 'Coleção: Ultraluxo (Ultra-Luxe);', 'coleção traduzida, com o nome do jogo junto');
  assert.equal(dic.nomes["Pegassi Dante's Vitello"], 'Vitello do Dante');
  const { ehDaHistoria } = await import('../src/fontes/sem-historia.js');
  assert.equal(ehDaHistoria({ id: 'og-easter-egg-107', subcategory: 'easter' }), true, '"Buddy? Check on Kyle" é missão: sai');
  assert.equal(ehDaHistoria({ id: 'og-easter-egg-121', subcategory: 'easter' }), false);
  const { GUIAS_EASTER } = await import('../src/dados/easter-eggs.js');
  assert.match(GUIAS_EASTER['og-easter-egg-121'].recompensaOuReferencia.referencia, /Breaking Bad/);
  assert.equal(GUIAS_EASTER['og-easter-egg-107'], undefined);
  for (const [id, g] of Object.entries(GUIAS_EASTER)) for (const t of [...(g.etapas ?? []), ...(g.contexto ?? []), g.naFoto ?? '', g.recompensaOuReferencia?.explicacao ?? ''])
    assert.doesNotMatch(t, /\bmiss[ãa]o\b|cap[íi]tulo|hist[óo]ria principal/i, `${id}: nada da história no guia revisado`);
});

test('3.25 menos é mais: camadas que só enchem saem de todo lugar; 12 chips; dock enxuto no computador', async () => {
  const { SUBS_FORA, foraDoMapa } = await import('../src/dados/fora-do-mapa.js');
  // 3.28: só fica fora o que não ajuda em nada no jogo (prédios sem nada para fazer e pontos sem tipo)
  assert.deepEqual([...SUBS_FORA].sort(), ['outro', 'predio']);
  for (const s of ['onibus', 'recarga', 'atm', 'cafe', 'bar', 'comida-rua', 'restaurante', 'posto', 'lavajato', 'eletronico', 'celular', 'caixa', 'policia', 'hospital', 'bombeiros', 'trem', 'marina', 'heliponto', 'aeroporto', 'bairro', 'natural'])
    assert.ok(!SUBS_FORA.has(s), `${s} fica (ajuda na gameplay, a achar veículo ou a se situar)`);
  assert.equal(foraDoMapa({ subcategory: 'predio' }), true);
  assert.equal(foraDoMapa({ subcategory: 'onibus' }), false);
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const cats = app.slice(app.indexOf('export const CATEGORIES'), app.indexOf('\n];', app.indexOf('export const CATEGORIES')));
  for (const s of SUBS_FORA) assert.doesNotMatch(cats, new RegExp(`\\['${s}', '`), `${s} saiu do catálogo de camadas (o app descarta o ponto)`);
  assert.match(cats, /cat\('comida'/, '"Comer & beber" voltou (3.28)');
  // os dados publicados já vêm sem essas camadas
  for (const arq of ['opengta6.json', 'gtawiki.json']) {
    let pins = null;
    try { pins = JSON.parse(readFileSync(new URL(`../public/data/fontes/${arq}`, import.meta.url), 'utf8')).marcadores; } catch { /* sem o arquivo gerado */ }
    if (pins) assert.equal(pins.filter(foraDoMapa).length, 0, arq);
  }
  // 3.26: o dock da esquerda saiu; as ferramentas ficam num menu da coluna da direita (computador) e na folha "Mais" (celular)
  assert.doesNotMatch(app, /function DockMais\(|function Dock\(/, 'dock antigo saiu');
  assert.match(app, /data-ferramentas/);
  assert.match(app, /function FolhaMais\(/);
});

/* ---------- 3.26: famílias, desenhos de cada tipo, painel de camadas e ficha enxuta ---------- */
const importarTs = async (rel) => {
  const ts = await import('typescript').catch(() => import('/opt/npm-tools/node_modules/typescript/lib/typescript.js')).catch(() => null);
  if (!ts) return null;
  const js = ts.default.transpileModule(readFileSync(new URL(rel, import.meta.url), 'utf8'), { compilerOptions: { target: 99, module: 99 } }).outputText;
  return import('data:text/javascript;base64,' + Buffer.from(js).toString('base64'));
};

test('3.26 famílias: 6 famílias com cor e formato próprios; toda categoria cai numa família', async () => {
  const f = await importarTs('../src/dados/familias.ts');
  if (!f) return;
  assert.equal(f.FAMILIAS.length, 6);
  assert.equal(new Set(f.FAMILIAS.map(x => x.cor)).size, 6, 'cores diferentes');
  assert.equal(new Set(f.FAMILIAS.map(x => x.forma)).size, 6, 'formatos diferentes');
  assert.ok(!f.FAMILIAS.some(x => x.cor.toUpperCase() === f.COR_MARCA.toUpperCase()), 'o rosa da marca não é cor de família (fica para Salvar e botões principais)');
  for (const x of f.FAMILIAS) assert.match(x.shape, /^M[\d .,A-Za-z-]+Z$/, `${x.id}: contorno fechado`);
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const cats = app.slice(app.indexOf('export const CATEGORIES'), app.indexOf('\n];', app.indexOf('export const CATEGORIES')));
  for (const [, id] of cats.matchAll(/\n  cat\('([a-z-]+)'/g)) assert.ok(f.FAMILIA_DA_CATEGORIA[id], `categoria ${id} sem família`);
  assert.equal(f.familiaDe('cofres').id, 'grana');
  assert.equal(f.familiaDe('servicos', 'loja-armas').id, 'grana', 'loja de armas fica com as armas');
  assert.equal(f.corComAlfa('#FF8A1F', 0.5), 'rgba(255,138,31,0.5)');
});

test('3.26 desenhos: toda camada tem um desenho de tipo (sem cair no pino genérico)', async () => {
  const g = await importarTs('../src/dados/glifos.ts');
  if (!g) return;
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const cats = app.slice(app.indexOf('export const CATEGORIES'), app.indexOf('\n];', app.indexOf('export const CATEGORIES')));
  const subs = [...cats.matchAll(/\['([a-z0-9-]+)', '/g)].map(m => m[1]);
  assert.ok(subs.length > 100);
  const semDesenho = subs.filter(s => g.glifoDaCamada(s) === g.GLIFOS.pino && s !== 'pino');
  assert.deepEqual(semDesenho, [], 'camadas sem desenho próprio');
  for (const v of ['carro-luxo', 'carro', 'moto', 'barco', 'aviao', 'aereo']) assert.ok(g.GLIFOS[v], `veículo: ${v}`);
  for (const [id, gl] of Object.entries(g.GLIFOS)) assert.ok(Array.isArray(gl) && typeof gl[0] === 'string' && ((gl[0].length > 4) || (gl[1] ?? '').length > 4), `${id}: desenho válido (traço ou preenchimento)`);
});

test('3.26 painel de camadas: famílias com presets, tipos, refino dentro da família e "esconder o que já fiz"', () => {
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const cf = app.slice(app.indexOf('export function CamadasFamilias('), app.indexOf('\nfunction ', app.indexOf('export function CamadasFamilias(') + 10));
  for (const x of ['data-preset', 'data-familia-toggle', 'data-familia-abrir', 'data-grupo', 'data-refino', 'data-filtro="faltam"', 'data-camadas-todas', 'role="checkbox"'])
    assert.ok(cf.includes(x), x);
  assert.match(app, /function PainelCamadas\(/);
  assert.match(app, /data-estilo-mapa/, 'estilo do mapa na coluna da direita');
  assert.match(app, /data-camada-mapa/);
  assert.doesNotMatch(app.slice(app.indexOf('function MapViewport'), app.indexOf('function MapViewport') + 60000), /role="radiogroup" aria-label="Estilo do mapa"/, 'o seletor de estilo saiu de cima do zoom');
  assert.match(app, /mp-clu-tip/, 'agrupamento mostra o que tem dentro ao passar o mouse');
});

test('3.26 ficha enxuta: verbo por tipo, descrição sem repetir os destaques e nada de campo "a confirmar"', async () => {
  const ts = await import('typescript').catch(() => import('/opt/npm-tools/node_modules/typescript/lib/typescript.js')).catch(() => null);
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const pd = app.slice(app.indexOf('function PinDrawer('), app.indexOf('/* ---------- 7.7 Modais ---------- */'));
  for (const x of ['data-menu-ficha', 'data-codigo-cofre', 'data-cadeia', 'data-progresso-tipo', 'data-perto-daqui', 'data-acao="visitado"', 'data-acao="rota"', 'data-acao="proximo"', 'w-[420px]', 'data-ler-tudo'])
    assert.ok(pd.includes(x), x);
  for (const x of ['data-secao-nav', 'Coordenadas', 'Aproveite']) assert.ok(!pd.includes(x), `${x} saiu da ficha`);
  assert.doesNotMatch(app.slice(app.indexOf('function FichaView('), app.indexOf('const dataBR')), /de \{todos\.length\} campos|O que falta/, 'contador de campos saiu da ficha');
  assert.match(app, /camposJaMostrados\(m\)/, 'a ficha completa não repete o que já está no topo');
  if (!ts) return;
  // as funções puras do painel, isoladas do App
  const trecho = (ini, fim) => app.slice(app.indexOf(ini), app.indexOf(fim, app.indexOf(ini)));
  const fonte = [
    "const familiaDoPin = m => ({ id: m.f ?? 'colecao' });",
    trecho('export function verboDoPin(', '\n}\n') + '\n}',
    trecho('const ROTULOS_EM_DESTAQUE', '\n') ,
    trecho('export function descricaoDoPin(', '\n}\n') + '\n}',
  ].join('\n');
  const js = ts.default.transpileModule(fonte, { compilerOptions: { target: 99, module: 99 } }).outputText;
  const q = await import('data:text/javascript;base64,' + Buffer.from(js).toString('base64'));
  assert.equal(q.verboDoPin({ subcategory: 'cofre', category: 'cofres', f: 'grana' }), 'Já abri');
  assert.equal(q.verboDoPin({ subcategory: 'joalheria', category: 'roubos', f: 'grana' }), 'Já roubei');
  assert.equal(q.verboDoPin({ subcategory: 'receptador', category: 'roubos', f: 'grana' }), 'Já fui');
  assert.equal(q.verboDoPin({ subcategory: 'easter', category: 'misterios', f: 'misterios' }), 'Já fiz');
  assert.equal(q.verboDoPin({ subcategory: 'ponto', category: 'turismo', f: 'colecao' }), 'Já fotografei');
  assert.equal(q.verboDoPin({ subcategory: 'carta-ratface', category: 'cartas', f: 'colecao' }), 'Peguei');
  assert.equal(q.verboDoPin({ semLocal: true, subcategory: 'x', category: 'veiculos' }), 'Já dirigi');
  assert.equal(q.descricaoDoPin({ description: 'Segurança: alta; Valor do roubo: $8 mil; Fica nos fundos da loja', ficha: {} }), 'Fica nos fundos da loja');
  assert.equal(q.descricaoDoPin({ description: 'Código: 44017. Atrás do balcão.', ficha: { codigo: '44017' } }), 'Atrás do balcão.');
  assert.equal(q.descricaoDoPin({ description: 'Valor do roubo: $8.000. Entre pelos fundos', ficha: {} }), 'Entre pelos fundos');
  assert.equal(q.descricaoDoPin({ description: '', ficha: {} }), '');
});

/* ---------- 3.27: guia de ajuda do visitante ---------- */
test('3.27 guia de ajuda: partes e respostas com id único, desenhos que existem e busca que acha', async () => {
  const a = await importarTs('../src/dados/ajuda.ts');
  if (!a) return;
  assert.ok(a.SECOES_AJUDA.length >= 8, 'partes');
  const ids = a.SECOES_AJUDA.flatMap(s => s.itens.map(i => i.id));
  assert.equal(new Set(ids).size, ids.length, 'id único por resposta (vira âncora na página)');
  assert.equal(new Set(a.SECOES_AJUDA.map(s => s.id)).size, a.SECOES_AJUDA.length);
  for (const s of a.SECOES_AJUDA) {
    assert.ok(s.itens.length > 0 && s.resumo && s.curto, `${s.id} completa`);
    for (const i of s.itens) assert.ok(i.texto || i.passos?.length || i.lista?.length || i.visual, `${i.id} tem conteúdo`);
  }
  const ui = readFileSync(new URL('../src/telas/ajuda.tsx', import.meta.url), 'utf8');
  for (const v of new Set(a.SECOES_AJUDA.flatMap(s => s.itens.map(i => i.visual)).filter(Boolean))) assert.match(ui, new RegExp(`['\\s]${v}'?: Visual`), `desenho ${v} existe na janela`);
  // as partes que o visitante mais procura
  for (const q of ['codigo outro aparelho', 'rota de coleta', 'cofre', 'spoiler', 'instalar app', 'estrelinha dourada'])
    assert.ok(a.buscarAjuda(q).length > 0, `busca acha "${q}"`);
  assert.equal(a.buscarAjuda('codigo outro aparelho')[0].item.id, 'codigo', 'o título pesa mais na busca');
  assert.deepEqual(a.buscarAjuda('x'), [], 'uma letra não busca');
  // nada do visual antigo
  const texto = a.SECOES_AJUDA.flatMap(s => s.itens.map(i => a.textoDoItem({ ...i, busca: '' }))).join(' '); // as palavras de busca podem ter os nomes antigos
  for (const velho of [/\bdock\b/i, /barra de cima/i, /Marcar como visitado/, /canto de baixo/i, /segunda linha/i]) assert.doesNotMatch(texto, velho, `texto antigo: ${velho}`);
});

test('3.27 ajuda: abre por #ajuda e #ajuda/parte, pelo "?" e pelos botões; a página guia/como-usar/ sai do mesmo texto', () => {
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  assert.match(app, /location\.hash\.match\(\/\^#ajuda/, 'link #ajuda');
  assert.match(app, /e\.key === '\?'\) \{ e\.preventDefault\(\); abrirAjuda\(\)/);
  assert.doesNotMatch(app, /setModal\('ajuda'\)\s*[}),]/, 'todos os botões usam abrirAjuda');
  assert.match(app, /secao=\{ajudaSecao\}/);
  const jan = readFileSync(new URL('../src/telas/janelas.tsx', import.meta.url), 'utf8');
  assert.match(jan, /<GuiaAjuda /);
  assert.doesNotMatch(jan, /const FAQ: \[string, string\]\[\]/, 'a lista solta de perguntas saiu (está organizada em dados/ajuda.ts)');
  const pg = readFileSync(new URL('../scripts/gerar-paginas.mjs', import.meta.url), 'utf8');
  assert.ok(pg.includes("gravar('guia/como-usar/'") && pg.includes('SECOES_AJUDA'), 'página gerada do mesmo texto');
  assert.ok(pg.includes('href="como-usar/"'), 'link no índice do guia');
});

/* ---------- 3.28: o que ajuda na gameplay volta ao mapa; cada camada liga sozinha ---------- */
test('3.28 camadas de gameplay de volta: no catálogo, no painel, nos dados, desligadas ao abrir e fora dos 100%', () => {
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  const cats = app.slice(app.indexOf('export const CATEGORIES'), app.indexOf('\n];', app.indexOf('export const CATEGORIES')));
  const VOLTA = ['atm', 'posto', 'recarga', 'onibus', 'lavajato', 'cafe', 'bar', 'restaurante', 'comida-rua', 'eletronico', 'celular'];
  for (const s of VOLTA) {
    const def = cats.match(new RegExp(`\\['${s}', '[^']+', \\w+(, (\\w+))?`));
    assert.ok(def, `${s} no catálogo`);
    assert.ok(!def[2] || def[2] === 'undefined', `${s} sem total: é de consulta, não conta para os 100%`);
  }
  const imp = app.slice(app.indexOf('export const IMPORTANTES'), app.indexOf('];', app.indexOf('export const IMPORTANTES')));
  for (const s of VOLTA) assert.ok(!imp.includes(`'${s}'`), `${s} não abre junto com os importantes`);
  // cada camada aparece sozinha no painel (ex.: Meditação, dentro de Atividades)
  const cf = app.slice(app.indexOf('export function CamadasFamilias('), app.indexOf('\nfunction ', app.indexOf('export function CamadasFamilias(') + 10));
  assert.ok(cf.includes('data-camada={x}') && cf.includes('p.onSubs([x], !ligada)'), 'chip de cada camada');
  assert.match(app, /\.chip-camada\{/);
  // os dados publicados já trazem os pontos de volta
  let pins = null;
  try { pins = JSON.parse(readFileSync(new URL('../public/data/fontes/opengta6.json', import.meta.url), 'utf8')).marcadores; } catch { /* sem o arquivo gerado */ }
  if (pins) for (const s of ['atm', 'posto', 'onibus', 'cafe', 'bar', 'restaurante', 'comida-rua', 'meditacao']) assert.ok(pins.some(m => m.subcategory === s), `dados com ${s}`);
  const gtadb = readFileSync(new URL('../src/gtadb-base.ts', import.meta.url), 'utf8');
  // 3.38.9: o gtadb tirou os pontos de ônibus em 16/12 (os ids viraram "?"); eles continuam vindo da Open GTA 6 Map (conferido acima)
  for (const s of ['posto', 'bar', 'restaurante']) assert.ok(gtadb.includes(`","${s}","`), `gtadb com ${s}`); // os cafés do gtadb são lanchonetes (dá para roubar)
});

/* ---------- 3.29: a pasta do site se arruma sozinha (limpeza.php + arquivos-do-site.json) ---------- */
test('3.29 limpeza automática: deixa a pasta igual à lista, nunca toca nos dados e desiste quando algo está estranho', async () => {
  const { execFileSync } = await import('node:child_process');
  const fs = await import('node:fs');
  const os = await import('node:os');
  const path = await import('node:path');
  try { execFileSync('php', ['-v'], { stdio: 'ignore' }); } catch { return; } // sem PHP aqui: o resto do teste confere o código
  const LIMPEZA = new URL('../public/limpeza.php', import.meta.url);
  const montar = (lista, extras, opcoes = {}) => {
    const raiz = fs.mkdtempSync(path.join(os.tmpdir(), 'limpeza-'));
    const velho = new Date(Date.now() - 3600e3);
    const por = (rel, txt = 'x') => { const p = path.join(raiz, rel); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, txt); fs.utimesSync(p, velho, velho); };
    for (const f of lista) por(f);
    for (const f of extras) por(f);
    fs.copyFileSync(LIMPEZA, path.join(raiz, 'limpeza.php'));
    if (opcoes.semLista !== true) fs.writeFileSync(path.join(raiz, 'arquivos-do-site.json'), JSON.stringify({ versao: '9.9.9', gerado: 'agora', arquivos: [...lista, 'limpeza.php', 'arquivos-do-site.json'] }));
    return raiz;
  };
  const rodar = raiz => execFileSync('php', ['-r', "require 'limpeza.php'; o_corre_limpar();"], { cwd: raiz });
  const existe = (raiz, rel) => fs.existsSync(path.join(raiz, rel));
  const site = ['index.html', 'contador.php', 'sw.js', ...Array.from({ length: 60 }, (_, i) => `guia/p${i}/index.html`), 'assets/index-NOVO.js'];
  const dados = ['contador-dados/visitas.json', 'progresso-dados/abc.json', '.well-known/acme', 'error_log', 'google1a2b3c.html'];
  const lixo = ['assets/index-VELHO.js', 'guia/pagina-que-saiu/index.html', 'jogo/api/admin.php', 'o-corre-v1.0.0-site.zip', 'site.css'];

  // 1. caso normal: sai o lixo (e as pastas vazias), ficam o site e os dados
  let r = montar(site, [...dados, ...lixo]);
  const fora = fs.mkdtempSync(path.join(os.tmpdir(), 'fora-')); fs.writeFileSync(path.join(fora, 'nao-apague.txt'), 'x');
  fs.symlinkSync(fora, path.join(r, 'atalho'));
  rodar(r);
  for (const f of lixo) assert.ok(!existe(r, f), `apagou ${f}`);
  assert.ok(!existe(r, 'jogo'), 'pasta vazia some');
  for (const f of [...site, ...dados]) assert.ok(existe(r, f), `manteve ${f}`);
  assert.ok(fs.existsSync(path.join(fora, 'nao-apague.txt')), 'não segue atalho para fora da pasta');
  const feito = JSON.parse(fs.readFileSync(path.join(r, '.limpeza-feita'), 'utf8'));
  assert.equal(feito.apagados, lixo.length); assert.ok(feito.assinatura, 'marcou a versão como limpa');
  // de novo: não faz nada
  fs.writeFileSync(path.join(r, 'novo-lixo.txt'), 'x'); fs.utimesSync(path.join(r, 'novo-lixo.txt'), new Date(0), new Date(0));
  rodar(r); assert.ok(existe(r, 'novo-lixo.txt'), 'roda uma vez por versão');

  // 2. arquivo mexido agora há pouco (envio em andamento) espera
  r = montar(site, ['o-corre-v2.0.0-site.zip']);
  fs.utimesSync(path.join(r, 'o-corre-v2.0.0-site.zip'), new Date(), new Date());
  rodar(r);
  assert.ok(existe(r, 'o-corre-v2.0.0-site.zip'), 'zip recém-enviado fica para a próxima visita');
  assert.equal(JSON.parse(fs.readFileSync(path.join(r, '.limpeza-feita'), 'utf8')).esperando, 1);

  // 3. sem lista, ou lista curta: não apaga nada
  r = montar(site, lixo, { semLista: true }); rodar(r);
  for (const f of lixo) assert.ok(existe(r, f), `sem lista não apaga ${f}`);
  r = montar(['index.html', 'contador.php'], lixo); rodar(r);
  for (const f of lixo) assert.ok(existe(r, f), `lista curta não apaga ${f}`);

  // 4. apagaria mais da metade da pasta: desiste
  r = montar(site, Array.from({ length: 80 }, (_, i) => `outro-site/${i}.html`)); rodar(r);
  assert.ok(existe(r, 'outro-site/0.html'), 'desiste se for apagar demais');
  assert.match(JSON.parse(fs.readFileSync(path.join(r, '.limpeza-feita'), 'utf8')).desistiu, /apagaria 80/);
});

test('3.29 limpeza automática: ligada no contador, lista gerada no fim da montagem e protegida no .htaccess', () => {
  const contador = readFileSync(new URL('../public/contador.php', import.meta.url), 'utf8');
  assert.match(contador, /require_once __DIR__ \. '\/limpeza\.php'/);
  assert.ok(contador.indexOf("require_once __DIR__ . '/limpeza.php'") > contador.lastIndexOf("echo json_encode(array('total'"), 'limpa depois de responder');
  const lp = readFileSync(new URL('../public/limpeza.php', import.meta.url), 'utf8');
  for (const p of ["'contador-dados'", "'progresso-dados'", "'.well-known'", "'error_log'"]) assert.ok(lp.includes(p), `protege ${p}`);
  const pg = readFileSync(new URL('../scripts/gerar-paginas.mjs', import.meta.url), 'utf8');
  assert.ok(pg.indexOf('escreverListaDoSite();') > pg.indexOf("writeFileSync(join(DIST, 'sitemap.xml')"), 'a lista é a última coisa da montagem');
  assert.ok(pg.includes("['.limpeza-feita', '.limpeza-trava']") && pg.includes("'contador-dados', 'progresso-dados'"), 'nem o resultado da limpeza nem os dados dos jogadores vão no zip');
  assert.match(readFileSync(new URL('../public/.htaccess', import.meta.url), 'utf8'), /FilesMatch "\^\\\.limpeza"/);
  assert.match(readFileSync(new URL('../.github/workflows/gerar-site.yml', import.meta.url), 'utf8'), /arquivos-do-site\.json limpeza\.php/);
});

/* ---------- 3.30: a busca entende visual; "quase lá"; Monte o visual ---------- */
test('3.30 visuais: cada revista de estilo diz o que libera e de quem é (só quando a fonte diz)', async () => {
  const { visualDe, termosVisual, tipoNaBusca, personagemNaBusca, buscaDeVisual } = await import('../src/dados/visuais.js');
  const og = JSON.parse(readFileSync(new URL('../public/data/fontes/opengta6.json', import.meta.url), 'utf8')).marcadores.filter(m => m.subcategory === 'revista-estilo');
  assert.ok(og.length >= 40);
  const vs = og.map(m => ({ m, v: visualDe(m) }));
  // 3.37.1: a base cresce (o robô traz revistas novas), não um número fixo.
  // 3.38.9: e também pode tirar uma ou outra (em 19/12 a Open GTA 6 Map tirou a revista "embaixo da ponte"): folga para baixo
  assert.ok(vs.filter(x => x.v.tipo === 'tatuagem').length >= 12, 'pelo menos 12 revistas de tatuagem');
  const por = id => vs.find(x => x.m.id === id).v;
  assert.deepEqual(por('og-style-magazine-014'), { tipo: 'cabelo', personagem: null, nome: 'Mullet platinado com undercut' }, 'o cabelo platinado: a fonte não diz de quem é');
  assert.equal(por('og-magazine-080').personagem, 'jason', 'loiro-claro: "A revista do Jason"');
  assert.equal(por('og-magazine-034').tipo, 'barba');
  assert.equal(por('og-magazine-082').personagem, 'lucia', 'maquiagem é da Lucia');
  for (const { m, v } of vs) assert.ok(!/^(\(|da |de )/i.test(v.nome), `${m.id}: nome limpo (${v.nome})`);
  assert.equal(visualDe({ subcategory: 'cofre', title: 'Cofre' }), null);
  assert.match(termosVisual(por('og-magazine-080')), /cabelo .*jason/);
  assert.equal(tipoNaBusca(['cabelo', 'platinado', 'do', 'jason']), 'cabelo');
  assert.equal(personagemNaBusca(['cabelo', 'platinado', 'do', 'jason']), 'jason');
  assert.ok(buscaDeVisual(['tatuagem', 'caveira']) && !buscaDeVisual(['cofre', 'vice']));
  // nenhum nome de revista de estilo fica em inglês no mapa
  for (const { m } of vs) assert.doesNotMatch(m.title, /: (Rainbow|Zombie|Spiky|Rose High|Platinum|Men From|Hipster|Green &|Fairyland|Blonde-Brown|80s)/, `${m.id} traduzido`);
  const tr = JSON.parse(readFileSync(new URL('../public/data/traducoes/opengta6-pt.json', import.meta.url), 'utf8'));
  assert.equal(tr.nomes['Styling Magazine: Platinum Undercut Mullet'], 'Revista de estilo: mullet platinado com undercut', 'o robô traduz igual nas próximas vezes');
});

test('3.30 busca: "cabelo platinado do jason" acha o mullet (sem "jason"); apelidos de visual; quase lá', async () => {
  const b = await import('../src/busca.js');
  const { visualDe, termosVisual } = await import('../src/dados/visuais.js');
  const og = JSON.parse(readFileSync(new URL('../public/data/fontes/opengta6.json', import.meta.url), 'utf8')).marcadores;
  const docs = og.map(m => ({ m, d: b.indiceBusca([m.title, m.tituloOriginal ?? '', m.description ?? '', termosVisual(visualDe(m))]) }));
  const achar = q => { const c = b.prepararBusca(q); return docs.filter(x => b.bateBusca(c, x.d)).map(x => x.m.id); };
  const contar = c => docs.filter(x => b.bateBusca(c, x.d)).length;
  assert.ok(achar('cabelo platinado').includes('og-style-magazine-014'), 'acha o mullet platinado (e outros platinados, se o robô trouxer)');
  assert.deepEqual(achar('cabelo platinado do jason'), [], 'a fonte não diz que é do Jason');
  const quase = b.buscaSemUma(b.prepararBusca('cabelo platinado do jason'), contar);
  assert.deepEqual(quase.sem, ['jason'], 'tira o "jason" e avisa');
  assert.deepEqual(docs.filter(x => b.bateBusca(quase, x.d)).map(x => x.m.id), ['og-style-magazine-014']);
  assert.ok(achar('cabelo loiro do jason').includes('og-magazine-080'));
  assert.ok(achar('barba jason').length >= 5, 'barbas do Jason');
  assert.ok(achar('maquiagem lucia').length >= 5);
  assert.ok(achar('tatuagem caveira').length >= 1);
  assert.ok(achar('platinum mullet').includes('og-style-magazine-014'), 'o nome em inglês continua valendo');
  // palavra que não existe em lugar nenhum sai primeiro
  const z = b.buscaSemUma(b.prepararBusca('cofre xyzw'), contar);
  assert.deepEqual(z?.sem, ['xyzw']);
  assert.equal(b.buscaSemUma(b.prepararBusca('cofre'), contar), null, 'uma palavra só não tem o que tirar');
});

test('3.30 Monte o visual: catálogo, cartão na busca, quadro "Libera" na ficha e link #visual', () => {
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  assert.match(app, /data-busca-visual/, 'cartão de resposta na busca');
  assert.match(app, /data-busca-quase/, 'aviso da palavra tirada');
  assert.match(app, /return buscaSemUma\(c, contar\)/);
  assert.match(app, /data-libera/, 'a ficha diz o que a revista libera');
  assert.match(app, /#visual\(\?:/, 'link #visual');
  assert.match(app, /id: 'visual', label: 'Monte o visual/, 'nas Ferramentas');
  const v = readFileSync(new URL('../src/telas/visual.tsx', import.meta.url), 'utf8');
  for (const x of ['data-monte-o-visual', 'data-visual-filtro', 'data-visual-tipo', 'data-visual-faltam', 'data-visual-peguei', 'data-visual-ver-todos', 'A fonte não diz de quem'])
    assert.ok(v.includes(x), x);
  assert.match(readFileSync(new URL('../src/telas/janelas.tsx', import.meta.url), 'utf8'), /export \{ VisualModal \} from '\.\/visual'/);
});

/* ---------- 3.31: a busca entende a vida real (marcas, tipos); IA opcional pelo servidor ---------- */
test('3.31 busca: "ferrari vermelha" acha os Grotti e avisa da cor; marcas e tipos da vida real', async () => {
  const b = await import('../src/busca.js');
  const { marcaRealNaBusca, MARCAS_REAIS, CORES } = await import('../src/dados/marcas.js');
  const vs = JSON.parse(readFileSync(new URL('../public/data/veiculos.json', import.meta.url), 'utf8')).veiculos;
  const epoca = m => { const a = Number((`${m.ficha?.era ?? ''} ${m.title}`.match(/\b(19[0-9]{2}|20[0-2][0-9])/) ?? [])[1] ?? 0); return a && a < 1990 ? 'classico' : ''; };
  const docs = vs.map(m => ({ m, d: b.indiceBusca([m.title, 'veiculo', epoca(m), ...Object.values(m.ficha ?? {}).flatMap(v => (typeof v === 'string' ? [v] : Array.isArray(v) ? v : []))]) }));
  const contar = c => docs.filter(x => b.bateBusca(c, x.d)).length;
  const achar = q => { let c = b.prepararBusca(q); if (!contar(c)) c = b.buscaSemUma(c, contar) ?? c; return { c, fabs: [...new Set(docs.filter(x => b.bateBusca(c, x.d)).map(x => x.m.ficha?.fabricante))] }; };
  const fv = achar('ferrari vermelha');
  assert.deepEqual(fv.fabs, ['Grotti']); assert.deepEqual(fv.c.sem, ['vermelha'], 'tira a cor, não a marca');
  assert.deepEqual(achar('lamborghini').fabs, ['Pegassi']);
  assert.deepEqual(achar('porsche').fabs, ['Pfister']);
  assert.deepEqual(achar('moto harley').fabs, ['Western Motorcycle Company']);
  assert.deepEqual(achar('suv mercedes').fabs, ['Benefactor']);
  assert.ok(achar('carro classico').fabs.length > 5, 'clássico pelo ano do modelo');
  assert.ok(achar('conversivel').fabs.length >= 3);
  assert.deepEqual(marcaRealNaBusca(b.normBusca('Ferrari vermelha')), { real: 'Ferrari', gta: 'grotti' });
  assert.equal(marcaRealNaBusca('cofre vice beach'), null);
  assert.ok(CORES.has('vermelha') && !CORES.has('rosa') && !CORES.has('dourado'), 'rosa e dourado têm significado no mapa');
  // toda marca do GTA da lista existe no catálogo (nada de marca adivinhada)
  const fabricantes = new Set(vs.map(v => b.normBusca(String(v.ficha?.fabricante ?? ''))));
  for (const [gta, real] of MARCAS_REAIS) assert.ok(fabricantes.has(gta), `${real} → ${gta}: marca do catálogo`);
});

test('3.31 IA na busca: desligada sem chave; com chave, traduz, guarda no cache, limita e nunca devolve a chave', async () => {
  const { execFileSync, spawn } = await import('node:child_process');
  const fs = await import('node:fs');
  const os = await import('node:os');
  const path = await import('node:path');
  try { execFileSync('php', ['-v'], { stdio: 'ignore' }); } catch { return; }
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'ia-'));
  const site = path.join(base, 'home', 'public_html', 'mapa'); fs.mkdirSync(path.join(site, 'data'), { recursive: true });
  fs.copyFileSync(new URL('../public/ia-busca.php', import.meta.url), path.join(site, 'ia-busca.php'));
  fs.writeFileSync(path.join(site, 'data', 'vocabulario-ia.json'), JSON.stringify({ 'Marcas de veículos do jogo': ['Grotti'], 'Marcas da vida real e a do jogo inspirada nelas': ['Ferrari → Grotti'] }));
  // IA de mentira: devolve um JSON e guarda o que recebeu
  const falsa = path.join(base, 'falsa'); fs.mkdirSync(falsa);
  fs.writeFileSync(path.join(falsa, 'r.php'), `<?php
file_put_contents(__DIR__ . '/pedido.json', json_encode(['chave' => $_SERVER['HTTP_X_API_KEY'] ?? '', 'versao' => $_SERVER['HTTP_ANTHROPIC_VERSION'] ?? '', 'corpo' => json_decode(file_get_contents('php://input'), true)]));
$n = (int) @file_get_contents(__DIR__ . '/n.txt'); file_put_contents(__DIR__ . '/n.txt', $n + 1);
if (strpos(file_get_contents('php://input'), 'quebra') !== false) { http_response_code(401); echo '{"error":{"message":"invalid x-api-key: TESTE-SECRETO"}}'; exit; }
header('Content-Type: application/json');
echo json_encode(['content' => [['type' => 'text', 'text' => 'Aqui: {"buscas": ["grotti", "<script>x</script>", "esportivos", "quarta"], "resposta": "Ferrari não existe no GTA; procurei a <b>Grotti</b>."}']]]);`);
  const sobe = (dir, porta, rota) => { const p = spawn('php', ['-S', `127.0.0.1:${porta}`, '-t', dir, ...(rota ? [rota] : [])], { stdio: 'ignore' }); return p; };
  const pIa = sobe(falsa, 8941, path.join(falsa, 'r.php')), pSite = sobe(site, 8942);
  await new Promise(r => setTimeout(r, 700));
  const get = async (u, init) => { const r = await fetch(`http://127.0.0.1:8942/${u}`, init); return { status: r.status, j: await r.json().catch(() => null) }; };
  const post = q => get('ia-busca.php', { method: 'POST', body: JSON.stringify({ q }), headers: { 'content-type': 'application/json' } });
  try {
    // 1. sem o arquivo da chave: desligada, nada é enviado
    assert.deepEqual((await get('ia-busca.php?acao=status')).j, { ligada: false });
    assert.equal((await post('ferrari vermelha')).status, 404);
    // 2. com a chave fora da pasta pública
    fs.writeFileSync(path.join(base, 'home', 'o-corre-ia.php'), "<?php return ['chave' => 'TESTE-SECRETO', 'limite_por_hora' => 3, 'url' => 'http://127.0.0.1:8941/v1/messages'];");
    assert.deepEqual((await get('ia-busca.php?acao=status')).j, { ligada: true, provedor: 'anthropic', foto: true }, 'sem provedor: a URL /v1/messages é da Anthropic');
    const r1 = await post('ferrari vermelha');
    assert.equal(r1.status, 200);
    assert.deepEqual(r1.j.buscas, ['grotti', 'script x script', 'esportivos'], 'no máximo 3 buscas, sem HTML');
    assert.equal(r1.j.resposta, 'Ferrari não existe no GTA; procurei a Grotti.', 'sem HTML na resposta');
    const pedido = JSON.parse(fs.readFileSync(path.join(falsa, 'pedido.json'), 'utf8'));
    assert.equal(pedido.chave, 'TESTE-SECRETO'); assert.equal(pedido.versao, '2023-06-01');
    assert.equal(pedido.corpo.messages[0].content, '<pergunta>ferrari vermelha</pergunta>', 'só o texto da pergunta vai');
    assert.match(pedido.corpo.system, /Ferrari → Grotti/, 'manda o vocabulário do mapa');
    // 3. a mesma pergunta sai do cache (não chama a IA de novo)
    const r2 = await post('Ferrari vermelha');
    assert.equal(r2.j.cache, true); assert.equal(fs.readFileSync(path.join(falsa, 'n.txt'), 'utf8'), '1');
    // 4. erro da IA: não repassa a mensagem (que pode citar a chave)
    const r3 = await post('quebra tudo');
    assert.equal(r3.status, 502); assert.ok(!JSON.stringify(r3.j).includes('TESTE-SECRETO'));
    // 5. limite por hora (3 perguntas novas por aparelho)
    await post('outra pergunta');
    const r5 = await post('mais uma pergunta');
    assert.equal(r5.status, 429); assert.equal(r5.j.erro, 'limite-por-hora');
    // 6. a pasta de dados nasce protegida
    assert.ok(fs.existsSync(path.join(site, 'ia-dados', '.htaccess')));
  } finally { pIa.kill(); pSite.kill(); }
});

test('3.31 IA na busca: botão só com a IA ligada, resultados pela busca do site, privacidade e limpeza', () => {
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  for (const x of ['data-perguntar-ia', 'data-ia-resposta', "fetchComPrazo('ia-busca.php?acao=status'", 'data-busca-marca', 'termosDeEpoca(m)', 'o catálogo não guarda a cor dos veículos'])
    assert.ok(app.includes(x), x);
  assert.match(app, /iaOn && !comIa/, 'o botão só aparece com a IA ligada');
  assert.match(app, /const c = consultaDe\(b\)/, 'quem acha os pontos é a busca do site');
  assert.match(readFileSync(new URL('../public/privacidade.html', import.meta.url), 'utf8'), /IA na busca/);
  assert.match(readFileSync(new URL('../public/limpeza.php', import.meta.url), 'utf8'), /'ia-dados'/, 'a limpeza não apaga os dados da IA');
  const pg = readFileSync(new URL('../scripts/gerar-paginas.mjs', import.meta.url), 'utf8');
  assert.ok(pg.includes("'vocabulario-ia.json'") && pg.includes("'ia-dados'"));
});

test('3.32 IA grátis: Cloudflare (Qwen3 sem "pensar", troca de modelo, cota esgotada) e Gemini (pula o raciocínio)', async () => {
  const { execFileSync, spawn } = await import('node:child_process');
  const fs = await import('node:fs');
  const os = await import('node:os');
  const path = await import('node:path');
  try { execFileSync('php', ['-v'], { stdio: 'ignore' }); } catch { return; }
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'ia332-'));
  const vocab = JSON.stringify({ 'Marcas de veículos do jogo': ['Grotti', 'Pegassi'], 'Marcas da vida real e a do jogo inspirada nelas': ['Ferrari → Grotti'] });
  const novoSite = nome => {
    const home = path.join(base, nome), site = path.join(home, 'public_html', 'mapa');
    fs.mkdirSync(path.join(site, 'data'), { recursive: true });
    fs.copyFileSync(new URL('../public/ia-busca.php', import.meta.url), path.join(site, 'ia-busca.php'));
    fs.writeFileSync(path.join(site, 'data', 'vocabulario-ia.json'), vocab);
    return { home, site };
  };
  const cf = novoSite('cf'), gm = novoSite('gm');
  // serviços de mentira: Cloudflare (chat completions) e Gemini (generateContent); guardam cada pedido
  const falsa = path.join(base, 'falsa'); fs.mkdirSync(falsa);
  fs.writeFileSync(path.join(falsa, 'r.php'), `<?php
$cab = array_change_key_case(getallheaders(), CASE_LOWER);
$corpo = json_decode(file_get_contents('php://input'), true);
$uri = $_SERVER['REQUEST_URI'];
$todos = json_decode((string) @file_get_contents(__DIR__ . '/pedidos.json'), true) ?: [];
$todos[] = ['uri' => $uri, 'cab' => $cab, 'corpo' => $corpo];
file_put_contents(__DIR__ . '/pedidos.json', json_encode($todos));
header('Content-Type: application/json');
if (strpos($uri, '/accounts/') !== false) {
  $u = $corpo['messages'][1]['content'];
  if (strpos($u, 'cota') !== false) { http_response_code(429); echo '{"errors":[{"message":"you have used up your daily free allocation of 10,000 neurons"}]}'; exit; }
  if (strpos($u, 'sumiu') !== false && strpos($corpo['model'], 'qwen3') !== false) { http_response_code(404); echo '{"errors":[{"message":"No such model"}]}'; exit; }
  $txt = strpos($corpo['model'], 'qwen3') !== false ? '<think>a pessoa quer {algo}</think>{"buscas": ["grotti"], "resposta": "Procurei a Grotti."}' : '{"buscas": ["pegassi"], "resposta": "Reserva."}';
  echo json_encode(['choices' => [['message' => ['role' => 'assistant', 'content' => $txt]]]]); exit;
}
if (strpos($uri, ':generateContent') !== false) {
  if (($cab['x-goog-api-key'] ?? '') === 'AIza-ERRADA') { http_response_code(400); echo '{"error":{"message":"API key not valid: AIza-ERRADA"}}'; exit; }
  echo json_encode(['candidates' => [['content' => ['parts' => [['text' => 'pensando {x}', 'thought' => true], ['text' => '{"buscas": ["pegassi"], "resposta": "Lamborghini não existe no GTA; procurei a Pegassi."}']]]]]]); exit;
}
http_response_code(500);`);
  const sobe = (dir, porta, rota) => spawn('php', ['-S', `127.0.0.1:${porta}`, '-t', dir, ...(rota ? [rota] : [])], { stdio: 'ignore' });
  const procs = [sobe(falsa, 8944, path.join(falsa, 'r.php')), sobe(cf.site, 8945), sobe(gm.site, 8946)];
  await new Promise(r => setTimeout(r, 800));
  const pedidos = () => JSON.parse(fs.readFileSync(path.join(falsa, 'pedidos.json'), 'utf8'));
  const chamar = async (porta, u, init) => { const r = await fetch(`http://127.0.0.1:${porta}/${u}`, init); return { status: r.status, j: await r.json().catch(() => null) }; };
  const perguntar = (porta, q) => chamar(porta, 'ia-busca.php', { method: 'POST', body: JSON.stringify({ q }), headers: { 'content-type': 'application/json' } });
  const configurar = (home, php) => fs.writeFileSync(path.join(home, 'o-corre-ia.php'), `<?php return ${php};`);
  try {
    // configuração errada não liga nada
    configurar(cf.home, "['provedor' => 'cloudflare', 'chave' => 'CF-SECRETO']");
    assert.deepEqual((await chamar(8945, 'ia-busca.php?acao=status')).j, { ligada: false }, 'Cloudflare sem o ID da conta');
    configurar(cf.home, "['provedor' => 'inventado', 'chave' => 'X']");
    assert.deepEqual((await chamar(8945, 'ia-busca.php?acao=status')).j, { ligada: false }, 'serviço desconhecido');
    // Cloudflare: sem 'provedor', o ID da conta já diz qual é
    configurar(cf.home, "['conta' => 'abc123def456', 'chave' => 'CF-SECRETO', 'url' => 'http://127.0.0.1:8944/client/v4/accounts/abc123def456/ai/v1/chat/completions']");
    assert.deepEqual((await chamar(8945, 'ia-busca.php?acao=status')).j, { ligada: true, provedor: 'cloudflare', foto: true });
    const r1 = await perguntar(8945, 'ferrari <b>vermelha</b>');
    assert.equal(r1.status, 200); assert.deepEqual(r1.j, { buscas: ['grotti'], resposta: 'Procurei a Grotti.' }, 'ignora o <think> do Qwen3');
    let p = pedidos().at(-1);
    assert.equal(p.cab.authorization, 'Bearer CF-SECRETO');
    assert.equal(p.corpo.model, '@cf/qwen/qwen3-30b-a3b-fp8');
    assert.equal(p.corpo.messages[0].role, 'system'); assert.match(p.corpo.messages[0].content, /Ferrari → Grotti/);
    assert.equal(p.corpo.messages[1].content, '<pergunta>ferrari b vermelha /b</pergunta> /no_think', 'sem < >, e o Qwen3 responde sem pensar');
    // modelo fora do ar: tenta o próximo
    const r2 = await perguntar(8945, 'modelo sumiu');
    assert.equal(r2.status, 200); assert.deepEqual(r2.j.buscas, ['pegassi']);
    assert.deepEqual(pedidos().slice(-2).map(x => x.corpo.model), ['@cf/qwen/qwen3-30b-a3b-fp8', '@cf/google/gemma-4-26b-a4b-it']);
    // cota grátis esgotada: avisa e descansa sem chamar de novo; o cache continua respondendo
    const r3 = await perguntar(8945, 'acabou a cota');
    assert.equal(r3.status, 429); assert.equal(r3.j.erro, 'ia-descansando');
    const antes = pedidos().length;
    const r4 = await perguntar(8945, 'pergunta nova');
    assert.equal(r4.status, 429); assert.equal(r4.j.erro, 'ia-descansando'); assert.equal(pedidos().length, antes, 'não chamou o serviço');
    const r5 = await perguntar(8945, 'Ferrari <b>vermelha</b>');
    assert.equal(r5.status, 200); assert.equal(r5.j.cache, true);
    // Gemini: chave do AI Studio sem 'provedor'; pula a parte "thought"
    configurar(gm.home, "['chave' => 'AIza-TESTE', 'url' => 'http://127.0.0.1:8944/v1beta/models/{modelo}:generateContent']");
    assert.deepEqual((await chamar(8946, 'ia-busca.php?acao=status')).j, { ligada: true, provedor: 'gemini', foto: true });
    const g1 = await perguntar(8946, 'lamborghini');
    assert.equal(g1.status, 200); assert.deepEqual(g1.j.buscas, ['pegassi']); assert.match(g1.j.resposta, /Pegassi/);
    p = pedidos().at(-1);
    assert.equal(p.uri, '/v1beta/models/gemini-3.1-flash-lite:generateContent');
    assert.equal(p.cab['x-goog-api-key'], 'AIza-TESTE');
    assert.match(p.corpo.systemInstruction.parts[0].text, /Ferrari → Grotti/);
    assert.equal(p.corpo.contents[0].parts[0].text, '<pergunta>lamborghini</pergunta>');
    assert.equal(p.corpo.generationConfig.responseMimeType, 'application/json');
    // chave errada (o Gemini responde 400): não tenta os outros modelos e nunca devolve a chave
    configurar(gm.home, "['provedor' => 'gemini', 'chave' => 'AIza-ERRADA', 'url' => 'http://127.0.0.1:8944/v1beta/models/{modelo}:generateContent']");
    const n = pedidos().length;
    const g2 = await perguntar(8946, 'outra coisa');
    assert.equal(g2.status, 502); assert.ok(!JSON.stringify(g2.j).includes('AIza'));
    assert.equal(pedidos().length, n + 1, 'chave errada: não tenta os outros modelos');
  } finally { for (const x of procs) x.kill(); }
});

test('3.32 IA grátis: o botão diz para onde vai o texto; privacidade e ajuda falam dos serviços grátis', () => {
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  for (const x of ["cloudflare: 'IA da Cloudflare (Workers AI)'", "gemini: 'IA do Google (Gemini)'", "'ia-descansando'", "NOME_IA[iaOn]"]) assert.ok(app.includes(x), x);
  const priv = readFileSync(new URL('../public/privacidade.html', import.meta.url), 'utf8');
  assert.match(priv, /Cloudflare Workers AI/); assert.match(priv, /Google Gemini \(plano gratuito\)/);
  assert.match(readFileSync(new URL('../src/dados/ajuda.ts', import.meta.url), 'utf8'), /Cloudflare ou Google Gemini/);
  const php = readFileSync(new URL('../public/ia-busca.php', import.meta.url), 'utf8');
  assert.ok(php.includes("'/ai/v1/chat/completions'") && php.includes('generativelanguage.googleapis.com/v1beta/models/'), 'endereços oficiais');
});

test('3.33 marcas com erro de digitação: porche, ferari, lamborgini viram a marca certa; palavras do mapa e nomes curtos não', async () => {
  const b = await import('../src/busca.js');
  const troca = (q, existe) => b.corrigirMarcas(b.normBusca(q), existe).texto;
  assert.equal(troca('carro porche'), 'carro porsche');
  assert.equal(troca('ferari vermelha'), 'ferrari vermelha');
  assert.equal(troca('lamborgini'), 'lamborghini');
  assert.equal(troca('mercedez'), 'mercedes');
  assert.equal(troca('chevrolé'), 'chevrolet');
  for (const q of ['fora do mapa', 'audio', 'onda', 'tela', 'porque', 'corveta', 'missao', 'ford', 'honda']) assert.equal(troca(q), b.normBusca(q), q);
  assert.equal(troca('summer'), 'summer', 'primeira letra diferente');
  assert.equal(troca('hammer', p => p === 'hammer'), 'hammer', 'palavra que existe no mapa nunca é trocada');
  assert.deepEqual(b.prepararBusca('carro porche').corrigidas, [['porche', 'porsche']]);
  assert.ok(!b.APELIDOS.find(g => g.includes('esportivo')).includes('esporte'), '"esportivo" (carro) não acha as atividades de esporte');
  assert.equal(b.prepararBusca('carro porsche').corrigidas, undefined);
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  assert.ok(app.includes('prepararBusca(texto, p => vocabulario().has(p))'), 'a busca do site passa o vocabulário do mapa');
});

test('3.33 resposta direta: frases só com os dados (ponto, visual, veículo, grupo, marca) e texto para a voz', async () => {
  const r = await import('../src/resposta.js');
  assert.deepEqual(r.respostaPonto({ titulo: 'Revista', onde: 'Port Gellhorn · Kelly County', visual: { nome: 'Mullet platinado com undercut', personagem: null, tatuagem: false } }), {
    titulo: 'Você libera “Mullet platinado com undercut” pegando uma revista de estilo em Port Gellhorn, Kelly County.',
    detalhe: 'A fonte não diz se é do Jason ou da Lucia.',
  });
  assert.equal(r.respostaPonto({ titulo: 'R', onde: 'Key Lento', visual: { nome: 'Estilo de barba', personagem: 'Jason', tatuagem: false } }).detalhe, 'É um visual do Jason.');
  assert.equal(r.respostaPonto({ titulo: 'R', onde: 'X', visual: { nome: 'Maquiagem', personagem: 'Lucia', tatuagem: false } }).detalhe, 'É um visual da Lucia.');
  const casa = r.respostaPonto({ titulo: 'A casa do fantasma', onde: 'Lummox County', camada: 'Easter eggs', descricao: 'Depois dos fantasmas do farol de St. Andrews, volte às 22h. Outra frase.', feito: true });
  assert.equal(casa.titulo, 'A casa do fantasma fica em Lummox County.');
  assert.equal(casa.detalhe, 'Easter eggs. Depois dos fantasmas do farol de St. Andrews, volte às 22h. Você já marcou este como feito.');
  assert.equal(r.primeiraFrase('An old lady yells. (texto da fonte, em inglês)'), '', 'inglês fica de fora da resposta falada');
  assert.equal(r.primeiraFrase('Custa $8.000 no cofre. Depois.'), 'Custa $8.000 no cofre.');
  assert.equal(r.primeiraFrase('x'.repeat(200)), '', 'frase longa demais fica de fora');
  assert.deepEqual(r.respostaGrupo({ n: 167, busca: 'ester egg', camadas: [['Mistérios & easter eggs', 164], ['Acontecimentos', 3]], feitos: 12 }), {
    titulo: 'Achei 167 pontos no mapa para “ester egg”.', detalhe: 'A maioria (164) é do tipo Mistérios & easter eggs. Você já marcou 12 de 167.',
  });
  assert.equal(r.respostaGrupo({ n: 5, busca: 'barba', camadas: [['Revista de estilo', 5]], feitos: 0 }).detalhe, 'Todos do tipo Revista de estilo.');
  assert.equal(r.respostaGrupo({ n: 45, busca: 'x', camadas: [['A', 8], ['B', 8], ['C', 5]], feitos: 0 }).detalhe, 'Os tipos mais comuns: A (8) e B (8).');
  assert.deepEqual(r.respostaMarca({ real: 'Porsche', gta: 'Pfister', digitado: 'porche', veiculos: 5, lugares: 16 }), {
    titulo: 'Porsche não existe no GTA. A marca inspirada nela é a Pfister.',
    detalhe: 'Entendi “porche” como Porsche. São 5 veículos no catálogo e 16 lugares marcados no mapa.',
  });
  assert.equal(r.respostaMarca({ real: 'Tesla', gta: 'Coil', veiculos: 2, lugares: 0 }).detalhe, 'São 2 veículos no catálogo; nenhum tem lugar fixo no mapa ainda.');
  assert.equal(r.respostaVeiculo({ titulo: 'Pfister Comet', classe: 'Esportivos', pins: 3 }).detalhe, 'Tem lugar marcado em 3 pontos do mapa.');
  assert.equal(r.respostaVeiculo({ titulo: 'Sedan', pins: 0 }).detalhe, 'Carro de trânsito: aparece andando pelas ruas, sem lugar fixo.');
  assert.equal(r.paraFala('Achei “x” em Port Gellhorn · Kelly County.'), 'Achei x em Port Gellhorn, Kelly County.');
  assert.equal(r.contagem(1234, 'ponto', 'pontos'), '1.234 pontos');
});

test('3.33 resposta direta na busca: cartão no topo, Mostrar os N no mapa, Ouvir com a voz do aparelho e ajuda', () => {
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  for (const x of ['data-resposta={resposta.tipo}', 'data-resposta-abrir', 'data-resposta-todos', 'onVerVarios={irNoMapaVarios}',
    'data-ouvir', 'respostaDoGrupo(todos', "data-busca-marca={resposta.tipo === 'marca' ? '' : undefined}"])
    assert.ok(app.includes(x), x);
  const voz = readFileSync(new URL('../src/voz.ts', import.meta.url), 'utf8');
  for (const x of ['new SpeechSynthesisUtterance(paraFala(texto))', "u.lang = 'pt-BR'", 'v.localService']) assert.ok(voz.includes(x), x);
  assert.ok(app.indexOf('{resposta && (') < app.indexOf('{ehVisual && ('), 'a resposta vem antes do "Monte o visual"');
  assert.match(readFileSync(new URL('../src/dados/ajuda.ts', import.meta.url), 'utf8'), /id: 'resposta', titulo: 'A busca responde/);
});

test('3.34 Onde estou?: só diz o lugar quando o nome lido existe no mapa e fica num lugar só', async () => {
  const o = await import('../src/onde-estou.js');
  const P = (id, titulo, endereco, x, y) => ({ id, titulo, endereco, coords: [x, y] });
  const idx = o.indiceDeLugares([
    P('a', 'Loja A', 'Thompson Ave, Ocean Beach, Vice Beach', 300, 500), P('b', 'Loja B', 'Thompson Ave, Ocean Beach, Vice Beach', 305, 520),
    P('c', 'Bar C', 'Ocean Beach, Vice Beach', 310, 510), P('d', 'Posto', 'Route 1, Hamlet', 500, 900), P('e', 'Posto 2', 'Route 1, Ambrosia', 700, 300),
    P('f', 'Vice City Mall', 'Downtown, Vice City', 400, 600), P('g', 'Ammu-Nation', 'Downtown, Vice City', 402, 602), P('h', 'Ammu-Nation', 'Hamlet', 520, 950),
  ], [['Key Lento', [585, 1175], [[580, 1170], [590, 1180]]]]);
  const r1 = o.acharLugar(['THOMPSON AVENUE', '12'], idx);
  assert.equal(r1.tipo, 'certo'); assert.deepEqual(r1.ids, ['a', 'b']);
  assert.equal(o.fraseDoLugar(r1).titulo, 'Você está na Thompson Ave, em Ocean Beach, Vice Beach.', 'placa por extenso = abreviação do mapa');
  assert.equal(o.fraseDoLugar(o.acharLugar(['Vice City Mall'], idx)).titulo, 'Você está perto de Vice City Mall, em Downtown, Vice City.', 'nome de ponto único');
  assert.equal(o.fraseDoLugar(o.acharLugar(['KEY LENTO'], idx)).titulo, 'Você está em Key Lento.', 'bairro do mapa');
  const r4 = o.acharLugar(['ROUTE 1'], idx);
  assert.equal(r4.tipo, 'varios'); assert.equal(r4.n, 2, 'a mesma rua em lugares longe um do outro: sem certeza');
  assert.equal(o.acharLugar(['AMMU-NATION'], idx).tipo, 'varios', 'loja que se repete não diz qual é');
  assert.equal(o.acharLugar(['VICE', 'BEACH', 'GAME OVER'], idx).tipo, 'nada', 'palavras soltas não dizem lugar');
  assert.equal(o.acharLugar([], idx).tipo, 'nada');
  assert.match(o.fraseDoLugar({ tipo: 'nada' }, ['XYZ'], 'uma praia.').detalhe, /A IA leu: “XYZ”, mas nenhum desses nomes está no mapa\. Ela viu: uma praia\./);
  assert.equal(o.normLugar('S.W. 4th Street'), 's w 4th st');
  // 3.35: reconhecido pela paisagem é palpite, e só vale nome que existe no mapa
  const pa = o.acharPelaPaisagem('Ocean Beach', idx);
  assert.equal(pa.tipo, 'parece'); assert.equal(pa.endereco, 'Ocean Beach, Vice Beach');
  assert.deepEqual(o.fraseDoLugar(pa, [], 'praia com prédios baixos'), { titulo: 'Parece que você está em Ocean Beach, Vice Beach.', detalhe: 'A IA reconheceu pela paisagem, sem placa: é um palpite, confira no mapa. Ela viu: praia com prédios baixos.' });
  assert.equal(o.acharPelaPaisagem('Key Lento', idx).endereco, 'Key Lento');
  assert.equal(o.fraseDoLugar(o.acharPelaPaisagem('vice city mall', idx)).titulo, 'Parece que você está perto de Vice City Mall, em Downtown, Vice City.');
  assert.equal(o.acharPelaPaisagem('Paris', idx), null);
  assert.equal(o.acharPelaPaisagem('', idx), null);
});

test('3.34 Onde estou? no servidor: a IA só lê o print (Cloudflare e Gemini), limite próprio, cache e imagem conferida', async () => {
  const { execFileSync, spawn } = await import('node:child_process');
  const fs = await import('node:fs');
  const os = await import('node:os');
  const path = await import('node:path');
  const zlib = await import('node:zlib');
  const crypto = await import('node:crypto');
  try { execFileSync('php', ['-v'], { stdio: 'ignore' }); } catch { return; }
  // um PNG de verdade (20×20, pixels sorteados: cada chamada é um print diferente)
  const png = () => {
    const crc = b => { let c, t = []; for (let n = 0; n < 256; n++) { c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } let x = 0xffffffff; for (const v of b) x = t[(x ^ v) & 0xff] ^ (x >>> 8); return (x ^ 0xffffffff) >>> 0; };
    const bloco = (tipo, dados) => { const l = Buffer.alloc(4); l.writeUInt32BE(dados.length); const td = Buffer.concat([Buffer.from(tipo), dados]); const c = Buffer.alloc(4); c.writeUInt32BE(crc(td)); return Buffer.concat([l, td, c]); };
    const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(20, 0); ihdr.writeUInt32BE(20, 4); ihdr[8] = 8; ihdr[9] = 2;
    const ruido = crypto.randomBytes(1200), linhas = []; for (let y = 0; y < 20; y++) { linhas.push(0); for (let i = 0; i < 60; i++) linhas.push(ruido[y * 60 + i]); }
    return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), bloco('IHDR', ihdr), bloco('IDAT', zlib.deflateSync(Buffer.from(linhas))), bloco('IEND', Buffer.alloc(0))]).toString('base64');
  };
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'ia334-'));
  const novoSite = nome => {
    const home = path.join(base, nome), site = path.join(home, 'public_html', 'mapa');
    fs.mkdirSync(path.join(site, 'data'), { recursive: true });
    fs.copyFileSync(new URL('../public/ia-busca.php', import.meta.url), path.join(site, 'ia-busca.php'));
    fs.writeFileSync(path.join(site, 'data', 'vocabulario-ia.json'), '{}');
    fs.writeFileSync(path.join(site, 'data', 'lugares-ia.json'), JSON.stringify({ lugares: ['Ocean Beach', 'Vice City'], regioes: [{ nome: 'Vice City', cena: 'cidade' }, { nome: 'Mariana County', cena: 'pântano' }] }));
    return { home, site };
  };
  const cf = novoSite('cf'), gm = novoSite('gm');
  const falsa = path.join(base, 'falsa'); fs.mkdirSync(falsa);
  fs.writeFileSync(path.join(falsa, 'r.php'), `<?php
$corpo = json_decode(file_get_contents('php://input'), true);
$todos = json_decode((string) @file_get_contents(__DIR__ . '/pedidos.json'), true) ?: [];
$todos[] = ['uri' => $_SERVER['REQUEST_URI'], 'corpo' => $corpo];
file_put_contents(__DIR__ . '/pedidos.json', json_encode($todos));
header('Content-Type: application/json');
$g = strpos($_SERVER['REQUEST_URI'], ':generateContent') !== false;
$j = '{"textos": ["THOMPSON AVE", "<b>OCEAN</b> BEACH", "", "1", "2", "3", "4", "5", "6", "7"], "lugar": "' . ($g ? 'Paris' : 'ocean beach') . '", "regiao": "' . ($g ? 'Narnia' : 'VICE CITY') . '", "confianca": "' . ($g ? 'certeza total' : 'média') . '", "referencias": ["prédios <b>art déco</b> à beira-mar", "", "píer à direita", "a", "b", "c"], "descricao": "rua com prédios <i>art déco</i>"}';
if (strpos($_SERVER['REQUEST_URI'], ':generateContent') !== false) { echo json_encode(['candidates' => [['content' => ['parts' => [['text' => $j]]]]]]); exit; }
echo json_encode(['choices' => [['message' => ['content' => $j]]]]);`);
  const sobe = (dir, porta, rota) => spawn('php', ['-S', `127.0.0.1:${porta}`, '-t', dir, ...(rota ? [rota] : [])], { stdio: 'ignore' });
  const procs = [sobe(falsa, 8947, path.join(falsa, 'r.php')), sobe(cf.site, 8948), sobe(gm.site, 8949)];
  await new Promise(r => setTimeout(r, 800));
  const pedidos = () => JSON.parse(fs.readFileSync(path.join(falsa, 'pedidos.json'), 'utf8'));
  const chamar = async (porta, u, init) => { const r = await fetch(`http://127.0.0.1:${porta}/${u}`, init); return { status: r.status, j: await r.json().catch(() => null) }; };
  const foto = (porta, imagem) => chamar(porta, 'ia-busca.php?acao=foto', { method: 'POST', body: JSON.stringify({ imagem }), headers: { 'content-type': 'application/json' } });
  const configurar = (home, php) => fs.writeFileSync(path.join(home, 'o-corre-ia.php'), `<?php return ${php};`);
  try {
    configurar(cf.home, "['provedor' => 'cloudflare', 'conta' => 'abc123def456', 'chave' => 'CF', 'fotos_por_hora' => 2, 'url' => 'http://127.0.0.1:8947/client/v4/accounts/abc123def456/ai/v1/chat/completions']");
    assert.deepEqual((await chamar(8948, 'ia-busca.php?acao=status')).j, { ligada: true, provedor: 'cloudflare', foto: true });
    const b64 = png(), img = `data:image/png;base64,${b64}`;
    const r1 = await foto(8948, img);
    assert.equal(r1.status, 200);
    assert.deepEqual(r1.j.textos, ['THOMPSON AVE', 'OCEAN BEACH', '1', '2', '3', '4', '5', '6'], 'sem HTML, sem vazio, no máximo 8');
    assert.equal(r1.j.descricao, 'rua com prédios art déco');
    assert.equal(r1.j.lugar, 'Ocean Beach', 'lugar da paisagem: só nome da lista, escrito como na lista');
    assert.equal(r1.j.regiao, 'Vice City', 'região: só das 6 do mapa');
    assert.equal(r1.j.confianca, 'media', '"média" com acento vira "media"');
    assert.deepEqual(r1.j.referencias, ['prédios art déco à beira-mar', 'píer à direita', 'a', 'b'], 'referências sem HTML, sem vazio, no máximo 4');
    const p = pedidos().at(-1);
    assert.equal(p.corpo.model, '@cf/meta/llama-4-scout-17b-16e-instruct', 'modelo que enxerga imagem');
    assert.match(p.corpo.messages[0].content, /copiados EXATAMENTE/);
    assert.match(p.corpo.messages[0].content, /LUGARES DO MAPA: Ocean Beach; Vice City/);
    assert.match(p.corpo.messages[0].content, /REGIÕES: Vice City \(cidade\); Mariana County \(pântano\)/);
    assert.match(p.corpo.messages[0].content, /Analise TODOS os detalhes/);
    assert.equal(p.corpo.messages[1].content[1].type, 'image_url');
    assert.equal(p.corpo.messages[1].content[1].image_url.url, img, 'a imagem vai como chegou (já reduzida no aparelho)');
    assert.ok(!JSON.stringify(p.corpo).includes('VOCABUL'), 'a foto não leva o vocabulário: a IA só lê');
    const n = pedidos().length;
    assert.equal((await foto(8948, img)).j.cache, true); assert.equal(pedidos().length, n, 'o mesmo print sai do cache');
    assert.equal((await foto(8948, 'data:image/png;base64,AAAA')).status, 400, 'imagem pequena demais / inválida');
    assert.equal((await foto(8948, 'data:text/html;base64,PGI+')).status, 400, 'só imagem');
    assert.equal((await foto(8948, `data:image/jpeg;base64,${png()}`)).status, 400, 'o tipo tem de bater com o arquivo');
    assert.equal((await foto(8948, `data:image/png;base64,${png()}`)).status, 200);
    const r6 = await foto(8948, `data:image/png;base64,${png()}`);
    assert.equal(r6.status, 429); assert.equal(r6.j.erro, 'limite-por-hora', 'limite de prints por hora, separado das perguntas');
    assert.ok(!fs.readdirSync(path.join(cf.site, 'ia-dados', 'cache')).some(f => fs.readFileSync(path.join(cf.site, 'ia-dados', 'cache', f), 'utf8').includes('base64')), 'a imagem não fica guardada');
    // Gemini: a imagem vai como inlineData
    configurar(gm.home, "['provedor' => 'gemini', 'chave' => 'AIza-T', 'url' => 'http://127.0.0.1:8947/v1beta/models/{modelo}:generateContent']");
    const g = await foto(8949, img);
    assert.equal(g.status, 200); assert.equal(g.j.textos[0], 'THOMPSON AVE');
    assert.equal(g.j.lugar, '', 'nome fora da lista (Paris) é descartado');
    assert.equal(g.j.regiao, ''); assert.equal(g.j.confianca, 'baixa', 'confiança desconhecida vira baixa');
    const pg = pedidos().at(-1).corpo;
    assert.equal(pg.contents[0].parts[0].inlineData.mimeType, 'image/png'); assert.equal(pg.contents[0].parts[0].inlineData.data, b64);
    // desligar as fotos no arquivo de configuração
    configurar(gm.home, "['provedor' => 'gemini', 'chave' => 'AIza-T', 'foto' => false]");
    assert.deepEqual((await chamar(8949, 'ia-busca.php?acao=status')).j, { ligada: true, provedor: 'gemini', foto: false });
    assert.equal((await foto(8949, img)).status, 404);
  } finally { for (const x of procs) x.kill(); }
});

test('3.34 Onde estou? no site: câmera na busca só com a IA que enxerga, imagem reduzida no aparelho, privacidade e ajuda', () => {
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  for (const x of ['data-onde-estou-busca', 'const comFoto = fotoOn && !!onFoto', "...(fotoIa.foto ? [{ id: 'onde'", "{modal === 'onde' && <OndeEstouModal"]) assert.ok(app.includes(x), x);
  const tela = readFileSync(new URL('../src/telas/onde-estou.tsx', import.meta.url), 'utf8');
  for (const x of ["c.toDataURL('image/jpeg', q)", '1280 / Math.max', "fetchComPrazo('ia-busca.php?acao=foto'", 'acharLugar(textos, indice)', "addEventListener('paste'",
    "typeof j.lugar === 'string' ? acharPelaPaisagem(j.lugar, indice) : null"]) assert.ok(tela.includes(x), x);
  const gp = readFileSync(new URL('../scripts/gerar-paginas.mjs', import.meta.url), 'utf8');
  assert.ok(gp.includes("writeFileSync(join(DIST, 'data', 'lugares-ia.json')"), 'a lista de lugares da paisagem é gerada na montagem');
  assert.match(readFileSync(new URL('../public/privacidade.html', import.meta.url), 'utf8'), /Onde estou\?.*pelo print/);
  assert.match(readFileSync(new URL('../src/dados/ajuda.ts', import.meta.url), 'utf8'), /id: 'onde-estou'/);
});

test('3.35 Ouvir: se uma voz não toca, tenta a próxima (pt-BR do aparelho, da rede, outro português, a padrão)', async () => {
  const voz = readFileSync(new URL('../src/voz.ts', import.meta.url), 'utf8');
  for (const x of ['export function vozesParaTentar', 'setTimeout(() => { if (!comecou) proxima(); }, 2500)', "tentar(fila.length ? [...fila, null] : [null]", 'tentadas.push(']) assert.ok(voz.includes(x), x);
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  assert.ok(app.includes('data-ouvir-tentadas') && app.includes('ehLinuxDesktop()'), 'o aviso diz quais vozes testou e dá a dica do Linux');
});

test('3.36 Onde estou?: região quando não sabe o bairro, confiança no tamanho do palpite e pontos reais perto dali', async () => {
  const o = await import('../src/onde-estou.js');
  const P = (id, titulo, endereco, x, y) => ({ id, titulo, endereco, coords: [x, y] });
  const idx = o.indiceDeLugares([
    P('a', 'Loja A', 'Thompson Ave, Ocean Beach, Vice Beach', 300, 500), P('b', 'Vice Beach Marina', 'Ocean Beach, Vice Beach', 305, 520),
    P('c', 'Ponto de ônibus · Bayside', 'Bayside', 301, 501), P('d', 'Loja A', 'Ocean Beach, Vice Beach', 302, 503), P('e', 'Longe', 'Hamlet', 900, 900),
  ], [], [['Vice City', [682, 728], [[564, 627], [1000, 536], [1000, 809]]]]);
  const rg = o.acharRegiao('vice city', idx);
  assert.equal(rg.tipo, 'regiao'); assert.deepEqual(rg.centro, [682, 728]);
  assert.equal(o.acharRegiao('Narnia', idx), null);
  assert.equal(o.fraseDoLugar(rg, [], '', { confianca: 'baixa' }).titulo, 'Talvez você esteja na região de Vice City (palpite fraco).');
  assert.match(o.fraseDoLugar(rg).detalhe, /não o bairro/);
  const pa = o.acharPelaPaisagem('Ocean Beach', idx);
  assert.equal(o.fraseDoLugar(pa, [], '', { confianca: 'alta' }).titulo, 'Você deve estar em Ocean Beach, Vice Beach.');
  assert.deepEqual(o.pertoDaqui(pa.centro, idx, pa.ids).map(p => p.titulo), ['Loja A', 'Vice Beach Marina'], 'sem genéricos com "·", sem repetir nome, sem o que é longe');
  assert.equal(o.fraseDoLugar(pa, [], 'praia', { referencias: ['píer'] }).detalhe.includes('Ela viu'), false, 'com referências, a descrição não se repete');
  const tela = readFileSync(new URL('../src/telas/onde-estou.tsx', import.meta.url), 'utf8');
  for (const x of ['data-onde-referencias', 'data-onde-perto', "acharRegiao(j.regiao, indice)", 'onAbrir(p.id)', "l.tipo !== 'regiao' && <button"]) assert.ok(tela.includes(x), x);
  assert.ok(readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8').includes('onAbrir={id => { setModal(null); openMarker(id); }}'));
});

test('3.37 nomes no mapa: cidades e áreas dos dados, por zoom, sem cobrir um ao outro; "onde você está olhando"', () => {
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  for (const x of ['export function nomesDoMapa()', 'export function nomeDoLugar(', "className={n.nivel === 2 ? 'mp-label mp-label-cidade' : 'mp-label mp-label-area'}",
    'op2 = clamp((z - 1.25) / 0.55, 0, 1), op3 = clamp((z - 2.4) / 0.8, 0, 1)', 'const mostra = o > 0 && cabe(el, x, y)', 'data-onde-olhando',
    "d[Math.floor(d.length * 0.5)] > 40 || d[Math.floor(d.length * 0.8)] > 90"]) assert.ok(app.includes(x), x);
});

test('3.37 vídeos do YouTube: só links válidos (limpos, com tempo), busca com o nome do ponto e arquivo videos.json', async () => {
  const v = await import('../src/videos.js');
  assert.equal(v.linkDoVideo('https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=90&si=rastreio'), 'https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=90s');
  assert.equal(v.linkDoVideo('https://youtu.be/dQw4w9WgXcQ?t=1m30s'), 'https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=90s');
  assert.equal(v.linkDoVideo('https://www.youtube.com/shorts/dQw4w9WgXcQ'), 'https://www.youtube.com/watch?v=dQw4w9WgXcQ');
  for (const ruim of ['https://evil.com/watch?v=dQw4w9WgXcQ', 'javascript:alert(1)', 'https://youtube.com/watch?v=curto', '', null]) assert.equal(v.linkDoVideo(ruim), null, String(ruim));
  assert.deepEqual(v.validarVideos({ videos: { a: [{ url: 'https://youtu.be/dQw4w9WgXcQ', titulo: '<b>Oi</b>', canal: 'Canal' }, 'https://youtu.be/dQw4w9WgXcQ', 'ruim'], b: ['x'] } }),
    { a: [{ url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', titulo: 'Oi', canal: 'Canal' }] });
  assert.deepEqual(v.validarVideos(null), {});
  assert.equal(v.buscaNoYoutube('A casa do fantasma', 'Ghost House'), 'https://www.youtube.com/results?search_query=GTA%206%20Ghost%20House');
  assert.equal(v.buscaNoYoutube('Pacote #12'), 'https://www.youtube.com/results?search_query=GTA%206%20Pacote');
  const j = JSON.parse(readFileSync(new URL('../public/data/videos.json', import.meta.url), 'utf8'));
  assert.equal(typeof j.videos, 'object', 'o arquivo existe e começa vazio (só vídeo conferido entra)');
  const app = readFileSync(new URL('../src/App.tsx', import.meta.url), 'utf8');
  for (const x of ['<VideosDoPin m={m} cor={fam.cor} />', 'data-video-busca', 'data-video-ref', "fetchComPrazo('data/videos.json'"]) assert.ok(app.includes(x), x);
});
