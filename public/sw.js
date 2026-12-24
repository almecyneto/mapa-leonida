/* Service worker do Mapa de Leonida: funciona offline depois da primeira visita.
 * • Página e dados (data/*.json): rede primeiro, cópia em cache se estiver offline.
 * • Arquivos com hash (assets/), ícones e imagens: cache primeiro.
 * • Blocos do mapa detalhado hospedados no site: cache próprio, até MAX_BLOCOS.
 * Troque VERSAO para forçar a limpeza do cache antigo. */
const VERSAO = 'mapa-leonida-3.38.11'; // troque junto com src/versao.ts: quem já visitou recebe os arquivos novos
const BLOCOS = 'mapa-leonida-blocos'; // blocos do mapa detalhado hospedados no próprio site
const MAX_BLOCOS = 1500;
const ESSENCIAIS = ['./', './index.html', './manifest.webmanifest', './data/markers.json', './mapa/leonida-oficial.webp', './icons/icon-192.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSAO).then(c => c.addAll(ESSENCIAIS).catch(() => undefined)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSAO && k !== BLOCOS).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return; // blocos externos, fontes, análise e o progresso.php (POST) passam direto
  if (/\/(contador|progresso)\.php$/.test(url.pathname)) return; // contador e códigos salvos: sempre do servidor, nunca do cache
  if (/\/\d+\/\d+,\d+,\d+\.jpg$/.test(url.pathname)) { // blocos próprios: cache primeiro, com limite
    e.respondWith(caches.open(BLOCOS).then(c => c.match(req).then(hit => hit || fetch(req).then(r => {
      if (r.ok) c.put(req, r.clone()).then(() => c.keys()).then(ks => Promise.all(ks.slice(0, Math.max(0, ks.length - MAX_BLOCOS)).map(k => c.delete(k))));
      return r;
    }))));
    return;
  }
  const redeAntes = req.mode === 'navigate' || url.pathname.includes('/data/');
  if (redeAntes) {
    e.respondWith(fetch(req).then(r => { const c = r.clone(); caches.open(VERSAO).then(k => k.put(req, c)); return r; })
      .catch(() => caches.match(req).then(r => r || caches.match('./index.html'))));
    return;
  }
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => {
    if (r.ok) { const c = r.clone(); caches.open(VERSAO).then(k => k.put(req, c)); }
    return r;
  })));
});
