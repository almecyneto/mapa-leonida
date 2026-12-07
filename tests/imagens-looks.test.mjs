// Imagens dos looks de criadores que autorizaram (src/fontes/imagens-looks.js). Rode com: npm test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { CRIADORES_AUTORIZADOS, validarImagensLooks, imagemDoLook, carregarImagensLooks } from '../src/fontes/imagens-looks.js';

const raiz = new URL('../', import.meta.url);
const jsonImagens = new URL('public/data/gtatown/imagens-looks.json', raiz);
const jsonLooks = new URL('public/data/gtatown/looks.json', raiz);
const temDados = existsSync(jsonImagens) && existsSync(jsonLooks);

const entrada = (x = {}) => ({ arquivo: 'imagens/looks/tjrh/black-tee-abc12.webp', criador: 'tjrh', canal: 'https://www.youtube.com/@TJRH', video: 'https://www.youtube.com/watch?v=g0EBkvtEVYY&t=39s', segundo: 39, ...x });
const look = (x = {}) => ({ id: 'black-tee-abc12', video: { criador: 'TJRH', url: 'https://www.youtube.com/watch?v=g0EBkvtEVYY&t=39s', inicio: 39 }, ...x });

test('imagens-looks: cada criador autorizado tem licença, link do canal e pasta própria', () => {
  assert.equal(new Set(CRIADORES_AUTORIZADOS.map(c => c.id)).size, CRIADORES_AUTORIZADOS.length);
  for (const c of CRIADORES_AUTORIZADOS) {
    assert.match(c.id, /^[a-z0-9-]+$/);
    assert.match(c.canal, /^https:\/\/www\.youtube\.com\/@/);
    assert.ok(existsSync(new URL(c.licenca, raiz)), `${c.licenca} existe`);
  }
});

test('imagens-looks: só criador da lista, arquivo na pasta dele e look do mesmo criador', () => {
  assert.deepEqual(validarImagensLooks({ imagens: { 'black-tee-abc12': entrada() } }, [look()]), []);
  const ruins = [
    entrada({ criador: 'outro' }),
    entrada({ arquivo: 'imagens/looks/haunting/black-tee-abc12.webp' }),
    entrada({ arquivo: 'https://i.ytimg.com/vi/x/0.jpg' }),
    entrada({ canal: 'https://www.youtube.com/@Outro' }),
    entrada({ video: 'https://evil.com/watch?v=g0EBkvtEVYY' }),
    entrada({ segundo: -1 }),
  ];
  for (const e of ruins) assert.ok(validarImagensLooks({ imagens: { 'black-tee-abc12': e } }, [look()]).length > 0, JSON.stringify(e));
  assert.ok(validarImagensLooks({ imagens: { 'black-tee-abc12': entrada() } }, [look({ video: { criador: 'HAUNTING', url: 'x', inicio: 0 } })]).length > 0);
  assert.ok(validarImagensLooks({ imagens: { 'nao-existe': entrada() } }, [look()]).length > 0);
  assert.ok(validarImagensLooks(null).length > 0);
  // na tela: crédito e link vêm da lista de autorizados; criador fora da lista não aparece
  assert.deepEqual(imagemDoLook({ imagens: { a: entrada() } }, 'a'), { src: 'imagens/looks/tjrh/black-tee-abc12.webp', criador: 'TJRH', canal: 'https://www.youtube.com/@TJRH', video: entrada().video, segundo: 39, largura: undefined, altura: undefined });
  assert.equal(imagemDoLook({ imagens: { a: entrada({ criador: 'outro' }) } }, 'a'), null);
  assert.equal(imagemDoLook(null, 'a'), null);
});

test('imagens-looks: o site não quebra sem o JSON ou sem a pasta das imagens', async () => {
  const nada = async () => ({ ok: false, json: async () => { throw new Error('404'); } });
  const caiu = async () => { throw new TypeError('Failed to fetch'); };
  const html = async () => ({ ok: true, json: async () => { throw new SyntaxError('Unexpected token <'); } });
  for (const buscar of [nada, caiu, html]) assert.equal(await carregarImagensLooks('', buscar), null);
  // nenhum código do site importa as imagens: apagar public/imagens/looks/ não quebra o build
  const src = new URL('src/', raiz);
  for (const n of readdirSync(src, { recursive: true }).filter(n => /\.(tsx?|jsx?)$/.test(n))) {
    const t = readFileSync(new URL(n, src), 'utf8');
    assert.ok(!/(?:from\s*|import\s*\(\s*)['"`][^'"`]*imagens\/looks/.test(t), `${n} importa public/imagens/looks`);
  }
});

test('imagens-looks: os dados gravados passam na checagem e as imagens existem', { skip: !temDados && 'sem imagens-looks.json' }, () => {
  const dados = JSON.parse(readFileSync(jsonImagens, 'utf8')), looks = JSON.parse(readFileSync(jsonLooks, 'utf8')).looks;
  assert.deepEqual(validarImagensLooks(dados, looks), []);
  for (const [id, im] of Object.entries(dados.imagens)) {
    const arq = new URL(`public/${im.arquivo}`, raiz);
    if (existsSync(new URL(`public/imagens/looks/${im.criador}/`, raiz))) assert.ok(existsSync(arq), `${id}: falta ${im.arquivo}`);
  }
});
