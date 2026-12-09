/*
 * "Looks e tatuagens": os looks (roupas) e as tatuagens do GTA Town (gtatown.com), usados com autorização escrita
 * do dono do site (docs/licencas/gtatown.md). Os dados só carregam quando a janela abre (public/data/gtatown/);
 * se a pasta não existir, a janela avisa e nada quebra. Sem fotos: as dos looks são de criadores do YouTube,
 * então o look com vídeo mostra uma prévia leve (nada do YouTube carrega antes do toque) que vira o player do
 * youtube-nocookie.com já no segundo certo; um player aberto por vez. Toda tela com esses dados mostra o crédito do GTA Town.
 * Exceção: looks de criadores que autorizaram por escrito (src/fontes/imagens-looks.js) mostram um quadro parado do vídeo
 * no lugar da prévia, com "Imagem: criador" e link para o canal; tocar no quadro abre o player. Sem a imagem, volta a prévia.
 */
import { useDeferredValue, useEffect, useMemo, useRef, useState, type PointerEvent as RPointerEvent, type ReactNode } from 'react';
import { LuExternalLink as ExternalLink, LuPenTool as PenTool, LuPlay as Play, LuSearch as Search, LuShirt as Shirt, LuX as X, LuYoutube as Youtube } from 'react-icons/lu';
import {
  FAIXAS_LOOK, FAIXAS_TATUAGEM, GTATOWN, carregarEstilo, embedDoVideo, filtrarLooks, filtrarTatuagens, precoDoLook,
  type LookGT, type PecaGT, type TatuagemGT, type VideoGT,
} from '../fontes/gtatown-estilo.js';
import { carregarImagensLooks, imagemDoLook, type DadosImagensLooks, type ImagemLook } from '../fontes/imagens-looks.js';
import { FOCUS, ICON_BTN, SMALL_BTN, cx, usePrenderFoco } from '../App';

export type AbaLooks = 'looks' | 'tatuagens';
export interface FiltroLooksInicial { aba?: AbaLooks; loja?: string | null; estudio?: string | null }

const COR = '#FF6683'; // a cor da categoria "Estilo & visual" no mapa
const LIGADO = '#FF9A5E'; // chip ligado padrão (DESIGN.md)
const PASSO = 40; // quantos cartões aparecem por vez
const PERSONAGENS = ['Jason', 'Lucia'] as const;
const LINK = 'underline decoration-dotted underline-offset-2 hover:text-[#FFF4F8]';
const CAMPO = 'block h-11 w-full min-w-0 rounded-xl border border-[#43205E] bg-[#1D002E]/70 px-3 text-[14px] text-[#FFF4F8] focus:border-[#6ED6DC] focus:outline-none';

/** Dados carregados uma vez por visita (a janela pode abrir e fechar várias vezes). */
let pedido: Promise<Awaited<ReturnType<typeof carregarEstilo>>> | null = null;
const carregar = () => (pedido ??= carregarEstilo().then(d => { if (!d) pedido = null; return d; }));
/** Imagens autorizadas dos looks (opcional: sem o arquivo, os looks seguem com a prévia do vídeo). */
let pedidoImagens: Promise<DadosImagensLooks | null> | null = null;
const carregarImagens = () => (pedidoImagens ??= carregarImagensLooks().then(d => { if (!d) pedidoImagens = null; return d; }));

const dolar = (n: number) => `$${n.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}`;
const contar = (n: number, um: string, varios: string) => `${n.toLocaleString('pt-BR')} ${n === 1 ? um : varios}`;
const tempo = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const ESTILOS_PT: Record<string, string> = {
  Streetwear: 'Streetwear', Casual: 'Casual', Formal: 'Social', 'Night out': 'Balada', Tactical: 'Tático', Beach: 'Praia',
  Sporty: 'Esportivo', Country: 'Country', Heist: 'Assalto', Biker: 'Motoqueiro', Thrift: 'Brechó',
};
const estiloPt = (e: string) => ESTILOS_PT[e] ?? e;

