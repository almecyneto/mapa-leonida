#!/usr/bin/env node
/*
 * Exporta as listas completas de easter eggs e eventos aleatórios, no esquema unificado do guia (3.10),
 * com os nomes de campo pedidos para o portal: tipo_ativacao, prerequisitos (horario, clima, personagem…),
 * etapas [], recompensa_ou_referencia, alertas. Lê as bases publicadas em public/data/fontes/ (as mesmas
 * que o site usa), então roda sem internet. Não muda nenhum arquivo do projeto.
 *
 *   npm run exportar-guias                       grava em ./exportacao/ (easter-eggs.json, eventos-aleatorios.json, veiculos.json)
 *   npm run exportar-guias -- --saida=pasta      grava em outra pasta
 *   npm run exportar-guias -- --site=https://…   endereço usado nos links (padrão: o do site)
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expandirBase } from '../src/fontes/compactar.js';
import { semHistoriaMarcador } from '../src/fontes/sem-historia.js';
import { TIPOS_ATIVACAO, subtituloDe, nomeCompletoDe, rotuloTipo, ehVeiculo } from '../src/fontes/guias-rotulos.js';
import { TEMAS_EASTER } from '../src/dados/easter-eggs.js';
const TEMA = Object.fromEntries(TEMAS_EASTER.map(t => [t.id, t.label]));

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..');
const arg = n => (process.argv.find(a => a.startsWith(`--${n}=`)) ?? '').split('=').slice(1).join('=');
const SAIDA = resolve(arg('saida') || join(RAIZ, 'exportacao'));
const SITE = (arg('site') || 'https://www.onzeinicial.com.br/mapa-gta6').replace(/\/+$/, '');
const pkg = JSON.parse(readFileSync(join(RAIZ, 'package.json'), 'utf8'));
const pasta = join(RAIZ, 'public', 'data', 'fontes');
const idx = existsSync(join(pasta, 'index.json')) ? JSON.parse(readFileSync(join(pasta, 'index.json'), 'utf8')) : { fontes: [] };
const pontos = [];
for (const f of idx.fontes ?? []) {
  const p = join(pasta, f.arquivo);
  if (existsSync(p)) for (const m0 of expandirBase(JSON.parse(readFileSync(p, 'utf8')))) { const m = semHistoriaMarcador(m0); if (m) pontos.push({ ...m, _fonte: f }); } // zero spoiler (3.23)
}

// condados (src/dados/regioes.ts, lido como texto para não precisar do TypeScript aqui): o mesmo cálculo do app
const REGIOES = [...readFileSync(join(RAIZ, 'src', 'dados', 'regioes.ts'), 'utf8').matchAll(/id: '([a-z-]+)', label: '([^']+)'[\s\S]*?poly: (\[\[[\d,\s[\]]+\]\])/g)]
  .map(m => ({ id: m[1], label: m[2], poly: JSON.parse(m[3]) }));
const dentro = ([x, y], poly) => { let d = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) d = !d; } return d; };
const regiaoDe = c => (Array.isArray(c) ? REGIOES.find(r => dentro(c, r.poly))?.label ?? null : null);

const ESQUEMA = {
  tipo_ativacao: Object.fromEntries(Object.entries(TIPOS_ATIVACAO).map(([k, v]) => [k, `${v.label}: ${v.dica}`])),
  veiculos: 'metodo_obtencao (o tipo de ativação do carro: Estacionado no Local, Dentro de Garagem, Escondido em Lugar Fechado, Dentro de Contêiner, Recompensa de Desafio ou Missão, Obtenção por Etapas, Só em Certo Horário, Via Evento ou Missão, Aparece às Vezes, Encomenda), variante (homenagem, rosa, dourada, roxa, única) e raridade { nivel: secreto | raro, motivos [] }',
  prerequisitos: 'horario, clima, personagem, itens [] e outros []; null = a fonte não diz (sem spoiler: nada da história)',
  etapas: 'passo a passo numerado, em português, na ordem',
  recompensa_ou_referencia: 'desfecho [], recompensa [], dinheiro (ganho, em $ do jogo), custo (o que a cena pede), itens [] (pontos ligados), referencia + explicacao (referência cultural), relatos [] (relatos de jogadores, não confirmados)',
  alertas: 'avisos que a fonte dá (evento que continua dias depois, item que some, posição aproximada…)',
  falta_saber: 'o que nenhuma fonte aberta diz ainda (não é inventado)',
  easter_eggs: 'temas (o 1º é o principal), na_foto (o que aparece na captura da própria base), contexto [] (o filme, a lenda ou o lugar real por trás, escrito pelo O Corre), acesso (como chegar), adulto (+18)',
  local: 'onde fica: area, lugar (o lugar com nome colado ou perto), colado, lugar_inspirado_em (a inspiração real desse lugar, segundo a Open GTA 6 Map)',
  no_mesmo_lugar: 'outros pontos da base colados a este (cartas, cofres, armas, meteoritos, revistas, veículos), com link para o mapa',
};
/* o que mais a base marca colado ao ponto (até 3 unidades do mapa), sem o que só enche (o mesmo critério do painel) */
const SO_ENCHE = new Set(['basquete', 'ponte']); // 3.25: caixa eletrônico, recarga, ônibus, posto e prédio saíram do mapa
const noMesmoLugar = m => (Array.isArray(m.coordinates) ? pontos.filter(x => x.id !== m.id && Array.isArray(x.coordinates) && !SO_ENCHE.has(x.subcategory)
  && Math.hypot(x.coordinates[0] - m.coordinates[0], x.coordinates[1] - m.coordinates[1]) <= 3)
  .sort((a, b) => Math.hypot(a.coordinates[0] - m.coordinates[0], a.coordinates[1] - m.coordinates[1]) - Math.hypot(b.coordinates[0] - m.coordinates[0], b.coordinates[1] - m.coordinates[1])).slice(0, 20) : []);
