import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/**
 * SEO e análise de acesso:
 * • troca %SITE_URL% no index.html pelo endereço público (VITE_SITE_URL);
 * • gera robots.txt e um sitemap.xml básico no build (scripts/gerar-paginas.mjs troca pelo completo, com as páginas do guia);
 * • injeta o Plausible (sem cookies) só se VITE_PLAUSIBLE_DOMAIN estiver definido.
 */
function seo(env: Record<string, string>): Plugin {
  // no Vercel, sem VITE_SITE_URL, usa o domínio de produção que ele informa no build
  const site = (env.VITE_SITE_URL || (env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${env.VERCEL_PROJECT_PRODUCTION_URL}` : '') || 'https://seu-dominio.com.br').replace(/\/$/, '');
  const plausible = env.VITE_PLAUSIBLE_DOMAIN;
  return {
    name: 'mapa-leonida-seo',
    transformIndexHtml(html) {
      let out = html.replaceAll('%SITE_URL%', site);
      if (plausible) out = out.replace('</head>', `  <script defer data-domain="${plausible}" src="https://plausible.io/js/script.js"></script>\n</head>`);
      return out;
    },
    generateBundle() {
      const today = new Date().toISOString().slice(0, 10);
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n` });
      this.emitFile({
        type: 'asset', fileName: 'sitemap.xml',
        source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${site}/</loc><lastmod>${today}</lastmod><changefreq>daily</changefreq><priority>1.0</priority></url>\n  <url><loc>${site}/privacidade.html</loc><lastmod>${today}</lastmod><changefreq>yearly</changefreq><priority>0.2</priority></url>\n</urlset>\n`,
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    base: './',
    plugins: [react(), tailwindcss(), seo(env)],
    build: { target: 'es2020', chunkSizeWarningLimit: 900 },
  };
});
