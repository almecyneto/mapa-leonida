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
  const pt = vozes.filter(v => /^pt([-_]|$)/i.test(v.lang));
  const br = pt.filter(v => /br/i.test(v.lang));
  return br.find(v => v.localService) ?? br[0] ?? pt.find(v => v.localService) ?? pt[0] ?? null;
}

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

/** Lê o texto em voz alta. Chame dentro do toque/clique. */
export function falar(texto: string, ao: { comecar?(): void; terminar?(): void; problema?(p: ProblemaVoz): void }) {
  if (!vozDisponivel()) { ao.problema?.('sem-suporte'); return; }
  const s = window.speechSynthesis;
  let comecou = false;
  const iniciar = (vozes: readonly SpeechSynthesisVoice[]) => {
    const voz = escolherVoz(vozes);
    if (!voz && vozes.length > 0) { ao.problema?.('sem-voz-pt'); return; }
    const u = new SpeechSynthesisUtterance(paraFala(texto));
    u.lang = 'pt-BR';
    if (voz) u.voice = voz;
    u.rate = 1; u.pitch = 1; u.volume = 1;
    u.onstart = () => { comecou = true; ao.comecar?.(); };
    u.onend = () => { if (falaAtual === u) falaAtual = null; comecou = true; ao.terminar?.(); };
    u.onerror = (e: SpeechSynthesisErrorEvent) => {
      if (falaAtual === u) falaAtual = null;
      comecou = true;
      if (e.error === 'interrupted' || e.error === 'canceled') ao.terminar?.();
      else ao.problema?.(vozes.length === 0 ? 'sem-voz' : e.error === 'language-unavailable' || e.error === 'voice-unavailable' ? 'sem-voz-pt' : 'erro');
    };
    falaAtual = u;
    if (s.paused) s.resume();
    s.speak(u);
    // a fala que nunca começa (navegador sem voz de verdade): avisa em vez de ficar mudo
    setTimeout(() => {
      if (comecou || falaAtual !== u) return;
      falaAtual = null; s.cancel();
      ao.problema?.(vozes.length === 0 ? 'sem-voz' : 'nao-comecou');
    }, 5000);
  };
  const ocupada = s.speaking || s.pending;
  if (ocupada) s.cancel();
  const vozes = s.getVoices();
  if (vozes.length && !ocupada) iniciar(vozes); // na hora: o iPhone só fala dentro do toque
  else if (vozes.length) setTimeout(() => iniciar(s.getVoices()), 120); // o Chrome ignora speak() logo depois de cancel()
  else esperarVozes().then(iniciar);
}
