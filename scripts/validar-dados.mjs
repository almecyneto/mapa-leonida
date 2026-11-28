// Confere public/data/markers.json antes de publicar: npm run validar-dados
import fs from 'node:fs';
const file = new URL('../public/data/markers.json', import.meta.url);
const d = JSON.parse(fs.readFileSync(file, 'utf8'));
const list = Array.isArray(d) ? d : d.marcadores;
const erros = [], avisos = [], ids = new Set();
if (!Array.isArray(list)) { console.error('Esperado { "marcadores": [...] }'); process.exit(1); }
list.forEach((m, i) => {
  const onde = `#${i} (${m?.id ?? 'sem id'})`;
  if (!m || typeof m !== 'object') return erros.push(`${onde}: não é um objeto`);
  if (typeof m.id !== 'string' || !m.id.trim()) erros.push(`${onde}: id ausente`);
  else if (ids.has(m.id)) erros.push(`${onde}: id repetido`); else ids.add(m.id);
  if (typeof m.title !== 'string' || !m.title.trim()) erros.push(`${onde}: título ausente`);
  if (typeof m.subcategory !== 'string') erros.push(`${onde}: subcategoria ausente`);
  if (!Array.isArray(m.coordinates) || m.coordinates.length !== 2 || !m.coordinates.every(Number.isFinite)) erros.push(`${onde}: coordenadas inválidas`);
  // fotos: caminho em public/ (o arquivo precisa existir) ou link https
  for (const [k, f] of (Array.isArray(m.midia) ? m.midia : []).entries()) {
    const src = typeof f?.src === 'string' ? f.src.trim() : '';
    if (!src) { erros.push(`${onde}: foto ${k + 1} sem src`); continue; }
    if (/^[a-z][a-z0-9+.-]*:/i.test(src)) { if (!/^https:\/\//i.test(src)) erros.push(`${onde}: foto ${k + 1} com link não permitido (${src})`); continue; }
    if (!fs.existsSync(new URL('../public/' + src.replace(/^\.?\//, ''), import.meta.url))) avisos.push(`${onde}: foto não encontrada em public/${src}`);
  }
  // ficha: só números, textos, sim/não ou listas de textos
  if (m.ficha !== undefined) {
    if (!m.ficha || typeof m.ficha !== 'object' || Array.isArray(m.ficha)) erros.push(`${onde}: ficha deve ser um objeto`);
    else for (const [k, v] of Object.entries(m.ficha)) {
      const ok = typeof v === 'string' || typeof v === 'boolean' || (typeof v === 'number' && Number.isFinite(v)) || (Array.isArray(v) && v.every(x => typeof x === 'string'));
      if (!ok) erros.push(`${onde}: ficha.${k} com valor inválido`);
    }
  }
});
// bases abertas (public/data/fontes, geradas por scripts/importar-fontes.mjs)
const pastaFontes = new URL('../public/data/fontes/', import.meta.url);
if (fs.existsSync(pastaFontes)) {
  for (const nome of fs.readdirSync(pastaFontes).filter(n => n.endsWith('.json') && n !== 'index.json')) {
    let f; try { f = JSON.parse(fs.readFileSync(new URL(nome, pastaFontes), 'utf8')); } catch { erros.push(`fontes/${nome}: JSON inválido`); continue; }
    const ms = Array.isArray(f?.marcadores) ? f.marcadores : null;
    if (!ms) { erros.push(`fontes/${nome}: sem lista "marcadores"`); continue; }
    const vistos = new Set(); let ruins = 0;
    for (const m of ms) {
      if (!m || typeof m.id !== 'string' || vistos.has(m.id) || ids.has(m.id) || !Array.isArray(m.coordinates) || !m.coordinates.every(Number.isFinite)) ruins++;
      else vistos.add(m.id);
    }
    if (ruins) erros.push(`fontes/${nome}: ${ruins} ponto(s) com id repetido ou coordenadas inválidas`);
    console.log(`fontes/${nome}: ${ms.length} pontos (${f?.fonte?.nome ?? 'fonte'}, ${f?.fonte?.licenca ?? 'licença?'})`);
  }
}
const exemplos = list.filter(m => m?.status === 'exemplo').length;
console.log(`${list.length} marcações · ${exemplos} de exemplo · ${list.filter(m => m?.status === 'verificado').length} verificadas`);
if (avisos.length) console.warn('Avisos:\n' + avisos.join('\n'));
if (exemplos) console.warn(`Atenção: ${exemplos} marcação(ões) de exemplo; troque ou apague antes de publicar.`);
if (erros.length) { console.error(erros.join('\n')); process.exit(1); }
console.log('OK');