/** Crédito que a autorização pede, em toda tela com dados do GTA Town (e o link da página do item, quando houver). */
export function CreditoGtaTown({ url, className }: { url?: string | null; className?: string }) {
  return (
    <span className={cx('text-[12px] leading-snug text-[#C7A9D6]', className)} data-credito-gtatown>
      {GTATOWN.credito.replace(/GTA Town$/, '')}<a href={GTATOWN.site} target="_blank" rel="noopener noreferrer" className={LINK}>GTA Town</a>
      {url && <> · <a href={url} target="_blank" rel="noopener noreferrer" className={LINK}>ver no GTA Town</a></>}
    </span>
  );
}

function BotaoVideo({ v, curto }: { v: VideoGT; curto?: boolean }) {
  const quem = v.criador || 'criador';
  return (
    <a href={v.url} target="_blank" rel="noopener noreferrer" data-ver-video
      className={cx('inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[#43205E] bg-white/[.04] px-2.5 py-1 text-[13px] font-semibold text-[#FFF4F8] transition hover:bg-white/10', FOCUS)}
      aria-label={`${curto ? 'Abrir no YouTube o vídeo de' : 'Ver no vídeo de'} ${quem}${v.inicio ? `, a partir de ${tempo(v.inicio)}` : ''} (abre o YouTube)`}>
      <Youtube size={15} className="shrink-0 text-[#FF6683]" /><span>{curto ? 'Abrir no YouTube' : `Ver no vídeo de ${quem}`}</span>
      {v.inicio > 0 && <span className="tabular-nums text-[#C7A9D6]">{tempo(v.inicio)}</span>}
      <ExternalLink size={12} className="shrink-0 text-[#C7A9D6]" />
    </a>
  );
}

/**
 * Prévia do vídeo: só tema e texto, sem miniatura nem nada do YouTube/Google até a pessoa tocar.
 * Ao tocar, vira o player (youtube-nocookie.com) no segundo do look. Quem controla qual está aberto é a janela.
 */
