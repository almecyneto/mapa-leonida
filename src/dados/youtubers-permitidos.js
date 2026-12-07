/*
 * YouTubers cujos vídeos o O Corre mostra nos looks e nas tatuagens (revisão de 06/12/2026, escolhida pelo dono).
 *
 * Critério: canal com pelo menos 100 mil inscritos OU pelo menos 10 looks, e conteúdo de guia de loja, tutorial
 * ou montagem de look. Ficam de fora: cortes de streamer, esquetes, reacts, fit check sem guia, glitch/exploit,
 * título sexualizado ou apelativo, risco de spoiler e canais pequenos (menos de 100 mil e menos de 10 looks).
 * Inscritos contados nas páginas públicas dos canais em 06/12/2026.
 *
 * Como funciona (src/fontes/gtatown-estilo.js, no importador e no --reprocessar):
 * - look de vídeo de canal fora da lista perde o vídeo (sem player e sem link); se ficar sem nenhuma peça
 *   identificada, sai do mapa; senão fica só com as peças;
 * - tatuagem de canal fora da lista só perde o vídeo.
 * Para pôr um canal de volta: acrescentar aqui e rodar a importação completa (o --reprocessar não traz de volta
 * vídeo que já saiu dos dados). Para tirar um canal: apagar a linha e rodar o --reprocessar.
 *
 * nome: exatamente como o GTA Town escreve o criador (campo video.criador dos dados).
 */
export const YOUTUBERS_PERMITIDOS = [
  { nome: 'LaazrGaming', handle: '@LaazrGaming', motivo: '607 mil inscritos e 97 looks; guia de loja/montagem' },
  { nome: 'TJRH', handle: '@TJRH', motivo: '358 mil inscritos e 60 looks; guia de loja/montagem' },
  { nome: 'Dragonsubmann', handle: '@Dragonsubmann', motivo: '53 looks e 10 tatuagens; guia de loja/montagem' },
  { nome: 'HAUNTING', handle: '@HAUNTINGx', motivo: '44 looks; guia de loja/montagem' },
  { nome: 'Mute', handle: '@mute-04', motivo: '43 looks; guia de loja/montagem' },
  { nome: 'Mr Lawrence', handle: '@MrLawrenceYT', motivo: '225 mil inscritos e 34 looks; guia de loja/montagem' },
  { nome: 'Don Mosh', handle: '@DonMosh', motivo: '31 looks; guia de loja/montagem' },
  { nome: 'Zanar', handle: '@ZanarGaming', motivo: '1,65 mi inscritos e 22 looks; guia de loja/montagem' },
  { nome: 'Mae Zone', handle: '@MaeZonee', motivo: '22 looks; guia de loja/montagem' },
  { nome: 'GamingWithOva', handle: '@GamingWithOva', motivo: '14 looks; guia de loja/montagem' },
  { nome: 'LoveDOEKOE', handle: '@LoveDOEKOE', motivo: '14 looks; guia de loja/montagem' },
  { nome: 'Arekkz Gaming', handle: '@ArekkzGaming', motivo: '1,53 mi inscritos e 11 looks; guia de loja/montagem' },
  { nome: 'JaxStash', handle: '@JaxStash', motivo: '11 looks; guia de loja/montagem' },
  { nome: 'xprovenom', handle: '@xprovenom', motivo: '11 looks; guia de loja/montagem' },
  { nome: 'Amarok Senthor', handle: '@Amarokhal', motivo: '10 looks; guia de loja/montagem' },
  { nome: 'Vice City Standard', handle: '@ViceCityStandard', motivo: '10 looks; guia de loja/montagem' },
  { nome: 'Arsen Y', handle: '@Arsen_Y', motivo: '193 mil inscritos; guia de loja/montagem' },
  { nome: 'Gaming with Griff Griffin', handle: '@GriffGriffin', motivo: '118 mil inscritos; guia de loja/montagem' },
  { nome: 'IGN', handle: '@IGN', motivo: '20,1 mi inscritos; guia de loja/montagem' },
  { nome: 'Unknown Player', handle: '@unknownplayer03', motivo: '799 mil inscritos; guia de loja/montagem' },
  { nome: 'MrFire', handle: '@MrFiire', motivo: '247 mil inscritos; guia de loja/montagem' },
  { nome: 'El Panes retro', handle: '@elpanesretro', motivo: '301 mil inscritos; guia de loja/montagem' },
  { nome: 'IRON', handle: '@iron_mx', motivo: '126 mil inscritos; guia de loja/montagem' },
  { nome: 'Le Sparks', handle: '@lesparks', motivo: '101 mil inscritos; guia de loja/montagem' },
  { nome: 'ZacCoxTV', handle: '@ZacCoxTV', motivo: '866 mil inscritos; guia de loja/montagem' },
  { nome: 'SNIR', handle: '@snir1', motivo: '423 mil inscritos; guia de loja/montagem' },
  { nome: 'GuideZone', handle: '@GuideZoneVideos', motivo: '367 mil inscritos; guia de loja/montagem' },
  { nome: 'Hakiii', handle: '@Hakiii', motivo: '191 mil inscritos; guia de loja/montagem' },
  { nome: 'FP Good Game', handle: '@FPGoodGame', motivo: '174 mil inscritos; guia de loja/montagem' },
  /* só tatuagens */
  { nome: 'HarryNinetyFour', handle: '@HarryNinetyFour', motivo: '814 mil inscritos; guia das tatuagens de revista' },
];
