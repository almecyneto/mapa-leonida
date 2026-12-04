/*
 * Marcas da vida real → marcas do GTA (3.31). No GTA não tem Ferrari: tem a Grotti, inspirada nela.
 * Quem busca "ferrari vermelha" acha os Grotti do catálogo, com o aviso de qual é a marca do jogo.
 *
 * Só entram as inspirações conhecidas da série (as mesmas desde os GTAs anteriores) e só marcas que existem no
 * catálogo de veículos do mapa. Marca nova do GTA VI cuja inspiração não é conhecida fica de fora: não se adivinha.
 * Arquivo em JS puro para a busca (src/busca.js) e os testes usarem.
 */

/** [marca do GTA (como no catálogo, sem acento), nome da marca real, outros nomes da real (já normalizados)] */
export const MARCAS_REAIS = [
  ['grotti', 'Ferrari', ['ferrari']],
  ['pegassi', 'Lamborghini', ['lamborghini', 'lambo', 'ducati']],
  ['pfister', 'Porsche', ['porsche']],
  ['benefactor', 'Mercedes-Benz', ['mercedes', 'mercedes benz', 'benz']],
  ['ubermacht', 'BMW', ['bmw']],
  ['obey', 'Audi', ['audi']],
  ['bf', 'Volkswagen', ['volkswagen', 'vw']],
  ['vapid', 'Ford', ['ford']],
  ['declasse', 'Chevrolet', ['chevrolet', 'chevy']],
  ['bravado', 'Dodge', ['dodge']],
  ['imponte', 'Pontiac', ['pontiac']],
  ['albany', 'Cadillac', ['cadillac']],
  ['willard', 'Buick', ['buick']],
  ['dundreary', 'Lincoln', ['lincoln']],
  ['canis', 'Jeep', ['jeep']],
  ['gallivanter', 'Land Rover', ['land rover', 'range rover']],
  ['karin', 'Toyota', ['toyota']],
  ['annis', 'Nissan', ['nissan']],
  ['dinka', 'Honda', ['honda']],
  ['maibatsu', 'Mitsubishi', ['mitsubishi']],
  ['invetero', 'Corvette', ['corvette']],
  ['western motorcycle company', 'Harley-Davidson', ['harley', 'harley davidson']],
  ['nagasaki', 'Kawasaki', ['kawasaki']],
  ['progen', 'McLaren', ['mclaren']],
  ['truffade', 'Bugatti', ['bugatti']],
  ['coil', 'Tesla', ['tesla']],
  ['mammoth', 'Hummer', ['hummer']],
  ['ocelot', 'Jaguar', ['jaguar']],
];

/** A marca real que a busca cita, com a do GTA: { real: 'Ferrari', gta: 'grotti' } ou null. Recebe o texto normalizado. */
export function marcaRealNaBusca(textoNormalizado) {
  const t = ` ${textoNormalizado} `;
  for (const [gta, real, nomes] of MARCAS_REAIS) if (nomes.some(n => t.includes(` ${n} `))) return { real, gta };
  return null;
}

/** Cores: o catálogo não guarda a cor dos veículos; a busca avisa em vez de sumir com tudo. */
export const CORES = new Set(['vermelho', 'vermelha', 'vermelhos', 'vermelhas', 'azul', 'azuis', 'preto', 'preta', 'pretos', 'pretas', 'branco', 'branca',
  'brancos', 'brancas', 'amarelo', 'amarela', 'amarelos', 'amarelas', 'verde', 'verdes', 'roxo', 'roxa', 'laranja', 'prata', 'prateado', 'prateada',
  'cinza', 'marrom', 'bege', 'vinho', 'grafite', 'red', 'blue', 'black', 'white', 'yellow', 'green', 'purple', 'orange', 'silver']);
