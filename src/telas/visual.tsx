/*
 * "Monte o visual" (3.30): todos os cortes, barbas, maquiagens e tatuagens que as revistas de estilo liberam,
 * separados por Jason e Lucia, com o que você já pegou. Nasceu de uma pergunta: "onde acho o cabelo platinado
 * do Jason?". O que cada revista libera vem de src/dados/visuais.js; quando a fonte não diz de quem é, aparece assim.
 */
import { useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as RPointerEvent, type ReactNode } from 'react';
import { LuCheck as Check, LuMapPin as MapPin, LuScissors as Scissors, LuX as X } from 'react-icons/lu';
import { PERSONAGENS_VISUAL, TIPOS_VISUAL, visualDe, type PersonagemVisual, type TipoVisual, type Visual } from '../dados/visuais';
import { FAMILIA, corComAlfa } from '../dados/familias';
import { FOCUS, Foto, ICON_BTN, SMALL_BTN, cx, markersData, ondeFica, usePrenderFoco, type MapMarker } from '../App';

export interface FiltroVisual { personagem?: PersonagemVisual | 'nao-diz' | null; tipo?: TipoVisual | null }
const COR = FAMILIA.colecao.cor;
const ORDEM_TIPO: TipoVisual[] = ['cabelo', 'barba', 'maquiagem', 'tatuagem', 'estilo'];

