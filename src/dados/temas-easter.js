/*
 * Temas dos easter eggs (3.13), num arquivo à parte: o painel só precisa disto, e os guias completos
 * (src/dados/easter-eggs.js) só entram quando o mapa converte a base no navegador (3.15: site mais leve).
 */
/** Temas dos easter eggs, na ordem da lista do painel. */
export const TEMAS_EASTER = [
  { id: 'filmes', label: 'Filmes, séries e jogos', dica: 'Dexter, Scarface, Breaking Bad, Jogos Mortais, Mario…' },
  { id: 'gta', label: 'Homenagens à série GTA', dica: 'San Andreas, Vice City e GTA V escondidos em Leonida.' },
  { id: 'lendas', label: 'Lendas da Flórida e da internet', dica: 'Skunk Ape, Fonte da Juventude, pássaros espiões, simulação.' },
  { id: 'sobrenatural', label: 'Sobrenatural e terror', dica: 'Fantasmas, Satanás, possessão, hotel assombrado.' },
  { id: 'alien', label: 'Alienígenas', dica: 'Nave no céu e o resgate do alienígena.' },
  { id: 'enigma', label: 'Enigmas, códigos e séries secretas', dica: 'Senhas, cofres, QR codes e bases submarinas.' },
  { id: 'submerso', label: "Debaixo d'água", dica: 'Bases, naufrágios e esqueleto: leve equipamento de mergulho.' },
  { id: 'bichos', label: 'Bichos e natureza', dica: 'Orca, píton, jacaré de chapéu, urso, sapo, baleia…' },
  { id: 'crime', label: 'Cenas de crime', dica: 'Corpos, provas e esconderijos de drogas.' },
  { id: 'curiosidade', label: 'Curiosidades e lugares escondidos', dica: 'Robô, festa, glitch, árvore do J+L…' },
  { id: 'adulto', label: 'Conteúdo adulto (+18)', dica: 'Sexo e nudez: o painel avisa antes de abrir.' },
];
