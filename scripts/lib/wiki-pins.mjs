/*
 * Pins do GTA Wiki ({{LeonidaDayMap}}) -> marcações do site.
 *
 * Cada página do wiki que marca posições vira pins numa subcategoria do site. A regra é pela página
 * (ou pela categoria que o próprio wiki guarda com store=yes) e pelo contexto (seção, linha da tabela).
 * Página que não se encaixa em nenhuma regra (3.20): o pin entra em "Outros pontos das bases", com o nome que o wiki dá
 * e o link da página, e aparece no relatório (relatorio.semRegra) para ganhar uma regra depois. Assim nada novo do wiki
 * fica de fora. Só ficam de fora as marcações de região (cidade, bairro, condado), que não são pontos.
 * Os textos dos editores do wiki não são copiados: entram nome, posição e o link da página.
 * Zero spoiler (3.23): páginas de missões (Strangers & Freaks) e pins com nome de missão ficam de fora, e tudo
 * passa pelo filtro de src/fontes/sem-historia.js.
 */
import { lerPinsLeonida } from './wiki.mjs';
import { semHistoria } from '../../src/fontes/sem-historia.js';
import { SUBS_FORA } from '../../src/dados/fora-do-mapa.js';
import { SERIES_CARTAS } from '../../src/fontes/opengta6.js';

export const FONTE_GTAWIKI = {
  id: 'gtawiki', nome: 'GTA Wiki', autor: 'GTA Wiki e colaboradores', licenca: 'CC BY-NC-SA 3.0', url: 'https://gta.wiki',
  credito: 'GTA Wiki e colaboradores (CC BY-NC-SA 3.0)',
};
const slug = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80);
const wikiUrl = p => `https://gta.wiki/w/${encodeURIComponent(p.replace(/ /g, '_')).replace(/%2F/g, '/').replace(/'/g, '%27')}`;

/*
 * 3.38.4: no wiki, os pins das corridas #7 a #14 estão com o nome deslocado (o #7 "Dalton Island" fica em Vice Beach,
 * o #8 "Vice Beach" em Waning Sands... e o #14 "Millport" em Dalton Island). O bairro de cada posição foi conferido no
 * gtadb (áreas) e na Open GTA 6 Map ("Location"). Aqui o pin ganha o nome do circuito que fica naquele lugar.
 * Só vale enquanto o wiki mantiver o mesmo nome no mesmo lugar (até 3 unidades, ~40 m): se o wiki corrigir, nada muda.
 */
const DRONES_TROCADOS = {
  'Top Fun Drones #7 – Dalton Island': [847.2, 596.8, 'Top Fun Drones #8 – Vice Beach'],
  'Top Fun Drones #8 – Vice Beach': [732.4, 498.8, 'Top Fun Drones #9 – Waning Sands'],
  'Top Fun Drones #9 – Waning Sands': [565.5, 526.4, 'Top Fun Drones #10 – Ambrosia'],
  'Top Fun Drones #10 – Ambrosia': [361, 400.9, 'Top Fun Drones #11 – Port Gellhorn'],
  'Top Fun Drones #11 – Port Gellhorn': [234.7, 399.5, 'Top Fun Drones #12 – Draper Island'],
  'Top Fun Drones #12 – Draper Island': [506.3, 225.1, 'Top Fun Drones #13 – Moreau Sawmill'],
  'Top Fun Drones #13 – Moreau Sawmill': [701.1, 322.7, 'Top Fun Drones #14 – Millport'],
  'Top Fun Drones #14 – Millport': [876.8, 815.9, 'Top Fun Drones #7 – Dalton Island'],
};
export function nomeDoDrone(p) {
  const nome = p.titulo || p.linha || 'Corrida de drone Top Fun', troca = DRONES_TROCADOS[nome], [x, y] = p.mundo ?? [];
  return troca && Math.hypot(x - troca[0], y - troca[1]) <= 3 ? troca[2] : nome;
}