export function VisualModal({ completed, onClose, onOpen, onVerNoMapa, onToggle, inicial }: {
  completed: Set<string>; onClose(): void; onOpen(id: string): void; onVerNoMapa(ids: string[]): void; onToggle(id: string): void; inicial?: FiltroVisual;
}) {
  const [quem, setQuem] = useState<PersonagemVisual | 'nao-diz' | null>(inicial?.personagem ?? null);
  const [tipo, setTipo] = useState<TipoVisual | null>(inicial?.tipo ?? null);
  const [faltam, setFaltam] = useState(false);
  const [semFoto, setSemFoto] = useState<ReadonlySet<string>>(new Set()); // foto que não carregou vira o ícone
  const fechar = useRef<HTMLButtonElement>(null), caixa = useRef<HTMLDivElement>(null);
  usePrenderFoco(caixa);
  useEffect(() => { fechar.current?.focus(); }, []);
  useEffect(() => {
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); onClose(); } };
    window.addEventListener('keydown', esc, true);
    return () => window.removeEventListener('keydown', esc, true);
  }, [onClose]);

  const todos = useMemo(() => {
    const out: { m: MapMarker; v: Visual }[] = [];
    for (const m of markersData) { const v = visualDe(m); if (v) out.push({ m, v }); }
    return out.sort((a, b) => ORDEM_TIPO.indexOf(a.v.tipo) - ORDEM_TIPO.indexOf(b.v.tipo) || a.v.nome.localeCompare(b.v.nome, 'pt-BR'));
  }, []);
  // de quem é: só o que as fontes dizem (as tatuagens não dizem de quem são: aparecem em Todos e no tipo Tatuagem)
  const doQuem = (x: { v: Visual }) => !quem || (quem === 'nao-diz' ? !x.v.personagem && x.v.tipo !== 'tatuagem' : x.v.personagem === quem);
  const visiveis = todos.filter(x => doQuem(x) && (!tipo || x.v.tipo === tipo) && (!faltam || !completed.has(x.m.id)));
  const feitos = todos.filter(x => completed.has(x.m.id)).length;
  const conta = (q: PersonagemVisual | 'nao-diz' | null) => todos.filter(x => !q || (q === 'nao-diz' ? !x.v.personagem && x.v.tipo !== 'tatuagem' : x.v.personagem === q)).length;
  const contaTipo = (t: TipoVisual) => todos.filter(x => doQuem(x) && x.v.tipo === t).length;

  const Chip = ({ on, onClick, children, dado }: { on: boolean; onClick(): void; children: ReactNode; dado: string }) => (
    <button aria-pressed={on} onClick={onClick} data-visual-filtro={dado}
      className={cx('inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3 text-[13.5px] font-semibold transition', FOCUS,
        on ? 'border-transparent text-[#0B0B18]' : 'border-[#272B4D] text-[#C4C2E0] hover:text-[#F4F2FF]')} style={on ? { background: COR } : undefined}>
      {children}
    </button>
  );

  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-[#05020A]/75 pb-[var(--sa-b)] pt-[var(--sa-t)] md:p-4" onPointerDown={(e: RPointerEvent<HTMLDivElement>) => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={caixa} role="dialog" aria-modal="true" aria-labelledby="visual-titulo" data-monte-o-visual
        className="flex h-[100dvh] w-full flex-col overflow-hidden bg-[#12142B] md:h-[min(880px,calc(100dvh_-_32px))] md:max-w-[1040px] md:rounded-[20px] md:border md:border-[#272B4D] md:shadow-[0_30px_80px_rgba(0,0,0,.6)]">
        <header className="flex shrink-0 items-start gap-3 border-b border-[#272B4D] px-4 pb-3 pt-4 md:px-5">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl" style={{ background: corComAlfa(COR, .15), color: COR }}><Scissors size={22} /></span>
          <div className="min-w-0 flex-1">
            <h2 id="visual-titulo" className="ff-display m-0 text-[30px] uppercase leading-none">Monte o visual</h2>
            <p className="m-0 mt-1 text-[13.5px] leading-snug text-[#C4C2E0]">Cortes, barbas, maquiagens e tatuagens que as revistas de estilo liberam. Pegue a revista no mapa e o estilo fica liberado. <b className="text-[#F4F2FF]">{feitos} de {todos.length}</b> pegas.</p>
          </div>
          <button ref={fechar} className={ICON_BTN} onClick={onClose} aria-label="Fechar Monte o visual"><X size={18} /></button>
        </header>
        <div className="grid shrink-0 gap-2 border-b border-[#272B4D] px-4 py-3 md:px-5">
          <div className="sem-barra flex gap-1.5 overflow-x-auto" role="group" aria-label="De quem">
            <Chip on={!quem} onClick={() => setQuem(null)} dado="todos">Todos <span className="opacity-70">{conta(null)}</span></Chip>
            {(Object.keys(PERSONAGENS_VISUAL) as PersonagemVisual[]).map(p => (
              <Chip key={p} on={quem === p} onClick={() => setQuem(quem === p ? null : p)} dado={p}>{PERSONAGENS_VISUAL[p]} <span className="opacity-70">{conta(p)}</span></Chip>
            ))}
            <Chip on={quem === 'nao-diz'} onClick={() => setQuem(quem === 'nao-diz' ? null : 'nao-diz')} dado="nao-diz">A fonte não diz de quem <span className="opacity-70">{conta('nao-diz')}</span></Chip>
          </div>
          <div className="sem-barra flex items-center gap-1.5 overflow-x-auto" role="group" aria-label="Tipo">
            {ORDEM_TIPO.filter(t => contaTipo(t) > 0 || tipo === t).map(t => (
              <button key={t} aria-pressed={tipo === t} onClick={() => setTipo(tipo === t ? null : t)} data-visual-tipo={t} className={cx('chip-camada', FOCUS)} style={{ '--c': COR } as CSSProperties}>
                {TIPOS_VISUAL[t].nome}<span className="n">{contaTipo(t)}</span>
              </button>
            ))}
            <label className="ml-auto inline-flex shrink-0 cursor-pointer items-center gap-2 pl-2 text-[13px] font-semibold text-[#C4C2E0]">
              <input type="checkbox" checked={faltam} onChange={() => setFaltam(v => !v)} className="h-4 w-4 accent-[#B15CFF]" data-visual-faltam />Só o que falta
            </label>
          </div>
        </div>
        <div className="thin-scroll min-h-0 flex-1 overflow-y-auto px-4 py-4 md:px-5">
          {visiveis.length === 0 ? (
            <p className="m-0 rounded-2xl border border-[#272B4D] p-4 text-center text-[14.5px] text-[#C4C2E0]">{faltam ? 'Você já pegou todos desse filtro. ' : ''}Nada com esse filtro.</p>
          ) : (
            <ul className="m-0 grid list-none gap-3 p-0 sm:grid-cols-2 lg:grid-cols-3" data-visual-lista>
              {visiveis.map(({ m, v }) => {
                const feito = completed.has(m.id), foto = m.midia?.[0];
                return (
                  <li key={m.id} className={cx('flex flex-col overflow-hidden rounded-2xl border bg-white/[.025]', feito ? 'border-white/10 opacity-70' : 'border-[#272B4D]')} data-visual-item={m.id}>
                    <button onClick={() => onOpen(m.id)} className={cx('relative block aspect-[16/9] w-full overflow-hidden bg-[#0B0B18] text-left', FOCUS)} aria-label={`Abrir ${v.nome} no mapa`}>
                      {foto && !semFoto.has(m.id)
                        ? <Foto m={foto} alt={`Onde está a revista: ${v.nome}`} className="h-full w-full object-cover" onFalha={() => setSemFoto(x => new Set(x).add(m.id))} />
                        : <span className="grid h-full place-items-center text-[#9A98BE]"><Scissors size={28} /></span>}
                      <span className="absolute left-2 top-2 rounded-full bg-[#0B0B18]/85 px-2 py-0.5 text-[11.5px] font-bold" style={{ color: COR }}>{TIPOS_VISUAL[v.tipo].nome}</span>
                      {feito && <span className="absolute right-2 top-2 grid h-6 w-6 place-items-center rounded-full bg-[#F4F2FF] text-[#0B0B18]"><Check size={14} /></span>}
                    </button>
                    <div className="flex flex-1 flex-col gap-1 p-3">
                      <b className="text-[15px] leading-snug">{v.nome}</b>
                      <span className="text-[12.5px] leading-snug text-[#C4C2E0]">
                        {v.personagem ? <b className="text-[#F4F2FF]">{PERSONAGENS_VISUAL[v.personagem]}</b> : v.tipo === 'tatuagem' ? 'Tatuagem' : <span className="text-[#9A98BE]">A fonte não diz de quem é</span>}
                        {' · '}{ondeFica(m)}
                      </span>
                      {m.tituloOriginal && <span className="truncate text-[11.5px] text-[#9A98BE]" lang="en" title={m.tituloOriginal}>{m.tituloOriginal}</span>}
                      <span className="mt-auto flex gap-1.5 pt-2">
                        <button onClick={() => onOpen(m.id)} className={cx(SMALL_BTN, 'h-9 flex-1 justify-center')} data-visual-abrir><MapPin size={14} />Ver no mapa</button>
                        <button onClick={() => onToggle(m.id)} aria-pressed={feito} className={cx('inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-[13px] font-extrabold transition', FOCUS, feito ? 'text-[#F4F2FF]' : 'bg-[#F4F2FF] text-[#0B0B18] hover:brightness-95')} style={feito ? { boxShadow: `inset 0 0 0 1.5px ${COR}` } : undefined} data-visual-peguei>
                          <Check size={14} />{feito ? 'Peguei ✓' : 'Peguei'}
                        </button>
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        <footer className="flex shrink-0 flex-wrap items-center gap-2 border-t border-[#272B4D] px-4 py-3 md:px-5">
          <span className="min-w-0 flex-1 text-[12.5px] leading-snug text-[#9A98BE]">De quem é cada estilo: o que as fontes dizem. Barba e bigode são do Jason; maquiagem, da Lucia.</span>
          <button onClick={() => onVerNoMapa(visiveis.map(x => x.m.id))} disabled={!visiveis.length} className={cx('inline-flex h-10 items-center gap-2 rounded-xl px-4 text-[14px] font-extrabold text-[#0B0B18] transition hover:brightness-110 disabled:opacity-40', FOCUS)} style={{ background: COR }} data-visual-ver-todos>
            <MapPin size={16} />Ver {visiveis.length === 1 ? 'este' : `os ${visiveis.length}`} no mapa
          </button>
        </footer>
      </div>
    </div>
  );
}
