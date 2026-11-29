/*
 * Arquivo de base mais leve: o que se repete em todos os pontos (crédito, etiquetas da fonte, legenda e crédito
 * das fotos, campos vazios) sai de cada linha e vai uma vez só no cabeçalho ("padrao"). O site e os scripts
 * expandem de volta antes de usar, então nada se perde. Arquivos antigos (sem "padrao") continuam valendo.
 * Usado por scripts/importar-fontes.mjs (ao gravar), pelo App (ao ler) e por scripts/gerar-paginas.mjs.
 */
const VAZIO = { status: 'nao-verificado', region: '' };
const igual = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/**
 * @param {Record<string, any>[]} marcadores pontos completos
 * @param {{ fonte: string; tags: string[]; foto?: { base: string; legenda: string; credito: string } }} padrao
 */
export function compactarMarcadores(marcadores, padrao) {
  const tagsFonte = new Set(padrao.tags);
  const compactos = marcadores.map(m0 => {
    const m = { ...m0 };
    if (m.fonte === padrao.fonte) delete m.fonte;
    if (Array.isArray(m.tags)) { const t = m.tags.filter(x => !tagsFonte.has(x)); if (t.length) m.tags = t; else delete m.tags; }
    for (const [k, v] of Object.entries(VAZIO)) if (m[k] === v) delete m[k];
    for (const k of ['howToSteps', 'rewards']) if (Array.isArray(m[k]) && !m[k].length) delete m[k];
    if (igual(m.requirements, { character: 'ambos' })) delete m.requirements;
    const f = padrao.foto, mid = m.midia;
    if (f && Array.isArray(mid) && mid.length === 1 && typeof mid[0]?.src === 'string' && mid[0].src.startsWith(f.base)
      && mid[0].legenda === f.legenda && mid[0].credito === f.credito && Object.keys(mid[0]).length === 3) {
      m.foto = mid[0].src.slice(f.base.length); delete m.midia;
    }
    return m;
  });
  return { padrao, marcadores: compactos };
}

/** Pontos completos de um arquivo de base (compacto ou não). */
export function expandirBase(arquivo) {
  const ms = Array.isArray(arquivo?.marcadores) ? arquivo.marcadores : [];
  const p = arquivo?.padrao;
  if (!p || typeof p !== 'object') return ms;
  const tags = Array.isArray(p.tags) ? p.tags.filter(t => typeof t === 'string') : [];
  const f = p.foto && typeof p.foto.base === 'string' && /^https:\/\//.test(p.foto.base) ? p.foto : null;
  return ms.map(m0 => {
    if (!m0 || typeof m0 !== 'object') return m0;
    const m = { ...m0 };
    if (m.fonte === undefined && typeof p.fonte === 'string') m.fonte = p.fonte;
    m.tags = [...tags, ...(Array.isArray(m.tags) ? m.tags : [])];
    for (const [k, v] of Object.entries(VAZIO)) if (m[k] === undefined) m[k] = v;
    if (m.howToSteps === undefined) m.howToSteps = [];
    if (m.rewards === undefined) m.rewards = [];
    if (m.requirements === undefined) m.requirements = { character: 'ambos' };
    if (typeof m.foto === 'string') {
      if (f && /^[\w./-]+$/.test(m.foto) && !m.foto.includes('..')) m.midia = [{ src: f.base + m.foto, legenda: f.legenda, credito: f.credito }];
      delete m.foto;
    }
    return m;
  });
}
