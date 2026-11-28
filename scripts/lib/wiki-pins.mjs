/*
 * Pins do GTA Wiki ({{LeonidaDayMap}}) -> marcações do site.
 *
 * Cada página do wiki que marca posições vira pins numa subcategoria do site. A regra é pela página
 * (ou pela categoria que o próprio wiki guarda com store=yes) e pelo contexto (seção, linha da tabela).
 * Página que não se encaixa em nenhuma regra fica de fora e aparece no relatório: nada de chute.
 * Os textos dos editores do wiki não são copiados: entram nome, posição e o link da página.
 */
import { lerPinsLeonida } from './wiki.mjs';
import { SERIES_CARTAS } from '../../src/fontes/opengta6.js';

export const FONTE_GTAWIKI = {
  id: 'gtawiki', nome: 'GTA Wiki', autor: 'GTA Wiki e colaboradores', licenca: 'CC BY-NC-SA 3.0', url: 'https://gta.wiki',
  credito: 'GTA Wiki e colaboradores (CC BY-NC-SA 3.0)',
};
const slug = s => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80);
const wikiUrl = p => `https://gta.wiki/w/${encodeURIComponent(p.replace(/ /g, '_')).replace(/%2F/g, '/').replace(/'/g, '%27')}`;

/** Regras por página do wiki: [teste do título da página, função(pin, página) -> { sub, titulo } | null]. */
const POR_PAGINA = [
  [/^Strangers & Freaks in GTA VI$/, 'MISSAO'],
  [/^Unique Playlists$/, (p) => ({ sub: 'playlist', titulo: `Pôster de playlist${p.secao ? ` (${p.secao})` : ''}: ${p.linha || p.titulo || 'local'}` })],
  [/^Collectible Card Sets(\/locations)?$/, 'CARTA'],
  [/^Top Fun Drone Races$/, (p) => ({ sub: 'drone', titulo: p.titulo || p.linha || 'Corrida de drone Top Fun' })],
  [/^Smash 'n' Grabs$/, (p) => ({ sub: /pawn|penhor|empeñ/i.test(`${p.linha} ${p.titulo}`) ? 'penhor' : 'joalheria', titulo: p.titulo || p.linha || "Smash 'n' Grab" })],
  [/^Payday Loans$/, (p) => ({ sub: 'agiota', titulo: p.titulo || p.linha || 'Payday Loans' })],
  [/^Weapon Stores in GTA VI$/, (p) => ({ sub: 'loja-armas', titulo: p.titulo || p.linha || 'Loja de armas' })],
];
/** Categoria guardada pelo wiki (store=yes) -> subcategoria. "town" e áreas ficam de fora (são regiões, não pontos). */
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
  const rel = { paginas: paginas.length, pins: 0, convertidos: 0, porSub: {}, ignoradas: {}, foraDoMapa: 0 };
  const out = [], vistos = new Set(), lugares = new Set();
  const missaoPorSlug = new Map((ctx.missoes ?? []).map(m => [slug(m.nome), m]));
  const veiculoPorNome = new Map((ctx.veiculos ?? []).map(v => [slug(v.title.replace(/\(.*?\)/g, '')), v]));
  for (const pg of paginas) {
    const pins = lerPinsLeonida(pg.texto);
    rel.pins += pins.length;
    const regra = POR_PAGINA.find(([re]) => re.test(pg.titulo))?.[1];
    const usadosNaPagina = new Set();
    for (const p of pins) {
      let r = null;
      if (regra === 'MISSAO') {
        // ponto de início de missão secundária: id igual ao do item da lista (ms-…), então o progresso continua
        const m = missaoPorSlug.get(slug(p.linha)), nome = m?.nome;
        // o link vai para a página da missão (a mesma do item da lista)
        if (nome && !usadosNaPagina.has(nome)) { usadosNaPagina.add(nome); r = { sub: 'secundaria', titulo: nome, id: `ms-${slug(nome)}`, missao: true, pagina: m.pagina || nome }; }
      } else if (regra === 'CARTA') {
        const serie = SERIES_CARTAS.find(([, ks]) => ks.some(k => p.secao.toLowerCase().includes(k)))?.[0];
        if (serie) r = { sub: serie, titulo: `${p.secao}${p.linha ? ` #${p.linha}` : ''}` };
      } else if (typeof regra === 'function') {
        r = regra(p, pg);
      } else if (p.guardar?.categoria && POR_CATEGORIA[p.guardar.categoria]) {
        r = { sub: POR_CATEGORIA[p.guardar.categoria], titulo: (p.guardar.nome || pg.titulo).replace(/\s*\((manufacturer|business|GTA VI)\)$/i, '') };
      } else {
        const v = veiculoPorNome.get(slug(pg.titulo.replace(/\(.*?\)/g, '')));
        if (v) r = { sub: 'spawn', titulo: `Onde achar: ${v.title}${/police/i.test(pg.titulo) && !/polícia/i.test(v.title) ? ' (polícia)' : ''}` };
        else {
          const porNome = POR_NOME.find(([re]) => re.test(pg.titulo))?.[1];
          if (porNome && pins.length <= 3) r = { sub: porNome, titulo: p.titulo || pg.titulo };
        }
      }
      if (!r) { rel.ignoradas[pg.titulo] = (rel.ignoradas[pg.titulo] || 0) + 1; continue; }
      const [wx, wy] = p.mundo;
      if (wx < 0 || wx > 1000 || wy < 0 || wy > 1396) { rel.foraDoMapa++; continue; }
      // o mesmo lugar em duas páginas (ex.: a loja e a página do fabricante) vira um pin só; missões no mesmo ponto continuam separadas
      const lugar = `${r.sub}:${Math.round(wx * 2)}:${Math.round(wy * 2)}`;
      if (!r.missao) { if (lugares.has(lugar)) continue; lugares.add(lugar); }
      let id = r.id ?? `gw-${slug(`${pg.titulo}-${r.titulo}`)}`;
      if (vistos.has(id)) { if (r.missao) continue; let n = 2; while (vistos.has(`${id}-${n}`)) n++; id = `${id}-${n}`; }
      vistos.add(id);
      out.push({
        id, title: r.titulo, region: '', subcategory: r.sub, coordinates: [wx, wy],
        description: r.missao ? 'Ponto de início da missão, segundo o GTA Wiki.' : `Local segundo o GTA Wiki (página "${pg.titulo}").`,
        howToSteps: [], requirements: { character: 'ambos' }, rewards: [], status: 'nao-verificado',
        tags: ['fonte-externa', 'gtawiki', ...(r.missao ? ['missao'] : [])], fonte: FONTE_GTAWIKI.credito, fonteUrl: wikiUrl(r.pagina ?? pg.titulo),
      });
      rel.convertidos++; rel.porSub[r.sub] = (rel.porSub[r.sub] || 0) + 1;
    }
  }
  return { marcadores: out, relatorio: rel };
}