/** Regras por página do wiki: [teste do título da página, função(pin, página) -> { sub, titulo } | null]. */
const POR_PAGINA = [
  [/^Strangers & Freaks in GTA VI$/, 'MISSAO'],
  [/^Unique Playlists$/, (p) => ({ sub: 'playlist', titulo: `Pôster de playlist${p.secao ? ` (${p.secao})` : ''}: ${p.linha || p.titulo || 'local'}` })],
  [/^Collectible Card Sets(\/locations)?$/, 'CARTA'],
  [/^Top Fun Drone Races$/, (p) => ({ sub: 'drone', titulo: nomeDoDrone(p) })],
  [/^Smash 'n' Grabs$/, (p) => ({ sub: /pawn|penhor|empeñ/i.test(`${p.linha} ${p.titulo}`) ? 'penhor' : 'joalheria', titulo: p.titulo || p.linha || "Smash 'n' Grab" })],
  [/^Payday Loans$/, (p) => ({ sub: 'agiota', titulo: p.titulo || p.linha || 'Payday Loans' })],
  [/^Weapon Stores in GTA VI$/, (p) => ({ sub: 'loja-armas', titulo: p.titulo || p.linha || 'Loja de armas' })],
  // easter egg em etapas: a torre de rádio de Key Lento, as 12 subestações da LPL e o reator
  [/^3D Universe Portal$/, (p, pg, n) => ({ sub: 'easter', titulo: /substation/i.test(p.secao) ? `Portal do Universo 3D: subestação ${n}` : `Portal do Universo 3D${p.titulo ? `: ${p.titulo}` : p.secao && !/^description$/i.test(p.secao) ? `: ${p.secao}` : ''}` })],
  // navios parados que viram ponto de referência
  [/^(Delmar|Reef Clipper II)$/, (p, pg) => ({ sub: 'atracao', titulo: `Navio ${pg.titulo}` })],
  // academias (3.20.1): cada pin é uma academia, com o nome dela
  [/^Gyms in GTA VI$/, (p) => ({ sub: 'academia', titulo: p.titulo || p.linha || 'Academia' })],
  // mistério dos turistas desaparecidos de Port Gellhorn (3.20.1): os corpos, em ordem
  [/^Gellhorn's Missing Tourists$/, (p, pg, n) => {
    const ordem = { first: 1, second: 2, third: 3, fourth: 4, fifth: 5, sixth: 6, seventh: 7, eighth: 8 };
    const k = ordem[String(p.titulo || p.secao).toLowerCase().match(/^(\w+) body/)?.[1] ?? ''] ?? n;
    return { sub: 'desaparecidos', titulo: `Turistas desaparecidos: ${k}º corpo`, id: `gw-turistas-desaparecidos-${k}` };
  }],
];
/** Categoria guardada pelo wiki (store=yes) -> subcategoria. "town" e áreas ficam de fora (são regiões, não pontos). */
const REGIOES_WIKI = /^(town|city|area|district|neighbou?rhood|region|county|island|zone)$/i;
const POR_CATEGORIA = { gun_store: 'loja-armas', building: 'predio', gas_station: 'posto', hospital: 'hospital', police_station: 'policia', fire_station: 'bombeiros', airport: 'aeroporto', safehouse: 'esconderijo' };
/** Páginas de um lugar só (o título diz o que é). */
const POR_NOME = [
  [/fire (rescue )?station|fire rescue|fire department/i, 'bombeiros'], [/police (station|department)|sheriff/i, 'policia'],
  [/clinic|hospital|medical center/i, 'hospital'], [/airfield|airport|air ?strip/i, 'aeroporto'], [/marina\b/i, 'marina'],
  [/gun|firearms|ammo|ammu|pawn & gun|hunting supplies|tackle & shot|outfitters/i, 'loja-armas'],
  [/\bportal\b/i, 'easter'], [/house$/i, 'predio'], [/motel|hotel|retreat|inn\b/i, 'predio'],
  [/lighthouse|tower|sanctuary|memorial|center|centre|lumber|garage|warehouse|factory|church/i, 'predio'],
  [/golf|links$/i, 'golfe'], [/gym\b/i, 'academia'],
];

/**
 * @param {{ titulo: string, texto: string }[]} paginas páginas do wiki com o wikitexto
 * @param {{ missoes?: { nome: string, pagina?: string }[], veiculos?: { id: string, title: string }[] }} ctx
 */
