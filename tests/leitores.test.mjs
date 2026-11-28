// Testes sem dependências (node --test): leitores do GTA Wiki e tradução das descrições.
// Rode com: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { lerMissoes, lerTrofeus, fichaDoInfobox } from '../scripts/lib/wiki.mjs';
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
  const ms = marcadores.filter(m => m.subcategory === 'secundaria');
  assert.deepEqual(ms.map(m => m.id), ['ms-catch-a-bigger-fish', 'ms-search-for-tree-effigies', 'ms-brother-to-brother', 'ms-attend-eddie-acosta-s-party']);
  assert.equal(ms[2].title, 'Brother to Brother', 'nome da lista oficial de missões');
  assert.equal(marcadores.filter(m => m.subcategory === 'playlist').length, 2);
  assert.match(marcadores.find(m => m.subcategory === 'playlist').title, /^Pôster de playlist \(The Sniper of La Perle\): Aunt Zola’s Soul Food - La Perle$/);
  assert.equal(marcadores.find(m => m.subcategory === 'loja-armas').title, 'Iron & Oak');
  assert.equal(marcadores.find(m => m.subcategory === 'spawn').title, 'Onde achar: Hauler');
  assert.ok(!marcadores.some(m => /Millport/.test(m.title)), 'polígono de cidade fica de fora');
  assert.equal(relatorio.ignoradas['Some Random Page'], 1, 'página sem regra fica de fora e vai para o relatório');
  assert.ok(marcadores.every(m => m.fonteUrl.startsWith('https://gta.wiki/w/') && m.tags.includes('gtawiki')));
});

test('totais dos colecionáveis do wiki', () => {
  const flam = "{{Infobox gameplay\n|style = VI\n|games = {{Games|VI=y}}\n|total = 125\n}}\n'''Cocaine Flamingos''' are collectibles that can be destroyed, and 100 of the 125 cocaine flamingos must be destroyed for [[100% Completion in GTA VI|100% Completion]].";
  assert.deepEqual(lerTotalColecionavel(flam), { total: 125, para100: 100 });
  const pl = "{{Infobox gameplay\n|games = {{Games|VI=y}}\n|total = 2\n}}\nThere are 2 Unique Playlists around the [[State of Leonida]], and a total of 5 collectibles have to be found to obtain them.";
  assert.deepEqual(lerTotalColecionavel(pl), { total: 2, itens: 5 });
  assert.equal(lerTotalColecionavel("{{Infobox gameplay\n|games = {{Games|V=y}}\n|total = 50\n}}"), null, 'só GTA VI');
});

test('conversor: nome manda mais que o tipo, nada some', () => {
  const { marcadores, relatorio } = converterOpenGta6([
    { id: 'a', kind: 'package', name: 'Cocaine Flamingo', x: 600, y: 600 },
    { id: 'b', kind: 'card', name: 'Collectible card', x: 600, y: 600 },
    { id: 'c', kind: 'kenton', name: 'Kenton set', x: 600, y: 600 },
    { id: 'd', kind: 'tipo-novo', name: 'Algo', x: 600, y: 600 },
  ]);
  assert.deepEqual(marcadores.map(m => m.subcategory), ['flamingo', 'carta-outras', 'tesouro', 'outro']);
  assert.equal(relatorio.ignorados['tipo-novo'], 1);
});