function PlayerVideo({ v, embed, aberto, onAbrir, imagem }: { v: VideoGT; embed: string; aberto: boolean; onAbrir(): void; imagem?: ImagemLook | null }) {
  const quem = v.criador || 'criador';
  const quadro = useRef<HTMLIFrameElement>(null), previa = useRef<HTMLButtonElement>(null), antes = useRef(aberto);
  const [semImagem, setSemImagem] = useState(false); // a imagem não carregou (pasta apagada, offline): volta a prévia
  useEffect(() => {
    if (aberto) quadro.current?.focus();
    else if (antes.current && (!document.activeElement || document.activeElement === document.body)) previa.current?.focus(); // fechou pelo botão: o foco volta para a prévia
    antes.current = aberto;
  }, [aberto]);
  const caixa = 'relative mt-2.5 aspect-video w-full overflow-hidden rounded-xl border border-[#43205E]';
  if (aberto) return (
    <div className={cx(caixa, 'bg-black')} data-video-player>
      <iframe ref={quadro} src={embed} title={`Vídeo de ${quem} com o look${v.inicio ? `, a partir de ${tempo(v.inicio)}` : ''}`}
        loading="lazy" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen
        referrerPolicy="strict-origin-when-cross-origin" className="absolute inset-0 h-full w-full border-0" />
    </div>
  );
  if (imagem && !semImagem) return (
    <figure className="m-0 mt-2.5" data-look-imagem={imagem.criador}>
      <button ref={previa} onClick={onAbrir} data-video-previa
        aria-label={`Ver o look no vídeo de ${quem}${v.inicio ? `, a partir de ${tempo(v.inicio)}` : ''}. Ao tocar, o vídeo carrega do YouTube`}
        className={cx('group relative block aspect-video w-full overflow-hidden rounded-xl border border-[#43205E] bg-black transition hover:border-[#5A3478]', FOCUS)}>
        <img src={imagem.src} alt={`O look no vídeo de ${imagem.criador}`} loading="lazy" decoding="async" width={imagem.largura ?? 640} height={imagem.altura ?? 360}
          onError={() => setSemImagem(true)} className="absolute inset-0 h-full w-full object-contain" />
        <span className="absolute bottom-2 left-2 inline-flex items-center gap-1.5 rounded-full bg-[#0E0018]/80 py-1 pl-1 pr-2.5 text-[12.5px] font-bold text-[#FFF4F8]" aria-hidden="true">
          <span className="grid h-6 w-6 place-items-center rounded-full text-[#160024] transition group-hover:scale-105" style={{ background: COR }}><Play size={12} className="translate-x-[1px]" fill="currentColor" /></span>
          Ver no vídeo{v.inicio > 0 && <span className="tabular-nums text-[#E2C9E6]">{tempo(v.inicio)}</span>}
        </span>
      </button>
      <figcaption className="mt-1 text-[12px] leading-snug text-[#C7A9D6]" data-credito-imagem>
        Imagem: <a href={imagem.canal} target="_blank" rel="noopener noreferrer" className={LINK}>{imagem.criador}</a>
      </figcaption>
    </figure>
  );
  return (
    <button ref={previa} onClick={onAbrir} data-video-previa
      aria-label={`Ver o look no vídeo de ${quem}${v.inicio ? `, a partir de ${tempo(v.inicio)}` : ''}. Ao tocar, o vídeo carrega do YouTube`}
      className={cx(caixa, 'group grid place-items-center bg-[#160024] px-4 text-center transition hover:border-[#5A3478]', FOCUS)}
      style={{ backgroundImage: 'radial-gradient(120% 90% at 50% 0%, rgba(251,113,133,.16), transparent 60%), radial-gradient(90% 70% at 100% 100%, rgba(110,214,220,.07), transparent 65%)' }}>
      <span className="flex flex-col items-center gap-2" aria-hidden="true">
        <span className="grid h-14 w-14 place-items-center rounded-full text-[#160024] shadow-[0_8px_24px_rgba(251,113,133,.35)] transition group-hover:scale-105" style={{ background: COR }}>
          <Play size={24} className="translate-x-[2px]" fill="currentColor" />
        </span>
        <span className="text-[14px] font-bold leading-snug text-[#FFF4F8]">Ver o look no vídeo de {quem}{v.inicio > 0 && <span className="whitespace-nowrap font-semibold tabular-nums text-[#E2C9E6]"> · {tempo(v.inicio)}</span>}</span>
        <span className="text-[11.5px] leading-snug text-[#C7A9D6]">Ao tocar, o vídeo carrega do YouTube</span>
      </span>
    </button>
  );
}

interface VideoAberto { aberto: string | null; abrir(id: string | null): void }

const falta = <i className="not-italic text-[#C7A9D6]">a confirmar</i>;
function Peca({ p }: { p: PecaGT }) {
  const lojas = p.lojas ?? [];
  return (
    <li className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-0.5 border-t border-white/[.06] py-2 first:border-t-0" data-peca>
      <span className="min-w-0 text-[14px] font-semibold leading-snug" lang={p.nomeOriginal ? undefined : 'en'} title={p.nomeOriginal ? `No jogo: ${p.nomeOriginal}` : undefined}>
        {p.url ? <a href={p.url} target="_blank" rel="noopener noreferrer" className="hover:underline">{p.nome}</a> : p.nome}
      </span>
      <b className="text-right text-[14px] tabular-nums">{typeof p.preco === 'number' && p.preco > 0 ? dolar(p.preco) : falta}</b>
      <span className="col-span-2 text-[12.5px] leading-snug text-[#E2C9E6]">
        <span>Marca: {p.marca ? <span lang="en">{p.marca}</span> : falta}</span>
        {' · '}<span>Cor: {p.cor ? <span lang={p.corOriginal ? undefined : 'en'} title={p.corOriginal ? `No jogo: ${p.corOriginal}` : undefined}>{p.cor}</span> : falta}</span>
        {' · '}<span>Loja: {p.vendidaEmLoja === false ? 'não vende em loja' : lojas.length ? (
          <>{lojas.slice(0, 3).map((s, i) => <span key={s.nome}>{i ? ', ' : ''}{s.url ? <a href={s.url} target="_blank" rel="noopener noreferrer" className={LINK} lang="en">{s.nome}</a> : <span lang="en">{s.nome}</span>}</span>)}{lojas.length > 3 && ` e mais ${lojas.length - 3}`}</>
        ) : falta}</span>
      </span>
    </li>
  );
}

