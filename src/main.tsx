import { createRoot } from 'react-dom/client';
import App, { bootstrap } from './App';
import './index.css';

// Carrega login (retorno do Google) e dados antes do primeiro render.
bootstrap().finally(() => createRoot(document.getElementById('root')!).render(<App />));

// Modo offline (PWA): só em HTTPS (ou localhost) e fora de iframes.
const topLevel = (() => { try { return window.top === window.self; } catch { return false; } })();
if ('serviceWorker' in navigator && topLevel && import.meta.env.PROD && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  window.addEventListener('load', () => { navigator.serviceWorker.register('./sw.js').catch(() => undefined); });
}
