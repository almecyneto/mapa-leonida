/*
 * Guia de ajuda do visitante (3.27): "Como funciona o O Corre", organizado por partes, com busca,
 * índice ao lado (no celular, chips no alto) e os desenhos de verdade dos pins. O texto vem de
 * src/dados/ajuda.ts, o mesmo da página guia/como-usar/.
 */
import { useEffect, useMemo, useRef, useState, type PointerEvent as RPointerEvent, type ReactNode } from 'react';
import {
  LuBookOpen as BookOpen, LuChevronRight as ChevronRight, LuCircleHelp as CircleHelp, LuExternalLink as ExternalLink, LuKeyboard as Keyboard,
  LuLayers as Layers, LuLightbulb as Lightbulb, LuList as List, LuMapPin as MapPin, LuMegaphone as Megaphone, LuMonitorSmartphone as MonitorSmartphone,
  LuPanelRight as PanelRight, LuRocket as Rocket, LuSearch as Search, LuSmartphone as Smartphone, LuTrophy as Trophy, LuWrench as Wrench, LuX as X,
} from 'react-icons/lu';
import type { IconType } from 'react-icons';
import { ATALHOS_TECLADO, FAMILIAS_AJUDA, SECOES_AJUDA, TOTAL_ITENS_AJUDA, VERBOS_AJUDA, buscarAjuda, type IconeAjuda, type ItemAjuda, type SecaoAjuda, type VisualAjuda } from '../dados/ajuda';
import { FAMILIA, FAMILIAS, corComAlfa, type FamiliaId } from '../dados/familias';
import { GLIFOS } from '../dados/glifos';
import { BrilhoRaro, DesenhoPino, FormaFamilia } from '../dados/pino';
import { Apoio, FOCUS, ICON_BTN, SMALL_BTN, cx, usePrenderFoco } from '../App';

const ICONE: Record<IconeAjuda, IconType> = {
  comecar: Rocket, tela: MonitorSmartphone, pins: MapPin, camadas: Layers, ficha: PanelRight, progresso: Trophy,
  listas: List, ferramentas: Wrench, atalhos: Keyboard, duvidas: CircleHelp,
};
/** Cor de destaque de cada parte (as das famílias, para o guia "falar" a mesma língua do mapa). */
const COR_SECAO: Record<IconeAjuda, string> = {
  comecar: '#FFC680', tela: '#A8E6E8', pins: FAMILIA.misterios.cor, camadas: FAMILIA.colecao.cor, ficha: FAMILIA.grana.cor,
  progresso: FAMILIA.atividades.cor, listas: FAMILIA.veiculos.cor, ferramentas: '#E2C9E6', atalhos: '#E2C9E6', duvidas: '#E2C9E6',
};

/** **negrito** → <b> */
function Rico({ t }: { t: string }) {
  const partes = t.split(/\*\*(.+?)\*\*/g);
  return <>{partes.map((p, i) => (i % 2 ? <b key={i} className="font-bold text-[#FFF4F8]">{p}</b> : p))}</>;
}