function CartaoLook({ l, player, imagem }: { l: LookGT; player: VideoAberto; imagem: ImagemLook | null }) {
  const { total, faltando } = precoDoLook(l);
  const embed = l.video ? embedDoVideo(l.video) : null;
  return (
    <li className="flex flex-col rounded-2xl border border-[#43205E] bg-white/[.025] p-3.5" data-look={l.id}>
      <div className="flex items-start gap-3">
        <span className="min-w-0 flex-1">
          <b className="block text-[15.5px] leading-snug" lang={l.nomeOriginal ? undefined : 'en'} title={l.nomeOriginal ? `No jogo: ${l.nomeOriginal}` : undefined}>{l.nome}</b>
          <span className="block text-[12.5px] text-[#E2C9E6]"><b className="text-[#FFF4F8]">{l.personagem}</b>{l.estilos.length ? ` · ${l.estilos.map(estiloPt).join(', ')}` : ''}</span>
        </span>
        <span className="shrink-0 text-right leading-tight">
          <b className="block text-[15px] tabular-nums">{total > 0 ? dolar(total) : falta}</b>
          {total > 0 && faltando > 0 && <small className="block text-[11.5px] text-[#C7A9D6]">+ {contar(faltando, 'peça', 'peças')} sem preço</small>}
        </span>
      </div>
      {l.video && embed && <PlayerVideo v={l.video} embed={embed} aberto={player.aberto === l.id} onAbrir={() => player.abrir(l.id)} imagem={imagem} />}
      {l.pecas.length
        ? <ul className="m-0 mt-2 list-none p-0">{l.pecas.map((p, i) => <Peca key={i} p={p} />)}</ul>
        : <p className="m-0 mt-2 text-[13px] text-[#C7A9D6]">Peças a confirmar.</p>}
      <div className="mt-auto flex flex-wrap items-center gap-2 pt-2.5">
        {l.video && <BotaoVideo v={l.video} curto={!!embed} />}
        {embed && player.aberto === l.id && (
          <button onClick={() => player.abrir(null)} data-video-fechar
            className={cx('inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[#43205E] px-2.5 py-1 text-[13px] font-semibold text-[#E2C9E6] transition hover:text-[#FFF4F8]', FOCUS)}>
            <X size={14} className="shrink-0" />Fechar o vídeo
          </button>
        )}
        <CreditoGtaTown url={l.urlGtaTown} className="ml-auto" />
      </div>
    </li>
  );
}

function CartaoTatuagem({ t, totalEstudios }: { t: TatuagemGT; totalEstudios: number }) {
  const todos = t.estudio === 'todos' || (totalEstudios > 1 && t.estudios.length >= totalEstudios);
  return (
    <li className="flex flex-col gap-1 rounded-2xl border border-[#43205E] bg-white/[.025] p-3.5" data-tatuagem={t.id}>
      <div className="flex items-start gap-3">
        <span className="min-w-0 flex-1">
          <b className="block text-[15.5px] leading-snug" lang="en">{t.nome}</b>
          <span className="block text-[12.5px] text-[#E2C9E6]"><b className="text-[#FFF4F8]">{t.personagens.join(' e ')}</b> · {t.zonaNome}</span>
        </span>
        <b className="shrink-0 text-[15px] tabular-nums">{typeof t.preco === 'number' && t.preco > 0 ? dolar(t.preco) : falta}</b>
      </div>
      <span className="text-[12.5px] leading-snug text-[#E2C9E6]">
        Estúdio: {todos ? `todos os ${totalEstudios}` : t.estudios.length ? t.estudios.map((e, i) => (
          <span key={e.nome}>{i ? ', ' : ''}{e.url ? <a href={e.url} target="_blank" rel="noopener noreferrer" className={LINK} lang="en">{e.nome}</a> : <span lang="en">{e.nome}</span>}</span>
        )) : falta}
      </span>
      {t.condicao && <span className="text-[12.5px] leading-snug text-[#E2C9E6]"><b className="text-[#FFF4F8]">Como liberar</b> (texto da fonte, em inglês): <span lang="en">{t.condicao}</span></span>}
      <div className="mt-auto flex flex-wrap items-center gap-2 pt-2">
        {t.video && <BotaoVideo v={t.video} />}
        <CreditoGtaTown url={t.urlGtaTown} className="ml-auto" />
      </div>
    </li>
  );
}

