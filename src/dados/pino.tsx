/*
 * 3.26: desenho do pin (formato da família + desenho do tipo) e do desenho solto (listas, chips, ficha).
 * O pin normal é escuro com traço na cor da família; o selecionado fica cheio na cor, com o desenho escuro.
 */
import { GLIFO_NO_PIN, VIEWBOX_PIN, type Familia } from './familias';
import type { Glifo } from './glifos';

const ESCURO = '#0B0B18';

export function DesenhoPino({ familia, glifo, largura = 36, cheio = false, traco = 2.3, className }: {
  familia: Familia; glifo: Glifo; largura?: number; cheio?: boolean; traco?: number; className?: string;
}) {
  const [d, f] = glifo, tinta = cheio ? ESCURO : familia.cor;
  return (
    <svg className={className} width={largura} height={Math.round(largura * 50 / 44 * 10) / 10} viewBox={VIEWBOX_PIN} aria-hidden="true">
      <path d={familia.shape} fill={cheio ? familia.cor : ESCURO} stroke={familia.cor} strokeWidth={2.2} strokeLinejoin="round" />
      <g transform={GLIFO_NO_PIN} stroke={tinta} fill="none" strokeWidth={traco} strokeLinecap="round" strokeLinejoin="round">
        {d ? <path d={d} /> : null}
        {f ? <path d={f} fill={tinta} stroke="none" /> : null}
      </g>
    </svg>
  );
}

/** Só o desenho do tipo (24×24), na cor pedida. */
export function DesenhoTipo({ glifo, size = 18, cor = 'currentColor', traco = 2 }: { glifo: Glifo; size?: number; cor?: string; traco?: number }) {
  const [d, f] = glifo;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={cor} strokeWidth={traco} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {d ? <path d={d} /> : null}
      {f ? <path d={f} fill={cor} stroke="none" /> : null}
    </svg>
  );
}

/** Só o formato da família (legenda, chips, painel Camadas). */
export function FormaFamilia({ familia, size = 18, cheio = true }: { familia: Familia; size?: number; cheio?: boolean }) {
  return (
    <svg width={size * 44 / 50} height={size} viewBox={VIEWBOX_PIN} aria-hidden="true">
      <path d={familia.shape} fill={cheio ? familia.cor : 'none'} stroke={familia.cor} strokeWidth={cheio ? 2 : 3} strokeLinejoin="round" />
    </svg>
  );
}

/** Brilho dourado dos raros. */
export function BrilhoRaro({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 1.5c.7 4.9 3.6 7.8 8.5 8.5-4.9.7-7.8 3.6-8.5 8.5-.7-4.9-3.6-7.8-8.5-8.5 4.9-.7 7.8-3.6 8.5-8.5Z" fill="#FFD84D" stroke="#0B0B18" strokeWidth={1.6} />
    </svg>
  );
}
