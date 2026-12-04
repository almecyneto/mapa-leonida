/*
 * Ler em voz alta (3.33; corrigido na 3.33.1). Usa a voz do próprio aparelho (speechSynthesis): de graça, sem chave e
 * sem gastar a cota da IA. Na 3.33 o som não saía em vários aparelhos. O que este arquivo resolve:
 *   - o Chrome carrega as vozes depois (getVoices() vem vazio na 1ª vez): espera o "voiceschanged" (até 1,5 s);
 *   - o Chrome ignora um speak() logo depois de um cancel(): só cancela se tiver algo falando, e espera um pouco;
 *   - o Chrome às vezes fica "pausado" depois de outra aba falar: resume() antes de falar;
 *   - o Chrome pode jogar fora a fala no meio (coleta de lixo): a fala fica guardada até terminar;
 *   - no Android a língua da voz vem "pt_BR": a fala vai sempre como "pt-BR";
 *   - o iPhone só fala dentro do toque: quando as vozes já estão prontas, fala na hora, sem esperar nada;
 *   - quando não sai som (navegador sem voz, fala que não começa), avisa em vez de ficar mudo.
 */
import { paraFala } from './resposta.js';

export type ProblemaVoz = 'sem-suporte' | 'sem-voz' | 'sem-voz-pt' | 'nao-comecou' | 'erro';
export const AVISO_VOZ: Record<ProblemaVoz, string> = {
  'sem-suporte': 'Este navegador não lê em voz alta.',
  'sem-voz': 'Este navegador não tem voz instalada para ler em voz alta. No celular ou no Chrome costuma funcionar.',
  'sem-voz-pt': 'Este aparelho não tem voz em português instalada.',
  'nao-comecou': 'O som não saiu. Confira o volume da mídia e, no iPhone, se ele não está no modo silencioso.',
  erro: 'Não deu para ler em voz alta agora. Tente de novo.',
};

export const vozDisponivel = () => typeof window !== 'undefined' && 'speechSynthesis' in window && typeof window.SpeechSynthesisUtterance === 'function';
export const ehIphone = () => typeof navigator !== 'undefined' && (/iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));

/** A melhor voz em português: do Brasil e instalada no aparelho primeiro (aí o texto não sai dele). */
export function escolherVoz(vozes: readonly SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  return vozesParaTentar(vozes)[0] ?? null;
}
/**
 * 3.35: as vozes em português na ordem em que tenta (no máximo 4). Se uma não toca (no Linux, a voz do sistema às vezes
 * aparece na lista mas fica muda), passa para a próxima: pt-BR do aparelho, pt-BR da rede (Google), outro português.
 */
export function vozesParaTentar(vozes: readonly SpeechSynthesisVoice[]): SpeechSynthesisVoice[] {
  const pt = vozes.filter(v => /^pt([-_]|$)/i.test(v.lang));
  const br = pt.filter(v => /br/i.test(v.lang)), outras = pt.filter(v => !/br/i.test(v.lang));
  const ordem = [...br.filter(v => v.localService), ...br.filter(v => !v.localService), ...outras.filter(v => v.localService), ...outras.filter(v => !v.localService)];
  return [...new Set(ordem)].slice(0, 4);
}
export const ehLinuxDesktop = () => typeof navigator !== 'undefined' && /Linux/.test(navigator.userAgent) && !/Android/.test(navigator.userAgent);

function esperarVozes(ms = 1500): Promise<SpeechSynthesisVoice[]> {
  const s = window.speechSynthesis;
  const ja = s.getVoices();
  if (ja.length) return Promise.resolve(ja);
  return new Promise(ok => {
    let feito = false;
    const fim = () => { if (feito) return; feito = true; s.removeEventListener?.('voiceschanged', fim); ok(s.getVoices()); };
    s.addEventListener?.('voiceschanged', fim);
    setTimeout(fim, ms);
  });
}

let falaAtual: SpeechSynthesisUtterance | null = null; // guardada até terminar (o Chrome pode jogar fora antes)

export function pararDeFalar() {
  falaAtual = null;
  if (vozDisponivel()) window.speechSynthesis.cancel();
}

/**
 * Lê o texto em voz alta. Chame dentro do toque/clique. `problema` recebe também os nomes das vozes que tentou.
 * 3.35: cada voz tem 2,5 s para começar; se não começar (ou der erro), tenta a próxima da lista.
 */
export function falar(texto: string, ao: { comecar?(): void; terminar?(): void; problema?(p: ProblemaVoz, tentadas: string[]): void }) {
  if (!vozDisponivel()) { ao.problema?.('sem-suporte', []); return; }
  const s = window.speechSynthesis;
  const tentadas: string[] = [];
  let acabou = false;
  const desistir = (p: ProblemaVoz) => { if (acabou) return; acabou = true; falaAtual = null; ao.problema?.(p, tentadas); };
  const tentar = (fila: (SpeechSynthesisVoice | null)[], semNenhuma: boolean) => {
    if (acabou) return;
    if (!fila.length) { desistir(semNenhuma ? 'sem-voz' : 'nao-comecou'); return; }
    const [voz, ...resto] = fila;
    tentadas.push(voz ? voz.name : 'voz padrão do navegador');
    const u = new SpeechSynthesisUtterance(paraFala(texto));
    u.lang = 'pt-BR';
    if (voz) u.voice = voz;
    u.rate = 1; u.pitch = 1; u.volume = 1;
    let comecou = false, passou = false;
    const proxima = () => { if (passou || acabou) return; passou = true; if (falaAtual === u) falaAtual = null; s.cancel(); setTimeout(() => tentar(resto, semNenhuma), 150); };
    u.onstart = () => { if (passou || acabou) return; comecou = true; ao.comecar?.(); };
    u.onend = () => { if (passou || acabou) return; if (!comecou) { proxima(); return; } acabou = true; if (falaAtual === u) falaAtual = null; ao.terminar?.(); };
    u.onerror = (e: SpeechSynthesisErrorEvent) => {
      if (passou || acabou) return;
      if (e.error === 'interrupted' || e.error === 'canceled') { acabou = true; if (falaAtual === u) falaAtual = null; ao.terminar?.(); return; }
      proxima();
    };
    falaAtual = u;
    if (s.paused) s.resume();
    s.speak(u);
    setTimeout(() => { if (!comecou) proxima(); }, 2500);
  };
  const iniciar = (vozes: readonly SpeechSynthesisVoice[]) => {
    const fila = vozesParaTentar(vozes);
    if (!fila.length && vozes.length > 0) { desistir('sem-voz-pt'); return; }
    tentar(fila.length ? [...fila, null] : [null], vozes.length === 0);
  };
  const ocupada = s.speaking || s.pending;
  if (ocupada) s.cancel();
  const vozes = s.getVoices();
  if (vozes.length && !ocupada) iniciar(vozes); // na hora: o iPhone só fala dentro do toque
  else if (vozes.length) setTimeout(() => iniciar(s.getVoices()), 120); // o Chrome ignora speak() logo depois de cancel()
  else esperarVozes().then(iniciar);
}