export function converterPinsWiki(paginas, ctx = {}) {
  const rel = { paginas: paginas.length, pins: 0, convertidos: 0, porSub: {}, ignoradas: {}, semRegra: {}, foraDoMapa: 0 };
  const out = [], vistos = new Set(), lugares = new Set();
  const nomesMissao = new Set((ctx.missoes ?? []).map(m => slug(m.nome)).filter(Boolean));
  const ehMissao = (...ts) => ts.some(t => t && (nomesMissao.has(slug(t)) || [...nomesMissao].some(n => n.length > 6 && slug(t).startsWith(`${n}-`))));
  // várias variantes têm o mesmo nome-base (Stanier G2, Stanier G2 (táxi)…): guarda todas e escolhe pela página
  const veiculoPorNome = new Map();
  for (const v of ctx.veiculos ?? []) { const k = slug(v.title.replace(/\(.*?\)/g, '')); veiculoPorNome.set(k, [...(veiculoPorNome.get(k) ?? []), v]); }
  const VARIANTE = [[/police|sheriff|cop/i, /pol[ií]cia|xerife/i, 'polícia'], [/taxi|cab\b/i, /t[áa]xi/i, 'táxi']];
  const escolherVeiculo = (lista, pagina) => {
    const q = VARIANTE.find(([re]) => re.test(pagina));
    const v = (q && lista.find(x => q[1].test(x.title))) ?? lista.find(x => !/\(/.test(x.title)) ?? lista[0];
    const base = v.title.replace(/\s*\(.*?\)/g, '').trim();
    return { v, titulo: `Onde achar: ${base}${q ? ` (${q[2]})` : ''}` };
  };
  for (const pg of paginas) {
    const pins = lerPinsLeonida(pg.texto);
    rel.pins += pins.length;
    const regra = POR_PAGINA.find(([re]) => re.test(pg.titulo))?.[1];
    const porSecao = new Map();
    for (const p of pins) {
      porSecao.set(p.secao, (porSecao.get(p.secao) ?? 0) + 1);
      let r = null;
      // 3.23 (zero spoiler): página de missões e pin com nome de missão não entram
      if (regra === 'MISSAO' || ehMissao(pg.titulo, p.linha, p.titulo, p.guardar?.nome)) { rel.ignoradas[pg.titulo] = (rel.ignoradas[pg.titulo] || 0) + 1; continue; }
      if (regra === 'CARTA') {
        const serie = SERIES_CARTAS.find(([, ks]) => ks.some(k => p.secao.toLowerCase().includes(k)))?.[0];
        if (serie) r = { sub: serie, titulo: `${p.secao}${p.linha ? ` #${p.linha}` : ''}` };
      } else if (typeof regra === 'function') {
        r = regra(p, pg, porSecao.get(p.secao));
      } else if (p.guardar?.categoria && POR_CATEGORIA[p.guardar.categoria]) {
        r = { sub: POR_CATEGORIA[p.guardar.categoria], titulo: (p.guardar.nome || pg.titulo).replace(/\s*\((manufacturer|business|GTA VI)\)$/i, '') };
      } else {
        const lista = veiculoPorNome.get(slug(pg.titulo.replace(/\(.*?\)/g, '')));
        if (lista) r = { sub: 'spawn', titulo: escolherVeiculo(lista, pg.titulo).titulo };
        else {
          const porNome = POR_NOME.find(([re]) => re.test(pg.titulo))?.[1];
          if (porNome && pins.length <= 3) r = { sub: porNome, titulo: p.titulo || pg.titulo };
        }
      }
      if (!r) {
        // sem regra: entra como "outro" (com o nome do wiki), menos marcação de região
        if (REGIOES_WIKI.test(String(p.guardar?.categoria ?? ''))) { rel.ignoradas[pg.titulo] = (rel.ignoradas[pg.titulo] || 0) + 1; continue; }
        const base = String(p.titulo || p.guardar?.nome || p.linha || '').trim() || pg.titulo;
        const ctx = p.secao && !/^(description|locations?|map|gallery)$/i.test(p.secao) && p.secao !== base ? p.secao : '';
        r = { sub: 'outro', titulo: `${base}${ctx ? ` · ${ctx}` : ''}`.slice(0, 120), semRegra: true };
        rel.semRegra[pg.titulo] = (rel.semRegra[pg.titulo] || 0) + 1;
      }
      const [wx, wy] = p.mundo;
      if (wx < 0 || wx > 1000 || wy < 0 || wy > 1396) { rel.foraDoMapa++; continue; }
      // o mesmo lugar em duas páginas (ex.: a loja e a página do fabricante) vira um pin só
      const lugar = `${r.sub}:${Math.round(wx * 2)}:${Math.round(wy * 2)}`;
      if (lugares.has(lugar)) continue;
      lugares.add(lugar);
      let id = r.id ?? `gw-${slug(`${pg.titulo}-${r.titulo}`)}`;
      if (vistos.has(id)) { let n = 2; while (vistos.has(`${id}-${n}`)) n++; id = `${id}-${n}`; }
      vistos.add(id);
      out.push({
        id, title: r.titulo, region: '', subcategory: r.sub, coordinates: [wx, wy],
        description: `Local segundo o GTA Wiki (página "${pg.titulo}").`,
        howToSteps: [], requirements: { character: 'ambos' }, rewards: [], status: 'nao-verificado',
        tags: ['fonte-externa', 'gtawiki'], fonte: FONTE_GTAWIKI.credito, fonteUrl: wikiUrl(r.pagina ?? pg.titulo),
      });
      rel.convertidos++; rel.porSub[r.sub] = (rel.porSub[r.sub] || 0) + 1;
    }
  }
  // 3.25: o que só enche o mapa (e a página do wiki sem tipo, que caía em "Outros pontos") não entra
  const antesDaLimpeza = out.length;
  for (let i = out.length - 1; i >= 0; i--) if (SUBS_FORA.has(out[i].subcategory)) out.splice(i, 1);
  rel.limpeza = antesDaLimpeza - out.length;
  const limpos = semHistoria(out);
  rel.convertidos = limpos.length;
  return { marcadores: limpos, relatorio: rel };
}
