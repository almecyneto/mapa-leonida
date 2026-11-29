/*
 * Janelas pouco usadas (3.16): ajuda, conta, dados, editor de pontos, progresso, salvar, Pix, novidades,
 * reportar e as do "Eu sei como faz". Saem do código principal e só carregam quando a pessoa abre uma delas
 * (o App.tsx usa React.lazy). Tudo o que elas usam do mapa vem do App.tsx.
 */
import { type ErroConta, codigoLimpo, emailValido, mensagemDeErroConta } from '../conta';
import { AUTOR, PIX_APOIO } from '../dados/autor';
import { VERSAO, VERSAO_DATA, VERSAO_TITULO } from '../versao';
import { useEffect, useId, useRef, useState } from 'react';
import { LuArrowDown as ArrowDown, LuArrowUp as ArrowUp, LuCheck as Check, LuChevronDown as ChevronDown, LuCircleHelp as CircleHelp, LuCloud as Cloud, LuCloudOff as CloudOff, LuCopy as Copy, LuDownload as Download, LuExternalLink as ExternalLink, LuFileJson as FileJson, LuImage as ImageIcon, LuImagePlus as ImagePlus, LuImageUp as ImageUp, LuKeyboard as Keyboard, LuListChecks as ListChecks, LuListTree as ListTree, LuLogIn as LogIn, LuLogOut as LogOut, LuMap as MapIcon, LuMegaphone as Megaphone, LuRefreshCw as RefreshCw, LuRotateCcw as RotateCcw, LuSend as Send, LuShare2 as Share2, LuSmartphone as Smartphone, LuTrash2 as Trash2, LuTriangleAlert as TriangleAlert, LuUpload as Upload, LuX as X } from 'react-icons/lu';
import { ALL_SUBS, Apoio, BaseImage, CATEGORIES, CATEGORY, CHAPTERS, CHARACTER_LABEL, CLASSE_SUB, CLOUD_ENABLED, CUSTOM_COLORS, CategoryId, Character, ContaResumo, ConviteConta, Coords, DicaPendente, LIMITE_DICA, CustomMarker, DADOS_EM, DATASET_SOURCE, DownloadsApi, FICHAS, FIELD, FOCUS, FONTES, FichaRascunho, Foto, FotosLocaisSection, ICON_BTN, KEYS, LOCAL_IMG, Legenda, MARKER, MESCLA, MODAL_BTN, MODAL_H4, MODAL_TA, MapMarker, Midia, Modal, Novidade, OCULTOS, PIX_COPIA_E_COLA, PIX_QR, PRIMARY, ProgressBar, REGION, REGIONS, REPORT_ENDPOINT, REPORT_TYPES, REWARD_LABEL, RegionId, Requirements, Reward, SELECT, SMALL_BTN, SUB, SubcategoryId, TextoMd, VEICULO, VEIC_SOURCE, WEATHER_LABEL, Weather, blob, cat, clamp, classeIndex, compartilharProgresso, contaNoProgresso, copiarTexto, cx, dataCurta, downloadText, enviarDica, escondido, fichaCampos, fichaParaRascunho, hoje, juntar, markersData, mensagemDeErroDica, norm, novidadesValidas, numBR, onde, pendentesData, pl, prepararFoto, progressoDe, rascunhoParaFicha, regionAt, rpcModerador, safeImageSrc, saveLocalImage, sendCloudReport, slugify, useCloudSync } from '../App';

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

/* Relatórios de erro: sem servidor, o relatório é copiado. Para enviar direto,
   defina REPORT_ENDPOINT (POST com JSON) — ex.: uma Edge Function do Supabase. */

