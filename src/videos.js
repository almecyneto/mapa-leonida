/*
 * Vídeos do YouTube nos pins (3.37).
 *   - Todo pin ganha "Procurar vídeos no YouTube": uma BUSCA no YouTube com o nome do ponto (em inglês quando existe,
 *     que é como os vídeos costumam estar), marcada como busca, não como vídeo conferido.
 *   - Vídeos de referência de verdade vêm de public/data/videos.json ({ "videos": { "<id do pin>": [{ url, titulo, canal }] } }),
 *     preenchido à mão. Só entram links do YouTube com um código de vídeo válido; o resto é ignorado.
 * Arquivo em JS puro para os testes usarem.
 */

/** O código de 11 letras do vídeo, de qualquer link do YouTube (watch, youtu.be, shorts, embed, live); null se não for. */
export function idDoYoutube(url) {
  let u;
  try { u = new URL(String(url ?? '')); } catch { return null; }
  if (u.protocol !== 'https:' && u.protocol !== 'http:') return null;
  const host = u.hostname.replace(/^(www\.|m\.|music\.)/, '');
  let id = null;
  if (host === 'youtu.be') id = u.pathname.slice(1).split('/')[0];
  else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
    if (u.pathname === '/watch') id = u.searchParams.get('v');
    else { const m = u.pathname.match(/^\/(shorts|embed|live|v)\/([^/?#]+)/); if (m) id = m[2]; }
  }
  return id && /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
}

/** O link limpo do vídeo (sem rastreio), com o tempo de início quando o link original tinha (t=90, t=1m30s). */
export function linkDoVideo(url) {
  const id = idDoYoutube(url);
  if (!id) return null;
  let t = '';
  try { t = new URL(url).searchParams.get('t') ?? new URL(url).searchParams.get('start') ?? ''; } catch { /* sem tempo */ }
  const seg = /^\d+$/.test(t) ? Number(t) : (() => { const m = t.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/); return m && t ? (+(m[1] ?? 0)) * 3600 + (+(m[2] ?? 0)) * 60 + (+(m[3] ?? 0)) : 0; })();
  return `https://www.youtube.com/watch?v=${id}${seg > 0 ? `&t=${seg}s` : ''}`;
}

/** Confere o videos.json: só pins com ao menos um link válido do YouTube; título e canal curtos e sem HTML. */
export function validarVideos(dados) {
  const out = {};
  const videos = dados && typeof dados === 'object' ? dados.videos : null;
  if (!videos || typeof videos !== 'object') return out;
  const texto = (t, max) => (typeof t === 'string' ? t.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim().slice(0, max) : '');
  for (const [id, lista] of Object.entries(videos)) {
    if (!Array.isArray(lista)) continue;
    const bons = [];
    for (const v of lista.slice(0, 5)) {
      const url = linkDoVideo(typeof v === 'string' ? v : v?.url);
      if (!url || bons.some(b => b.url === url)) continue;
      bons.push({ url, titulo: texto(v?.titulo, 90), canal: texto(v?.canal, 50) });
    }
    if (bons.length) out[id] = bons;
  }
  return out;
}

/** A busca no YouTube para um ponto: "GTA 6" + o nome (o original em inglês quando tem). */
export function buscaNoYoutube(titulo, original) {
  const nome = String(original || titulo || '').replace(/\s*#\d+$/, '').replace(/\s+/g, ' ').trim();
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(`GTA 6 ${nome}`.trim())}`;
}
