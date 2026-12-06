/*
 * "Onde estou?" pelo print do jogo (3.34). A pessoa manda um print; a imagem é reduzida aqui no aparelho (o que tira a
 * localização GPS e os dados da foto) e vai para a IA do servidor, que só LÊ os textos (placa de rua, nome do bairro na
 * tela, letreiro). Quem diz onde você está é src/onde-estou.js, comparando com os nomes do mapa: só responde "você está
 * aqui" quando o nome lido existe no mapa e fica num lugar só. Se não tiver certeza, diz isso.
 */
import { useEffect, useMemo, useRef, useState, type PointerEvent as RPointerEvent } from 'react';
import { LuCamera as Camera, LuImagePlus as ImagePlus, LuLocateFixed as LocateFixed, LuMapPin as MapPin, LuMapPinned as MapPinned, LuX as X } from 'react-icons/lu';
import { BAIRROS } from '../bairros-base';
import { acharLugar, acharPelaPaisagem, acharRegiao, fraseDoLugar, indiceDeLugares, pertoDaqui, type LugarAchado } from '../onde-estou.js';
import { REGIOES } from '../dados/regioes';
import { corComAlfa } from '../dados/familias';
import { BotaoOuvir, ERRO_IA, FOCUS, ICON_BTN, NOME_IA, cx, fetchComPrazo, markersData, usePrenderFoco } from '../App';

type Coords = [number, number];
const COR = '#00F0FF';
const ERRO_FOTO: Record<string, string> = {
  ...ERRO_IA,
  'limite-por-hora': 'Você já mandou muitos prints nesta hora. Tente de novo mais tarde.',
  'limite-do-dia': 'A IA já leu o máximo de prints de hoje no site. Volte amanhã.',
  'foto-desligada': 'A leitura de prints está desligada no site agora.',
  imagem: 'Não deu para ler esse arquivo como imagem. Mande um print (JPG ou PNG).',
  'imagem-grande': 'A imagem ficou grande demais. Tente um print menor.',
};

/** Reduz a imagem no aparelho: no máximo 1280 px, JPEG. Desenhar no canvas tira a localização GPS e os dados da foto. */
async function prepararImagem(f: Blob): Promise<string> {
  const url = URL.createObjectURL(f);
  try {
    const img = await new Promise<HTMLImageElement>((ok, erro) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => erro(new Error('imagem')); i.src = url; });
    const k = Math.min(1, 1280 / Math.max(img.naturalWidth, img.naturalHeight));
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k));
    const g = c.getContext('2d');
    if (!g) throw new Error('imagem');
    g.drawImage(img, 0, 0, c.width, c.height);
    let q = 0.82, d = c.toDataURL('image/jpeg', q);
    while (d.length > 1_300_000 && q > 0.4) { q -= 0.14; d = c.toDataURL('image/jpeg', q); }
    return d;
  } finally { URL.revokeObjectURL(url); }
}

type Confianca = 'alta' | 'media' | 'baixa';
type Estado = { fase: 'vazio' } | { fase: 'pronto'; imagem: string } | { fase: 'lendo'; imagem: string }
  | { fase: 'resposta'; imagem: string; lugar: LugarAchado; textos: string[]; descricao: string; confianca: Confianca; referencias: string[]; perto: { id: string; titulo: string }[] }
  | { fase: 'erro'; imagem?: string; erro: string };

