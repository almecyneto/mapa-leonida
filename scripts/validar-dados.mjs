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
// looks e tatuagens do GTA Town (public/data/gtatown, gerados por scripts/importar-gtatown-estilo.mjs).
// A pasta é opcional: se o GTA Town revogar a autorização, ela é apagada e o site segue sem ela.
const pastaGT = new URL('../public/data/gtatown/', import.meta.url);
if (fs.existsSync(pastaGT)) {
  const { validarGtaTown } = await import('../src/fontes/gtatown-estilo.js');
  const ler = nome => {
    const u = new URL(nome, pastaGT);
    if (!fs.existsSync(u)) { erros.push(`gtatown/${nome}: arquivo ausente (a pasta existe, mas está incompleta)`); return undefined; }
    try { return JSON.parse(fs.readFileSync(u, 'utf8')); } catch { erros.push(`gtatown/${nome}: JSON inválido`); return undefined; }
  };
  const looks = ler('looks.json'), tatuagens = ler('tatuagens.json'), indice = ler('indice.json');
  const problemas = validarGtaTown({ looks, tatuagens, indice });
  erros.push(...problemas.map(p => `gtatown/${p}`));
  console.log(`gtatown: ${looks?.looks?.length ?? 0} looks, ${tatuagens?.tatuagens?.length ?? 0} tatuagens, ${indice?.lojas?.length ?? 0} lojas e ${indice?.estudios?.length ?? 0} estúdios no índice${problemas.length ? ` (${problemas.length} problema(s))` : ''}`);
  // imagens dos looks de criadores que autorizaram (opcional; docs/licencas/criadores/)
  const uImg = new URL('imagens-looks.json', pastaGT);
  if (fs.existsSync(uImg)) {
    const { validarImagensLooks, CRIADORES_AUTORIZADOS } = await import('../src/fontes/imagens-looks.js');
    let dImg; try { dImg = JSON.parse(fs.readFileSync(uImg, 'utf8')); } catch { erros.push('gtatown/imagens-looks.json: JSON inválido'); }
    if (dImg) {
      const pi = validarImagensLooks(dImg, looks?.looks);
      erros.push(...pi.map(p => `gtatown/${p}`));
      const porCriador = CRIADORES_AUTORIZADOS.map(c => {
        const es = Object.values(dImg.imagens ?? {}).filter(e => e?.criador === c.id);
        const pasta = new URL(`../public/imagens/looks/${c.id}/`, import.meta.url);
        if (fs.existsSync(pasta)) for (const e of es) if (!fs.existsSync(new URL(`../public/${e.arquivo}`, import.meta.url))) erros.push(`gtatown/imagens-looks: falta o arquivo ${e.arquivo}`);
        return `${c.nome} ${es.length}${fs.existsSync(pasta) ? '' : ' (sem pasta)'}`;
      });
      console.log(`imagens dos looks: ${porCriador.join(', ')}${pi.length ? ` (${pi.length} problema(s))` : ''}`);
    }
  }
} else console.log('gtatown: pasta ausente (looks e tatuagens desligados)');
const exemplos = list.filter(m => m?.status === 'exemplo').length;
console.log(`${list.length} marcações · ${exemplos} de exemplo · ${list.filter(m => m?.status === 'verificado').length} verificadas`);
if (avisos.length) console.warn('Avisos:\n' + avisos.join('\n'));
if (exemplos) console.warn(`Atenção: ${exemplos} marcação(ões) de exemplo; troque ou apague antes de publicar.`);
if (erros.length) { console.error(erros.join('\n')); process.exit(1); }
console.log('OK');
