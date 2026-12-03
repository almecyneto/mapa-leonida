/*
 * Janelas pouco usadas (3.16): ajuda, salvar com código (3.17), dados, editor de pontos, progresso, salvar em arquivo,
 * Pix, novidades, reportar e a do "Eu sei como faz". Saem do código principal e só carregam quando a pessoa abre uma delas
 * (o App.tsx usa React.lazy). Tudo o que elas usam do mapa vem do App.tsx.
 */
import { codigoValido, formatarCodigo, linkDoCodigo, mascararCodigo, mensagemDoCodigo } from '../codigo-salvo.js';
import { qrCaminhoSvg, qrMatriz } from '../qr';
import { AUTOR, PIX_APOIO } from '../dados/autor';
import { VERSAO, VERSAO_DATA, VERSAO_TITULO } from '../versao';
import { diaCurto, mudancasValidas, pinsNa } from '../mudancas.js';
import type { Mudancas } from '../mudancas.js';
import { useEffect, useId, useMemo, useRef, useState, type CSSProperties } from 'react';
import { LuArrowDown as ArrowDown, LuArrowUp as ArrowUp, LuCheck as Check, LuChevronDown as ChevronDown, LuChevronRight as ChevronRight, LuLightbulb as Lightbulb, LuCircleHelp as CircleHelp, LuCloud as Cloud, LuCloudOff as CloudOff, LuCopy as Copy, LuDownload as Download, LuExternalLink as ExternalLink, LuFileJson as FileJson, LuImage as ImageIcon, LuImagePlus as ImagePlus, LuImageUp as ImageUp, LuKeyboard as Keyboard, LuKeyRound as KeyRound, LuLink as LinkIcon, LuListChecks as ListChecks, LuListTree as ListTree, LuMap as MapIcon, LuMegaphone as Megaphone, LuQrCode as QrCode, LuRefreshCw as RefreshCw, LuRotateCcw as RotateCcw, LuShare2 as Share2, LuSmartphone as Smartphone, LuTrash2 as Trash2, LuTriangleAlert as TriangleAlert, LuUpload as Upload, LuX as X } from 'react-icons/lu';
import { bairroDe, imgSrc, veiculosData } from '../App';
import { ALL_SUBS, Apoio, BaseImage, CATEGORIES, CATEGORY, CHARACTER_LABEL, CLASSE_SUB, CUSTOM_COLORS, CodigoApi, CategoryId, Character, ContaResumo, ConviteConta, Coords, LIMITE_DICA, CustomMarker, DADOS_EM, DATASET_SOURCE, DownloadsApi, FICHAS, FIELD, FOCUS, FONTES, FichaRascunho, Foto, FotosLocaisSection, ICON_BTN, KEYS, LOCAL_IMG, Legenda, MARKER, MESCLA, MODAL_BTN, MODAL_H4, MODAL_TA, MapMarker, Midia, Modal, Novidade, OCULTOS, PIX_COPIA_E_COLA, PIX_QR, PRIMARY, ProgressBar, REGION, REGIONS, REPORT_ENDPOINT, REPORT_TYPES, REWARD_LABEL, RegionId, Requirements, Reward, SELECT, SMALL_BTN, SUB, SubcategoryId, TextoMd, VEICULO, VEIC_SOURCE, WEATHER_LABEL, Weather, blob, cat, clamp, classeIndex, compartilharProgresso, contaNoProgresso, copiarTexto, cx, dataCurta, downloadText, fichaCampos, fichaParaRascunho, hoje, juntar, markersData, norm, novidadesValidas, numBR, onde, pendentesData, pl, prepararFoto, progressoDe, rascunhoParaFicha, regionAt, safeImageSrc, saveLocalImage, slugify, StatusCodigo } from '../App';