/* ---------- desenhos ---------- */
function VisualFamilias() {
  return (
    <ul className="m-0 grid list-none gap-2 p-0 sm:grid-cols-2" data-ajuda-visual="familias">
      {FAMILIAS.map(f => (
        <li key={f.id} className="flex items-center gap-3 rounded-xl px-3 py-2.5" style={{ background: corComAlfa(f.cor, .08), boxShadow: `inset 0 0 0 1px ${corComAlfa(f.cor, .25)}` }}>
          <DesenhoPino familia={f} glifo={GLIFOS.pino} largura={30} />
          <span className="min-w-0">
            <b className="block text-[14px] leading-tight" style={{ color: f.cor }}>{f.nome}</b>
            <span className="block text-[12.5px] leading-snug text-[#E2C9E6]"><span className="text-[#C7A9D6]">{f.forma} · </span>{FAMILIAS_AJUDA[f.id as keyof typeof FAMILIAS_AJUDA]}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
const EXEMPLOS_TIPO: [FamiliaId, keyof typeof GLIFOS, string][] = [
  ['grana', 'cofre', 'Cofre'], ['grana', 'joalheria', 'Joalheria'], ['colecao', 'carta', 'Carta'], ['colecao', 'relogio', 'Relógio'],
  ['veiculos', 'carro-luxo', 'Carro de luxo'], ['veiculos', 'moto', 'Moto'], ['veiculos', 'barco', 'Barco'], ['misterios', 'ovni', 'OVNI'],
  ['misterios', 'evento', 'Evento'], ['atividades', 'reptil', 'Jacaré'], ['atividades', 'pesca', 'Pesca'], ['lugares', 'praia', 'Loja de praia'],
];
function VisualTipos() {
  return (
    <ul className="m-0 grid list-none grid-cols-3 gap-2 p-0 sm:grid-cols-6" data-ajuda-visual="tipos">
      {EXEMPLOS_TIPO.map(([f, g, nome]) => (
        <li key={g} className="grid justify-items-center gap-1 rounded-xl bg-white/[.03] px-1 py-2.5 text-center text-[12px] leading-tight text-[#E2C9E6]">
          <DesenhoPino familia={FAMILIA[f]} glifo={GLIFOS[g]} largura={32} />{nome}
        </li>
      ))}
    </ul>
  );
}
function VisualEstados() {
  const f = FAMILIA.colecao, g = GLIFOS.relogio;
  const Caixa = ({ children, rotulo }: { children: ReactNode; rotulo: string }) => (
    <li className="grid justify-items-center gap-1.5 rounded-xl bg-white/[.03] px-2 py-3 text-center text-[12.5px] font-semibold leading-tight text-[#E2C9E6]">
      <span className="relative grid h-[52px] place-items-end">{children}</span>{rotulo}
    </li>
  );
  return (
    <ul className="m-0 grid list-none grid-cols-2 gap-2 p-0 sm:grid-cols-4" data-ajuda-visual="estados">
      <Caixa rotulo="Falta fazer"><DesenhoPino familia={f} glifo={g} largura={36} /></Caixa>
      <Caixa rotulo="Já fez"><span className="opacity-45"><DesenhoPino familia={f} glifo={g} largura={36} /></span>
        <span className="absolute -right-1.5 top-0.5 grid h-[17px] w-[17px] place-items-center rounded-full bg-[#FFF4F8] text-[11px] font-black text-[#160024]">✓</span></Caixa>
      <Caixa rotulo="Aberto agora"><span className="drop-shadow-[0_0_10px_rgba(176,114,232,.7)]"><DesenhoPino familia={f} glifo={g} largura={44} cheio /></span></Caixa>
      <Caixa rotulo="Raro"><DesenhoPino familia={FAMILIA.veiculos} glifo={GLIFOS['carro-luxo']} largura={36} /><span className="absolute -right-2 top-0"><BrilhoRaro size={17} /></span></Caixa>
    </ul>
  );
}
function VisualAgrupamento() {
  return (
    <div className="flex flex-wrap items-center gap-4 rounded-xl bg-white/[.03] px-4 py-3" data-ajuda-visual="agrupamento">
      {([['grana', 12, 32], ['colecao', 54, 38], ['veiculos', 3, 28]] as [FamiliaId, number, number][]).map(([f, n, t]) => (
        <span key={f} className="ff-display grid place-items-center rounded-full bg-[#160024] text-[17px] leading-none text-[#FFF4F8]"
          style={{ width: t, height: t, boxShadow: `0 0 0 2.5px ${FAMILIA[f].cor}` }}>{n}</span>
      ))}
      <span className="min-w-[180px] flex-1 rounded-xl border border-white/10 bg-[#160024] px-3 py-2 text-[12.5px] leading-snug text-[#E2C9E6]">
        <b className="block text-[13px] text-[#FFF4F8]">54 pontos</b>
        <span className="mt-1 flex h-1.5 overflow-hidden rounded-full"><span className="w-[70%]" style={{ background: FAMILIA.colecao.cor }} /><span className="w-[20%]" style={{ background: FAMILIA.grana.cor }} /><span className="flex-1" style={{ background: FAMILIA.lugares.cor }} /></span>
        <span className="mt-1 block">38 colecionáveis · 11 grana · 5 lugares</span>
      </span>
    </div>
  );
}
function Numero({ n }: { n: number }) {
  return <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[#FFC680] text-[11px] font-black leading-none text-[#160024]">{n}</span>;
}
function VisualTelaPc() {
  return (
    <div className="relative aspect-[16/9] w-full max-w-[520px] overflow-hidden rounded-xl border border-white/15 bg-[linear-gradient(135deg,#0E5A6E,#1F8A8F_55%,#2E6E7A)]" data-ajuda-visual="tela-pc" aria-hidden="true">
      <div className="absolute inset-x-[3%] top-[4%] flex h-[12%] items-center justify-between rounded-md bg-[#2A0B40]/90 px-[2%]">
        <span className="flex items-center gap-1.5"><Numero n={1} /><span className="h-1.5 w-10 rounded bg-white/40" /><span className="h-1.5 w-14 rounded bg-white/20" /></span>
        <span className="h-3 w-[30%] rounded bg-white/15" /><span className="h-3 w-8 rounded bg-[#F7538F]" />
      </div>
      <div className="absolute bottom-[5%] left-[3%] top-[20%] w-[24%] rounded-md bg-[#2A0B40]/90 p-[1.5%]">
        <Numero n={2} />
        <span className="mt-1.5 grid gap-1">{FAMILIAS.map(f => <span key={f.id} className="flex items-center gap-1"><span className="h-1.5 w-1.5 rounded-sm" style={{ background: f.cor }} /><span className="h-1 flex-1 rounded bg-white/20" /></span>)}</span>
      </div>
      <div className="absolute right-[3%] top-[20%] grid w-[6%] justify-items-center gap-1.5 rounded-md bg-[#2A0B40]/90 py-1.5"><Numero n={3} /><span className="h-1.5 w-3 rounded bg-white/40" /><span className="h-1.5 w-3 rounded bg-white/40" /></div>
      <div className="absolute bottom-[5%] right-[3%] grid w-[6%] justify-items-center gap-1 rounded-md bg-[#2A0B40]/90 py-1.5"><Numero n={4} /><span className="text-[10px] font-bold leading-none text-white/70">+</span><span className="text-[10px] font-bold leading-none text-white/70">−</span></div>
      <span className="absolute left-[46%] top-[48%] opacity-90"><FormaFamilia familia={FAMILIA.grana} size={20} /></span>
      <span className="absolute left-[58%] top-[62%] opacity-90"><FormaFamilia familia={FAMILIA.colecao} size={20} /></span>
      <span className="absolute left-[66%] top-[36%] opacity-90"><FormaFamilia familia={FAMILIA.veiculos} size={20} /></span>
    </div>
  );
}
function VisualTelaCelular() {
  return (
    <div className="relative aspect-[9/16] w-[150px] shrink-0 overflow-hidden rounded-[18px] border-2 border-white/20 bg-[linear-gradient(160deg,#0E5A6E,#1F8A8F_55%,#2E6E7A)]" data-ajuda-visual="tela-celular" aria-hidden="true">
      <div className="absolute inset-x-[5%] top-[3%] flex h-[7%] items-center gap-1 rounded-md bg-[#2A0B40]/90 px-1"><Numero n={1} /><span className="h-1.5 flex-1 rounded bg-white/20" /><span className="h-2.5 w-3 rounded bg-[#F7538F]" /></div>
      <div className="absolute inset-x-[5%] top-[12%] flex items-center gap-1"><Numero n={2} />{FAMILIAS.slice(0, 3).map(f => <span key={f.id} className="h-2.5 flex-1 rounded-full" style={{ boxShadow: `inset 0 0 0 1.5px ${f.cor}` }} />)}</div>
      <div className="absolute right-[5%] top-[19%] grid h-6 w-6 place-items-center rounded-md bg-[#2A0B40]/90"><Numero n={3} /></div>
      <span className="absolute left-[38%] top-[42%]"><FormaFamilia familia={FAMILIA.misterios} size={16} /></span>
      <span className="absolute left-[60%] top-[56%]"><FormaFamilia familia={FAMILIA.grana} size={16} /></span>
      <div className="absolute inset-x-[5%] bottom-[3%] flex h-[8%] items-center justify-around rounded-md bg-[#2A0B40]/90 px-1"><Numero n={4} />{[1, 2, 3, 4].map(i => <span key={i} className="h-2 w-2 rounded-sm bg-white/40" />)}</div>
    </div>
  );
}
const AMOSTRA: [string, string, string][] = [
  ['Detalhado', 'linear-gradient(135deg,#3A4250,#5B6474 55%,#2E6E7A)', 'detalhado'],
  ['Pôster', 'linear-gradient(135deg,#3FB5B0,#5FD3C0 60%,#E9D9A6)', 'poster'],
  ['Neon', 'linear-gradient(135deg,#2A0B40,#2A1550 60%,#6ED6DC)', 'neon'],
];
function VisualEstilos() {
  return (
    <div className="flex gap-2" data-ajuda-visual="estilos" aria-hidden="true">
      {AMOSTRA.map(([nome, fundo, id]) => (
        <span key={id} className="grid flex-1 gap-1 text-center text-[12.5px] font-semibold text-[#E2C9E6]">
          <span className="h-12 rounded-lg border border-white/15" style={{ background: fundo }} />{nome}
        </span>
      ))}
    </div>
  );
}
function VisualVerbos() {
  return (
    <ul className="m-0 grid list-none gap-1.5 p-0 sm:grid-cols-2" data-ajuda-visual="verbos">
      {VERBOS_AJUDA.map(([v, quando]) => (
        <li key={v} className="flex items-center gap-2.5 rounded-xl bg-white/[.03] px-2.5 py-2">
          <span className="inline-flex h-8 shrink-0 items-center rounded-lg bg-[#FFF4F8] px-2.5 text-[13px] font-extrabold text-[#160024]">✓ {v}</span>
          <span className="text-[13px] leading-snug text-[#E2C9E6]">{quando}</span>
        </li>
      ))}
    </ul>
  );
}
function VisualAtalhos() {
  return (
    <dl className="m-0 grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-2.5 text-[14px]" data-ajuda-visual="atalhos">
      {ATALHOS_TECLADO.map(([k, v]) => (
        <div key={k} className="contents">
          <dt><kbd className="ff-body inline-block min-w-9 rounded-md border border-[#5A3478] border-b-[3px] bg-white/[.05] px-2 py-0.5 text-center text-[13px] font-bold">{k}</kbd></dt>
          <dd className="m-0 text-[#E2C9E6]">{v}</dd>
        </div>
      ))}
    </dl>
  );
}
const VISUAL: Record<VisualAjuda, () => ReactNode> = {
  familias: VisualFamilias, tipos: VisualTipos, estados: VisualEstados, agrupamento: VisualAgrupamento,
  'tela-pc': VisualTelaPc, 'tela-celular': VisualTelaCelular, estilos: VisualEstilos, verbos: VisualVerbos, atalhos: VisualAtalhos,
};

/* ---------- um item ---------- */
function Item({ item, cor, versao, secao }: { item: ItemAjuda; cor: string; versao: string; secao?: SecaoAjuda }) {
  const V = item.visual ? VISUAL[item.visual] : null;
  const numerada = item.visual === 'tela-pc' || item.visual === 'tela-celular';
  const texto = item.texto?.replace('{versao}', versao);
  return (
    <article id={`ajuda-${item.id}`} className="scroll-mt-4 rounded-2xl border border-[#43205E] bg-white/[.025] p-4" data-ajuda-item={item.id}>
      {secao && <span className="mb-1.5 inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[.1em]" style={{ color: COR_SECAO[secao.icone] }}>{secao.titulo}</span>}
      <h3 className="m-0 text-[16.5px] font-bold leading-snug text-[#FFF4F8]">{item.titulo}</h3>
      <div className={cx('mt-3 grid gap-3', numerada && 'sm:grid-cols-[auto_1fr] sm:items-start')}>
        {V && <div className={numerada ? '' : 'order-none'}><V /></div>}
        <div className="grid gap-3">
          {item.intro && <p className="m-0 text-[14.5px] leading-relaxed text-[#E2C9E6]"><Rico t={item.intro} /></p>}
          {item.passos && item.passos.length > 0 && (
            <ol className="m-0 grid list-none gap-2.5 p-0">
              {item.passos.map((p, i) => (
                <li key={i} className="grid grid-cols-[26px_1fr] items-start gap-2.5">
                  <span className="grid h-[26px] w-[26px] place-items-center rounded-full text-[13px] font-extrabold" style={{ background: corComAlfa(cor, .16), color: cor }}>{i + 1}</span>
                  <span className="pt-0.5 text-[14.5px] leading-relaxed text-[#E2C9E6]"><Rico t={p} /></span>
                </li>
              ))}
            </ol>
          )}
          {item.lista && item.lista.length > 0 && (
            <dl className="m-0 grid gap-1.5">
              {item.lista.map(([k, v], i) => (
                <div key={k} className="flex gap-2.5 rounded-xl bg-white/[.03] px-3 py-2">
                  {numerada && <span className="pt-0.5"><Numero n={i + 1} /></span>}
                  <span className="min-w-0 text-[14px] leading-relaxed text-[#E2C9E6]"><dt className="inline font-bold text-[#FFF4F8]">{k}: </dt><dd className="m-0 inline"><Rico t={v} /></dd></span>
                </div>
              ))}
            </dl>
          )}
          {texto && <p className="m-0 text-[14.5px] leading-relaxed text-[#E2C9E6]"><Rico t={texto} /></p>}
        </div>
      </div>
    </article>
  );
}

export interface GuiaAjudaProps {
  onClose(): void; onNovidades(): void; onPix(): void; onQr(): void; onInstalar?: () => void; onTour?: () => void;
  /** texto da linha "Qual versão": "A 3.27.0, de 03/12/2026 (…)" */
  versao: string;
  /** endereço da página com o mesmo guia (guia/como-usar/) */
  paginaUrl?: string;
  /** abre já numa parte (ex.: "ficha") */
  secaoInicial?: string;
}
export function GuiaAjuda({ onClose, onNovidades, onPix, onQr, onInstalar, onTour, versao, paginaUrl, secaoInicial }: GuiaAjudaProps) {
  const [busca, setBusca] = useState('');
  const [ativa, setAtiva] = useState(secaoInicial && SECOES_AJUDA.some(s => s.id === secaoInicial) ? secaoInicial : SECOES_AJUDA[0].id);
  const rolagem = useRef<HTMLDivElement>(null), fecharRef = useRef<HTMLButtonElement>(null), chipsRef = useRef<HTMLDivElement>(null), caixa = useRef<HTMLDivElement>(null);
  usePrenderFoco(caixa);
  const resultados = useMemo(() => buscarAjuda(busca), [busca]);
  const buscando = busca.trim().length >= 2;

  useEffect(() => { fecharRef.current?.focus(); }, []);
  useEffect(() => {
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); if (busca) setBusca(''); else onClose(); } };
    window.addEventListener('keydown', esc, true);
    return () => window.removeEventListener('keydown', esc, true);
  }, [busca, onClose]);
  // abriu numa parte: vai direto para ela
  useEffect(() => { if (secaoInicial) requestAnimationFrame(() => irPara(secaoInicial, false)); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // índice acompanha a leitura
  useEffect(() => {
    const el = rolagem.current; if (!el || buscando) return;
    const aoRolar = () => {
      const topo = el.getBoundingClientRect().top + 90;
      let atual = SECOES_AJUDA[0].id;
      for (const s of SECOES_AJUDA) { const h = el.querySelector(`#secao-${s.id}`); if (h && h.getBoundingClientRect().top <= topo) atual = s.id; }
      if (el.scrollTop + el.clientHeight >= el.scrollHeight - 4) atual = SECOES_AJUDA[SECOES_AJUDA.length - 1].id;
      setAtiva(atual);
    };
    el.addEventListener('scroll', aoRolar, { passive: true });
    return () => el.removeEventListener('scroll', aoRolar);
  }, [buscando]);
  useEffect(() => { chipsRef.current?.querySelector(`[data-ajuda-chip="${ativa}"]`)?.scrollIntoView({ block: 'nearest', inline: 'center' }); }, [ativa]);

  function irPara(id: string, suave = true) {
    setBusca('');
    setAtiva(id);
    requestAnimationFrame(() => {
      const el = rolagem.current, alvo = el?.querySelector<HTMLElement>(`#secao-${id}`);
      if (el && alvo) el.scrollTo({ top: el.scrollTop + alvo.getBoundingClientRect().top - el.getBoundingClientRect().top - 12, behavior: suave ? 'smooth' : 'auto' });
    });
  }

  const Indice = (
    <nav aria-label="Partes da ajuda" className="thin-scroll hidden min-h-0 flex-col gap-0.5 overflow-y-auto border-r border-[#43205E] p-3 md:flex" data-ajuda-indice>
      {SECOES_AJUDA.map(s => {
        const I = ICONE[s.icone], on = !buscando && ativa === s.id;
        return (
          <button key={s.id} onClick={() => irPara(s.id)} aria-current={on ? 'true' : undefined} data-ajuda-secao-link={s.id}
            className={cx('flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-[14px] font-semibold transition', FOCUS, on ? 'bg-white/[.08] text-[#FFF4F8]' : 'text-[#E2C9E6] hover:bg-white/5 hover:text-[#FFF4F8]')}>
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg" style={{ background: corComAlfa(COR_SECAO[s.icone], on ? .2 : .1), color: COR_SECAO[s.icone] }}><I size={15} /></span>
            <span className="min-w-0 flex-1 leading-tight">{s.titulo}</span>
          </button>
        );
      })}
      <div className="mt-auto grid gap-1.5 border-t border-[#43205E] pt-3">
        {onTour && <button onClick={onTour} className={cx(SMALL_BTN, 'h-9 justify-start')} data-ajuda-tour-indice><Lightbulb size={14} className="text-[#FFC680]" />Passo a passo na tela</button>}
        {paginaUrl && <a href={paginaUrl} target="_blank" rel="noopener" className={cx(SMALL_BTN, 'h-9 justify-start no-underline')} data-ajuda-pagina><ExternalLink size={14} />Abrir como página</a>}
      </div>
    </nav>
  );

  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-[#0E0018]/75 pb-[var(--sa-b)] pt-[var(--sa-t)] md:p-4" onPointerDown={(e: RPointerEvent<HTMLDivElement>) => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={caixa} role="dialog" aria-modal="true" aria-labelledby="ajuda-titulo" data-guia-ajuda
        className="flex h-[100dvh] w-full flex-col overflow-hidden bg-[#2A0B40] md:h-[min(880px,calc(100dvh_-_32px))] md:max-w-[1080px] md:rounded-[20px] md:border md:border-[#43205E] md:shadow-[0_30px_80px_rgba(0,0,0,.6)]">
        <header className="flex shrink-0 flex-wrap items-center gap-x-4 gap-y-2 border-b border-[#43205E] px-4 pb-3 pt-4 md:px-5">
          <div className="min-w-0 flex-1">
            <h2 id="ajuda-titulo" className="ff-display m-0 text-[30px] uppercase leading-none">Ajuda</h2>
            <p className="m-0 mt-1 text-[13px] text-[#C7A9D6]">Como funciona o O Corre<span className="hidden md:inline"> · {SECOES_AJUDA.length} partes, {TOTAL_ITENS_AJUDA} respostas</span></p>
          </div>
          <label className="order-3 flex h-11 w-full items-center gap-2 rounded-xl border border-[#43205E] bg-[#1D002E]/70 px-3 focus-within:border-[#6ED6DC] md:order-none md:w-[340px]">
            <Search size={17} className="shrink-0 text-[#C7A9D6]" />
            <input value={busca} onChange={(e: { target: HTMLInputElement }) => setBusca(e.target.value)} placeholder="Procure uma dúvida: código, rota, cofre…" aria-label="Procurar na ajuda" data-ajuda-busca
              className="h-full min-w-0 flex-1 bg-transparent text-[15px] text-[#FFF4F8] placeholder:text-[#C7A9D6] focus:outline-none" />
            {busca && <button onClick={() => setBusca('')} aria-label="Limpar a busca" className={cx('alvo grid h-7 w-7 place-items-center rounded-md text-[#C7A9D6] hover:text-[#FFF4F8]', FOCUS)}><X size={15} /></button>}
          </label>
          <button ref={fecharRef} className={ICON_BTN} onClick={onClose} aria-label="Fechar a ajuda"><X size={18} /></button>
        </header>

        {/* celular: as partes em chips */}
        <div ref={chipsRef} className="sem-barra flex shrink-0 gap-1.5 overflow-x-auto border-b border-[#43205E] px-4 py-2.5 md:hidden" role="tablist" aria-label="Partes da ajuda" data-ajuda-chips>
          {SECOES_AJUDA.map(s => {
            const I = ICONE[s.icone], on = !buscando && ativa === s.id;
            return (
              <button key={s.id} role="tab" aria-selected={on} onClick={() => irPara(s.id)} data-ajuda-chip={s.id}
                className={cx('inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3 text-[13px] font-semibold', FOCUS, on ? 'border-transparent bg-[#FFF4F8] text-[#160024]' : 'border-[#43205E] text-[#E2C9E6]')}>
                <I size={14} style={on ? undefined : { color: COR_SECAO[s.icone] }} />{s.curto}
              </button>
            );
          })}
        </div>

        <div className="grid min-h-0 flex-1 md:grid-cols-[250px_1fr]">
          {Indice}
          <div ref={rolagem} className="thin-scroll min-h-0 overflow-y-auto px-4 pb-8 pt-4 md:px-6" data-ajuda-conteudo>
            {buscando ? (
              <section aria-live="polite" data-ajuda-resultados>
                <p className="m-0 mb-3 text-[14px] text-[#E2C9E6]">{resultados.length ? <><b className="text-[#FFF4F8]">{resultados.length}</b> {resultados.length === 1 ? 'resposta' : 'respostas'} para “{busca.trim()}”</> : <>Nada sobre “{busca.trim()}”. Tente outra palavra, ou veja as partes abaixo.</>}</p>
                <div className="grid gap-3">
                  {resultados.map(({ secao, item }) => <Item key={item.id} item={item} cor={COR_SECAO[secao.icone]} versao={versao} secao={secao} />)}
                </div>
                {!resultados.length && (
                  <div className="mt-2 flex flex-wrap gap-1.5">{SECOES_AJUDA.map(s => <button key={s.id} onClick={() => irPara(s.id)} className={SMALL_BTN}>{s.titulo}</button>)}</div>
                )}
              </section>
            ) : (
              <>
                {onTour && (
                  <button onClick={onTour} className={cx('mb-5 flex w-full items-center gap-3 rounded-2xl border border-[#FFC680]/45 bg-[#FFC680]/[.08] px-4 py-3.5 text-left transition hover:bg-[#FFC680]/[.12]', FOCUS)} data-ajuda-tour>
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#FFC680]/15"><Lightbulb size={20} className="text-[#FFC680]" /></span>
                    <span className="min-w-0 flex-1"><b className="block text-[15px]">Como usar o mapa: passo a passo</b><span className="block text-[13px] text-[#E2C9E6]">Um minuto, apontando cada parte da tela</span></span>
                    <ChevronRight size={18} className="shrink-0 text-[#C7A9D6]" />
                  </button>
                )}
                {SECOES_AJUDA.map(s => {
                  const I = ICONE[s.icone], cor = COR_SECAO[s.icone];
                  return (
                    <section key={s.id} id={`secao-${s.id}`} aria-labelledby={`secao-${s.id}-titulo`} className="mb-8" data-ajuda-secao={s.id}>
                      <div className="mb-3 flex items-center gap-3">
                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl" style={{ background: corComAlfa(cor, .14), color: cor }}><I size={20} /></span>
                        <div className="min-w-0">
                          <h2 id={`secao-${s.id}-titulo`} className="ff-display m-0 text-[25px] uppercase leading-none tracking-[.02em]">{s.titulo}</h2>
                          <p className="m-0 mt-1 text-[13.5px] leading-snug text-[#C7A9D6]">{s.resumo}</p>
                        </div>
                      </div>
                      <div className="grid gap-3">{s.itens.map(it => <Item key={it.id} item={it} cor={cor} versao={versao} />)}</div>
                    </section>
                  );
                })}
                <section className="grid gap-4 rounded-2xl border border-[#43205E] bg-white/[.02] p-4" data-ajuda-rodape>
                  <div className="flex flex-wrap gap-2">
                    <button onClick={onNovidades} className={SMALL_BTN} data-abrir-novidades><Megaphone size={14} className="text-[#FF9A5E]" />O que mudou em cada versão</button>
                    {onInstalar && <button onClick={onInstalar} className={SMALL_BTN} data-instalar><Smartphone size={14} className="text-[#6ED6DC]" />Instalar o app</button>}
                    {paginaUrl && <a href={paginaUrl} target="_blank" rel="noopener" className={cx(SMALL_BTN, 'no-underline md:hidden')}><BookOpen size={14} />Abrir esta ajuda como página</a>}
                    <a href="privacidade.html" target="_blank" rel="noopener" className={cx(SMALL_BTN, 'no-underline')}><CircleHelp size={14} />Privacidade e créditos</a>
                  </div>
                  <div className="text-center"><Apoio onPix={onPix} onQr={onQr} /></div>
                </section>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