const nulo = v => (v === undefined || v === '' || (Array.isArray(v) && !v.length) ? null : v);
function item(m) {
  const g = m.guia, rr = g?.recompensaOuReferencia ?? {}, p = g?.prerequisitos ?? {};
  return {
    id: m.id,
    nome: m.title,
    nome_completo: nomeCompletoDe(m.title, g, m.subcategory),
    subtitulo: subtituloDe(g, m.subcategory) || null,
    categoria: ehVeiculo(m.subcategory) ? (m.subcategory === 'wyman' ? 'Peça de carro do Wyman' : m.subcategory === 'encomenda' ? 'Encomenda de veículo' : 'Veículo') : m.subcategory === 'easter' ? 'Easter Egg' : 'Evento Aleatório',
    tipo_ativacao: g ? rotuloTipo(g.tipoAtivacao, m.subcategory) : null,
    ...(m.subcategory === 'easter' ? {
      temas: (g?.temas ?? []).map(t => TEMA[t] ?? t),
      tema_principal: g?.temas?.[0] ? (TEMA[g.temas[0]] ?? g.temas[0]) : null,
      adulto: !!g?.adulto,
      na_foto: g?.naFoto ?? null,
      contexto: g?.contexto ?? [],
      acesso: g?.acesso ?? null,
    } : {}),
    local: g?.local ? { area: g.local.area ?? null, lugar: g.local.lugar?.nome ?? null, colado: g.local.lugar?.junto ?? null, lugar_inspirado_em: g.local.lugar?.inspirado ?? null, link_lugar: g.local.lugar?.id ? `${SITE}/#${g.local.lugar.id}` : null } : null,
    no_mesmo_lugar: noMesmoLugar(m).map(x => ({ id: x.id, nome: x.title, camada: x.subcategory, link: `${SITE}/#${x.id}` })),
    ...(ehVeiculo(m.subcategory) ? {
      metodo_obtencao: g ? rotuloTipo(g.tipoAtivacao, m.subcategory) : null,
      variante: g?.variante ?? null,
      raro: !!g?.raridade,
      raridade: g?.raridade ? { nivel: g.raridade.nivel === 'secreto' ? 'secreto (escondido ou por etapas)' : 'raro (variante especial)', motivos: g.raridade.motivos } : null,
    } : {}),
    tipo_ativacao_id: g?.tipoAtivacao ?? null,
    prerequisitos: { horario: nulo(p.horario), clima: nulo(p.clima), personagem: nulo(p.personagem), itens: nulo(p.itens), outros: nulo(p.outros) },
    etapas: g?.etapas ?? [],
    recompensa_ou_referencia: {
      desfecho: nulo(rr.desfecho), recompensa: nulo(rr.recompensa), dinheiro: rr.dinheiro ?? null, custo: rr.custo ?? null, itens: nulo(rr.itens),
      referencia: nulo(rr.referencia), explicacao: nulo(rr.explicacao), referencia_confirmada: rr.referencia ? rr.confirmada !== false : null, relatos: nulo(rr.relatos),
    },
    alertas: g?.alertas ?? [],
    dicas: g?.dicas ?? [],
    falta_saber: g?.faltaSaber ?? [],
    serie: g?.cadeia ? { id: g.cadeia.id, nome: g.cadeia.nome, total: g.cadeia.total ?? null } : null,
    ligados: (g?.ligados ?? []).map(l => ({ id: l.id, nome: l.titulo, link: `${SITE}/#${l.id}` })),
    regiao: regiaoDe(m.coordinates),
    area: typeof m.ficha?.endereco === 'string' ? m.ficha.endereco : null,
    coordenadas: m.coordinates,
    link: `${SITE}/#${m.id}`,
    descricao_da_fonte: m.description || null,
    nome_na_fonte: m.tituloOriginal ?? m.title,
    foto: m.midia?.[0]?.src ?? null,
    verificado_pela_fonte: m.status === 'verificado',
    revisado_a_mao: !!g?.curado,
    fonte: m.fonte ?? m._fonte?.nome ?? null,
  };
}
const ordem = (a, b) => a.nome.localeCompare(b.nome, 'pt-BR') || a.id.localeCompare(b.id);
mkdirSync(SAIDA, { recursive: true });
const LISTAS = [[['easter'], 'easter-eggs.json', 'Easter eggs'], [['evento'], 'eventos-aleatorios.json', 'Eventos aleatórios'],
  [['especial', 'spawn', 'encomenda', 'wyman'], 'veiculos.json', 'Veículos (especiais, pontos, encomendas e peças do Wyman)']];