export function ProgressModal({ completed, onClose, onOpen, conta, toast }: { completed: Set<string>; onClose(): void; onOpen(id: string): void; conta?: ContaResumo; toast(m: string): void }) {
  const { done, total, pct } = progressoDe(ALL_SUBS, completed);
  const pending = markersData.filter(m => contaNoProgresso(m) && !completed.has(m.id)); // só os que têm local (os sem local ficam na lista de cada subcategoria)
  const [mostra, setMostra] = useState(150); // milhares de linhas de uma vez travam o celular: vai abrindo aos poucos
  return (
    <Modal title="Progresso 100%" onClose={onClose} wide>
      <div className="px-5 pb-5">
        <div className="mt-2 flex items-end gap-4">
          <p className="ff-display sunset-text m-0 text-[64px] leading-none">{pct}%</p>
          <p className="m-0 pb-2 text-[#C4C2E0]"><b className="text-[#F4F2FF]">{done} de {total}</b> marcações concluídas em Leonida</p>
        </div>
        <div className="mt-3"><ProgressBar value={pct} height="h-3" /></div>
        <button onClick={() => void compartilharProgresso(completed, toast)} data-compartilhar className={cx(PRIMARY, 'mt-4 h-11')}><Share2 size={17} />Compartilhar meu progresso (imagem)</button>
        <ConviteConta conta={conta} className="mt-4" />
        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          <div>
            <h4 className="ff-display m-0 mb-3 text-[15px] uppercase tracking-[.06em] text-[#00F0FF]">Por categoria</h4>
            <div className="grid gap-3">
              {CATEGORIES.map(c => {
                const pc = progressoDe(c.subs.map(s => s.id), completed);
                return (
                  <div key={c.id}>
                    <div className="mb-1 flex justify-between text-sm"><span>{c.label}</span><span className="tabular-nums text-[#C4C2E0]">{pc.done}/{pc.total}</span></div>
                    <ProgressBar value={pc.pct} color={c.color} height="h-2" />
                  </div>
                );
              })}
            </div>
          </div>
          <div>
            <h4 className="ff-display m-0 mb-3 text-[15px] uppercase tracking-[.06em] text-[#00F0FF]">Por região</h4>
            <p className="m-0 -mt-1.5 mb-3 text-[13px] text-[#9A98BE]">Só os pontos que já têm local no mapa. Os {pendentesData.length} itens sem local contam no total, mas ainda não têm região.</p>
            <div className="grid gap-3">
              {REGIONS.map(r => {
                const ms = markersData.filter(m => m.region === r.id && contaNoProgresso(m)), d = ms.filter(m => completed.has(m.id)).length;
                return (
                  <div key={r.id}>
                    <div className="mb-1 flex justify-between text-sm"><span>{r.label}</span><span className="tabular-nums text-[#C4C2E0]">{d}/{ms.length}</span></div>
                    <ProgressBar value={ms.length ? (d / ms.length) * 100 : 0} color="#4CC9F0" height="h-2" />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        <h4 className="ff-display m-0 mb-2 mt-6 flex items-center gap-2 text-[15px] uppercase tracking-[.06em] text-[#00F0FF]"><ListChecks size={16} />Faltam no mapa ({pending.length})</h4>
        {pending.length === 0
          ? <p className="m-0 rounded-xl border border-[#00F0FF]/40 bg-[#00F0FF]/10 p-3 font-semibold text-[#00F0FF]">Leonida 100% concluída. Lenda!</p>
          : <div className="thin-scroll grid max-h-56 gap-1 overflow-auto pr-1">
              {pending.slice(0, mostra).map(m => (
                <button key={m.id} onClick={() => onOpen(m.id)} className={cx('flex items-center gap-3 rounded-lg px-2 py-2 text-left text-sm hover:bg-white/5', FOCUS)}>
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: CATEGORY[m.category].color }} />
                  <span className="min-w-0 flex-1 truncate">{m.title}</span>
                  <span className="shrink-0 text-[13px] text-[#9A98BE]">{REGION[m.region].label}</span>
                </button>
              ))}
              {pending.length > mostra && (
                <button onClick={() => setMostra(n => n + 300)} className={cx(SMALL_BTN, 'mt-1 justify-self-start')} data-mostrar-mais>Mostrar mais ({pending.length - mostra} restantes)</button>
              )}
            </div>}
      </div>
    </Modal>
  );
}

declare global { interface Window { claude?: { use(name: string): Promise<unknown> } } }

export function SaveModal({ exportText, completedCount, onImport, onReset, onClose, toast, downloads, conta }: {
  exportText: string; completedCount: number; onImport(text: string): void; onReset(): void; onClose(): void; toast(msg: string): void; downloads: DownloadsApi | null; conta?: ContaResumo;
}) {
  const [importText, setImportText] = useState('');
  const [armed, setArmed] = useState(false);
  const exportRef = useRef<HTMLTextAreaElement>(null);
  const standalone = (() => { try { return window.top === window.self; } catch { return false; } })();
  useEffect(() => { if (!armed) return; const t = setTimeout(() => setArmed(false), 4000); return () => clearTimeout(t); }, [armed]);

  const copy = () => {
    const fallback = () => { exportRef.current?.focus(); exportRef.current?.select(); toast('Texto selecionado: use Ctrl+C ou ⌘C'); };
    try { navigator.clipboard.writeText(exportText).then(() => toast('Progresso copiado'), fallback); } catch { fallback(); }
  };
  const download = () => downloadText(downloads, `gta6-leonida-save-${new Date().toISOString().slice(0, 10)}.json`, exportText, toast);
  return (
    <Modal title="Progresso salvo (JSON)" onClose={onClose}>
      <section className="px-5 pb-4 pt-3">
        <ConviteConta conta={conta} className="mb-4" />
        <h4 className={MODAL_H4}>Exportar</h4>
        <p className="m-0 mb-2.5 text-sm text-[#C4C2E0]">Inclui achados, notas, marcadores pessoais e troféus. Use para levar tudo a outro navegador ou aparelho.</p>
        <textarea ref={exportRef} readOnly value={exportText} className={MODAL_TA} aria-label="Progresso em JSON" />
        <div className="mt-2.5 flex flex-wrap gap-2">
          <button className={MODAL_BTN} onClick={copy}><Copy size={17} />Copiar</button>
          {(downloads || standalone) && <button className={MODAL_BTN} onClick={download}><Download size={17} />Baixar .json</button>}
        </div>
      </section>
      <section className="border-t border-[#272B4D] px-5 py-4">
        <h4 className={MODAL_H4}>Importar</h4>
        <p className="m-0 mb-2.5 text-sm text-[#C4C2E0]">Cole o progresso exportado ou escolha o arquivo. Os achados atuais são substituídos; arquivos antigos (só achados) também funcionam.</p>
        <textarea value={importText} onChange={e => setImportText(e.target.value)} placeholder='{ "completed": ["vc-mis-001", "gr-vei-003"] }' className={MODAL_TA} aria-label="Progresso para importar" />
        <div className="mt-2.5 flex flex-wrap gap-2">
          <label className={cx(MODAL_BTN, 'relative cursor-pointer')}>
            <Upload size={17} />Escolher arquivo
            <input type="file" accept=".json,application/json" className="absolute inset-0 cursor-pointer opacity-0"
              onChange={e => { const f = e.target.files?.[0]; if (f) f.text().then(t => { setImportText(t); onImport(t); }, () => toast('Não foi possível ler o arquivo')); e.target.value = ''; }} />
          </label>
          <button className={MODAL_BTN} onClick={() => onImport(importText)}><FileJson size={17} />Importar</button>
        </div>
      </section>
      <section className="border-t border-[#272B4D] px-5 pb-5 pt-4">
        <h4 className={MODAL_H4}>Zerar progresso</h4>
        <p className="m-0 mb-2.5 text-sm text-[#C4C2E0]">Apaga achados e troféus marcados à mão. Notas e marcadores pessoais são mantidos.</p>
        <button onClick={() => { if (!armed) { setArmed(true); return; } setArmed(false); onReset(); }}
          className={cx('inline-flex h-11 items-center gap-2 rounded-xl px-4 font-semibold transition', FOCUS, armed ? 'bg-[#FF2A85] text-white' : 'border border-[#FF2A85]/45 bg-[#FF2A85]/10 text-[#FF7AB8]')}>
          <Trash2 size={17} />{armed ? `Confirmar: apagar ${completedCount} achados` : 'Zerar progresso'}
        </button>
      </section>
    </Modal>
  );
}

/* Relatórios de erro: o texto é copiado e o Instagram abre para mandar por mensagem.
   Para enviar direto a um servidor, defina REPORT_ENDPOINT (POST com JSON). */

export function ReportModal({ marker, onClose, toast }: { marker: MapMarker; onClose(): void; toast(msg: string): void }) {
  const [type, setType] = useState(REPORT_TYPES[0]);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const submit = () => {
    const body = JSON.stringify({ markerId: marker.id, titulo: marker.title, regiao: marker.region, coordenadas: marker.coordinates,
      tipo: type, descricao: text.trim(), criadoEm: new Date().toISOString() }, null, 2);
    if (REPORT_ENDPOINT) {
      setSending(true);
      fetch(REPORT_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body })
        .then(r => { if (!r.ok) throw new Error(String(r.status)); toast('Relatório enviado. Obrigado!'); onClose(); })
        .catch(() => toast('Não foi possível enviar agora. Tente de novo.'))
        .finally(() => setSending(false));
      return;
    }
    const texto = [`Problema no O Corre (mapa do GTA VI)`, `Ponto: ${marker.title} (${marker.id})`, `O que está errado: ${type}`, text.trim() ? `\n${text.trim()}` : ''].filter(Boolean).join('\n');
    void copiarTexto(texto).then(ok => {
      window.open(AUTOR.instagram, '_blank', 'noopener');
      toast(ok ? `Relatório copiado: cole na mensagem para o ${AUTOR.nome}` : 'Não deu para copiar: escreva o problema na mensagem');
      onClose();
    });
  };
  return (
    <Modal title="Reportar problema" onClose={onClose}>
      <form className="px-5 pb-5 pt-2" onSubmit={e => { e.preventDefault(); submit(); }}>
        <p className="m-0 text-sm text-[#C4C2E0]"><b className="text-[#F4F2FF]">{marker.title}</b> · {REGION[marker.region].label} · <span className="tabular-nums">[{marker.coordinates[0]}, {marker.coordinates[1]}]</span></p>
        <fieldset className="m-0 mt-4 border-0 p-0">
          <legend className="text-sm font-semibold">O que está errado?</legend>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {REPORT_TYPES.map(t => (
              <button type="button" key={t} aria-pressed={type === t} onClick={() => setType(t)}
                className={cx('h-9 rounded-full border px-3 text-sm font-medium transition', FOCUS, type === t ? 'border-[#FF7B00]/70 bg-[#FF7B00]/15 text-[#F4F2FF]' : 'border-[#272B4D] text-[#C4C2E0] hover:text-[#F4F2FF]')}>{t}</button>
            ))}
          </div>
        </fieldset>
        <label className="mt-4 block text-sm font-semibold">Detalhes
          <textarea value={text} onChange={e => setText(e.target.value)} rows={4} maxLength={1500} placeholder="Ex.: o pacote fica no telhado do prédio ao lado, não no silo."
            className={cx(FIELD, 'resize-y py-2.5')} />
        </label>
        {!REPORT_ENDPOINT && <p className="m-0 mt-2 text-[13px] text-[#9A98BE]">O texto é copiado e o Instagram do {AUTOR.nome} abre: é só colar na mensagem.</p>}
        <button type="submit" disabled={sending} className={cx(PRIMARY, 'mt-4 w-full')}><TriangleAlert size={18} />{REPORT_ENDPOINT ? (sending ? 'Enviando…' : 'Enviar relatório') : 'Copiar e abrir o Instagram'}</button>
      </form>
    </Modal>
  );
}

export function CustomMarkerModal({ marker, coordinates, onSave, onDelete, onClose }: {
  marker?: CustomMarker; coordinates: Coords; onSave(d: { title: string; note: string; color: string }): void; onDelete?(): void; onClose(): void;
}) {
  const [title, setTitle] = useState(marker?.title ?? '');
  const [note, setNote] = useState(marker?.note ?? '');
  const [color, setColor] = useState(marker?.color ?? CUSTOM_COLORS[0][0]);
  const [armed, setArmed] = useState(false);
  const titleRef = useRef<HTMLInputElement>(null);
  useEffect(() => { const t = setTimeout(() => titleRef.current?.focus(), 40); return () => clearTimeout(t); }, []);
  return (
    <Modal title={marker ? 'Meu marcador' : 'Novo marcador'} onClose={onClose}>
      <form className="px-5 pb-5 pt-2" onSubmit={e => { e.preventDefault(); onSave({ title: title.trim() || 'Sem nome', note: note.trim(), color }); }}>
        <p className="m-0 text-sm text-[#C4C2E0]">Visível só para você · posição <span className="tabular-nums">[{coordinates[0]}, {coordinates[1]}]</span></p>
        <label className="mt-4 block text-sm font-semibold">Nome
          <input ref={titleRef} value={title} maxLength={80} onChange={e => setTitle(e.target.value)} placeholder="Ex.: Esconderijo de armas" className={cx(FIELD, 'h-11')} />
        </label>
        <label className="mt-3 block text-sm font-semibold">Nota
          <textarea value={note} maxLength={2000} rows={3} onChange={e => setNote(e.target.value)} placeholder="O que tem aqui?" className={cx(FIELD, 'resize-y py-2.5')} />
        </label>
        <fieldset className="m-0 mt-3 border-0 p-0">
          <legend className="text-sm font-semibold">Cor</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {CUSTOM_COLORS.map(([c, name]) => (
              <button type="button" key={c} aria-label={name} aria-pressed={color === c} onClick={() => setColor(c)}
                className={cx('h-10 w-10 rounded-full border-2 transition', FOCUS, color === c ? 'scale-110 border-[#F4F2FF]' : 'border-transparent')} style={{ background: c }} />
            ))}
          </div>
        </fieldset>
        <div className="mt-5 flex flex-wrap gap-2">
          <button type="submit" className={cx(PRIMARY, 'flex-1')}><Check size={18} />{marker ? 'Salvar' : 'Criar marcador'}</button>
          {marker && onDelete && (
            <button type="button" onClick={() => { if (!armed) { setArmed(true); return; } onDelete(); }}
              className={cx('inline-flex h-11 items-center gap-2 rounded-xl px-4 font-semibold transition', FOCUS, armed ? 'bg-[#FF2A85] text-white' : 'border border-[#FF2A85]/45 bg-[#FF2A85]/10 text-[#FF7AB8]')}>
              <Trash2 size={17} />{armed ? 'Confirmar exclusão' : 'Excluir'}
            </button>
          )}
        </div>
      </form>
    </Modal>
  );
}

/** Campos da ficha no editor, agrupados como no painel. */
export function FichaEditor({ cat, valor, onChange }: { cat: CategoryId; valor: FichaRascunho; onChange(r: FichaRascunho): void }) {
  const grupos = FICHAS[cat] ?? [];
  const uid = useId();
  if (!grupos.length) return null;
  const set = (id: string, v: string | string[]) => onChange({ ...valor, [id]: v });
  const preenchidos = fichaCampos(cat).filter(c => { const v = valor[c.id]; return Array.isArray(v) ? v.length > 0 : !!v?.trim(); }).length;
  return (
    <fieldset className="m-0 mt-5 rounded-2xl border border-[#272B4D] p-0">
      <legend className="ml-3 px-1.5 text-sm font-semibold"><ListTree size={15} className="mr-1.5 inline align-[-2px] text-[#00F0FF]" />Ficha · {CATEGORY[cat].label} <span className="font-normal text-[#9A98BE]">({preenchidos} de {fichaCampos(cat).length})</span></legend>
      <p className="m-0 px-4 pt-1 text-[13px] text-[#9A98BE]">Preencha só o que você conferiu. Campo vazio não aparece para quem joga; vira “o que falta”.</p>
      {grupos.map(g => (
        <details key={g.id} open className="group border-t border-[#272B4D] first-of-type:border-t-0 [&:not(:first-of-type)]:mt-0">
          <summary className={cx('flex cursor-pointer list-none items-center gap-2 px-4 py-2.5 text-[14px] font-semibold text-[#00F0FF]', FOCUS)}>
            <g.icon size={15} />{g.label}<ChevronDown size={15} className="ml-auto text-[#9A98BE] transition group-open:rotate-180" />
          </summary>
          <div className="grid gap-x-3 px-4 pb-4 sm:grid-cols-2">
            {g.campos.map(c => {
              const id = `${uid}-${c.id}`, v = valor[c.id], txt = typeof v === 'string' ? v : '';
              const label = <span className="flex items-center justify-between gap-2">{c.label}{c.destaque && <span aria-hidden="true" className="text-[11px] font-normal text-[#FFB84D]" title="Aparece na faixa de destaques do painel">destaque</span>}</span>;
              if (c.tipo === 'multi') return (
                <div key={c.id} className="mt-3 sm:col-span-2">
                  <span className="block text-sm font-semibold">{label}</span>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {c.opcoes!.map(o => {
                      const arr = Array.isArray(v) ? v : [], on = arr.includes(o);
                      return <button type="button" key={o} aria-pressed={on} onClick={() => set(c.id, on ? arr.filter(x => x !== o) : [...arr, o])}
                        className={cx('h-9 rounded-full border px-3 text-sm font-medium', FOCUS, on ? 'border-[#4CC9F0]/70 bg-[#4CC9F0]/15 text-[#F4F2FF]' : 'border-[#272B4D] text-[#C4C2E0]')}>{o}</button>;
                    })}
                  </div>
                </div>
              );
              if (c.tipo === 'lista') return (
                <label key={c.id} htmlFor={id} className="mt-3 block text-sm font-semibold sm:col-span-2">{label}
                  <textarea id={id} rows={2} value={txt} onChange={e => set(c.id, e.target.value)} placeholder={c.dica ?? 'Um item por linha'} className={cx(FIELD, 'resize-y py-2')} />
                </label>
              );
              if (c.tipo === 'sim-nao' || c.tipo === 'opcao') return (
                <label key={c.id} htmlFor={id} className="mt-3 block text-sm font-semibold">{label}
                  <select id={id} value={txt} onChange={e => set(c.id, e.target.value)} className={SELECT} title={c.dica}>
                    <option value="">— não informado —</option>
                    {c.tipo === 'sim-nao' ? <><option value="sim">Sim</option><option value="nao">Não</option></> : c.opcoes!.map(o => <option key={o} value={o}>{o}</option>)}
                  </select>
                </label>
              );
              if (c.tipo === 'barra') {
                const n = numBR(txt), w = Number.isFinite(n) && txt ? clamp(n / (c.max ?? 10), 0, 1) * 100 : 0;
                return (
                  <label key={c.id} htmlFor={id} className="mt-3 block text-sm font-semibold">{label}
                    <span className="mt-1.5 flex items-center gap-2">
                      <input id={id} inputMode="decimal" value={txt} onChange={e => set(c.id, e.target.value)} placeholder={`0 a ${c.max ?? 10}`} className={cx(FIELD, 'mt-0 h-11 w-24 shrink-0 tabular-nums')} />
                      <span className="h-2 flex-1 overflow-hidden rounded-full bg-white/10"><span className="block h-full rounded-full sunset-bg" style={{ width: `${w}%` }} /></span>
                    </span>
                  </label>
                );
              }
              return (
                <label key={c.id} htmlFor={id} className="mt-3 block text-sm font-semibold">{label}
                  <span className="relative block">
                    {c.tipo === 'dinheiro' && <span aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 mt-[3px] -translate-y-1/2 text-[#9A98BE]">$</span>}
                    <input id={id} value={txt} onChange={e => set(c.id, e.target.value)} list={c.sugestoes ? `${id}-sug` : undefined}
                      inputMode={c.tipo === 'dinheiro' ? 'numeric' : c.tipo === 'numero' ? 'decimal' : undefined} maxLength={400}
                      placeholder={c.dica ?? (c.tipo === 'dinheiro' ? 'Ex.: 12500' : '')}
                      className={cx(FIELD, 'h-11', c.tipo === 'dinheiro' && 'pl-7 tabular-nums', c.unidade && 'pr-20')} />
                    {c.unidade && <span aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 mt-[3px] -translate-y-1/2 text-sm font-normal text-[#9A98BE]">{c.unidade}</span>}
                  </span>
                  {c.sugestoes && <datalist id={`${id}-sug`}>{c.sugestoes.map(o => <option key={o} value={o} />)}</datalist>}
                </label>
              );
            })}
          </div>
        </details>
      ))}
    </fieldset>
  );
}

/** Fotos do pin no editor: enviar (vira WebP e fica no navegador), por caminho/URL, legenda, crédito e ordem. */
export function FotosEditor({ midia, onChange, nomeBase, toast }: { midia: Midia[]; onChange(m: Midia[]): void; nomeBase: string; toast(m: string): void }) {
  const [url, setUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (i: number, patch: Partial<Midia>) => onChange(midia.map((m, k) => (k === i ? { ...m, ...patch } : m)));
  const move = (i: number, d: number) => { const a = [...midia], j = i + d; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; onChange(a); };
  const enviar = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    const novos: Midia[] = [];
    for (const file of [...files].slice(0, 12 - midia.length)) {
      try {
        const { blob, ext } = await prepararFoto(file);
        const path = `imagens/${slugify(nomeBase) || 'foto'}-${Math.random().toString(36).slice(2, 7)}.${ext}`;
        await saveLocalImage(path, blob);
        novos.push({ src: path });
      } catch { toast(`Não deu para usar ${file.name}`); }
    }
    setBusy(false);
    if (novos.length) onChange([...midia, ...novos]);
  };
  const addUrl = () => {
    const src = safeImageSrc(url);
    if (!src) { toast('Use um caminho como imagens/foto.webp ou um link https'); return; }
    onChange([...midia, { src }]); setUrl('');
  };
  return (
    <fieldset className="m-0 mt-5 rounded-2xl border border-[#272B4D] px-4 pb-4 pt-1">
      <legend className="px-1.5 text-sm font-semibold"><ImageIcon size={15} className="mr-1.5 inline align-[-2px] text-[#00F0FF]" />Fotos <span className="font-normal text-[#9A98BE]">({midia.length}/12 · a primeira é a capa)</span></legend>
      {midia.length > 0 && (
        <ul className="m-0 mt-1 grid list-none gap-2 p-0">
          {midia.map((f, i) => (
            <li key={f.src + i} className="grid grid-cols-[88px_minmax(0,1fr)_auto] items-start gap-2.5 rounded-xl border border-[#272B4D] bg-white/[.03] p-2">
              <span className="relative block h-[56px] w-[88px] overflow-hidden rounded-lg bg-[#070913]">
                <Foto m={f} alt="" className="h-full w-full object-cover" />
                {i === 0 && <span className="absolute left-1 top-1 rounded bg-black/70 px-1.5 text-[10px] font-bold uppercase text-white">capa</span>}
              </span>
              <span className="grid min-w-0 gap-1.5">
                <input value={f.legenda ?? ''} maxLength={160} onChange={e => set(i, { legenda: e.target.value })} placeholder="Legenda (ex.: vista de frente)" aria-label={`Legenda da foto ${i + 1}`} className={cx(FIELD, 'mt-0 h-9 text-sm')} />
                <input value={f.credito ?? ''} maxLength={120} onChange={e => set(i, { credito: e.target.value })} placeholder="Crédito (quem tirou a foto)" aria-label={`Crédito da foto ${i + 1}`} className={cx(FIELD, 'mt-0 h-9 text-sm')} />
                <small className="truncate text-[11px] text-[#9A98BE]" title={f.src}>{f.src}{LOCAL_IMG.has(f.src) ? ' · enviada neste navegador' : ''}</small>
              </span>
              <span className="flex flex-col gap-1">
                <button type="button" className={cx(ICON_BTN, 'h-8 w-8')} onClick={() => move(i, -1)} disabled={i === 0} aria-label="Subir foto"><ArrowUp size={15} /></button>
                <button type="button" className={cx(ICON_BTN, 'h-8 w-8')} onClick={() => move(i, 1)} disabled={i === midia.length - 1} aria-label="Descer foto"><ArrowDown size={15} /></button>
                <button type="button" className={cx(ICON_BTN, 'h-8 w-8 hover:text-[#FF7AB8]')} onClick={() => onChange(midia.filter((_, k) => k !== i))} aria-label="Remover foto"><Trash2 size={15} /></button>
              </span>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        <label className={cx(MODAL_BTN, 'relative cursor-pointer', (busy || midia.length >= 12) && 'pointer-events-none opacity-50')}>
          <ImagePlus size={17} />{busy ? 'Preparando…' : 'Enviar fotos'}
          <input type="file" accept="image/png,image/jpeg,image/webp" multiple className="absolute inset-0 cursor-pointer opacity-0" disabled={busy || midia.length >= 12}
            onChange={e => { enviar(e.target.files); e.target.value = ''; }} />
        </label>
        <span className="flex min-w-[220px] flex-1 gap-2">
          <input value={url} onChange={e => setUrl(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addUrl(); } }}
            placeholder="ou caminho/link: imagens/carro.webp" aria-label="Caminho ou link da foto" className={cx(FIELD, 'mt-0 h-11 text-sm')} />
          <button type="button" className={MODAL_BTN} onClick={addUrl} disabled={!url.trim() || midia.length >= 12}>Adicionar</button>
        </span>
      </div>
      <p className="m-0 mt-2 text-[12px] leading-relaxed text-[#9A98BE]">Use capturas suas do jogo ou fotos com permissão, e dê o crédito. As fotos enviadas são reduzidas (até 1600 px, WebP) e ficam neste navegador até você baixar o pacote em <b>Dados e mapa-base › Fotos</b>.</p>
    </fieldset>
  );
}

export function MarkerEditorModal({ marker, coordinates, defaultSub, onSave, onClose, toast, catalogo }: {
  marker?: MapMarker; coordinates: Coords; defaultSub: SubcategoryId; onSave(m: MapMarker): void; onClose(): void; toast(m: string): void; catalogo?: boolean;
}) {
  const r0 = marker?.requirements;
  const doCatalogo = !!catalogo || !!marker?.semLocal; // veículo do catálogo: sem posição, subcategoria nem região
  const [f, setF] = useState(() => ({
    id: marker?.id ?? '', title: marker?.title ?? '', sub: doCatalogo ? 'unico' : marker?.subcategory ?? defaultSub, estreia: marker?.estreia ?? 'novo',
    region: (marker?.region ?? regionAt(coordinates[0], coordinates[1])?.id ?? 'vice-city') as RegionId,
    x: String(marker?.coordinates[0] ?? coordinates[0]), y: String(marker?.coordinates[1] ?? coordinates[1]),
    description: marker?.description ?? '', steps: (marker?.howToSteps ?? []).join('\n'),
    character: (r0?.character ?? 'ambos') as Character, from: r0?.timeWindow?.from ?? '', to: r0?.timeWindow?.to ?? '',
    weather: new Set<Weather>(r0?.weather ?? []), prerequisite: r0?.prerequisite ?? '', notes: r0?.notes ?? '',
    rewards: (marker?.rewards ?? []).map(w => (w.type === 'item' ? w.label : `${REWARD_LABEL[w.type]}: ${w.label}`)).join('\n'),
    status: (marker?.status ?? 'nao-verificado') as MapMarker['status'],
    collection: marker?.collection ?? '',
    ficha: fichaParaRascunho(doCatalogo ? 'veiculos' : marker?.category ?? SUB[defaultSub]?.category ?? '', marker?.ficha), midia: marker?.midia ?? [] as Midia[],
    fonte: marker?.fonte ?? '',
  }));
  const [error, setError] = useState('');
  const titleRef = useRef<HTMLInputElement>(null);
  useEffect(() => { const t = setTimeout(() => titleRef.current?.focus(), 40); return () => clearTimeout(t); }, []);
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF(prev => ({ ...prev, [k]: v }));
  const catId = SUB[f.sub]?.category;
  const submit = () => {
    const title = f.title.trim(), x = Number(f.x), y = Number(f.y);
    if (!title) { setError('Dê um título à marcação.'); return; }
    if (!doCatalogo && (!Number.isFinite(x) || !Number.isFinite(y))) { setError('Coordenadas inválidas.'); return; }
    let id = marker?.id ?? (doCatalogo ? 'v-' + (slugify(f.id.replace(/^v-/, '')) || slugify(title) || 'veiculo') : slugify(f.id) || slugify(title) || 'ponto');
    if (!marker) { const base = id; let n = 2; while (MARKER[id] || VEICULO[id]) id = `${base}-${n++}`; }
    if (doCatalogo && !(typeof f.ficha.classe === 'string' && f.ficha.classe.trim())) { setError('Escolha a classe do veículo (na ficha).'); return; }
    const rewards = f.rewards.split('\n').map(l => l.trim()).filter(Boolean).map((l): Reward => {
      const m = /^(dinheiro|veiculo|veículo|item|desbloqueio|conquista)\s*:\s*(.+)$/i.exec(l);
      return m ? { type: norm(m[1]) as Reward['type'], label: m[2].trim() } : { type: 'item', label: l };
    });
    const requirements: Requirements = {
      character: f.character,
      ...(f.from && f.to ? { timeWindow: { from: f.from, to: f.to } } : {}),
      ...(f.weather.size ? { weather: [...f.weather] } : {}),
      ...(f.prerequisite.trim() ? { prerequisite: f.prerequisite.trim() } : {}),
      ...(f.notes.trim() ? { notes: f.notes.trim() } : {}),
    };
    const cat = doCatalogo ? 'veiculos' : SUB[f.sub].category, ficha = rascunhoParaFicha(cat, f.ficha);
    // campos fora do modelo (vindos de um JSON importado) ficam, se a categoria não mudou
    if (marker?.ficha && marker.category === cat) for (const [k, v] of Object.entries(marker.ficha)) if (!fichaCampos(cat).some(c => c.id === k)) ficha[k] = v;
    const midia = f.midia.map(m => ({ src: m.src, ...(m.legenda?.trim() ? { legenda: m.legenda.trim() } : {}), ...(m.credito?.trim() ? { credito: m.credito.trim() } : {}) }));
    if (doCatalogo) {
      onSave({
        id, title, region: 'vice-city', category: 'veiculos', subcategory: CLASSE_SUB(classeIndex(ficha.classe)), coordinates: [0, 0],
        description: f.description.trim(), howToSteps: f.steps.split('\n').map(s => s.trim()).filter(Boolean), requirements, rewards, status: f.status,
        ...(midia.length ? { midia } : {}), ficha, ...(f.fonte.trim() ? { fonte: f.fonte.trim().slice(0, 300) } : {}),
        atualizadoEm: hoje(), semLocal: true, estreia: f.estreia === 'retorno' ? 'retorno' : 'novo',
      });
      return;
    }
    onSave({
      id, title, region: f.region, category: cat, subcategory: f.sub, coordinates: [Math.round(x), Math.round(y)],
      description: f.description.trim(), howToSteps: f.steps.split('\n').map(s => s.trim()).filter(Boolean), requirements, rewards, status: f.status,
      ...(f.collection.trim() ? { collection: f.collection.trim() } : {}),
      ...(marker?.tags ? { tags: marker.tags } : {}),
      ...(midia.length ? { midia } : {}),
      ...(Object.keys(ficha).length ? { ficha } : {}),
      ...(f.fonte.trim() ? { fonte: f.fonte.trim().slice(0, 300) } : {}),
      atualizadoEm: hoje(),
    });
  };
  const L = 'mt-3 block text-sm font-semibold';
  return (
    <Modal title={doCatalogo ? (marker ? 'Editar veículo' : 'Novo veículo') : marker ? 'Editar marcação' : 'Nova marcação'} onClose={onClose} wide>
      <form className="px-5 pb-5 pt-2" onSubmit={e => { e.preventDefault(); submit(); }}>
        <p className="m-0 text-sm text-[#C4C2E0]">{marker ? <>ID <code className="text-[#F4F2FF]">{marker.id}</code> (fixo: é a chave do progresso dos jogadores)</> : 'Fica na sua cópia de trabalho até você exportar o JSON.'}{doCatalogo && ' Veículo do catálogo: sem local fixo no mapa.'}</p>
        <div className="grid gap-x-3 sm:grid-cols-2">
          <label className={L}>Título
            <input ref={titleRef} value={f.title} maxLength={120} onChange={e => set('title', e.target.value)} placeholder="Ex.: Joalheria da Ocean Drive" className={cx(FIELD, 'h-11')} />
          </label>
          {!marker && (
            <label className={L}>ID (opcional)
              <input value={f.id} maxLength={60} onChange={e => set('id', e.target.value)} placeholder={slugify(f.title) || 'gerado a partir do título'} className={cx(FIELD, 'h-11')} />
            </label>
          )}
          {doCatalogo ? (
            <label className={L}>Estreia
              <select value={f.estreia} onChange={e => set('estreia', e.target.value as 'novo' | 'retorno')} className={SELECT}>
                <option value="novo">Novo no GTA VI</option><option value="retorno">Volta da série</option>
              </select>
            </label>
          ) : <>
            <label className={L}>Subcategoria
              <select value={f.sub} onChange={e => set('sub', e.target.value)} className={SELECT}>
                {CATEGORIES.map(c => <optgroup key={c.id} label={c.label}>{c.subs.map(s => <option key={s.id} value={s.id}>{s.label}</option>)}</optgroup>)}
              </select>
            </label>
            <label className={L}>Região
              <select value={f.region} onChange={e => set('region', e.target.value as RegionId)} className={SELECT}>
                {REGIONS.map(r => <option key={r.id} value={r.id}>{r.label}</option>)}
              </select>
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className={L}>X<input inputMode="numeric" value={f.x} onChange={e => set('x', e.target.value)} className={cx(FIELD, 'h-11 tabular-nums')} /></label>
              <label className={L}>Y<input inputMode="numeric" value={f.y} onChange={e => set('y', e.target.value)} className={cx(FIELD, 'h-11 tabular-nums')} /></label>
            </div>
          </>}
          <label className={L}>Situação
            <select value={f.status} onChange={e => set('status', e.target.value as MapMarker['status'])} className={SELECT}>
              <option value="nao-verificado">Não verificado</option><option value="verificado">Verificado</option><option value="exemplo">Exemplo</option>
            </select>
          </label>
          {!doCatalogo && (
            <label className={L}>Coleção / série (opcional)
              <input value={f.collection} maxLength={80} onChange={e => set('collection', e.target.value)} placeholder="Ex.: Tubarões da Baía" className={cx(FIELD, 'h-11')} />
            </label>
          )}
        </div>
        <label className={L}>Descrição
          <textarea value={f.description} rows={3} maxLength={2000} onChange={e => set('description', e.target.value)} className={cx(FIELD, 'resize-y py-2.5')} />
        </label>
        <label className={L}>Passo a passo <span className="font-normal text-[#9A98BE]">(um passo por linha)</span>
          <textarea value={f.steps} rows={4} onChange={e => set('steps', e.target.value)} className={cx(FIELD, 'resize-y py-2.5')} />
        </label>
        <FotosEditor midia={f.midia} onChange={v => set('midia', v)} nomeBase={f.id || f.title} toast={toast} />
        {(doCatalogo || catId) && <FichaEditor cat={doCatalogo ? 'veiculos' : catId!} valor={f.ficha} onChange={v => set('ficha', v)} />}
        <div className="grid gap-x-3 sm:grid-cols-3">
          <label className={L}>Personagem
            <select value={f.character} onChange={e => set('character', e.target.value as Character)} className={SELECT}>
              {(Object.keys(CHARACTER_LABEL) as Character[]).map(c => <option key={c} value={c}>{CHARACTER_LABEL[c]}</option>)}
            </select>
          </label>
          <label className={L}>Horário de<input type="time" value={f.from} onChange={e => set('from', e.target.value)} className={cx(FIELD, 'h-11')} /></label>
          <label className={L}>até<input type="time" value={f.to} onChange={e => set('to', e.target.value)} className={cx(FIELD, 'h-11')} /></label>
        </div>
        <fieldset className="m-0 mt-3 border-0 p-0">
          <legend className="text-sm font-semibold">Clima <span className="font-normal text-[#9A98BE]">(nenhum = qualquer clima)</span></legend>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {(Object.keys(WEATHER_LABEL) as Weather[]).map(w => {
              const on = f.weather.has(w);
              return (
                <button type="button" key={w} aria-pressed={on} onClick={() => { const n = new Set(f.weather); if (on) n.delete(w); else n.add(w); set('weather', n); }}
                  className={cx('h-9 rounded-full border px-3 text-sm font-medium', FOCUS, on ? 'border-[#4CC9F0]/70 bg-[#4CC9F0]/15 text-[#F4F2FF]' : 'border-[#272B4D] text-[#C4C2E0]')}>{WEATHER_LABEL[w]}</button>
              );
            })}
          </div>
        </fieldset>
        <div className="grid gap-x-3 sm:grid-cols-2">
          <label className={L}>Pré-requisito<input value={f.prerequisite} maxLength={200} onChange={e => set('prerequisite', e.target.value)} className={cx(FIELD, 'h-11')} /></label>
          <label className={L}>Observação<input value={f.notes} maxLength={300} onChange={e => set('notes', e.target.value)} className={cx(FIELD, 'h-11')} /></label>
        </div>
        <label className={L}>Recompensas <span className="font-normal text-[#9A98BE]">(uma por linha; prefixos opcionais: dinheiro:, veiculo:, desbloqueio:, conquista:)</span>
          <textarea value={f.rewards} rows={2} onChange={e => set('rewards', e.target.value)} placeholder={'dinheiro: $ 5.000\nColete leve'} className={cx(FIELD, 'resize-y py-2.5')} />
        </label>
        <label className={L}>Fonte da informação <span className="font-normal text-[#9A98BE]">(aparece no painel)</span>
          <input value={f.fonte} maxLength={300} onChange={e => set('fonte', e.target.value)} placeholder="Ex.: conferido no jogo (PS5)" className={cx(FIELD, 'h-11')} />
        </label>
        {error && <p role="alert" className="m-0 mt-3 text-sm font-semibold text-[#FF7AB8]">{error}</p>}
        <div className="sticky bottom-0 -mx-5 mt-5 flex gap-2 border-t border-[#272B4D] bg-[#12142B] px-5 pb-1 pt-3">
          <button type="submit" className={cx(PRIMARY, 'flex-1')}><Check size={18} />{marker ? 'Salvar alterações' : doCatalogo ? 'Adicionar veículo' : 'Criar marcação'}</button>
          <button type="button" onClick={onClose} className={MODAL_BTN}>Cancelar</button>
        </div>
      </form>
    </Modal>
  );
}

/* ---------- 7.7c Modo editor: dados (JSON) e imagem do mapa-base ---------- */
export function DatasetModal({ count, baseImage, downloads, toast, getExport, onImport, onRestore, onImage, onRemoveImage, onClose, veiculos }: {
  veiculos: { count: number; getExport(): string; onImport(t: string): void; onRestore(): void };
  count: number; baseImage: BaseImage | null; downloads: DownloadsApi | null; toast(m: string): void; getExport(): string;
  onImport(text: string): void; onRestore(): void; onImage(f: File): void; onRemoveImage(): void; onClose(): void;
}) {
  const [text, setText] = useState('');
  const [armed, setArmed] = useState(false);
  useEffect(() => { if (!armed) return; const t = setTimeout(() => setArmed(false), 4000); return () => clearTimeout(t); }, [armed]);
  const source = { editor: 'cópia de trabalho do editor (neste navegador)', arquivo: 'arquivo publicado data/markers.json', exemplos: 'exemplos embutidos' }[DATASET_SOURCE];
  const copy = () => { try { navigator.clipboard.writeText(getExport()).then(() => toast('JSON copiado'), () => toast('Não foi possível copiar')); } catch { toast('Não foi possível copiar'); } };
  return (
    <Modal title="Dados e mapa-base" onClose={onClose}>
      <section className="px-5 pb-4 pt-3">
        <h4 className={MODAL_H4}>Marcações</h4>
        <p className="m-0 mb-2.5 text-sm text-[#C4C2E0]"><b className="text-[#F4F2FF]">{count}</b> marcações próprias · fonte: {source}. Exporte e publique como <code>data/markers.json</code> para todos verem. Os pontos das bases abertas não entram no arquivo: eles se atualizam sozinhos.</p>
        <div className="flex flex-wrap gap-2">
          <button className={MODAL_BTN} onClick={() => downloadText(downloads, 'markers.json', getExport(), toast)}><Download size={17} />Baixar markers.json</button>
          <button className={MODAL_BTN} onClick={copy}><Copy size={17} />Copiar JSON</button>
        </div>
      </section>
      <section className="border-t border-[#272B4D] px-5 py-4">
        <h4 className={MODAL_H4}>Importar marcações</h4>
        <p className="m-0 mb-2.5 text-sm text-[#C4C2E0]">Substitui a cópia de trabalho. Aceita o arquivo completo ou só a lista de marcações; itens inválidos são ignorados.</p>
        <textarea value={text} onChange={e => setText(e.target.value)} placeholder='{ "marcadores": [ ... ] }' className={MODAL_TA} aria-label="JSON de marcações para importar" />
        <div className="mt-2.5 flex flex-wrap gap-2">
          <label className={cx(MODAL_BTN, 'relative cursor-pointer')}>
            <Upload size={17} />Escolher arquivo
            <input type="file" accept=".json,application/json" className="absolute inset-0 cursor-pointer opacity-0"
              onChange={e => { const fl = e.target.files?.[0]; if (fl) fl.text().then(onImport, () => toast('Não foi possível ler o arquivo')); e.target.value = ''; }} />
          </label>
          <button className={MODAL_BTN} disabled={!text.trim()} onClick={() => onImport(text)}><FileJson size={17} />Importar</button>
        </div>
      </section>
      <section className="border-t border-[#272B4D] px-5 py-4">
        <h4 className={MODAL_H4}>Bases abertas</h4>
        <p className="m-0 mb-2.5 text-sm text-[#C4C2E0]">Os pontos chegam sozinhos destas bases (licenças abertas, com crédito). Pontos repetidos entre elas viram um só. Ponto que você editar vira seu; ponto que você excluir fica escondido.</p>
        <ul className="m-0 grid list-none gap-1.5 p-0 text-sm">
          {FONTES.map(f => (
            <li key={f.id} className="flex flex-wrap items-baseline justify-between gap-x-3 rounded-lg border border-[#272B4D] px-3 py-2">
              <span><a className="font-semibold underline underline-offset-2 hover:text-[#00F0FF]" href={f.url} target="_blank" rel="noopener">{f.nome}</a> <span className="text-[#9A98BE]">· {f.licenca}</span></span>
              <span className="tabular-nums text-[#C4C2E0]">{f.total} pontos · {f.origem === 'embutida' ? 'embutida no site' : f.origem === 'arquivo' ? `arquivo do site${f.geradoEm ? ` (${f.geradoEm.slice(0, 10)})` : ''}` : 'baixada agora da fonte'}</span>
            </li>
          ))}
        </ul>
        <p className="m-0 mt-2 text-[13px] text-[#9A98BE]">Na última montagem: {MESCLA.adicionados} pontos novos e {MESCLA.juntados} juntados com outros iguais.{OCULTOS.size ? ` ${OCULTOS.size} escondidos pelo editor.` : ''}</p>
        <p className="m-0 mt-1 text-[13px] text-[#9A98BE]">Os bairros dos pins e as ruas da rota de coleta também vêm do Open GTA 6 Map (CC BY 4.0), refeitos pelo robô todo dia.</p>
      </section>
      <section className="border-t border-[#272B4D] px-5 py-4">
        <h4 className={MODAL_H4}>Catálogo de veículos</h4>
        <p className="m-0 mb-2.5 text-sm text-[#C4C2E0]">
          <b className="text-[#F4F2FF]">{veiculos.count}</b> veículos · fonte: {{ editor: 'cópia de trabalho do editor', arquivo: 'arquivo publicado data/veiculos.json', base: 'lista base (GTA Wiki)' }[VEIC_SOURCE]}.
          {' '}Publique como <code>data/veiculos.json</code>. A lista de nomes e classes vem do GTA Wiki sob CC BY-NC-SA 3.0; o arquivo segue a mesma licença.
        </p>
        <div className="flex flex-wrap gap-2">
          <button className={MODAL_BTN} onClick={() => downloadText(downloads, 'veiculos.json', veiculos.getExport(), toast)}><Download size={17} />Baixar veiculos.json</button>
          <label className={cx(MODAL_BTN, 'relative cursor-pointer')}>
            <Upload size={17} />Importar veiculos.json
            <input type="file" accept=".json,application/json" className="absolute inset-0 cursor-pointer opacity-0"
              onChange={e => { const fl = e.target.files?.[0]; if (fl) fl.text().then(veiculos.onImport, () => toast('Não foi possível ler o arquivo')); e.target.value = ''; }} />
          </label>
          {VEIC_SOURCE === 'editor' && <button className={MODAL_BTN} onClick={veiculos.onRestore}><RotateCcw size={17} />Descartar edições do catálogo</button>}
        </div>
      </section>
      <FotosLocaisSection toast={toast} />
      <section className="border-t border-[#272B4D] px-5 py-4">
        <h4 className={MODAL_H4}>Imagem do mapa-base</h4>
        <p className="m-0 mb-2.5 text-sm text-[#C4C2E0]">
          {!baseImage || baseImage.origem === 'oficial' ? 'Usando o mapa oficial de Leonida (Rockstar Games).' : <>Usando uma imagem {baseImage.origem === 'navegador' ? 'enviada neste navegador' : 'definida no arquivo publicado'} · coordenadas {baseImage.w} × {baseImage.h}.</>}
          {' '}Use só imagens que você tem direito de usar. Até ~8000 px de largura fica fluido.
        </p>
        <div className="flex flex-wrap gap-2">
          <label className={cx(MODAL_BTN, 'relative cursor-pointer')}>
            <ImageUp size={17} />Enviar imagem
            <input type="file" accept="image/png,image/jpeg,image/webp" className="absolute inset-0 cursor-pointer opacity-0"
              onChange={e => { const fl = e.target.files?.[0]; if (fl) onImage(fl); e.target.value = ''; }} />
          </label>
          {baseImage && baseImage.origem !== 'oficial' && <button className={MODAL_BTN} onClick={onRemoveImage}><MapIcon size={17} />Voltar ao mapa oficial</button>}
        </div>
        <p className="m-0 mt-2 text-[13px] leading-relaxed text-[#9A98BE]">A largura vira 1000 unidades e a altura segue a proporção. Para publicar, coloque o arquivo em <code>public/mapa/</code>; o caminho já vai no campo “mapa” do JSON exportado.</p>
      </section>
      <section className="border-t border-[#272B4D] px-5 pb-5 pt-4">
        <h4 className={MODAL_H4}>Restaurar originais</h4>
        <p className="m-0 mb-2.5 text-sm text-[#C4C2E0]">Descarta a cópia de trabalho e volta aos dados publicados (ou aos exemplos). Exporte antes se quiser guardar.</p>
        <button onClick={() => { if (!armed) { setArmed(true); return; } setArmed(false); onRestore(); }}
          className={cx('inline-flex h-11 items-center gap-2 rounded-xl px-4 font-semibold transition', FOCUS, armed ? 'bg-[#FF2A85] text-white' : 'border border-[#FF2A85]/45 bg-[#FF2A85]/10 text-[#FF7AB8]')}>
          <RotateCcw size={17} />{armed ? 'Confirmar: descartar edições' : 'Restaurar originais'}
        </button>
      </section>
    </Modal>
  );
}

export function InstalarIphoneModal({ onClose }: { onClose(): void }) {
  return (
    <Modal title="Instalar no iPhone" onClose={onClose}>
      <div className="px-5 pb-5 pt-2 text-[15px] text-[#C4C2E0]" data-instalar-iphone>
        <p className="m-0">No iPhone e no iPad, o app entra pela tela de início, no Safari:</p>
        <ol className="m-0 mt-3 grid list-decimal gap-2 pl-5">
          <li>Toque em <b className="text-[#F4F2FF]">Compartilhar</b> (o quadrado com a seta para cima, na barra do Safari).</li>
          <li>Role e toque em <b className="text-[#F4F2FF]">Adicionar à Tela de Início</b>.</li>
          <li>Toque em <b className="text-[#F4F2FF]">Adicionar</b>. O ícone do O Corre aparece junto dos seus apps e abre em tela cheia.</li>
        </ol>
        <p className="m-0 mt-3 text-[13.5px] text-[#9A98BE]">Depois da primeira visita, o mapa também abre sem internet, com o que já foi carregado.</p>
      </div>
    </Modal>
  );
}

export function PixModal({ onClose, toast }: { onClose(): void; toast(m: string): void }) {
  const copiar = (t: string, ok: string) => { void copiarTexto(t).then(r => toast(r ? ok : 'Não deu para copiar: selecione o texto e copie')); };
  return (
    <Modal title="Apoie com um Pix" onClose={onClose}>
      <div className="grid justify-items-center gap-3 px-5 pb-5 pt-2 text-center" data-pix>
        <p className="m-0 text-[15px] text-[#C4C2E0]">O Corre é grátis e feito por {AUTOR.nome}. Se quiser ajudar este e outros projetos, qualquer valor faz diferença.</p>
        {PIX_QR && (
          <svg viewBox={`0 0 ${PIX_QR.lado} ${PIX_QR.lado}`} role="img" aria-label="QR Code do Pix" data-pix-qr shapeRendering="crispEdges"
            className="h-[min(264px,64vw)] w-[min(264px,64vw)] rounded-2xl bg-white">
            <rect width={PIX_QR.lado} height={PIX_QR.lado} fill="#fff" /><path d={PIX_QR.caminho} fill="#0B0D1C" />
          </svg>
        )}
        <p className="m-0 text-[13.5px] text-[#9A98BE]">No app do banco: <b className="text-[#C4C2E0]">Pix › Ler QR Code</b>. Você escolhe o valor, e o app mostra o nome de quem recebe antes de confirmar.</p>
        <div className="w-full rounded-xl border border-[#272B4D] bg-white/[.03] px-3 py-2 text-left">
          <small className="block text-[12px] font-bold uppercase tracking-[.08em] text-[#9A98BE]">Chave Pix aleatória</small>
          <code className="block select-all break-all text-[14px] text-[#F4F2FF]" data-pix-chave>{PIX_APOIO}</code>
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          <button onClick={() => copiar(PIX_APOIO, 'Chave Pix copiada: cole no app do banco, em Pagar com Pix. Valeu!')} className={SMALL_BTN} data-copiar-chave><Copy size={13} />Copiar chave</button>
          <button onClick={() => copiar(PIX_COPIA_E_COLA, 'Pix copia e cola copiado: cole no app do banco, em Pix Copia e Cola. Valeu!')} className={SMALL_BTN} data-copiar-brcode><Copy size={13} />Copiar Pix copia e cola</button>
        </div>
        <p className="m-0 text-[12.5px] text-[#9A98BE]">Doar é opcional e não muda nada no que dá para usar no mapa.</p>
      </div>
    </Modal>
  );
}

/** Nome curto de uma subcategoria no resumo dos dados (missões, troféus e veículos não são camadas do mapa). */
const nomeMudanca = (sub: string, n: number) =>
  sub === 'missao' ? (n > 1 ? 'missões' : 'missão') : sub === 'trofeu' ? (n > 1 ? 'troféus' : 'troféu') : sub === 'veiculo' ? (n > 1 ? 'veículos' : 'veículo')
    : (SUB[sub as SubcategoryId]?.label ?? sub);
/** Pin ou veículo que dá para abrir a partir do id do resumo (os do gtadb podem ter virado "-roubo"). */
const abrivel = (id: string) => MARKER[id] ?? MARKER[`${id}-roubo`] ?? VEICULO[id] ?? null;

/** "O que mudou nos dados" (3.19): o robô confere as bases todo dia; aqui ficam os últimos dias em que algo mudou. */
function MudancasDados({ dados, onAbrir }: { dados: Mudancas; onAbrir?: (id: string) => void }) {
  const dias = dados.dias.slice(0, 14);
  return (
    <details open className="mt-4 rounded-xl border border-[#4CC9F0]/30 bg-[#4CC9F0]/[.05] px-3.5 py-2.5" data-mudancas>
      <summary className="cursor-pointer list-none font-bold text-[#7FE3F7] marker:hidden [&::-webkit-details-marker]:hidden">
        <span className="flex items-center gap-2"><RefreshCw size={15} />Dados do mapa: o que mudou nos últimos dias<ChevronDown size={15} className="ml-auto" /></span>
      </summary>
      <p className="m-0 mt-1.5 text-[13px] text-[#9A98BE]">O robô confere as bases abertas todo dia{dados.desde ? ` (desde ${diaCurto(dados.desde)})` : ''} e conta o que entrou e o que saiu. Toque num item para abrir no mapa.</p>
      <ul className="m-0 mt-2 grid list-none gap-2 p-0">
        {dias.map(d => {
          const ent = pinsNa(d.entraram), sai = pinsNa(d.sairam);
          const extras = Object.entries(d.entraram).filter(([k]) => ['missao', 'trofeu', 'veiculo'].includes(k));
          const porSub = Object.entries(d.entraram).filter(([k]) => !['missao', 'trofeu', 'veiculo'].includes(k)).sort((a, b) => b[1] - a[1]);
          return (
            <li key={d.dia} className="rounded-lg border border-white/10 bg-white/[.03] px-3 py-2" data-mudanca-dia={d.dia}>
              <p className="m-0 text-[14px] text-[#F4F2FF]">
                <b>{diaCurto(d.dia)}</b>
                {ent > 0 && <> · <span className="font-semibold text-[#7CFFB2]">+{ent} {ent > 1 ? 'pontos' : 'ponto'}</span></>}
                {sai > 0 && <> · <span className="text-[#FFB0C8]">{sai} {sai > 1 ? 'saíram' : 'saiu'}</span></>}
                {extras.map(([k, n]) => <span key={k}> · +{n} {nomeMudanca(k, n)}</span>)}
              </p>
              {porSub.length > 0 && <p className="m-0 mt-0.5 text-[12.5px] text-[#9A98BE]">{porSub.slice(0, 6).map(([k, n]) => `${n} ${nomeMudanca(k, n)}`).join(' · ')}{porSub.length > 6 ? ` · e mais ${porSub.length - 6} tipos` : ''}</p>}
              {d.novos.length > 0 && (
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {d.novos.slice(0, 8).map(x => {
                    const m = abrivel(x.id);
                    return m && onAbrir
                      ? <button key={x.id} onClick={() => onAbrir(m.id)} className={cx(SMALL_BTN, 'h-auto min-h-8 py-1 text-left')} data-mudanca-item={m.id}>{m.title}</button>
                      : <span key={x.id} className="rounded-lg border border-white/10 px-2 py-1 text-[12.5px] text-[#C4C2E0]">{x.titulo}</span>;
                  })}
                  {d.novos.length > 8 && <span className="self-center text-[12.5px] text-[#9A98BE]">e mais {ent + extras.reduce((a, [, n]) => a + n, 0) - 8}</span>}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </details>
  );
}

export function NovidadesModal({ onClose, onAbrir }: { onClose(): void; onAbrir?: (id: string) => void }) {
  const [lista, setLista] = useState<Novidade[] | 'erro' | null>(null);
  const [mudancas, setMudancas] = useState<Mudancas | null>(null);
  useEffect(() => {
    let vivo = true;
    fetch('data/novidades.json', { cache: 'no-cache' }).then(r => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then(j => { if (vivo) setLista(novidadesValidas(j) ?? 'erro'); }, () => { if (vivo) setLista('erro'); });
    // o resumo dos dados é opcional: sem o arquivo (ou com ele vazio), a parte só não aparece
    fetch('data/mudancas.json', { cache: 'no-cache' }).then(r => (r.ok ? r.json() : null))
      .then(j => { const m = mudancasValidas(j); if (vivo && m?.dias.length) setMudancas(m); }, () => { /* sem resumo */ });
    return () => { vivo = false; };
  }, []);
  return (
    <Modal title="O que mudou no site" onClose={onClose} wide>
      <div className="px-5 pb-5 pt-2" data-novidades>
        <p className="m-0 text-[15px] text-[#C4C2E0]">Você está na versão <b className="text-[#FFB84D]">{VERSAO}</b> ({VERSAO_TITULO}). Cada versão inclui tudo o que veio antes.</p>
        {mudancas && <MudancasDados dados={mudancas} onAbrir={onAbrir ? id => { onClose(); onAbrir(id); } : undefined} />}
        {lista === null ? <p className="m-0 mt-4 text-sm text-[#9A98BE]">Carregando as versões…</p>
          : lista === 'erro' || !lista.length ? (
            <p className="m-0 mt-4 rounded-xl border border-white/10 bg-white/[.03] p-3 text-sm text-[#C4C2E0]">Não deu para carregar a lista agora. Ela também fica em <a href="guia/novidades/" className="text-[#7FE3F7] underline">guia/novidades</a>.</p>
          ) : (
            <div className="mt-4 grid grid-cols-1 gap-2">
              {lista.map((v, i) => (
                <details key={v.versao} open={i === 0} className="group min-w-0 rounded-xl border border-[#272B4D] bg-white/[.03] px-3.5 py-2.5" data-versao-lista={v.versao}>
                  <summary className="cursor-pointer list-none marker:hidden [&::-webkit-details-marker]:hidden">
                    <span className="flex items-center gap-3">
                      <span className={cx('ff-display shrink-0 rounded-lg px-2 py-0.5 text-[17px] leading-tight', v.versao === VERSAO ? 'sunset-bg text-white' : 'bg-white/[.07] text-[#F4F2FF]')}>{v.versao}</span>
                      <span className="min-w-0 flex-1"><b className="block truncate">{v.titulo || 'Ajustes'}</b><small className="block text-[12.5px] text-[#9A98BE]">{v.data}{v.versao === VERSAO ? ' · a que você está usando' : ''}</small></span>
                      <ChevronDown size={16} className="shrink-0 text-[#9A98BE] transition-transform group-open:rotate-180" />
                    </span>
                  </summary>
                  {v.nota && <p className="m-0 mt-2 text-[13px] text-[#9A98BE]"><TextoMd t={v.nota} /></p>}
                  <ul className="m-0 mt-2 grid list-disc gap-1.5 pl-5 text-[14.5px] leading-snug text-[#C4C2E0] marker:text-[#FF2A85]">
                    {v.itens.map((it, k) => (
                      <li key={k}><TextoMd t={it.t} />
                        {it.sub?.length ? <ul className="m-0 mt-1 grid list-[circle] gap-1 pl-4 text-[14px]">{it.sub.map((x, n) => <li key={n}><TextoMd t={x} /></li>)}</ul> : null}
                      </li>
                    ))}
                  </ul>
                </details>
              ))}
            </div>
          )}
        <a href="guia/novidades/" className={cx(SMALL_BTN, 'mt-4')}><ExternalLink size={13} />Abrir como página</a>
      </div>
    </Modal>
  );
}

export function HelpModal({ onClose, onNovidades, onPix, onQr, onInstalar, onTour }: { onClose(): void; onNovidades(): void; onPix(): void; onQr(): void; onInstalar?: () => void; onTour?: () => void }) {
  const KEYS: [string, string][] = [
    ['/', 'Buscar'], ['Esc', 'Fechar painel ou janela, cancelar marcador'], ['?', 'Abrir esta ajuda'], ['N', 'Com uma ficha aberta: ir para o próximo que falta da mesma camada'],
    ['Duplo clique', 'Aproximar no ponto'], ['Roda do mouse', 'Zoom'], ['Arrastar', 'Mover o mapa'], ['Pinça', 'Zoom no celular'],
  ];
  const FAQ: [string, string][] = [
    ['Primeira vez aqui. Por onde começo?', 'Toque em “Como usar o mapa: passo a passo”, no alto desta janela: em um minuto ele mostra cada parte da tela. Depois, o caminho mais rápido é o painel Camadas (no computador, à esquerda; no celular, os chips embaixo da busca): ligue “Importantes”, uma família inteira ou só um tipo, como Cofres ou Cartas. Ou use a busca.'],
    ['Onde meu progresso fica salvo?', 'Neste navegador, automaticamente. Para não perder e ter em qualquer aparelho, toque em “Salvar” (a nuvem no topo) e crie um código: o progresso fica guardado nele. Também dá para levar com “Exportar / Importar progresso”.'],
    ['Como funciona o código?', 'Sem cadastro e sem e-mail: o mapa cria um código de 16 letras e números. No outro aparelho, toque em “Salvar”, depois em “Já tenho um código” e digite (ou leia o QR). O progresso junta sozinho, sem perder nada. Guarde o código: quem tiver ele vê e muda o progresso, e se perder não tem como recuperar.'],
    ['Como marco um achado?', 'Abra o pin e toque no botão grande do rodapé. Ele diz o que fazer com aquele tipo: Peguei, Já roubei, Já abri, Já fiz, Já fui, Já fotografei… Tocar de novo desmarca. Nas listas, toque no círculo ao lado do item.'],
    ['O que são marcadores pessoais?', 'Pins que só você vê, com nome, cor e nota. No computador, abra “Ferramentas” (na coluna da direita, ao lado do mapa) e toque em “Criar marcador pessoal”. Também dá para criar em “Todas as camadas, uma a uma”, no fim do painel Camadas.'],
    ['Achei um ponto errado. E agora?', 'Abra o pin, toque nos três pontinhos (⋯) ao lado do nome e em “Reportar problema”. No mesmo menu dá para enviar uma foto, copiar o link do ponto e abrir as suas notas.'],
    ['Por que o mapa abre sem pins?', 'Para você ver só o que interessa agora. Ligue pelo painel Camadas (no celular, pelos chips embaixo da busca): “Importantes”, “Tudo”, uma família inteira ou só um tipo. A busca também mostra o que você procura. “Continuar de onde parei” volta as camadas da última visita, e “Só o mapa” fecha o convite.'],
    ['Como vejo só uma coisa no mapa?', 'No painel Camadas, toque em “Nada” e depois abra a família pela setinha e toque no tipo (Cartas, Cofres, Animais…). Cada tipo liga e desliga sozinho, então dá para juntar quantos quiser. A caixinha ao lado do nome da família liga ou desliga a família inteira.'],
    ['O que são os filtros finos de um tipo?', 'Quando só um tipo está no mapa, aparecem os filtros dele (no computador, dentro da família, no painel Camadas; no celular, numa linha embaixo dos chips): em Carros, superesportivos e luxo, off-road, motos, aviões e barcos; em Grana e roubos, a segurança e quem precisa do bloqueador de tinta; em Estilo, o que a loja vende (calçados, acessórios…) e a faixa de preço; em Operações ilegais, a gangue; em Animais, a espécie; em Eventos, o tipo de evento. Tocando numa opção, o mapa mostra só aquilo.'],
    ['Cadê os restaurantes, pontos de ônibus e prédios?', 'Saíram do mapa (3.25): não contam para os 100%, não dão dinheiro e só enchiam a tela. Também saíram bares, cafés, comida de rua, caixas eletrônicos comuns, postos, lava-rápidos, recarga elétrica e lojas de eletrônicos. Ficaram delegacias, hospitais, bombeiros, estações, marinas e helipontos, porque é onde aparecem viaturas, ambulâncias, trens, barcos e aeronaves. O transporte fica na família Lugares, no painel Camadas.'],
    ['Onde está o mapa de calor, o “Achei aqui” e o “Comparar com amigo”?', 'No computador, em “Ferramentas”, na coluna de botões à direita do mapa (junto com a rota de coleta, a segunda tela, esconder os pins, exportar ou importar o progresso e o passo a passo). No celular, no “Mais” da barra de baixo.'],
    ['Por que uma revista ou carta aparece em vários lugares?', 'O mesmo título pode estar em mais de um ponto do mapa, e as cartas têm versões de cor e raridade. Por isso uma coleção pode ter mais pins que itens. A ficha avisa quando o título aparece em vários lugares e mostra todos.'],
    ['Onde vejo todos os roubos e colecionáveis?', 'Nas abas Roubos e Colecionáveis, no topo. Roubos lista tudo que dá para roubar, com quanto rende e a segurança (o que ainda não se sabe aparece como “a confirmar”). Colecionáveis mostra cada coleção com o seu progresso. Tocando num item, o mapa vai direto ao ponto, com o pin em destaque.'],
    ['O que quer dizer cada formato e cor de pin?', 'O formato e a cor dizem a família: hexágono laranja é grana, roubos e armas; losango roxo, colecionáveis; placa ciano, veículos; selo rosa, mistérios e easter eggs; escudo verde, atividades e animais; gota cinza, lugares. O desenho de dentro diz o tipo (cofre, carta, moto, barco, cada animal…). Pin apagado é o que você já fez; a estrelinha dourada marca o raro. A legenda completa fica no fim do painel Camadas.'],
    ['Como uso a rota de coleta?', 'Em “Ferramentas” (no computador, na coluna à direita do mapa; no celular, no Mais), abra “Rota de coleta”, escolha o que coletar e quantas paradas. A rota começa onde você marcou “Estou aqui” (ou no centro do mapa) e segue as ruas, com a distância aproximada em km. Onde não tem rua perto (mato, água, ilha), aquele trecho fica em linha reta; desmarque “Seguir as ruas” para ver tudo em linha reta. Com o mapa limpo, ela usa os itens importantes. Na ficha de um pin, o botão “Rota” traça o caminho só até ele.'],
    ['O que é o bairro que aparece nos pins?', 'É o bairro onde o ponto fica (Vice Beach, Port Gellhorn, Hamlet…), pelos contornos do Open GTA 6 Map. Dá para buscar por ele também: “posto port gellhorn”, “oficina vice beach”. Fora dos bairros conhecidos, aparece só o condado.'],
    ['O que é “Dados do mapa” em “O que mudou no site”?', 'O robô do site confere as bases abertas 4 vezes por dia (o GTA Wiki, uma vez). Quando entra ou sai algum ponto, troféu ou veículo, o dia aparece lá, com o que mudou; toque num item para abrir no mapa. Veículo novo no wiki entra sozinho no catálogo, e foto nova de um lugar no gtadb aparece sozinha na ficha.'],
    ['Como comparo com um amigo?', 'Em “Comparar com amigo”, copie o seu link e mande. Quem abre vê o que só um ou só o outro achou. A lista vai dentro do próprio link, sem servidor.'],
    ['Por que alguns pins viram um círculo com número?', 'É o agrupamento: pins vizinhos se juntam quando o mapa está afastado. O número é quantos pontos tem ali, e a cor é a da família que mais aparece. No computador, passe o mouse para ver o que tem dentro; toque no círculo para chegar mais perto.'],
    ['Por que alguns pins não têm foto?', 'Só entra captura de verdade do jogo, nunca imagem inventada. Onde ainda não há, a ficha abre direto no que importa; para mandar uma foto, toque nos três pontinhos (⋯) ao lado do nome e em “Enviar uma foto”.'],
    ['O que é o mapa de calor?', 'O botão de chama, em “Ferramentas”, pinta o mapa onde mais falta coisa para pegar: quanto mais quente, mais itens faltando. Com camadas ligadas, conta só elas; com o mapa limpo, conta tudo o que vale para os 100%.'],
    ['Como compartilho meu progresso?', 'No anel de progresso (topo), toque em “Compartilhar meu progresso”: o site monta uma imagem com a sua porcentagem e as categorias em que você mais avançou, pronta para postar.'],
    ['O que são Meus atalhos?', 'As camadas que você marcou com estrela (abra a categoria pela setinha para ver a estrela). O botão de alvo ao lado de cada categoria mostra só ela.'],
    ['Qual versão do site estou usando?', `A ${VERSAO}, de ${VERSAO_DATA.split('-').reverse().join('/')} (${VERSAO_TITULO})${DADOS_EM ? `, com os pontos das bases atualizados em ${dataCurta(DADOS_EM)}` : ''}. A versão só muda quando o site ganha funções novas; os pontos são atualizados todo dia. O número também aparece no rodapé do painel Camadas; toque nele (ou em “Novidades”, aqui embaixo) para ver o que mudou em cada versão.`],
    ['A barra de cima não cabe na tela. Como vejo o resto?', 'No computador: clique, segure e arraste a barra para os lados, use a roda do mouse em cima dela ou as setas ‹ › que aparecem nas pontas. No celular, é só deslizar o dedo. Vale para os filtros finos, os tipos de veículo, as fotos e as partes da ficha.'],
    ['O que são os “Carros raros e escondidos”?', 'São os veículos que a fonte diz que ficam em garagens fechadas, galpões, celeiros, hangares ou contêineres, que saem por etapas ou como prêmio (como o Cheetah dos murais 1010 e o carro das marcações de bueiro), e as variantes rosa, douradas, roxas e a homenagem ao Paul Walker. No mapa eles têm anel e selo roxo (escondido/por etapas) ou dourado (variante rara). No painel Camadas, abra Veículos e toque em “Raros e escondidos”, ou em Veículos › Raros para a lista com o passo a passo de cada um.'],
    ['O que é o número de acessos?', 'Quantas vezes o mapa foi aberto desde que o contador começou (a partir de 200). Toda vez que o mapa abre conta, inclusive ao atualizar a página ou abrir outra aba. Robôs (Google, prévia de link) não contam. Não usa cookie nem guarda dado pessoal.'],
    ['Como funciona o passo a passo dos easter eggs e eventos?', 'Abra o pin. Os avisos importantes vêm primeiro, em amarelo. Depois: o que você precisa, os passos numerados, o que acontece e o que você ganha; quando é parte de uma série, a ficha mostra em qual passo você está. “A história” conta o que está por trás do segredo. Tudo sai do texto das bases abertas; o que nenhuma fonte diz aparece numa linha só, “Ainda não se sabe”, sem inventar. Em “Easter eggs” e “Eventos aleatórios”, a segunda linha de filtros separa por tipo (Só ver, Interação, Horário, Etapas, Encontro, Pistas) e por série (Skunk Ape, OVNIs…).'],
    ['Como achar os easter eggs?', 'Na aba Easter eggs, “Por tema” mostra os 71 agrupados (filmes e séries, homenagens ao GTA, lendas da Flórida, sobrenatural, alienígenas, enigmas, debaixo d’água, bichos, crimes, curiosidades e +18). Na ficha de cada um: onde fica, o que aparece na foto, o que está por trás do segredo, o que mais tem no mesmo lugar (cartas, cofres, armas, meteoritos) e os outros segredos por perto. Os +18 avisam antes e a foto só aparece se você pedir.'],
    ['Como acho os carros em garagens, os rosa ou a homenagem ao Paul Walker?', 'No painel Camadas, deixe só “Carros e veículos” ligado: dentro da família Veículos aparecem “Em garagens”, “Carros rosa”, “Homenagens” e “Só à noite”. Na ficha de cada veículo, “Onde e como pegar” diz se ele fica numa garagem, se precisa do clonador de chave e se tem rastreador, sempre como a base aberta descreve.'],
    ['O mapa tem spoiler da história?', 'Não. Desde a 3.23, nada que ligue à história do jogo aparece no site: nem missões, nem capítulos, nem o que acontece com os personagens. Onde algo só aparece (ou some) com o avanço do jogo, a ficha avisa só isso, sem dizer quando nem por quê. Os guias de easter eggs e eventos continuam contando o que acontece neles, porque é para isso que servem.'],
    ['Dá para usar como aplicativo?', 'Dá. No Android e no computador (Chrome ou Edge), toque em “Instalar o app” (em Dúvidas e atalhos, no rodapé do painel Camadas ou, no celular, em Mais). No iPhone, abra no Safari, toque em Compartilhar › Adicionar à Tela de Início. Depois da primeira visita, ele abre até sem internet.'],
    ['Como funciona a ficha no celular?', 'Ela abre baixa, só com o nome e o botão principal (Peguei, Já fiz…), para o mapa continuar à vista. Toque no nome ou arraste a alça para cima para ver tudo; arraste para baixo para baixar ou fechar.'],
    ['O que é “Faltam N coisas por perto”?', 'No fim da ficha de um ponto: quantas coisas ainda faltam para os 100% em volta dele, de qualquer categoria. Toque em “Mostrar no mapa” para ver todas e pegar tudo de uma vez quando passar pela área.'],
    ['Para que serve o botão “Próximo”?', 'Depois de marcar um ponto, ele aparece no rodapé da ficha (e “Ir para o próximo mais perto”, no quadro do progresso do tipo) e leva ao que falta da mesma camada mais perto dali (o próximo meteorito, o próximo relógio…). No computador, a tecla N faz o mesmo.'],
    ['Como funciona a busca?', 'Digite do seu jeito: as palavras podem vir em qualquer ordem, sem acento e no plural. Apelidos e nomes em inglês também valem (OVNI, pé grande, carro de ouro, Miami, ATM). Errou uma letra? O mapa mostra o que tiver o nome parecido.'],
    ['Como acho um lugar pela foto?', 'Abra “Explorar por fotos” (em Ferramentas; no celular, no menu Mais): são as fotos do jogo dos lugares e veículos do mapa. Filtre pelo tipo ou pelo bairro, marque “Só o que falta” ou embaralhe, e toque na foto para abrir o ponto no mapa.'],
    ['O que é a aba “Novidades”?', 'É tudo o que entrou no mapa desde as suas visitas anteriores: pontos e veículos (as bases são conferidas 4 vezes por dia). Quando tem novidade, o site avisa ao abrir. Toque em “Novidades” (no topo ou no alto do painel Camadas; no celular, o chip da barra de filtros ou o menu Mais): o mapa mostra só o que é novo e a lista fica do lado. Abriu a ficha, ela sai da aba; “Já vi todas” limpa de uma vez. A próxima novidade que entrar vai para lá. O site guarda no seu navegador um resumo do que você já viu: nada sai do aparelho.'],
    ['Preciso pagar ou criar conta?', 'Não. Tudo é gratuito e funciona sem cadastro. O código de salvamento é opcional e só serve para levar o progresso para outros aparelhos.'],
    ['Como cadastro pontos reais?', 'Em “Todas as camadas, uma a uma” (fim do painel Camadas), ligue “Ferramentas › Modo editor”. Clique no mapa para criar, use Editar/Mover/Excluir no alto da ficha do pin e exporte o JSON em “Dados e mapa-base”. Publique o arquivo como data/markers.json.'],
  ];
  return (
    <Modal title="Dúvidas e atalhos" onClose={onClose}>
      <div className="px-5 pb-5 pt-2">
        {onTour && (
          <button onClick={onTour} className={cx('mb-3 flex w-full items-center gap-3 rounded-xl border border-[#FFD84D]/45 bg-[#FFD84D]/[.08] px-3 py-3 text-left', FOCUS)} data-ajuda-tour>
            <Lightbulb size={20} className="shrink-0 text-[#FFD84D]" />
            <span className="min-w-0 flex-1"><b className="block">Como usar o mapa: passo a passo</b><span className="block text-[13px] text-[#C4C2E0]">Um minuto, mostrando cada parte da tela</span></span>
            <ChevronRight size={16} className="shrink-0 text-[#9A98BE]" />
          </button>
        )}
        <h4 className={cx(MODAL_H4, 'mt-2 flex items-center gap-2')}><Keyboard size={16} />Atalhos</h4>
        <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
          {KEYS.map(([k, v]) => (
            <div key={k} className="contents">
              <dt><kbd className="ff-body inline-block min-w-8 rounded-md border border-[#272B4D] bg-white/[.05] px-2 py-0.5 text-center text-[13px] font-semibold">{k}</kbd></dt>
              <dd className="m-0 text-[#C4C2E0]">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="mt-5 flex flex-wrap gap-2">
          <button onClick={onNovidades} className={SMALL_BTN} data-abrir-novidades><Megaphone size={14} className="text-[#FFB84D]" />Novidades: o que mudou em cada versão</button>
          {onInstalar && <button onClick={onInstalar} className={SMALL_BTN} data-instalar><Smartphone size={14} className="text-[#00F0FF]" />Instalar o app</button>}
        </div>
        <div className="mt-5 text-center"><Apoio onPix={onPix} onQr={onQr} /></div>
        <h4 className={cx(MODAL_H4, 'mt-6 flex items-center gap-2')}><CircleHelp size={16} />Dúvidas frequentes</h4>
        <div className="grid gap-2">
          {FAQ.map(([q, a]) => (
            <details key={q} className="group rounded-xl border border-[#272B4D] bg-white/[.03] px-3.5 py-2.5">
              <summary className="cursor-pointer list-none font-semibold marker:hidden [&::-webkit-details-marker]:hidden">
                <span className="flex items-center justify-between gap-3">{q}<ChevronDown size={16} className="shrink-0 text-[#9A98BE] transition-transform group-open:rotate-180" /></span>
              </summary>
              <p className="m-0 mt-2 text-sm leading-relaxed text-[#C4C2E0]">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </Modal>
  );
}

/* ---------- "Eu sei como faz" (3.16) ---------- */
const TEM_LINK = /(https?:\/\/|www\.|\.com(\.br)?\b|@\S+\.\S+)/i;
/** Texto que vai para a DM do Instagram. */
export function textoDaDica(m: Pick<MapMarker, 'id' | 'title'>, pergunta: string | null, texto: string, apelido: string) {
  return [`Dica para o O Corre (mapa do GTA VI)`, `Ponto: ${m.title} (${m.id})`, pergunta ? `Sobre: ${pergunta}` : '', '', texto.trim(), apelido.trim() ? `\n— ${apelido.trim()}` : ''].filter((l, i) => l || i === 3).join('\n');
}
export function ContribuirModal({ marker, perguntas, onClose, toast }: { marker: MapMarker; perguntas: string[]; onClose(): void; toast(m: string): void }) {
  const [sobre, setSobre] = useState(perguntas[0] ?? '');
  const [texto, setTexto] = useState('');
  const [apelido, setApelido] = useState('');
  const [proprias, setProprias] = useState(false);
  const [erro, setErro] = useState('');
  const [feito, setFeito] = useState<'' | 'copiada'>('');
  const id = useId();
  const limpo = texto.replace(/\s+/g, ' ').trim();
  const validar = () => {
    if (limpo.length < LIMITE_DICA.min) return `Escreva um pouco mais: pelo menos ${LIMITE_DICA.min} letras.`;
    if (limpo.length > LIMITE_DICA.max) return 'Ficou longo demais: até 1.500 letras.';
    if (TEM_LINK.test(limpo)) return 'Sem links, sites ou e-mails: conte o passo com as suas palavras.';
    if (TEM_LINK.test(apelido)) return 'O apelido não pode ter link.';
    if (!proprias) return 'Marque a confirmação de que a dica é sua (do que você viu no jogo).';
    return '';
  };
  const enviar = async () => {
    const e = validar(); setErro(e); if (e) return;
    const ok = await copiarTexto(textoDaDica(marker, sobre || null, limpo, apelido));
    window.open(AUTOR.instagram, '_blank', 'noopener');
    setFeito('copiada'); if (!ok) toast('Não deu para copiar: selecione o texto e copie à mão.');
  };
  if (feito) return (
    <Modal title="Valeu!" onClose={onClose}>
      <div className="px-5 pb-5 pt-2 text-[15px] leading-relaxed text-[#C4C2E0]" data-dica-feita={feito}>
        <p className="m-0">O texto da dica foi copiado. No Instagram que abriu, mande uma mensagem para <b className="text-[#F4F2FF]">{AUTOR.nome}</b> e cole. Se a dica conferir, ela entra no mapa.</p>
        <button className={cx(MODAL_BTN, 'mt-4')} onClick={onClose}><Check size={17} />Fechar</button>
      </div>
    </Modal>
  );
  return (
    <Modal title="Eu sei como faz" onClose={onClose}>
      <form className="px-5 pb-5 pt-2" onSubmit={e => { e.preventDefault(); void enviar(); }} data-contribuir>
        <p className="m-0 text-sm text-[#C4C2E0]">Conte o que a gente ainda não sabe sobre <b className="text-[#F4F2FF]">{marker.title}</b>. A dica vai por mensagem para o {AUTOR.nome} e entra no mapa depois de conferida, para todo mundo.</p>
        {perguntas.length > 0 && (
          <fieldset className="m-0 mt-4 border-0 p-0">
            <legend className="text-sm font-semibold">Sobre o quê?</legend>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {[...perguntas, ''].map(q => (
                <button type="button" key={q || 'outra'} aria-pressed={sobre === q} onClick={() => setSobre(q)} data-sobre={q || 'outra'}
                  className={cx('min-h-9 rounded-full border px-3 py-1 text-left text-sm font-medium transition', FOCUS, sobre === q ? 'border-[#A3E635]/70 bg-[#A3E635]/15 text-[#F4F2FF]' : 'border-[#272B4D] text-[#C4C2E0] hover:text-[#F4F2FF]')}>{q || 'Outra coisa deste ponto'}</button>
              ))}
            </div>
          </fieldset>
        )}
        <label className="mt-4 block text-sm font-semibold" htmlFor={`${id}-t`}>Como faz</label>
        <textarea id={`${id}-t`} value={texto} onChange={e => setTexto(e.target.value)} rows={5} maxLength={LIMITE_DICA.max + 200} required
          placeholder="Ex.: fale com o barman duas vezes depois das 22h; na segunda ele abre a porta dos fundos." className={cx(FIELD, 'resize-y py-2.5')} aria-describedby={`${id}-c`} />
        <p id={`${id}-c`} className={cx('m-0 mt-1 text-right text-[12px] tabular-nums', limpo.length > LIMITE_DICA.max ? 'text-[#FF7B00]' : 'text-[#9A98BE]')}>{limpo.length} / 1.500</p>
        <label className="mt-2 block text-sm font-semibold">Como quer aparecer <span className="font-normal text-[#9A98BE]">(opcional)</span>
          <input value={apelido} onChange={e => setApelido(e.target.value)} maxLength={LIMITE_DICA.apelido} placeholder="@seu_insta ou um apelido" className={cx(FIELD, 'h-11')} autoComplete="nickname" />
        </label>
        <p className="m-0 mt-1 text-[12px] text-[#9A98BE]">Não ponha nome completo, e-mail nem telefone. Em branco, a dica vai sem nome.</p>
        <label className="mt-3 flex items-start gap-2.5 text-[14px] text-[#C4C2E0]">
          <input type="checkbox" checked={proprias} onChange={e => setProprias(e.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-[#A3E635]" data-proprias />
          <span>Escrevi com as minhas palavras, pelo que vi no jogo. Não copiei de outro site, guia ou vídeo.</span>
        </label>
        {erro && <p role="alert" className="m-0 mt-3 rounded-xl border border-[#FF4D6D]/45 bg-[#FF4D6D]/10 px-3 py-2.5 text-sm" data-erro-dica>{erro}</p>}
        <button type="submit" className={cx(PRIMARY, 'mt-4 w-full')}>
          <Copy size={18} />{`Copiar e abrir o Instagram (${AUTOR.nome})`}
        </button>
        <p className="m-0 mt-2 text-[13px] text-[#9A98BE]">O texto é copiado pronto: é só colar na mensagem.</p>
      </form>
    </Modal>
  );
}

/* ---------- Salvar com código (3.17): sem conta e sem e-mail ---------- */
const STATUS_CODIGO: Record<StatusCodigo, string> = { desligado: '', salvando: 'Salvando…', salvo: 'Tudo salvo', erro: '', 'sem-servidor': '' };
export function CodigoModal({ salvo, pedido, onClose, onArquivo, toast }: { salvo: CodigoApi; pedido: string | null; onClose(): void; onArquivo(): void; toast(m: string): void }) {
  const [digitado, setDigitado] = useState('');
  const [erro, setErro] = useState('');
  const [ocupado, setOcupado] = useState<'' | 'criar' | 'usar' | 'apagar'>('');
  const [armado, setArmado] = useState(false);
  const [verQr, setVerQr] = useState(false);
  const [pedidoAberto, setPedidoAberto] = useState(!!pedido && pedido !== salvo.codigo);
  const id = useId();
  useEffect(() => { if (!armado) return; const t = setTimeout(() => setArmado(false), 4000); return () => clearTimeout(t); }, [armado]);
  const link = salvo.codigo ? linkDoCodigo(location.href, salvo.codigo) : '';
  const qr = (() => { if (!link || !verQr) return null; try { return qrCaminhoSvg(qrMatriz(link)); } catch { return null; } })();
  const falha = (e: unknown) => setErro(mensagemDoCodigo(typeof e === 'string' ? e : 'outro'));
  const criar = async () => {
    setOcupado('criar'); setErro('');
    try { await salvo.criar(); toast('Código criado: anote ou tire um print dele'); } catch (e) { falha(e); } finally { setOcupado(''); }
  };
  const usar = async (texto: string) => {
    setOcupado('usar'); setErro('');
    try { await salvo.usar(texto); setPedidoAberto(false); setDigitado(''); toast('Pronto! O progresso do código foi somado ao deste aparelho'); } catch (e) { falha(e); } finally { setOcupado(''); }
  };
  const apagar = async () => {
    if (!armado) { setArmado(true); return; }
    setArmado(false); setOcupado('apagar'); setErro('');
    try { await salvo.apagar(); toast('Código apagado do servidor. O progresso deste aparelho continua aqui.'); } catch (e) { falha(e); } finally { setOcupado(''); }
  };
  const hora = salvo.salvoEm ? new Date(salvo.salvoEm).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : '';
  const ruim = salvo.status === 'erro' || salvo.status === 'sem-servidor';
  return (
    <Modal title="Salvar com código" onClose={onClose}>
      <div className="px-5 pb-5 pt-2" data-codigo-janela>
        {pedido && pedidoAberto && (
          <section className="mb-4 rounded-xl border border-[#00F0FF]/40 bg-[#00F0FF]/[.07] p-3.5" data-codigo-pedido>
            <p className="m-0 text-[15px] leading-relaxed">Abrir o progresso salvo no código <b className="tabular-nums tracking-wide">{formatarCodigo(pedido)}</b>?</p>
            <p className="m-0 mt-1.5 text-sm text-[#C4C2E0]">O que você já marcou neste aparelho é somado ao de lá, sem perder nada.{salvo.codigo ? ` Este aparelho deixa de usar o código ${mascararCodigo(salvo.codigo)}.` : ''}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button className={PRIMARY} disabled={ocupado !== ''} onClick={() => void usar(pedido)} data-usar-pedido>
                {ocupado === 'usar' ? <RefreshCw size={17} className="animate-spin" /> : <Check size={17} />}Usar este código
              </button>
              <button className={MODAL_BTN} onClick={() => setPedidoAberto(false)}>Agora não</button>
            </div>
          </section>
        )}
        {pedido && pedidoAberto ? null : salvo.codigo ? (
          <>
            <p className="m-0 text-sm text-[#C4C2E0]">Seu progresso fica salvo neste código. Em outro aparelho, abra o mapa e use o mesmo código (ou leia o QR).</p>
            <p className="ff-display m-0 mt-3 select-all rounded-xl border border-[#272B4D] bg-white/[.04] px-3 py-3 text-center text-[30px] leading-none tracking-[.12em] text-[#F4F2FF] tabular-nums" data-codigo-mostrado>{formatarCodigo(salvo.codigo)}</p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              <button className={MODAL_BTN} onClick={() => void copiarTexto(formatarCodigo(salvo.codigo ?? '')).then(ok => toast(ok ? 'Código copiado' : 'Não deu para copiar: anote o código'))}><Copy size={17} />Copiar código</button>
              <button className={MODAL_BTN} aria-pressed={verQr} onClick={() => setVerQr(v => !v)} data-ver-qr><QrCode size={17} />{verQr ? 'Esconder QR' : 'Mostrar QR'}</button>
              <button className={MODAL_BTN} onClick={() => void copiarTexto(link).then(ok => toast(ok ? 'Link copiado: abra no outro aparelho' : 'Não deu para copiar o link'))}><LinkIcon size={17} />Copiar link</button>
            </div>
            {verQr && qr && (
              <figure className="m-0 mt-3 grid justify-items-center gap-2" data-qr-codigo>
                <svg viewBox={`0 0 ${qr.lado} ${qr.lado}`} className="h-48 w-48 rounded-lg bg-white" role="img" aria-label="QR com o link do código">
                  <path d={qr.caminho} fill="#070913" />
                </svg>
                <figcaption className="text-center text-[13px] text-[#9A98BE]">No outro aparelho, aponte a câmera para o QR: o mapa abre e pergunta se quer usar este código.</figcaption>
              </figure>
            )}
            <p className={cx('m-0 mt-3 flex items-center gap-1.5 text-sm', ruim ? 'text-[#FF9F43]' : 'text-[#C4C2E0]')} data-codigo-status={salvo.status}>
              {salvo.status === 'salvando' ? <RefreshCw size={15} className="animate-spin" /> : ruim ? <CloudOff size={15} /> : <Cloud size={15} className="text-[#00F0FF]" />}
              {ruim ? mensagemDoCodigo(salvo.erro ?? (salvo.status === 'sem-servidor' ? 'sem-servidor' : 'outro')) : `${STATUS_CODIGO[salvo.status]}${salvo.status === 'salvo' && hora ? ` às ${hora}` : ''}`}
            </p>
            <button className={cx(SMALL_BTN, 'mt-2')} disabled={salvo.status === 'salvando'} onClick={() => void salvo.sincronizar()}><RefreshCw size={14} />Salvar agora</button>
            <p className="m-0 mt-4 rounded-xl border border-[#FFB84D]/40 bg-[#FFB84D]/[.08] px-3 py-2.5 text-[13.5px] leading-relaxed text-[#E4E2F5]">
              <b>Guarde este código</b> (anote ou tire um print). Quem tiver o código vê e muda este progresso. Se perder, não tem como recuperar: não tem e-mail nem senha.
            </p>
            <div className="mt-4 flex flex-wrap gap-2 border-t border-[#272B4D] pt-4">
              <button className={SMALL_BTN} onClick={() => { salvo.esquecer(); toast('Este aparelho não usa mais o código. O progresso continua aqui.'); }} data-esquecer-codigo><X size={14} />Esquecer o código neste aparelho</button>
              <button onClick={() => void apagar()} disabled={ocupado !== ''} data-apagar-codigo
                className={cx('inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-[13px] font-semibold transition', FOCUS, armado ? 'bg-[#FF2A85] text-white' : 'border border-[#FF2A85]/45 bg-[#FF2A85]/10 text-[#FF7AB8]')}>
                <Trash2 size={14} />{armado ? 'Confirmar: apagar do servidor' : 'Apagar do servidor'}
              </button>
            </div>
          </>
        ) : (
          <>
            <p className="m-0 text-[15px] leading-relaxed text-[#C4C2E0]">Crie um código para guardar seu progresso e abrir o mapa em outro aparelho. <b className="text-[#F4F2FF]">Sem cadastro e sem e-mail.</b></p>
            <button className={cx(PRIMARY, 'mt-4 h-12 w-full text-[15px]')} disabled={ocupado !== ''} onClick={() => void criar()} data-criar-codigo>
              {ocupado === 'criar' ? <RefreshCw size={18} className="animate-spin" /> : <KeyRound size={18} />}Criar meu código
            </button>
            <form className="mt-5 border-t border-[#272B4D] pt-4" onSubmit={e => { e.preventDefault(); void usar(digitado); }} data-usar-codigo>
              <label htmlFor={`${id}-c`} className="text-sm font-semibold">Já tenho um código</label>
              <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                <input id={`${id}-c`} value={formatarCodigo(digitado)} onChange={e => setDigitado(e.target.value)} placeholder="XXXX-XXXX-XXXX-XXXX" maxLength={19}
                  autoComplete="off" autoCapitalize="characters" spellCheck={false} inputMode="text" className={cx(FIELD, 'mt-0 h-11 min-w-0 flex-1 text-center font-semibold tracking-[.1em] tabular-nums')} />
                <button type="submit" className={MODAL_BTN} disabled={ocupado !== '' || !codigoValido(digitado)}>
                  {ocupado === 'usar' ? <RefreshCw size={17} className="animate-spin" /> : <Check size={17} />}Usar
                </button>
              </div>
            </form>
          </>
        )}
        {erro && <p role="alert" className="m-0 mt-3 rounded-xl border border-[#FF4D6D]/45 bg-[#FF4D6D]/10 px-3 py-2.5 text-sm" data-erro-codigo>{erro}</p>}
        <p className="m-0 mt-4 text-[12.5px] leading-snug text-[#9A98BE]">
          Vai junto: achados, notas, marcadores pessoais, troféus e atalhos. Fica guardado no servidor do O Corre, sem nada sobre você.{' '}
          <button className="font-semibold text-[#7FE3F7] underline-offset-4 hover:underline" onClick={onArquivo}>Prefere um arquivo?</button>
        </p>
      </div>
    </Modal>
  );
}

/* ---------- Novos no mapa (3.18) ---------- */

/* ---------- Explorar por fotos (3.21) ---------- */
/**
 * Galeria com as fotos do jogo que o mapa tem (Open GTA 6 Map, gtadb, fotos dos veículos): filtra por tipo e por bairro,
 * e tocar na foto abre o ponto no mapa. As imagens carregam aos poucos (48 por vez, só as que aparecem na tela).
 */
export function FotosModal({ completed, onClose, onOpen }: { completed: Set<string>; onClose(): void; onOpen(id: string): void }) {
  const PAGINA = 48;
  type Item = { m: MapMarker; src: string; grupo: string; onde: string };
  const [grupo, setGrupo] = useState('todos');
  const [onde, setOnde] = useState('todos');
  const [faltam, setFaltam] = useState(false);
  const [n, setN] = useState(PAGINA);
  const [ordem, setOrdem] = useState(0); // 0 = por tipo; >0 = embaralhado (semente)
  const [quebradas, setQuebradas] = useState<Set<string>>(() => new Set());
  const todos = useMemo<Item[]>(() => {
    const out: Item[] = [];
    for (const m of markersData) {
      const f = m.midia?.[0]?.src;
      if (!f || m.semLocal || m.pendente) continue;
      const b = bairroDe(m), r = REGION[m.region]?.label ?? '';
      out.push({ m, src: imgSrc(f), grupo: m.category, onde: b || r });
    }
    for (const v of veiculosData) { const f = v.midia?.[0]?.src; if (f) out.push({ m: v, src: imgSrc(f), grupo: 'catalogo', onde: '' }); }
    return out;
  }, []);
  const grupos = useMemo(() => {
    const c = new Map<string, number>();
    for (const it of todos) c.set(it.grupo, (c.get(it.grupo) ?? 0) + 1);
    const lista = CATEGORIES.filter(k => c.has(k.id)).map(k => ({ id: k.id, label: k.label, cor: k.color, n: c.get(k.id)! }));
    if (c.has('catalogo')) lista.push({ id: 'catalogo', label: 'Veículos', cor: '#22D3EE', n: c.get('catalogo')! });
    return lista;
  }, [todos]);
  const lugares = useMemo(() => [...new Set(todos.map(it => it.onde).filter(Boolean))].sort((a, b) => a.localeCompare(b, 'pt-BR')), [todos]);
  const filtrados = useMemo(() => {
    let l = todos.filter(it => (grupo === 'todos' || it.grupo === grupo) && (onde === 'todos' || it.onde === onde) && (!faltam || !completed.has(it.m.id)) && !quebradas.has(it.m.id));
    if (ordem) {
      // embaralha com semente (a ordem não muda a cada render)
      let x = ordem >>> 0; const rnd = () => { x = (x * 1664525 + 1013904223) >>> 0; return x / 4294967296; };
      l = l.map(it => [rnd(), it] as const).sort((a, b) => a[0] - b[0]).map(p => p[1]);
    }
    return l;
  }, [todos, grupo, onde, faltam, ordem, quebradas, completed]);
  useEffect(() => setN(PAGINA), [grupo, onde, faltam, ordem]);
  const chip = (on: boolean) => cx('inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3 text-[13px] font-semibold transition', FOCUS, on ? 'border-[#FF2A85] bg-[#FF2A85]/15 text-[#F4F2FF]' : 'border-[#272B4D] text-[#C4C2E0] hover:bg-white/5');
  return (
    <Modal title="Explorar por fotos" onClose={onClose} wide="xl">
      <div className="px-5 pb-5 pt-2" data-fotos-janela>
        <p className="m-0 text-[14px] text-[#C4C2E0]"><b className="text-[#F4F2FF]">{todos.length.toLocaleString('pt-BR')} fotos do jogo</b> dos lugares e veículos do mapa. Viu um lugar no jogo e não sabe onde fica? Procure pela foto e toque para abrir no mapa.</p>
        <div className="sem-barra mt-3 flex gap-1.5 overflow-x-auto pb-1" role="group" aria-label="Tipo de lugar" data-fotos-grupos>
          <button className={chip(grupo === 'todos')} aria-pressed={grupo === 'todos'} onClick={() => setGrupo('todos')}>Tudo <span className="text-[#9A98BE]">{todos.length}</span></button>
          {grupos.map(g => (
            <button key={g.id} className={chip(grupo === g.id)} aria-pressed={grupo === g.id} onClick={() => setGrupo(g.id)} data-fotos-grupo={g.id}>
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: g.cor }} />{g.label} <span className="text-[#9A98BE]">{g.n}</span>
            </button>
          ))}
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-2 text-[13px] font-semibold">Onde
            <select value={onde} onChange={e => setOnde(e.target.value)} className={cx(SELECT, 'mt-0 h-9 w-auto min-w-[150px] text-[14px]')} data-fotos-onde>
              <option value="todos">Leonida inteira</option>
              {lugares.map(l => <option key={l} value={l}>{l}</option>)}
            </select>
          </label>
          <label className="flex cursor-pointer items-center gap-2 text-[13px] font-semibold"><input type="checkbox" checked={faltam} onChange={e => setFaltam(e.target.checked)} className="h-4 w-4 accent-[#FF2A85]" />Só o que falta</label>
          <button className={SMALL_BTN} onClick={() => setOrdem(o => (o ? 0 : (Date.now() % 100000) + 1))} data-fotos-embaralhar>{ordem ? 'Voltar à ordem por tipo' : 'Embaralhar'}</button>
          <span className="ml-auto text-[13px] text-[#9A98BE]">{filtrados.length.toLocaleString('pt-BR')} {filtrados.length === 1 ? 'foto' : 'fotos'}</span>
        </div>
        {filtrados.length === 0 ? <p className="m-0 mt-4 rounded-xl border border-white/10 bg-white/[.03] p-4 text-sm text-[#C4C2E0]">Nenhuma foto com esses filtros.</p> : (
          <ul className="m-0 mt-3 grid list-none gap-2 p-0 [grid-template-columns:repeat(auto-fill,minmax(150px,1fr))]" data-fotos-grade>
            {filtrados.slice(0, n).map(({ m, src, onde: o }) => (
              <li key={m.id} className="min-w-0">
                <button onClick={() => onOpen(m.id)} className={cx('group relative block aspect-[16/10] w-full overflow-hidden rounded-xl border border-[#272B4D] bg-[#070913] text-left', FOCUS)} data-foto-item={m.id} title={m.title}>
                  <img src={src} alt={m.title} loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    onError={() => setQuebradas(q => new Set(q).add(m.id))} />
                  <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/50 to-transparent px-2 pb-1.5 pt-5">
                    <b className="block truncate text-[13px] leading-tight text-white">{m.title}</b>
                    <small className="block truncate text-[11.5px] text-[#C4C2E0]">{m.semLocal ? String(m.ficha?.classe ?? 'Veículo') : `${SUB[m.subcategory]?.label ?? ''}${o ? ` · ${o}` : ''}`}</small>
                  </span>
                  {completed.has(m.id) && <span className="absolute right-1.5 top-1.5 grid h-6 w-6 place-items-center rounded-full bg-[#00F0FF] text-[#070913]" aria-label="já achado"><Check size={14} /></span>}
                </button>
              </li>
            ))}
          </ul>
        )}
        {filtrados.length > n && <div className="mt-3 text-center"><button className={PRIMARY} onClick={() => setN(x => x + PAGINA)} data-fotos-mais>Mostrar mais fotos ({(filtrados.length - n).toLocaleString('pt-BR')})</button></div>}
        <p className="m-0 mt-4 text-[12px] text-[#9A98BE]">Fotos: capturas do jogo © Rockstar Games, via Open GTA 6 Map, gtadb.org (CC BY 4.0) e GTA Wiki. O crédito de cada uma aparece na ficha.</p>
      </div>
    </Modal>
  );
}


/* ---------- Passo a passo do primeiro acesso (3.22) ---------- */
/** Um passo: o que destacar (seletor; no celular pode ser outro) e o que dizer. Sem alvo na tela, o cartão fica no meio. */
export interface PassoTour { id: string; titulo: string; texto: string; alvo?: string; alvoCelular?: string }
export const PASSOS_TOUR: PassoTour[] = [
  { id: 'inicio', titulo: 'Bem-vindo!', texto: 'Este é O Corre, o mapa 100% do GTA VI, de graça e em português. Em um minuto você aprende o básico: são só alguns passos.' },
  { id: 'busca', titulo: 'Busque qualquer coisa', alvo: '[data-tour="busca"]', texto: 'Um lugar, um colecionável, um carro. Vale apelido e até erro de digitação: “ovni”, “cofre”, “posto port gellhorn”.' },
  { id: 'filtros', titulo: 'Escolha o que aparece', alvo: '[data-painel-familias]', alvoCelular: '[data-faixa="filtros"]', texto: 'O mapa começa limpo, de propósito. Ligue “Importantes”, uma família inteira (Grana, Coleção, Veículos…) ou só um tipo, como Cartas ou Cofres. A cor e o formato do pin dizem a família.' },
  { id: 'pin', titulo: 'Toque num pin', texto: 'A ficha mostra só o que importa daquele tipo: o código do cofre, quanto rende o roubo, o passo a passo do easter egg. O botão do rodapé marca o achado (Peguei, Já roubei, Já fiz…) e conta para os seus 100%.' },
  { id: 'progresso', titulo: 'Seu progresso', alvo: '[data-progresso]', texto: 'Aqui fica quanto falta para os 100%. Toque para ver categoria por categoria.' },
  { id: 'listas', titulo: 'Listas prontas', alvo: 'nav[aria-label="Partes do mapa"]', alvoCelular: '[data-barra-celular]', texto: 'Veículos, Colecionáveis, Easter eggs e Roubos, com tudo organizado. Em “Novidades” fica o que entrou no mapa desde a sua última visita.' },
  { id: 'ferramentas', titulo: 'Ferramentas', alvo: '[data-ferramentas]', alvoCelular: '[data-dock="mais"]', texto: 'Rota de coleta pelas ruas, “Estou aqui” (o que falta perto de você), explorar por fotos, comparar com um amigo e mais.' },
  { id: 'salvar', titulo: 'Não perca o progresso', alvo: '[data-botao-codigo]', texto: 'Tudo fica salvo neste aparelho. Para usar no celular e no computador, toque em “Salvar” e crie um código: sem cadastro e sem e-mail.' },
  { id: 'fim', titulo: 'Pronto!', texto: 'Ficou alguma dúvida? Em “Ajuda” (o “?”) estão as perguntas mais comuns, e dá para rever este passo a passo quando quiser.' },
];

export function TourPrimeiroAcesso({ passos = PASSOS_TOUR, isMobile, onFim, onImportantes }: {
  passos?: PassoTour[]; isMobile: boolean; onFim(motivo: 'fim' | 'pulou'): void; onImportantes?: () => void;
}) {
  const [i, setI] = useState(0);
  const [r, setR] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const [vp, setVp] = useState({ w: window.innerWidth, h: window.innerHeight });
  const cardRef = useRef<HTMLDivElement>(null), proxRef = useRef<HTMLButtonElement>(null);
  const tituloId = useId();
  const p = passos[i], ultimo = i === passos.length - 1;
  // acha o alvo na tela (e acompanha mudanças de layout: painel abrindo, girar o celular…)
  useEffect(() => {
    const sel = (isMobile && p.alvoCelular) || p.alvo;
    const medir = () => {
      setVp({ w: window.innerWidth, h: window.innerHeight });
      const el = sel ? document.querySelector(sel) : null;
      const b = el?.getBoundingClientRect();
      if (!b || b.width < 4 || b.height < 4 || b.bottom < 0 || b.top > window.innerHeight) { setR(null); return; }
      const pad = 6, x = Math.max(4, b.left - pad), y = Math.max(4, b.top - pad);
      setR({ x, y, w: Math.min(window.innerWidth - 4, b.right + pad) - x, h: Math.min(window.innerHeight - 4, b.bottom + pad) - y });
    };
    medir();
    const t = setInterval(medir, 400);
    window.addEventListener('resize', medir);
    return () => { clearInterval(t); window.removeEventListener('resize', medir); };
  }, [i, isMobile]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { proxRef.current?.focus(); }, [i]);
  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); onFim('pulou'); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); if (ultimo) onFim('fim'); else setI(x => x + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); setI(x => Math.max(0, x - 1)); }
    };
    window.addEventListener('keydown', tecla, true);
    return () => window.removeEventListener('keydown', tecla, true);
  }, [ultimo, onFim]);
  // onde fica o cartão: abaixo do destaque se couber, senão acima; sem destaque, no meio
  const CW = Math.min(360, vp.w - 24), CH = 230;
  let pos: CSSProperties;
  if (!r) pos = { left: (vp.w - CW) / 2, top: Math.max(16, vp.h / 2 - CH / 2) };
  else {
    const abaixo = r.y + r.h + 12, acima = r.y - 12 - CH;
    const cabeAbaixo = abaixo + CH < vp.h - 8, cabeAcima = acima > 8;
    const lado = r.x + r.w + 12 + CW < vp.w - 8 ? r.x + r.w + 12 : r.x - 12 - CW > 8 ? r.x - 12 - CW : null;
    if (!cabeAbaixo && !cabeAcima && lado !== null) {
      // alvo alto (o painel Camadas ou a coluna de botões): o cartão vai ao lado dele
      pos = { left: lado, top: Math.min(Math.max(8, r.y + r.h / 2 - CH / 2), vp.h - CH - 8) };
    } else {
      const top = cabeAbaixo ? abaixo : cabeAcima ? acima : Math.max(8, vp.h - CH - 8);
      const left = Math.min(Math.max(12, r.x + r.w / 2 - CW / 2), vp.w - CW - 12);
      pos = { left, top };
    }
  }
  return (
    <div className="fixed inset-0 z-[80]" data-tour-ativo={p.id} onPointerDown={e => { if (e.target === e.currentTarget) e.preventDefault(); }}>
      {r ? (
        <div aria-hidden="true" className="pointer-events-none absolute rounded-2xl ring-2 ring-[#FFD84D] transition-all duration-300"
          style={{ left: r.x, top: r.y, width: r.w, height: r.h, boxShadow: '0 0 0 200vmax rgba(5,2,10,.74), 0 0 24px rgba(255,216,77,.45)' }} data-tour-destaque />
      ) : <div aria-hidden="true" className="absolute inset-0 bg-[#05020A]/75" />}
      <div ref={cardRef} role="dialog" aria-modal="true" aria-labelledby={tituloId} data-tour-cartao
        className="absolute rounded-[20px] border border-[#272B4D] bg-[#12142B] p-4 shadow-[0_24px_70px_rgba(0,0,0,.6)] transition-all duration-300"
        style={{ ...pos, width: CW }}>
        <div className="flex items-center gap-2">
          <span className="text-[12px] font-bold uppercase tracking-[.08em] text-[#FFD84D]" data-tour-contador>{i + 1} de {passos.length}</span>
          <span className="flex flex-1 gap-1" aria-hidden="true">{passos.map((_, k) => <span key={k} className={cx('h-1 flex-1 rounded-full', k <= i ? 'bg-[#FFD84D]' : 'bg-white/15')} />)}</span>
        </div>
        <h3 id={tituloId} className="ff-display m-0 mt-2 text-[24px] uppercase leading-none tracking-[.03em]">{p.titulo}</h3>
        <p className="m-0 mt-2 text-[14.5px] leading-snug text-[#C4C2E0]">{p.texto}</p>
        <div className="mt-3.5 flex items-center gap-2">
          {!ultimo && <button onClick={() => onFim('pulou')} className={cx('h-10 rounded-xl px-2 text-[13px] font-semibold text-[#9A98BE] hover:text-[#F4F2FF]', FOCUS)} data-tour-pular>Pular</button>}
          <span className="flex-1" />
          {i > 0 && <button onClick={() => setI(x => x - 1)} className={cx(SMALL_BTN, 'h-10 px-3')} data-tour-voltar>Voltar</button>}
          {ultimo && onImportantes
            ? <>
              <button onClick={() => onFim('fim')} className={cx(SMALL_BTN, 'h-10 px-3')} data-tour-so-mapa>Ver o mapa</button>
              <button ref={proxRef} onClick={() => { onFim('fim'); onImportantes(); }} className={cx(PRIMARY, 'h-10 px-3.5 text-[14px]')} data-tour-proximo>Ligar os importantes</button>
            </>
            : <button ref={proxRef} onClick={() => (ultimo ? onFim('fim') : setI(x => x + 1))} className={cx(PRIMARY, 'h-10 px-4 text-[14px]')} data-tour-proximo>{i === 0 ? 'Começar' : ultimo ? 'Começar a usar' : 'Próximo'}</button>}
        </div>
      </div>
    </div>
  );
}