export function OndeEstouModal({ provedor, onClose, onVerArea, onVerVarios, onAqui, onAbrir }: {
  provedor: string; onClose(): void; onVerArea(cs: Coords[]): void; onVerVarios(ids: string[]): void; onAqui(c: Coords): void; onAbrir(id: string): void;
}) {
  const [estado, setEstado] = useState<Estado>({ fase: 'vazio' });
  const arquivo = useRef<HTMLInputElement>(null);
  const resposta = useRef<HTMLDivElement>(null);
  const caixa = useRef<HTMLDivElement>(null);
  usePrenderFoco(caixa);
  const fechar = useRef<HTMLButtonElement>(null);
  useEffect(() => { fechar.current?.focus(); }, []);
  useEffect(() => {
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); onClose(); } };
    window.addEventListener('keydown', esc, true);
    return () => window.removeEventListener('keydown', esc, true);
  }, [onClose]);
  // os nomes do mapa: ruas e áreas dos endereços, bairros e nomes de pontos
  const indice = useMemo(() => indiceDeLugares(
    markersData.filter(m => !m.semLocal && !m.pendente && Array.isArray(m.coordinates))
      .map(m => ({ id: m.id, titulo: m.title, endereco: typeof m.ficha?.endereco === 'string' ? m.ficha.endereco : '', coords: m.coordinates as Coords })),
    BAIRROS.map(([nome, rotulo, aneis]): [string, Coords, Coords[]] => {
      const anel = aneis[0] ?? [];
      const pts: Coords[] = [];
      for (let i = 0; i + 1 < anel.length; i += 2) pts.push([anel[i], anel[i + 1]]);
      return [nome, rotulo, pts.length ? pts : [rotulo]];
    }),
    REGIOES.map((r): [string, Coords, Coords[]] => [r.label, r.labelAt as Coords, (r.poly ?? []) as Coords[]]),
  ), []);

  const escolher = async (f: Blob | null | undefined) => {
    if (!f || !/^image\//.test(f.type)) { if (f) setEstado({ fase: 'erro', erro: ERRO_FOTO.imagem }); return; }
    try { setEstado({ fase: 'pronto', imagem: await prepararImagem(f) }); }
    catch { setEstado({ fase: 'erro', erro: ERRO_FOTO.imagem }); }
  };
  // no computador: colar o print (Ctrl+V)
  useEffect(() => {
    const colar = (e: ClipboardEvent) => {
      const item = [...(e.clipboardData?.items ?? [])].find(x => x.type.startsWith('image/'));
      if (item) { e.preventDefault(); escolher(item.getAsFile()); }
    };
    window.addEventListener('paste', colar);
    return () => window.removeEventListener('paste', colar);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const ler = async () => {
    if (estado.fase !== 'pronto' && !(estado.fase === 'erro' && estado.imagem)) return;
    const imagem = estado.imagem as string;
    setEstado({ fase: 'lendo', imagem });
    try {
      const r = await fetchComPrazo('ia-busca.php?acao=foto', 35000, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ imagem }), cache: 'no-store' });
      const j = await r.json().catch(() => null);
      if (!r.ok || !j) throw new Error(j?.erro ?? 'ia-indisponivel');
      const textos: string[] = Array.isArray(j.textos) ? j.textos.filter((x: unknown) => typeof x === 'string').slice(0, 8) : [];
      // placa lida que existe no mapa é certeza; sem isso, o lugar que a IA reconheceu na imagem entra como palpite
      // (3.35), e sem lugar, a região (3.36)
      let lugar: LugarAchado = acharLugar(textos, indice);
      if (lugar.tipo !== 'certo') {
        const palpite = (typeof j.lugar === 'string' ? acharPelaPaisagem(j.lugar, indice) : null) ?? (typeof j.regiao === 'string' ? acharRegiao(j.regiao, indice) : null);
        if (palpite) lugar = palpite;
      }
      const confianca: Confianca = j.confianca === 'alta' || j.confianca === 'media' ? j.confianca : 'baixa';
      const referencias: string[] = Array.isArray(j.referencias) ? j.referencias.filter((x: unknown) => typeof x === 'string').slice(0, 4) : [];
      // pontos reais do mapa perto dali (não da região inteira, que é grande demais para servir de referência)
      const perto = lugar.tipo === 'certo' || lugar.tipo === 'parece' ? pertoDaqui(lugar.centro, indice, lugar.ids) : [];
      setEstado({ fase: 'resposta', imagem, lugar, textos, descricao: typeof j.descricao === 'string' ? j.descricao : '', confianca, referencias, perto });
    } catch (e) {
      setEstado({ fase: 'erro', imagem, erro: ERRO_FOTO[(e as Error).message] ?? 'A IA não respondeu agora. Tente de novo daqui a pouco.' });
    }
  };

  const imagem = 'imagem' in estado ? estado.imagem : undefined;
  // com a resposta na tela, a prévia encolhe e a resposta sobe para ser vista sem rolar
  useEffect(() => { if (estado.fase === 'resposta' || estado.fase === 'erro') resposta.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, [estado.fase]);
  const frase = estado.fase === 'resposta' ? fraseDoLugar(estado.lugar, estado.textos, estado.descricao, { confianca: estado.confianca, referencias: estado.referencias }) : null;
  const fala = estado.fase === 'resposta' && frase
    ? [frase.titulo, frase.detalhe, estado.referencias.length ? `Na imagem: ${estado.referencias.join('; ')}.` : '', estado.perto.length ? `Perto daqui no mapa: ${estado.perto.map(p => p.titulo).join(', ')}.` : ''].filter(Boolean).join(' ')
    : '';
  const BTN = cx('inline-flex h-10 items-center gap-2 rounded-xl px-4 text-[14px] font-extrabold transition', FOCUS);

  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-[#05020A]/75 pb-[var(--sa-b)] pt-[var(--sa-t)] md:p-4" onPointerDown={(e: RPointerEvent<HTMLDivElement>) => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={caixa} role="dialog" aria-modal="true" aria-labelledby="onde-titulo" data-onde-estou
        className="flex max-h-[100dvh] w-full flex-col overflow-hidden bg-[#12142B] md:max-h-[min(860px,calc(100dvh_-_32px))] md:max-w-[620px] md:rounded-[20px] md:border md:border-[#272B4D] md:shadow-[0_30px_80px_rgba(0,0,0,.6)] max-md:h-[100dvh]">
        <header className="flex shrink-0 items-start gap-3 border-b border-[#272B4D] px-4 pb-3 pt-4 md:px-5">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl" style={{ background: corComAlfa(COR, .15), color: COR }}><Camera size={22} /></span>
          <div className="min-w-0 flex-1">
            <h2 id="onde-titulo" className="ff-display m-0 text-[30px] uppercase leading-none">Onde estou?</h2>
            <p className="m-0 mt-1 text-[13.5px] leading-snug text-[#C4C2E0]">Mande um print da tela do jogo. A IA olha a imagem inteira (placas, prédios, praia, pontes, vegetação) e diz onde acha que você está, com referências. Placa lida é certeza; o resto vem marcado como palpite.</p>
          </div>
          <button ref={fechar} className={ICON_BTN} onClick={onClose} aria-label="Fechar Onde estou?"><X size={18} /></button>
        </header>
        <div className="thin-scroll min-h-0 flex-1 overflow-y-auto px-4 py-4 md:px-5">
          <input ref={arquivo} type="file" accept="image/*" className="sr-only" tabIndex={-1} aria-hidden="true" data-onde-arquivo
            onChange={(e: { target: HTMLInputElement }) => { escolher(e.target.files?.[0]); e.target.value = ''; }} />
          {imagem ? (
            <button onClick={() => arquivo.current?.click()} className={cx('relative block w-full overflow-hidden rounded-2xl border border-[#272B4D] bg-[#0B0B18]', FOCUS)} aria-label="Trocar o print">
              <img src={imagem} alt="O print que você mandou" className={cx('block w-full object-contain', estado.fase === 'resposta' ? 'max-h-[18vh]' : 'max-h-[38vh]')} data-onde-previa />
              <span className="absolute bottom-2 right-2 rounded-full bg-[#0B0B18]/85 px-2.5 py-1 text-[12px] font-bold text-[#F4F2FF]">Trocar</span>
            </button>
          ) : (
            <button onClick={() => arquivo.current?.click()} data-onde-escolher
              className={cx('grid w-full place-items-center gap-2 rounded-2xl border-2 border-dashed px-4 py-10 text-center transition hover:bg-white/[.03]', FOCUS)} style={{ borderColor: corComAlfa(COR, .45) }}>
              <ImagePlus size={34} style={{ color: COR }} />
              <b className="text-[16px]">Escolher print</b>
              <span className="max-w-[360px] text-[13px] leading-snug text-[#C4C2E0]">Funciona melhor quando aparece uma placa de rua ou o nome do lugar na tela. No computador, dá para colar com Ctrl+V.</span>
            </button>
          )}

          {estado.fase === 'resposta' && frase && (
            <div ref={resposta} className="mt-4 scroll-mb-4 rounded-2xl border px-4 py-3.5" style={{ borderColor: corComAlfa(estado.lugar.tipo === 'certo' ? COR : '#FFD84D', .5), background: corComAlfa(estado.lugar.tipo === 'certo' ? COR : '#FFD84D', .08) }}
              data-onde-resposta={estado.lugar.tipo}>
              <p className="m-0 text-[16px] font-bold leading-snug text-[#F4F2FF]" data-onde-titulo>{frase.titulo}</p>
              <p className="m-0 mt-1 text-[13.5px] leading-snug text-[#C4C2E0]">{frase.detalhe}</p>
              {estado.referencias.length > 0 && (
                <div className="mt-2.5" data-onde-referencias>
                  <p className="m-0 text-[12px] font-bold uppercase tracking-wide text-[#ABA9CD]">O que a IA viu na imagem</p>
                  <ul className="m-0 mt-1 list-disc space-y-0.5 pl-5 text-[13.5px] leading-snug text-[#E4E2F6]">
                    {estado.referencias.map(r => <li key={r}>{r}</li>)}
                  </ul>
                </div>
              )}
              {estado.perto.length > 0 && (
                <div className="mt-2.5" data-onde-perto>
                  <p className="m-0 text-[12px] font-bold uppercase tracking-wide text-[#ABA9CD]">Perto daqui no mapa</p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {estado.perto.map(p => (
                      <button key={p.id} onClick={() => onAbrir(p.id)} className={cx('inline-flex min-h-8 items-center gap-1.5 rounded-full border border-white/15 bg-white/[.05] px-3 py-1 text-left text-[13px] font-semibold text-[#F4F2FF] hover:bg-white/10', FOCUS)}>
                        <MapPin size={13} className="shrink-0" style={{ color: COR }} />{p.titulo}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <div className="mt-3 flex flex-wrap gap-2">
                {(estado.lugar.tipo === 'certo' || estado.lugar.tipo === 'parece' || estado.lugar.tipo === 'regiao') && (() => { const l = estado.lugar; return (
                  <>
                    <button onClick={() => onVerArea(l.area)} className={cx(BTN, 'text-[#0B0B18] hover:brightness-110')} style={{ background: l.tipo === 'certo' ? COR : '#FFD84D' }} data-onde-ver><MapPin size={16} />Ver no mapa</button>
                    {l.tipo !== 'regiao' && <button onClick={() => onAqui(l.centro)} className={cx(BTN, 'border border-white/15 bg-white/[.05] text-[#F4F2FF] hover:bg-white/10')} data-onde-aqui><LocateFixed size={16} />Marcar “Estou aqui”</button>}
                  </>
                ); })()}
                {estado.lugar.tipo === 'varios' && (() => { const l = estado.lugar; return (
                  <button onClick={() => onVerVarios(l.ids)} className={cx(BTN, 'text-[#0B0B18] hover:brightness-110')} style={{ background: '#FFD84D' }} data-onde-varios><MapPinned size={16} />Mostrar os {l.n} no mapa</button>
                ); })()}
                <BotaoOuvir texto={fala} />
              </div>
              {estado.textos.length > 0 && (
                <p className="m-0 mt-3 text-[12.5px] leading-snug text-[#ABA9CD]" data-onde-lidos>A IA leu: {estado.textos.map(t => `“${t}”`).join(', ')}</p>
              )}
            </div>
          )}
          {estado.fase === 'erro' && <div ref={resposta}><p className="m-0 mt-4 rounded-2xl border border-[#FFD84D]/40 bg-[#FFD84D]/[.08] px-4 py-3 text-[14px] text-[#F4F2FF]" role="status" data-onde-erro>{estado.erro}</p></div>}
        </div>
        <footer className="flex shrink-0 flex-col-reverse gap-2 border-t border-[#272B4D] px-4 py-3 md:flex-row md:items-center md:px-5">
          <span className="min-w-0 flex-1 text-[12px] leading-snug text-[#ABA9CD]">A imagem é reduzida no seu aparelho, sem localização GPS nem dados da foto, e vai só para a {NOME_IA[provedor] ?? 'IA'}. Não guardamos a imagem. Prefira print do jogo, sem pessoas.</span>
          <button onClick={ler} disabled={estado.fase !== 'pronto' && !(estado.fase === 'erro' && !!estado.imagem)} data-onde-ler
            className={cx(BTN, 'justify-center text-[#0B0B18] hover:brightness-110 disabled:cursor-not-allowed disabled:bg-[#272B4D] disabled:text-[#ABA9CD] max-md:h-11 max-md:w-full')}
            style={estado.fase === 'pronto' || estado.fase === 'lendo' || (estado.fase === 'erro' && !!estado.imagem) ? { background: COR } : undefined}>
            <Camera size={16} />{estado.fase === 'lendo' ? 'Lendo o print…' : estado.fase === 'vazio' ? 'Escolha um print primeiro' : 'Descobrir onde estou'}
          </button>
        </footer>
      </div>
    </div>
  );
}
