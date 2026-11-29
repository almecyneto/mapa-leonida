/*
 * Novidades: lê o CHANGELOG.md e devolve as versões em ordem (a mais nova primeiro).
 * O build (gerar-paginas.mjs) grava data/novidades.json (a janela "Novidades" do mapa)
 * e a página guia/novidades/ com todas as versões.
 *
 * Formato esperado de cada versão no CHANGELOG.md:
 *   ## 3.4.0 — 29/11/2026 · Título curto
 *   Inclui tudo da 3.3.0.            (parágrafo: vira a nota)
 *   - item                           (lista)
 *     continuação do item            (linha recuada)
 *     - subitem                      (lista recuada)
 */
export function lerChangelog(md) {
  const versoes = [];
  let v = null, item = null, noSub = false;
  for (const linha of String(md).split(/\r?\n/)) {
    const h = linha.match(/^## (\d+\.\d+\.\d+)\s*[—–-]\s*([\d/]+)(?:\s*·\s*(.+?))?\s*$/);
    if (h) { v = { versao: h[1], data: h[2], titulo: h[3] ?? '', itens: [] }; versoes.push(v); item = null; continue; }
    if (!v) continue;
    if (/^#|^---\s*$/.test(linha)) { item = null; continue; }
    let m;
    if ((m = linha.match(/^[-*] (.*)$/))) { item = { t: m[1].trim() }; v.itens.push(item); noSub = false; continue; }
    if (item && (m = linha.match(/^\s{2,}[-*] (.*)$/))) { (item.sub ??= []).push(m[1].trim()); noSub = true; continue; }
    if (item && /^\s{2,}\S/.test(linha)) {
      const t = linha.trim();
      if (noSub && item.sub?.length) item.sub[item.sub.length - 1] += ` ${t}`; else item.t += ` ${t}`;
      continue;
    }
    if (!linha.trim()) continue;
    item = null;
    v.nota = v.nota ? `${v.nota} ${linha.trim()}` : linha.trim();
  }
  return versoes;
}

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/** Texto do CHANGELOG em HTML seguro: escapa tudo e só então troca **negrito** e `código`. */
export const mdParaHtml = t => esc(t).replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/`([^`]+)`/g, '<code>$1</code>');
