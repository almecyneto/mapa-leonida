#!/usr/bin/env node
/*
 * Auditoria das bases abertas publicadas com o site (public/data/fontes/*.json).
 * Mostra, por tema, quantos pontos há, quantos já têm os campos estruturados (onde e como pegar,
 * quando aparece, recompensa, referência) e lista o que está vago (sem descrição ou curto demais),
 * para saber o que ainda depende da fonte. Não muda nenhum arquivo.
 *
 *   npm run auditar-dados                 resumo no terminal
 *   npm run auditar-dados -- --json=x.json   também grava o relatório completo em JSON
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expandirBase } from '../src/fontes/compactar.js';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const arg = n => (process.argv.find(a => a.startsWith(`--${n}=`)) ?? '').split('=').slice(1).join('=');
const pasta = join(RAIZ, 'public', 'data', 'fontes');
const idx = existsSync(join(pasta, 'index.json')) ? JSON.parse(readFileSync(join(pasta, 'index.json'), 'utf8')) : { fontes: [] };
const pontos = [];
for (const f of idx.fontes ?? []) {
  const p = join(pasta, f.arquivo);
  if (existsSync(p)) for (const m of expandirBase(JSON.parse(readFileSync(p, 'utf8')))) pontos.push({ ...m, _fonte: f.id });
}

const TEMAS = {
  veiculos: { nome: 'Veículos (especiais, spawns, encomendas, peças do Wyman)', subs: ['especial', 'spawn', 'encomenda', 'wyman'], campos: ['aparece', 'referencia', 'ferramenta', 'rastreador'], etiquetas: ['raro', 'secreto', 'variante-rara', 'garagem', 'rosa', 'homenagem', 'noite'] },
  eventos: { nome: 'Eventos aleatórios', subs: ['evento'], campos: ['gatilho', 'pagamento', 'consequencia', 'referencia'], etiquetas: ['noite', 'historia', 'referencia'] },
  easter: { nome: 'Easter eggs', subs: ['easter'], campos: ['gatilho', 'referencia', 'recompensa'], etiquetas: ['noite', 'historia', 'referencia'] },
};
const vago = m => !m.description || m.description.replace(/\(.*?\)/g, '').trim().length < 25;
const rel = { geradoEm: new Date().toISOString(), atualizadoEm: idx.atualizadoEm ?? null, totalPontos: pontos.length, temas: {} };
for (const [id, t] of Object.entries(TEMAS)) {
  const ms = pontos.filter(m => t.subs.includes(m.subcategory));
  const campos = Object.fromEntries(t.campos.map(c => [c, ms.filter(m => m.ficha?.[c] !== undefined && m.ficha[c] !== '').length]));
  const etiquetas = Object.fromEntries(t.etiquetas.map(e => [e, ms.filter(m => m.tags?.includes(e)).length]));
  const vagos = ms.filter(vago).map(m => ({ id: m.id, titulo: m.title, descricao: m.description || '' }));
  const comFoto = ms.filter(m => m.midia?.length).length;
  // guia de interação (3.10): tipo de ativação, revisados à mão e o que a fonte ainda não diz
  const comGuia = ms.filter(m => m.guia);
  const guia = comGuia.length ? {
    comGuia: comGuia.length, revisados: comGuia.filter(m => m.guia.curado).length,
    tipos: comGuia.reduce((a, m) => ({ ...a, [m.guia.tipoAtivacao]: (a[m.guia.tipoAtivacao] ?? 0) + 1 }), {}),
    comRecompensaOuReferencia: comGuia.filter(m => m.guia.recompensaOuReferencia).length,
    series: [...new Set(comGuia.map(m => m.guia.cadeia?.nome).filter(Boolean))],
    faltaSaber: comGuia.reduce((a, m) => { (m.guia.faltaSaber ?? []).forEach(x => { a[x] = (a[x] ?? 0) + 1; }); return a; }, {}),
    // easter eggs (3.13): tema principal, onde fica, foto descrita, contexto, pontos ligados
    temas: comGuia.reduce((a, m) => { const t = m.guia.temas?.[0]; if (t) a[t] = (a[t] ?? 0) + 1; return a; }, {}),
    comLocal: comGuia.filter(m => m.guia.local?.area).length, comLugar: comGuia.filter(m => m.guia.local?.lugar).length,
    comFotoDescrita: comGuia.filter(m => m.guia.naFoto).length, comContexto: comGuia.filter(m => m.guia.contexto?.length).length,
    comLigados: comGuia.filter(m => m.guia.ligados?.length).length,
  } : null;
  rel.temas[id] = { nome: t.nome, total: ms.length, comFoto, campos, etiquetas, vagos, ...(guia ? { guia } : {}) };
  console.log(`\n${t.nome}: ${ms.length} pontos (${comFoto} com foto do jogo)`);
  console.log(`  campos estruturados: ${Object.entries(campos).map(([c, n]) => `${c} ${n}`).join(' · ')}`);
  console.log(`  filtros: ${Object.entries(etiquetas).map(([e, n]) => `${e} ${n}`).join(' · ')}`);
  if (guia) console.log(`  guia: ${guia.comGuia} com passo a passo (${guia.revisados} revisados à mão) · ${Object.entries(guia.tipos).map(([k, n]) => `${k} ${n}`).join(' · ')}\n  falta saber: ${Object.entries(guia.faltaSaber).map(([k, n]) => `${k} ${n}`).join(' · ') || 'nada'}`);
  if (guia && Object.keys(guia.temas).length) console.log(`  temas: ${Object.entries(guia.temas).map(([k, n]) => `${k} ${n}`).join(' · ')} · foto descrita ${guia.comFotoDescrita} · contexto ${guia.comContexto}`);
  if (guia) console.log(`  onde fica: ${guia.comLocal} com área, ${guia.comLugar} com lugar com nome · pontos ligados ${guia.comLigados}`);
  console.log(`  sem descrição ou vagos (dependem da fonte): ${vagos.length}${vagos.length ? ` — ex.: ${vagos.slice(0, 5).map(v => v.titulo).join('; ')}` : ''}`);
}
const saida = arg('json');
if (saida) { writeFileSync(saida, JSON.stringify(rel, null, 2) + '\n'); console.log(`\nRelatório completo: ${saida}`); }
