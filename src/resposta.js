/*
 * Resposta direta da busca (3.33): a frase do topo da busca ("O mullet platinado… em Port Gellhorn") e o texto do
 * botão Ouvir. As frases saem só dos dados do mapa (nome, onde fica, tipo, quantos): nada é adivinhado aqui, e a IA
 * nunca escreve onde fica um ponto. Arquivo em JS puro para os testes usarem.
 */

/** "1 ponto", "47 pontos", "1.234 pontos". */
export const contagem = (n, um, varios) => `${Number(n).toLocaleString('pt-BR')} ${n === 1 ? um : varios}`;

/** Texto para a voz: "Port Gellhorn · Kelly County" → "Port Gellhorn, Kelly County"; sem aspas nem espaços sobrando. */
export const paraFala = t => String(t ?? '').replace(/\s*·\s*/g, ', ').replace(/[“”"«»]/g, '').replace(/\s+/g, ' ').trim();

/** Abreviações que não terminam frase ("farol de St. Andrews", "Dr. Fulano"). */
const ABREVIACOES = new Set(['st', 'dr', 'dra', 'sr', 'sra', 'srta', 'mt', 'av', 'jr', 'ft', 'mr', 'mrs', 'ms', 'no', 'n', 'vol', 'pt', 'mx']);
/**
 * A primeira frase de uma descrição (até `max` letras); vazio se não tiver uma frase curta. Descrição que ainda está
 * em inglês ("texto da fonte, em inglês") fica de fora: a resposta é lida em português.
 */
export function primeiraFrase(t, max = 160) {
  const s = String(t ?? '').replace(/\s+/g, ' ').trim();
  if (!s || /texto da fonte, em ingl[eê]s/i.test(s)) return '';
  let fim = s.length;
  for (const m of s.matchAll(/[.!?](?=\s+["“(]?\p{Lu})/gu)) {
    const antes = s.slice(0, m.index).match(/([\p{L}\p{N}]+)$/u)?.[1]?.toLowerCase() ?? '';
    if (m[0] === '.' && (ABREVIACOES.has(antes) || antes.length === 1)) continue;
    fim = m.index + 1; break;
  }
  const f = s.slice(0, fim).trim();
  if (f.length > max) return '';
  return /[.!?]$/.test(f) ? f : `${f}.`;
}

const ponto = t => (/[.!?]$/.test(t) ? t : `${t}.`);

/**
 * Um ponto só. `visual` = { nome, personagem: 'Jason' | 'Lucia' | null, tatuagem } para as revistas de estilo.
 * Devolve { titulo, detalhe }.
 */
export function respostaPonto({ titulo, onde: ondeFica, camada, descricao, visual, feito }) {
  const onde = String(ondeFica ?? '').replace(/\s*·\s*/g, ', ');
  const aonde = onde ? ` em ${onde}` : '';
  if (visual) {
    const de = visual.personagem ? `É um visual ${visual.personagem === 'Lucia' ? 'da' : 'do'} ${visual.personagem}.`
      : visual.tatuagem ? '' : 'A fonte não diz se é do Jason ou da Lucia.';
    return {
      titulo: `Você libera “${visual.nome}” pegando uma revista de estilo${aonde}.`,
      detalhe: [de, feito ? 'Você já marcou esta como feita.' : ''].filter(Boolean).join(' '),
    };
  }
  const frase = primeiraFrase(descricao);
  return {
    titulo: onde ? `${titulo} fica em ${onde}.` : ponto(titulo),
    detalhe: [camada ? ponto(camada) : '', frase, feito ? 'Você já marcou este como feito.' : ''].filter(Boolean).join(' '),
  };
}

/** Um veículo do catálogo: onde aparece (pins com lugar), onde procurar ou "carro de trânsito". */
export function respostaVeiculo({ titulo, classe, pins, ondeProcurar }) {
  return {
    titulo: `${titulo} é um veículo do catálogo${classe ? ` (${classe})` : ''}.`,
    detalhe: pins > 0 ? `Tem lugar marcado em ${contagem(pins, 'ponto', 'pontos')} do mapa.`
      : ondeProcurar ? `${ponto(ondeProcurar)} Não é um ponto exato do veículo.`
        : 'Carro de trânsito: aparece andando pelas ruas, sem lugar fixo.',
  };
}

/**
 * Muitos pontos. `camadas` = [[nome do tipo, quantos], …] do mais comum para o menos; `feitos` = quantos você já marcou.
 */
export function respostaGrupo({ n, busca, camadas, feitos }) {
  const [a, b] = camadas;
  let tipo = '';
  if (camadas.length === 1) tipo = `Todos do tipo ${a[0]}.`;
  else if (a && a[1] / n >= 0.6) tipo = `A maioria (${a[1].toLocaleString('pt-BR')}) é do tipo ${a[0]}.`;
  else if (a && b) tipo = `Os tipos mais comuns: ${a[0]} (${a[1]}) e ${b[0]} (${b[1]}).`;
  return {
    titulo: `Achei ${contagem(n, 'ponto', 'pontos')} no mapa para “${busca}”.`,
    detalhe: [tipo, feitos > 0 ? `Você já marcou ${feitos.toLocaleString('pt-BR')} de ${n.toLocaleString('pt-BR')}.` : ''].filter(Boolean).join(' '),
  };
}

/** Marca da vida real: { real: 'Porsche', gta: 'Pfister', digitado: 'porche' (se veio com erro), veiculos, lugares }. */
export function respostaMarca({ real, gta, digitado, veiculos, lugares }) {
  const corrigiu = digitado ? `Entendi “${digitado}” como ${real}. ` : '';
  const quantos = !veiculos ? 'Ainda não tem veículo dela no catálogo.'
    : `${veiculos === 1 ? 'É' : 'São'} ${contagem(veiculos, 'veículo', 'veículos')} no catálogo${lugares ? ` e ${contagem(lugares, 'lugar marcado', 'lugares marcados')} no mapa.` : '; nenhum tem lugar fixo no mapa ainda.'}`;
  return { titulo: `${real} não existe no GTA. A marca inspirada nela é a ${gta}.`, detalhe: corrigiu + quantos };
}