export function ReportModal({ marker, onClose, toast }: { marker: MapMarker; onClose(): void; toast(msg: string): void }) {
  const [type, setType] = useState(REPORT_TYPES[0]);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const submit = () => {
    const body = JSON.stringify({ markerId: marker.id, titulo: marker.title, regiao: marker.region, coordenadas: marker.coordinates,
      tipo: type, descricao: text.trim(), criadoEm: new Date().toISOString() }, null, 2);
    if (CLOUD_ENABLED) {
      setSending(true);
      sendCloudReport({ marker_id: marker.id, tipo: type, descricao: text.trim().slice(0, 1500), dados: JSON.parse(body) })
        .then(() => { toast('Relatório enviado. Obrigado!'); onClose(); }, () => toast('Não foi possível enviar agora. Tente de novo.'))
        .finally(() => setSending(false));
      return;
    }
    if (REPORT_ENDPOINT) {
      setSending(true);
      fetch(REPORT_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body })
        .then(r => { if (!r.ok) throw new Error(String(r.status)); toast('Relatório enviado. Obrigado!'); onClose(); })
        .catch(() => toast('Não foi possível enviar agora. Tente de novo.'))
        .finally(() => setSending(false));
      return;
    }
    try { navigator.clipboard.writeText(body).then(() => { toast('Relatório copiado: cole e envie para a equipe'); onClose(); }, () => toast('Não foi possível copiar')); }
    catch { toast('Não foi possível copiar'); }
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
        {!REPORT_ENDPOINT && !CLOUD_ENABLED && <p className="m-0 mt-2 text-[13px] text-[#9A98BE]">Ainda não há servidor de relatórios: o texto é copiado para você enviar à equipe.</p>}
        <button type="submit" disabled={sending} className={cx(PRIMARY, 'mt-4 w-full')}><TriangleAlert size={18} />{REPORT_ENDPOINT || CLOUD_ENABLED ? (sending ? 'Enviando…' : 'Enviar relatório') : 'Copiar relatório'}</button>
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
    status: (marker?.status ?? 'nao-verificado') as MapMarker['status'], chapter: marker?.chapter === undefined ? '' : String(marker.chapter),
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
      ...(catId === 'historia' && f.chapter !== '' ? { chapter: Number(f.chapter) } : {}),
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
          {catId === 'historia' && (
            <label className={L}>Capítulo
              <select value={f.chapter} onChange={e => set('chapter', e.target.value)} className={SELECT}>
                <option value="">Sem capítulo</option>{CHAPTERS.map(c => <option key={c.n} value={c.n}>{c.label}</option>)}
              </select>
            </label>
          )}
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

/* ---------- 7.7d Conta (login Google + sincronização) ---------- */
export function CloudModal({ cloud, onClose, toast, onModerar }: { cloud: ReturnType<typeof useCloudSync>; onClose(): void; toast(msg: string): void; onModerar?(): void }) {
  const [moderador, setModerador] = useState(false);
  useEffect(() => {
    if (!cloud.session || !onModerar) return;
    let vivo = true;
    rpcModerador<boolean>('sou_moderador').then(r => { if (vivo) setModerador(r === true); }, () => undefined);
    return () => { vivo = false; };
  }, [cloud.session, onModerar]);
  const st = { desligado: 'Desligada', sincronizando: 'Sincronizando…', sincronizado: 'Tudo salvo na nuvem', erro: 'Falha ao sincronizar (tentamos de novo na próxima mudança)' }[cloud.status];
  const [etapa, setEtapa] = useState<'email' | 'codigo'>('email');
  const [email, setEmail] = useState('');
  const [codigo, setCodigo] = useState('');
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [espera, setEspera] = useState(0);
  const [armado, setArmado] = useState(false);
  const codigoRef = useRef<HTMLInputElement>(null);
  useEffect(() => { if (espera <= 0) return; const t = setTimeout(() => setEspera(x => x - 1), 1000); return () => clearTimeout(t); }, [espera]);
  useEffect(() => { if (etapa === 'codigo') codigoRef.current?.focus(); }, [etapa]);
  const pedir = async () => {
    if (!emailValido(email)) { setErro('Digite um e-mail válido, como nome@exemplo.com.'); return; }
    setErro(''); setEnviando(true);
    try { await cloud.pedirCodigo(email); setEtapa('codigo'); setCodigo(''); setEspera(60); }
    catch (e) { setErro(mensagemDeErroConta(e)); }
    finally { setEnviando(false); }
  };
  const entrar = async () => {
    if (codigoLimpo(codigo).length < 6) { setErro('O código tem 6 números (ou mais). Confira no e-mail.'); return; }
    setErro(''); setEnviando(true);
    try { await cloud.entrarComCodigo(email, codigo); toast(`Pronto! Seu progresso agora fica salvo na conta ${email.trim().toLowerCase()}`); onClose(); }
    catch (e) { setErro(mensagemDeErroConta(e)); }
    finally { setEnviando(false); }
  };
  const apagar = async () => {
    if (!armado) { setArmado(true); return; }
    setEnviando(true); setErro('');
    try { await cloud.apagarConta(); toast('Conta apagada. O progresso deste navegador continua aqui.'); onClose(); }
    catch (e) { setErro((e as Partial<ErroConta>).status === 404 ? 'O servidor ainda não tem a função de apagar conta (falta rodar o supabase/schema.sql atualizado). Peça ao responsável pelo site.' : mensagemDeErroConta(e)); }
    finally { setEnviando(false); setArmado(false); }
  };
  const ERRO = erro && <p role="alert" className="m-0 mt-3 rounded-xl border border-[#FF4D6D]/45 bg-[#FF4D6D]/10 px-3 py-2.5 text-sm" data-erro-conta>{erro}</p>;
  return (
    <Modal title={cloud.session ? 'Sua conta' : 'Entrar com e-mail'} onClose={onClose}>
      <div className="px-5 pb-5 pt-2">
        {cloud.session ? (
          <>
            <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[.03] px-3 py-3" data-conta-logada>
              <span className="ff-display grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gradient-to-br from-[#FF5E62] to-[#FF2A85] text-[20px] text-white">{(cloud.session.user.email[0] ?? '?').toUpperCase()}</span>
              <span className="min-w-0 flex-1"><b className="block truncate">{cloud.session.user.email}</b>
                <small className={cx('flex items-center gap-1.5 text-[13px]', cloud.status === 'erro' ? 'text-[#FF7B00]' : 'text-[#C4C2E0]')}>
                  {cloud.status === 'sincronizando' ? <RefreshCw size={13} className="animate-spin" /> : cloud.status === 'erro' ? <CloudOff size={13} /> : <Cloud size={13} />}{st}</small></span>
            </div>
            <p className="m-0 mt-3 text-sm leading-relaxed text-[#C4C2E0]">Achados, notas, marcadores pessoais e atalhos ficam guardados na sua conta. Entre com o mesmo e-mail no celular, no PC ou na segunda tela: o progresso junta sozinho.</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button onClick={() => void cloud.sincronizar()} className={MODAL_BTN} disabled={cloud.status === 'sincronizando'}><RefreshCw size={17} />Sincronizar agora</button>
              <button onClick={() => { cloud.logout(); toast('Você saiu. O progresso continua neste navegador.'); onClose(); }} className={MODAL_BTN}><LogOut size={17} />Sair</button>
              {moderador && onModerar && <button onClick={onModerar} className={MODAL_BTN} data-abrir-moderar><ListChecks size={17} />Moderar dicas</button>}
            </div>
            {ERRO}
            <details className="mt-5 rounded-xl border border-white/10 px-3.5 py-2.5">
              <summary className="cursor-pointer text-sm font-semibold text-[#C4C2E0]">Apagar minha conta</summary>
              <p className="m-0 mt-2 text-sm leading-relaxed text-[#C4C2E0]">Apaga o seu e-mail e o progresso guardado na nuvem, de vez. O progresso deste navegador continua aqui.</p>
              <button onClick={() => void apagar()} disabled={enviando} data-apagar-conta
                className={cx(MODAL_BTN, 'mt-2.5', armado && 'border-[#FF4D6D] bg-[#FF4D6D] text-white hover:bg-[#FF4D6D]')}><Trash2 size={17} />{armado ? 'Confirmar: apagar a conta' : 'Apagar conta'}</button>
            </details>
          </>
        ) : etapa === 'email' ? (
          <form onSubmit={e => { e.preventDefault(); void pedir(); }} data-etapa="email">
            <p className="m-0 text-sm leading-relaxed text-[#C4C2E0]">O mapa funciona sem conta: seu progresso já fica salvo neste navegador. Entrando, ele fica guardado na nuvem e aparece em qualquer aparelho. <b className="text-[#F4F2FF]">Sem senha:</b> mandamos um código para o seu e-mail.</p>
            <label className="mt-4 block text-sm font-semibold">Seu e-mail
              <input type="email" inputMode="email" autoComplete="email" required maxLength={254} value={email} onChange={e => setEmail(e.target.value)} placeholder="nome@exemplo.com" className={cx(FIELD, 'h-12')} autoFocus />
            </label>
            {ERRO}
            <button type="submit" disabled={enviando} className={cx(PRIMARY, 'mt-4 h-12 w-full text-[15px]')}>{enviando ? <RefreshCw size={18} className="animate-spin" /> : <LogIn size={18} />}Receber código de entrada</button>
            {cloud.google && (
              <>
                <p className="my-3 flex items-center gap-3 text-[13px] text-[#9A98BE]"><span className="h-px flex-1 bg-white/10" />ou<span className="h-px flex-1 bg-white/10" /></p>
                <button type="button" onClick={cloud.loginGoogle} className={cx(MODAL_BTN, 'w-full justify-center')}>Entrar com Google</button>
              </>
            )}
          </form>
        ) : (
          <form onSubmit={e => { e.preventDefault(); void entrar(); }} data-etapa="codigo">
            <p className="m-0 text-sm leading-relaxed text-[#C4C2E0]">Mandamos um código para <b className="break-all text-[#F4F2FF]">{email.trim().toLowerCase()}</b>. Digite aqui, ou toque no link do e-mail neste aparelho.</p>
            <label className="mt-4 block text-sm font-semibold">Código do e-mail
              <input ref={codigoRef} type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]*" maxLength={10} value={codigo} onChange={e => setCodigo(codigoLimpo(e.target.value))}
                placeholder="000000" className={cx(FIELD, 'h-14 text-center font-mono text-[26px] tracking-[.35em]')} aria-describedby="dica-codigo" />
            </label>
            {ERRO}
            <button type="submit" disabled={enviando} className={cx(PRIMARY, 'mt-4 h-12 w-full text-[15px]')}>{enviando ? <RefreshCw size={18} className="animate-spin" /> : <Check size={18} />}Entrar</button>
            <div className="mt-3 flex flex-wrap justify-between gap-2">
              <button type="button" onClick={() => void pedir()} disabled={espera > 0 || enviando} className={cx(SMALL_BTN, 'disabled:opacity-50')}>{espera > 0 ? `Reenviar em ${espera} s` : 'Reenviar código'}</button>
              <button type="button" onClick={() => { setEtapa('email'); setErro(''); }} className={SMALL_BTN}>Usar outro e-mail</button>
            </div>
            <p id="dica-codigo" className="m-0 mt-3 text-[13px] text-[#9A98BE]">Não chegou em 1 minuto? Olhe o spam ou a aba Promoções.</p>
          </form>
        )}
        <p className="m-0 mt-5 text-[13px] text-[#9A98BE]">Guardamos só o seu e-mail e o seu progresso no mapa. Veja a <a className="underline underline-offset-4 hover:text-[#F4F2FF]" href="privacidade.html" target="_blank" rel="noopener">política de privacidade</a>.</p>
      </div>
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

export function NovidadesModal({ onClose }: { onClose(): void }) {
  const [lista, setLista] = useState<Novidade[] | 'erro' | null>(null);
  useEffect(() => {
    let vivo = true;
    fetch('data/novidades.json', { cache: 'no-cache' }).then(r => (r.ok ? r.json() : Promise.reject(new Error(String(r.status)))))
      .then(j => { if (vivo) setLista(novidadesValidas(j) ?? 'erro'); }, () => { if (vivo) setLista('erro'); });
    return () => { vivo = false; };
  }, []);
  return (
    <Modal title="Novidades" onClose={onClose} wide>
      <div className="px-5 pb-5 pt-2" data-novidades>
        <p className="m-0 text-[15px] text-[#C4C2E0]">Você está na versão <b className="text-[#FFB84D]">{VERSAO}</b> ({VERSAO_TITULO}). Cada versão inclui tudo o que veio antes.</p>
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

export function HelpModal({ onClose, onNovidades, onPix, onQr, onInstalar }: { onClose(): void; onNovidades(): void; onPix(): void; onQr(): void; onInstalar?: () => void }) {
  const KEYS: [string, string][] = [
    ['/', 'Buscar'], ['Esc', 'Fechar painel ou janela, cancelar marcador'], ['?', 'Abrir esta ajuda'], ['N', 'Com uma ficha aberta: ir para o próximo que falta da mesma camada'],
    ['Duplo clique', 'Aproximar no ponto'], ['Roda do mouse', 'Zoom'], ['Arrastar', 'Mover o mapa'], ['Pinça', 'Zoom no celular'],
  ];
  const FAQ: [string, string][] = [
    ['Onde meu progresso fica salvo?', 'Neste navegador, automaticamente. Para não perder e ter em qualquer aparelho, toque em “Entrar” e use o seu e-mail: o progresso fica na nuvem. Sem conta, dá para levar com “Exportar / Importar progresso”.'],
    ['Como funciona o login?', 'Só com o e-mail, sem senha: você digita o e-mail, recebe um código de 6 números e digita no mapa (ou toca no link do e-mail no mesmo aparelho). No outro aparelho, entre com o mesmo e-mail e o progresso junta sozinho. Dá para apagar a conta em “Sua conta”.'],
    ['Como marco um achado?', 'Abra o pin e toque em “Marcar como visitado”, ou toque no círculo ao lado do item na lista da subcategoria (painel Camadas).'],
    ['O que são marcadores pessoais?', 'Pins que só você vê, com nome, cor e nota. Use a estrela no dock (a barra de ferramentas do lado) ou “Novo” no painel Camadas.'],
    ['Achei um ponto errado. E agora?', 'Abra o pin e use “Reportar problema neste ponto”.'],
    ['Por que o mapa abre sem pins?', 'Para você ver só o que interessa agora. Ligue pela barra de cima (Só os importantes, Mostrar tudo, ou um grupo), pela busca ou pelas ferramentas. “Continuar de onde parei” volta as camadas da última visita, e “Só o mapa” fecha o convite.'],
    ['Como vejo só uma coisa no mapa?', 'Toque no chip dela na barra de cima (Relógios, Cofres, Meteoritos…): o mapa mostra só aquilo e enquadra os pins. Tocar de novo no mesmo chip limpa o mapa. Para juntar dois grupos, segure Shift ou Ctrl e clique. “Limpar mapa” tira todos os pins.'],
    ['O que é a segunda linha de filtros?', 'Quando só um grupo está no mapa, aparece embaixo da barra uma linha com os filtros dele: em Carros, superesportivos e luxo, off-road, motos, aviões e barcos; em Grana e roubos, a segurança e quem precisa do bloqueador de tinta; em Estilo, o que a loja vende (calçados, acessórios…) e a faixa de preço; em Operações ilegais, a gangue; em Animais, a espécie; em Eventos, o tipo de evento. Tocando numa opção, o mapa mostra só aquilo.'],
    ['Onde ficam comer e beber, transporte e prédios?', 'No botão “Mais”, no fim da barra de filtros. São pontos para consultar (não contam para os 100%). Em “Filtros”, dá para ver só um condado, só os pins com foto real ou só os da Ultimate Edition.'],
    ['Por que uma revista ou carta aparece em vários lugares?', 'O mesmo título pode estar em mais de um ponto do mapa, e as cartas têm versões de cor e raridade. Por isso uma coleção pode ter mais pins que itens. A ficha avisa quando o título aparece em vários lugares e mostra todos.'],
    ['Onde vejo todos os roubos e colecionáveis?', 'Nas abas Roubos e Colecionáveis, no topo. Roubos lista tudo que dá para roubar, com quanto rende e a segurança (o que ainda não se sabe aparece como “a confirmar”). Colecionáveis mostra cada coleção com o seu progresso. Tocando num item, o mapa vai direto ao ponto, com o pin em destaque.'],
    ['O que quer dizer cada desenho de pin?', 'Cada tipo tem o seu: carro de luxo e carro comum, banco, joalheria, cofre, grana, relógio, meteorito, easter egg, cada animal, as lojas, os eventos… A “Legenda” (canto de baixo, ou no painel Camadas) mostra todos.'],
    ['Como uso a rota de coleta?', 'No dock (a barra do lado; no celular, embaixo), abra “Rota de coleta”, escolha o que coletar e quantas paradas. A rota começa onde você marcou “Estou aqui” (ou no centro do mapa) e é em linha reta. Com o mapa limpo, ela usa os itens importantes. Na ficha de um pin, “Rota até aqui” traça a linha só até ele.'],
    ['Como comparo com um amigo?', 'Em “Comparar com amigo”, copie o seu link e mande. Quem abre vê o que só um ou só o outro achou. A lista vai dentro do próprio link, sem servidor.'],
    ['Por que alguns pins viram um círculo com número?', 'É o agrupamento: pins vizinhos se juntam quando o mapa está afastado. Toque no número para aproximar, ou desligue no painel Camadas, em “Ferramentas › Agrupar pins próximos”.'],
    ['Por que alguns pins não têm foto?', 'Só entra captura de verdade do jogo, nunca imagem inventada. Onde ainda não há, a ficha abre em “Onde fica no mapa” (um recorte aproximado do mapa com o pin no meio) e tem o botão para mandar uma foto.'],
    ['O que é o mapa de calor?', 'O botão de chama no dock pinta o mapa onde mais falta coisa para pegar: quanto mais quente, mais itens faltando. Com camadas ligadas, conta só elas; com o mapa limpo, conta tudo o que vale para os 100%.'],
    ['Como compartilho meu progresso?', 'No anel de progresso (topo), toque em “Compartilhar meu progresso”: o site monta uma imagem com a sua porcentagem e as categorias em que você mais avançou, pronta para postar.'],
    ['O que são Meus atalhos?', 'As camadas que você marcou com estrela (abra a categoria pela setinha para ver a estrela). O botão de alvo ao lado de cada categoria mostra só ela.'],
    ['Qual versão do site estou usando?', `A ${VERSAO}, de ${VERSAO_DATA.split('-').reverse().join('/')} (${VERSAO_TITULO})${DADOS_EM ? `, com os pontos das bases atualizados em ${dataCurta(DADOS_EM)}` : ''}. A versão só muda quando o site ganha funções novas; os pontos são atualizados todo dia. O número também aparece no rodapé do painel Camadas; toque nele (ou em “Novidades”, aqui embaixo) para ver o que mudou em cada versão.`],
    ['A barra de cima não cabe na tela. Como vejo o resto?', 'No computador: clique, segure e arraste a barra para os lados, use a roda do mouse em cima dela ou as setas ‹ › que aparecem nas pontas. No celular, é só deslizar o dedo. Vale para os filtros finos, os tipos de veículo, as fotos e as partes da ficha.'],
    ['O que são os “Carros raros e escondidos”?', 'São os veículos que a fonte diz que ficam em garagens fechadas, galpões, celeiros, hangares ou contêineres, que saem por etapas ou como prêmio (como o Cheetah dos murais 1010 e o carro das marcações de bueiro), e as variantes rosa, douradas, roxas e a homenagem ao Paul Walker. No mapa eles têm anel e selo roxo (escondido/por etapas) ou dourado (variante rara). Toque no chip “Carros raros e escondidos” na barra de cima, ou em Veículos › Raros para a lista com o passo a passo de cada um.'],
    ['O que é o número de acessos?', 'Quantas vezes o mapa foi aberto desde que o contador começou (a partir de 200). Cada aparelho conta no máximo uma vez a cada 30 minutos: atualizar a página ou abrir outra aba não soma. Não usa cookie nem guarda dado pessoal.'],
    ['Como funciona o passo a passo dos easter eggs e eventos?', 'Abra o pin: embaixo do nome aparece o tipo, como “Aparição Noturna - Gatilho de Horário/Clima” ou “Evento Aleatório - Múltiplas Etapas”. Em “Passo a passo” vêm os selos (horário, clima, missão, dinheiro), o que levar, os passos numerados, o que acontece, a recompensa, a referência explicada e os avisos. Tudo sai do texto das bases abertas; o que nenhuma fonte diz aparece como “a fonte ainda não diz”, sem inventar. Em “Easter eggs” e “Eventos aleatórios”, a segunda linha de filtros separa por tipo (Só ver, Interação, Horário, Etapas, Encontro, Pistas) e por série (Skunk Ape, OVNIs…).'],
    ['Como achar os easter eggs?', 'Na aba Easter eggs, “Por tema” mostra os 71 agrupados (filmes e séries, homenagens ao GTA, lendas da Flórida, sobrenatural, alienígenas, enigmas, debaixo d’água, bichos, crimes, curiosidades e +18). Na ficha de cada um: onde fica, o que aparece na foto, o que está por trás do segredo, o que mais tem no mesmo lugar (cartas, cofres, armas, meteoritos) e os outros segredos por perto. Os +18 avisam antes e a foto só aparece se você pedir.'],
    ['Como acho os carros em garagens, os rosa ou a homenagem ao Paul Walker?', 'Toque em “Carros e veículos” na barra de cima: na segunda linha aparecem “Em garagens”, “Carros rosa”, “Homenagens” e “Só à noite”. Na ficha de cada veículo, “Onde e como pegar” diz se ele fica numa garagem, se precisa do clonador de chave e se tem rastreador, sempre como a base aberta descreve.'],
    ['Como evito spoiler da história?', 'Em Camadas › História › Missões principais, escolha “Sem spoiler” e diga em que capítulo você está. Os nomes das missões (e dos capítulos) que vêm depois ficam escondidos; toque em “ver” se quiser ver um. Ao marcar uma missão de um capítulo à frente como feita, o site entende que você chegou lá. A escolha fica só no seu navegador.'],
    ['O que é o botão “Novos”?', 'As bases abertas ganham pontos quase todo dia. Quando você volta ao site, o botão “Novos” na barra de filtros mostra só o que entrou desde a sua última visita. O site guarda no seu navegador um resumo do que você já viu, nada sai do aparelho.'],
    ['Dá para usar como aplicativo?', 'Dá. No Android e no computador (Chrome ou Edge), toque em “Instalar o app” (em Dúvidas e atalhos, no rodapé do painel Camadas ou, no celular, em Mais). No iPhone, abra no Safari, toque em Compartilhar › Adicionar à Tela de Início. Depois da primeira visita, ele abre até sem internet.'],
    ['Como funciona a ficha no celular?', 'Ela abre baixa, só com o nome e os botões (Visitado, Próximo, rota), para o mapa continuar à vista. Toque no nome ou arraste a alça para cima para ver tudo; arraste para baixo para baixar ou fechar.'],
    ['O que é “Aproveite: falta perto daqui”?', 'Na ficha de um ponto, a lista do que ainda falta para os 100% em volta dele, do mais perto ao mais longe, de qualquer categoria. Assim você pega tudo de uma vez quando passa pela área.'],
    ['Para que serve o botão “Próximo”?', 'Depois de marcar um ponto como visitado, ele aparece no rodapé da ficha e leva ao que falta da mesma camada mais perto dali (o próximo meteorito, o próximo relógio…). No computador, a tecla N faz o mesmo.'],
    ['Preciso pagar ou criar conta?', 'Não. Tudo é gratuito e funciona sem cadastro. A conta (com e-mail, sem senha) é opcional e só serve para guardar o progresso na nuvem e levar para outros aparelhos.'],
    ['Como cadastro pontos reais?', 'No painel Camadas, ligue “Ferramentas › Modo editor”. Clique no mapa para criar, use Editar/Mover/Excluir no painel do pin e exporte o JSON em “Dados e mapa-base”. Publique o arquivo como data/markers.json.'],
  ];
  return (
    <Modal title="Dúvidas e atalhos" onClose={onClose}>
      <div className="px-5 pb-5 pt-2">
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
/** Texto que vai para a DM quando o site não tem a nuvem ligada. */
export function textoDaDica(m: Pick<MapMarker, 'id' | 'title'>, pergunta: string | null, texto: string, apelido: string) {
  return [`Dica para o O Corre (mapa do GTA VI)`, `Ponto: ${m.title} (${m.id})`, pergunta ? `Sobre: ${pergunta}` : '', '', texto.trim(), apelido.trim() ? `\n— ${apelido.trim()}` : ''].filter((l, i) => l || i === 3).join('\n');
}
export function ContribuirModal({ marker, perguntas, onClose, toast }: { marker: MapMarker; perguntas: string[]; onClose(): void; toast(m: string): void }) {
  const [sobre, setSobre] = useState(perguntas[0] ?? '');
  const [texto, setTexto] = useState('');
  const [apelido, setApelido] = useState('');
  const [proprias, setProprias] = useState(false);
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [feito, setFeito] = useState<'' | 'enviada' | 'copiada'>('');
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
    const pergunta = sobre || null;
    if (!CLOUD_ENABLED) {
      const ok = await copiarTexto(textoDaDica(marker, pergunta, limpo, apelido));
      window.open(AUTOR.instagram, '_blank', 'noopener');
      setFeito('copiada'); if (!ok) toast('Não deu para copiar: selecione o texto e copie à mão.');
      return;
    }
    setEnviando(true);
    try { await enviarDica({ pin: marker.id, texto: limpo, pergunta, apelido: apelido.trim() || null }); setFeito('enviada'); }
    catch (x) { setErro(mensagemDeErroDica(x)); }
    finally { setEnviando(false); }
  };
  if (feito) return (
    <Modal title="Valeu!" onClose={onClose}>
      <div className="px-5 pb-5 pt-2 text-[15px] leading-relaxed text-[#C4C2E0]" data-dica-feita={feito}>
        {feito === 'enviada'
          ? <p className="m-0">Recebemos a sua dica para <b className="text-[#F4F2FF]">{marker.title}</b>. Ela aparece em “A comunidade conta” depois que um moderador ler.</p>
          : <p className="m-0">O texto da dica foi copiado. No Instagram que abriu, mande uma mensagem para <b className="text-[#F4F2FF]">{AUTOR.nome}</b> e cole. Se a dica conferir, ela entra no mapa.</p>}
        <button className={cx(MODAL_BTN, 'mt-4')} onClick={onClose}><Check size={17} />Fechar</button>
      </div>
    </Modal>
  );
  return (
    <Modal title="Eu sei como faz" onClose={onClose}>
      <form className="px-5 pb-5 pt-2" onSubmit={e => { e.preventDefault(); void enviar(); }} data-contribuir>
        <p className="m-0 text-sm text-[#C4C2E0]">Conte o que a gente ainda não sabe sobre <b className="text-[#F4F2FF]">{marker.title}</b>. Um moderador lê antes de a dica aparecer para todo mundo.</p>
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
        <p className="m-0 mt-1 text-[12px] text-[#9A98BE]">Não ponha nome completo, e-mail nem telefone. Em branco, aparece “por um jogador”.</p>
        <label className="mt-3 flex items-start gap-2.5 text-[14px] text-[#C4C2E0]">
          <input type="checkbox" checked={proprias} onChange={e => setProprias(e.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-[#A3E635]" data-proprias />
          <span>Escrevi com as minhas palavras, pelo que vi no jogo. Não copiei de outro site, guia ou vídeo.</span>
        </label>
        {erro && <p role="alert" className="m-0 mt-3 rounded-xl border border-[#FF4D6D]/45 bg-[#FF4D6D]/10 px-3 py-2.5 text-sm" data-erro-dica>{erro}</p>}
        <button type="submit" disabled={enviando} className={cx(PRIMARY, 'mt-4 w-full')}>
          {enviando ? <RefreshCw size={18} className="animate-spin" /> : CLOUD_ENABLED ? <Send size={18} /> : <Copy size={18} />}
          {CLOUD_ENABLED ? (enviando ? 'Enviando…' : 'Enviar dica') : `Copiar e abrir o Instagram (${AUTOR.nome})`}
        </button>
        {!CLOUD_ENABLED && <p className="m-0 mt-2 text-[13px] text-[#9A98BE]">Este site ainda não recebe dicas direto: o texto é copiado para você mandar por mensagem.</p>}
      </form>
    </Modal>
  );
}

/** Fila de moderação: só aparece para quem está na tabela moderadores (supabase/schema.sql). */
export function ModerarModal({ onClose, onOpen, toast }: { onClose(): void; onOpen(id: string): void; toast(m: string): void }) {
  const [aba, setAba] = useState<'pendente' | 'aprovado'>('pendente');
  const [lista, setLista] = useState<DicaPendente[] | null>(null);
  const [edicao, setEdicao] = useState<Record<number, string>>({});
  const [erro, setErro] = useState('');
  const [ocupado, setOcupado] = useState<number | null>(null);
  useEffect(() => {
    let vivo = true; setLista(null); setErro('');
    rpcModerador<DicaPendente[]>('listar_contribuicoes', { p_status: aba, p_limite: 100 })
      .then(r => { if (vivo) setLista(Array.isArray(r) ? r : []); })
      .catch(e => { if (vivo) { setLista([]); setErro(mensagemDeErroDica(e)); } });
    return () => { vivo = false; };
  }, [aba]);
  const decidir = async (d: DicaPendente, status: 'aprovado' | 'recusado') => {
    setOcupado(d.id); setErro('');
    const novo = (edicao[d.id] ?? d.texto).replace(/\s+/g, ' ').trim();
    try {
      await rpcModerador('moderar_contribuicao', { p_id: d.id, p_status: status, p_texto: novo !== d.texto ? novo : null });
      setLista(l => (l ?? []).filter(x => x.id !== d.id));
      toast(status === 'aprovado' ? 'Dica aprovada: já aparece no ponto.' : aba === 'aprovado' ? 'Dica tirada do ar.' : 'Dica recusada.');
    } catch (e) { setErro(mensagemDeErroDica(e)); }
    finally { setOcupado(null); }
  };
  const nomeDe = (pin: string) => markersData.find(x => x.id === pin)?.title ?? pin;
  return (
    <Modal title="Moderar dicas" onClose={onClose} wide>
      <div className="px-5 pb-5 pt-2" data-moderar>
        <div className="flex flex-wrap items-center gap-1.5" role="tablist">
          {(['pendente', 'aprovado'] as const).map(a => (
            <button key={a} role="tab" aria-selected={aba === a} onClick={() => setAba(a)} data-aba-moderar={a}
              className={cx('h-9 rounded-full border px-3 text-sm font-semibold', FOCUS, aba === a ? 'border-[#A3E635]/70 bg-[#A3E635]/15 text-[#F4F2FF]' : 'border-[#272B4D] text-[#C4C2E0]')}>{a === 'pendente' ? 'Esperando' : 'No ar'}</button>
          ))}
          <a href="estatisticas.html" target="_blank" rel="noopener" className={cx(SMALL_BTN, 'ml-auto')}><ExternalLink size={14} />Acessos por dia</a>
        </div>
        {erro && <p role="alert" className="m-0 mt-3 rounded-xl border border-[#FF4D6D]/45 bg-[#FF4D6D]/10 px-3 py-2.5 text-sm">{erro}</p>}
        {lista === null ? <p className="m-0 mt-4 flex items-center gap-2 text-sm text-[#9A98BE]"><RefreshCw size={15} className="animate-spin" />Carregando…</p>
          : !lista.length ? <p className="m-0 mt-4 text-sm text-[#9A98BE]" data-fila-vazia>{aba === 'pendente' ? 'Nenhuma dica esperando. Tudo em dia.' : 'Nenhuma dica no ar ainda.'}</p>
          : (
            <ul className="m-0 mt-3 grid list-none gap-3 p-0">
              {lista.map(d => (
                <li key={d.id} className="rounded-xl border border-white/10 bg-white/[.03] p-3" data-dica-pendente={d.id}>
                  <p className="m-0 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-[#9A98BE]">
                    <button className="font-bold text-[#7FE3F7] underline-offset-4 hover:underline" onClick={() => { onOpen(d.pin_id); onClose(); }}>{nomeDe(d.pin_id)}</button>
                    <span>· {dataCurta(d.criado_em)}</span><span>· {d.apelido || 'sem apelido'}</span>{d.logado && <span className="text-[#A3E635]">· com conta</span>}
                  </p>
                  {d.pergunta && <p className="m-0 mt-1 text-[13px] text-[#C4C2E0]">Sobre: <b>{d.pergunta}</b></p>}
                  <textarea value={edicao[d.id] ?? d.texto} onChange={e => setEdicao(x => ({ ...x, [d.id]: e.target.value }))} rows={3} maxLength={LIMITE_DICA.max}
                    className={cx(FIELD, 'resize-y py-2 text-[14px]')} aria-label="Texto da dica (dá para corrigir antes de aprovar)" />
                  <div className="mt-2 flex flex-wrap gap-2">
                    {aba === 'pendente' && <button className={cx(SMALL_BTN, 'border-[#A3E635]/50 text-[#D9F99D]')} disabled={ocupado === d.id} onClick={() => void decidir(d, 'aprovado')} data-aprovar><Check size={14} />Aprovar</button>}
                    <button className={SMALL_BTN} disabled={ocupado === d.id} onClick={() => void decidir(d, 'recusado')} data-recusar><X size={14} />{aba === 'pendente' ? 'Recusar' : 'Tirar do ar'}</button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        <p className="m-0 mt-4 text-[12px] leading-snug text-[#9A98BE]">Antes de aprovar: a dica é de quem jogou (não copiada de outro guia), não tem dado pessoal nem ofensa e não contradiz o que o mapa já mostra sem motivo.</p>
      </div>
    </Modal>
  );
}