for (const [subs, arquivo, titulo] of LISTAS) {
  const sub = subs[0];
  // veículos: os raros primeiro (escondidos/por etapas, depois variantes), depois o resto em ordem alfabética
  const peso = i => (i.raridade ? (i.raridade.nivel.startsWith('secreto') ? 0 : 1) : 2);
  const itens = pontos.filter(m => subs.includes(m.subcategory) && (m.guia || sub !== 'especial')).map(item).sort((a, b) => (ehVeiculo(sub) ? peso(a) - peso(b) : 0) || ordem(a, b));
  const porTipo = {}; itens.forEach(i => { porTipo[i.tipo_ativacao ?? 'sem guia'] = (porTipo[i.tipo_ativacao ?? 'sem guia'] ?? 0) + 1; });
  const doc = {
    app: 'o-corre', tipo: 'lista-de-guias', titulo: `${titulo} do GTA VI (Leonida): lista completa com passo a passo`,
    versao: pkg.version, geradoEm: new Date().toISOString(), dadosAtualizadosEm: idx.atualizadoEm ?? null,
    total: itens.length, porTipoDeAtivacao: porTipo,
    revisadosAMao: itens.filter(i => i.revisado_a_mao).length,
    ...(ehVeiculo(sub) ? { raros: itens.filter(i => i.raro).length, rarosEscondidosOuPorEtapas: itens.filter(i => i.raridade?.nivel.startsWith('secreto')).length, variantesRaras: itens.filter(i => i.raridade?.nivel.startsWith('raro')).length } : {}), comRecompensaOuReferencia: itens.filter(i => Object.values(i.recompensa_ou_referencia).some(v => v !== null)).length,
    fontes: [...new Set(pontos.filter(m => subs.includes(m.subcategory) && m.guia).map(m => `${m._fonte?.nome ?? ''} (${m._fonte?.licenca ?? ''})`))],
    aviso: 'Projeto de fã, gratuito e sem fins comerciais. Texto da fonte traduzido e organizado em passos; o que nenhuma fonte aberta diz fica em "falta_saber", sem invenção.',
    esquema: ESQUEMA,
    itens,
  };
  writeFileSync(join(SAIDA, arquivo), JSON.stringify(doc, null, 2) + '\n');
  console.log(`${titulo}: ${itens.length} → ${join(SAIDA, arquivo)}  (${Object.entries(porTipo).map(([k, n]) => `${k} ${n}`).join(' · ')})`);
}