function Chip({ on, onClick, children, dado }: { on: boolean; onClick(): void; children: ReactNode; dado: string }) {
  return (
    <button aria-pressed={on} onClick={onClick} data-looks-chip={dado}
      className={cx('inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3 text-[13.5px] font-semibold transition', FOCUS,
        on ? 'border-transparent text-[#160024]' : 'border-[#43205E] text-[#E2C9E6] hover:text-[#FFF4F8]')} style={on ? { background: LIGADO } : undefined}>
      {children}
    </button>
  );
}

export function LooksModal({ onClose, inicial }: { onClose(): void; inicial?: FiltroLooksInicial }) {
  const [dados, setDados] = useState<Awaited<ReturnType<typeof carregarEstilo>> | undefined>(undefined);
  const [aba, setAba] = useState<AbaLooks>(inicial?.aba ?? (inicial?.estudio ? 'tatuagens' : 'looks'));
  const [quem, setQuem] = useState<string | null>(null);
  const [estilo, setEstilo] = useState<string | null>(null);
  const [loja, setLoja] = useState<string | null>(inicial?.loja ?? null);
  const [faixaLook, setFaixaLook] = useState<string | null>(null);
  const [zona, setZona] = useState<string | null>(null);
  const [estudio, setEstudio] = useState<string | null>(inicial?.estudio ?? null);
  const [faixaTat, setFaixaTat] = useState<string | null>(null);
  const [busca, setBusca] = useState('');
  const [limite, setLimite] = useState(PASSO);
  const [videoAberto, setVideoAberto] = useState<string | null>(null); // só um player por vez
  const [imagens, setImagens] = useState<DadosImagensLooks | null>(null);
  const buscaAdiada = useDeferredValue(busca);
  const fechar = useRef<HTMLButtonElement>(null), caixa = useRef<HTMLDivElement>(null), lista = useRef<HTMLDivElement>(null);
  usePrenderFoco(caixa);
  useEffect(() => { fechar.current?.focus(); }, []);
  useEffect(() => {
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); onClose(); } };
    window.addEventListener('keydown', esc, true);
    return () => window.removeEventListener('keydown', esc, true);
  }, [onClose]);
  useEffect(() => { let vivo = true; carregar().then(d => { if (vivo) setDados(d); }); carregarImagens().then(d => { if (vivo) setImagens(d); }); return () => { vivo = false; }; }, []);
  // filtro mudou: volta para o começo da lista
  useEffect(() => { setLimite(PASSO); setVideoAberto(null); lista.current?.scrollTo({ top: 0 }); }, [aba, quem, estilo, loja, faixaLook, zona, estudio, faixaTat, buscaAdiada]);

  const looks = dados?.looks ?? [], tats = dados?.tatuagens ?? [];
  const opcoes = useMemo(() => {
    const conta = (xs: string[]) => { const m = new Map<string, number>(); for (const x of xs) m.set(x, (m.get(x) ?? 0) + 1); return m; };
    const porNome = (a: string, b: string) => a.localeCompare(b, 'en');
    const estilos = conta(looks.flatMap(l => l.estilos));
    const lojas = [...new Set(looks.flatMap(l => l.pecas.flatMap(p => (p.lojas ?? []).map(s => s.nome))))].sort(porNome);
    const zonas = conta(tats.map(t => t.zonaNome));
    const estudios = [...new Set(tats.flatMap(t => t.estudios.map(e => e.nome)))].sort(porNome);
    return { estilos: [...estilos].sort((a, b) => b[1] - a[1]), lojas, zonas: [...zonas].sort((a, b) => b[1] - a[1]), estudios };
  }, [looks, tats]);

  const fLooks = { personagem: quem, estilo, loja, faixa: faixaLook, busca: buscaAdiada };
  const fTats = { personagem: quem, zona, estudio, faixa: faixaTat, busca: buscaAdiada };
  const visiveis = useMemo(() => (aba === 'looks' ? filtrarLooks(looks, fLooks) : filtrarTatuagens(tats, fTats)),
    [aba, looks, tats, quem, estilo, loja, faixaLook, zona, estudio, faixaTat, buscaAdiada]); // eslint-disable-line react-hooks/exhaustive-deps
  const contaQuem = (p: string | null) => (aba === 'looks' ? filtrarLooks(looks, { ...fLooks, personagem: p }).length : filtrarTatuagens(tats, { ...fTats, personagem: p }).length);
  const algumFiltro = !!(quem || busca || (aba === 'looks' ? estilo || loja || faixaLook : zona || estudio || faixaTat));
  const limpar = () => { setQuem(null); setBusca(''); if (aba === 'looks') { setEstilo(null); setLoja(null); setFaixaLook(null); } else { setZona(null); setEstudio(null); setFaixaTat(null); } };

  const Aba = ({ id, icon: I, nome, n }: { id: AbaLooks; icon: typeof Shirt; nome: string; n: number }) => (
    <button role="tab" id={`aba-${id}`} aria-selected={aba === id} aria-controls="looks-painel" tabIndex={aba === id ? 0 : -1} data-looks-aba={id}
      onClick={() => setAba(id)}
      onKeyDown={e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const outra: AbaLooks = id === 'looks' ? 'tatuagens' : 'looks'; setAba(outra); document.getElementById(`aba-${outra}`)?.focus(); } }}
      className={cx('relative inline-flex h-11 items-center gap-2 px-1 text-[15px] font-extrabold transition', FOCUS, aba === id ? 'text-[#FFF4F8]' : 'text-[#C7A9D6] hover:text-[#FFF4F8]')}>
      <I size={17} style={aba === id ? { color: COR } : undefined} />{nome}{dados ? <span className="text-[12.5px] font-bold tabular-nums text-[#C7A9D6]">{n.toLocaleString('pt-BR')}</span> : null}
      {aba === id && <span className="absolute inset-x-0 -bottom-px h-[3px] rounded-full sunset-bg" aria-hidden="true" />}
    </button>
  );

  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-[#0E0018]/75 pb-[var(--sa-b)] pt-[var(--sa-t)] md:p-4" onPointerDown={(e: RPointerEvent<HTMLDivElement>) => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={caixa} role="dialog" aria-modal="true" aria-labelledby="looks-titulo" data-looks-janela
        className="flex h-[100dvh] w-full flex-col overflow-hidden bg-[#2A0B40] md:h-[min(900px,calc(100dvh_-_32px))] md:max-w-[1080px] md:rounded-[20px] md:border md:border-[#43205E] md:shadow-[0_30px_80px_rgba(0,0,0,.6)]">
        <header className="flex shrink-0 items-start gap-3 px-4 pt-4 md:px-5">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl" style={{ background: 'rgba(251,113,133,.15)', color: COR }}><Shirt size={22} /></span>
          <div className="min-w-0 flex-1">
            <h2 id="looks-titulo" className="ff-display m-0 text-[28px] uppercase leading-none md:text-[30px]">Looks e tatuagens</h2>
            <p className="m-0 mt-1 text-[12.5px] leading-snug text-[#E2C9E6] md:hidden">Peça por peça, com loja e preço.</p>
            <p className="m-0 mt-1 hidden text-[13.5px] leading-snug text-[#E2C9E6] md:block">Monte o look peça por peça: marca, cor, onde comprar e quanto custa. E as tatuagens de cada estúdio.</p>
          </div>
          <button ref={fechar} className={ICON_BTN} onClick={onClose} aria-label="Fechar Looks e tatuagens"><X size={18} /></button>
        </header>
        <div role="tablist" aria-label="O que ver" className="mt-2 flex shrink-0 gap-5 border-b border-[#43205E] px-4 md:px-5">
          <Aba id="looks" icon={Shirt} nome="Looks" n={looks.length} />
          <Aba id="tatuagens" icon={PenTool} nome="Tatuagens" n={tats.length} />
        </div>
        {dados === undefined ? (
          <p className="m-0 grid flex-1 place-items-center p-6 text-[14.5px] text-[#E2C9E6]" role="status" data-looks-carregando>Carregando os looks e as tatuagens…</p>
        ) : dados === null ? (
          <div className="grid flex-1 place-items-center p-6" data-looks-indisponivel>
            <div className="max-w-[420px] text-center">
              <p className="m-0 text-[15px] text-[#FFF4F8]">Os looks e as tatuagens não estão disponíveis agora.</p>
              <p className="m-0 mt-1.5 text-[13.5px] text-[#E2C9E6]">Pode ser falta de internet. O resto do mapa continua funcionando.</p>
              <button className={cx(SMALL_BTN, 'mt-4')} onClick={onClose}>Fechar</button>
            </div>
          </div>
        ) : (
          <>
            <div className="grid shrink-0 gap-2 border-b border-[#43205E] px-4 py-3 md:px-5" data-looks-filtros>
              <label className="relative block">
                <span className="sr-only">{aba === 'looks' ? 'Buscar look ou peça pelo nome' : 'Buscar tatuagem pelo nome'}</span>
                <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#C7A9D6]" />
                <input type="search" value={busca} onChange={e => setBusca(e.target.value)} data-looks-busca enterKeyHint="search"
                  placeholder={aba === 'looks' ? 'Buscar look, peça, cor ou marca' : 'Buscar tatuagem pelo nome'}
                  className={cx(CAMPO, 'pl-9 text-base md:text-[14px]')} />
              </label>
              <div className="sem-barra flex gap-1.5 overflow-x-auto" role="group" aria-label="Personagem">
                <Chip on={!quem} onClick={() => setQuem(null)} dado="todos">Todos <span className="opacity-70">{contaQuem(null)}</span></Chip>
                {PERSONAGENS.map(p => <Chip key={p} on={quem === p} onClick={() => setQuem(quem === p ? null : p)} dado={p}>{p} <span className="opacity-70">{contaQuem(p)}</span></Chip>)}
              </div>
              {aba === 'looks' ? (
                <>
                  <div className="sem-barra flex gap-1.5 overflow-x-auto" role="group" aria-label="Estilo">
                    {opcoes.estilos.map(([e]) => (
                      <button key={e} aria-pressed={estilo === e} onClick={() => setEstilo(estilo === e ? null : e)} data-looks-estilo={e}
                        className={cx('chip-camada h-8 shrink-0 px-2.5 text-[12.5px]', FOCUS)} style={estilo === e ? { background: LIGADO, color: '#160024' } : undefined}>
                        {estiloPt(e)}<span className="n">{filtrarLooks(looks, { ...fLooks, estilo: e }).length}</span>
                      </button>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <label className="min-w-0 text-[12px] font-bold text-[#C7A9D6]">Loja
                      <select value={loja ?? ''} onChange={e => setLoja(e.target.value || null)} className={cx(CAMPO, 'mt-1')} data-looks-loja>
                        <option value="">Todas as lojas</option>
                        {loja && !opcoes.lojas.includes(loja) && <option value={loja}>{loja}</option>}
                        {opcoes.lojas.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </label>
                    <label className="min-w-0 text-[12px] font-bold text-[#C7A9D6]">Preço do look
                      <select value={faixaLook ?? ''} onChange={e => setFaixaLook(e.target.value || null)} className={cx(CAMPO, 'mt-1')} data-looks-faixa>
                        <option value="">Qualquer preço</option>
                        {FAIXAS_LOOK.map(f => <option key={f.id} value={f.id}>{f.nome}</option>)}
                      </select>
                    </label>
                  </div>
                </>
              ) : (
                <>
                  <div className="sem-barra flex gap-1.5 overflow-x-auto" role="group" aria-label="Zona do corpo">
                    {opcoes.zonas.map(([z]) => (
                      <button key={z} aria-pressed={zona === z} onClick={() => setZona(zona === z ? null : z)} data-looks-zona={z}
                        className={cx('chip-camada h-8 shrink-0 px-2.5 text-[12.5px]', FOCUS)} style={zona === z ? { background: LIGADO, color: '#160024' } : undefined}>
                        {z}<span className="n">{filtrarTatuagens(tats, { ...fTats, zona: z }).length}</span>
                      </button>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <label className="min-w-0 text-[12px] font-bold text-[#C7A9D6]">Estúdio
                      <select value={estudio ?? ''} onChange={e => setEstudio(e.target.value || null)} className={cx(CAMPO, 'mt-1')} data-looks-estudio>
                        <option value="">Todos os estúdios</option>
                        {estudio && !opcoes.estudios.includes(estudio) && <option value={estudio}>{estudio}</option>}
                        {opcoes.estudios.map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </label>
                    <label className="min-w-0 text-[12px] font-bold text-[#C7A9D6]">Preço
                      <select value={faixaTat ?? ''} onChange={e => setFaixaTat(e.target.value || null)} className={cx(CAMPO, 'mt-1')} data-looks-faixa>
                        <option value="">Qualquer preço</option>
                        {FAIXAS_TATUAGEM.map(f => <option key={f.id} value={f.id}>{f.nome}</option>)}
                      </select>
                    </label>
                  </div>
                </>
              )}
            </div>
            <div ref={lista} id="looks-painel" role="tabpanel" aria-labelledby={`aba-${aba}`} className="thin-scroll min-h-0 flex-1 overflow-y-auto px-4 py-4 md:px-5">
              <p className="m-0 mb-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-[#E2C9E6]" role="status" data-looks-contagem>
                <span><b className="text-[#FFF4F8]">{visiveis.length.toLocaleString('pt-BR')}</b> {aba === 'looks' ? (visiveis.length === 1 ? 'look' : 'looks') : (visiveis.length === 1 ? 'tatuagem' : 'tatuagens')}</span>
                {algumFiltro && <button onClick={limpar} className={cx('font-extrabold underline-offset-4 hover:underline', FOCUS)} style={{ color: LIGADO }} data-looks-limpar>Limpar filtros</button>}
              </p>
              {visiveis.length === 0 ? (
                <p className="m-0 rounded-2xl border border-[#43205E] p-4 text-center text-[14.5px] text-[#E2C9E6]">Nada com esse filtro.</p>
              ) : (
                <ul className="m-0 grid list-none gap-3 p-0 md:grid-cols-2" data-looks-lista={aba}>
                  {aba === 'looks'
                    ? (visiveis as LookGT[]).slice(0, limite).map(l => <CartaoLook key={l.id} l={l} player={{ aberto: videoAberto, abrir: setVideoAberto }} imagem={imagemDoLook(imagens, l.id)} />)
                    : (visiveis as TatuagemGT[]).slice(0, limite).map(t => <CartaoTatuagem key={t.id} t={t} totalEstudios={opcoes.estudios.length} />)}
                </ul>
              )}
              {visiveis.length > limite && (
                <button onClick={() => setLimite(n => n + PASSO)} className={cx(SMALL_BTN, 'mx-auto mt-4 flex h-11 px-4')} data-looks-mais>
                  Mostrar mais {Math.min(PASSO, visiveis.length - limite)} de {(visiveis.length - limite).toLocaleString('pt-BR')}
                </button>
              )}
            </div>
            <footer className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-1 border-t border-[#43205E] px-4 py-2.5 md:px-5" data-looks-rodape>
              <CreditoGtaTown />
              <span className="hidden min-w-0 flex-1 text-[12px] leading-snug text-[#C7A9D6] md:inline">Looks em português; marcas e lojas como no jogo. O vídeo do look só carrega do YouTube quando você toca; as imagens são de criadores que autorizaram.</span>
            </footer>
          </>
        )}
      </div>
    </div>
  );
}
