/**
 * MAPA INTERATIVO GTA VI — LEONIDA
 * React + TypeScript + Tailwind CSS + ícones Lucide
 *
 * Arquivo único, na ordem:
 *   1. Tipos            2. Catálogos (seções, categorias, destaques)   3. Dados de exemplo
 *   4. Utilidades, dataset dinâmico, IndexedDB e nuvem (Supabase REST)
 *   5. Geometria do mapa SVG   6. Estilos   7. Componentes   8. App   9. Nota técnica
 *
 * Recursos: 7 seções, 23 categorias e 113 subcategorias; Destaques, Meus atalhos (estrela),
 * "Só esta", filtro por capítulo; abas Leonida/Veículos/Easter Eggs/Platina; notas e
 * marcadores pessoais; save JSON; modo editor (criar/mover/editar/excluir, importar e
 * exportar data/markers.json, imagem própria como mapa-base); agrupamento de pins e
 * camada canvas para centenas de pins; login Google + sincronização opcionais.
 *
 * Gratuito e sem bloqueios. Projeto de fã, sem afiliação com a Rockstar Games.
 * O mapa padrão é um desenho original e estilizado; as marcações de exemplo são fictícias.
 */
import { memo, useCallback, useDeferredValue, useEffect, useId, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import type { CSSProperties, MouseEvent as RMouseEvent, PointerEvent as RPointerEvent, ReactNode, Ref, RefObject } from 'react';
// Ícones Lucide. No seu projeto use o pacote oficial:
//   import { Search, Eye, EyeOff, ... } from 'lucide-react'   (type Icon = LucideIcon)
import {
  LuSearch as Search, LuEye as Eye, LuEyeOff as EyeOff, LuTrophy as Trophy, LuFileJson as FileJson,
  LuDownload as Download, LuUpload as Upload, LuCopy as Copy, LuX as X, LuCheck as Check, LuPlus as Plus,
  LuMinus as Minus, LuRotateCcw as RotateCcw, LuPanelLeftClose as PanelLeftClose, LuPanelLeftOpen as PanelLeftOpen,
  LuChevronDown as ChevronDown, LuMapPin as MapPin, LuClock as Clock, LuCloudSun as CloudSun, LuUser as User,
  LuGift as Gift, LuFlag as Flag, LuShuffle as Shuffle, LuBanknote as Banknote, LuGem as Gem, LuPlane as Plane,
  LuSprayCan as SprayCan, LuPackage as Package, LuBird as Bird, LuCar as Car,
  LuSailboat as Sailboat, LuRadar as Radar, LuCassetteTape as CassetteTape,
  LuFootprints as Footprints, LuHouse as House, LuCrosshair as Crosshair, LuWrench as Wrench,
  LuSparkles as Sparkles, LuDrama as Drama, LuWalletCards as WalletCards, LuBriefcase as Briefcase, LuMic as Mic, LuSpline as Spline,
  LuWind as Wind, LuGauge as Gauge, LuTimer as Timer, LuBike as Bike, LuContainer as Container, LuFlagTriangleRight as FlagTriangleRight,
  LuWaves as Waves, LuSwords as Swords, LuTarget as Target, LuVolleyball as Volleyball, LuStore as Store, LuPawPrint as PawPrint,
  LuCat as Cat, LuFish as Fish, LuGhost as Ghost, LuAnchor as Anchor, LuBuilding2 as Building2, LuShirt as Shirt, LuBoxes as Boxes,
  LuActivity as Activity, LuFilterX as FilterX, LuZap as Zap, LuGamepad2 as Gamepad2,
  LuSiren as Siren, LuHandshake as Handshake, LuUserX as UserX, LuSandwich as Sandwich, LuWine as Wine, LuScale as Scale,
  LuLandmark as Landmark, LuHandCoins as HandCoins, LuTruck as Truck, LuVault as Vault, LuMonitor as Monitor, LuDoorClosed as DoorClosed,
  LuFlaskConical as FlaskConical, LuCoins as Coins, LuSword as Sword, LuShield as Shield, LuTv as Tv, LuWatch as Watch, LuOrbit as Orbit,
  LuNewspaper as Newspaper, LuBookOpen as BookOpen, LuMusic as Music, LuCompass as Compass, LuShip as Ship, LuShovel as Shovel,
  LuCamera as Camera, LuShapes as Shapes, LuSignpost as Signpost, LuSparkle as Sparkle, LuRabbit as Rabbit, LuDog as Dog, LuTurtle as Turtle,
  LuBug as Bug, LuCarFront as CarFront, LuClipboardList as ClipboardList, LuPaintBucket as PaintBucket, LuFuel as Fuel, LuDroplets as Droplets,
  LuPlugZap as PlugZap, LuWarehouse as Warehouse, LuKeyRound as KeyRound, LuBus as Bus, LuTrainFront as TrainFront, LuCreditCard as CreditCard,
  LuDumbbell as Dumbbell, LuPartyPopper as PartyPopper, LuTreePalm as TreePalm, LuRecycle as Recycle, LuScissors as Scissors,
  LuPenTool as PenTool, LuSmartphone as Smartphone, LuUtensilsCrossed as UtensilsCrossed, LuCoffee as Coffee, LuBeer as Beer, LuPizza as Pizza,
  LuCircleDot as CircleDot, LuGoal as Goal, LuDices as Dices, LuFlower2 as Flower2, LuUmbrella as Umbrella, LuMountain as Mountain, LuFan as Fan,
  LuHourglass as Hourglass, LuRocket as Rocket, LuFocus as Focus, LuMove as Move, LuDatabase as Database, LuImageUp as ImageUp, LuImage as ImageIcon,
  LuLogIn as LogIn, LuLogOut as LogOut, LuCloud as Cloud, LuCloudOff as CloudOff, LuRefreshCw as RefreshCw, LuPencilLine as PencilLine, LuTrendingUp as TrendingUp, LuLocateFixed as LocateFixed,
  LuMap as MapIcon, LuTrash2 as Trash2, LuLock as Lock, LuListChecks as ListChecks,
  LuMousePointer2 as MousePointer2, LuInfo as Info, LuNotebookPen as NotebookPen, LuMapPinPlus as MapPinPlus,
  LuStar as Star, LuLightbulb as Lightbulb, LuCircleHelp as CircleHelp, LuLink as LinkIcon, LuTriangleAlert as TriangleAlert,
  LuMedal as Medal, LuAward as Award, LuCircle as CircleIcon, LuCircleCheck as CircleCheck, LuPencil as Pencil,
  LuKeyboard as Keyboard, LuChevronRight as ChevronRight, LuCrown as Crown,
  LuChevronLeft as ChevronLeft, LuMaximize2 as Maximize2, LuArrowUp as ArrowUp, LuArrowDown as ArrowDown, LuScanLine as ScanLine,
  LuCalendar as Calendar, LuBookMarked as BookMarked, LuImagePlus as ImagePlus, LuMapPinned as MapPinned, LuCircleX as CircleX,
  LuClipboardPen as ClipboardPen, LuListTree as ListTree,
  LuBuilding as Building, LuSkull as Skull, LuHospital as Hospital, LuShieldAlert as ShieldAlert, LuChefHat as ChefHat,
  LuShieldEllipsis as ShieldEllipsis, LuBriefcaseBusiness as BriefcaseBusiness, LuMailOpen as MailOpen, LuFlame as Flame,
  LuExternalLink as ExternalLink, LuLanguages as Languages,
} from 'react-icons/lu';
import type { IconType } from 'react-icons';
import { CLASSES_VEICULO, VEICULOS_BASE, VEICULOS_FONTE } from './veiculos-base';
import { GTADB_BASE, GTADB_FONTE, GTADB_INSPIRA, GTADB_TIPOS } from './gtadb-base';
import type { GtadbLinha } from './gtadb-base';
import { FONTE_OPENGTA6, converterOpenGta6, traduzirDescricao } from './fontes/opengta6.js';
import { CAPITULOS_WIKI, MISSOES, TOTAIS_WIKI, TROFEUS_WIKI, WIKI_FONTE } from './wiki-base';
import type { WikiMissao } from './wiki-base';

/* =========================================================================
   1. TIPOS
   ========================================================================= */
type Icon = IconType; // com lucide-react: LucideIcon

export type RegionId = 'vice-city' | 'vice-dale' | 'leonard' | 'kelly' | 'lummox' | 'mariana';
export type CategoryId = string;     // ids definidos no catálogo CATEGORIES
export type SubcategoryId = string;  // ids únicos entre todas as categorias
export type Character = 'lucia' | 'jason' | 'ambos';
export type Weather = 'limpo' | 'chuva' | 'tempestade' | 'neblina';
export type MapLayer = 'detalhado' | 'poster' | 'neon';
export type Coords = [x: number, y: number];
type Scene = 'cidade' | 'ilhas' | 'pantano' | 'porto' | 'campo' | 'serra';

export interface Region { id: RegionId; label: string; labelAt: Coords; bbox: [number, number, number, number]; poly: Coords[]; scene: Scene }
/** total: quantos itens o jogo tem (os que ainda não têm local viram itens numerados "sem local"); item: nome no singular. */
export interface Subcategory { id: SubcategoryId; label: string; icon: Icon; total?: number; item?: string }
export interface Section { id: string; label: string; icon: Icon }
export interface Category { id: CategoryId; section: string; label: string; color: string; icon: Icon; guide: 'Como Fazer' | 'Como Encontrar'; subs: Subcategory[] }
export interface Requirements {
  character: Character;
  timeWindow?: { from: string; to: string }; // horário do jogo, "HH:mm"
  weather?: Weather[];                        // qualquer um da lista serve
  prerequisite?: string;
  notes?: string;
}
export interface Reward { type: 'dinheiro' | 'veiculo' | 'item' | 'desbloqueio' | 'conquista'; label: string }
export interface MapMarker {
  id: string;                 // estável: é a chave do progresso salvo
  title: string;
  region: RegionId;
  category: CategoryId;
  subcategory: SubcategoryId;
  coordinates: Coords;        // unidades do mapa (0–1000), origem no canto superior esquerdo
  description: string;
  howToSteps: string[];
  requirements: Requirements;
  rewards: Reward[];
  status: 'exemplo' | 'nao-verificado' | 'verificado';
  chapter?: number;     // missões: 0 = prólogo, 1–5 = capítulos
  collection?: string;  // cartas e coleções: nome da série
  tags?: string[];
  midia?: Midia[];                      // fotos do ponto (a 1ª é a capa)
  ficha?: Record<string, FichaValor>;   // campos do modelo de ficha da categoria (FICHAS)
  fonte?: string;                       // de onde veio a informação (ex.: "Conferido no jogo, PS5")
  fonteUrl?: string;                    // link da fonte (ex.: página da missão no GTA Wiki)
  atualizadoEm?: string;                // AAAA-MM-DD, preenchido pelo editor ao salvar
  semLocal?: boolean;                   // item do catálogo de veículos: sem posição no mapa
  pendente?: boolean;                   // item numerado de uma subcategoria com total conhecido, ainda sem local no mapa
  estreia?: 'novo' | 'retorno';         // catálogo: novo no GTA VI ou volta da série
}
/** Foto de um ponto. src: caminho relativo (imagens/…) ou https. */
export interface Midia { src: string; legenda?: string; credito?: string }
export type FichaTipo = 'dinheiro' | 'numero' | 'texto' | 'sim-nao' | 'opcao' | 'multi' | 'barra' | 'lista';
export type FichaValor = string | number | boolean | string[];
export type FichaTom = 'ok' | 'alerta' | 'perigo' | 'raro' | 'info';
export interface FichaCampo {
  id: string; label: string; tipo: FichaTipo;
  opcoes?: string[];      // opcao / multi
  tons?: FichaTom[];      // cor de cada opção (mesma ordem de opcoes)
  max?: number;           // barra (padrão 10)
  unidade?: string;       // numero
  dica?: string;          // ajuda no editor
  sugestoes?: string[];   // texto: sugestões no editor
  destaque?: boolean;     // aparece na faixa de destaques, logo abaixo do título
}
export interface FichaGrupo { id: string; label: string; icon: Icon; campos: FichaCampo[] }
/** Marcador criado pelo próprio jogador (só ele vê). */
export interface CustomMarker { id: string; title: string; note: string; color: string; coordinates: Coords; createdAt: string }
export type StatusFilter = 'todos' | 'achados' | 'faltam';
export type SidebarTab = 'leonida' | 'veiculos' | 'easter' | 'platina';
export type TrophyTier = 'bronze' | 'prata' | 'ouro' | 'platina';
export type TrophyRule =
  | { kind: 'sub'; sub: SubcategoryId; meta?: number }          // meta: quantos bastam (sem meta, todos)
  | { kind: 'category'; category: CategoryId; meta?: number }
  | { kind: 'subs'; subs: SubcategoryId[]; meta?: number }
  | { kind: 'missoes'; ids: string[] }                          // missões pelo id (ms-…)
  | { kind: 'capitulo'; n: number }                             // missões principais do capítulo (as opcionais não contam)
  | { kind: 'contato'; contato: string }                        // todas as missões secundárias de um contato
  | { kind: 'estranhos'; meta: number }                         // séries completas de missões secundárias (Strangers & Freaks)
  | { kind: 'conjuntos'; category: CategoryId; meta: number }   // subcategorias completas (ex.: séries de cartas)
  | { kind: 'catalogo'; meta: number }                          // veículos do catálogo marcados
  | { kind: 'regions' }    // ao menos um achado em cada região
  | { kind: 'all' }        // 100% das marcações
  | { kind: 'manual' }     // o jogador marca à mão
  | { kind: 'platinum' };  // todos os outros troféus
export interface Trophy { id: string; title: string; description: string; tier: TrophyTier; rule: TrophyRule; gamerscore?: number; original?: string; url?: string }
/**
 * Mapa em blocos (deep zoom). Os blocos seguem o esquema z/x/y de 256 px; o
 * pixel no nível 0 (P0) se relaciona com as unidades do mapa por P0 = a·mundo + b.
 * ranges[z] = [[xMin, yMin], [xMax, yMax]] dos blocos que existem em cada nível.
 */
export interface TileSet {
  url: string;  // modelo com {z}, {x} e {y}
  ax: number; bx: number; ay: number; by: number;
  ranges: Record<number, [[number, number], [number, number]]>;
  maxZ: number;
  baseZ: number; // nível sempre desenhado por baixo (nunca fica buraco)
  ocean: string; // cor do mar fora da área dos blocos
}

/* =========================================================================
   2. CATÁLOGOS
   ========================================================================= */
/* Condados e cidade do mapa oficial (limites aproximados, em unidades do mapa: largura 1000, altura 1396). */
export const REGIONS: Region[] = [
  { id: 'vice-city', label: 'Vice City', labelAt: [682, 728], bbox: [564, 536, 1000, 809], scene: 'cidade',
    poly: [[564, 627], [684, 615], [718, 564], [775, 541], [1000, 536], [1000, 809], [769, 809], [672, 798], [604, 786], [564, 741]] },
  { id: 'vice-dale', label: 'Vice-Dale County', labelAt: [737, 806], bbox: [342, 724, 1000, 1026], scene: 'ilhas',
    poly: [[342, 735], [564, 724], [564, 741], [604, 786], [672, 798], [769, 809], [1000, 809], [1000, 1026], [655, 1026], [598, 1003], [513, 923], [399, 855], [342, 809]] },
  { id: 'leonard', label: 'Leonard County', labelAt: [714, 490], bbox: [564, 311, 1000, 627], scene: 'campo',
    poly: [[564, 348], [655, 311], [1000, 319], [1000, 536], [775, 541], [718, 564], [684, 615], [564, 627]] },
  { id: 'kelly', label: 'Kelly County', labelAt: [418, 544], bbox: [0, 348, 564, 769], scene: 'porto',
    poly: [[0, 399], [319, 393], [433, 370], [564, 348], [564, 724], [342, 735], [142, 769], [0, 769]] },
  { id: 'lummox', label: 'Lummox County', labelAt: [497, 259], bbox: [0, 0, 1000, 399], scene: 'serra',
    poly: [[0, 0], [1000, 0], [1000, 319], [655, 311], [564, 348], [433, 370], [319, 393], [0, 399]] },
  { id: 'mariana', label: 'Mariana County', labelAt: [406, 1035], bbox: [0, 735, 1000, 1396], scene: 'pantano',
    poly: [[0, 769], [142, 769], [342, 735], [342, 809], [399, 855], [513, 923], [598, 1003], [655, 1026], [1000, 1026], [1000, 1396], [0, 1396]] },
];

/* Seções da sidebar (agrupam as categorias). */
export const SECTIONS: Section[] = [
  { id: 'lugares', label: 'Mapa de Leonida', icon: MapIcon },
  { id: 'jornada', label: 'Jornada', icon: Flag },
  { id: 'crime', label: 'Crime & Dinheiro', icon: Banknote },
  { id: 'colecoes', label: 'Coleções', icon: WalletCards },
  { id: 'natureza', label: 'Exploração & Natureza', icon: Compass },
  { id: 'garagem', label: 'Garagem & Transporte', icon: Car },
  { id: 'cidade', label: 'Cidade & Lazer', icon: Building2 },
  { id: 'cem', label: 'Rumo aos 100%', icon: Trophy },
];

type SubDef = [id: string, label: string, icon: Icon, total?: number, item?: string];
const cat = (id: string, section: string, label: string, color: string, icon: Icon, guide: Category['guide'], subs: SubDef[]): Category =>
  ({ id, section, label, color, icon, guide, subs: subs.map(([sid, slabel, sicon, total, item]) => ({ id: sid, label: slabel, icon: sicon, ...(total ? { total, item: item ?? slabel } : {}) })) });
/* Cartas colecionáveis: uma subcategoria por série, com o total de cartas de cada uma. */
const CARTAS: [id: string, nome: string, icon: Icon, total: number][] = [
  ['carta-top-hooker', "America's Next Top Hooker", Drama, 24], ['carta-backyard', 'Backyard Wrestling', Swords, 12],
  ['carta-delights', 'Delights Dancers', PartyPopper, 18], ['carta-ed-comics', 'Ed Comics Universe', BookOpen, 36],
  ['carta-jack-hearts', 'Jack of Hearts Dancers', PartyPopper, 36], ['carta-lc-penetrators', 'Liberty City Penetrators', Trophy, 24],
  ['carta-lc-swingers', 'Liberty City Swingers', Trophy, 24], ['carta-lc-wrath', 'Liberty City Wrath', Trophy, 24],
  ['carta-ls-corkers', 'Los Santos Corkers', Trophy, 24], ['carta-ls-panic', 'Los Santos Panic', Trophy, 24],
  ['carta-ls-pounders', 'Los Santos Pounders', Trophy, 24], ['carta-nine1nine', 'Nine1Nine Dancers', PartyPopper, 36],
  ['carta-right-wing', "Right Wing: America's Hero", Shield, 36], ['carta-ratface', 'The Legends of Ratface', Drama, 36],
  ['carta-vc-futbol', 'Vice City Club De Fútbol', Trophy, 30], ['carta-vc-flamingos', 'Vice City Flamingos', Trophy, 24],
  ['carta-vc-manatees', 'Vice City Manatees', Trophy, 24], ['carta-vc-narcos', 'Vice City Narcos', Trophy, 24],
];

/** Id estável a partir de um nome ("Here, Kitty Kitty" -> "here-kitty-kitty"). */
const slugId = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const wikiUrl = (pagina: string) => `https://gta.wiki/w/${encodeURIComponent(pagina.replace(/ /g, '_')).replace(/%2F/g, '/').replace(/'/g, '%27')}`;
/* Missões do GTA Wiki (wiki-base.ts, gerado por scripts/importar-wiki.mjs): o total das subcategorias vem da lista. */
const MISSOES_PRINCIPAIS = MISSOES.filter(m => m[1] >= 0), MISSOES_SECUNDARIAS = MISSOES.filter(m => m[1] < 0);
const missaoId = (nome: string) => `ms-${slugId(nome)}`;

export const CATEGORIES: Category[] = [
  /* Mapa de Leonida: lugares nomeados no mapa oficial + prédios do gtadb */
  cat('lugares', 'lugares', 'Lugares de Leonida', '#7FE3F7', MapIcon, 'Como Encontrar', [
    ['bairro', 'Cidades e bairros', Building2], ['natural', 'Ilhas, parques e lagos', TreePalm],
    ['aeroporto', 'Aeroportos e campos de pouso', Plane, 10, 'Aeroporto ou campo de pouso'],
    ['atracao', 'Pontos turísticos e marcos', Landmark, 53, 'Ponto turístico'], ['predio', 'Prédios e endereços', Building]]),
  /* Jornada */
  cat('historia', 'jornada', 'História', '#FF2A85', Flag, 'Como Fazer', [
    ['principal', 'Missões principais', Flag, MISSOES_PRINCIPAIS.length || undefined, 'Missão principal'],
    ['secundaria', 'Missões secundárias', FlagTriangleRight, MISSOES_SECUNDARIAS.length || undefined, 'Missão secundária']]),
  cat('acontecimentos', 'jornada', 'Acontecimentos', '#FF6FB5', Shuffle, 'Como Fazer', [
    ['evento', 'Eventos aleatórios', Shuffle, 512, 'Evento aleatório'], ['estranho', 'Personagens excêntricos', Drama], ['emergencia', 'Emergências na estrada', Siren]]),
  cat('contratos', 'jornada', 'Golpes & Contratos', '#FF4D6D', Banknote, 'Como Fazer', [
    ['golpe', 'Grandes golpes', Banknote], ['faccao', 'Contratos de facções', Handshake], ['procurado', 'Alvos procurados', UserX],
    ['complexo', 'Complexos de gangue', Warehouse, 2, 'Complexo de gangue']]),
  /* Crime & Dinheiro */
  cat('roubos', 'crime', 'Roubos rápidos', '#FF7B00', Store, 'Como Fazer', [
    ['conveniencia', 'Lojas de conveniência', Store, 73, 'Loja de conveniência'], ['lanchonete', 'Lanchonetes e fast food', Sandwich, 37, 'Lanchonete'],
    ['bebidas', 'Lojas de bebidas', Wine, 14, 'Loja de bebidas'], ['penhor', 'Casas de penhor', Scale, 15, 'Casa de penhor'],
    ['joalheria', 'Joalherias', Gem, 20, 'Joalheria'], ['agencia', 'Agências bancárias', Landmark, 14, 'Agência bancária'],
    ['banco-grande', 'Bancos com cofre-forte', Vault, 8, 'Banco com cofre-forte'], ['agiota', 'Lojas de empréstimo (Payday Loans)', HandCoins, 7, 'Loja de empréstimo'],
    ['gangue', 'Operações ilegais de gangues', Skull, 40, 'Operação ilegal'], ['carro-forte', 'Carros-fortes', ShieldEllipsis],
    ['caixa', 'Caixas eletrônicos para rebocar', Truck, 127, 'Caixa eletrônico para rebocar'], ['receptador', 'Receptadores (onde vender)', BriefcaseBusiness, 14, 'Receptador']]),
  cat('cofres', 'crime', 'Cofres & Acessos', '#FFB347', Vault, 'Como Encontrar', [
    ['cofre', 'Cofres', Vault, 306, 'Cofre'], ['computador', 'Computadores', Monitor], ['porta', 'Portas e fechaduras', DoorClosed],
    ['lab', 'Laboratórios de Kitty Litter', FlaskConical, 20, 'Laboratório']]),
  cat('dinheiro', 'crime', 'Dinheiro & Armas', '#FFD166', Coins, 'Como Encontrar', [
    ['grana', 'Dinheiro escondido', Coins], ['caixa-amarela', 'Caixas amarelas de saque', Boxes, 585, 'Caixa amarela'],
    ['arma', 'Armas para pegar', Sword, 106, 'Arma'], ['arma-unica', 'Armas únicas', Award, 117, 'Arma única'],
    ['paraquedas', 'Paraquedas para pegar', Umbrella, 16, 'Paraquedas'], ['protecao', 'Coletes e munição', Shield]]),
  /* Coleções */
  cat('cartas', 'colecoes', 'Cartas colecionáveis', '#B15CFF', WalletCards, 'Como Encontrar', [...CARTAS.map(([id, nome, icon, total]): SubDef => [id, nome, icon, total, `Carta ${nome}`]), ['carta-outras', 'Cartas de série a confirmar', WalletCards]]),
  cat('reliquias', 'colecoes', 'Relíquias & raridades', '#D49BFF', Gem, 'Como Encontrar', [
    ['meteorito', 'Rochas de meteoro', Orbit, 136, 'Meteorito'], ['flamingo', 'Flamingos de cocaína', Bird, 112, 'Flamingo de cocaína'],
    ['container', 'Contêineres SCOOP', Container, 157, 'Contêiner SCOOP'], ['relogio', 'Relógios de luxo', Watch, 35, 'Relógio de luxo'],
    ['pacote', 'Pacotes escondidos', Package, 147, 'Pacote escondido'], ['garrafa', 'Mensagens na garrafa', MailOpen, 6, 'Mensagem na garrafa'],
    ['maleta', 'Maletas submersas', Briefcase]]),
  cat('midia', 'colecoes', 'Mídia & registros', '#8B5CF6', Mic, 'Como Encontrar', [
    ['gravacao', 'Gravações e fitas', Mic], ['revista', 'Revistas, livros e quadrinhos', Newspaper, 27, 'Revista, livro ou quadrinho'],
    ['revista-estilo', 'Revistas de estilo e tatuagem', Shirt, 45, 'Revista de estilo'],
    ['livro', 'Trocas de livros', BookOpen, 7, 'Troca de livros'], ['playlist', 'Playlists únicas', Music, 7, 'Playlist']]),
  /* Exploração & Natureza */
  cat('exploracao', 'natureza', 'Exploração', '#00F5D4', Compass, 'Como Encontrar', [
    ['subaquatico', 'Descobertas subaquáticas', Anchor, 33, 'Descoberta subaquática'], ['naufragio', 'Naufrágios', Ship, 8, 'Naufrágio'],
    ['tesouro', 'Tesouros', Shovel, 47, 'Tesouro'], ['arte', 'Arte de rua Ahol', SprayCan, 112, 'Arte Ahol'], ['mural', 'Murais 1010', Shapes, 5, 'Mural 1010'],
    ['outro', 'Outros pontos das bases', MapPin]]),
  cat('turismo', 'natureza', 'Turismo & WAiNK', '#4CC9F0', Camera, 'Como Encontrar', [
    ['ponto', 'Pontos turísticos', Camera, 31, 'Ponto turístico'], ['curiosidade', 'Curiosidades', Lightbulb, 36, 'Curiosidade'],
    ['escultura', 'Esculturas', Shapes, 23, 'Escultura'], ['placa', 'Outdoors da Peewees', Signpost, 4, 'Outdoor da Peewees'],
    ['flusher', 'Marcas No Flusher', Sparkle, 15, 'Marca No Flusher']]),
  cat('misterios', 'natureza', 'Mistérios & easter eggs', '#E040FB', Sparkles, 'Como Encontrar', [
    ['easter', 'Easter eggs', Gift, 121, 'Easter egg'], ['ovni', 'OVNIs', Radar], ['fantasma', 'Fantasmas e noite', Ghost],
    ['classico', 'Referências clássicas (1986)', CassetteTape], ['lenda', 'Lendas de Grassrivers', Footprints], ['submerso', 'Segredos submersos', Sparkle]]),
  cat('fauna', 'natureza', 'Vida selvagem', '#A3E635', PawPrint, 'Como Encontrar', [
    ['caca', 'Caça', Target, 61, 'Animal de caça'], ['peixe', 'Peixes', Fish, 35, 'Peixe'], ['ave', 'Aves', Bird, 60, 'Ave'],
    ['mamifero', 'Mamíferos', Rabbit, 18, 'Mamífero'], ['pet', 'Cães e gatos', Dog, 34, 'Cão ou gato'], ['reptil', 'Répteis e anfíbios', Turtle, 6, 'Réptil ou anfíbio'],
    ['marinho', 'Vida marinha', Waves, 18, 'Animal marinho'], ['outros-animais', 'Outros animais', Bug, 23, 'Animal']]),
  /* Garagem & Transporte */
  cat('veiculos', 'garagem', 'Veículos', '#22D3EE', Car, 'Como Encontrar', [
    ['unico', 'Únicos e raros', Car], ['especial', 'Veículos especiais', Star, 257, 'Veículo especial'],
    ['spawn', 'Pontos de veículos (spawns)', MapPin, 270, 'Ponto de veículo'], ['wyman', 'Carros clássicos do Wyman', Crown, 15, 'Clássico do Wyman'],
    ['abandonado', 'Abandonados', CarFront], ['encomenda', 'Encomendas de veículos', ClipboardList, 17, 'Encomenda'],
    ['moto', 'Motos', Bike], ['barco', 'Barcos e airboats', Sailboat], ['aereo', 'Aviões e helicópteros', Plane], ['gratis', 'Carros e garagens grátis', Gift]]),
  cat('servicos-auto', 'garagem', 'Serviços automotivos', '#7DD3FC', Wrench, 'Como Encontrar', [
    ['repintura', "Pay 'n' Spray", PaintBucket, 19, "Pay 'n' Spray"], ['tuning', 'Oficinas de personalização', Wrench, 14, 'Oficina'],
    ['posto', 'Postos de gasolina', Fuel, 57, 'Posto de gasolina'], ['lavajato', 'Lava-rápidos', Droplets, 6, 'Lava-rápido'],
    ['recarga', 'Recarga elétrica', PlugZap, 126, 'Ponto de recarga'], ['garagem', 'Garagens', Warehouse, 21, 'Garagem'],
    ['aluguel', 'Aluguel de veículos', KeyRound, 7, 'Aluguel de veículos']]),
  cat('transporte', 'garagem', 'Transporte', '#94A3B8', Bus, 'Como Encontrar', [
    ['onibus', 'Pontos de ônibus', Bus, 287, 'Ponto de ônibus'], ['trem', 'Estações de trem e metrô', TrainFront, 31, 'Estação'],
    ['balsa', 'Terminais de balsa', Ship, 2, 'Terminal de balsa'], ['marina', 'Marinas', Sailboat, 17, 'Marina'], ['heliponto', 'Helipontos', Target, 50, 'Heliponto']]),
  /* Cidade & Lazer */
  cat('servicos', 'cidade', 'Serviços da cidade', '#FDE047', Building2, 'Como Encontrar', [
    ['atm', 'Caixas eletrônicos', CreditCard, 227, 'Caixa eletrônico'], ['academia', 'Academias', Dumbbell, 9, 'Academia'],
    ['boate', 'Boates', PartyPopper, 5, 'Boate'], ['loja-armas', 'Ammu-Nation (lojas de armas)', Crosshair, 24, 'Ammu-Nation'],
    ['esconderijo', 'Esconderijos', House, 5, 'Esconderijo'], ['negocio', 'Negócios à venda', Building2],
    ['hospital', 'Hospitais', Hospital, 8, 'Hospital'], ['policia', 'Delegacias', ShieldAlert, 19, 'Delegacia'],
    ['bombeiros', 'Quartéis de bombeiros', Flame, 17, 'Quartel de bombeiros']]),
  cat('estilo', 'cidade', 'Estilo & visual', '#FB7185', Shirt, 'Como Encontrar', [
    ['casual', 'Casual e streetwear', Shirt, 17, 'Loja casual'], ['esportiva', 'Roupa esportiva', Medal, 11, 'Loja de roupa esportiva'],
    ['social', 'Roupa social', Briefcase, 10, 'Loja de roupa social'], ['praia', 'Lembranças e moda praia', TreePalm, 24, 'Loja de praia'],
    ['brecho', 'Brechós', Recycle, 5, 'Brechó'], ['calcado', 'Calçados', Footprints, 17, 'Loja de calçados'],
    ['beleza', 'Cabelo e beleza', Scissors, 18, 'Salão'], ['tatuagem', 'Tatuagem', PenTool, 11, 'Estúdio de tatuagem'],
    ['eletronico', 'Eletrônicos', Smartphone, 18, 'Loja de eletrônicos'], ['celular', 'Loja de celulares', Smartphone, 1, 'Loja de celulares'],
    ['peca', 'Roupas para pegar', Shirt, 13, 'Peça de roupa']]),
  cat('comida', 'cidade', 'Comer & beber', '#F59E0B', UtensilsCrossed, 'Como Encontrar', [
    ['cafe', 'Cafés e para viagem', Coffee, 112, 'Café'], ['restaurante', 'Restaurantes', ChefHat], ['bar', 'Bares', Beer, 140, 'Bar'],
    ['comida-rua', 'Comida de rua', Pizza, 163, 'Comida de rua']]),
  cat('esportes', 'cidade', 'Esportes & jogos', '#34D399', Volleyball, 'Como Fazer', [
    ['basquete', 'Basquete', CircleDot, 100, 'Quadra de basquete'], ['golfe', 'Golfe', Goal, 3, 'Campo de golfe'],
    ['minigolfe', 'Minigolfe', FlagTriangleRight, 3, 'Minigolfe'], ['sinuca', 'Sinuca', Dices, 17, 'Mesa de sinuca'],
    ['meditacao', 'Meditação', Flower2, 11, 'Ponto de meditação'], ['fliperama', 'Máquinas de fliperama', Gamepad2, 31, 'Fliperama'],
    ['tiro', 'Estandes de tiro', Target, 15, 'Estande de tiro'], ['pesca', 'Locais de pesca', Fish, 36, 'Local de pesca'],
    ['caca-local', 'Locais de caça', Target, 21, 'Local de caça'], ['luta', 'Lutas clandestinas', Swords]]),
  cat('manobras', 'cidade', 'Manobras', '#6C7BFF', Zap, 'Como Fazer', [
    ['salto', 'Saltos acrobáticos', TrendingUp, 130, 'Salto'], ['basejump', 'Saltos BASE', Umbrella, 25, 'Salto BASE'],
    ['faca', 'Voos de faca', Wind, 40, 'Voo de faca'], ['ponte', 'Debaixo da ponte', Spline, 202, 'Ponte'], ['radar', 'Radares de velocidade', Gauge]]),
  cat('corridas', 'cidade', 'Corridas', '#F97316', FlagTriangleRight, 'Como Fazer', [
    ['corrida-rua', 'Corridas', Zap, 41, 'Corrida'], ['drone', 'Corridas de drones', Fan, 42, 'Corrida de drone'],
    ['contra', 'Desafios de corrida', Timer, 13, 'Desafio de corrida'], ['encontro', 'Encontros de carros', Car, 3, 'Encontro de carros'],
    ['autodromo', 'Autódromos', Gauge]]),
  /* Rumo aos 100% */
  cat('cem', 'cem', 'Rumo aos 100%', '#C7F9FF', Trophy, 'Como Fazer', [
    ['trofeu', 'Troféus no mapa', Trophy], ['perdivel', 'Perdíveis (não deixe para depois)', Hourglass], ['inicio', 'Primeiros passos', Rocket]]),
];
const SUB_CATEGORY: Record<string, CategoryId> = Object.fromEntries(CATEGORIES.flatMap(c => c.subs.map(s => [s.id, c.id])));
/** Total de itens no jogo por subcategoria (só as que têm total conhecido). */
/*
 * Totais publicados no GTA Wiki (wiki-base.ts, atualizado todo dia) valem por cima dos de cima,
 * quando a página do wiki corresponde a subcategorias nossas. Várias páginas numa subcategoria somam
 * (ex.: revistas de estilo de Jason + de Lucia + tatuagens). Total de subcategorias divididas de um jeito
 * que o wiki não divide (ex.: WAiNK) não é mexido: não dá para repartir sem inventar.
 */
const TOTAL_WIKI_PARA: Record<string, SubcategoryId> = {
  'Cocaine Flamingos': 'flamingo', 'Luxury Watches': 'relogio', 'Unique Playlists': 'playlist', 'Book Swaps': 'livro',
  'Magazines, Books & Comics': 'revista', 'Magazine Tattoos': 'revista-estilo', "Lucia's Magazine Styles": 'revista-estilo', "Jason's Magazine Styles": 'revista-estilo',
};
export const PARA_100: Partial<Record<SubcategoryId, number>> = {};
{
  const soma = new Map<SubcategoryId, number>();
  for (const [pagina, total, para100, itens] of TOTAIS_WIKI) {
    const sub = TOTAL_WIKI_PARA[pagina];
    if (!sub) continue;
    soma.set(sub, (soma.get(sub) ?? 0) + (itens || total));
    if (para100) PARA_100[sub] = para100;
  }
  for (const c of CATEGORIES) for (const sb of c.subs) { const t = soma.get(sb.id); if (t) sb.total = t; }
}
const SUB_TOTAL: Record<string, number> = Object.fromEntries(CATEGORIES.flatMap(c => c.subs.filter(s => s.total).map(s => [s.id, s.total as number])));
export const TOTAL_DO_JOGO = Object.values(SUB_TOTAL).reduce((a, b) => a + b, 0);

/* =========================================================================
   FICHA DE CADA PIN
   Cada categoria tem um modelo de ficha (grupos de campos). Os valores ficam
   em marker.ficha[id do campo]. O painel mostra só o que está preenchido e
   lista o que falta, convidando quem joga a mandar o dado. Os campos de
   veículos seguem o que o jogo mostra (scanner WAiNK: rastreador, segurança,
   valor de venda e custo de registro; desempenho de 0 a 10).
   ========================================================================= */
const fc = (id: string, label: string, tipo: FichaTipo, extra: Partial<FichaCampo> = {}): FichaCampo => ({ id, label, tipo, ...extra });
const fg = (id: string, label: string, icon: Icon, campos: FichaCampo[]): FichaGrupo => ({ id, label, icon, campos });
const DIFICULDADE = fc('dificuldade', 'Dificuldade', 'opcao', { opcoes: ['Fácil', 'Média', 'Difícil', 'Muito difícil'], tons: ['ok', 'info', 'alerta', 'perigo'], destaque: true });
const TEMPO = fc('tempo', 'Tempo estimado', 'texto', { dica: 'Ex.: 10–15 min', destaque: true });
const PERDIVEL = fc('perdivel', 'Perdível', 'sim-nao', { dica: 'Some depois de certo ponto da história?' });
const CONTA100 = fc('conta100', 'Conta para os 100%', 'sim-nao');
const DESBLOQUEIO = fc('desbloqueio', 'Quando libera', 'texto', { dica: 'Ex.: depois da missão X, no capítulo 2' });
const HORARIO = fc('funcionamento', 'Horário de funcionamento', 'texto', { dica: 'Ex.: 6h às 22h (horário do jogo)' });
const RARIDADE = fc('raridade', 'Raridade', 'opcao', { opcoes: ['Comum', 'Incomum', 'Raro', 'Único'], tons: ['info', 'ok', 'raro', 'alerta'], destaque: true });
const NUMERO_SERIE = fc('numero', 'Número na coleção', 'texto', { dica: 'Ex.: 7/24', destaque: true });
/* Endereço (vem do gtadb nos pontos importados; o editor completa os outros). */
const ENDERECO = fc('endereco', 'Endereço no jogo', 'texto', { dica: 'Rua, bairro e região, como aparece no jogo' });
const INSPIRADO = fc('inspirado', 'Inspiração na vida real', 'texto', { dica: 'Lugar real que serviu de modelo' });
const ENTRA = fc('entra', 'Dá para entrar', 'sim-nao');
const LOCAL = fg('local', 'Endereço', MapPinned, [ENDERECO, INSPIRADO, ENTRA]);
const NA_PRATICA = (...extra: FichaCampo[]) => fg('pratica', 'Na prática', Gauge, [DIFICULDADE, TEMPO, ...extra, PERDIVEL, CONTA100]);
const BARRA = (id: string, label: string) => fc(id, label, 'barra', { max: 10, dica: '0 a 10, como no jogo (uma casa decimal)' });

export const FICHAS: Record<CategoryId, FichaGrupo[]> = {
  lugares: [
    fg('lugar', 'Sobre o lugar', MapPinned, [
      fc('tipo', 'Tipo', 'texto', { dica: 'Ex.: hotel, centro financeiro, praia, pântano', destaque: true }),
      ENDERECO,
      fc('inspirado', 'Inspiração na vida real', 'texto', { dica: 'Ex.: Miami Beach' }),
      ENTRA,
      fc('acesso', 'Melhor forma de chegar', 'texto', { destaque: true }),
      fc('tem', 'O que tem aqui', 'lista', { dica: 'Um item por linha: lojas, esconderijo, oficina…' }),
      fc('ligacoes', 'Missões e contatos ligados', 'lista'),
      DESBLOQUEIO,
    ]),
  ],
  historia: [
    fg('missao', 'Missão', Flag, [
      fc('contato', 'Quem passa a missão', 'texto', { destaque: true }),
      fc('pagamento', 'Pagamento', 'dinheiro', { destaque: true }),
      fc('desbloqueia', 'Desbloqueia', 'lista', { dica: 'Missões, lugares, veículos… um por linha' }),
      fc('opcionais', 'Objetivos opcionais', 'lista'),
      fc('escolha', 'Tem escolha que muda o rumo', 'sim-nao'),
    ]),
    NA_PRATICA(),
  ],
  acontecimentos: [
    fg('evento', 'Como acontece', Shuffle, [
      fc('gatilho', 'O que faz aparecer', 'texto', { destaque: true }),
      fc('repete', 'Acontece mais de uma vez', 'sim-nao'),
      fc('pagamento', 'Recompensa em dinheiro', 'dinheiro', { destaque: true }),
      fc('consequencia', 'Consequência', 'texto', { dica: 'Ex.: libera um contato, rende um veículo' }),
    ]),
    NA_PRATICA(),
  ],
  contratos: [
    fg('golpe', 'Golpe ou contrato', Banknote, [
      fc('contato', 'Contratante', 'texto', { destaque: true }),
      fc('pagamento', 'Pagamento', 'dinheiro', { destaque: true }),
      fc('preparacao', 'Preparação necessária', 'lista', { dica: 'Equipamentos, veículos, etapas… um por linha' }),
      fc('abordagens', 'Abordagens possíveis', 'lista'),
      fc('procurado', 'Nível de procurado esperado', 'numero', { unidade: 'estrelas' }),
      fc('recarga', 'Pode repetir depois de', 'texto'),
    ]),
    NA_PRATICA(),
  ],
  roubos: [
    fg('roubo', 'O assalto', Store, [
      fc('ganho', 'Quanto rende', 'texto', { dica: 'Ex.: $1.500 a $3.000', destaque: true }),
      fc('saque', 'O que se leva', 'texto', { dica: 'Ex.: dinheiro do caixa, joias, notas marcadas' }),
      fc('receptador', 'Onde vender o saque', 'texto'),
      fc('seguranca', 'Segurança no local', 'texto', { dica: 'Ex.: segurança armado, câmeras, botão de pânico' }),
      fc('policia', 'Tempo até a polícia chegar', 'texto'),
      fc('procurado', 'Nível de procurado', 'numero', { unidade: 'estrelas', destaque: true }),
      fc('recarga', 'Pode roubar de novo depois de', 'texto', { dica: 'Ex.: 1 dia no jogo' }),
      fc('fuga', 'Rota de fuga sugerida', 'texto'),
      DESBLOQUEIO,
    ]),
    LOCAL,
    NA_PRATICA(),
  ],
  cofres: [
    fg('acesso', 'Acesso', Vault, [
      fc('ferramenta', 'O que precisa para abrir', 'texto', { destaque: true }),
      fc('codigo', 'Onde achar o código ou a chave', 'texto'),
      fc('conteudo', 'O que tem dentro', 'lista'),
      fc('valor', 'Valor aproximado', 'dinheiro', { destaque: true }),
      fc('unico', 'Só uma vez', 'sim-nao'),
    ]),
    NA_PRATICA(),
  ],
  dinheiro: [
    fg('achado', 'O achado', Coins, [
      fc('valor', 'Valor', 'dinheiro', { destaque: true }),
      fc('item', 'Arma ou item', 'texto', { destaque: true }),
      fc('volta', 'Reaparece', 'sim-nao'),
      fc('acesso', 'Como alcançar', 'texto'),
    ]),
  ],
  cartas: [
    fg('carta', 'A carta', WalletCards, [
      NUMERO_SERIE, RARIDADE,
      fc('premio', 'Prêmio da coleção completa', 'texto'),
      fc('acesso', 'Como alcançar', 'texto'),
    ]),
  ],
  reliquias: [
    fg('reliquia', 'A relíquia', Gem, [
      NUMERO_SERIE,
      fc('valor', 'Valor de venda', 'dinheiro', { destaque: true }),
      fc('comprador', 'Onde vender', 'texto'),
      fc('precisa', 'Precisa de', 'texto', { dica: 'Ex.: barco, mergulho, horário noturno' }),
      RARIDADE,
    ]),
  ],
  midia: [
    fg('registro', 'O registro', Mic, [
      NUMERO_SERIE,
      fc('duracao', 'Duração', 'texto'),
      fc('conteudo', 'Do que se trata', 'texto'),
      fc('premio', 'Prêmio da coleção completa', 'texto'),
    ]),
  ],
  exploracao: [
    fg('descoberta', 'Descoberta', Compass, [
      fc('precisa', 'Precisa de', 'texto', { dica: 'Ex.: barco, roupa de mergulho, pá', destaque: true }),
      fc('profundidade', 'Profundidade ou altura', 'texto'),
      fc('achado', 'O que se encontra', 'lista'),
      fc('valor', 'Valor', 'dinheiro', { destaque: true }),
    ]),
  ],
  turismo: [
    fg('visita', 'Visita', Camera, [
      fc('melhor', 'Melhor horário para ver', 'texto', { destaque: true }),
      fc('angulo', 'Onde ficar para a foto', 'texto'),
      fc('inspirado', 'Inspiração na vida real', 'texto'),
      fc('curiosidade', 'Curiosidade', 'texto'),
      ENDERECO, ENTRA,
    ]),
  ],
  misterios: [
    fg('misterio', 'O mistério', Sparkles, [
      fc('gatilho', 'Condição para aparecer', 'texto', { destaque: true }),
      fc('referencia', 'Referência a', 'texto'),
      fc('confirmado', 'Confirmado por mais de um jogador', 'sim-nao', { destaque: true }),
      fc('recompensa', 'O que ganha', 'texto'),
    ]),
  ],
  fauna: [
    fg('animal', 'O animal', PawPrint, [
      fc('especie', 'Espécie', 'texto', { destaque: true }),
      RARIDADE,
      fc('habitat', 'Onde vive', 'texto'),
      fc('periodo', 'Quando aparece', 'texto', { dica: 'Ex.: ao amanhecer, com chuva' }),
      fc('isca', 'Arma ou isca recomendada', 'texto'),
      fc('valor', 'Valor de venda', 'dinheiro', { destaque: true }),
      fc('perigoso', 'Ataca', 'sim-nao'),
    ]),
  ],
  veiculos: [
    fg('veiculo', 'Ficha do veículo', Car, [
      fc('fabricante', 'Fabricante', 'texto', { sugestoes: ['Grotti', 'Pegassi', 'Progen', 'Truffade', 'Vapid'] }),
      fc('classe', 'Classe', 'texto', { sugestoes: [...CLASSES_VEICULO] }),
      fc('estilo', 'Estilo', 'texto'),
      fc('era', 'Era', 'texto'),
      fc('oficina', 'Oficina especialista', 'texto', { dica: 'A oficina que trabalha com este carro' }),
      fc('lugares', 'Lugares', 'numero'),
      fc('preco', 'Preço de compra', 'dinheiro', { destaque: true, dica: 'Preço na loja do jogo, quando dá para comprar' }),
    ]),
    fg('desempenho', 'Desempenho', Gauge, [
      BARRA('velocidade', 'Velocidade'), BARRA('aceleracao', 'Aceleração'), BARRA('asfalto', 'Dirigibilidade no asfalto'),
      BARRA('offroad', 'Dirigibilidade fora de estrada'), BARRA('resistencia', 'Resistência'),
      fc('nota', 'Nota geral', 'texto', { dica: 'Como aparece no jogo' }),
    ]),
    fg('wainK', 'Roubo, venda e registro (WAiNK)', ScanLine, [
      fc('rastreador', 'Rastreador', 'opcao', { opcoes: ['Sem rastreador', 'Padrão', 'Avançado'], tons: ['ok', 'alerta', 'perigo'], destaque: true }),
      fc('seguranca', 'Segurança', 'multi', { opcoes: ['Trancado', 'Alarme', 'Sem chave (keyless)'] }),
      fc('ferramenta', 'Ferramenta para entrar', 'multi', { opcoes: ['Nenhuma', 'Slim Jim', 'Clonador de chave'] }),
      fc('venda', 'Valor de venda', 'dinheiro', { destaque: true, dica: 'Com o veículo em bom estado' }),
      fc('registro', 'Custo de registro', 'dinheiro', { destaque: true }),
      fc('comprador', 'Quem compra', 'multi', { opcoes: ['Moses Watkins', "Pay 'n' Spray", 'Randy'] }),
      fc('desejos', 'Na lista de desejos do Randy', 'sim-nao'),
    ]),
    fg('onde', 'Onde e como conseguir', MapPinned, [
      fc('aparece', 'Onde costuma aparecer', 'texto'),
      RARIDADE,
      fc('compra', 'Preço de compra', 'dinheiro', { dica: 'Se dá para comprar no jogo' }),
      fc('personalizavel', 'Personalizável', 'sim-nao'),
      DESBLOQUEIO,
    ]),
  ],
  'servicos-auto': [
    fg('servico', 'Serviço', Wrench, [
      fc('oferece', 'O que oferece', 'lista', { destaque: true }),
      fc('preco', 'Preço médio', 'texto', { destaque: true }),
      fc('rastreador', 'Aceita veículo com rastreador', 'multi', { opcoes: ['Sem rastreador', 'Padrão', 'Avançado'] }),
      fc('limite', 'Limite por dia', 'texto', { dica: 'Ex.: 3 carros roubados por dia do jogo' }),
      HORARIO, DESBLOQUEIO,
    ]),
    LOCAL,
  ],
  transporte: [
    fg('linha', 'Linhas e tarifas', Bus, [
      fc('destinos', 'Destinos', 'lista', { destaque: true }),
      fc('tarifa', 'Tarifa', 'dinheiro', { destaque: true }),
      fc('horarios', 'Horários', 'texto'),
    ]),
    LOCAL,
  ],
  servicos: [
    fg('lugar', 'O lugar', Building2, [
      fc('oferece', 'O que oferece', 'lista'),
      fc('preco', 'Preço ou custo', 'dinheiro', { destaque: true }),
      fc('renda', 'Rende por dia', 'dinheiro', { dica: 'Negócios e imóveis', destaque: true }),
      fc('vagas', 'Vagas na garagem', 'numero'),
      HORARIO, DESBLOQUEIO,
    ]),
    LOCAL,
  ],
  estilo: [
    fg('loja', 'A loja', Shirt, [
      fc('marca', 'Loja ou marca', 'texto', { destaque: true }),
      fc('faixa', 'Faixa de preço', 'texto', { destaque: true }),
      fc('destaques', 'Itens de destaque', 'lista'),
      HORARIO, DESBLOQUEIO,
    ]),
    LOCAL,
  ],
  comida: [
    fg('cardapio', 'Cardápio', UtensilsCrossed, [
      fc('itens', 'O que tem', 'lista'),
      fc('preco', 'Preço médio', 'dinheiro', { destaque: true }),
      fc('efeito', 'Efeito no personagem', 'texto', { destaque: true }),
      HORARIO,
    ]),
    LOCAL,
  ],
  esportes: [
    fg('jogo', 'Atividade', Volleyball, [
      fc('entrada', 'Taxa de entrada', 'dinheiro', { destaque: true }),
      fc('premio', 'Prêmio', 'dinheiro', { destaque: true }),
      fc('habilidade', 'Habilidade que melhora', 'texto'),
      HORARIO,
    ]),
    LOCAL,
    NA_PRATICA(),
  ],
  manobras: [
    fg('manobra', 'A manobra', Zap, [
      fc('veiculo', 'Veículo recomendado', 'texto', { destaque: true }),
      fc('velocidade', 'Velocidade mínima', 'texto'),
      fc('direcao', 'De onde sair', 'texto'),
    ]),
    NA_PRATICA(),
  ],
  corridas: [
    fg('corrida', 'A corrida', FlagTriangleRight, [
      fc('veiculo', 'Veículos permitidos', 'texto', { destaque: true }),
      fc('voltas', 'Voltas', 'numero'),
      fc('distancia', 'Distância', 'texto'),
      fc('entrada', 'Taxa de entrada', 'dinheiro'),
      fc('premio', 'Prêmio', 'dinheiro', { destaque: true }),
      fc('recorde', 'Tempo para ganhar', 'texto'),
    ]),
    LOCAL,
    NA_PRATICA(),
  ],
  cem: [
    fg('meta', 'Rumo aos 100%', Trophy, [
      fc('trofeu', 'Troféu ou conquista', 'texto', { destaque: true }),
      fc('prazo', 'Até quando dá para fazer', 'texto', { destaque: true }),
      fc('dica', 'Dica rápida', 'texto'),
    ]),
    NA_PRATICA(),
  ],
};
/** Campos da ficha de uma categoria, na ordem em que aparecem. */
const fichaCampos = (cat: CategoryId) => (FICHAS[cat] ?? []).flatMap(g => g.campos);
const temValor = (v: FichaValor | undefined) => v !== undefined && v !== '' && !(Array.isArray(v) && v.length === 0);
const BRL = new Intl.NumberFormat('pt-BR');
const DEC1 = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
/** Valor de um campo em texto (busca, dicas e leitores de tela). */
function fichaTexto(c: FichaCampo, v: FichaValor): string {
  if (Array.isArray(v)) return v.join(', ');
  if (typeof v === 'boolean') return v ? 'Sim' : 'Não';
  if (typeof v === 'number') {
    if (c.tipo === 'dinheiro') return `$ ${BRL.format(v)}`;
    if (c.tipo === 'barra') return `${DEC1.format(v)} de ${c.max ?? 10}`;
    return `${BRL.format(v)}${c.unidade ? ' ' + c.unidade : ''}`;
  }
  return v;
}

/** Capítulos da história (filtro da categoria História). 0 = prólogo. */
export const CHAPTERS = [{ n: 0, label: 'Prólogo' }, { n: 1, label: 'Cap. 1' }, { n: 2, label: 'Cap. 2' }, { n: 3, label: 'Cap. 3' }, { n: 4, label: 'Cap. 4' }, { n: 5, label: 'Cap. 5' }];
const CHAPTER_LABEL: Record<number, string> = Object.fromEntries(CHAPTERS.map(c => [c.n, c.label]));

/** Destaques: atalhos prontos que juntam subcategorias de várias categorias. */
export interface Highlight { id: string; label: string; icon: Icon; color: string; subs: SubcategoryId[] }
export const HIGHLIGHTS: Highlight[] = [
  { id: 'grana', label: 'Dinheiro rápido', icon: Coins, color: '#FFD166', subs: ['grana', 'caixa-amarela', 'conveniencia', 'lanchonete', 'bebidas', 'penhor', 'joalheria', 'agencia', 'banco-grande', 'agiota', 'caixa', 'cofre'] },
  { id: 'arsenal', label: 'Arsenal', icon: Sword, color: '#FF4D6D', subs: ['arma', 'arma-unica', 'paraquedas', 'protecao', 'loja-armas'] },
  { id: 'garagem', label: 'Garagem dos sonhos', icon: Car, color: '#22D3EE', subs: ['unico', 'especial', 'wyman', 'gratis', 'encomenda', 'abandonado'] },
  { id: 'invasao', label: 'Cofres e invasões', icon: Vault, color: '#FFB347', subs: ['cofre', 'computador', 'porta', 'lab'] },
  { id: 'misterio', label: 'Caça aos mistérios', icon: Sparkles, color: '#E040FB', subs: ['easter', 'ovni', 'fantasma', 'classico', 'lenda', 'submerso'] },
  { id: 'colecao', label: 'Colecionador', icon: WalletCards, color: '#B15CFF', subs: [...CARTAS.map(c => c[0]), 'meteorito', 'flamingo', 'container', 'relogio', 'pacote', 'garrafa', 'maleta'] },
];

const CHARACTER_LABEL: Record<Character, string> = { lucia: 'Lucia', jason: 'Jason', ambos: 'Ambos (Lucia ou Jason)' };
const WEATHER_LABEL: Record<Weather, string> = { limpo: 'Céu limpo', chuva: 'Chuva', tempestade: 'Tempestade', neblina: 'Neblina' };

/* =========================================================================
   3. DADOS DE EXEMPLO
   -------------------------------------------------------------------------
   PONTO DE INTEGRAÇÃO DOS DADOS REAIS. Na inicialização o app tenta, nesta
   ordem: (1) a cópia de trabalho do modo editor (localStorage), (2) o arquivo
   data/markers.json publicado junto com o site, (3) os exemplos abaixo.
   Use o modo editor para cadastrar os pontos reais e exportar o JSON.
   ========================================================================= */
const PLACE_TEXT: Record<string, string> = {
  bairro: 'Cidade ou bairro', natural: 'Área natural', aeroporto: 'Aeroporto ou porto', atracao: 'Ponto de referência', predio: 'Prédio',
};
const GTADB_CREDITO = `Nome e posição: ${GTADB_FONTE.nome} (${GTADB_FONTE.licenca})`;
const INSPIRA_LC: Record<string, string> = Object.fromEntries(Object.entries(GTADB_INSPIRA).map(([k, v]) => [k.toLowerCase(), v]));
/** Lugar nomeado no mapa oficial. A região é calculada pela posição (pointInPoly é declarada mais abaixo). */
function pl(sub: SubcategoryId, title: string, coordinates: Coords): MapMarker {
  const rg = REGIONS.find(r => pointInPoly(coordinates, r.poly)) ?? REGIONS[1];
  const id = 'lg-' + title.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
  const insp = INSPIRA_LC[title.toLowerCase()];
  return {
    id, title, region: rg.id, category: SUB_CATEGORY[sub], subcategory: sub, coordinates,
    description: `${PLACE_TEXT[sub]} de ${rg.label}, com o nome e a posição conferidos no mapa oficial de Leonida publicado pela Rockstar Games.`,
    howToSteps: [], requirements: { character: 'ambos' }, rewards: [], status: 'verificado', tags: ['mapa-oficial'],
    ...(insp ? { ficha: { inspirado: insp }, fonte: `Mapa oficial da Rockstar Games · inspiração real: ${GTADB_FONTE.nome} (${GTADB_FONTE.licenca})` } : {}),
  };
}

/*
 * Pontos do gtadb.org (CC BY 4.0): prédios, serviços e lugares que dá para
 * assaltar. A lista vem de gtadb-base.ts (gerado por tools/gerar_gtadb.py).
 * Os valores dos assaltos são a faixa típica de cada tipo publicada em guias
 * de jogadores: entram como "não verificado" até alguém conferir no jogo.
 */
interface RouboInfo { ganho: string; ganhoNota?: string; saque: string; receptador: string; desbloqueio: string; seguranca: string; passos: string[]; nota: string; procurado?: number }
const PASSOS_BALCAO = [
  'Cubra o rosto antes de entrar: a polícia reconhece roupa e veículo depois.',
  'Renda o caixa: com a arma apontada ele esvazia a registradora (ou nocauteie e pegue você mesmo).',
  'Se houver cofre nos fundos, procure o código em bilhetes, na tela do computador ou com o segurança.',
  'Saia com um veículo por perto e deposite o dinheiro: dinheiro vivo se perde se você for preso ou morrer.',
];
const PASSOS_VITRINE = [
  'Cubra o rosto e veja no mapa as portas dos fundos e laterais.',
  'Quebrar vitrine ou chutar porta dispara o alarme: se der, desligue antes no painel branco dos fundos.',
  'Abra o cofre dos fundos com o código ou à força (faz barulho).',
  'Fuja e venda o saque a um receptador antes de ser pego: joia não é dinheiro até ser vendida.',
];
const PASSOS_BANCO = [
  'Tenha o bloqueador de tinta da missão "Credit Check": sem ele ninguém compra as notas marcadas.',
  'Cuide do alarme e das câmeras; a gravação fica na sala de segurança (câmera com ícone de nuvem não dá para apagar).',
  'Pegue o dinheiro do caixa e o cofre; nos bancos grandes, a caixa-forte só abre quando chega o carro-forte.',
  'Fuja e venda as notas marcadas à Yasmani, em Little Cuba.',
];
const SEG_PADRAO = 'Funcionários, câmeras e alarme';
const BALCAO = { ganho: 'Alguns milhares de dólares', ganhoNota: 'O cofre dos fundos, quando tem, rende mais que o caixa.', saque: 'Dinheiro do caixa e, quando tem, do cofre dos fundos', receptador: 'Não precisa: é dinheiro vivo (deposite logo)', desbloqueio: 'Desde o começo', seguranca: SEG_PADRAO, passos: PASSOS_BALCAO };
const ROUBO_INFO: Record<string, RouboInfo> = {
  conveniencia: { ...BALCAO, nota: 'Loja de balcão: entra nos assaltos rápidos ("Stick Ups"), que os guias contam em 91 pelo mapa.' },
  lanchonete: { ...BALCAO, nota: 'Lanchonete: entra nos assaltos rápidos ("Stick Ups"), que os guias contam em 91 pelo mapa.' },
  bebidas: { ...BALCAO, nota: 'Loja de bebidas: entra nos assaltos rápidos ("Stick Ups"), que os guias contam em 91 pelo mapa.' },
  penhor: { ganho: '$1.000 a $12.000', saque: 'Itens das vitrines e o cofre dos fundos (é saque: precisa vender)', receptador: 'Dunk, no trailer de Port Gellhorn (paga pouco); Yasmani, em Little Cuba, a partir do capítulo 3',
    desbloqueio: 'Capítulo 2, depois da missão "Coffee Break"', seguranca: SEG_PADRAO, passos: PASSOS_VITRINE,
    nota: 'Casa de penhor: um dos 35 "Smash \'n\' Grabs" do jogo (15 casas de penhor e 20 joalherias, segundo os guias).' },
  joalheria: { ganho: '$10.000 a $25.000', ganhoNota: 'As joalherias de Vice City costumam pagar mais ($14.000 a $25.000).', saque: 'Joias das vitrines e o cofre dos fundos (é saque: precisa vender)',
    receptador: 'Yasmani, em Little Cuba, ou Dunk, em Port Gellhorn (paga pouco)', desbloqueio: 'Capítulo 3, depois de "Yasmani\'s Jewelry Jobs"', seguranca: SEG_PADRAO, passos: PASSOS_VITRINE,
    nota: 'Joalheria: um dos 35 "Smash \'n\' Grabs" do jogo (20 joalherias e 15 casas de penhor, segundo os guias).' },
  agencia: { ganho: '$5.000 a $20.000', saque: 'Notas marcadas do caixa e do cofre', receptador: 'Yasmani, em Little Cuba (precisa do bloqueador de tinta)',
    desbloqueio: 'Capítulo 3, depois de "Credit Check"', seguranca: SEG_PADRAO, passos: PASSOS_BANCO,
    nota: 'Agência bancária: uma das 14 agências pequenas que dá para assaltar, segundo os guias.' },
  'banco-grande': { ganho: 'Até $205.000', ganhoNota: 'O valor alto vem da caixa-forte; o caixa e o cofre rendem bem menos.', saque: 'Caixa, cofre e caixa-forte, em notas marcadas', receptador: 'Yasmani, em Little Cuba (precisa do bloqueador de tinta)',
    desbloqueio: 'Fim do capítulo 4, depois de "That\'s Where The Money Is…"', seguranca: 'Guardas, câmeras, alarme; a caixa-forte só abre com o carro-forte', passos: PASSOS_BANCO, procurado: 4,
    nota: 'Banco com caixa-forte: um dos 8 bancos grandes do jogo, segundo os guias.' },
  agiota: { ganho: '$5.000 a $15.000', ganhoNota: 'A loja de Little Cuba chega a $25.000.', saque: 'Dinheiro do caixa e do cofre dos fundos, em notas marcadas', receptador: 'Yasmani, em Little Cuba (precisa do bloqueador de tinta)',
    desbloqueio: 'Capítulo 3, depois de "Credit Check"', seguranca: SEG_PADRAO, passos: PASSOS_BANCO, nota: 'Payday Loan: uma das 7 lojas de empréstimo que dá para assaltar, segundo os guias.' },
};
const AGENCIA_TOP = '$15.000 a $45.000';
const CAVEAT_ROUBO = 'O valor é a faixa típica deste tipo de assalto nos guias de jogadores; no jogo, o mapa mostra quanto cada assalto pode render.';
function onde(endereco: string, rg: Region) { return endereco || rg.label; }
function gd([chave, sub, title, x, y, endereco, inspirado, flags, tipo, extra]: GtadbLinha): MapMarker {
  const coordinates: Coords = [x, y];
  const rg = REGIONS.find(r => pointInPoly(coordinates, r.poly)) ?? REGIONS[1];
  const category = SUB_CATEGORY[sub], roubo = category === 'roubos', info = ROUBO_INFO[sub];
  const avisos = [
    flags & 8 ? 'O gtadb ainda não tem o nome deste lugar.' : '',
    flags & 4 ? 'O nome ainda é incerto.' : '',
    flags & 16 ? 'O nome é um apelido dado pela comunidade, não aparece no jogo.' : '',
    flags & 2 ? 'O gtadb ainda não confirmou este ponto.' : '',
  ].filter(Boolean).join(' ');
  const ficha: Record<string, FichaValor> = {};
  if (endereco) ficha.endereco = endereco;
  if (inspirado) ficha.inspirado = inspirado;
  if (flags & 1) ficha.entra = true;
  if (category === 'lugares') ficha.tipo = tipo >= 0 ? GTADB_TIPOS[tipo] : sub === 'natural' ? 'Natureza' : sub === 'aeroporto' ? 'Transporte' : 'Prédio';
  let description = `Em ${onde(endereco, rg)}. Nome e posição do gtadb.org, o mapa colaborativo da comunidade.`;
  if (roubo && info) {
    const posto = /gas|posto/i.test(title);
    description = [posto ? 'A loja de conveniência do posto entra nos assaltos rápidos ("Stick Ups"), segundo os guias.' : info.nota,
      extra === 'top' ? 'Está entre as três agências que mais rendem, segundo os guias.' : info.ganhoNota ?? '', CAVEAT_ROUBO].filter(Boolean).join(' ');
    if (extra === 'top' && /lombank/i.test(title)) description += ' Os guias citam um Lombank de Ocean Beach entre as agências que mais rendem e outro entre os bancos com caixa-forte ($135.000 a $205.000): confira qual prédio é qual.';
    Object.assign(ficha, { ganho: extra === 'top' ? AGENCIA_TOP : info.ganho, saque: info.saque, receptador: info.receptador, desbloqueio: info.desbloqueio, seguranca: info.seguranca },
      info.procurado ? { procurado: info.procurado } : {});
  }
  if (avisos) description += ' ' + avisos;
  return {
    id: 'gd-' + chave.toLowerCase() + (roubo ? '-roubo' : ''), title, region: rg.id, category, subcategory: sub, coordinates,
    description, howToSteps: roubo && info ? info.passos : [], requirements: { character: 'ambos' }, rewards: [], status: 'nao-verificado',
    tags: ['fonte-externa', 'gtadb', ...(roubo ? [] : ['referencia']), ...(flags & 2 ? ['nao-confirmado'] : [])], ficha,
    fonte: roubo ? `${GTADB_CREDITO} · Valores: faixas publicadas em guias de jogadores, a confirmar no jogo` : GTADB_CREDITO,
  };
}

/* 110 lugares lidos do mapa oficial. Missões, colecionáveis e atividades entram pelo modo editor ou por data/markers.json. */
const MARCADORES_OFICIAIS: MapMarker[] = [
  pl('natural', 'Hyde Island', [578, 125]),
  pl('natural', 'Saint Attaway Islands', [530, 144]),
  pl('natural', 'Frampton Islands', [657, 165]),
  pl('natural', 'Featherstone Islands', [372, 185]),
  pl('natural', 'Zephyr Islands', [231, 329]),
  pl('bairro', 'Bonanza', [483, 154]),
  pl('bairro', 'Moreau', [516, 199]),
  pl('atracao', 'MacAlister Gold Mine', [468, 199]),
  pl('atracao', 'Tallaloko Lakeside Resort', [613, 218]),
  pl('natural', 'Mount Kalaga National Park', [497, 287]),
  pl('bairro', 'Grayson', [372, 266]),
  pl('bairro', 'Millport', [667, 285]),
  pl('natural', 'Little Hardin Island', [795, 315]),
  pl('natural', 'Richard Barebone State Park', [732, 341]),
  pl('atracao', 'Mount Hailes Country Club', [678, 355]),
  pl('natural', 'Lake Leonida', [613, 411]),
  pl('natural', 'Draper Island', [234, 387]),
  pl('natural', 'Manifest Canyon', [381, 385]),
  pl('atracao', 'Father Scrumpy\'s Red Apple Orchard', [337, 377]),
  pl('atracao', 'Thrillbilly Mud Club', [476, 412]),
  pl('atracao', 'Ambrosia Raceway Park', [541, 399]),
  pl('atracao', 'Ambrosia Rodeo Association', [531, 435]),
  pl('bairro', 'Ambrosia', [556, 471]),
  pl('atracao', 'Allied Crystal', [547, 499]),
  pl('bairro', 'Frogswater', [439, 459]),
  pl('bairro', 'Waning Sands', [761, 422]),
  pl('bairro', 'Sabal Palms', [719, 425]),
  pl('bairro', 'Vinewood Beach', [815, 447]),
  pl('atracao', 'Evergreen Mall of Waning Sands', [737, 458]),
  pl('bairro', 'Port Gellhorn', [291, 471]),
  pl('aeroporto', 'Wild Hog Airfield', [248, 503]),
  pl('natural', 'Wild Hog Point', [228, 523]),
  pl('atracao', 'Howe Dairy', [431, 504]),
  pl('atracao', 'Tucker\'s Citrus Farms', [468, 515]),
  pl('atracao', 'Chateau Cellerica', [643, 510]),
  pl('bairro', 'Belville', [668, 528]),
  pl('natural', 'Sandbars', [116, 550]),
  pl('bairro', 'Emerald Springs', [458, 570]),
  pl('atracao', 'Gellhorn Raceway', [284, 590]),
  pl('bairro', 'Gellhorn', [341, 612]),
  pl('atracao', 'Leonida State Prison', [397, 628]),
  pl('natural', 'Buckskin Swamp', [479, 647]),
  pl('natural', 'Crude Islands', [165, 597]),
  pl('atracao', 'Leaf Links', [793, 568]),
  pl('bairro', 'Decor District', [742, 588]),
  pl('bairro', 'Washington Beach', [891, 607]),
  pl('natural', 'Washington Island', [854, 588]),
  pl('natural', 'Penmarch Isle', [820, 605]),
  pl('bairro', 'Stockyard', [740, 616]),
  pl('natural', 'Oldby Island', [860, 623]),
  pl('bairro', 'La Perle', [692, 637]),
  pl('natural', 'Rialto Islands', [786, 637]),
  pl('bairro', 'Bayside', [735, 649]),
  pl('natural', 'Casanova Island', [817, 646]),
  pl('natural', 'Catalan Island', [766, 658]),
  pl('natural', 'Vespucci Island', [795, 666]),
  pl('natural', 'Salton Memorial Island', [812, 677]),
  pl('natural', 'Starfish Island', [807, 707]),
  pl('bairro', 'Ocean Beach', [889, 724]),
  pl('bairro', 'Vice Beach', [876, 664]),
  pl('bairro', 'Balsero', [593, 689]),
  pl('bairro', 'Rockridge', [663, 686]),
  pl('bairro', 'Crosstown', [713, 684]),
  pl('atracao', 'Tisha Wocka Flea Market', [557, 688]),
  pl('atracao', 'Sahara Arena', [737, 709]),
  pl('atracao', 'FLAM', [733, 696]),
  pl('bairro', 'Little Cuba', [672, 738]),
  pl('bairro', 'Downtown', [716, 740]),
  pl('bairro', 'Salton', [628, 749]),
  pl('natural', 'Waxman Island', [790, 738]),
  pl('atracao', 'Port Vice City', [827, 772]),
  pl('aeroporto', 'Vice City International Airport (VCIA)', [569, 785]),
  pl('bairro', 'Capri', [272, 721]),
  pl('natural', 'Tortoise Lake', [299, 716]),
  pl('natural', 'Belpoint', [152, 761]),
  pl('atracao', 'Breakwater Quarry', [428, 811]),
  pl('bairro', 'Tequesta', [686, 830]),
  pl('atracao', 'Tequesta Retreat', [745, 822]),
  pl('natural', 'Dalton Island', [892, 829]),
  pl('bairro', 'Big Pine', [385, 870]),
  pl('atracao', 'Sahara Network Data Center', [464, 864]),
  pl('atracao', 'Vice City Oceanarium', [755, 852]),
  pl('natural', 'Courtland Park', [732, 870]),
  pl('natural', 'Gloriana Key', [821, 873]),
  pl('bairro', 'Bluegrass', [565, 884]),
  pl('bairro', 'Peacock Bay', [676, 893]),
  pl('natural', 'Catalan Key', [745, 897]),
  pl('natural', 'Bobcat Key', [317, 893]),
  pl('aeroporto', 'Henry J Edwards Airport', [354, 917]),
  pl('bairro', 'Southside', [632, 909]),
  pl('bairro', 'Peacock Estates', [670, 920]),
  pl('natural', 'Grassrivers', [448, 923]),
  pl('atracao', 'Paradise RV Park', [473, 950]),
  pl('bairro', 'Hamlet', [564, 954]),
  pl('atracao', 'Hamlet Correctional Institution', [556, 936]),
  pl('bairro', 'South Vice-Dale', [628, 946]),
  pl('atracao', 'Boone Speedway', [552, 977]),
  pl('bairro', 'Watson Bay', [426, 979]),
  pl('atracao', 'J.H. Power Station', [639, 995]),
  pl('bairro', 'Pelican Valley', [523, 1031]),
  pl('natural', 'Corsair Key', [688, 1035]),
  pl('natural', 'Shoeless Keys', [612, 1066]),
  pl('bairro', 'Key Lento', [573, 1171]),
  pl('natural', 'Riquezas Keys', [199, 1174]),
  pl('natural', 'Goose Key', [262, 1199]),
  pl('natural', 'Permit Keys', [343, 1194]),
  pl('bairro', 'Southwind', [315, 1201]),
  pl('aeroporto', 'Mile Zero Air Station', [259, 1225]),
  pl('natural', 'Maroon Key', [444, 1215]),
  pl('natural', 'Abisma Key', [446, 1267]),
];
/** Pontos de consulta (prédios etc.) não contam para os 100%, a não ser que a subcategoria tenha total no jogo. */
export const contaNoProgresso = (m: MapMarker) => !!SUB_TOTAL[m.subcategory] || !(m.tags?.includes('referencia') || m.tags?.includes('fonte-externa'));
/** Pontos do gtadb.org: serviços, prédios e alvos de assalto. */
export const GTADB_MARKERS: MapMarker[] = GTADB_BASE.filter(r => SUB_CATEGORY[r[1]]).map(gd);
/** Dados próprios do mapa (lugares do mapa oficial). gtadb e as bases abertas entram por cima, em mesclarFontes(). */
export const DEFAULT_MARKERS: MapMarker[] = MARCADORES_OFICIAIS;

/*
 * Troféus: a lista oficial do jogo (55, segundo o GTA Wiki: wiki-base.ts, atualizada
 * todo dia pelo GitHub Action). Aqui ficam a tradução do requisito e a regra que
 * liga cada troféu ao mapa e às missões. Troféu novo que apareça no wiki entra
 * sozinho: "Complete <missão>." e "Complete Chapter N." viram regra automática;
 * o resto fica para marcar à mão até ganhar regra aqui.
 */
const GRAU_TROFEU: Record<string, TrophyTier> = { platinum: 'platina', gold: 'ouro', silver: 'prata', bronze: 'bronze' };
const TROFEU_PT: Record<string, string> = {
  'Vice Got a Price!': 'Parabéns! Você é uma lenda de Leonida. Conquiste todos os outros troféus.',
  'A Long Road': 'Chegue aos 100% de conclusão.',
  'Cunning Stunts': 'Complete 250 manobras (saltos, BASE, voos de faca e pontes contam).',
  'Master of None': 'Experimente cada tipo de atividade uma vez.',
  'The Shootist': 'Ganhe medalha de ouro em todos os desafios do estande de tiro.',
  'Top Fun': 'Vença uma corrida de drones Top Fun em cada local.',
  'Earn Cash, Not Kudos': 'Vença 20 corridas diferentes.',
  'Baited My Tackle': 'Vença o Cal num desafio de pesca.',
  'Stick Fiddler': 'Termine um jogo de fliperama.',
  'Road to Rehabilitation': 'Conclua a última missão do Andy.',
  'This Was No Boat Accident': 'Conclua a última missão do Kenton.',
  'The Lone Rider': 'Conclua a última missão do Billy.',
  'Strangers & Freaks': 'Conclua 8 séries de missões de estranhos pelo estado de Leonida.',
  'Supply & Demand': 'Conclua a última missão do Randy.',
  'Spin On This!': 'Conclua a última missão do Tyrone.',
  'Positive Mental Attitude': 'Medite em todos os pontos de meditação de Leonida.',
  'Fair Game': 'Cace um animal único para o Bret.',
  "Don't Touch My Deck": 'Complete 3 séries de cartas colecionáveis.',
  'You WAiNKer!': 'Use o WAiNK It em 100 locais.',
  'One Last Thing': 'Conclua 50 desafios.',
  'Hot Together': 'Perca um nível de procurado de 4 estrelas com seu parceiro e escape.',
  'Retail Therapy': 'Roube 3 lojas seguidas com seu parceiro sem perder o nível de procurado.',
  'Whip It Good': 'Descubra 100 veículos (marque no catálogo da aba Veículos).',
  'Gunslinger': 'Derrube 5 inimigos num único uso do Foco de Combate.',
  'Catch Me If You Can': 'Faça uma partida fora do horário no VCIA.',
  'Challenging Tank': 'Faz calor dentro desses Rhinos. (Dica: roube um tanque Rhino na Mile Zero Air Station.)',
  'Sneakthief': 'Roube uma joalheria sem ser detectado.',
  'Maximum Withdrawal': 'Roube 5 cofres de banco e fuja.',
  'A Classic Blitz Play': 'Roube um carro-forte e fuja.',
  'The Goodtime State': 'Explore toda Leonida.',
  'Pest Control': 'Roube uma operação ilegal de cada gangue.',
  'In The Beginning...': 'Tome um drinque com vista em Ocean Beach.',
  'Capital Offense': 'Saia de uma concessionária quebrando a vitrine, em estilo clássico.',
  "Let's Go Bowling": 'Faça a jogada completa no boliche da Kolt & Associates.',
  'Personal Best': 'Uma parceria com apelo de massa. (Troféu secreto.)',
  'Actions Speak Louder': 'Escolhas feitas, para o bem ou para o mal. (Troféu secreto.)',
  'Bad Luck, I Guess': 'Na segunda vez dá certo. (Troféu secreto.)',
  'The Truth Is Out There': 'Que diabos acabou de acontecer? (Troféu secreto.)',
  'Ten Pin': 'Derrube pedestres com golpes corpo a corpo de cima de um veículo.',
  'Dime on the Dollar': 'Ganhe $250.000 lavando notas marcadas com seus contatos.',
  'Treat Yo Self': 'Gaste $100.000 somando todas as lojas.',
  'Little Boxes': 'Compre todas as garagens.',
  'On the Spot': 'Registre 10 veículos no app Scooter Bros.',
};
const missoes = (...nomes: string[]): TrophyRule => ({ kind: 'missoes', ids: nomes.map(missaoId) });
const TROFEU_REGRA: Record<string, TrophyRule> = {
  'Vice Got a Price!': { kind: 'platinum' },
  'A Long Road': { kind: 'all' },
  'You Gotta Know When to Get Off': missoes(MISSOES_PRINCIPAIS.length ? MISSOES_PRINCIPAIS[MISSOES_PRINCIPAIS.length - 1][0] : 'The End Of The Road'),
  'Cunning Stunts': { kind: 'category', category: 'manobras', meta: 250 },
  'The Shootist': { kind: 'sub', sub: 'tiro' },
  'Top Fun': { kind: 'sub', sub: 'drone' },
  'Earn Cash, Not Kudos': { kind: 'category', category: 'corridas', meta: 20 },
  'Stick Fiddler': { kind: 'sub', sub: 'fliperama', meta: 1 },
  'Road to Rehabilitation': { kind: 'contato', contato: 'Andy Lee-Scott' },
  'This Was No Boat Accident': { kind: 'contato', contato: 'Kenton Rees' },
  'The Lone Rider': { kind: 'contato', contato: 'Billy' },
  'Supply & Demand': { kind: 'contato', contato: 'Randy Kozlov' },
  'Spin On This!': { kind: 'contato', contato: 'Tyrone Russo' },
  'Strangers & Freaks': { kind: 'estranhos', meta: 8 },
  'Positive Mental Attitude': { kind: 'sub', sub: 'meditacao' },
  "Don't Touch My Deck": { kind: 'conjuntos', category: 'cartas', meta: 3 },
  'You WAiNKer!': { kind: 'category', category: 'turismo', meta: 100 },
  'Whip It Good': { kind: 'catalogo', meta: 100 },
  'Maximum Withdrawal': { kind: 'subs', subs: ['agencia', 'banco-grande'], meta: 5 },
  'A Classic Blitz Play': { kind: 'sub', sub: 'carro-forte', meta: 1 },
  'Little Boxes': { kind: 'sub', sub: 'garagem' },
};
const NOME_MISSAO = new Map(MISSOES.map(m => [m[0].toLowerCase(), m[0]]));
/** Regra e tradução automáticas para requisitos no formato padrão do jogo. */
function regraAuto(req: string): TrophyRule | null {
  const cap = req.match(/^Complete Chapter (\d+)\.?$/i);
  if (cap) return { kind: 'capitulo', n: Number(cap[1]) };
  const m = req.match(/^Complete (.+?)\.?$/i), nome = m && NOME_MISSAO.get(m[1].toLowerCase());
  return nome ? missoes(nome) : null;
}
function requisitoPt(req: string): string {
  const cap = req.match(/^Complete Chapter (\d+)\.?$/i);
  if (cap) return `Conclua o Capítulo ${cap[1]}${CAPITULOS_WIKI[Number(cap[1])] ? ` (${CAPITULOS_WIKI[Number(cap[1])]})` : ''}.`;
  if (/^Complete the final mission\.?$/i.test(req)) return 'Conclua a missão final da história.';
  const m = req.match(/^Complete (.+?)\.?$/i);
  if (m && NOME_MISSAO.has(m[1].toLowerCase())) return `Conclua a missão ${NOME_MISSAO.get(m[1].toLowerCase())}.`;
  return req;
}
export const trophiesData: Trophy[] = TROFEUS_WIKI.map(([nome, grau, gamerscore, req, pagina]) => ({
  id: `tr-${slugId(nome)}`, title: nome, tier: GRAU_TROFEU[grau] ?? 'bronze', gamerscore, original: req, url: wikiUrl(pagina || nome),
  description: TROFEU_PT[nome] ?? requisitoPt(req),
  rule: TROFEU_REGRA[nome] ?? regraAuto(req) ?? { kind: 'manual' },
}));
const TIER_COLOR: Record<TrophyTier, string> = { bronze: '#E0915A', prata: '#C9D1DC', ouro: '#FFD166', platina: '#4CC9F0' };
const TIER_LABEL: Record<TrophyTier, string> = { bronze: 'Bronze', prata: 'Prata', ouro: 'Ouro', platina: 'Platina' };
const TIPS = [
  'clique duas vezes no mapa para aproximar; arraste para mover.',
  'aperte / em qualquer lugar para buscar e ? para ver os atalhos.',
  'marque achados direto na lista: abra a subcategoria pela setinha e toque no círculo.',
  'use “Faltam” para ver só o que ainda não achou.',
  'crie marcadores pessoais com o botão de pin + no canto do mapa.',
  'escreva notas em qualquer pin; elas ficam só no seu navegador.',
  'exporte o save antes de trocar de navegador ou aparelho.',
  'um círculo com número é um grupo de pins: toque nele para aproximar.',
  'use “Ocultar concluídos” para focar só no que falta para os 100%.',
];

/* =========================================================================
   4. UTILIDADES E ÍNDICES
   ========================================================================= */
const REGION = Object.fromEntries(REGIONS.map(r => [r.id, r])) as Record<RegionId, Region>;
const CATEGORY = Object.fromEntries(CATEGORIES.map(c => [c.id, c])) as Record<CategoryId, Category>;
const SUB = {} as Record<SubcategoryId, Subcategory & { category: CategoryId }>;
CATEGORIES.forEach(c => c.subs.forEach(s => { SUB[s.id] = { ...s, category: c.id }; }));
const ALL_SUBS = Object.keys(SUB) as SubcategoryId[];

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/*
 * Dataset dinâmico: as marcações podem vir dos exemplos, do arquivo
 * data/markers.json ou da cópia de trabalho do modo editor. setDataset()
 * troca a lista e reconstrói os índices de busca.
 */
export let markersData: MapMarker[] = [];
let MARKER: Record<string, MapMarker> = {};
let SEARCH_INDEX = new Map<string, string>();
/*
 * Itens sem local: cada subcategoria com total no jogo (Subcategory.total)
 * completa a diferença entre o total e os pins que já têm posição com itens
 * numerados ("Cofre #12"). Eles não aparecem no mapa, mas entram na lista da
 * subcategoria e no progresso. Quando alguém cadastra a posição de um item, a
 * lista encolhe sozinha (sai o último número). Ids fixos: ck-<sub>-<n>.
 */
export let pendentesData: MapMarker[] = [];
let PENDENTE: Record<string, MapMarker> = {};
let PINS_POR_SUB = new Map<SubcategoryId, MapMarker[]>();
let PEND_POR_SUB = new Map<SubcategoryId, MapMarker[]>();
/*
 * Missões: em vez de números, itens com nome, capítulo e quem passa a missão
 * (lista do GTA Wiki em wiki-base.ts). Ids fixos: ms-<nome>. Se alguém
 * cadastrar o ponto de início de uma missão com o mesmo nome, o item vira esse pin.
 */
function missaoItem([nome, cap, contato, pagina, opcional]: WikiMissao): MapMarker {
  const onde = cap === 0 ? 'Prólogo' : cap > 0 ? `Capítulo ${cap}${CAPITULOS_WIKI[cap] ? `: ${CAPITULOS_WIKI[cap]}` : ''}` : 'Missão secundária (Strangers & Freaks)';
  return {
    id: missaoId(nome), title: nome, region: 'vice-city', category: 'historia', subcategory: cap >= 0 ? 'principal' : 'secundaria', coordinates: [0, 0],
    description: `${onde}${contato ? ` · passada por ${contato}` : ''}.${opcional ? ' Missão opcional.' : ''} O ponto de início ainda não está no mapa: marque aqui quando concluir para contar no seu progresso.`,
    howToSteps: [], requirements: { character: 'ambos' }, rewards: [], status: 'nao-verificado', pendente: true,
    ...(cap >= 0 ? { chapter: cap } : {}), ...(contato ? { ficha: { contato } } : {}),
    tags: ['missao', ...(opcional ? ['opcional'] : [])],
    fonte: `Nome, capítulo e contato: ${WIKI_FONTE.credito}`, fonteUrl: wikiUrl(pagina || nome),
  };
}
const NOMEADOS: Partial<Record<SubcategoryId, MapMarker[]>> = { principal: MISSOES_PRINCIPAIS.map(missaoItem), secundaria: MISSOES_SECUNDARIAS.map(missaoItem) };
/** Contatos das missões secundárias e os ids de cada série (para os troféus). */
const SERIES_SECUNDARIAS = new Map<string, string[]>();
for (const m of MISSOES_SECUNDARIAS) { const l = SERIES_SECUNDARIAS.get(m[2]); if (l) l.push(missaoId(m[0])); else SERIES_SECUNDARIAS.set(m[2], [missaoId(m[0])]); }
function gerarPendentes() {
  PINS_POR_SUB = new Map();
  for (const m of markersData) { const l = PINS_POR_SUB.get(m.subcategory); if (l) l.push(m); else PINS_POR_SUB.set(m.subcategory, [m]); }
  PEND_POR_SUB = new Map(); pendentesData = [];
  for (const c of CATEGORIES) for (const s of c.subs) {
    if (!s.total) continue;
    const nomeados = NOMEADOS[s.id];
    if (nomeados) {
      const pinsSub = PINS_POR_SUB.get(s.id) ?? [];
      const comPin = new Set(pinsSub.map(m => norm(m.title))), idsPin = new Set(pinsSub.map(m => m.id));
      const lista = nomeados.filter(m => !comPin.has(norm(m.title)) && !idsPin.has(m.id));
      PEND_POR_SUB.set(s.id, lista); pendentesData.push(...lista); continue;
    }
    const comLocal = (PINS_POR_SUB.get(s.id) ?? []).length, faltam = Math.max(0, s.total - comLocal), lista: MapMarker[] = [];
    for (let k = 1; k <= faltam; k++) lista.push({
      id: `ck-${s.id}-${k}`, title: `${s.item ?? s.label} #${comLocal + k}`, region: 'vice-city', category: c.id, subcategory: s.id, coordinates: [0, 0],
      description: `Item sem posição no mapa ainda. Quando achar no jogo, marque aqui para contar no seu progresso. As bases abertas são lidas de novo todo dia: quando a posição aparecer numa delas, este item vira um pin sozinho. Total no jogo: ${s.total} · já no mapa: ${comLocal} · sem local: ${faltam}.`,
      howToSteps: [], requirements: { character: 'ambos' }, rewards: [], status: 'nao-verificado', pendente: true,
      fonte: 'Total de itens: lista de contagens do projeto, a confirmar no jogo',
    });
    PEND_POR_SUB.set(s.id, lista); pendentesData.push(...lista);
  }
  PENDENTE = Object.fromEntries(pendentesData.map(m => [m.id, m]));
}
/** Itens que contam numa subcategoria (pins + sem local) e o total que vale para o progresso. */
export function itensDaSub(sub: SubcategoryId) {
  const lista = [...(PINS_POR_SUB.get(sub) ?? []).filter(contaNoProgresso), ...(PEND_POR_SUB.get(sub) ?? [])];
  return { lista, pendentes: PEND_POR_SUB.get(sub) ?? [], total: SUB_TOTAL[sub] ?? lista.length };
}
/** Progresso somado de várias subcategorias. Com total no jogo, o total manda (achados além dele não passam de 100%). */
export function progressoDe(subs: readonly SubcategoryId[], completed: Set<string>) {
  let done = 0, total = 0;
  for (const s of subs) { const it = itensDaSub(s); total += it.total; done += Math.min(it.total, it.lista.filter(m => completed.has(m.id)).length); }
  return { done, total, pct: total ? Math.round((done / total) * 100) : 0 };
}
/*
 * Fontes externas: o gtadb vem embutido (gtadb-base.ts) e as bases abertas
 * chegam em data/fontes/ (o script scripts/importar-fontes.mjs gera os
 * arquivos; um GitHub Action roda todo dia). Sem arquivo local, o app tenta
 * baixar a base direto e converter no navegador. Os pontos de fonte levam a
 * tag 'fonte-externa' e são remontados a cada setDataset: nunca vão para a
 * cópia de trabalho nem para o markers.json exportado. Ponto repetido entre
 * fontes (mesma subcategoria, quase no mesmo lugar) vira um só, com as
 * informações das duas.
 */
export interface FonteInfo { id: string; nome: string; licenca: string; url: string; credito: string; total: number; origem: 'embutida' | 'arquivo' | 'remota'; geradoEm?: string }
const FONTE_GTADB: FonteInfo = { id: 'gtadb', nome: 'gtadb.org', licenca: 'CC BY 4.0', url: 'https://gtadb.org', credito: 'gtadb.org e colaboradores (CC BY 4.0)', total: 0, origem: 'embutida' };
export let FONTES: FonteInfo[] = [{ ...FONTE_GTADB, total: GTADB_MARKERS.length }];
let EXTRAS: { info: FonteInfo; marcadores: MapMarker[] }[] = [{ info: FONTES[0], marcadores: GTADB_MARKERS }];
/** Pontos de fonte que o editor apagou (ficam fora da mescla). */
let OCULTOS = new Set<string>();
export let MESCLA = { adicionados: 0, juntados: 0 };
const tokens = (s: string) => new Set(norm(s).split(/[^a-z0-9]+/).filter(t => t.length >= 4 && !['station', 'store', 'shop', 'posto', 'loja', 'gas'].includes(t)));
const nomesParecidos = (a: string, b: string) => { const ta = tokens(a); for (const t of tokens(b)) if (ta.has(t)) return true; const na = norm(a), nb = norm(b); return na.includes(nb) || nb.includes(na); };
/** Subcategorias que podem ser o mesmo lugar visto por bases diferentes (ex.: a agência que outra base sabe que tem cofre-forte). */
const GRUPO_DEDUPE: Record<string, string> = { agencia: 'banco', 'banco-grande': 'banco', cafe: 'comer', restaurante: 'comer' };
const grupoDe = (sub: string) => GRUPO_DEDUPE[sub] ?? sub;
function juntar(a: MapMarker, e: MapMarker, nomeFonte: string): MapMarker {
  if (a.subcategory === 'agencia' && e.subcategory === 'banco-grande') {
    // a outra base sabe que é banco com caixa-forte: o ponto sobe de subcategoria
    a = { ...a, subcategory: 'banco-grande', category: SUB_CATEGORY['banco-grande'], description: 'Banco com caixa-forte.' };
  }
  const fichaA = a.ficha ?? {}, fichaE = e.ficha ?? {};
  const generico = a.tags?.includes('gtadb'); // faixa típica do gtadb: o valor da outra base, por loja, é mais preciso
  const ficha: Record<string, FichaValor> = { ...fichaE, ...fichaA };
  for (const k of ['ganho', 'procurado', 'codigo', 'valor'] as const) if (fichaE[k] !== undefined && (generico || fichaA[k] === undefined)) ficha[k] = fichaE[k];
  return {
    ...a, ficha,
    description: e.description ? `${a.description}${a.description ? '\n\n' : ''}Na base ${nomeFonte}: ${e.description}` : a.description,
    fonte: e.fonte && !a.fonte?.includes(e.fonte) ? `${a.fonte ?? ''}${a.fonte ? ' · ' : ''}${e.fonte}` : a.fonte,
    requirements: a.requirements.notes || !e.requirements.notes ? a.requirements : { ...a.requirements, notes: e.requirements.notes },
    status: e.status === 'verificado' ? 'verificado' : a.status,
    tags: [...new Set([...(a.tags ?? []), 'juntado'])],
  };
}
function mesclarFontes(proprios: MapMarker[]): MapMarker[] {
  const out = [...proprios], ids = new Set(out.map(m => m.id)), grade = new Map<string, number[]>();
  const chave = (sub: string, cx: number, cy: number) => `${grupoDe(sub)}|${cx}|${cy}`;
  const indexar = (i: number) => { const m = out[i], k = chave(m.subcategory, Math.floor(m.coordinates[0] / 6), Math.floor(m.coordinates[1] / 6)); const l = grade.get(k); if (l) l.push(i); else grade.set(k, [i]); };
  out.forEach((_, i) => indexar(i));
  let adicionados = 0, juntados = 0;
  for (const { info, marcadores } of EXTRAS) for (const e of marcadores) {
    if (ids.has(e.id) || OCULTOS.has(e.id)) continue;
    const [x, y] = e.coordinates, cx = Math.floor(x / 6), cy = Math.floor(y / 6);
    let alvo = -1, melhor = Infinity;
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (const i of grade.get(chave(e.subcategory, cx + dx, cy + dy)) ?? []) {
      const m = out[i];
      if (m.tags?.includes(info.id)) continue; // dentro da mesma base, pontos vizinhos são coisas diferentes (dois cofres no mesmo prédio, por ex.)
      const d = Math.hypot(m.coordinates[0] - x, m.coordinates[1] - y);
      if ((d <= 2 || (d <= 5 && nomesParecidos(m.title, e.title))) && d < melhor) { alvo = i; melhor = d; }
    }
    if (alvo >= 0) {
      // ponto próprio do mapa manda; ponto de outra fonte ganha as informações desta
      if (out[alvo].tags?.includes('fonte-externa')) out[alvo] = juntar(out[alvo], e, info.nome);
      juntados++; continue;
    }
    out.push(e); ids.add(e.id); indexar(out.length - 1); adicionados++;
  }
  MESCLA = { adicionados, juntados };
  return out;
}
const soProprios = (list: MapMarker[]) => list.filter(m => !m.tags?.includes('fonte-externa'));
export function setDataset(list: MapMarker[]) {
  list = mesclarFontes(soProprios(list));
  markersData = list;
  MARKER = Object.fromEntries(list.map(m => [m.id, m]));
  gerarPendentes();
  SEARCH_INDEX = new Map(list.map(m => [m.id,
    norm([m.title, REGION[m.region].label, CATEGORY[m.category].label, SUB[m.subcategory].label, m.description, m.collection ?? '',
      ...Object.values(m.ficha ?? {}).flatMap(v => (typeof v === 'string' ? [v] : Array.isArray(v) ? v : []))].join(' '))]));
}
setDataset(DEFAULT_MARKERS);

/*
 * Catálogo de veículos: todos os veículos do jogo, sem posição fixa no mapa
 * (aparecem no trânsito). Cada um abre o mesmo painel com a ficha de
 * veículos. Base: nomes e classes do GTA Wiki (CC BY-NC-SA 3.0, ver
 * veiculos-base.ts); preços, desempenho e fotos entram pelo editor e são
 * publicados em data/veiculos.json.
 */
const CLASSE_SUB = (ci: number): SubcategoryId => (ci === 11 || ci === 12 ? 'moto' : ci === 13 ? 'barco' : ci === 14 || ci === 15 ? 'aereo' : 'unico');
const classeIndex = (c: unknown) => { const i = (CLASSES_VEICULO as readonly string[]).indexOf(String(c ?? '')); return i < 0 ? 0 : i; };
export const VEIC_CREDITO = `Nome e classe: GTA Wiki (${VEICULOS_FONTE.licenca})`;
export const DEFAULT_VEICULOS: MapMarker[] = VEICULOS_BASE.map(([id, title, ci, novo]) => ({
  id, title, region: 'vice-city', category: 'veiculos', subcategory: CLASSE_SUB(ci), coordinates: [0, 0], description: '', howToSteps: [],
  requirements: { character: 'ambos' }, rewards: [], status: 'nao-verificado', ficha: { classe: CLASSES_VEICULO[ci] }, fonte: VEIC_CREDITO,
  semLocal: true, estreia: novo ? 'novo' : 'retorno',
}));
export let veiculosData: MapMarker[] = [];
let VEICULO: Record<string, MapMarker> = {};
let VEIC_INDEX = new Map<string, string>();
export let VEIC_SOURCE: 'editor' | 'arquivo' | 'base' = 'base';
export function setVeiculos(list: MapMarker[]) {
  veiculosData = list;
  VEICULO = Object.fromEntries(list.map(m => [m.id, m]));
  VEIC_INDEX = new Map(list.map(m => [m.id, norm([m.title, 'veiculo', ...Object.values(m.ficha ?? {}).flatMap(v => (typeof v === 'string' ? [v] : Array.isArray(v) ? v : []))].join(' '))]));
}
setVeiculos(DEFAULT_VEICULOS);
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const r1 = (v: number) => Math.round(v * 10) / 10;
const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');
function rng(seed: number) {
  let s = seed % 2147483647; if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}
const hashStr = (s: string) => [...s].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7);
function pointInPoly([x, y]: Coords, pts: Coords[]) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
const regionAt = (x: number, y: number) => REGIONS.find(r => pointInPoly([x, y], r.poly));
function trophyProgress(t: Trophy, completed: Set<string>, manual: Set<string>): { done: number; total: number } {
  const rule = t.rule;
  const ate = (p: { done: number; total: number }, meta?: number) => (meta ? { done: Math.min(meta, p.done), total: meta } : p);
  const ids = missoesDaRegra(rule);
  if (ids) return { done: ids.filter(id => completed.has(id)).length, total: ids.length };
  switch (rule.kind) {
    case 'sub': return ate(progressoDe([rule.sub], completed), rule.meta);
    case 'category': return ate(progressoDe(CATEGORY[rule.category]?.subs.map(s => s.id) ?? [], completed), rule.meta);
    case 'subs': return ate(progressoDe(rule.subs, completed), rule.meta);
    case 'estranhos': return ate({ done: [...SERIES_SECUNDARIAS.values()].filter(l => l.every(id => completed.has(id))).length, total: rule.meta }, rule.meta);
    case 'conjuntos': return ate({ done: (CATEGORY[rule.category]?.subs ?? []).filter(s => { if (!s.total) return false; const p = progressoDe([s.id], completed); return p.total > 0 && p.done >= p.total; }).length, total: rule.meta }, rule.meta);
    case 'catalogo': return ate({ done: veiculosData.filter(v => completed.has(v.id)).length, total: rule.meta }, rule.meta);
    case 'missoes': case 'capitulo': case 'contato': return { done: 0, total: 0 };
    case 'all': return progressoDe(ALL_SUBS, completed);
    case 'regions': return { done: REGIONS.filter(r => markersData.some(m => m.region === r.id && completed.has(m.id))).length, total: REGIONS.length };
    case 'manual': return { done: manual.has(t.id) ? 1 : 0, total: 1 };
    case 'platinum': {
      const others = trophiesData.filter(o => o.rule.kind !== 'platinum');
      return { done: others.filter(o => isTrophyDone(o, completed, manual)).length, total: others.length };
    }
  }
}
/** Ids das missões de um troféu ligado à história (null quando o troféu não é de missões). */
function missoesDaRegra(rule: TrophyRule): string[] | null {
  if (rule.kind === 'missoes') return rule.ids;
  if (rule.kind === 'capitulo') return MISSOES_PRINCIPAIS.filter(m => m[1] === rule.n && !m[4]).map(m => missaoId(m[0]));
  if (rule.kind === 'contato') return SERIES_SECUNDARIAS.get(rule.contato) ?? [];
  return null;
}
/** Subcategorias de um troféu ligado ao mapa (para o botão "Ver no mapa"). */
function subsDaRegra(rule: TrophyRule): SubcategoryId[] | null {
  if (rule.kind === 'sub') return [rule.sub];
  if (rule.kind === 'subs') return rule.subs;
  if (rule.kind === 'category' || rule.kind === 'conjuntos') return CATEGORY[rule.category]?.subs.map(s => s.id) ?? [];
  if (rule.kind === 'all') return ALL_SUBS;
  return null;
}
function isTrophyDone(t: Trophy, completed: Set<string>, manual: Set<string>) { const p = trophyProgress(t, completed, manual); return p.total > 0 && p.done >= p.total; }

/* Teste de carga: pins sintéticos sobre o continente (não entram na contagem nem no save). */
const STRESS_COUNT = 600;
const STRESS_INDEX = new Map<string, MapMarker>();
let stressCache: MapMarker[] | null = null;
function getStressMarkers(): MapMarker[] {
  if (stressCache) return stressCache;
  const r = rng(2026), out: MapMarker[] = [];
  while (out.length < STRESS_COUNT) {
    const x = Math.round(150 + r() * 750), y = Math.round(120 + r() * 1150);
    const rg = regionAt(x, y); if (!rg) continue;
    const sub = ALL_SUBS[Math.floor(r() * ALL_SUBS.length)], n = out.length + 1;
    const m: MapMarker = {
      id: `teste-${n}`, title: `Pin de teste ${n} · ${SUB[sub].label}`, region: rg.id, category: SUB[sub].category, subcategory: sub, coordinates: [x, y],
      description: 'Marcação sintética gerada só para testar o desempenho do mapa.', howToSteps: ['Use para conferir a fluidez do pan e do zoom.'],
      requirements: { character: 'ambos' }, rewards: [], status: 'exemplo',
    };
    out.push(m); STRESS_INDEX.set(m.id, m);
  }
  return (stressCache = out);
}
const findMarker = (id: string | null | undefined): MapMarker | undefined => (id ? MARKER[id] ?? VEICULO[id] ?? PENDENTE[id] ?? STRESS_INDEX.get(id) : undefined);

/* =========================================================================
   5. GEOMETRIA DO MAPA SVG (desenho original e estilizado de Leonida)
   Camada-base substituível: em produção, troque <BaseMap/> por um
   L.tileLayer com L.CRS.Simple — as coordenadas dos pins não mudam.
   ========================================================================= */
type Pt = [number, number];
function jitterRing(pts: Pt[], amp: number, sub: number, seed: number): Pt[] {
  const r = rng(seed), out: Pt[] = [];
  pts.forEach(([ax, ay], i) => {
    const [bx, by] = pts[(i + 1) % pts.length];
    const dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy) || 1, nx = -dy / len, ny = dx / len;
    for (let s = 0; s < sub; s++) {
      const t = s / sub, o = s === 0 ? 0 : (r() - 0.5) * 2 * amp;
      out.push([ax + dx * t + nx * o, ay + dy * t + ny * o]);
    }
  });
  return out;
}
function curve(pts: Pt[], closed = true) {
  const n = pts.length, P = (i: number) => (closed ? pts[(i + n) % n] : pts[clamp(i, 0, n - 1)]);
  let d = `M${r1(pts[0][0])} ${r1(pts[0][1])}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    d += `C${r1(p1[0] + (p2[0] - p0[0]) / 6)} ${r1(p1[1] + (p2[1] - p0[1]) / 6)} ${r1(p2[0] - (p3[0] - p1[0]) / 6)} ${r1(p2[1] - (p3[1] - p1[1]) / 6)} ${r1(p2[0])} ${r1(p2[1])}`;
  }
  return closed ? d + 'Z' : d;
}
function blob(x: number, y: number, rx: number, ry: number, rot: number, seed: number, n = 10) {
  const r = rng(seed), pts: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, k = 0.82 + r() * 0.36, px = Math.cos(a) * rx * k, py = Math.sin(a) * ry * k;
    pts.push([x + px * Math.cos(rot) - py * Math.sin(rot), y + px * Math.sin(rot) + py * Math.cos(rot)]);
  }
  return curve(pts);
}
const polyD = (pts: Coords[]) => 'M' + pts.map(p => p.join(' ')).join('L') + 'Z';

const MAINLAND: Pt[] = [[-80, -80], [648, -80], [638, 40], [652, 140], [676, 240], [702, 330], [728, 420], [756, 510], [782, 600], [802, 680], [812, 760], [806, 838], [778, 898], [726, 916], [664, 894], [604, 866], [562, 806], [538, 726], [522, 646], [502, 566], [480, 486], [452, 404], [422, 334], [372, 294], [302, 274], [222, 286], [150, 276], [80, 292], [-80, 300]];
const BARRIER: Pt[] = [[836, 672], [846, 666], [856, 700], [861, 760], [859, 820], [851, 853], [842, 850], [840, 800], [838, 740], [834, 700]];
const BAY = [[826, 690, 6, 4], [823, 772, 5, 4], [828, 820, 6, 4]];
const KEYS = [[765, 936, 12, 6], [740, 946, 11, 5], [714, 955, 13, 6], [688, 962, 10, 5], [661, 968, 12, 5.5], [634, 973, 9, 4], [607, 977, 11, 5], [580, 980, 13, 6], [553, 982, 8, 4], [526, 983, 10, 5], [499, 984, 12, 6], [472, 984, 9, 5]];
const GULF = [[80, 309, 30, 4], [170, 307, 36, 4.5], [262, 301, 24, 4]];
const WORLD_BOUNDS: [number, number, number, number] = [-10, 20, 930, 1032];

const WORLD = (() => {
  const r = rng(42);
  const dMain = curve(jitterRing(MAINLAND, 4.5, 4, 11));
  const dIsl = [curve(jitterRing(BARRIER, 1, 2, 5)),
    ...BAY.map((b, i) => blob(b[0], b[1], b[2], b[3], 0, 70 + i)),
    ...KEYS.map((k, i) => blob(k[0], k[1], k[2], k[3], -0.3 * (1 - i / (KEYS.length - 1)), 100 + i)),
    ...GULF.map((g, i) => blob(g[0], g[1], g[2], g[3], -0.03, 200 + i, 12))].join('');
  let grid = '';
  for (let v = -50; v <= 1050; v += 50) grid += `M${v} -100V1100M-100 ${v}H1100`;
  const veg = Array.from({ length: 80 }, () => [r1(r() * 860), r1(r() * 940), r1(8 + r() * 26), r1(6 + r() * 18)]);
  const peaks: [number, number, number][] = [], avoid: Pt[] = [[420, 110], [480, 150]];
  for (let t = 0; t < 500 && peaks.length < 26; t++) {
    const x = 330 + r() * 290, y = 48 + r() * 190;
    if ([...peaks, ...avoid].every(p => Math.hypot(p[0] - x, p[1] - y) > 25)) peaks.push([x, y, 7 + r() * 8]);
  }
  peaks.sort((a, b) => a[1] - b[1]);
  const rivers = [[600, 630], [655, 622], [708, 640], [566, 690]].map(([x, y], i) => {
    const rr = rng(300 + i), pts: Pt[] = [[x, y]];
    while (y < 918) { y += 22; x += (rr() - 0.5) * 24; pts.push([x, y]); }
    return curve(pts, false);
  });
  let canals = '';
  for (let y = 650; y <= 866; y += 15) canals += `M${r1(742 + r() * 22)} ${y}h${r1(14 + r() * 34)}`;
  const ponds = [[650, 800, 10, 6], [700, 866, 8, 5], [580, 720, 9, 6], [722, 764, 7, 5], [606, 884, 8, 4]]
    .map((p, i) => blob(p[0], p[1], p[2], p[3], 0.3, 400 + i)).join('');
  const lights: [number, number, number, number][] = [];
  const dots = (n: number, f: () => Pt) => { for (let i = 0; i < n; i++) { const [x, y] = f(); lights.push([r1(x), r1(y), r1(0.8 + r() * 0.9), 1 + Math.floor(r() * 3)]); } };
  dots(170, () => [742 + r() * 72, 640 + r() * 236]); dots(50, () => [838 + r() * 20, 672 + r() * 176]);
  dots(70, () => [115 + r() * 160, 222 + r() * 50]); dots(24, () => [585 + r() * 40, 333 + r() * 24]);
  const roads: [string, string][] = [
    ['hw', curve([[628, -80], [640, 120], [668, 260], [700, 380], [735, 500], [765, 610], [782, 700], [784, 800], [772, 880]], false)],
    ['hw', curve([[-80, 196], [120, 186], [300, 178], [460, 184], [560, 166], [650, 150]], false)],
    ['hw', curve([[470, 186], [505, 300], [560, 420], [618, 520], [690, 630], [765, 690]], false)],
    ['rd', curve([[775, 735], [700, 742], [620, 748], [548, 752]], false)],
    ['rd', curve([[30, 262], [140, 256], [260, 258], [350, 276]], false)],
    ['rd', curve([[560, 420], [520, 520], [506, 600]], false)],
    ['br', 'M772 880L765 936' + KEYS.map(k => `L${k[0]} ${k[1]}`).join('')],
    ['cw', [700, 742, 800].map(y => `M806 ${y}H842`).join('')],
  ];
  return { dAll: dMain + dIsl, grid, veg, peaks, rivers, canals, ponds, lights, roads };
})();

/* =========================================================================
   6. ESTILOS DO MAPA E DOS PINS (camadas via variáveis CSS)
   ========================================================================= */
const GLOBAL_CSS = `
.ff-display{font-family:Anton,Oswald,Impact,'Arial Narrow',sans-serif;font-weight:400;letter-spacing:.02em}
.ff-body{font-family:Inter,Montserrat,system-ui,-apple-system,'Segoe UI',sans-serif}
.sunset-text{background:linear-gradient(90deg,#FF7B00 0%,#FF2A85 50%,#7209B7 100%);-webkit-background-clip:text;background-clip:text;color:transparent}
.sunset-bg{background:linear-gradient(90deg,#FF7B00 0%,#FF2A85 50%,#7209B7 100%)}
.thin-scroll{scrollbar-width:thin;scrollbar-color:#2E1A47 transparent}
.no-scroll{overflow:hidden;overflow:clip}
button:not(:disabled),label[for],[role=switch]{cursor:pointer}
.mp{position:absolute;inset:0;overflow:hidden;overflow:clip;touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none;background:var(--ocean2)}
.mp.grabbing{cursor:grabbing}
.mp>svg{position:absolute;display:block;transform-origin:0 0;will-change:transform}
.mp{--ocean1:#1C0D36;--ocean2:#0B0512;--sun-o:1;--grid:rgba(76,201,240,.07);--shallow:#4CC9F0;--sh-o:.09;--land:#2A1746;
 --veg1:#000;--veg2:#000;--veg-o:0;--noise-o:0;--tint-o:.17;--block:rgba(248,249,250,.08);--farm-a:rgba(255,123,0,.11);--farm-b:rgba(255,209,102,.05);
 --tuft:rgba(0,245,212,.2);--contour:rgba(177,92,255,.4);--mtn:#3E2468;--mtn-l:#5D3C96;--water:#1E2E66;
 --lt1:#FFD166;--lt2:#FF2A85;--lt3:#00F5D4;--lights-o:0;--border:rgba(248,249,250,.22);--coast:#7FE3F7;--coast-o:.65;
 --road:#FF2A85;--road2:#FF8FC0;--road-o:.62;--hw-w:2.2px;--label:#F8F9FA}
.mp[data-layer=neon]{--ocean1:#0B0416;--ocean2:#030108;--sun-o:.45;--grid:rgba(255,42,133,.07);--shallow:#00F5D4;--sh-o:.05;--land:#0F0919;
 --veg-o:0;--noise-o:0;--tint-o:.05;--block:rgba(255,42,133,.13);--farm-a:rgba(255,123,0,.05);--farm-b:rgba(255,255,255,.02);
 --tuft:rgba(0,245,212,.15);--contour:rgba(177,92,255,.45);--mtn:#190E2E;--mtn-l:#2D1856;--water:#07243C;
 --lights-o:.95;--border:rgba(177,92,255,.32);--coast:#00F5D4;--coast-o:1;--road:#FF2A85;--road2:#FF2A85;--road-o:.95;--hw-w:2px}
.mp-ocean{fill:url(#mp-ocean)}.mp-o1{stop-color:var(--ocean1)}.mp-o2{stop-color:var(--ocean2)}
.mp-sun{fill:url(#mp-sun);opacity:var(--sun-o)}
.mp-grid{fill:none;stroke:var(--grid);stroke-width:1;vector-effect:non-scaling-stroke}
.mp-sh{fill:none;stroke:var(--shallow);stroke-linejoin:round}
.mp-sh1{stroke-width:32;opacity:var(--sh-o)}.mp-sh2{stroke-width:12;opacity:calc(var(--sh-o) * 1.7)}
.mp-land{fill:var(--land)}.mp-noise{opacity:var(--noise-o)}
.mp-veg{opacity:var(--veg-o)}.mp-v1{fill:var(--veg1)}.mp-v2{fill:var(--veg2)}
.mp-tint{opacity:var(--tint-o)}
.mp-tint[data-r=vice-city]{fill:#FF2A85}.mp-tint[data-r=leonida-keys]{fill:#00F5D4}.mp-tint[data-r=grassrivers]{fill:#2EC4A6}
.mp-tint[data-r=port-gellhorn]{fill:#4CC9F0}.mp-tint[data-r=ambrosia]{fill:#FF7B00}.mp-tint[data-r=mount-kalaga]{fill:#9B4DFF}
.mp-urb{fill:url(#mp-urban)}.mp-farm{fill:url(#mp-farm)}.mp-swamp{fill:url(#mp-swamp)}
.mp-blk{fill:var(--block)}.mp-fa{fill:var(--farm-a)}.mp-fb{fill:var(--farm-b)}
.mp-tuft{fill:none;stroke:var(--tuft);stroke-width:1;stroke-linecap:round}
.mp-ctr{fill:none;stroke:var(--contour);stroke-width:1;stroke-dasharray:3 5;vector-effect:non-scaling-stroke}
.mp-m{fill:var(--mtn)}.mp-ml{fill:var(--mtn-l)}
.mp-wat{fill:var(--water)}
.mp-riv{fill:none;stroke:var(--water);stroke-width:2.6;stroke-linecap:round}
.mp-can{fill:none;stroke:var(--water);stroke-width:2.2;stroke-linecap:round}
.mp-lights{opacity:var(--lights-o)}.mp-l1{fill:var(--lt1)}.mp-l2{fill:var(--lt2)}.mp-l3{fill:var(--lt3)}
.mp-bd{fill:none;stroke:var(--border);stroke-width:1.2;stroke-dasharray:5 6;vector-effect:non-scaling-stroke}
.mp-coast{fill:none;stroke:var(--coast);stroke-width:1.4;opacity:var(--coast-o);vector-effect:non-scaling-stroke}
.mp-roads path{fill:none;stroke-linecap:round;stroke-linejoin:round;vector-effect:non-scaling-stroke}
.mp-hw{stroke:var(--road);stroke-width:var(--hw-w);opacity:var(--road-o)}
.mp-rd{stroke:var(--road2);stroke-width:1.2px;opacity:calc(var(--road-o) * .75)}
.mp-br{stroke:var(--road);stroke-width:1.6px;stroke-dasharray:6 5;opacity:var(--road-o)}
.mp-cw{stroke:var(--road2);stroke-width:1.6px;opacity:var(--road-o)}
.mp-state{fill:none;stroke:#C2B6D6;stroke-width:1;stroke-dasharray:2 6;vector-effect:non-scaling-stroke;opacity:.45}
.mp-nf0{stop-color:var(--ocean2);stop-opacity:1}.mp-nf1{stop-color:var(--ocean2);stop-opacity:0}
.mp[data-layer=neon] .mp-coast,.mp[data-layer=neon] .mp-roads{filter:url(#mp-glow)}
.mp-layer{position:absolute;left:0;top:0;width:0;height:0;pointer-events:none;will-change:transform}
.mp-label{position:absolute;left:0;top:0;font-family:Anton,Oswald,Impact,sans-serif;font-size:23px;line-height:1;text-transform:uppercase;letter-spacing:.05em;
 color:var(--label);white-space:nowrap;text-shadow:0 2px 0 rgba(0,0,0,.55),0 0 14px rgba(11,5,18,.95);pointer-events:none}
.mp-pin{position:absolute;left:0;top:0;width:0;height:0;padding:0;border:0;background:none;pointer-events:auto;cursor:pointer}
.mp-dot{position:absolute;left:-17px;top:-17px;width:34px;height:34px;display:grid;place-items:center;border-radius:9999px;
 background:radial-gradient(circle at 35% 30%,#2D1A4B,#12081F);border:2px solid var(--c);color:var(--c);
 box-shadow:0 0 0 3px rgba(11,5,18,.6),0 0 10px color-mix(in srgb,var(--c) 60%,transparent);transition:transform .15s,opacity .2s,filter .2s}
.mp-pin:hover .mp-dot,.mp-pin:focus-visible .mp-dot{transform:scale(1.14)}
.mp-pin:focus-visible{outline:none}.mp-pin:focus-visible .mp-dot{outline:2px solid #F8F9FA;outline-offset:3px}
.mp-tip{position:absolute;left:0;bottom:24px;transform:translateX(-50%);white-space:nowrap;padding:6px 10px;border-radius:8px;background:#1A0E29;
 border:1px solid #2E1A47;color:#F8F9FA;font:600 13px/1.2 Inter,system-ui,sans-serif;opacity:0;pointer-events:none;transition:opacity .15s}
.mp-pin:hover .mp-tip,.mp-pin:focus-visible .mp-tip{opacity:1}
.mp-pin.is-done .mp-dot{opacity:.42;filter:saturate(.3)}
.mp-check{position:absolute;left:6px;top:-25px;width:19px;height:19px;border-radius:9999px;background:#00F5D4;color:#0B0512;display:grid;place-items:center;box-shadow:0 0 10px rgba(0,245,212,.85)}
.mp-pin.is-sel .mp-dot{transform:scale(1.28);background:color-mix(in srgb,var(--c) 30%,#12081F)}
.mp-ping{position:absolute;left:-26px;top:-26px;width:52px;height:52px;border-radius:9999px;border:2px solid var(--c);animation:mp-ping 1.6s ease-out infinite}
@keyframes mp-ping{from{transform:scale(.7);opacity:.9}to{transform:scale(1.5);opacity:0}}
.mp-clu .mp-dot{left:-22px;top:-22px;width:44px;height:44px;border:0;padding:4px;box-shadow:0 0 0 3px rgba(11,5,18,.55),0 0 18px rgba(255,42,133,.45)}
.mp-clu .mp-dot b{display:grid;place-items:center;width:100%;height:100%;border-radius:9999px;background:#140A22;color:#F8F9FA;font:400 18px/1 Anton,Impact,sans-serif}
.mp-clu:focus-visible{outline:none}.mp-clu:focus-visible .mp-dot{outline:2px solid #F8F9FA;outline-offset:3px}
.mp.placing,.mp.placing *{cursor:crosshair!important}
.mp.on-pin{cursor:pointer}
.mp-canvas{position:absolute;left:0;top:0;pointer-events:none}
.mp-ctip{position:absolute;left:0;top:0;z-index:5;white-space:nowrap;padding:6px 10px;border-radius:8px;background:#1A0E29;border:1px solid #2E1A47;
 color:#F8F9FA;font:600 13px/1.2 Inter,system-ui,sans-serif;opacity:0;pointer-events:none;transition:opacity .12s}
.mp-img{image-rendering:auto}
.mp[data-layer=neon] .mp-img{filter:hue-rotate(75deg) saturate(1.8) brightness(.6) contrast(1.2)}
.mp-tiles image{image-rendering:auto}
.mp[data-layer=neon] .mp-tiles,.mp[data-layer=neon] .mp-tiles-sea{filter:grayscale(.7) brightness(.8) contrast(2.4) brightness(.5) sepia(.9) hue-rotate(275deg) saturate(3.5)}
.mp-note{position:absolute;left:8px;top:6px;width:15px;height:15px;border-radius:9999px;background:#FFD166;color:#0B0512;display:grid;place-items:center;box-shadow:0 0 0 2px #0B0512}
.mp-pin.mp-custom .mp-dot{left:-15px;top:-36px;width:30px;height:30px;border-radius:50% 50% 50% 2px;transform:rotate(-45deg);background:var(--c);border:2px solid #F8F9FA;color:#0B0512;box-shadow:0 6px 14px rgba(0,0,0,.45)}
.mp-pin.mp-custom .mp-dot>svg{transform:rotate(45deg)}
.mp-pin.mp-custom:hover .mp-dot,.mp-pin.mp-custom:focus-visible .mp-dot{transform:rotate(-45deg) scale(1.12)}
.mp-pin.mp-custom .mp-tip{bottom:44px}
.mp-dense .mp-pin:not(.mp-clu):not(.mp-custom) .mp-dot{left:-12px;top:-12px;width:24px;height:24px;border-width:1.5px;box-shadow:0 0 0 2px rgba(11,5,18,.6)}
.mp-dense .mp-pin:not(.mp-clu):not(.mp-custom) .mp-dot svg{width:13px;height:13px}
.mp-dense .mp-check{left:3px;top:-20px;width:15px;height:15px}.mp-dense .mp-note{display:none}
@media (max-width:767px){.mp-label{font-size:16px}}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{transition:none!important;animation:none!important}}
`;

/* =========================================================================
   7. COMPONENTES
   ========================================================================= */
const PANEL = 'bg-[#1A0E29]/85 backdrop-blur-md border border-[#2E1A47]';
const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00F5D4]';
const ICON_BTN = `grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-[#2E1A47] bg-white/[.04] text-[#F8F9FA] transition hover:border-[#4a2d70] hover:bg-white/10 ${FOCUS}`;

/* ---------- 7.1 Camada-base SVG (memo: renderiza uma vez) ---------- */
function useNoiseTexture() {
  return useMemo(() => {
    try {
      const c = document.createElement('canvas'); c.width = c.height = 160;
      const g = c.getContext('2d'); if (!g) return '';
      const img = g.createImageData(160, 160), r = rng(99);
      for (let i = 0; i < img.data.length; i += 4) { const v = 110 + r() * 145; img.data[i] = v * 0.82; img.data[i + 1] = v; img.data[i + 2] = v * 0.66; img.data[i + 3] = r() * 80; }
      g.putImageData(img, 0, 0); return c.toDataURL();
    } catch { return ''; }
  }, []);
}

const MapDefs = memo(function MapDefs() {
  const noise = useNoiseTexture();
  return (
    <defs>
      <radialGradient id="mp-ocean" cx="62%" cy="58%" r="80%"><stop offset="0" className="mp-o1" /><stop offset="1" className="mp-o2" /></radialGradient>
      <radialGradient id="mp-sun" cx="88%" cy="105%" r="80%">
        <stop offset="0" stopColor="#FF7B00" stopOpacity=".26" /><stop offset=".42" stopColor="#FF2A85" stopOpacity=".11" /><stop offset="1" stopColor="#7209B7" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="mp-north" x1="0" y1="0" x2="0" y2="1"><stop offset="0" className="mp-nf0" /><stop offset="1" className="mp-nf1" /></linearGradient>
      <pattern id="mp-urban" width="10" height="10" patternUnits="userSpaceOnUse"><rect className="mp-blk" x="1" y="1" width="7.4" height="7.4" rx="1" /></pattern>
      <pattern id="mp-farm" width="26" height="18" patternUnits="userSpaceOnUse">
        <rect className="mp-fa" x="1" y="1" width="12" height="16" /><rect className="mp-fb" x="14" y="1" width="11" height="7" /><rect className="mp-fa" x="14" y="9" width="11" height="8" />
      </pattern>
      <pattern id="mp-swamp" width="14" height="12" patternUnits="userSpaceOnUse">
        <path className="mp-tuft" d="M3 9l1.5-4M5 9V4M7 9 5.5 5" /><path className="mp-tuft" d="M10 4.5l1-3M11.5 4.5V1M13 4.5l-1-3" />
      </pattern>
      <pattern id="mp-noise" width="160" height="160" patternUnits="userSpaceOnUse">{noise && <image href={noise} width="160" height="160" preserveAspectRatio="none" />}</pattern>
      <clipPath id="mp-land-clip"><path d={WORLD.dAll} /></clipPath>
    </defs>
  );
});

const BaseMap = memo(function BaseMap() {
  const w = WORLD;
  return (
    <>
      <path className="mp-grid" d={w.grid} />
      <path className="mp-sh mp-sh1" d={w.dAll} />
      <path className="mp-sh mp-sh2" d={w.dAll} />
      <path className="mp-land" d={w.dAll} />
      <g clipPath="url(#mp-land-clip)">
        <rect className="mp-noise" x={-100} y={-100} width={1100} height={1200} fill="url(#mp-noise)" />
        <g className="mp-veg">{w.veg.map((v, i) => <ellipse key={i} className={i % 2 ? 'mp-v1' : 'mp-v2'} cx={v[0]} cy={v[1]} rx={v[2]} ry={v[3]} />)}</g>
        <path className="mp-farm" d={polyD([[480, 330], [690, 290], [740, 520], [540, 580], [495, 470]])} />
        <path className="mp-swamp" d={polyD([[525, 615], [762, 584], [738, 700], [742, 905], [540, 905]])} />
        <path className="mp-urb" d={polyD([[740, 640], [812, 630], [815, 872], [770, 882], [745, 800]])} />
        <ellipse className="mp-urb" cx={848} cy={760} rx={16} ry={96} />
        <ellipse className="mp-urb" cx={195} cy={246} rx={86} ry={36} />
        <ellipse className="mp-urb" cx={605} cy={345} rx={26} ry={16} />
        {[[150, 80], [108, 56], [66, 34]].map(([rx, ry]) => <ellipse key={rx} className="mp-ctr" cx={480} cy={140} rx={rx} ry={ry} />)}
        {w.peaks.map(([x, y, s], i) => (
          <g key={i}>
            <path className="mp-m" d={`M${r1(x - s)} ${r1(y)}L${r1(x)} ${r1(y - s * 1.3)}L${r1(x + s)} ${r1(y)}Z`} />
            <path className="mp-ml" d={`M${r1(x)} ${r1(y - s * 1.3)}L${r1(x + s)} ${r1(y)}L${r1(x + s * 0.2)} ${r1(y)}Z`} />
          </g>
        ))}
        {w.rivers.map((d, i) => <path key={i} className="mp-riv" d={d} />)}
        <path className="mp-can" d={w.canals} />
        <ellipse className="mp-wat" cx={590} cy={590} rx={30} ry={22} />
        <path className="mp-wat" d={w.ponds} />
        <g className="mp-lights">{w.lights.map(([x, y, rr, c], i) => <circle key={i} className={`mp-l${c}`} cx={x} cy={y} r={rr} />)}</g>
      </g>
      <path className="mp-coast" d={w.dAll} />
      <g className="mp-roads">{w.roads.map(([c, d], i) => <path key={i} className={`mp-${c}`} d={d} />)}</g>
      <rect x={-200} y={-200} width={1400} height={262} fill="url(#mp-north)" />
      <path className="mp-state" d="M-100 28H650" />
    </>
  );
});

/* ---------- 7.2 Viewport do mapa: pan, pinça, zoom, clustering ---------- */
type Camera = { x: number; y: number; k: number };
export interface MapHandle {
  flyTo(m: MapMarker, opts?: { drawer?: boolean }): void;
  fitRegion(id: RegionId | 'todas'): void;
  reset(): void;
  flyToPoint(c: Coords, opts?: { drawer?: boolean }): void;
  fitBounds(b: [number, number, number, number]): void;
}
type Group = { key: string; x: number; y: number; items: MapMarker[] };
type PinEntry = { el: HTMLElement; x: number; y: number; vis?: boolean };
const CLUSTER_PX = 46, CLUSTER_OFF = 2.8, CLUSTER_OFF_DENSO = 10, DENSO_A_PARTIR = 1500;
/** Acima disto, perto do chão, só os pins em volta da vista viram elementos (janela de pins). */
const JANELA_A_PARTIR = 400;
const OVERSCAN = 0.5; // o SVG do mapa-base é desenhado com meia tela de folga em cada lado

/**
 * Agrupamento por raio em pixels com índice espacial (grade de células do
 * tamanho do raio): O(n) por nível de zoom. Recalculado só quando o zoom cruza
 * meio nível. Produção com milhares de pins: supercluster num Web Worker.
 */
function clusterMarkers(list: MapMarker[], selectedId: string | null, kq: number, fitK: number, enabled: boolean, off = CLUSTER_OFF): Group[] {
  const single = (m: MapMarker): Group => ({ key: m.id, x: m.coordinates[0], y: m.coordinates[1], items: [m] });
  if (!enabled || kq / fitK >= off) return list.map(single);
  const R = CLUSTER_PX / kq, R2 = R * R;
  type Seed = { x: number; y: number; items: MapMarker[] };
  const cells = new Map<string, Seed[]>(), seeds: Seed[] = [], solo: Group[] = [];
  for (const m of list) {
    if (m.id === selectedId) { solo.push(single(m)); continue; }
    const [x, y] = m.coordinates, cx0 = Math.floor(x / R), cy0 = Math.floor(y / R);
    let found: Seed | undefined;
    search: for (let dx = -1; dx <= 1; dx++) {
      for (let dy = -1; dy <= 1; dy++) {
        const arr = cells.get(`${cx0 + dx},${cy0 + dy}`);
        if (arr) for (const s of arr) if ((s.x - x) ** 2 + (s.y - y) ** 2 < R2) { found = s; break search; }
      }
    }
    if (found) { found.items.push(m); continue; }
    const s: Seed = { x, y, items: [m] }, key = `${cx0},${cy0}`;
    seeds.push(s);
    const arr = cells.get(key); if (arr) arr.push(s); else cells.set(key, [s]);
  }
  const groups = seeds.map(s => s.items.length === 1 ? single(s.items[0]) : {
    key: 'c:' + s.items[0].id + ':' + s.items.length,
    x: s.items.reduce((a, m) => a + m.coordinates[0], 0) / s.items.length,
    y: s.items.reduce((a, m) => a + m.coordinates[1], 0) / s.items.length,
    items: s.items,
  });
  return [...groups, ...solo];
}

interface MapViewportProps {
  ref?: Ref<MapHandle>;
  markers: MapMarker[];
  completed: Set<string>;
  selectedId: string | null;
  layer: MapLayer;
  onLayer(l: MapLayer): void;
  sidebarOpen: boolean;
  drawerOpen: boolean;
  pinsHidden: boolean;
  isMobile: boolean;
  clustering: boolean;
  onSelect(id: string): void;
  onReady(): void;
  empty: ReactNode;
  customMarkers: CustomMarker[];
  noteIds: Set<string>;
  placing: boolean;
  crosshair: boolean;
  baseImage: BaseImage | null;
  tiles: TileSet | null;
  tilesDown: boolean;  // os blocos não carregaram (sem rede ou bloqueados)
  waitTiles: boolean;  // ainda testando se os blocos carregam
  canvasMode: boolean;
  onMapClick(c: Coords): void;
  onCustomSelect(id: string): void;
  onStartPlacing(): void;
  onCancelPlacing(): void;
}

const LAYERS: { id: MapLayer; label: string; short: string; icon: Icon }[] = [
  { id: 'detalhado', label: 'Mapa detalhado', short: 'Detalhado', icon: MapIcon },
  { id: 'poster', label: 'Pôster oficial', short: 'Pôster', icon: ImageIcon },
  { id: 'neon', label: 'Modo Neon', short: 'Neon', icon: Sparkles },
];

type PinRef = (el: HTMLElement | null) => (() => void) | undefined;
/** Pin de uma marcação. Memoizado: só re-renderiza quando o próprio estado muda. */
const MarkerPin = memo(function MarkerPin({ m, done, sel, note, onSelect, pinRef }: { m: MapMarker; done: boolean; sel: boolean; note: boolean; onSelect(id: string): void; pinRef: PinRef }) {
  const cat = CATEGORY[m.category], SubIcon = SUB[m.subcategory].icon;
  return (
    <button ref={pinRef} data-ui className={cx('mp-pin', done && 'is-done', sel && 'is-sel')} style={{ '--c': cat.color } as CSSProperties}
      onClick={() => onSelect(m.id)} aria-label={`${m.title} — ${SUB[m.subcategory].label}${done ? ' (concluído)' : ''}`}>
      {sel && <span className="mp-ping" />}
      <span className="mp-dot"><SubIcon size={17} /></span>
      {done && <span className="mp-check"><Check size={12} /></span>}
      {note && <span className="mp-note" title="Tem nota"><Pencil size={9} /></span>}
      <span className="mp-tip">{m.title}</span>
    </button>
  );
});
/** Cluster: anel com as cores das categorias agrupadas e a contagem. */
const ClusterPin = memo(function ClusterPin({ g, onOpen, pinRef }: { g: Group; onOpen(g: Group): void; pinRef: PinRef }) {
  const counts = new Map<CategoryId, number>();
  g.items.forEach(m => counts.set(m.category, (counts.get(m.category) ?? 0) + 1));
  let acc = 0;
  const stops = [...counts].map(([c, n]) => { const a = (acc / g.items.length) * 360; acc += n; return `${CATEGORY[c].color} ${r1(a)}deg ${r1((acc / g.items.length) * 360)}deg`; }).join(',');
  return (
    <button ref={pinRef} data-ui className="mp-pin mp-clu" onClick={() => onOpen(g)} aria-label={`${g.items.length} marcações agrupadas — aproximar`}>
      <span className="mp-dot" style={{ background: `conic-gradient(${stops})` }}><b>{g.items.length > 99 ? '99+' : g.items.length}</b></span>
    </button>
  );
});

/**
 * Viewport do mapa. A câmera vive num ref e é aplicada direto no DOM a cada
 * quadro (transform do <g> e dos pins); o React só re-renderiza quando muda o
 * nível de zoom do agrupamento, o tamanho da tela ou os dados. Assim o pan e o
 * zoom ficam fluidos mesmo com centenas de pins.
 */
function MapViewport({ ref, markers, completed, selectedId, layer, onLayer, sidebarOpen, drawerOpen, pinsHidden, isMobile, clustering, onSelect, onReady, empty,
  customMarkers, noteIds, placing, crosshair, baseImage, tiles, tilesDown, waitTiles, canvasMode, onMapClick, onCustomSelect, onStartPlacing, onCancelPlacing }: MapViewportProps) {
  const boxRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<SVGGElement>(null);
  const tilesRef = useRef<SVGGElement>(null);
  const tilesSet = useRef(tiles); tilesSet.current = tiles;
  // nível-base dos blocos: poucos e leves, cobrem o mapa inteiro por baixo do detalhe
  const baseTiles = useMemo(() => {
    if (!tiles) return [];
    const z = tiles.baseZ, [[x0, y0], [x1, y1]] = tiles.ranges[z], out: { key: string; href: string; x: number; y: number; w: number; h: number }[] = [];
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) out.push({ key: `${z}/${x}/${y}`, href: tileUrl(tiles, z, x, y), ...tileRect(tiles, z, x, y, 0.4) });
    return out;
  }, [tiles]);
  const blurRef = useRef<SVGFEGaussianBlurElement>(null);
  const coordsRef = useRef<HTMLSpanElement>(null);
  const labelRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const layerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const camR = useRef<Camera>({ x: 0, y: 0, k: 1 }); // câmera com que o SVG foi desenhado pela última vez
  const idleRef = useRef(0);
  const lastK = useRef(0);
  const denseRef = useRef(false);
  const pinRegistry = useRef(new Map<string, PinEntry>());
  const camRef = useRef<Camera>({ x: 0, y: 0, k: 1 });
  const [view, setView] = useState({ w: 0, h: 0, fitK: 1 });
  const viewRef = useRef(view);
  const [zoomStep, setZoomStep] = useState(0);
  /*
   * Janela de pins (celular com milhares de pontos): perto do chão, sem agrupamento, só os pins
   * de uma área de 2×2 telas em volta da vista viram elementos na página. A janela anda quando
   * a vista chega perto da borda dela (poucas vezes por arrasto), e não a cada quadro.
   */
  const [janela, setJanela] = useState<[number, number, number, number] | null>(null);
  const janelaRef = useRef<[number, number, number, number] | null>(null);
  const uiRef = useRef({ sidebarOpen, drawerOpen });
  uiRef.current = { sidebarOpen, drawerOpen };
  const animRef = useRef(0), paintRef = useRef(0), readyRef = useRef(false);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<{ moved: boolean; sx: number; sy: number; pinch: { d: number; cx: number; cy: number } | null } | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [imgFailed, setImgFailed] = useState(false); // sem a imagem (offline na 1ª visita), cai no desenho estilizado
  useEffect(() => setImgFailed(false), [baseImage?.url]);
  const ctipRef = useRef<HTMLSpanElement>(null);
  // limites do mundo: desenho estilizado (0–1000) ou a imagem de mapa enviada
  const bounds = useMemo<[number, number, number, number]>(() => (baseImage ? [0, 0, baseImage.w, baseImage.h] : WORLD_BOUNDS), [baseImage]);
  const boundsRef = useRef(bounds); boundsRef.current = bounds;
  const fitFor = (w: number, h: number) => { const b = boundsRef.current; return Math.min(w / (b[2] - b[0]), h / (b[3] - b[1])); };
  /*
   * Camada canvas: sem agrupamento e com muitos pins, desenhar centenas de
   * botões DOM fica pesado. Os pins viram círculos num <canvas> (um traço por
   * cor), com clique e dica por teste de distância. O pin selecionado continua
   * em DOM, com destaque e foco.
   */
  const canvasData = useMemo(() => {
    const buckets = new Map<string, { color: string; done: boolean; pts: number[] }>();
    if (canvasMode) for (const m of markers) {
      if (m.id === selectedId) continue;
      const done = completed.has(m.id), color = CATEGORY[m.category].color, key = color + (done ? '1' : '0');
      let b = buckets.get(key); if (!b) buckets.set(key, (b = { color, done, pts: [] }));
      b.pts.push(m.coordinates[0], m.coordinates[1]);
    }
    return { on: canvasMode, buckets: [...buckets.values()], markers };
  }, [canvasMode, markers, completed, selectedId]);
  const canvasRefData = useRef(canvasData); canvasRefData.current = canvasData;
  const pinRadius = () => (camRef.current.k / viewRef.current.fitK > 3 ? 9 : 6.5);
  const drawCanvas = useCallback(() => {
    const cv = canvasRef.current, d = canvasRefData.current; if (!cv) return;
    const g = cv.getContext('2d'); if (!g) return;
    const { w, h } = viewRef.current, dpr = cv.width / Math.max(1, w), c = camRef.current;
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
    if (!d.on) return;
    const R = pinRadius(), TAU = Math.PI * 2;
    for (const b of d.buckets) {
      const outer = new Path2D(), inner = new Path2D();
      for (let i = 0; i < b.pts.length; i += 2) {
        const sx = b.pts[i] * c.k + c.x, sy = b.pts[i + 1] * c.k + c.y;
        if (sx < -R || sy < -R || sx > w + R || sy > h + R) continue;
        outer.moveTo(sx + R, sy); outer.arc(sx, sy, R, 0, TAU);
        inner.moveTo(sx + R * 0.42, sy); inner.arc(sx, sy, R * 0.42, 0, TAU);
      }
      g.globalAlpha = b.done ? 0.38 : 1;
      g.fillStyle = '#12081F'; g.fill(outer);
      g.lineWidth = 2; g.strokeStyle = b.color; g.stroke(outer);
      g.fillStyle = b.done ? '#8F81A8' : b.color; g.fill(inner);
    }
    g.globalAlpha = 1;
  }, []);
  const hitCanvas = (sx: number, sy: number): MapMarker | null => {
    const d = canvasRefData.current; if (!d.on) return null;
    const c = camRef.current, R = pinRadius() + 5;
    let best: MapMarker | null = null, bd = R * R;
    for (const m of d.markers) {
      const dx = m.coordinates[0] * c.k + c.x - sx, dy = m.coordinates[1] * c.k + c.y - sy, dd = dx * dx + dy * dy;
      if (dd < bd) { bd = dd; best = m; }
    }
    return best;
  };

  /*
   * Pintura em duas camadas:
   * • Mapa-base (SVG): redesenhar o SVG é caro, então durante o pan/zoom ele só
   *   é deslocado/escalado por CSS (o navegador reaproveita o raster) e é
   *   redesenhado nítido quando a interação para, ou quando a folga acaba.
   * • Pins e rótulos: numa camada única; no pan só o transform dela muda (O(1)),
   *   e as posições individuais (x·k, y·k) só são recalculadas quando o zoom muda.
   */
  const placePin = (it: PinEntry, k: number) => { it.el.style.transform = `translate3d(${r1(it.x * k)}px,${r1(it.y * k)}px,0)`; };
  /*
   * Blocos de detalhe (mapa detalhado). O nível-base (baseZ) é desenhado pelo
   * React e cobre o mapa inteiro; por cima, os blocos do nível certo para o zoom
   * atual entram e saem direto no DOM. Os de outro nível só saem quando os novos
   * já carregaram (ou depois de um tempo), para o mapa nunca "piscar".
   */
  const tileEls = useRef(new Map<string, { el: SVGImageElement; z: number; x: number; y: number; ok: boolean }>());
  const tileZ = useRef(-1), pruneTimer = useRef(0);
  const pruneTiles = useCallback((force = false) => {
    const z = tileZ.current, all = tileEls.current;
    const pending = [...all.values()].some(t => t.z === z && !t.ok);
    if (pending && !force) return;
    for (const [key, t] of all) if (t.z !== z) { t.el.remove(); all.delete(key); }
  }, []);
  const updateTiles = useCallback(() => {
    const t = tilesSet.current, g = tilesRef.current, all = tileEls.current;
    if (!t || !g) { all.forEach(v => v.el.remove()); all.clear(); tileZ.current = -1; return; }
    const c = camRef.current, { w, h } = viewRef.current, dpr = Math.min(2, window.devicePixelRatio || 1);
    // nível em que 1 px do bloco ≈ 1 px da tela (com leve tolerância para não pesar)
    const z = clamp(Math.ceil(Math.log2((c.k * dpr) / t.ax) - 0.35), t.baseZ, t.maxZ);
    tileZ.current = z;
    if (z === t.baseZ) { pruneTiles(true); return; }
    const m = Math.max(w, h) * 0.3, n = 256 / 2 ** z, [[rx0, ry0], [rx1, ry1]] = t.ranges[z];
    const wx0 = (-m - c.x) / c.k, wy0 = (-m - c.y) / c.k, wx1 = (w + m - c.x) / c.k, wy1 = (h + m - c.y) / c.k;
    const tx0 = Math.max(rx0, Math.floor((wx0 * t.ax + t.bx) / n)), tx1 = Math.min(rx1, Math.floor((wx1 * t.ax + t.bx) / n));
    const ty0 = Math.max(ry0, Math.floor((wy0 * t.ay + t.by) / n)), ty1 = Math.min(ry1, Math.floor((wy1 * t.ay + t.by) / n));
    // blocos do nível atual que saíram da área: fora já
    for (const [key, v] of all) if (v.z === z && (v.x < tx0 || v.x > tx1 || v.y < ty0 || v.y > ty1)) { v.el.remove(); all.delete(key); }
    if ((tx1 - tx0 + 1) * (ty1 - ty0 + 1) > 600) return; // proteção (telas gigantes)
    const pad = 0.6 / c.k, cx0 = (w / 2 - c.x) / c.k, cy0 = (h / 2 - c.y) / c.k, todo: [number, number, number][] = [];
    for (let y = ty0; y <= ty1; y++) for (let x = tx0; x <= tx1; x++) {
      if (all.has(`${z}/${x}/${y}`)) continue;
      const r = tileRect(t, z, x, y);
      todo.push([x, y, (r.x + r.w / 2 - cx0) ** 2 + (r.y + r.h / 2 - cy0) ** 2]);
    }
    todo.sort((a, b) => a[2] - b[2]); // do centro da tela para fora
    for (const [x, y] of todo) {
      const r = tileRect(t, z, x, y, pad), el = document.createElementNS('http://www.w3.org/2000/svg', 'image');
      const rec = { el, z, x, y, ok: false };
      el.setAttribute('x', r.x.toFixed(3)); el.setAttribute('y', r.y.toFixed(3));
      el.setAttribute('width', r.w.toFixed(3)); el.setAttribute('height', r.h.toFixed(3));
      el.setAttribute('preserveAspectRatio', 'none');
      const done = () => { rec.ok = true; if (tileZ.current === z) requestAnimationFrame(() => pruneTiles()); };
      el.addEventListener('load', done); el.addEventListener('error', () => { el.style.display = 'none'; done(); });
      el.setAttribute('href', tileUrl(t, z, x, y));
      g.appendChild(el); all.set(`${z}/${x}/${y}`, rec);
    }
    clearTimeout(pruneTimer.current);
    pruneTimer.current = window.setTimeout(() => pruneTiles(true), 2500);
    pruneTiles();
  }, [pruneTiles]);
  const renderBase = useCallback(() => {
    const c = camRef.current, { w, h } = viewRef.current, ox = w * OVERSCAN, oy = h * OVERSCAN;
    camR.current = { ...c };
    worldRef.current?.setAttribute('transform', `translate(${r1(c.x + ox)} ${r1(c.y + oy)}) scale(${c.k.toFixed(4)})`);
    blurRef.current?.setAttribute('stdDeviation', (2.4 / c.k).toFixed(3));
    if (svgRef.current) svgRef.current.style.transform = 'translate3d(0,0,0)';
    updateTiles();
  }, [updateTiles]);
  const paint = useCallback(() => {
    paintRef.current = 0;
    const c = camRef.current, r = camR.current, { w, h, fitK } = viewRef.current, ox = w * OVERSCAN, oy = h * OVERSCAN;
    const sc = c.k / r.k, tx = c.x + ox - sc * (r.x + ox), ty = c.y + oy - sc * (r.y + oy);
    const left = -ox + tx, top = -oy + ty, right = left + sc * (w + 2 * ox), bottom = top + sc * (h + 2 * oy);
    if (left > 0 || top > 0 || right < w || bottom < h || sc < 0.7 || sc > 1.6) renderBase();
    else if (svgRef.current) svgRef.current.style.transform = `translate3d(${r1(tx)}px,${r1(ty)}px,0) scale(${sc.toFixed(4)})`;
    clearTimeout(idleRef.current);
    idleRef.current = window.setTimeout(() => {
      const a = camRef.current, b = camR.current;
      if (a.x !== b.x || a.y !== b.y || a.k !== b.k) renderBase();
    }, 140);
    if (layerRef.current) layerRef.current.style.transform = `translate3d(${r1(c.x)}px,${r1(c.y)}px,0)`;
    drawCanvas();
    {
      const vx0 = -c.x / c.k, vy0 = -c.y / c.k, vw = w / c.k, vh = h / c.k, j = janelaRef.current;
      const dentro = j && vx0 - vw * 0.1 >= j[0] && vy0 - vh * 0.1 >= j[1] && vx0 + vw * 1.1 <= j[2] && vy0 + vh * 1.1 <= j[3] && (j[2] - j[0]) <= vw * 3;
      if (!dentro) { const nova: [number, number, number, number] = [vx0 - vw * 0.5, vy0 - vh * 0.5, vx0 + vw * 1.5, vy0 + vh * 1.5]; janelaRef.current = nova; setJanela(nova); }
    }
    // culling: pins fora da tela saem do layout (a camada fica pequena e barata de compor)
    const kChanged = c.k !== lastK.current;
    let visible = 0;
    for (const it of pinRegistry.current.values()) {
      const sx = it.x * c.k + c.x, sy = it.y * c.k + c.y, vis = sx > -80 && sx < w + 80 && sy > -80 && sy < h + 80;
      if (vis) visible++;
      if (vis !== it.vis) { it.el.style.display = vis ? '' : 'none'; it.vis = vis; if (vis && !kChanged) placePin(it, c.k); }
    }
    // modo denso: com muitos pins na tela, pins menores e sem brilho (mais legível e mais leve)
    const dense = visible > 160;
    if (dense !== denseRef.current) { denseRef.current = dense; layerRef.current?.classList.toggle('mp-dense', dense); }
    if (kChanged) {
      lastK.current = c.k;
      for (const it of pinRegistry.current.values()) if (it.vis) placePin(it, c.k);
      const op = clamp(1.55 - (c.k / fitK) * 0.32, 0.1, 1).toFixed(2);
      REGIONS.forEach((rg, i) => {
        const el = labelRefs.current[i]; if (!el) return;
        el.style.transform = `translate(${r1(rg.labelAt[0] * c.k)}px,${r1(rg.labelAt[1] * c.k)}px) translate(-50%,-50%)`;
        el.style.opacity = op;
      });
    }
  }, [renderBase, drawCanvas]);
  const schedulePaint = useCallback(() => { if (!paintRef.current) paintRef.current = requestAnimationFrame(paint); }, [paint]);
  const commit = useCallback((c: Camera) => {
    camRef.current = c;
    setZoomStep(Math.round(Math.log2(c.k / viewRef.current.fitK) * 2)); // só re-renderiza ao cruzar meio nível
    schedulePaint();
  }, [schedulePaint]);
  /**
   * Registra o elemento de um pin no loop de pintura (ref com limpeza, React 19).
   * As funções ficam em cache por chave+posição para manter a identidade estável
   * e não quebrar o memo dos pins.
   */
  const refCache = useRef(new Map<string, PinRef>());
  const pinRef = useCallback((key: string, x: number, y: number): PinRef => {
    const id = `${key}@${x},${y}`, cached = refCache.current.get(id);
    if (cached) return cached;
    const fn: PinRef = el => {
      if (!el) return undefined;
      const entry: PinEntry = { el, x, y };
      pinRegistry.current.set(key, entry);
      placePin(entry, camRef.current.k);
      return () => { if (pinRegistry.current.get(key) === entry) pinRegistry.current.delete(key); refCache.current.delete(id); };
    };
    refCache.current.set(id, fn);
    return fn;
  }, []);

  const kMin = () => viewRef.current.fitK * 0.6;
  // zoom máximo: com blocos, até 1,5× o nível mais detalhado; com imagem, respeita a resolução dela
  const kMax = () => {
    const t = tilesSet.current;
    if (t) return Math.max(viewRef.current.fitK * 6, t.ax * 2 ** t.maxZ * 1.5);
    return viewRef.current.fitK * (baseImageRef.current ? 6 : 16);
  };
  const pads = useCallback((drawer?: boolean) => {
    const { w, h } = viewRef.current, dr = drawer ?? uiRef.current.drawerOpen;
    if (w < 768) return { l: 12, r: 12, t: 64, b: dr ? h * 0.6 : 72 };
    return { l: uiRef.current.sidebarOpen ? 352 : 16, r: dr ? 452 : 16, t: 72, b: 24 };
  }, []);
  const camAt = useCallback((wx: number, wy: number, k: number, drawer?: boolean): Camera => {
    const p = pads(drawer), { w, h } = viewRef.current;
    return { k, x: p.l + (w - p.l - p.r) / 2 - wx * k, y: p.t + (h - p.t - p.b) / 2 - wy * k };
  }, [pads]);
  const camForBounds = useCallback(([x0, y0, x1, y1]: [number, number, number, number], drawer?: boolean) => {
    const p = pads(drawer), { w, h } = viewRef.current;
    const k = clamp(Math.min((w - p.l - p.r) / (x1 - x0), (h - p.t - p.b) / (y1 - y0)), kMin(), kMax());
    return camAt((x0 + x1) / 2, (y0 + y1) / 2, k, drawer);
  }, [pads, camAt]);

  const stopAnim = () => { cancelAnimationFrame(animRef.current); animRef.current = 0; };
  const animateTo = useCallback((t: Camera, dur = 650) => {
    stopAnim();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { commit(t); return; }
    const s = camRef.current, t0 = performance.now(), { w, h } = viewRef.current, ax = w / 2, ay = h / 2;
    const w0x = (ax - s.x) / s.k, w0y = (ay - s.y) / s.k, w1x = (ax - t.x) / t.k, w1y = (ay - t.y) / t.k;
    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / dur), e = p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2;
      const k = Math.exp(Math.log(s.k) + (Math.log(t.k) - Math.log(s.k)) * e);
      commit({ k, x: ax - (w0x + (w1x - w0x) * e) * k, y: ay - (w0y + (w1y - w0y) * e) * k });
      animRef.current = p < 1 ? requestAnimationFrame(step) : 0;
    };
    animRef.current = requestAnimationFrame(step);
  }, [commit]);
  const zoomAt = useCallback((sx: number, sy: number, f: number, animate = false) => {
    const c = camRef.current, k = clamp(c.k * f, kMin(), kMax());
    const wx = (sx - c.x) / c.k, wy = (sy - c.y) / c.k, t = { k, x: sx - wx * k, y: sy - wy * k };
    if (animate) animateTo(t, 320); else { stopAnim(); commit(t); }
  }, [animateTo, commit]);

  useImperativeHandle(ref, () => ({
    flyTo: (m, opts) => animateTo(camAt(m.coordinates[0], m.coordinates[1], Math.max(camRef.current.k, viewRef.current.fitK * 3.2), opts?.drawer)),
    fitRegion: id => animateTo(camForBounds(id === 'todas' ? boundsRef.current : REGION[id].bbox)),
    reset: () => animateTo(camForBounds(boundsRef.current)),
    flyToPoint: (c, opts) => animateTo(camAt(c[0], c[1], Math.max(camRef.current.k, viewRef.current.fitK * 3.2), opts?.drawer)),
    fitBounds: ([x0, y0, x1, y1]) => {
      const t = camForBounds([x0 - 30, y0 - 30, x1 + 30, y1 + 30]), maxK = viewRef.current.fitK * 4;
      animateTo(t.k > maxK ? camAt((x0 + x1) / 2, (y0 + y1) / 2, maxK) : t);
    },
  }), [animateTo, camAt, camForBounds]);

  const sizeCanvas = () => {
    const cv = canvasRef.current, { w, h } = viewRef.current; if (!cv) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.style.width = `${w}px`; cv.style.height = `${h}px`;
  };
  const baseImageRef = useRef(baseImage); baseImageRef.current = baseImage;
  // trocou o mapa-base (imagem enviada ou removida): novo enquadramento
  const firstBase = useRef(true);
  useEffect(() => {
    if (firstBase.current) { firstBase.current = false; return; }
    const { w, h } = viewRef.current; if (!w) return;
    viewRef.current = { w, h, fitK: fitFor(w, h) }; setView(viewRef.current);
    commit(camForBounds(boundsRef.current));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bounds]);

  // tamanho do viewport + enquadramento inicial
  useLayoutEffect(() => {
    const el = boxRef.current; if (!el) return;
    const ro = new ResizeObserver(() => {
      const r = el.getBoundingClientRect(); if (!r.width || !r.height) return;
      const old = viewRef.current;
      viewRef.current = { w: r.width, h: r.height, fitK: fitFor(r.width, r.height) };
      setView(viewRef.current); sizeCanvas();
      if (!readyRef.current) { readyRef.current = true; commit(camForBounds(boundsRef.current)); renderBase(); paint(); onReady(); }
      else { const c = camRef.current; commit({ ...c, x: c.x + (r.width - old.w) / 2, y: c.y + (r.height - old.h) / 2 }); }
    });
    ro.observe(el);
    return () => { ro.disconnect(); cancelAnimationFrame(paintRef.current); cancelAnimationFrame(animRef.current); clearTimeout(idleRef.current); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useLayoutEffect(() => { lastK.current = 0; renderBase(); paint(); }); // após cada render (raro), redesenha tudo

  // roda do mouse (listener não-passivo)
  useEffect(() => {
    const el = boxRef.current; if (!el) return;
    const onWheel = (e: WheelEvent) => {
      if ((e.target as Element).closest('[data-ui]')) return;
      e.preventDefault();
      const r = el.getBoundingClientRect(), dy = e.deltaMode === 1 ? e.deltaY * 16 : e.deltaY;
      zoomAt(e.clientX - r.left, e.clientY - r.top, Math.exp(-dy * (e.ctrlKey ? 0.012 : 0.0016)));
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [zoomAt]);

  const showCoords = (sx: number, sy: number) => {
    const c = camRef.current, x = Math.round((sx - c.x) / c.k), y = Math.round((sy - c.y) / c.k), rg = regionAt(x, y);
    if (coordsRef.current) coordsRef.current.textContent = `[${x}, ${y}]${rg ? ' · ' + rg.label : ''}`;
  };
  const pinchState = () => {
    const [a, b] = [...pointers.current.values()];
    return { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2 };
  };
  const onPointerDown = (e: RPointerEvent) => {
    if ((e.target as Element).closest('[data-ui]')) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    try { boxRef.current?.setPointerCapture(e.pointerId); } catch { /* ignore */ }
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    stopAnim();
    if (pointers.current.size === 1) gesture.current = { moved: false, sx: e.clientX, sy: e.clientY, pinch: null };
    else if (gesture.current) { gesture.current.pinch = pinchState(); gesture.current.moved = true; }
    boxRef.current?.classList.add('grabbing');
  };
  const onPointerMove = (e: RPointerEvent) => {
    const r = boxRef.current!.getBoundingClientRect();
    const prev = pointers.current.get(e.pointerId);
    if (!prev) {
      if (e.pointerType === 'mouse' && !(e.target as Element).closest('[data-ui]')) {
        const sx = e.clientX - r.left, sy = e.clientY - r.top, hit = hitCanvas(sx, sy), tip = ctipRef.current;
        showCoords(sx, sy);
        boxRef.current!.classList.toggle('on-pin', !!hit);
        if (tip) {
          if (hit) {
            const c = camRef.current;
            tip.textContent = hit.title; tip.style.opacity = '1';
            tip.style.transform = `translate(${r1(hit.coordinates[0] * c.k + c.x)}px,${r1(hit.coordinates[1] * c.k + c.y - pinRadius() - 8)}px) translate(-50%,-100%)`;
          } else tip.style.opacity = '0';
        }
      }
      return;
    }
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const g = gesture.current; if (!g) return;
    if (pointers.current.size === 1) {
      const c = camRef.current;
      commit({ ...c, x: c.x + e.clientX - prev.x, y: c.y + e.clientY - prev.y });
      if (Math.hypot(e.clientX - g.sx, e.clientY - g.sy) > 4) g.moved = true;
    } else if (pointers.current.size === 2) {
      const p = pinchState(), g0 = g.pinch ?? p, c = camRef.current;
      camRef.current = { ...c, x: c.x + p.cx - g0.cx, y: c.y + p.cy - g0.cy };
      zoomAt(p.cx - r.left, p.cy - r.top, p.d / g0.d);
      g.pinch = p;
    }
  };
  const onPointerEnd = (e: RPointerEvent) => {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.delete(e.pointerId);
    const g = gesture.current;
    if (g && pointers.current.size < 2) g.pinch = null;
    if (pointers.current.size === 0) {
      boxRef.current?.classList.remove('grabbing');
      if (g && !g.moved && e.type === 'pointerup') {
        const r = boxRef.current!.getBoundingClientRect(), c = camRef.current, sx = e.clientX - r.left, sy = e.clientY - r.top;
        const hit = crosshair ? null : hitCanvas(sx, sy);
        if (hit) onSelect(hit.id);
        else onMapClick([Math.round((sx - c.x) / c.k), Math.round((sy - c.y) / c.k)]);
      }
      gesture.current = null;
    }
  };
  const onDoubleClick = (e: RMouseEvent) => {
    if ((e.target as Element).closest('[data-ui]')) return;
    const r = boxRef.current!.getBoundingClientRect();
    zoomAt(e.clientX - r.left, e.clientY - r.top, 2, true);
  };
  const zoomCenter = (f: number) => {
    const p = pads(), { w, h } = viewRef.current;
    zoomAt(p.l + (w - p.l - p.r) / 2, p.t + (h - p.t - p.b) / 2, f, true);
  };
  const openCluster = useCallback((g: Group) => {
    const xs = g.items.map(m => m.coordinates[0]), ys = g.items.map(m => m.coordinates[1]);
    const t = camForBounds([Math.min(...xs) - 25, Math.min(...ys) - 25, Math.max(...xs) + 25, Math.max(...ys) + 25]);
    animateTo(t.k > camRef.current.k * 1.8 ? t : camAt(g.x, g.y, Math.min(camRef.current.k * 2.2, viewRef.current.fitK * 16)));
  }, [animateTo, camAt, camForBounds]);

  const clusterStep = useDeferredValue(zoomStep); // re-agrupa em baixa prioridade, sem travar o quadro
  // fora da faixa de agrupamento (ou com ele desligado) o zoom não dispara re-render dos pins
  // com milhares de pins (bases abertas), o agrupamento vai até mais perto do chão: no celular, milhares de elementos na tela travam o arrasto
  const clusterOff = markers.length > DENSO_A_PARTIR ? CLUSTER_OFF_DENSO : CLUSTER_OFF;
  const stepKey = clustering && 2 ** (clusterStep / 2) < clusterOff ? clusterStep : 99;
  const janelaAdiada = useDeferredValue(janela);
  const usarJanela = stepKey === 99 && markers.length > JANELA_A_PARTIR && !!janelaAdiada;
  const groups = useMemo(() => {
    if (!usarJanela || !janelaAdiada) return clusterMarkers(markers, selectedId, view.fitK * 2 ** (stepKey / 2), view.fitK, clustering, clusterOff);
    const [x0, y0, x1, y1] = janelaAdiada;
    return markers.filter(m => m.id === selectedId || (m.coordinates[0] >= x0 && m.coordinates[0] <= x1 && m.coordinates[1] >= y0 && m.coordinates[1] <= y1))
      .map(m => ({ key: m.id, x: m.coordinates[0], y: m.coordinates[1], items: [m] }));
  }, [markers, selectedId, stepKey, view.fitK, clustering, clusterOff, usarJanela, janelaAdiada]);
  const shiftRight = drawerOpen && !isMobile;

  return (
    <div ref={boxRef} className={cx('mp', crosshair && 'placing')} data-layer={layer} onPointerDown={onPointerDown} onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd} onPointerCancel={onPointerEnd} onDoubleClick={onDoubleClick}>
      <svg ref={svgRef} role="img" aria-label={baseImage ? 'Mapa de Leonida' : 'Mapa vetorial estilizado de Leonida'}
        style={{ left: -view.w * OVERSCAN, top: -view.h * OVERSCAN, width: view.w * (1 + 2 * OVERSCAN) || '100%', height: view.h * (1 + 2 * OVERSCAN) || '100%' }}>
        <MapDefs />
        <filter id="mp-glow" x="-10%" y="-10%" width="120%" height="120%">
          <feGaussianBlur ref={blurRef} stdDeviation="2.4" result="b" />
          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <rect className="mp-ocean" width="100%" height="100%" />
        <rect className="mp-sun" width="100%" height="100%" />
        {tiles && <rect className="mp-tiles-sea" width="100%" height="100%" fill={tiles.ocean} />}
        <g ref={worldRef}>
          {tiles
            ? <g className="mp-tiles">
                {baseTiles.map(b => <image key={b.key} href={b.href} x={b.x} y={b.y} width={b.w} height={b.h} preserveAspectRatio="none" />)}
                <g ref={tilesRef} />
              </g>
            : waitTiles ? null // testando os blocos: não baixa o pôster à toa
              : baseImage && !imgFailed
                ? <image className="mp-img" href={baseImage.url} x={0} y={0} width={baseImage.w} height={baseImage.h} preserveAspectRatio="none" onError={() => setImgFailed(true)} />
                : <BaseMap />}
        </g>
      </svg>
      <canvas ref={canvasRef} className="mp-canvas" aria-hidden="true" />
      <span ref={ctipRef} className="mp-ctip" aria-hidden="true" />

      {/* camada única que acompanha a câmera: rótulos, pins, clusters e marcadores pessoais */}
      <div ref={layerRef} className="mp-layer">
        {(!baseImage || tiles) && REGIONS.map((r, i) => <span key={r.id} ref={el => { labelRefs.current[i] = el; }} className="mp-label">{r.label}</span>)}
        {!pinsHidden && groups.filter(g => !canvasMode || g.key === selectedId).map(g => g.items.length > 1
          ? <ClusterPin key={g.key} g={g} onOpen={openCluster} pinRef={pinRef(g.key, g.x, g.y)} />
          : <MarkerPin key={g.key} m={g.items[0]} done={completed.has(g.key)} sel={g.key === selectedId} note={noteIds.has(g.key)} onSelect={onSelect} pinRef={pinRef(g.key, g.x, g.y)} />)}
        {!pinsHidden && customMarkers.map(c => (
          <button key={'u:' + c.id} ref={pinRef('u:' + c.id, c.coordinates[0], c.coordinates[1])} data-ui className="mp-pin mp-custom"
            style={{ '--c': c.color } as CSSProperties} onClick={() => onCustomSelect(c.id)} aria-label={`Meu marcador: ${c.title}`}>
            <span className="mp-dot"><Star size={14} /></span>
            <span className="mp-tip">{c.title}</span>
          </button>
        ))}
      </div>

      {/* seletor de camada */}
      <div data-ui className={cx('absolute top-3 z-10 flex gap-1 rounded-2xl p-1 transition-[right] duration-300', PANEL, shiftRight ? 'right-[464px]' : 'right-3')} role="radiogroup" aria-label="Camada do mapa">
        {LAYERS.map(l => {
          const off = l.id === 'detalhado' && tilesDown;
          const on = !off && (l.id === layer || (layer === 'detalhado' && tilesDown && l.id === 'poster')), LIcon = l.icon;
          return (
            <button key={l.id} role="radio" aria-checked={on} aria-disabled={off || undefined}
              title={off ? 'Mapa detalhado indisponível aqui (os blocos do mapa não carregaram, ou outra imagem de mapa está em uso).' : l.label}
              onClick={() => !off && onLayer(l.id)}
              className={cx('flex h-10 items-center gap-2 rounded-xl px-3 text-sm font-semibold transition', FOCUS, off && 'cursor-not-allowed opacity-45',
                on ? 'bg-[#FF2A85]/15 text-[#F8F9FA] shadow-[inset_0_0_0_1px_rgba(255,42,133,.6)]' : 'text-[#C2B6D6] hover:text-[#F8F9FA]')}>
              <LIcon size={16} className={on ? 'text-[#FF2A85]' : ''} />
              <span className="hidden sm:inline">{isMobile ? l.short : l.label}</span>
            </button>
          );
        })}
      </div>

      {/* marcador pessoal + zoom + resetar câmera */}
      <div data-ui className={cx('absolute bottom-4 z-10 flex flex-col overflow-hidden rounded-2xl transition-[right] duration-300', PANEL, shiftRight ? 'right-[464px]' : 'right-3')}>
        {[
          { label: placing ? 'Cancelar marcador pessoal' : 'Adicionar marcador pessoal', icon: MapPinPlus, run: () => (placing ? onCancelPlacing() : onStartPlacing()), active: placing },
          { label: 'Aproximar', icon: Plus, run: () => zoomCenter(1.8), active: false },
          { label: 'Afastar', icon: Minus, run: () => zoomCenter(1 / 1.8), active: false },
          { label: 'Resetar câmera', icon: RotateCcw, run: () => animateTo(camForBounds(boundsRef.current)), active: false },
        ].map(({ label, icon: BIcon, run, active }, i) => (
          <button key={i} title={label} aria-label={label} aria-pressed={i === 0 ? active : undefined} onClick={run}
            className={cx('grid h-11 w-11 place-items-center transition', FOCUS, i > 0 && 'border-t border-[#2E1A47]', active ? 'bg-[#FF2A85]/20 text-[#FF2A85]' : 'text-[#F8F9FA] hover:bg-white/10')}>
            <BIcon size={18} />
          </button>
        ))}
      </div>

      {tiles ? (
        <p data-ui className={cx('absolute bottom-1 z-10 m-0 font-semibold text-white/90 [text-shadow:0_1px_3px_rgba(0,0,0,.85)]',
          isMobile ? 'left-2 right-16 text-[10px] leading-tight' : 'left-1/2 -translate-x-1/2 whitespace-nowrap text-[11px]')}>
          {isMobile ? 'Mapa: ' : 'Mapa-base: '}<a className="underline decoration-white/40 underline-offset-2 hover:text-[#00F5D4]" href="https://gtadb.org" target="_blank" rel="noopener">gtadb.org e colaboradores</a>
          {' '}(<a className="underline decoration-white/40 underline-offset-2 hover:text-[#00F5D4]" href="https://creativecommons.org/licenses/by/4.0/deed.pt_BR" target="_blank" rel="noopener">CC BY 4.0</a>)
          {!isMobile && FONTES.filter(f => f.id !== 'gtadb').map(f => <span key={f.id}> · Pontos: <a className="underline decoration-white/40 underline-offset-2 hover:text-[#00F5D4]" href={f.url} target="_blank" rel="noopener">{f.nome}</a></span>)}
          {' '}· Leonida © Rockstar Games
        </p>
      ) : baseImage && !imgFailed && (
        <p data-ui className="pointer-events-none absolute bottom-1 left-1/2 z-10 m-0 -translate-x-1/2 whitespace-nowrap text-[11px] font-semibold text-white/85 [text-shadow:0_1px_3px_rgba(0,0,0,.8)]">
          {baseImage.origem === 'navegador' ? 'Imagem enviada no editor' : 'Mapa oficial de Leonida © Rockstar Games'}
        </p>
      )}
      {/* coordenadas em tempo real */}
      {!isMobile && (
        <div data-ui className={cx('pointer-events-none absolute bottom-4 z-10 flex items-center gap-2 rounded-xl px-3 py-2 text-[13px] text-[#C2B6D6] tabular-nums transition-[left] duration-300', PANEL, sidebarOpen ? 'left-[356px]' : 'left-3')}>
          <MousePointer2 size={14} className="text-[#00F5D4]" />
          <span ref={coordsRef}>[X, Y] — passe o mouse no mapa</span>
        </div>
      )}
      {empty}
    </div>
  );
}

/* ---------- 7.3 Prévia ilustrativa do pin (SVG gerado, sem imagens externas) ---------- */
function Palm({ x, y, s = 1, fill }: { x: number; y: number; s?: number; fill: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} fill={fill}>
      <path d="M-2 0 C0 -20 2 -40 7 -58 L10 -57 C6 -40 5 -20 4 0Z" />
      {[-150, -110, -60, -20, 25].map(a => <path key={a} d="M8 -58 C20 -66 32 -62 40 -54 C30 -58 20 -58 8 -55Z" transform={`rotate(${a + 90} 8 -58)`} />)}
    </g>
  );
}
function SceneArt({ scene, seed, accent }: { scene: Scene; seed: number; accent: string }) {
  const id = useId().replace(/:/g, '');
  const r = rng(seed);
  const sky: Record<Scene, [string, string, string]> = {
    cidade: ['#24093A', '#FF2A85', '#FF7B00'], ilhas: ['#10233F', '#4CC9F0', '#FF8FB1'], pantano: ['#140C26', '#3B2A55', '#7A5A80'],
    porto: ['#1E1238', '#7A3D7A', '#F28C5B'], campo: ['#2A1640', '#C2410C', '#FFB347'], serra: ['#07040F', '#1F1240', '#4B2A78'],
  };
  const [s0, s1, s2] = sky[scene];
  const horizon = scene === 'serra' ? 150 : 124;
  const silhouette = '#0D0618';
  return (
    <>
      <defs>
        <linearGradient id={`sky${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={s0} /><stop offset=".62" stopColor={s1} /><stop offset="1" stopColor={s2} />
        </linearGradient>
        <linearGradient id={`sea${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={scene === 'ilhas' ? '#0F4A63' : '#1B0B30'} /><stop offset="1" stopColor="#0B0512" />
        </linearGradient>
        <linearGradient id={`sun${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFE08A" /><stop offset="1" stopColor="#FF2A85" /></linearGradient>
        <linearGradient id={`acc${id}`} x1="0" y1="0" x2="0" y2="1"><stop offset=".55" stopColor={accent} stopOpacity="0" /><stop offset="1" stopColor={accent} stopOpacity=".28" /></linearGradient>
      </defs>
      <rect width="360" height="180" fill={`url(#sky${id})`} />
      {(scene === 'serra' || scene === 'pantano') && Array.from({ length: 40 }, (_, i) => <circle key={i} cx={r() * 360} cy={r() * 90} r={r() * 1.1 + 0.3} fill="#fff" opacity={0.3 + r() * 0.6} />)}
      {scene === 'cidade' && (
        <g>
          <circle cx="250" cy="112" r="46" fill={`url(#sun${id})`} />
          {[96, 106, 115, 123].map((y, i) => <rect key={y} x="196" y={y} width="110" height={2 + i} fill={s1} opacity=".9" />)}
          {(() => { let x = 0; const out: ReactNode[] = []; while (x < 360) { const w = 12 + r() * 20, h = 26 + r() * 62; out.push(<rect key={x} x={x} y={horizon - h} width={w} height={h} fill={silhouette} />);
            for (let k = 0; k < 4; k++) if (r() > 0.45) out.push(<rect key={`${x}-${k}`} x={x + 3 + r() * (w - 7)} y={horizon - h + 6 + r() * (h - 12)} width="2.4" height="2.4" fill="#FFD166" opacity=".75" />);
            x += w + 2; } return out; })()}
          <Palm x={40} y={horizon + 2} s={1.1} fill={silhouette} /><Palm x={322} y={horizon + 2} s={0.9} fill={silhouette} />
        </g>
      )}
      {scene === 'ilhas' && (
        <g>
          <circle cx="92" cy="114" r="22" fill="#FFE3A3" opacity=".9" />
          <path d={`M0 ${horizon - 4} Q60 ${horizon - 14} 120 ${horizon - 4}Z`} fill={silhouette} />
          <path d={`M230 ${horizon} Q290 ${horizon - 18} 360 ${horizon - 2}V${horizon}Z`} fill={silhouette} />
          <path d={`M0 ${horizon - 12}H360`} stroke={silhouette} strokeWidth="3" />
          {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M${i * 32} ${horizon - 12}q16 10 32 0`} fill="none" stroke={silhouette} strokeWidth="2" />)}
          <Palm x={300} y={horizon - 6} s={0.8} fill={silhouette} />
        </g>
      )}
      {scene === 'pantano' && (
        <g>
          <circle cx="214" cy="46" r="17" fill="#F3E9D2" opacity=".92" />
          {[30, 92, 150, 220, 316].map((x, i) => (
            <g key={x} fill="#08120E">
              <rect x={x - 2} y={horizon - 60 - i * 3} width="4" height={62 + i * 3} />
              <ellipse cx={x} cy={horizon - 62 - i * 3} rx={16 + r() * 8} ry={9} /><ellipse cx={x + 8} cy={horizon - 50 - i * 3} rx={13} ry={7} /><ellipse cx={x - 9} cy={horizon - 44 - i * 3} rx={12} ry={6} />
            </g>
          ))}
          <rect y={horizon - 26} width="360" height="16" fill="#fff" opacity=".07" />
        </g>
      )}
      {scene === 'porto' && (
        <g fill={silhouette}>
          {[60, 150, 250].map((x, i) => (
            <g key={x}><rect x={x} y={horizon - 70} width="5" height="70" /><rect x={x + 26} y={horizon - 70} width="5" height="70" />
              <rect x={x - 30} y={horizon - 76} width={98 + i * 6} height="7" /><rect x={x + 4} y={horizon - 64} width="22" height="4" /></g>
          ))}
          {Array.from({ length: 9 }, (_, i) => <rect key={i} x={20 + i * 36} y={horizon - 14 - (i % 3) * 9} width="32" height="9" fill={['#FF2A85', '#4CC9F0', '#FF7B00'][i % 3]} opacity=".55" />)}
          <rect y={horizon - 4} width="360" height="5" />
        </g>
      )}
      {scene === 'campo' && (
        <g>
          <circle cx="110" cy="116" r="30" fill="#FFE08A" opacity=".9" />
          <rect y={horizon} width="360" height={180 - horizon} fill="#2B160C" />
          {Array.from({ length: 14 }, (_, i) => <path key={i} d={`M180 ${horizon}L${-140 + i * 50} 180`} stroke="#5A3218" strokeWidth="2" />)}
          <g fill={silhouette}>
            <rect x="248" y={horizon - 64} width="26" height="64" /><path d={`M248 ${horizon - 64}a13 13 0 0 1 26 0Z`} />
            <rect x="280" y={horizon - 48} width="22" height="48" /><path d={`M280 ${horizon - 48}a11 11 0 0 1 22 0Z`} />
            <rect x="60" y={horizon - 40} width="3" height="40" /><rect x="76" y={horizon - 40} width="3" height="40" /><ellipse cx="70" cy={horizon - 46} rx="16" ry="9" />
          </g>
        </g>
      )}
      {scene === 'serra' && (
        <g>
          <path d="M0 120 L50 70 L90 100 L140 52 L200 108 L250 64 L310 104 L360 76 V180 H0Z" fill="#241446" />
          <path d="M0 140 L70 96 L120 128 L180 90 L240 132 L300 100 L360 126 V180 H0Z" fill="#170C2E" />
          {Array.from({ length: 22 }, (_, i) => { const x = i * 17 + r() * 8, h = 14 + r() * 14; return <path key={i} d={`M${x - 6} 172L${x} ${172 - h}L${x + 6} 172Z`} fill={silhouette} />; })}
          <rect y="170" width="360" height="10" fill={silhouette} />
        </g>
      )}
      {scene !== 'campo' && scene !== 'serra' && (
        <g>
          <rect y={horizon} width="360" height={180 - horizon} fill={`url(#sea${id})`} />
          {Array.from({ length: 7 }, (_, i) => <rect key={i} x={140 + r() * 160} y={horizon + 6 + i * 7} width={20 + r() * 50} height="1.6" fill={s2} opacity={0.5 - i * 0.05} />)}
          {scene === 'pantano' && Array.from({ length: 70 }, (_, i) => { const x = r() * 360, h = 8 + r() * 18; return <path key={i} d={`M${x} 180l${(r() - 0.5) * 6} ${-h}`} stroke="#1D3A2C" strokeWidth="1.6" />; })}
        </g>
      )}
      <rect width="360" height="180" fill={`url(#acc${id})`} />
    </>
  );
}
function PinPreview({ m }: { m: MapMarker }) {
  const cat = CATEGORY[m.category], SubIcon = SUB[m.subcategory].icon;
  return (
    <figure className="relative m-0 aspect-[2/1] overflow-hidden rounded-2xl border border-[#2E1A47]">
      <svg viewBox="0 0 360 180" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden="true">
        <SceneArt scene={REGION[m.region].scene} seed={hashStr(m.id)} accent={cat.color} />
      </svg>
      <span className="absolute bottom-3 left-3 grid h-11 w-11 place-items-center rounded-xl border backdrop-blur-sm"
        style={{ color: cat.color, borderColor: cat.color, background: 'rgba(11,5,18,.6)' }}>
        <SubIcon size={22} />
      </span>
      <figcaption className="absolute right-3 top-3 rounded-full bg-black/55 px-2.5 py-1 text-[13px] font-medium text-white/85">Imagem ilustrativa</figcaption>
    </figure>
  );
}

/* ---------- 7.4 Barra superior + busca ---------- */
function highlight(text: string, q: string): ReactNode {
  const i = norm(text).indexOf(q);
  if (i < 0 || !q) return text;
  return <>{text.slice(0, i)}<mark className="bg-transparent font-bold text-[#FF2A85]">{text.slice(i, i + q.length)}</mark>{text.slice(i + q.length)}</>;
}

type SearchHit = { kind: 'marker'; m: MapMarker } | { kind: 'custom'; c: CustomMarker };
interface SearchBoxProps {
  query: string; setQuery(q: string): void; onPick(hit: SearchHit): void; completed: Set<string>;
  customMarkers: CustomMarker[]; inputRef: RefObject<HTMLInputElement | null>; isMobile: boolean; dataVersion: number;
}
function SearchBox({ query, setQuery, onPick, completed, customMarkers, inputRef, isMobile, dataVersion }: SearchBoxProps) {
  const [open, setOpen] = useState(false);
  const [idx, setIdx] = useState(0);
  const boxRef = useRef<HTMLDivElement>(null);
  const q = norm(query.trim());
  const results = useMemo<SearchHit[]>(() => {
    if (!q) return [];
    const ms = markersData.filter(m => SEARCH_INDEX.get(m.id)!.includes(q))
      .sort((a, b) => Number(!norm(a.title).includes(q)) - Number(!norm(b.title).includes(q))).slice(0, 8)
      .map(m => ({ kind: 'marker' as const, m }));
    const vs = veiculosData.filter(m => (VEIC_INDEX.get(m.id) ?? '').includes(q))
      .sort((a, b) => Number(!norm(a.title).startsWith(q)) - Number(!norm(b.title).startsWith(q))).slice(0, 6)
      .map(m => ({ kind: 'marker' as const, m }));
    const cs = customMarkers.filter(c => norm(`${c.title} ${c.note}`).includes(q)).slice(0, 4).map(c => ({ kind: 'custom' as const, c }));
    return [...ms, ...vs, ...cs];
  }, [q, customMarkers, dataVersion]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => setIdx(0), [q]);
  useEffect(() => {
    const close = (e: PointerEvent) => { if (!boxRef.current?.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('pointerdown', close);
    return () => document.removeEventListener('pointerdown', close);
  }, []);
  const hitId = (h: SearchHit) => (h.kind === 'marker' ? h.m.id : h.c.id);
  const pick = (h: SearchHit) => { setOpen(false); if (isMobile) inputRef.current?.blur(); onPick(h); };
  const showList = open && !!q;
  return (
    <div ref={boxRef} className="relative mx-auto w-full max-w-[560px]" role="search">
      <Search size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#C2B6D6]" />
      <input ref={inputRef} type="search" value={query} placeholder="Buscar missões, veículos, segredos, locais..."
        role="combobox" aria-expanded={showList} aria-controls="search-results" aria-autocomplete="list"
        aria-activedescendant={showList && results[idx] ? `res-${hitId(results[idx])}` : undefined} aria-label="Buscar no mapa"
        onChange={e => { setQuery(e.target.value); setOpen(true); }} onFocus={() => setOpen(true)}
        onKeyDown={e => {
          if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); setIdx(i => (results.length ? (i + 1) % results.length : 0)); }
          else if (e.key === 'ArrowUp') { e.preventDefault(); setIdx(i => (results.length ? (i - 1 + results.length) % results.length : 0)); }
          else if (e.key === 'Enter') { e.preventDefault(); if (results[idx]) pick(results[idx]); }
          else if (e.key === 'Escape') { e.stopPropagation(); if (showList) setOpen(false); else if (query) setQuery(''); else inputRef.current?.blur(); }
        }}
        className="h-11 w-full appearance-none rounded-xl border border-[#2E1A47] bg-[#0B0512]/80 pl-11 pr-12 text-base text-[#F8F9FA] placeholder:text-[#8F81A8] focus:border-[#FF2A85] focus:shadow-[0_0_0_3px_rgba(255,42,133,.25)] focus:outline-none [&::-webkit-search-cancel-button]:hidden" />
      {query
        ? <button aria-label="Limpar busca" onClick={() => { setQuery(''); inputRef.current?.focus(); }} className={cx('absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-[#C2B6D6] hover:bg-white/10', FOCUS)}><X size={16} /></button>
        : <kbd className="absolute right-2.5 top-1/2 hidden h-6 w-6 -translate-y-1/2 place-items-center rounded-md border border-[#2E1A47] text-[13px] text-[#8F81A8] sm:grid">/</kbd>}
      {showList && (
        <div id="search-results" role="listbox" className="thin-scroll absolute inset-x-0 top-[52px] z-50 max-h-[min(440px,60vh)] overflow-auto rounded-2xl border border-[#2E1A47] bg-[#1A0E29] p-1.5 shadow-[0_20px_50px_rgba(0,0,0,.55)]">
          {results.length === 0 && <p className="m-0 p-3.5 text-[#C2B6D6]">Nada encontrado para “{query.trim()}”.</p>}
          {results.map((h, i) => {
            const id = hitId(h), color = h.kind === 'marker' ? CATEGORY[h.m.category].color : h.c.color;
            return (
              <button key={id} id={`res-${id}`} role="option" aria-selected={i === idx} tabIndex={-1} onMouseEnter={() => setIdx(i)} onClick={() => pick(h)}
                className={cx('flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left', i === idx ? 'bg-[#FF2A85]/15' : 'hover:bg-white/5')}>
                {h.kind === 'marker'
                  ? <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: color, boxShadow: `0 0 10px ${color}` }} />
                  : <Star size={14} className="shrink-0" style={{ color }} />}
                <span className="min-w-0 flex-1">
                  <b className="block truncate text-[15px] font-semibold">{highlight(h.kind === 'marker' ? h.m.title : h.c.title, q)}</b>
                  <small className="block truncate text-[13px] text-[#C2B6D6]">
                    {h.kind === 'marker' ? (h.m.semLocal ? `Catálogo de veículos · ${String(h.m.ficha?.classe ?? '')}` : `${REGION[h.m.region].label} · ${SUB[h.m.subcategory].label}`) : 'Meu marcador'}
                  </small>
                </span>
                {h.kind === 'marker' && completed.has(h.m.id) && <Check size={16} className="text-[#00F5D4]" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ---------- 7.5 Sidebar: abas, progresso, filtros, lista de itens, platina ---------- */
function ProgressBar({ value, color, height = 'h-2.5' }: { value: number; color?: string; height?: string }) {
  return (
    <div className={cx('w-full overflow-hidden rounded-full bg-white/[.08]', height)}>
      <div className={cx('h-full rounded-full transition-[width] duration-500', !color && 'sunset-bg shadow-[0_0_14px_rgba(255,42,133,.7)]')}
        style={{ width: `${value}%`, background: color }} />
    </div>
  );
}

const TAB_SCOPE: Record<SidebarTab, CategoryId[] | null> = { leonida: null, veiculos: ['veiculos', 'servicos-auto', 'transporte'], easter: ['misterios'], platina: null };
const TABS: { id: SidebarTab; label: string }[] = [
  { id: 'leonida', label: 'Leonida' }, { id: 'veiculos', label: 'Veículos' }, { id: 'easter', label: 'Easter Eggs' }, { id: 'platina', label: 'Platina' },
];
const SECTION_H = 'ff-display m-0 text-[15px] uppercase tracking-[.06em] text-[#00F5D4]';
const SMALL_BTN = `inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#2E1A47] bg-white/[.04] px-2.5 text-[13px] font-semibold text-[#F8F9FA] transition hover:bg-white/10 ${FOCUS}`;

function TipBubble() {
  const [i, setI] = useState(() => Math.floor(Math.random() * TIPS.length));
  const [hidden, setHidden] = useState(false);
  useEffect(() => { const t = setInterval(() => setI(n => (n + 1) % TIPS.length), 9000); return () => clearInterval(t); }, []);
  if (hidden) return null;
  return (
    <div className="mt-3 flex items-start gap-2 rounded-2xl border border-[#FFD166]/30 bg-[#FFD166]/[.07] py-2 pl-3 pr-1.5 text-sm">
      <Lightbulb size={17} className="mt-0.5 shrink-0 text-[#FFD166]" />
      <p className="m-0 min-w-0 flex-1 leading-snug"><b className="text-[#FFD166]">Dica: </b>{TIPS[i]}</p>
      <button onClick={() => setI(n => (n + 1) % TIPS.length)} aria-label="Próxima dica" className={cx('grid h-7 w-7 shrink-0 place-items-center rounded-lg text-[#C2B6D6] hover:bg-white/10', FOCUS)}><ChevronRight size={15} /></button>
      <button onClick={() => setHidden(true)} aria-label="Esconder dicas" className={cx('grid h-7 w-7 shrink-0 place-items-center rounded-lg text-[#C2B6D6] hover:bg-white/10', FOCUS)}><X size={14} /></button>
    </div>
  );
}

function PlatinaPanel({ completed, manual, onToggle, onShow }: { completed: Set<string>; manual: Set<string>; onToggle(id: string): void; onShow(t: Trophy): void }) {
  const rows = trophiesData.map(t => { const pr = trophyProgress(t, completed, manual); return { t, ...pr, ok: pr.total > 0 && pr.done >= pr.total }; });
  const got = rows.filter(r => r.ok).length, C = 2 * Math.PI * 34, gs = trophiesData.reduce((a, t) => a + (t.gamerscore ?? 0), 0);
  return (
    <>
      <section className="flex items-center gap-4 rounded-2xl border border-[#2E1A47] bg-[#0B0512]/50 p-4">
        <div className="relative h-20 w-20 shrink-0">
          <svg viewBox="0 0 80 80" className="h-20 w-20 -rotate-90" aria-hidden="true">
            <circle cx="40" cy="40" r="34" fill="none" stroke="rgba(255,255,255,.08)" strokeWidth="8" />
            <circle cx="40" cy="40" r="34" fill="none" stroke="#4CC9F0" strokeWidth="8" strokeLinecap="round" strokeDasharray={C}
              strokeDashoffset={C * (1 - got / rows.length)} className="transition-[stroke-dashoffset] duration-500" />
          </svg>
          <Crown size={26} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-[#4CC9F0]" />
        </div>
        <div>
          <p className={SECTION_H}>Rumo à platina</p>
          <p className="ff-display m-0 mt-1 text-[30px] leading-none">{got} / {rows.length}</p>
          <p className="m-0 mt-1 text-sm text-[#C2B6D6]">troféus conquistados</p>
        </div>
      </section>
      <p className="m-0 mt-3 text-[13px] leading-relaxed text-[#8F81A8]">Lista oficial do jogo: {rows.length} troféus ({gs} G no Xbox), segundo o <a href={WIKI_FONTE.paginas[1]} target="_blank" rel="noopener noreferrer" className="underline decoration-dotted hover:text-[#F8F9FA]">GTA Wiki</a>. Os ligados ao mapa e às missões avançam sozinhos quando você marca; os outros você marca à mão.</p>
      <div className="mt-3 grid gap-2">
        {rows.map(({ t, done, total, ok }) => {
          const color = TIER_COLOR[t.tier], TIcon = t.tier === 'platina' ? Crown : ok ? Award : Medal;
          const canShow = !!subsDaRegra(t.rule), deMissao = !!missoesDaRegra(t.rule);
          return (
            <div key={t.id} className="rounded-2xl border p-3" style={{ borderColor: ok ? `${color}88` : '#2E1A47', background: ok ? `${color}14` : 'rgba(11,5,18,.4)' }}>
              <div className="flex gap-3">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl" style={{ color, background: `${color}22`, border: `1px solid ${color}66` }}><TIcon size={20} /></span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-x-2">
                    <b className="text-[15px]" title={t.original}>{t.title}</b>
                    <span className="text-[13px] font-semibold" style={{ color }}>{TIER_LABEL[t.tier]}{t.gamerscore ? <span className="font-normal text-[#8F81A8]"> · {t.gamerscore} G</span> : null}</span>
                    {ok && <span className="text-[13px] font-semibold text-[#00F5D4]">✓ Conquistado</span>}
                  </div>
                  <p className="m-0 mt-0.5 text-[13px] leading-snug text-[#C2B6D6]">{t.description}</p>
                  {t.rule.kind !== 'manual' && (
                    <div className="mt-2 flex items-center gap-2">
                      <ProgressBar value={total ? (done / total) * 100 : 0} color={color} height="h-1.5" />
                      <span className="shrink-0 text-[13px] tabular-nums text-[#C2B6D6]">{done}/{total}</span>
                    </div>
                  )}
                  <div className="mt-2 flex gap-2">
                    {t.rule.kind === 'manual' && (
                      <button onClick={() => onToggle(t.id)} aria-pressed={ok} className={SMALL_BTN}>{ok ? <><CircleCheck size={14} className="text-[#00F5D4]" />Conquistado</> : <><CircleIcon size={14} />Marcar como conquistado</>}</button>
                    )}
                    {canShow && !ok && <button onClick={() => onShow(t)} className={SMALL_BTN}><MapPin size={14} />Ver no mapa</button>}
                    {deMissao && !ok && <button onClick={() => onShow(t)} className={SMALL_BTN}><Flag size={14} />{total > 1 ? 'Próxima missão' : 'Ver a missão'}</button>}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}

interface SidebarProps {
  open: boolean; tab: SidebarTab; onTab(t: SidebarTab): void;
  completed: Set<string>; hiddenSubs: Set<SubcategoryId>; region: RegionId | 'todas'; status: StatusFilter; noteIds: Set<string>;
  onRegion(r: RegionId | 'todas'): void; onStatus(s: StatusFilter): void;
  onToggleSub(s: SubcategoryId): void; onToggleGroup(c: CategoryId): void; onSetSubsVisible(ids: SubcategoryId[], visible: boolean): void;
  onToggleDone(id: string): void; onOpenMarker(id: string): void; onClearFound(ids: string[]): void;
  customMarkers: CustomMarker[]; onOpenCustom(id: string): void; onAddCustom(): void;
  manualTrophies: Set<string>; onToggleTrophy(id: string): void; onShowTrophy(t: Trophy): void;
  onHelp(): void;
  activeFilters: number; onClearFilters(): void;
  clustering: boolean; onClustering(v: boolean): void;
  stress: boolean; onStress(v: boolean): void;
  favSubs: Set<SubcategoryId>; onToggleFav(s: SubcategoryId): void; onSolo(ids: SubcategoryId[], label: string): void;
  chapter: number | null; onChapter(n: number | null): void;
  editor: boolean; onEditor(v: boolean): void;
  onAddVeiculo(): void; selectedId: string | null;
}
/** Itens sem local de uma subcategoria: números (abrem a ficha), +1 e −1 para contar rápido. */
/*
 * Tradução de textos que chegaram em inglês das bases abertas. Usa o tradutor
 * embutido do navegador (Translator API, Chrome 138+), que roda no aparelho e
 * não manda o texto para ninguém; sem ele, abre o Google Tradutor numa aba nova.
 */
const MARCA_INGLES = '(texto da fonte, em inglês)';
interface TradutorNavegador { translate(t: string): Promise<string> }
interface TranslatorApi {
  availability(o: { sourceLanguage: string; targetLanguage: string }): Promise<string>;
  create(o: { sourceLanguage: string; targetLanguage: string }): Promise<TradutorNavegador>;
}
const tradutorDoNavegador = () => (globalThis as unknown as { Translator?: TranslatorApi }).Translator;
function TraduzirTexto({ texto }: { texto: string }) {
  const [pt, setPt] = useState<string | null>(null);
  const [estado, setEstado] = useState<'pronto' | 'traduzindo' | 'erro'>('pronto');
  const original = texto.split(MARCA_INGLES).join('').replace(/\s+\./g, '.').trim();
  const google = `https://translate.google.com/?sl=en&tl=pt&op=translate&text=${encodeURIComponent(original.slice(0, 1500))}`;
  const T = tradutorDoNavegador();
  const traduzir = async () => {
    if (!T) return;
    setEstado('traduzindo');
    try {
      const disp = await T.availability({ sourceLanguage: 'en', targetLanguage: 'pt' });
      if (disp === 'unavailable') throw new Error('sem par de idiomas');
      const t = await T.create({ sourceLanguage: 'en', targetLanguage: 'pt' });
      setPt(await t.translate(original)); setEstado('pronto');
    } catch { setEstado('erro'); }
  };
  if (pt) return (
    <div className="mt-2 rounded-xl border border-[#2E1A47] bg-white/[.03] p-3">
      <p className="m-0 text-base leading-relaxed">{pt}</p>
      <p className="m-0 mt-1.5 flex items-center gap-1.5 text-[13px] text-[#8F81A8]"><Languages size={14} />Tradução automática feita pelo seu navegador</p>
    </div>
  );
  return (
    <div className="mt-2 flex flex-wrap items-center gap-2">
      {T && estado !== 'erro'
        ? <button onClick={traduzir} disabled={estado === 'traduzindo'} className={SMALL_BTN}><Languages size={14} />{estado === 'traduzindo' ? 'Traduzindo…' : 'Traduzir para português'}</button>
        : <a href={google} target="_blank" rel="noopener noreferrer" className={SMALL_BTN}><Languages size={14} />Traduzir no Google Tradutor</a>}
      {estado === 'erro' && <span className="text-[13px] text-[#8F81A8]">O tradutor do navegador não está disponível aqui.</span>}
    </div>
  );
}

/** Missões sem local: lista com nome, agrupada por capítulo (principais) ou por quem passa (secundárias). */
function ListaDeMissoes({ pend, cor, completed, onToggle, onOpen, chapter }: { pend: MapMarker[]; cor: string; completed: Set<string>; onToggle(id: string): void; onOpen(id: string): void; chapter: number | null }) {
  const lista = pend.filter(m => chapter === null || m.chapter === undefined || m.chapter === chapter);
  const grupos = new Map<string, MapMarker[]>();
  for (const m of lista) {
    const k = m.chapter !== undefined ? (m.chapter === 0 ? 'Prólogo' : `Capítulo ${m.chapter}${CAPITULOS_WIKI[m.chapter] ? ` · ${CAPITULOS_WIKI[m.chapter]}` : ''}`) : String(m.ficha?.contato ?? 'Outras');
    const l = grupos.get(k); if (l) l.push(m); else grupos.set(k, [m]);
  }
  const feitos = lista.filter(m => completed.has(m.id)).length;
  const [aberto, setAberto] = useState<string | null>(() => [...grupos.entries()].find(([, l]) => l.some(m => !completed.has(m.id)))?.[0] ?? null);
  return (
    <li className="mb-1 mt-1 rounded-lg border border-dashed border-[#3a2758] bg-white/[.02] p-2">
      <p className="m-0 text-[13px] leading-tight text-[#C2B6D6]"><b className="text-[#F8F9FA]">{feitos} de {lista.length}</b> concluídas{chapter !== null ? ` (${CHAPTER_LABEL[chapter]})` : ''} · lista do <a href={WIKI_FONTE.paginas[0]} target="_blank" rel="noopener noreferrer" className="underline decoration-dotted">GTA Wiki</a></p>
      <div className="mt-1.5 flex flex-col gap-1">
        {[...grupos.entries()].map(([g, ms]) => {
          const ok = ms.filter(m => completed.has(m.id)).length, open = aberto === g;
          return (
            <div key={g}>
              <button onClick={() => setAberto(open ? null : g)} aria-expanded={open} className={cx('flex w-full items-center gap-2 rounded-md px-1.5 py-1 text-left text-[13px] font-semibold hover:bg-white/5', FOCUS)}>
                <ChevronRight size={13} className={cx('shrink-0 transition', open && 'rotate-90')} />
                <span className="min-w-0 flex-1 truncate">{g}</span>
                <span className="shrink-0 tabular-nums text-[#8F81A8]" style={ok === ms.length ? { color: cor } : undefined}>{ok}/{ms.length}</span>
              </button>
              {open && (
                <ul className="m-0 list-none p-0 pl-4" aria-label={g}>
                  {ms.map(m => {
                    const d = completed.has(m.id);
                    return (
                      <li key={m.id} className="flex items-center gap-1.5">
                        <button onClick={() => onToggle(m.id)} aria-pressed={d} aria-label={`${d ? 'Desmarcar' : 'Marcar'} ${m.title}`} className={cx('grid h-7 w-7 shrink-0 place-items-center rounded-md', FOCUS)}>
                          {d ? <CircleCheck size={16} style={{ color: cor }} /> : <CircleIcon size={16} className="text-[#8F81A8]" />}
                        </button>
                        <button onClick={() => onOpen(m.id)} className={cx('min-w-0 flex-1 truncate rounded-md py-1 text-left text-[13px] hover:underline', FOCUS, d && 'text-[#8F81A8] line-through')}>
                          {m.title}{m.tags?.includes('opcional') ? <span className="text-[#8F81A8]"> (opcional)</span> : null}
                        </button>
                        {m.chapter !== undefined && m.ficha?.contato ? <span className="max-w-[40%] shrink-0 truncate text-[12px] text-[#8F81A8]">{String(m.ficha.contato)}</span> : null}
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    </li>
  );
}

type PendentesProps = { sub: SubcategoryId; cor: string; completed: Set<string>; onToggle(id: string): void; onOpen(id: string): void; chapter?: number | null };
function PendentesDaSub(p: PendentesProps) {
  const pend = itensDaSub(p.sub).pendentes;
  return pend[0]?.tags?.includes('missao')
    ? <ListaDeMissoes pend={pend} cor={p.cor} completed={p.completed} onToggle={p.onToggle} onOpen={p.onOpen} chapter={p.chapter ?? null} />
    : <PendentesNumerados {...p} />;
}
function PendentesNumerados({ sub, cor, completed, onToggle, onOpen }: PendentesProps) {
  const pend = itensDaSub(sub).pendentes;
  const feitos = pend.filter(m => completed.has(m.id)).length;
  const proximo = pend.find(m => !completed.has(m.id)), ultimo = [...pend].reverse().find(m => completed.has(m.id));
  const [aberto, setAberto] = useState(pend.length <= 60);
  const btn = cx('inline-flex h-8 min-w-8 items-center justify-center gap-0.5 rounded-lg border border-[#2E1A47] px-1.5 text-[13px] font-semibold text-[#F8F9FA] hover:bg-white/10 disabled:opacity-40', FOCUS);
  return (
    <li className="mb-1 mt-1 rounded-lg border border-dashed border-[#3a2758] bg-white/[.02] p-2">
      <div className="flex items-center gap-1.5">
        <span className="min-w-0 flex-1 text-[13px] leading-tight text-[#C2B6D6]"><b className="text-[#F8F9FA]">{pend.length} sem local</b> no mapa ainda · {feitos} marcados{PARA_100[sub] ? <> · <b className="text-[#F8F9FA]">{PARA_100[sub]}</b> bastam para os 100%</> : null}</span>
        <button className={btn} disabled={!ultimo} onClick={() => ultimo && onToggle(ultimo.id)} aria-label="Desmarcar o último achado sem local" title="Desmarcar o último"><Minus size={14} /></button>
        <button className={btn} disabled={!proximo} onClick={() => proximo && onToggle(proximo.id)} aria-label="Marcar mais um achado sem local" title="Marcar mais um achado"><Plus size={14} />1</button>
      </div>
      {aberto ? (
        <div role="list" aria-label="Itens sem local (abrem a ficha)" className="mt-2 grid grid-cols-6 gap-1">
          {pend.map(m => {
            const d = completed.has(m.id), n = m.title.slice(m.title.lastIndexOf('#') + 1);
            return (
              <button key={m.id} role="listitem" onClick={() => onOpen(m.id)} aria-label={`${m.title}${d ? ', encontrado' : ''}`} title={m.title}
                className={cx('h-7 rounded-md border text-[12px] font-semibold tabular-nums transition', FOCUS, d ? 'border-transparent text-[#0B0512]' : 'border-[#2E1A47] text-[#C2B6D6] hover:bg-white/10')}
                style={d ? { background: cor } : undefined}>{n}</button>
            );
          })}
        </div>
      ) : (
        <button onClick={() => setAberto(true)} className={cx('mt-2 w-full rounded-lg border border-[#2E1A47] py-1.5 text-[13px] font-semibold text-[#C2B6D6] hover:bg-white/5', FOCUS)}>Ver os {pend.length} números</button>
      )}
    </li>
  );
}

/** Catálogo de veículos (aba Veículos): busca, classe, novos/retornos e a ficha de cada um. */
function CatalogoVeiculos({ completed, onOpen, editor, onAdd, selectedId }: { completed: Set<string>; onOpen(id: string): void; editor: boolean; onAdd(): void; selectedId: string | null }) {
  const [q, setQ] = useState('');
  const [classe, setClasse] = useState(-1);
  const [estreia, setEstreia] = useState<'todos' | 'novo' | 'retorno'>('todos');
  const [soFaltam, setSoFaltam] = useState(false);
  const nq = norm(q.trim()), campos = fichaCampos('veiculos').filter(c => c.id !== 'classe');
  const preenchidos = (m: MapMarker) => campos.filter(c => temValor(m.ficha?.[c.id])).length;
  const lista = veiculosData.filter(m => (classe < 0 || classeIndex(m.ficha?.classe) === classe) && (estreia === 'todos' || m.estreia === estreia)
    && (!soFaltam || !completed.has(m.id)) && (!nq || (VEIC_INDEX.get(m.id) ?? '').includes(nq)));
  const grupos = CLASSES_VEICULO.map((c, i) => ({ c, i, itens: lista.filter(m => classeIndex(m.ficha?.classe) === i) })).filter(g => g.itens.length);
  const dirigidos = veiculosData.filter(m => completed.has(m.id)).length, total = veiculosData.length;
  const comFicha = veiculosData.filter(m => preenchidos(m) > 0).length;
  const pct = total ? Math.round((dirigidos / total) * 100) : 0;
  const venda = fichaCampos('veiculos').find(c => c.id === 'venda')!, rastreador = fichaCampos('veiculos').find(c => c.id === 'rastreador')!;
  return (
    <div>
      <section className="rounded-2xl border border-[#2E1A47] bg-[#0B0512]/50 p-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className={SECTION_H}>Catálogo de veículos</p>
            <p className="m-0 mt-1 text-sm text-[#C2B6D6]"><b className="text-[#F8F9FA]">{dirigidos} / {total}</b> já dirigidos</p>
          </div>
          <p className="ff-display m-0 text-[34px] leading-none">{pct}%</p>
        </div>
        <div className="mt-3"><ProgressBar value={pct} /></div>
        <p className="m-0 mt-2.5 text-[12px] leading-relaxed text-[#8F81A8]">
          {comFicha} com ficha preenchida. Nomes e classes: <a className="underline underline-offset-2 hover:text-[#F8F9FA]" href={VEICULOS_FONTE.url} target="_blank" rel="noopener">GTA Wiki</a>
          {' '}(<a className="underline underline-offset-2 hover:text-[#F8F9FA]" href={VEICULOS_FONTE.licencaUrl} target="_blank" rel="noopener">{VEICULOS_FONTE.licenca}</a>).
        </p>
      </section>
      <div className="relative mt-3">
        <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#8F81A8]" />
        <input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Buscar veículo (ex.: Banshee, Grotti)" aria-label="Buscar no catálogo de veículos"
          className="h-10 w-full rounded-xl border border-[#2E1A47] bg-[#0B0512]/70 pl-9 pr-3 text-[15px] text-[#F8F9FA] placeholder:text-[#8F81A8] focus:border-[#FF2A85] focus:outline-none" />
      </div>
      <div className="mt-2 grid grid-cols-[minmax(0,1fr)_auto] gap-2">
        <select value={classe} onChange={e => setClasse(Number(e.target.value))} aria-label="Classe" className="h-10 min-w-0 rounded-xl border border-[#2E1A47] bg-[#0B0512]/70 px-2.5 text-sm text-[#F8F9FA] focus:border-[#FF2A85] focus:outline-none">
          <option value={-1}>Todas as classes ({total})</option>
          {CLASSES_VEICULO.map((c, i) => <option key={c} value={i}>{c} ({veiculosData.filter(m => classeIndex(m.ficha?.classe) === i).length})</option>)}
        </select>
        <button aria-pressed={soFaltam} onClick={() => setSoFaltam(v => !v)} title="Esconder os que você já dirigiu"
          className={cx('h-10 rounded-xl border px-3 text-[13px] font-semibold', FOCUS, soFaltam ? 'border-[#FF2A85]/70 bg-[#FF2A85]/15 text-[#F8F9FA]' : 'border-[#2E1A47] text-[#C2B6D6]')}>Faltam</button>
      </div>
      <div role="group" aria-label="Estreia" className="mt-2 grid grid-cols-3 overflow-hidden rounded-xl border border-[#2E1A47]">
        {([['todos', 'Todos'], ['novo', 'Novos no VI'], ['retorno', 'Voltaram']] as const).map(([v, label], k) => (
          <button key={v} aria-pressed={estreia === v} onClick={() => setEstreia(v)}
            className={cx('h-9 text-[13px] font-semibold', FOCUS, k > 0 && 'border-l border-[#2E1A47]', estreia === v ? 'bg-[#FF2A85]/[.18] text-[#F8F9FA]' : 'text-[#C2B6D6] hover:bg-white/5')}>{label}</button>
        ))}
      </div>
      {editor && <button onClick={onAdd} className={cx(SMALL_BTN, 'mt-2.5 w-full justify-center')}><Plus size={14} />Adicionar veículo que falta</button>}
      {grupos.length === 0 && <p className="m-0 mt-5 text-center text-sm text-[#8F81A8]">Nenhum veículo com esses filtros.</p>}
      {grupos.map(g => (
        <section key={g.c} className="mt-4">
          <h3 className={cx(SECTION_H, 'mb-1.5 flex items-center justify-between')}>{g.c}<span className="text-[12px] font-normal normal-case tracking-normal text-[#8F81A8]">{g.itens.length}</span></h3>
          <ul className="m-0 grid list-none gap-1 p-0">
            {g.itens.map(m => {
              const done = completed.has(m.id), foto = m.midia?.[0], SubIcon = SUB[m.subcategory].icon, n = preenchidos(m);
              const v = m.ficha?.venda, r = m.ficha?.rastreador, rc = typeof r === 'string' ? tomDe(rastreador, r) : undefined;
              return (
                <li key={m.id}>
                  <button onClick={() => onOpen(m.id)} aria-current={selectedId === m.id || undefined}
                    className={cx('grid w-full grid-cols-[48px_minmax(0,1fr)_auto] items-center gap-2.5 rounded-xl border px-2 py-1.5 text-left transition', FOCUS,
                      selectedId === m.id ? 'border-[#FF2A85]/70 bg-[#FF2A85]/10' : 'border-transparent hover:border-[#2E1A47] hover:bg-white/[.04]')}>
                    <span className="grid h-8 w-12 place-items-center overflow-hidden rounded-md bg-[#22D3EE]/10 text-[#22D3EE]">
                      {foto ? <Foto m={foto} alt="" className="h-full w-full object-cover" /> : <SubIcon size={17} />}
                    </span>
                    <span className="min-w-0">
                      <span className={cx('block truncate text-[14px] font-semibold', done && 'text-[#8F81A8] line-through decoration-[#8F81A8]/60')}>{m.title}</span>
                      <span className="flex items-center gap-1.5 truncate text-[12px] text-[#8F81A8]">
                        {m.estreia === 'novo' ? <span className="text-[#FF7EB6]">Novo</span> : <span>Volta</span>}
                        {typeof v === 'number' && <span className="tabular-nums text-[#C2B6D6]">· {fichaTexto(venda, v)}</span>}
                        {rc && <span className="inline-flex items-center gap-1" style={{ color: rc }}>· <span className="h-1.5 w-1.5 rounded-full" style={{ background: rc }} />{String(r)}</span>}
                        {!v && !rc && <span>· ficha {n}/{campos.length}</span>}
                      </span>
                    </span>
                    {done ? <CircleCheck size={17} className="text-[#00F5D4]" aria-label="Já dirigi" /> : <ChevronRight size={16} className="text-[#8F81A8]" />}
                  </button>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
function SwitchRow({ checked, onChange, icon: SIcon, label, hint }: { checked: boolean; onChange(v: boolean): void; icon: Icon; label: string; hint: string }) {
  return (
    <label className="relative flex cursor-pointer items-start gap-3 rounded-xl px-1 py-2">
      <input type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)} className="peer sr-only" />
      <span className="relative mt-0.5 h-6 w-[42px] shrink-0 rounded-full bg-white/15 transition peer-checked:bg-[#FF2A85] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#00F5D4] after:absolute after:left-[3px] after:top-[3px] after:h-[18px] after:w-[18px] after:rounded-full after:bg-[#F8F9FA] after:transition-transform after:content-[''] peer-checked:after:translate-x-[18px]" />
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5 text-sm font-semibold"><SIcon size={15} className="shrink-0 text-[#00F5D4]" />{label}</span>
        <span className="mt-0.5 block text-[13px] leading-snug text-[#8F81A8]">{hint}</span>
      </span>
    </label>
  );
}
function Sidebar(p: SidebarProps) {
  const { open, tab, completed, hiddenSubs, region, status } = p;
  const [expanded, setExpanded] = useState<Set<CategoryId>>(() => new Set(['lugares']));
  const [expandedSubs, setExpandedSubs] = useState<Set<SubcategoryId>>(() => new Set());
  const [armed, setArmed] = useState(false);
  const [vistaVeic, setVistaVeic] = useState<'catalogo' | 'mapa'>('catalogo');
  useEffect(() => { if (!armed) return; const t = setTimeout(() => setArmed(false), 4000); return () => clearTimeout(t); }, [armed]);
  useEffect(() => { const s = TAB_SCOPE[tab]; if (s) setExpanded(new Set(s)); setArmed(false); }, [tab]);

  const scope = TAB_SCOPE[tab];
  const scoped = markersData.filter(m => !scope || scope.includes(m.category));
  const { done, total, pct } = progressoDe(CATEGORIES.filter(c => !scope || scope.includes(c.id)).flatMap(c => c.subs.map(s => s.id)), completed);
  const inRegion = scoped.filter(m => region === 'todas' || m.region === region);
  const statusCount: Record<StatusFilter, number> = {
    todos: inRegion.length, achados: inRegion.filter(m => completed.has(m.id)).length, faltam: inRegion.filter(m => !completed.has(m.id)).length,
  };
  const passStatus = (m: MapMarker) => status === 'todos' || (status === 'achados') === completed.has(m.id);
  const passChapter = (m: MapMarker) => p.chapter === null || m.category !== 'historia' || m.chapter === p.chapter;
  /** true quando só estas subcategorias estão visíveis (filtro "solo" ativo) */
  const isSolo = (ids: SubcategoryId[]) => { const set = new Set(ids); return ALL_SUBS.every(s => hiddenSubs.has(s) !== set.has(s)); };
  const favList = ALL_SUBS.filter(s => p.favSubs.has(s));
  const foundInScope = scoped.filter(m => completed.has(m.id)).map(m => m.id);
  const categories = CATEGORIES.filter(c => !scope || scope.includes(c.id));
  const scopedSubs = categories.flatMap(c => c.subs.map(s => s.id));
  const toggleSet = <T,>(set: Set<T>, v: T) => { const n = new Set(set); if (n.has(v)) n.delete(v); else n.add(v); return n; };

  return (
    <aside aria-label="Painel de controle e filtros" aria-hidden={!open} inert={!open}
      className={cx('absolute bottom-0 left-0 top-0 z-30 flex w-[min(86vw,340px)] flex-col border-r border-[#2E1A47] bg-[#1A0E29]/90 backdrop-blur-md transition-transform duration-300 ease-out', open ? 'translate-x-0' : '-translate-x-[105%]')}>
      <div className="border-b border-[#2E1A47] px-3.5 pb-3 pt-3.5">
        <div role="tablist" aria-label="Partes do mapa" className="grid grid-cols-4 gap-1 rounded-2xl border border-[#2E1A47] bg-[#0B0512]/50 p-1">
          {TABS.map(t => (
            <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => p.onTab(t.id)}
              className={cx('min-h-10 rounded-xl px-1 py-1.5 text-[13px] font-semibold leading-tight transition', FOCUS,
                tab === t.id ? 'sunset-bg text-white shadow-[0_4px_14px_rgba(255,42,133,.35)]' : 'text-[#C2B6D6] hover:bg-white/5 hover:text-[#F8F9FA]')}>
              {t.label}
            </button>
          ))}
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button aria-pressed={status === 'faltam'} onClick={() => p.onStatus(status === 'faltam' ? 'todos' : 'faltam')}
            className={cx('inline-flex h-10 items-center justify-center gap-2 rounded-xl border text-[13px] font-semibold transition', FOCUS,
              status === 'faltam' ? 'border-[#FF2A85]/70 bg-[#FF2A85]/15 text-[#F8F9FA]' : 'border-[#2E1A47] bg-white/[.04] text-[#F8F9FA] hover:bg-white/10')}>
            {status === 'faltam' ? <EyeOff size={16} className="text-[#FF2A85]" /> : <Eye size={16} />}Ocultar concluídos
          </button>
          <button disabled={p.activeFilters === 0} onClick={p.onClearFilters}
            className={cx('inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-[#2E1A47] bg-white/[.04] text-[13px] font-semibold text-[#F8F9FA] transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40', FOCUS)}>
            <FilterX size={16} className="text-[#00F5D4]" />Limpar filtros
            {p.activeFilters > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-[#00F5D4] px-1 text-[13px] leading-none text-[#0B0512]">{p.activeFilters}</span>}
          </button>
        </div>
        <TipBubble />
      </div>

      <div className="thin-scroll flex-1 overflow-y-auto px-3.5 pb-5 pt-4">
        {tab === 'veiculos' && (
          <div role="group" aria-label="Como ver os veículos" className="mb-3 grid grid-cols-2 overflow-hidden rounded-xl border border-[#2E1A47]">
            {([['catalogo', `Catálogo · ${veiculosData.length}`], ['mapa', 'No mapa']] as const).map(([v, label], k) => (
              <button key={v} aria-pressed={vistaVeic === v} onClick={() => setVistaVeic(v)}
                className={cx('h-10 text-[13px] font-semibold', FOCUS, k > 0 && 'border-l border-[#2E1A47]', vistaVeic === v ? 'sunset-bg text-white' : 'text-[#C2B6D6] hover:bg-white/5')}>{label}</button>
            ))}
          </div>
        )}
        {tab === 'platina' ? (
          <PlatinaPanel completed={completed} manual={p.manualTrophies} onToggle={p.onToggleTrophy} onShow={p.onShowTrophy} />
        ) : tab === 'veiculos' && vistaVeic === 'catalogo' ? (
          <CatalogoVeiculos completed={completed} onOpen={p.onOpenMarker} editor={p.editor} onAdd={p.onAddVeiculo} selectedId={p.selectedId} />
        ) : (
          <>
            {/* progresso do escopo */}
            <section className="rounded-2xl border border-[#2E1A47] bg-[#0B0512]/50 p-4">
              <div className="flex items-end justify-between gap-3">
                <div>
                  <p className={SECTION_H}>{tab === 'leonida' ? 'Progresso geral' : `Progresso · ${TABS.find(t => t.id === tab)!.label}`}</p>
                  <p className="m-0 mt-1 text-sm text-[#C2B6D6]"><b className="text-[#F8F9FA]">{done} / {total}</b> Concluídos</p>
                </div>
                <p className="ff-display m-0 text-[34px] leading-none">{pct}%</p>
              </div>
              <div className="mt-3"><ProgressBar value={pct} /></div>
              <div className="mt-3 flex justify-end">
                <button disabled={foundInScope.length === 0} onClick={() => { if (!armed) { setArmed(true); return; } setArmed(false); p.onClearFound(foundInScope); }}
                  className={cx('inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-[13px] font-semibold transition disabled:cursor-not-allowed disabled:opacity-40', FOCUS,
                    armed ? 'bg-[#FF2A85] text-white' : 'border border-[#FF2A85]/40 text-[#FF7EB6] hover:bg-[#FF2A85]/10')}>
                  <Trash2 size={14} />{armed ? `Confirmar: limpar ${foundInScope.length}` : 'Limpar achados'}
                </button>
              </div>
            </section>

            {/* quais pontos mostrar */}
            <div role="group" aria-label="Quais pontos mostrar" className="mt-4 grid grid-cols-3 overflow-hidden rounded-xl border border-[#2E1A47]">
              {([['todos', 'Todos'], ['achados', 'Só achados'], ['faltam', 'Faltam']] as [StatusFilter, string][]).map(([s, label], i) => (
                <button key={s} aria-pressed={status === s} onClick={() => p.onStatus(s)}
                  className={cx('flex h-10 items-center justify-center gap-1.5 text-[13px] font-semibold transition', FOCUS, i > 0 && 'border-l border-[#2E1A47]',
                    status === s ? 'bg-[#FF2A85]/[.18] text-[#F8F9FA]' : 'text-[#C2B6D6] hover:bg-white/5')}>
                  {label}<span className={cx('tabular-nums', status === s ? 'text-[#FF2A85]' : 'text-[#8F81A8]')}>{statusCount[s]}</span>
                </button>
              ))}
            </div>

            {/* regiões */}
            <section className="mt-5">
              <h2 className={cx(SECTION_H, 'mb-2.5')}>Regiões de Leonida</h2>
              <div className="flex flex-wrap gap-1.5">
                {([{ id: 'todas', label: 'Todas' }, ...REGIONS] as { id: RegionId | 'todas'; label: string }[]).map(r => {
                  const on = region === r.id, n = scoped.filter(m => r.id === 'todas' || m.region === r.id).length;
                  return (
                    <button key={r.id} aria-pressed={on} onClick={() => p.onRegion(r.id)}
                      className={cx('inline-flex h-9 items-center gap-1.5 rounded-full border px-3 text-sm font-medium transition', FOCUS,
                        on ? 'border-[#FF2A85]/70 bg-[#FF2A85]/15 text-[#F8F9FA]' : 'border-[#2E1A47] bg-white/[.03] text-[#C2B6D6] hover:text-[#F8F9FA]')}>
                      {r.label}<span className={cx('text-[13px]', on ? 'text-[#FF2A85]' : 'text-[#8F81A8]')}>{n}</span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* destaques e atalhos (só na aba Leonida) */}
            {tab === 'leonida' && (
              <section className="mt-5">
                <h2 className={cx(SECTION_H, 'mb-2.5')}>Destaques</h2>
                <div className="grid grid-cols-2 gap-1.5">
                  {HIGHLIGHTS.map(h => {
                    const ms = markersData.filter(m => h.subs.includes(m.subcategory)), on = isSolo(h.subs), HIcon = h.icon;
                    return (
                      <button key={h.id} aria-pressed={on} onClick={() => (on ? p.onSetSubsVisible(ALL_SUBS, true) : p.onSolo(h.subs, h.label))}
                        className={cx('flex min-h-11 items-center gap-2 rounded-xl border px-2.5 py-1.5 text-left text-[13px] font-semibold leading-tight transition', FOCUS,
                          on ? 'text-[#F8F9FA]' : 'border-[#2E1A47] bg-white/[.03] text-[#C2B6D6] hover:text-[#F8F9FA]')}
                        style={on ? { borderColor: `${h.color}aa`, background: `${h.color}1c` } : undefined}>
                        <HIcon size={16} className="shrink-0" style={{ color: h.color }} />
                        <span className="min-w-0 flex-1">{h.label}</span>
                        <span className="tabular-nums text-[#8F81A8]">{ms.length}</span>
                      </button>
                    );
                  })}
                </div>
                <div className="mb-2 mt-4 flex items-center justify-between gap-2">
                  <h2 className={SECTION_H}>Meus atalhos</h2>
                  {favList.length > 1 && <button onClick={() => p.onSolo(favList, 'Meus atalhos')} className={SMALL_BTN}><Star size={13} />Ver todos</button>}
                </div>
                {favList.length === 0 ? (
                  <p className="m-0 rounded-xl border border-dashed border-[#2E1A47] p-3 text-[13px] leading-relaxed text-[#C2B6D6]">
                    Toque na estrela ao lado de qualquer subcategoria para criar um atalho aqui.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-1.5">
                    {favList.map(sid => {
                      const s = SUB[sid], c = CATEGORY[s.category], on = isSolo([sid]), SIcon = s.icon;
                      return (
                        <span key={sid} className={cx('inline-flex h-9 items-center rounded-full border pl-1 text-[13px] font-semibold', on ? 'text-[#F8F9FA]' : 'border-[#2E1A47] text-[#C2B6D6]')}
                          style={on ? { borderColor: `${c.color}aa`, background: `${c.color}1c` } : undefined}>
                          <button aria-pressed={on} onClick={() => (on ? p.onSetSubsVisible(ALL_SUBS, true) : p.onSolo([sid], s.label))}
                            className={cx('inline-flex h-8 items-center gap-1.5 rounded-full px-2 hover:text-[#F8F9FA]', FOCUS)}>
                            <SIcon size={14} style={{ color: c.color }} />{s.label}
                          </button>
                          <button onClick={() => p.onToggleFav(sid)} aria-label={`Remover atalho ${s.label}`} className={cx('grid h-8 w-7 place-items-center rounded-full text-[#8F81A8] hover:text-[#F8F9FA]', FOCUS)}><X size={13} /></button>
                        </span>
                      );
                    })}
                  </div>
                )}
              </section>
            )}

            {/* categorias, agrupadas por seção */}
            <section className="mt-5">
              <div className="mb-2.5 flex items-center justify-between gap-2">
                <h2 className={SECTION_H}>Categorias</h2>
                <span className="flex gap-1.5">
                  <button onClick={() => p.onSetSubsVisible(scopedSubs, true)} className={SMALL_BTN} title="Mostrar tudo">Tudo</button>
                  <button onClick={() => p.onSetSubsVisible(scopedSubs, false)} className={SMALL_BTN} title="Esconder tudo">Nada</button>
                </span>
              </div>
              {SECTIONS.map(sec => {
                const cs = categories.filter(c => c.section === sec.id);
                if (!cs.length) return null;
                const secProg = progressoDe(cs.flatMap(c => c.subs.map(s => s.id)), completed), SecIcon = sec.icon;
                return (
                  <div key={sec.id} className="mb-3">
                    {categories.length > 3 && (
                      <p className="m-0 mb-1.5 mt-1 flex items-center gap-2 px-1 text-[12px] font-bold uppercase tracking-[.08em] text-[#8F81A8]">
                        <SecIcon size={13} className="shrink-0" /><span className="min-w-0 flex-1">{sec.label}</span>
                        <span className="tabular-nums">{secProg.done}/{secProg.total}</span>
                      </p>
                    )}
                    <div className="flex flex-col gap-2">
                      {cs.map(c => {
                        const ms = markersData.filter(m => m.category === c.id), cProg = progressoDe(c.subs.map(s => s.id), completed), cDone = cProg.done;
                        const groupOn = c.subs.some(s => !hiddenSubs.has(s.id)), isOpen = expanded.has(c.id), CIcon = c.icon;
                        const catSubs = c.subs.map(s => s.id), focused = isSolo(catSubs);
                        const chapterCounts = c.id === 'historia' ? CHAPTERS.map(ch => ({ ...ch, n2: [...ms, ...pendentesData.filter(m => m.category === 'historia')].filter(m => m.chapter === ch.n).length })).filter(ch => ch.n2 > 0) : [];
                        return (
                          <div key={c.id} className="rounded-2xl border border-[#2E1A47] bg-[#0B0512]/40 p-2">
                            <div className="flex items-center gap-1.5">
                              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl" style={{ color: c.color, background: `${c.color}22`, border: `1px solid ${c.color}66` }}><CIcon size={18} /></span>
                              <button aria-expanded={isOpen} onClick={() => setExpanded(prev => toggleSet(prev, c.id))}
                                className={cx('flex h-10 min-w-0 flex-1 items-center gap-2 rounded-lg px-1 text-left text-[15px] font-semibold', FOCUS, !groupOn && 'text-[#8F81A8]')}>
                                <span className="min-w-0 flex-1 leading-tight">{c.label}</span>
                                <span className="text-[13px] font-medium tabular-nums text-[#C2B6D6]">{cProg.total || !ms.length ? `${cDone}/${cProg.total}` : ms.length}</span>
                                <ChevronDown size={16} className={cx('shrink-0 text-[#8F81A8] transition-transform', isOpen && 'rotate-180')} />
                              </button>
                              <button aria-pressed={focused} title={focused ? 'Mostrar todas as categorias' : 'Mostrar só esta categoria'} aria-label={focused ? 'Mostrar todas as categorias' : `Mostrar só ${c.label}`}
                                onClick={() => (focused ? p.onSetSubsVisible(scopedSubs, true) : p.onSolo(catSubs, c.label))}
                                className={cx('grid h-8 w-8 shrink-0 place-items-center rounded-lg transition', FOCUS, focused ? 'bg-white/10' : 'text-[#8F81A8] hover:bg-white/10 hover:text-[#F8F9FA]')}
                                style={focused ? { color: c.color } : undefined}>
                                <Focus size={16} />
                              </button>
                              <button role="switch" aria-checked={groupOn} title="Marcar/Desmarcar grupo" aria-label={`Marcar ou desmarcar o grupo ${c.label}`} onClick={() => p.onToggleGroup(c.id)}
                                className={cx('relative h-6 w-10 shrink-0 rounded-full transition', FOCUS, !groupOn && 'bg-white/15')} style={groupOn ? { background: c.color } : undefined}>
                                <span className={cx('absolute top-[3px] h-[18px] w-[18px] rounded-full bg-[#F8F9FA] shadow transition-[left]', groupOn ? 'left-[19px]' : 'left-[3px]')} />
                              </button>
                            </div>
                            <div className="mx-1 mt-2 h-[3px] overflow-hidden rounded-full bg-white/[.07]"><div className="h-full rounded-full transition-[width] duration-500" style={{ width: `${cProg.pct}%`, background: c.color }} /></div>
                            {isOpen && chapterCounts.length > 0 && (
                              <div role="group" aria-label="Filtrar por capítulo" className="mx-1 mt-2.5 flex flex-wrap gap-1">
                                {[{ n: -1, label: 'Todos', n2: ms.length }, ...chapterCounts].map(ch => {
                                  const on = ch.n === -1 ? p.chapter === null : p.chapter === ch.n;
                                  return (
                                    <button key={ch.n} aria-pressed={on} onClick={() => p.onChapter(ch.n === -1 || on ? null : ch.n)}
                                      className={cx('h-8 rounded-full border px-2.5 text-[13px] font-semibold transition', FOCUS,
                                        on ? 'text-[#F8F9FA]' : 'border-[#2E1A47] text-[#C2B6D6] hover:text-[#F8F9FA]')}
                                      style={on ? { borderColor: `${c.color}aa`, background: `${c.color}22` } : undefined}>
                                      {ch.label} <span className="tabular-nums text-[#8F81A8]">{ch.n2}</span>
                                    </button>
                                  );
                                })}
                              </div>
                            )}
                            {isOpen && (
                              <ul className="m-0 mt-1.5 list-none p-0">
                                {c.subs.map(s => {
                                  const sm = ms.filter(m => m.subcategory === s.id), it = itensDaSub(s.id), sd = Math.min(it.total, it.lista.filter(m => completed.has(m.id)).length);
                                  const on = !hiddenSubs.has(s.id), subOpen = expandedSubs.has(s.id), SIcon = s.icon, fav = p.favSubs.has(s.id);
                                  const items = sm.filter(m => (region === 'todas' || m.region === region) && passStatus(m) && passChapter(m));
                                  return (
                                    <li key={s.id}>
                                      <div className="flex items-center gap-0.5">
                                        <button aria-pressed={on} onClick={() => p.onToggleSub(s.id)}
                                          className={cx('flex min-h-[38px] min-w-0 flex-1 items-center gap-2.5 rounded-lg px-2 py-1.5 text-left text-sm transition hover:bg-white/5', FOCUS, on ? 'text-[#F8F9FA]' : 'text-[#8F81A8]')}>
                                          <span className="grid h-[18px] w-[18px] shrink-0 place-items-center rounded-[5px] border-[1.5px]"
                                            style={on ? { background: c.color, borderColor: c.color, color: '#0B0512' } : { borderColor: '#4a3866' }}>{on && <Check size={12} />}</span>
                                          <SIcon size={15} style={{ color: on ? c.color : undefined }} className="shrink-0" />
                                          <span className="min-w-0 flex-1">{s.label}</span>
                                          <span className={cx('text-[13px] tabular-nums', sm.length || it.total ? 'text-[#C2B6D6]' : 'text-[#5d4d78]')} title={it.total || !sm.length ? (it.pendentes.length ? `${it.pendentes.length} ainda sem local no mapa` : undefined) : 'Pontos de consulta: não contam para os 100%'}>{it.total || !sm.length ? `${sd}/${it.total}` : sm.length}</span>
                                        </button>
                                        <button aria-pressed={fav} aria-label={fav ? `Remover ${s.label} dos atalhos` : `Adicionar ${s.label} aos atalhos`} title={fav ? 'Remover dos atalhos' : 'Adicionar aos atalhos'}
                                          onClick={() => p.onToggleFav(s.id)}
                                          className={cx('grid h-8 w-7 shrink-0 place-items-center rounded-lg hover:bg-white/10', FOCUS, fav ? 'text-[#FFD166]' : 'text-[#5d4d78] hover:text-[#C2B6D6]')}>
                                          <Star size={14} fill={fav ? 'currentColor' : 'none'} />
                                        </button>
                                        <button aria-expanded={subOpen} aria-label={`${subOpen ? 'Esconder' : 'Ver'} itens de ${s.label}`} onClick={() => setExpandedSubs(prev => toggleSet(prev, s.id))}
                                          className={cx('grid h-8 w-7 shrink-0 place-items-center rounded-lg text-[#8F81A8] hover:bg-white/10 hover:text-[#F8F9FA]', FOCUS)}>
                                          <ChevronRight size={15} className={cx('transition-transform', subOpen && 'rotate-90')} />
                                        </button>
                                      </div>
                                      {subOpen && (
                                        <ul className="m-0 mb-1 ml-[22px] list-none border-l border-[#2E1A47] p-0 pl-1.5">
                                          {items.length === 0 && !it.pendentes.length && <li className="px-2 py-1.5 text-[13px] text-[#8F81A8]">{sm.length ? 'Nada aqui com os filtros atuais.' : 'Ainda sem pontos cadastrados.'}</li>}
                                          {items.map(m => {
                                            const d = completed.has(m.id);
                                            const extra = [m.chapter !== undefined ? CHAPTER_LABEL[m.chapter] : '', m.collection ?? '', p.noteIds.has(m.id) ? 'com nota' : ''].filter(Boolean).join(' · ');
                                            return (
                                              <li key={m.id} className="flex items-center gap-0.5">
                                                <button role="checkbox" aria-checked={d} aria-label={`Achado: ${m.title}`} onClick={() => p.onToggleDone(m.id)}
                                                  className={cx('grid h-8 w-8 shrink-0 place-items-center rounded-full transition hover:bg-white/10', FOCUS)} style={{ color: d ? '#00F5D4' : c.color }}>
                                                  {d ? <CircleCheck size={18} /> : <CircleIcon size={18} />}
                                                </button>
                                                <button onClick={() => p.onOpenMarker(m.id)} className={cx('min-w-0 flex-1 rounded-lg px-1.5 py-1 text-left hover:bg-white/5', FOCUS)}>
                                                  <span className={cx('block truncate text-sm', d && 'text-[#8F81A8] line-through')}>{m.title}</span>
                                                  <span className="block truncate text-[13px] text-[#8F81A8]">{REGION[m.region].label}{extra ? ' · ' + extra : ''}</span>
                                                </button>
                                              </li>
                                            );
                                          })}
                                          {it.pendentes.length > 0 && <PendentesDaSub sub={s.id} cor={c.color} completed={completed} onToggle={p.onToggleDone} onOpen={p.onOpenMarker} chapter={p.chapter} />}
                                        </ul>
                                      )}
                                    </li>
                                  );
                                })}
                              </ul>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </section>

            {/* marcadores pessoais */}
            {tab === 'leonida' && (
              <section className="mt-5">
                <div className="mb-2.5 flex items-center justify-between gap-2">
                  <h2 className={SECTION_H}>Meus marcadores</h2>
                  <button onClick={p.onAddCustom} className={SMALL_BTN}><MapPinPlus size={14} />Novo</button>
                </div>
                {p.customMarkers.length === 0 ? (
                  <p className="m-0 rounded-xl border border-dashed border-[#2E1A47] p-3 text-[13px] leading-relaxed text-[#C2B6D6]">Crie pins só seus, com nome, cor e nota. Toque em “Novo” e depois no ponto do mapa.</p>
                ) : (
                  <ul className="m-0 grid list-none gap-1 p-0">
                    {p.customMarkers.map(c => (
                      <li key={c.id}>
                        <button onClick={() => p.onOpenCustom(c.id)} className={cx('flex w-full items-center gap-2.5 rounded-xl px-2 py-1.5 text-left hover:bg-white/5', FOCUS)}>
                          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg" style={{ background: c.color, color: '#0B0512' }}><Star size={14} /></span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-medium">{c.title}</span>
                            {c.note && <span className="block truncate text-[13px] text-[#8F81A8]">{c.note}</span>}
                          </span>
                          <span className="shrink-0 text-[13px] tabular-nums text-[#8F81A8]">[{c.coordinates[0]}, {c.coordinates[1]}]</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            )}
          </>
        )}

        <section className="mt-6 rounded-2xl border border-[#2E1A47] bg-[#0B0512]/40 px-3 py-2">
          <h2 className={cx(SECTION_H, 'mb-1 mt-1.5')}>Ferramentas</h2>
          <SwitchRow checked={p.clustering} onChange={p.onClustering} icon={Boxes} label="Agrupar pins próximos" hint="Junta pins vizinhos em um círculo com número quando o mapa está afastado." />
          <SwitchRow checked={p.stress} onChange={p.onStress} icon={Activity} label={`Teste de carga (+${STRESS_COUNT} pins)`} hint="Pins sintéticos para conferir a fluidez. Não entram na contagem nem no save." />
          <SwitchRow checked={p.editor} onChange={p.onEditor} icon={PencilLine} label="Modo editor" hint="Crie, mova e edite marcações, troque a imagem do mapa e exporte os dados em JSON." />
        </section>
        <div className="mt-5 border-t border-[#2E1A47] pt-4">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <button onClick={p.onHelp} className={cx('inline-flex items-center gap-2 rounded-lg text-sm font-semibold text-[#F8F9FA] hover:text-[#00F5D4]', FOCUS)}><CircleHelp size={17} />Dúvidas e atalhos</button>
            <a href="guia/" className={cx('inline-flex items-center gap-2 rounded-lg text-sm font-semibold text-[#F8F9FA] hover:text-[#00F5D4]', FOCUS)}><ListChecks size={17} />Guia em listas</a>
          </div>
          <p className="m-0 mt-3 text-[13px] leading-relaxed text-[#8F81A8]">
            {DATASET_SOURCE === 'editor' ? 'Mostrando a sua cópia de trabalho do modo editor. ' : markersData.every(m => m.status === 'exemplo') ? 'Marcações e troféus de demonstração, não verificados no jogo. ' : ''}Mapa oficial de Leonida © Rockstar Games. Mapa detalhado e prédios: gtadb.org e colaboradores (CC BY 4.0).{FONTES.filter(f => f.id !== 'gtadb').map(f => ` Pontos: ${f.credito}.`).join('')} Veículos, missões e troféus: GTA Wiki (CC BY-NC-SA 3.0). Os pontos vêm de bases abertas, atualizadas sozinhas, e cada um mostra de onde veio. Gratuito, sem cadastro obrigatório. Projeto de fã, sem afiliação com a Rockstar Games.
          </p>
        </div>
      </div>
    </aside>
  );
}

/* ---------- 7.5b Galeria, tela cheia e ficha do pin ---------- */
const TOM_COR: Record<FichaTom, string> = { ok: '#00F5D4', alerta: '#FFD166', perigo: '#FF4D6D', raro: '#B15CFF', info: '#4CC9F0' };
const tomDe = (c: FichaCampo, v: string) => { const i = c.opcoes?.indexOf(v) ?? -1; return i >= 0 && c.tons?.[i] ? TOM_COR[c.tons[i]] : undefined; };

function Foto({ m, alt, className }: { m: Midia; alt: string; className?: string }) {
  const [erro, setErro] = useState(false);
  useEffect(() => setErro(false), [m.src]);
  if (erro) return <span className={cx('grid place-items-center bg-[#0B0512] text-sm text-[#8F81A8]', className)}><ImageIcon size={22} className="mb-1" />Imagem indisponível</span>;
  return <img src={imgSrc(m.src)} alt={alt} loading="lazy" decoding="async" draggable={false} onError={() => setErro(true)} className={className} />;
}

/** Galeria do pin: capa grande, setas, miniaturas e botão de tela cheia. */
function Galeria({ midia, titulo, cor, onAmpliar }: { midia: Midia[]; titulo: string; cor: string; onAmpliar(i: number): void }) {
  const [i, setI] = useState(0);
  useEffect(() => setI(0), [midia]);
  const n = midia.length, cur = midia[Math.min(i, n - 1)];
  const go = (d: number) => setI(v => (v + d + n) % n);
  const sw = useRef<{ x: number; moved: boolean } | null>(null); // arrastar para os lados troca a foto
  const NAV = 'absolute top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-black/55 text-white backdrop-blur-sm transition hover:bg-black/75 ' + FOCUS;
  return (
    <div>
      <figure className="group relative m-0 aspect-[16/9] touch-pan-y overflow-hidden rounded-2xl border border-[#2E1A47] bg-[#0B0512]" style={{ boxShadow: `0 0 0 1px ${cor}22` }}
        onPointerDown={e => { sw.current = { x: e.clientX, moved: false }; }}
        onPointerUp={e => { const s0 = sw.current; if (!s0) return; const dx = e.clientX - s0.x; if (n > 1 && Math.abs(dx) > 40) { s0.moved = true; go(dx < 0 ? 1 : -1); } }}>
        <button className={cx('absolute inset-0 h-full w-full cursor-zoom-in', FOCUS)} onClick={() => { if (sw.current?.moved) { sw.current = null; return; } onAmpliar(i); }} aria-label={`Ampliar foto ${i + 1} de ${n}`}>
          <Foto m={cur} alt={cur.legenda || titulo} className="h-full w-full object-cover" />
        </button>
        {n > 1 && <>
          <button className={cx(NAV, 'left-2')} onClick={() => go(-1)} aria-label="Foto anterior"><ChevronLeft size={20} /></button>
          <button className={cx(NAV, 'right-2')} onClick={() => go(1)} aria-label="Próxima foto"><ChevronRight size={20} /></button>
        </>}
        <span className="pointer-events-none absolute right-2 top-2 inline-flex items-center gap-1.5 rounded-full bg-black/60 px-2.5 py-1 text-[12px] font-semibold text-white">
          <Maximize2 size={12} />{n > 1 ? `${i + 1}/${n}` : 'Ampliar'}
        </span>
        {(cur.legenda || cur.credito) && (
          <figcaption className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 bg-gradient-to-t from-black/80 to-transparent px-3 pb-2 pt-8 text-[13px] text-white">
            <span className="min-w-0 truncate font-medium">{cur.legenda}</span>
            {cur.credito && <span className="shrink-0 text-[11px] text-white/70">Foto: {cur.credito}</span>}
          </figcaption>
        )}
      </figure>
      {n > 1 && (
        <div className="thin-scroll mt-2 flex gap-1.5 overflow-x-auto pb-1" role="tablist" aria-label="Fotos">
          {midia.map((f, k) => (
            <button key={f.src + k} role="tab" aria-selected={k === i} onClick={() => setI(k)} aria-label={`Foto ${k + 1}${f.legenda ? ': ' + f.legenda : ''}`}
              className={cx('h-12 w-[72px] shrink-0 overflow-hidden rounded-lg border-2 transition', FOCUS, k === i ? 'opacity-100' : 'border-transparent opacity-60 hover:opacity-100')}
              style={k === i ? { borderColor: cor } : undefined}>
              <Foto m={f} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/** Foto em tela cheia, com setas e teclado (← → Esc). */
function TelaCheia({ midia, inicio, titulo, onClose }: { midia: Midia[]; inicio: number; titulo: string; onClose(): void }) {
  const [i, setI] = useState(inicio), n = midia.length, cur = midia[i];
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => { closeRef.current?.focus(); }, []);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.stopImmediatePropagation(); onClose(); }
      else if (e.key === 'ArrowRight') setI(v => (v + 1) % n);
      else if (e.key === 'ArrowLeft') setI(v => (v - 1 + n) % n);
    };
    window.addEventListener('keydown', k, true);
    return () => window.removeEventListener('keydown', k, true);
  }, [n, onClose]);
  const NAV = 'grid h-12 w-12 shrink-0 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white/20 ' + FOCUS;
  return (
    <div role="dialog" aria-modal="true" aria-label={`Fotos: ${titulo}`} className="fixed inset-0 z-[70] flex flex-col bg-[#05020A]/95"
      onPointerDown={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="flex items-center justify-between gap-3 px-4 py-3 text-white">
        <p className="m-0 min-w-0 truncate font-semibold">{titulo}{n > 1 && <span className="ml-2 text-white/60 tabular-nums">{i + 1}/{n}</span>}</p>
        <button ref={closeRef} className={ICON_BTN} onClick={onClose} aria-label="Fechar fotos"><X size={18} /></button>
      </div>
      <div className="flex min-h-0 flex-1 items-center gap-2 px-2 pb-2" onPointerDown={e => { if (e.target === e.currentTarget) onClose(); }}>
        {n > 1 && <button className={NAV} onClick={() => setI(v => (v - 1 + n) % n)} aria-label="Foto anterior"><ChevronLeft size={22} /></button>}
        <figure className="m-0 flex h-full min-w-0 flex-1 flex-col items-center justify-center">
          <Foto m={cur} alt={cur.legenda || titulo} className="max-h-full min-h-0 max-w-full rounded-xl object-contain" />
          {(cur.legenda || cur.credito) && (
            <figcaption className="mt-2 text-center text-sm text-white/85">{cur.legenda}{cur.credito && <span className="ml-2 text-white/55">Foto: {cur.credito}</span>}</figcaption>
          )}
        </figure>
        {n > 1 && <button className={NAV} onClick={() => setI(v => (v + 1) % n)} aria-label="Próxima foto"><ChevronRight size={22} /></button>}
      </div>
    </div>
  );
}

/** Faixa com os números principais da ficha (ex.: venda, registro, rastreador). */
function FichaDestaques({ m }: { m: MapMarker }) {
  const ficha = m.ficha ?? {};
  const itens = fichaCampos(m.category).filter(c => c.destaque && temValor(ficha[c.id])).slice(0, 4);
  if (!itens.length) return null;
  return (
    <div className={cx('mt-3 grid gap-1.5', itens.length === 1 ? 'grid-cols-1' : itens.length === 3 ? 'grid-cols-3' : 'grid-cols-2')}>
      {itens.map(c => {
        const v = ficha[c.id]!, txt = fichaTexto(c, v), cor = typeof v === 'string' ? tomDe(c, v) : undefined;
        return (
          <div key={c.id} className="min-w-0 rounded-xl border border-[#2E1A47] bg-white/[.04] px-3 py-2">
            <small className="block truncate text-[12px] leading-tight text-[#C2B6D6]">{c.label}</small>
            <span className="mt-0.5 flex items-center gap-1.5 truncate text-[17px] font-bold tabular-nums" style={cor ? { color: cor } : undefined} title={txt}>
              {cor && <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: cor }} />}{txt}
            </span>
          </div>
        );
      })}
    </div>
  );
}

/** Valor de um campo, já formatado para o painel. */
function FichaValorView({ c, v }: { c: FichaCampo; v: FichaValor }) {
  if (typeof v === 'boolean')
    return <span className={cx('inline-flex items-center gap-1 font-semibold', v ? 'text-[#00F5D4]' : 'text-[#C2B6D6]')}>{v ? <CircleCheck size={15} /> : <CircleX size={15} />}{v ? 'Sim' : 'Não'}</span>;
  if (Array.isArray(v) && c.tipo === 'lista')
    return <ul className="m-0 mt-1 grid list-none gap-1 p-0">{v.map((x, k) => <li key={k} className="flex gap-2"><span className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#FF2A85]" />{x}</li>)}</ul>;
  if (Array.isArray(v))
    return <span className="flex flex-wrap justify-end gap-1">{v.map(x => { const cor = tomDe(c, x); return <span key={x} className="rounded-full border px-2 py-0.5 text-[13px] font-semibold" style={{ color: cor ?? '#F8F9FA', borderColor: (cor ?? '#F8F9FA') + '55', background: (cor ?? '#F8F9FA') + '14' }}>{x}</span>; })}</span>;
  const txt = fichaTexto(c, v), cor = typeof v === 'string' ? tomDe(c, v) : undefined;
  if (cor) return <span className="rounded-full border px-2 py-0.5 text-[13px] font-bold" style={{ color: cor, borderColor: cor + '66', background: cor + '18' }}>{txt}</span>;
  return <span className={cx('font-semibold', (c.tipo === 'dinheiro' || c.tipo === 'numero') && 'tabular-nums')}>{txt}</span>;
}

/** Ficha completa: grupos com barras de desempenho, campos e o que ainda falta. */
function FichaView({ m, H4, onReport }: { m: MapMarker; H4: string; onReport(): void }) {
  const grupos = FICHAS[m.category] ?? [], ficha = m.ficha ?? {};
  const todos = grupos.flatMap(g => g.campos), feitos = todos.filter(c => temValor(ficha[c.id]));
  const faltam = todos.filter(c => !temValor(ficha[c.id]));
  const [verFaltam, setVerFaltam] = useState(false);
  useEffect(() => setVerFaltam(false), [m.id]);
  if (!todos.length) return null;
  const pct = Math.round((feitos.length / todos.length) * 100);
  return (
    <>
      {grupos.map(g => {
        const cs = g.campos.filter(c => temValor(ficha[c.id]));
        if (!cs.length) return null;
        const barras = cs.filter(c => c.tipo === 'barra' && typeof ficha[c.id] === 'number'), outros = cs.filter(c => !barras.includes(c));
        return (
          <section key={g.id} aria-label={g.label}>
            <h4 className={H4}><g.icon size={16} />{g.label}</h4>
            {barras.length > 0 && (
              <div className="grid gap-2 rounded-xl border border-[#2E1A47] bg-white/[.03] px-3 py-3">
                {barras.map(c => {
                  const v = ficha[c.id] as number, max = c.max ?? 10, w = clamp(v / max, 0, 1) * 100;
                  return (
                    <div key={c.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1">
                      <span className="text-[14px] text-[#C2B6D6]">{c.label}</span>
                      <b className="text-[15px] tabular-nums">{DEC1.format(v)}<span className="text-[12px] font-normal text-[#8F81A8]">/{max}</span></b>
                      <span className="col-span-2 h-2 overflow-hidden rounded-full bg-white/10" role="meter" aria-valuemin={0} aria-valuemax={max} aria-valuenow={v} aria-label={c.label}>
                        <span className="block h-full rounded-full sunset-bg" style={{ width: `${w}%` }} />
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
            {outros.length > 0 && (
              <dl className={cx('m-0 overflow-hidden rounded-xl border border-[#2E1A47] bg-white/[.03]', barras.length > 0 && 'mt-2')}>
                {outros.map((c, k) => {
                  const v = ficha[c.id]!, bloco = c.tipo === 'lista' || (typeof v === 'string' && !c.opcoes && v.length > 26);
                  return (
                    <div key={c.id} className={cx('px-3 py-2.5', k > 0 && 'border-t border-[#2E1A47]', bloco ? 'block' : 'flex items-center justify-between gap-3')}>
                      <dt className="shrink-0 text-[14px] text-[#C2B6D6]">{c.label}</dt>
                      <dd className={cx('m-0 min-w-0', bloco ? 'mt-0.5' : 'text-right')}><FichaValorView c={c} v={v} /></dd>
                    </div>
                  );
                })}
              </dl>
            )}
          </section>
        );
      })}
      <div className="mt-4 rounded-xl border border-dashed border-[#2E1A47] px-3 py-2.5">
        <div className="flex items-center justify-between gap-3 text-[13px]">
          <span className="text-[#C2B6D6]">Ficha: <b className="text-[#F8F9FA] tabular-nums">{feitos.length}</b> de {todos.length} campos</span>
          {faltam.length > 0 && (
            <button onClick={() => setVerFaltam(v => !v)} aria-expanded={verFaltam} className={cx('inline-flex items-center gap-1 font-semibold text-[#4CC9F0] hover:text-[#F8F9FA]', FOCUS)}>
              {verFaltam ? 'Esconder' : 'O que falta'}<ChevronDown size={14} className={cx('transition', verFaltam && 'rotate-180')} />
            </button>
          )}
        </div>
        <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-white/10"><span className="block h-full rounded-full bg-[#00F5D4]" style={{ width: `${pct}%` }} /></span>
        {verFaltam && (
          <div className="mt-2.5">
            <p className="m-0 flex flex-wrap gap-1">{faltam.map(c => <span key={c.id} className="rounded-full border border-[#2E1A47] px-2 py-0.5 text-[12px] text-[#C2B6D6]">{c.label}</span>)}</p>
            <button onClick={onReport} className={cx('mt-2.5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#FFD166] underline underline-offset-4 hover:text-[#F8F9FA]', FOCUS)}>
              <ClipboardPen size={14} />Sabe algum desses dados? Envie para a gente
            </button>
          </div>
        )}
      </div>
    </>
  );
}
const dataBR = (iso: string) => { const [y, mo, d] = iso.split('-'); return `${d}/${mo}/${y}`; };

/* ---------- 7.6 Drawer de detalhes do pin ---------- */
interface DrawerProps {
  marker: MapMarker | null; done: boolean; note: string; isMobile: boolean;
  onToggleDone(): void; onClose(): void; onCenter(): void; onNote(text: string): void; onReport(): void; onCopyLink?: () => void;
  editor?: { onEdit(): void; onMove?: () => void; onDelete(): void };
}
function PinDrawer({ marker, done, note, isMobile, onToggleDone, onClose, onCenter, onNote, onReport, onCopyLink, editor }: DrawerProps) {
  const [armedDel, setArmedDel] = useState(false);
  const [foto, setFoto] = useState<number | null>(null);
  useEffect(() => { setArmedDel(false); setFoto(null); }, [marker?.id]);
  const last = useRef<MapMarker | null>(null);
  if (marker) last.current = marker;
  const m = marker ?? last.current;
  const open = !!marker;
  const doneBtn = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (marker) doneBtn.current?.focus({ preventScroll: true }); }, [marker?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const cat = m ? CATEGORY[m.category] : null;
  const req = m?.requirements;
  const H4 = 'ff-display m-0 mb-2.5 mt-6 flex items-center gap-2 text-[15px] uppercase tracking-[.06em] text-[#00F5D4]';
  return (
    <section aria-labelledby="pin-title" aria-hidden={!open} inert={!open}
      className={cx('absolute z-40 flex flex-col overflow-hidden rounded-[20px] border border-[#2E1A47] bg-[#1A0E29]/92 shadow-[0_24px_60px_rgba(0,0,0,.5)] backdrop-blur-md transition-transform duration-300 ease-out',
        isMobile ? 'inset-x-2 bottom-2 max-h-[74%]' : 'bottom-3 right-3 top-3 w-[436px]',
        open ? 'translate-x-0 translate-y-0' : isMobile ? 'translate-y-[calc(100%_+_16px)]' : 'translate-x-[calc(100%_+_24px)]')}
      style={cat ? { backgroundImage: `linear-gradient(160deg, ${cat.color}30, transparent 38%)` } : undefined}>
      {m && cat && req && (
        <>
          <div className="flex items-start justify-between gap-3 px-4 pt-4">
            <div className="flex flex-wrap gap-1.5 pt-1.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[13px] font-semibold" style={{ color: cat.color, borderColor: `${cat.color}88`, background: `${cat.color}1f` }}>
                <cat.icon size={14} />{cat.label}
              </span>
              {m.semLocal ? (
                <>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#4CC9F0]/50 bg-[#4CC9F0]/10 px-2.5 py-1 text-[13px] font-semibold text-[#4CC9F0]">
                    <ListTree size={14} />{String(m.ficha?.classe ?? 'Catálogo')}
                  </span>
                  {m.estreia && <span className={cx('rounded-full border px-2.5 py-1 text-[13px] font-semibold', m.estreia === 'novo' ? 'border-[#FF2A85]/45 bg-[#FF2A85]/10 text-[#FF7EB6]' : 'border-[#2E1A47] text-[#C2B6D6]')}>{m.estreia === 'novo' ? 'Novo no GTA VI' : 'Volta da série'}</span>}
                </>
              ) : m.pendente ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FFD166]/50 bg-[#FFD166]/10 px-2.5 py-1 text-[13px] font-semibold text-[#FFD166]">
                  <MapPin size={14} />Sem local no mapa ainda
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#4CC9F0]/50 bg-[#4CC9F0]/10 px-2.5 py-1 text-[13px] font-semibold text-[#4CC9F0]">
                  <MapPin size={14} />{REGION[m.region].label}
                </span>
              )}
              {m.chapter !== undefined && <span className="rounded-full border border-[#FF2A85]/45 bg-[#FF2A85]/10 px-2.5 py-1 text-[13px] font-semibold text-[#FF7EB6]">{CHAPTER_LABEL[m.chapter] ?? `Cap. ${m.chapter}`}</span>}
              {m.collection && <span className="rounded-full border border-[#B15CFF]/45 bg-[#B15CFF]/10 px-2.5 py-1 text-[13px] font-semibold text-[#D49BFF]">{m.collection}</span>}
              {m.status === 'exemplo' && <span className="rounded-full border border-[#FFD166]/45 px-2.5 py-1 text-[13px] font-semibold text-[#FFD166]">Dado de exemplo</span>}
              {m.status === 'verificado' && <span className="rounded-full border border-[#00F5D4]/45 px-2.5 py-1 text-[13px] font-semibold text-[#00F5D4]">✓ Verificado</span>}
            </div>
            <button className={ICON_BTN} onClick={onClose} aria-label="Fechar detalhes"><X size={18} /></button>
          </div>
          <div className="thin-scroll flex-1 overflow-y-auto px-4 pb-5 pt-3">
            {editor && (
              <div className="mb-3 flex flex-wrap items-center gap-1.5 rounded-xl border border-dashed border-[#00F5D4]/45 bg-[#00F5D4]/[.06] p-2">
                <span className="mr-1 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#00F5D4]"><PencilLine size={14} />Editor</span>
                <button onClick={editor.onEdit} className={SMALL_BTN}><Pencil size={13} />Editar</button>
                {editor.onMove && <button onClick={editor.onMove} className={SMALL_BTN}><Move size={13} />Mover</button>}
                <button onClick={() => { if (!armedDel) { setArmedDel(true); return; } setArmedDel(false); editor.onDelete(); }}
                  className={cx(SMALL_BTN, armedDel && 'border-[#FF2A85] bg-[#FF2A85] text-white hover:bg-[#FF2A85]')}><Trash2 size={13} />{armedDel ? 'Confirmar exclusão' : 'Excluir'}</button>
              </div>
            )}
            {m.midia?.length ? <Galeria midia={m.midia} titulo={m.title} cor={cat.color} onAmpliar={setFoto} /> : <PinPreview m={m} />}
            <h3 id="pin-title" className="ff-display m-0 mt-4 text-[32px] uppercase leading-[1.05] [text-wrap:balance]">{m.title}</h3>
            <p className="m-0 mt-1.5 text-sm text-[#C2B6D6]">{m.semLocal ? 'Catálogo de veículos · sem local fixo no mapa' : m.pendente ? `${SUB[m.subcategory].label} · posição ainda desconhecida` : <>{SUB[m.subcategory].label} · <span className="whitespace-nowrap tabular-nums">[{m.coordinates[0]}, {m.coordinates[1]}]</span></>}</p>
            <FichaDestaques m={m} />
            {m.description && <p className="m-0 mt-3 text-base leading-relaxed">{m.description}</p>}
            {m.description.includes(MARCA_INGLES) && <TraduzirTexto key={m.id} texto={m.description} />}

            <FichaView m={m} H4={H4} onReport={onReport} />

            <h4 className={H4}>Requisitos</h4>
            <div className="grid gap-1.5">
              {[
                { icon: User, k: 'Personagem', v: CHARACTER_LABEL[req.character] },
                { icon: Clock, k: 'Horário no jogo', v: req.timeWindow ? `${req.timeWindow.from} – ${req.timeWindow.to}` : 'Qualquer horário' },
                { icon: CloudSun, k: 'Clima', v: req.weather?.length ? req.weather.map(w => WEATHER_LABEL[w]).join(' ou ') : 'Qualquer clima' },
                ...(req.prerequisite ? [{ icon: Lock, k: 'Pré-requisito', v: req.prerequisite }] : []),
                ...(req.notes ? [{ icon: Info, k: 'Observação', v: req.notes }] : []),
              ].map(({ icon: RIcon, k, v }) => (
                <div key={k} className="flex items-center gap-3 rounded-xl border border-[#2E1A47] bg-white/[.03] px-3 py-2.5">
                  <RIcon size={18} className="shrink-0 text-[#4CC9F0]" />
                  <span><small className="block text-[13px] leading-tight text-[#C2B6D6]">{k}</small>{v}</span>
                </div>
              ))}
            </div>

            <h4 className={H4}>Guia passo a passo · {cat.guide}</h4>
            {m.howToSteps.length === 0 && <p className="m-0 text-sm text-[#8F81A8]">Passo a passo ainda não cadastrado.</p>}
            <ol className="m-0 grid list-none gap-3 p-0">
              {m.howToSteps.map((s, i) => (
                <li key={i} className="grid grid-cols-[30px_1fr] items-start gap-3">
                  <span className="ff-display grid h-[30px] w-[30px] place-items-center rounded-full border border-[#FF2A85]/45 bg-[#FF2A85]/15 text-base text-[#FF2A85]">{i + 1}</span>
                  <span className="pt-1">{s}</span>
                </li>
              ))}
            </ol>

            {m.rewards.length > 0 && (
              <>
                <h4 className={H4}>Recompensas</h4>
                <div className="flex flex-wrap gap-2">
                  {m.rewards.map(w => (
                    <span key={w.label} className="inline-flex items-center gap-2 rounded-xl border border-[#FF7B00]/40 bg-[#FF7B00]/10 px-3 py-1.5 text-sm font-semibold"><Gift size={16} className="text-[#FF7B00]" />{w.label}</span>
                  ))}
                </div>
              </>
            )}

            {(m.fonte || m.fonteUrl || m.atualizadoEm) && (
              <p className="m-0 mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-[#8F81A8]">
                {m.fonte && <span className="inline-flex items-center gap-1.5"><BookMarked size={14} />Fonte: {m.fonte}</span>}
                {m.fonteUrl && <a href={m.fonteUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 underline decoration-dotted hover:text-[#F8F9FA]"><ExternalLink size={14} />Ver na fonte</a>}
                {m.atualizadoEm && <span className="inline-flex items-center gap-1.5"><Calendar size={14} />Atualizado em {dataBR(m.atualizadoEm)}</span>}
              </p>
            )}

            <h4 className={H4}><NotebookPen size={16} />Minhas notas</h4>
            <textarea value={note} onChange={e => onNote(e.target.value)} maxLength={2000} rows={3}
              placeholder="Ex.: voltar à noite com o airboat; falta a foto do lado norte…" aria-label="Minhas notas sobre este ponto"
              className="thin-scroll block w-full resize-y rounded-xl border border-[#2E1A47] bg-[#0B0512]/70 px-3 py-2.5 text-[15px] leading-relaxed text-[#F8F9FA] placeholder:text-[#8F81A8] focus:border-[#FFD166] focus:outline-none" />
            <p className="m-0 mt-1.5 text-[13px] text-[#8F81A8]">Salvas só neste navegador e incluídas no save JSON.</p>

            <button onClick={onReport} className={cx('mt-5 inline-flex items-center gap-2 rounded-lg text-sm font-medium text-[#C2B6D6] underline underline-offset-4 hover:text-[#F8F9FA]', FOCUS)}>
              <TriangleAlert size={16} className="text-[#FF7B00]" />Reportar problema neste ponto
            </button>
          </div>
          <div className="flex gap-2.5 border-t border-[#2E1A47] bg-[#0B0512]/40 px-4 py-3.5">
            <button ref={doneBtn} onClick={onToggleDone} aria-pressed={done}
              className={cx('flex h-12 flex-1 items-center justify-center gap-2 rounded-xl text-[15px] font-bold transition', FOCUS,
                done ? 'bg-[#00F5D4]/10 text-[#00F5D4] shadow-[inset_0_0_0_1px_rgba(0,245,212,.6)] hover:bg-[#00F5D4]/15' : 'sunset-bg text-white shadow-[0_8px_24px_rgba(255,42,133,.35)] hover:brightness-110')}>
              <Check size={19} />{m.semLocal ? (done ? 'Já dirigi · Desmarcar' : 'Marcar como “já dirigi”') : m.pendente ? (m.tags?.includes('missao') ? (done ? 'Concluída · Desmarcar' : 'Marcar como concluída') : done ? 'Encontrado · Desmarcar' : 'Marcar como encontrado') : !contaNoProgresso(m) ? (done ? 'Visitado · Desmarcar' : 'Marcar como visitado') : done ? 'Concluído · Desmarcar' : 'Marcar como Concluído'}
            </button>
            {onCopyLink && <button className={ICON_BTN} onClick={onCopyLink} aria-label="Copiar link deste ponto" title="Copiar link deste ponto"><LinkIcon size={18} /></button>}
            {!m.semLocal && !m.pendente && <button className={ICON_BTN} onClick={onCenter} aria-label="Centralizar no mapa" title="Centralizar no mapa"><LocateFixed size={18} /></button>}
          </div>
        </>
      )}
      {m?.midia?.length && foto !== null ? createPortal(<TelaCheia midia={m.midia} inicio={Math.min(foto, m.midia.length - 1)} titulo={m.title} onClose={() => setFoto(null)} />, document.body) : null}
    </section>
  );
}

/* ---------- 7.7 Modais ---------- */
function Modal({ title, onClose, children, wide }: { title: string; onClose(): void; children: ReactNode; wide?: boolean }) {
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => { closeRef.current?.focus(); }, []);
  return (
    <div className="fixed inset-0 z-[60] grid place-items-center bg-[#05020A]/75 p-4" onPointerDown={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div role="dialog" aria-modal="true" aria-label={title}
        className={cx('thin-scroll max-h-[calc(100dvh_-_32px)] w-full overflow-auto rounded-[20px] border border-[#2E1A47] bg-[#1A0E29] shadow-[0_30px_80px_rgba(0,0,0,.6)]', wide ? 'max-w-[680px]' : 'max-w-[560px]')}>
        <div className="flex items-center justify-between gap-3 px-5 pb-1 pt-4">
          <h3 className="ff-display m-0 text-[30px] uppercase leading-none">{title}</h3>
          <button ref={closeRef} className={ICON_BTN} onClick={onClose} aria-label="Fechar"><X size={18} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

function ProgressModal({ completed, onClose, onOpen }: { completed: Set<string>; onClose(): void; onOpen(id: string): void }) {
  const { done, total, pct } = progressoDe(ALL_SUBS, completed);
  const pending = markersData.filter(m => contaNoProgresso(m) && !completed.has(m.id)); // só os que têm local (os sem local ficam na lista de cada subcategoria)
  return (
    <Modal title="Progresso 100%" onClose={onClose} wide>
      <div className="px-5 pb-5">
        <div className="mt-2 flex items-end gap-4">
          <p className="ff-display sunset-text m-0 text-[64px] leading-none">{pct}%</p>
          <p className="m-0 pb-2 text-[#C2B6D6]"><b className="text-[#F8F9FA]">{done} de {total}</b> marcações concluídas em Leonida</p>
        </div>
        <div className="mt-3"><ProgressBar value={pct} height="h-3" /></div>
        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          <div>
            <h4 className="ff-display m-0 mb-3 text-[15px] uppercase tracking-[.06em] text-[#00F5D4]">Por categoria</h4>
            <div className="grid gap-3">
              {CATEGORIES.map(c => {
                const pc = progressoDe(c.subs.map(s => s.id), completed);
                return (
                  <div key={c.id}>
                    <div className="mb-1 flex justify-between text-sm"><span>{c.label}</span><span className="tabular-nums text-[#C2B6D6]">{pc.done}/{pc.total}</span></div>
                    <ProgressBar value={pc.pct} color={c.color} height="h-2" />
                  </div>
                );
              })}
            </div>
          </div>
          <div>
            <h4 className="ff-display m-0 mb-3 text-[15px] uppercase tracking-[.06em] text-[#00F5D4]">Por região</h4>
            <p className="m-0 -mt-1.5 mb-3 text-[13px] text-[#8F81A8]">Só os pontos que já têm local no mapa. Os {pendentesData.length} itens sem local contam no total, mas ainda não têm região.</p>
            <div className="grid gap-3">
              {REGIONS.map(r => {
                const ms = markersData.filter(m => m.region === r.id && contaNoProgresso(m)), d = ms.filter(m => completed.has(m.id)).length;
                return (
                  <div key={r.id}>
                    <div className="mb-1 flex justify-between text-sm"><span>{r.label}</span><span className="tabular-nums text-[#C2B6D6]">{d}/{ms.length}</span></div>
                    <ProgressBar value={ms.length ? (d / ms.length) * 100 : 0} color="#4CC9F0" height="h-2" />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        <h4 className="ff-display m-0 mb-2 mt-6 flex items-center gap-2 text-[15px] uppercase tracking-[.06em] text-[#00F5D4]"><ListChecks size={16} />Faltam no mapa ({pending.length})</h4>
        {pending.length === 0
          ? <p className="m-0 rounded-xl border border-[#00F5D4]/40 bg-[#00F5D4]/10 p-3 font-semibold text-[#00F5D4]">Leonida 100% concluída. Lenda!</p>
          : <div className="thin-scroll grid max-h-56 gap-1 overflow-auto pr-1">
              {pending.map(m => (
                <button key={m.id} onClick={() => onOpen(m.id)} className={cx('flex items-center gap-3 rounded-lg px-2 py-2 text-left text-sm hover:bg-white/5', FOCUS)}>
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: CATEGORY[m.category].color }} />
                  <span className="min-w-0 flex-1 truncate">{m.title}</span>
                  <span className="shrink-0 text-[13px] text-[#8F81A8]">{REGION[m.region].label}</span>
                </button>
              ))}
            </div>}
      </div>
    </Modal>
  );
}

declare global { interface Window { claude?: { use(name: string): Promise<unknown> } } }
type DownloadsApi = { save(req: { filename: string; data: string }): Promise<{ status: string }> };

const isStandalone = () => { try { return window.top === window.self; } catch { return false; } };
/** Baixa um texto como arquivo: capacidade de download do Claude ou download nativo do navegador. */
function downloadText(downloads: DownloadsApi | null, filename: string, text: string, toast: (m: string) => void) {
  if (downloads) {
    downloads.save({ filename, data: text }).then(() => toast('Arquivo salvo'), (err: { code?: string }) => {
      if (err?.code !== 'declined') toast(err?.code === 'rate_limited' ? 'Aguarde um instante e tente de novo' : 'Não deu para baixar aqui: use Copiar');
    });
  } else if (isStandalone()) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([text], { type: 'application/json' })); a.download = filename;
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  } else toast('Download indisponível aqui: use Copiar');
}
/** Baixa um arquivo binário (ex.: .zip das fotos). Na prévia embutida só dá para baixar texto. */
function downloadBlob(filename: string, blob: Blob, toast: (m: string) => void) {
  if (!isStandalone()) { toast('Na prévia não dá para baixar o .zip: abra o site publicado'); return; }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = filename;
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  toast('Pacote de fotos baixado');
}
/** Fotos enviadas no editor: quantas, quais estão em uso, baixar o .zip e limpar as sem uso. */
function FotosLocaisSection({ toast }: { toast(m: string): void }) {
  const [lista, setLista] = useState<{ path: string; blob: Blob }[] | null>(null);
  const carregar = useCallback(() => { listLocalImages().then(setLista, () => setLista([])); }, []);
  useEffect(carregar, [carregar]);
  const usadas = useMemo(() => new Set([...markersData, ...veiculosData].flatMap(m => (m.midia ?? []).map(f => f.src))), [lista]);
  if (lista === null) return null;
  const emUso = lista.filter(f => usadas.has(f.path)), sobra = lista.filter(f => !usadas.has(f.path));
  const mb = (lista.reduce((a, f) => a + f.blob.size, 0) / 1048576).toLocaleString('pt-BR', { maximumFractionDigits: 1 });
  return (
    <section className="border-t border-[#2E1A47] px-5 py-4">
      <h4 className={MODAL_H4}>Fotos</h4>
      <p className="m-0 mb-2.5 text-sm text-[#C2B6D6]">
        <b className="text-[#F8F9FA]">{emUso.length}</b> fotos enviadas neste navegador em uso nos pins{sobra.length ? <>, {sobra.length} sem uso</> : ''} · {mb} MB.
        {' '}Para publicar, baixe o pacote e descompacte dentro de <code>public/</code> (cria <code>public/imagens/</code>), junto com o <code>markers.json</code>.
      </p>
      <div className="flex flex-wrap gap-2">
        <button className={MODAL_BTN} disabled={!emUso.length} onClick={() => makeZip(emUso.map(f => ({ name: f.path, blob: f.blob }))).then(z => downloadBlob('fotos-leonida.zip', z, toast), () => toast('Não deu para montar o pacote'))}>
          <Download size={17} />Baixar fotos (.zip)
        </button>
        {sobra.length > 0 && (
          <button className={MODAL_BTN} onClick={() => Promise.all(sobra.map(f => deleteLocalImage(f.path))).then(() => { toast(`${sobra.length} fotos sem uso apagadas`); carregar(); })}>
            <Trash2 size={17} />Apagar fotos sem uso
          </button>
        )}
      </div>
    </section>
  );
}
const MODAL_H4 = 'ff-display m-0 mb-1.5 text-[15px] uppercase tracking-[.06em] text-[#00F5D4]';
const MODAL_TA = 'thin-scroll h-28 w-full resize-y rounded-xl border border-[#2E1A47] bg-[#0B0512]/70 px-3 py-2.5 font-mono text-[13px] leading-relaxed focus:border-[#FF2A85] focus:outline-none';
const MODAL_BTN = `inline-flex h-11 items-center gap-2 rounded-xl border border-[#2E1A47] bg-white/[.06] px-4 font-semibold hover:bg-white/10 ${FOCUS}`;
const FIELD = 'mt-1.5 block w-full rounded-xl border border-[#2E1A47] bg-[#0B0512]/70 px-3 text-base font-normal text-[#F8F9FA] placeholder:text-[#8F81A8] focus:border-[#FF2A85] focus:outline-none';
const PRIMARY = `sunset-bg inline-flex h-11 items-center justify-center gap-2 rounded-xl px-4 font-bold text-white shadow-[0_8px_24px_rgba(255,42,133,.3)] hover:brightness-110 disabled:opacity-60 ${FOCUS}`;

function SaveModal({ exportText, completedCount, onImport, onReset, onClose, toast, downloads }: {
  exportText: string; completedCount: number; onImport(text: string): void; onReset(): void; onClose(): void; toast(msg: string): void; downloads: DownloadsApi | null;
}) {
  const [importText, setImportText] = useState('');
  const [armed, setArmed] = useState(false);
  const exportRef = useRef<HTMLTextAreaElement>(null);
  const standalone = (() => { try { return window.top === window.self; } catch { return false; } })();
  useEffect(() => { if (!armed) return; const t = setTimeout(() => setArmed(false), 4000); return () => clearTimeout(t); }, [armed]);

  const copy = () => {
    const fallback = () => { exportRef.current?.focus(); exportRef.current?.select(); toast('Texto selecionado: use Ctrl+C ou ⌘C'); };
    try { navigator.clipboard.writeText(exportText).then(() => toast('Save copiado'), fallback); } catch { fallback(); }
  };
  const download = () => downloadText(downloads, `gta6-leonida-save-${new Date().toISOString().slice(0, 10)}.json`, exportText, toast);
  return (
    <Modal title="Save (JSON)" onClose={onClose}>
      <section className="px-5 pb-4 pt-3">
        <h4 className={MODAL_H4}>Exportar</h4>
        <p className="m-0 mb-2.5 text-sm text-[#C2B6D6]">Inclui achados, notas, marcadores pessoais e troféus. Use para levar tudo a outro navegador ou aparelho.</p>
        <textarea ref={exportRef} readOnly value={exportText} className={MODAL_TA} aria-label="Save em JSON" />
        <div className="mt-2.5 flex flex-wrap gap-2">
          <button className={MODAL_BTN} onClick={copy}><Copy size={17} />Copiar</button>
          {(downloads || standalone) && <button className={MODAL_BTN} onClick={download}><Download size={17} />Baixar .json</button>}
        </div>
      </section>
      <section className="border-t border-[#2E1A47] px-5 py-4">
        <h4 className={MODAL_H4}>Importar</h4>
        <p className="m-0 mb-2.5 text-sm text-[#C2B6D6]">Cole um save ou escolha o arquivo. Os achados atuais são substituídos; saves antigos (só achados) também funcionam.</p>
        <textarea value={importText} onChange={e => setImportText(e.target.value)} placeholder='{ "completed": ["vc-mis-001", "gr-vei-003"] }' className={MODAL_TA} aria-label="Save para importar" />
        <div className="mt-2.5 flex flex-wrap gap-2">
          <label className={cx(MODAL_BTN, 'relative cursor-pointer')}>
            <Upload size={17} />Escolher arquivo
            <input type="file" accept=".json,application/json" className="absolute inset-0 cursor-pointer opacity-0"
              onChange={e => { const f = e.target.files?.[0]; if (f) f.text().then(t => { setImportText(t); onImport(t); }, () => toast('Não foi possível ler o arquivo')); e.target.value = ''; }} />
          </label>
          <button className={MODAL_BTN} onClick={() => onImport(importText)}><FileJson size={17} />Importar</button>
        </div>
      </section>
      <section className="border-t border-[#2E1A47] px-5 pb-5 pt-4">
        <h4 className={MODAL_H4}>Zerar progresso</h4>
        <p className="m-0 mb-2.5 text-sm text-[#C2B6D6]">Apaga achados e troféus marcados à mão. Notas e marcadores pessoais são mantidos.</p>
        <button onClick={() => { if (!armed) { setArmed(true); return; } setArmed(false); onReset(); }}
          className={cx('inline-flex h-11 items-center gap-2 rounded-xl px-4 font-semibold transition', FOCUS, armed ? 'bg-[#FF2A85] text-white' : 'border border-[#FF2A85]/45 bg-[#FF2A85]/10 text-[#FF7EB6]')}>
          <Trash2 size={17} />{armed ? `Confirmar: apagar ${completedCount} achados` : 'Zerar progresso'}
        </button>
      </section>
    </Modal>
  );
}

/* Relatórios de erro: sem servidor, o relatório é copiado. Para enviar direto,
   defina REPORT_ENDPOINT (POST com JSON) — ex.: uma Edge Function do Supabase. */
const REPORT_ENDPOINT = '';
const REPORT_TYPES = ['Posição errada no mapa', 'Passo a passo incorreto', 'Requisito ou recompensa errados', 'Não existe no jogo', 'Outro'];
function ReportModal({ marker, onClose, toast }: { marker: MapMarker; onClose(): void; toast(msg: string): void }) {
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
        <p className="m-0 text-sm text-[#C2B6D6]"><b className="text-[#F8F9FA]">{marker.title}</b> · {REGION[marker.region].label} · <span className="tabular-nums">[{marker.coordinates[0]}, {marker.coordinates[1]}]</span></p>
        <fieldset className="m-0 mt-4 border-0 p-0">
          <legend className="text-sm font-semibold">O que está errado?</legend>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {REPORT_TYPES.map(t => (
              <button type="button" key={t} aria-pressed={type === t} onClick={() => setType(t)}
                className={cx('h-9 rounded-full border px-3 text-sm font-medium transition', FOCUS, type === t ? 'border-[#FF7B00]/70 bg-[#FF7B00]/15 text-[#F8F9FA]' : 'border-[#2E1A47] text-[#C2B6D6] hover:text-[#F8F9FA]')}>{t}</button>
            ))}
          </div>
        </fieldset>
        <label className="mt-4 block text-sm font-semibold">Detalhes
          <textarea value={text} onChange={e => setText(e.target.value)} rows={4} maxLength={1500} placeholder="Ex.: o pacote fica no telhado do prédio ao lado, não no silo."
            className={cx(FIELD, 'resize-y py-2.5')} />
        </label>
        {!REPORT_ENDPOINT && !CLOUD_ENABLED && <p className="m-0 mt-2 text-[13px] text-[#8F81A8]">Ainda não há servidor de relatórios: o texto é copiado para você enviar à equipe.</p>}
        <button type="submit" disabled={sending} className={cx(PRIMARY, 'mt-4 w-full')}><TriangleAlert size={18} />{REPORT_ENDPOINT || CLOUD_ENABLED ? (sending ? 'Enviando…' : 'Enviar relatório') : 'Copiar relatório'}</button>
      </form>
    </Modal>
  );
}

const CUSTOM_COLORS: [string, string][] = [['#FF2A85', 'Rosa'], ['#00F5D4', 'Ciano'], ['#FF7B00', 'Laranja'], ['#B15CFF', 'Violeta'], ['#FFD166', 'Amarelo'], ['#4CC9F0', 'Azul']];
function CustomMarkerModal({ marker, coordinates, onSave, onDelete, onClose }: {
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
        <p className="m-0 text-sm text-[#C2B6D6]">Visível só para você · posição <span className="tabular-nums">[{coordinates[0]}, {coordinates[1]}]</span></p>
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
                className={cx('h-10 w-10 rounded-full border-2 transition', FOCUS, color === c ? 'scale-110 border-[#F8F9FA]' : 'border-transparent')} style={{ background: c }} />
            ))}
          </div>
        </fieldset>
        <div className="mt-5 flex flex-wrap gap-2">
          <button type="submit" className={cx(PRIMARY, 'flex-1')}><Check size={18} />{marker ? 'Salvar' : 'Criar marcador'}</button>
          {marker && onDelete && (
            <button type="button" onClick={() => { if (!armed) { setArmed(true); return; } onDelete(); }}
              className={cx('inline-flex h-11 items-center gap-2 rounded-xl px-4 font-semibold transition', FOCUS, armed ? 'bg-[#FF2A85] text-white' : 'border border-[#FF2A85]/45 bg-[#FF2A85]/10 text-[#FF7EB6]')}>
              <Trash2 size={17} />{armed ? 'Confirmar exclusão' : 'Excluir'}
            </button>
          )}
        </div>
      </form>
    </Modal>
  );
}

/* ---------- 7.7b Modo editor: formulário da marcação ---------- */
const slugify = (t: string) => norm(t).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 48);
const REWARD_LABEL: Record<Reward['type'], string> = { dinheiro: 'dinheiro', veiculo: 'veiculo', item: 'item', desbloqueio: 'desbloqueio', conquista: 'conquista' };
const SELECT = `${FIELD} h-11 appearance-auto`;
const hoje = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
type FichaRascunho = Record<string, string | string[]>;
/** Valor salvo → texto editável. */
function fichaParaRascunho(cat: CategoryId, ficha: Record<string, FichaValor> = {}): FichaRascunho {
  const out: FichaRascunho = {};
  for (const c of fichaCampos(cat)) {
    const v = ficha[c.id];
    if (!temValor(v)) continue;
    if (c.tipo === 'multi') out[c.id] = Array.isArray(v) ? v : [String(v)];
    else if (c.tipo === 'lista') out[c.id] = Array.isArray(v) ? v.join('\n') : String(v);
    else if (c.tipo === 'sim-nao') out[c.id] = v === true ? 'sim' : v === false ? 'nao' : '';
    else if (c.tipo === 'barra' && typeof v === 'number') out[c.id] = DEC1.format(v);
    else out[c.id] = String(v);
  }
  return out;
}
const numBR = (t: string) => Number(t.replace(/\s/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.'));
/** Texto editável → valor salvo (só o que estiver preenchido e válido). */
function rascunhoParaFicha(cat: CategoryId, r: FichaRascunho): Record<string, FichaValor> {
  const out: Record<string, FichaValor> = {};
  for (const c of fichaCampos(cat)) {
    const raw = r[c.id];
    if (raw === undefined) continue;
    if (Array.isArray(raw)) { const a = raw.filter(x => c.opcoes?.includes(x)); if (a.length) out[c.id] = a; continue; }
    const t = raw.trim();
    if (!t) continue;
    if (c.tipo === 'dinheiro') { const n = Number(t.replace(/[^\d]/g, '')); if (t.replace(/[^\d]/g, '') && Number.isFinite(n)) out[c.id] = n; }
    else if (c.tipo === 'numero') { const n = numBR(t); if (Number.isFinite(n)) out[c.id] = n; }
    else if (c.tipo === 'barra') { const n = numBR(t); if (Number.isFinite(n)) out[c.id] = Math.round(clamp(n, 0, c.max ?? 10) * 10) / 10; }
    else if (c.tipo === 'sim-nao') { if (t === 'sim' || t === 'nao') out[c.id] = t === 'sim'; }
    else if (c.tipo === 'lista') { const a = t.split('\n').map(x => x.trim()).filter(Boolean).slice(0, 20); if (a.length) out[c.id] = a; }
    else if (c.tipo === 'opcao') { if (c.opcoes?.includes(t)) out[c.id] = t; }
    else out[c.id] = t.slice(0, 400);
  }
  return out;
}

/** Campos da ficha no editor, agrupados como no painel. */
function FichaEditor({ cat, valor, onChange }: { cat: CategoryId; valor: FichaRascunho; onChange(r: FichaRascunho): void }) {
  const grupos = FICHAS[cat] ?? [];
  const uid = useId();
  if (!grupos.length) return null;
  const set = (id: string, v: string | string[]) => onChange({ ...valor, [id]: v });
  const preenchidos = fichaCampos(cat).filter(c => { const v = valor[c.id]; return Array.isArray(v) ? v.length > 0 : !!v?.trim(); }).length;
  return (
    <fieldset className="m-0 mt-5 rounded-2xl border border-[#2E1A47] p-0">
      <legend className="ml-3 px-1.5 text-sm font-semibold"><ListTree size={15} className="mr-1.5 inline align-[-2px] text-[#00F5D4]" />Ficha · {CATEGORY[cat].label} <span className="font-normal text-[#8F81A8]">({preenchidos} de {fichaCampos(cat).length})</span></legend>
      <p className="m-0 px-4 pt-1 text-[13px] text-[#8F81A8]">Preencha só o que você conferiu. Campo vazio não aparece para quem joga; vira “o que falta”.</p>
      {grupos.map(g => (
        <details key={g.id} open className="group border-t border-[#2E1A47] first-of-type:border-t-0 [&:not(:first-of-type)]:mt-0">
          <summary className={cx('flex cursor-pointer list-none items-center gap-2 px-4 py-2.5 text-[14px] font-semibold text-[#00F5D4]', FOCUS)}>
            <g.icon size={15} />{g.label}<ChevronDown size={15} className="ml-auto text-[#8F81A8] transition group-open:rotate-180" />
          </summary>
          <div className="grid gap-x-3 px-4 pb-4 sm:grid-cols-2">
            {g.campos.map(c => {
              const id = `${uid}-${c.id}`, v = valor[c.id], txt = typeof v === 'string' ? v : '';
              const label = <span className="flex items-center justify-between gap-2">{c.label}{c.destaque && <span aria-hidden="true" className="text-[11px] font-normal text-[#FFD166]" title="Aparece na faixa de destaques do painel">destaque</span>}</span>;
              if (c.tipo === 'multi') return (
                <div key={c.id} className="mt-3 sm:col-span-2">
                  <span className="block text-sm font-semibold">{label}</span>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {c.opcoes!.map(o => {
                      const arr = Array.isArray(v) ? v : [], on = arr.includes(o);
                      return <button type="button" key={o} aria-pressed={on} onClick={() => set(c.id, on ? arr.filter(x => x !== o) : [...arr, o])}
                        className={cx('h-9 rounded-full border px-3 text-sm font-medium', FOCUS, on ? 'border-[#4CC9F0]/70 bg-[#4CC9F0]/15 text-[#F8F9FA]' : 'border-[#2E1A47] text-[#C2B6D6]')}>{o}</button>;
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
                    {c.tipo === 'dinheiro' && <span aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 mt-[3px] -translate-y-1/2 text-[#8F81A8]">$</span>}
                    <input id={id} value={txt} onChange={e => set(c.id, e.target.value)} list={c.sugestoes ? `${id}-sug` : undefined}
                      inputMode={c.tipo === 'dinheiro' ? 'numeric' : c.tipo === 'numero' ? 'decimal' : undefined} maxLength={400}
                      placeholder={c.dica ?? (c.tipo === 'dinheiro' ? 'Ex.: 12500' : '')}
                      className={cx(FIELD, 'h-11', c.tipo === 'dinheiro' && 'pl-7 tabular-nums', c.unidade && 'pr-20')} />
                    {c.unidade && <span aria-hidden="true" className="pointer-events-none absolute right-3 top-1/2 mt-[3px] -translate-y-1/2 text-sm font-normal text-[#8F81A8]">{c.unidade}</span>}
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
function FotosEditor({ midia, onChange, nomeBase, toast }: { midia: Midia[]; onChange(m: Midia[]): void; nomeBase: string; toast(m: string): void }) {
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
    <fieldset className="m-0 mt-5 rounded-2xl border border-[#2E1A47] px-4 pb-4 pt-1">
      <legend className="px-1.5 text-sm font-semibold"><ImageIcon size={15} className="mr-1.5 inline align-[-2px] text-[#00F5D4]" />Fotos <span className="font-normal text-[#8F81A8]">({midia.length}/12 · a primeira é a capa)</span></legend>
      {midia.length > 0 && (
        <ul className="m-0 mt-1 grid list-none gap-2 p-0">
          {midia.map((f, i) => (
            <li key={f.src + i} className="grid grid-cols-[88px_minmax(0,1fr)_auto] items-start gap-2.5 rounded-xl border border-[#2E1A47] bg-white/[.03] p-2">
              <span className="relative block h-[56px] w-[88px] overflow-hidden rounded-lg bg-[#0B0512]">
                <Foto m={f} alt="" className="h-full w-full object-cover" />
                {i === 0 && <span className="absolute left-1 top-1 rounded bg-black/70 px-1.5 text-[10px] font-bold uppercase text-white">capa</span>}
              </span>
              <span className="grid min-w-0 gap-1.5">
                <input value={f.legenda ?? ''} maxLength={160} onChange={e => set(i, { legenda: e.target.value })} placeholder="Legenda (ex.: vista de frente)" aria-label={`Legenda da foto ${i + 1}`} className={cx(FIELD, 'mt-0 h-9 text-sm')} />
                <input value={f.credito ?? ''} maxLength={120} onChange={e => set(i, { credito: e.target.value })} placeholder="Crédito (quem tirou a foto)" aria-label={`Crédito da foto ${i + 1}`} className={cx(FIELD, 'mt-0 h-9 text-sm')} />
                <small className="truncate text-[11px] text-[#8F81A8]" title={f.src}>{f.src}{LOCAL_IMG.has(f.src) ? ' · enviada neste navegador' : ''}</small>
              </span>
              <span className="flex flex-col gap-1">
                <button type="button" className={cx(ICON_BTN, 'h-8 w-8')} onClick={() => move(i, -1)} disabled={i === 0} aria-label="Subir foto"><ArrowUp size={15} /></button>
                <button type="button" className={cx(ICON_BTN, 'h-8 w-8')} onClick={() => move(i, 1)} disabled={i === midia.length - 1} aria-label="Descer foto"><ArrowDown size={15} /></button>
                <button type="button" className={cx(ICON_BTN, 'h-8 w-8 hover:text-[#FF7EB6]')} onClick={() => onChange(midia.filter((_, k) => k !== i))} aria-label="Remover foto"><Trash2 size={15} /></button>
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
      <p className="m-0 mt-2 text-[12px] leading-relaxed text-[#8F81A8]">Use capturas suas do jogo ou fotos com permissão, e dê o crédito. As fotos enviadas são reduzidas (até 1600 px, WebP) e ficam neste navegador até você baixar o pacote em <b>Dados e mapa-base › Fotos</b>.</p>
    </fieldset>
  );
}

function MarkerEditorModal({ marker, coordinates, defaultSub, onSave, onClose, toast, catalogo }: {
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
        <p className="m-0 text-sm text-[#C2B6D6]">{marker ? <>ID <code className="text-[#F8F9FA]">{marker.id}</code> (fixo: é a chave do progresso dos jogadores)</> : 'Fica na sua cópia de trabalho até você exportar o JSON.'}{doCatalogo && ' Veículo do catálogo: sem local fixo no mapa.'}</p>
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
        <label className={L}>Passo a passo <span className="font-normal text-[#8F81A8]">(um passo por linha)</span>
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
          <legend className="text-sm font-semibold">Clima <span className="font-normal text-[#8F81A8]">(nenhum = qualquer clima)</span></legend>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {(Object.keys(WEATHER_LABEL) as Weather[]).map(w => {
              const on = f.weather.has(w);
              return (
                <button type="button" key={w} aria-pressed={on} onClick={() => { const n = new Set(f.weather); if (on) n.delete(w); else n.add(w); set('weather', n); }}
                  className={cx('h-9 rounded-full border px-3 text-sm font-medium', FOCUS, on ? 'border-[#4CC9F0]/70 bg-[#4CC9F0]/15 text-[#F8F9FA]' : 'border-[#2E1A47] text-[#C2B6D6]')}>{WEATHER_LABEL[w]}</button>
              );
            })}
          </div>
        </fieldset>
        <div className="grid gap-x-3 sm:grid-cols-2">
          <label className={L}>Pré-requisito<input value={f.prerequisite} maxLength={200} onChange={e => set('prerequisite', e.target.value)} className={cx(FIELD, 'h-11')} /></label>
          <label className={L}>Observação<input value={f.notes} maxLength={300} onChange={e => set('notes', e.target.value)} className={cx(FIELD, 'h-11')} /></label>
        </div>
        <label className={L}>Recompensas <span className="font-normal text-[#8F81A8]">(uma por linha; prefixos opcionais: dinheiro:, veiculo:, desbloqueio:, conquista:)</span>
          <textarea value={f.rewards} rows={2} onChange={e => set('rewards', e.target.value)} placeholder={'dinheiro: $ 5.000\nColete leve'} className={cx(FIELD, 'resize-y py-2.5')} />
        </label>
        <label className={L}>Fonte da informação <span className="font-normal text-[#8F81A8]">(aparece no painel)</span>
          <input value={f.fonte} maxLength={300} onChange={e => set('fonte', e.target.value)} placeholder="Ex.: conferido no jogo (PS5)" className={cx(FIELD, 'h-11')} />
        </label>
        {error && <p role="alert" className="m-0 mt-3 text-sm font-semibold text-[#FF7EB6]">{error}</p>}
        <div className="sticky bottom-0 -mx-5 mt-5 flex gap-2 border-t border-[#2E1A47] bg-[#1A0E29] px-5 pb-1 pt-3">
          <button type="submit" className={cx(PRIMARY, 'flex-1')}><Check size={18} />{marker ? 'Salvar alterações' : doCatalogo ? 'Adicionar veículo' : 'Criar marcação'}</button>
          <button type="button" onClick={onClose} className={MODAL_BTN}>Cancelar</button>
        </div>
      </form>
    </Modal>
  );
}

/* ---------- 7.7c Modo editor: dados (JSON) e imagem do mapa-base ---------- */
function DatasetModal({ count, baseImage, downloads, toast, getExport, onImport, onRestore, onImage, onRemoveImage, onClose, veiculos }: {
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
        <p className="m-0 mb-2.5 text-sm text-[#C2B6D6]"><b className="text-[#F8F9FA]">{count}</b> marcações próprias · fonte: {source}. Exporte e publique como <code>data/markers.json</code> para todos verem. Os pontos das bases abertas não entram no arquivo: eles se atualizam sozinhos.</p>
        <div className="flex flex-wrap gap-2">
          <button className={MODAL_BTN} onClick={() => downloadText(downloads, 'markers.json', getExport(), toast)}><Download size={17} />Baixar markers.json</button>
          <button className={MODAL_BTN} onClick={copy}><Copy size={17} />Copiar JSON</button>
        </div>
      </section>
      <section className="border-t border-[#2E1A47] px-5 py-4">
        <h4 className={MODAL_H4}>Importar marcações</h4>
        <p className="m-0 mb-2.5 text-sm text-[#C2B6D6]">Substitui a cópia de trabalho. Aceita o arquivo completo ou só a lista de marcações; itens inválidos são ignorados.</p>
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
      <section className="border-t border-[#2E1A47] px-5 py-4">
        <h4 className={MODAL_H4}>Bases abertas</h4>
        <p className="m-0 mb-2.5 text-sm text-[#C2B6D6]">Os pontos chegam sozinhos destas bases (licenças abertas, com crédito). Pontos repetidos entre elas viram um só. Ponto que você editar vira seu; ponto que você excluir fica escondido.</p>
        <ul className="m-0 grid list-none gap-1.5 p-0 text-sm">
          {FONTES.map(f => (
            <li key={f.id} className="flex flex-wrap items-baseline justify-between gap-x-3 rounded-lg border border-[#2E1A47] px-3 py-2">
              <span><a className="font-semibold underline underline-offset-2 hover:text-[#00F5D4]" href={f.url} target="_blank" rel="noopener">{f.nome}</a> <span className="text-[#8F81A8]">· {f.licenca}</span></span>
              <span className="tabular-nums text-[#C2B6D6]">{f.total} pontos · {f.origem === 'embutida' ? 'embutida no site' : f.origem === 'arquivo' ? `arquivo do site${f.geradoEm ? ` (${f.geradoEm.slice(0, 10)})` : ''}` : 'baixada agora da fonte'}</span>
            </li>
          ))}
        </ul>
        <p className="m-0 mt-2 text-[13px] text-[#8F81A8]">Na última montagem: {MESCLA.adicionados} pontos novos e {MESCLA.juntados} juntados com outros iguais.{OCULTOS.size ? ` ${OCULTOS.size} escondidos pelo editor.` : ''}</p>
      </section>
      <section className="border-t border-[#2E1A47] px-5 py-4">
        <h4 className={MODAL_H4}>Catálogo de veículos</h4>
        <p className="m-0 mb-2.5 text-sm text-[#C2B6D6]">
          <b className="text-[#F8F9FA]">{veiculos.count}</b> veículos · fonte: {{ editor: 'cópia de trabalho do editor', arquivo: 'arquivo publicado data/veiculos.json', base: 'lista base (GTA Wiki)' }[VEIC_SOURCE]}.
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
      <section className="border-t border-[#2E1A47] px-5 py-4">
        <h4 className={MODAL_H4}>Imagem do mapa-base</h4>
        <p className="m-0 mb-2.5 text-sm text-[#C2B6D6]">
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
        <p className="m-0 mt-2 text-[13px] leading-relaxed text-[#8F81A8]">A largura vira 1000 unidades e a altura segue a proporção. Para publicar, coloque o arquivo em <code>public/mapa/</code>; o caminho já vai no campo “mapa” do JSON exportado.</p>
      </section>
      <section className="border-t border-[#2E1A47] px-5 pb-5 pt-4">
        <h4 className={MODAL_H4}>Restaurar originais</h4>
        <p className="m-0 mb-2.5 text-sm text-[#C2B6D6]">Descarta a cópia de trabalho e volta aos dados publicados (ou aos exemplos). Exporte antes se quiser guardar.</p>
        <button onClick={() => { if (!armed) { setArmed(true); return; } setArmed(false); onRestore(); }}
          className={cx('inline-flex h-11 items-center gap-2 rounded-xl px-4 font-semibold transition', FOCUS, armed ? 'bg-[#FF2A85] text-white' : 'border border-[#FF2A85]/45 bg-[#FF2A85]/10 text-[#FF7EB6]')}>
          <RotateCcw size={17} />{armed ? 'Confirmar: descartar edições' : 'Restaurar originais'}
        </button>
      </section>
    </Modal>
  );
}

/* ---------- 7.7d Conta (login Google + sincronização) ---------- */
function CloudModal({ cloud, onClose }: { cloud: ReturnType<typeof useCloudSync>; onClose(): void }) {
  const st = { desligado: 'Desligada', sincronizando: 'Sincronizando…', sincronizado: 'Tudo sincronizado', erro: 'Falha ao sincronizar (tentaremos de novo na próxima mudança)' }[cloud.status];
  return (
    <Modal title="Sincronizar progresso" onClose={onClose}>
      <div className="px-5 pb-5 pt-2">
        <p className="m-0 text-sm leading-relaxed text-[#C2B6D6]">O mapa é gratuito e funciona sem conta: seu progresso já fica salvo neste navegador. Entrar com Google só serve para levar achados, notas, marcadores e atalhos para outros aparelhos.</p>
        {cloud.session ? (
          <>
            <div className="mt-4 flex items-center gap-3 rounded-xl border border-[#2E1A47] bg-white/[.03] px-3 py-3">
              <Cloud size={20} className={cloud.status === 'erro' ? 'text-[#FF7B00]' : 'text-[#00F5D4]'} />
              <span className="min-w-0 flex-1"><b className="block truncate">{cloud.session.user.email}</b><small className="text-[13px] text-[#C2B6D6]">{st}</small></span>
            </div>
            <button onClick={() => { cloud.logout(); onClose(); }} className={cx(MODAL_BTN, 'mt-4')}><LogOut size={17} />Sair</button>
            <p className="m-0 mt-2 text-[13px] text-[#8F81A8]">Ao sair, o progresso continua neste navegador.</p>
          </>
        ) : (
          <button onClick={cloud.login} className={cx(PRIMARY, 'mt-4 w-full')}><LogIn size={18} />Entrar com Google</button>
        )}
        <p className="m-0 mt-4 text-[13px] text-[#8F81A8]">Saiba o que guardamos na <a className="underline underline-offset-4 hover:text-[#F8F9FA]" href="privacidade.html" target="_blank" rel="noopener">política de privacidade</a>.</p>
      </div>
    </Modal>
  );
}

function HelpModal({ onClose }: { onClose(): void }) {
  const KEYS: [string, string][] = [
    ['/', 'Buscar'], ['Esc', 'Fechar painel ou janela, cancelar marcador'], ['?', 'Abrir esta ajuda'],
    ['Duplo clique', 'Aproximar no ponto'], ['Roda do mouse', 'Zoom'], ['Arrastar', 'Mover o mapa'], ['Pinça', 'Zoom no celular'],
  ];
  const FAQ: [string, string][] = [
    ['Onde meu progresso fica salvo?', 'Neste navegador, automaticamente. Para levar a outro aparelho, use “Exportar / Importar Save”.'],
    ['Como marco um achado?', 'Abra o pin e toque em “Marcar como Concluído”, ou toque no círculo ao lado do item na lista da subcategoria.'],
    ['O que são marcadores pessoais?', 'Pins que só você vê, com nome, cor e nota. Use o botão de pin + no canto do mapa ou “Novo” no painel.'],
    ['Achei um ponto errado. E agora?', 'Abra o pin e use “Reportar problema neste ponto”.'],
    ['Como funciona a aba Platina?', 'Ela lista troféus. Os ligados ao mapa avançam sozinhos conforme você marca achados; os outros você marca à mão.'],
    ['Por que alguns pins viram um círculo com número?', 'É o agrupamento: pins vizinhos se juntam quando o mapa está afastado. Toque no número para aproximar, ou desligue em “Ferramentas › Agrupar pins próximos”.'],
    ['O que são Destaques e Meus atalhos?', 'Destaques são filtros prontos (ex.: Dinheiro rápido, Arsenal) que juntam subcategorias de várias categorias. Em Meus atalhos ficam as subcategorias que você marcou com estrela. O botão de alvo ao lado de cada categoria mostra só ela.'],
    ['Preciso pagar ou criar conta?', 'Não. Tudo é gratuito e funciona sem cadastro. O login com Google, quando disponível, só serve para sincronizar o progresso entre aparelhos.'],
    ['Como cadastro pontos reais?', 'Ligue “Ferramentas › Modo editor”. Clique no mapa para criar, use Editar/Mover/Excluir no painel do pin e exporte o JSON em “Dados e mapa-base”. Publique o arquivo como data/markers.json.'],
  ];
  return (
    <Modal title="Dúvidas e atalhos" onClose={onClose}>
      <div className="px-5 pb-5 pt-2">
        <h4 className={cx(MODAL_H4, 'mt-2 flex items-center gap-2')}><Keyboard size={16} />Atalhos</h4>
        <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
          {KEYS.map(([k, v]) => (
            <div key={k} className="contents">
              <dt><kbd className="ff-body inline-block min-w-8 rounded-md border border-[#2E1A47] bg-white/[.05] px-2 py-0.5 text-center text-[13px] font-semibold">{k}</kbd></dt>
              <dd className="m-0 text-[#C2B6D6]">{v}</dd>
            </div>
          ))}
        </dl>
        <h4 className={cx(MODAL_H4, 'mt-6 flex items-center gap-2')}><CircleHelp size={16} />Dúvidas frequentes</h4>
        <div className="grid gap-2">
          {FAQ.map(([q, a]) => (
            <details key={q} className="group rounded-xl border border-[#2E1A47] bg-white/[.03] px-3.5 py-2.5">
              <summary className="cursor-pointer list-none font-semibold marker:hidden [&::-webkit-details-marker]:hidden">
                <span className="flex items-center justify-between gap-3">{q}<ChevronDown size={16} className="shrink-0 text-[#8F81A8] transition-transform group-open:rotate-180" /></span>
              </summary>
              <p className="m-0 mt-2 text-sm leading-relaxed text-[#C2B6D6]">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </Modal>
  );
}

/* ---------- 7.8 Hooks utilitários ---------- */
function useMediaQuery(query: string) {
  const [match, setMatch] = useState(() => window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query), on = () => setMatch(mq.matches);
    mq.addEventListener('change', on); on();
    return () => mq.removeEventListener('change', on);
  }, [query]);
  return match;
}
function useToast() {
  const [toast, setToast] = useState<{ msg: string; n: number } | null>(null);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(null), 2800); return () => clearTimeout(t); }, [toast]);
  const show = useCallback((msg: string) => setToast(t => ({ msg, n: (t?.n ?? 0) + 1 })), []);
  return [toast, show] as const;
}

const STORAGE_KEY = 'gta6-leonida-mapa:v1';
/** Camadas grandes que começam ocultas (ligue na barra lateral): prédios do gtadb e pontos de ônibus. */
const OCULTAS_PADRAO: SubcategoryId[] = ['predio', 'onibus'];
/** Filtro de verdade = alguma subcategoria comum escondida (ligar/desligar as camadas grandes não conta como filtro). */
const temFiltroDeSub = (h: Set<SubcategoryId>) => [...h].some(s => !OCULTAS_PADRAO.includes(s));
interface SavedState {
  completed: string[]; hiddenSubs: SubcategoryId[]; status: StatusFilter; layer: MapLayer;
  notes: Record<string, string>; customMarkers: CustomMarker[]; manualTrophies: string[];
  clustering: boolean;
  favSubs?: SubcategoryId[];
  knownSubs?: SubcategoryId[]; // subcategorias que já existiam no último acesso (as novas que nascem ocultas entram ocultas)
  hideDone?: boolean; // legado do save v1
}
function loadSaved(): Partial<SavedState> {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') as Partial<SavedState>; } catch { return {}; }
}
const TROPHY_IDS = new Set(trophiesData.map(t => t.id));
const HEX = /^#[0-9a-f]{6}$/i;
function sanitizeNotes(raw: unknown): Record<string, string> {
  const out: Record<string, string> = {};
  if (raw && typeof raw === 'object' && !Array.isArray(raw))
    for (const [k, v] of Object.entries(raw as Record<string, unknown>)) if ((MARKER[k] || PENDENTE[k]) && typeof v === 'string' && v.trim()) out[k] = v.slice(0, 2000);
  return out;
}
function sanitizeCustom(raw: unknown): CustomMarker[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((x): CustomMarker[] => {
    if (!x || typeof x !== 'object') return [];
    const o = x as Record<string, unknown>, c = o.coordinates;
    if (typeof o.id !== 'string' || typeof o.title !== 'string' || !Array.isArray(c) || c.length !== 2 || !c.every(n => typeof n === 'number' && Number.isFinite(n))) return [];
    return [{
      id: o.id.slice(0, 40), title: o.title.slice(0, 80) || 'Sem nome', note: typeof o.note === 'string' ? o.note.slice(0, 2000) : '',
      color: typeof o.color === 'string' && HEX.test(o.color) ? o.color : '#FF2A85',
      coordinates: [clamp(Math.round(c[0] as number), -100, 1100), clamp(Math.round(c[1] as number), -100, 1100)],
      createdAt: typeof o.createdAt === 'string' ? o.createdAt : new Date().toISOString(),
    }];
  }).slice(0, 500);
}
const sanitizeTrophies = (raw: unknown) => (Array.isArray(raw) ? raw.filter((x): x is string => typeof x === 'string' && TROPHY_IDS.has(x)) : []);
const STATUSES: StatusFilter[] = ['todos', 'achados', 'faltam'];

/* =========================================================================
   4b. DATASET (arquivo JSON + cópia de trabalho do editor)
   ========================================================================= */
export interface MapConfig { imagem: string; largura: number; altura: number }
export interface DatasetFile { app: 'gta6-leonida-mapa'; tipo: 'dataset'; schemaVersion: 4; atualizadoEm: string; mapa: MapConfig | null; marcadores: MapMarker[]; ocultos?: string[] }
const DATA_KEY = 'gta6-leonida-dados:v2'; // v2: mapa oficial e condados reais
export let DATASET_MAP: MapConfig | null = null;
/** Mapa-base padrão: mapa oficial de Leonida (Rockstar Games), recortado na moldura (1755 × 2450 px). */
export const DEFAULT_MAP: MapConfig = { imagem: 'mapa/leonida-oficial.webp', largura: 1000, altura: 1396 };
export let DATASET_SOURCE: 'editor' | 'arquivo' | 'exemplos' = 'exemplos';
const REWARD_TYPES: Reward['type'][] = ['dinheiro', 'veiculo', 'item', 'desbloqueio', 'conquista'];
const STATUS_TYPES: MapMarker['status'][] = ['exemplo', 'nao-verificado', 'verificado'];
const str = (v: unknown, max = 2000) => (typeof v === 'string' ? v.slice(0, max) : '');

/** Valida e normaliza marcações vindas de JSON (arquivo, importação ou editor). */
export function sanitizeMarkers(raw: unknown): MapMarker[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>(), out: MapMarker[] = [];
  for (const x of raw) {
    if (!x || typeof x !== 'object') continue;
    const o = x as Record<string, unknown>, c = o.coordinates;
    const id = str(o.id, 80).trim(), sub = str(o.subcategory, 60);
    if (!id || seen.has(id) || !SUB[sub] || !Array.isArray(c) || c.length !== 2 || !c.every(n => typeof n === 'number' && Number.isFinite(n))) continue;
    const coords: Coords = [Math.round(c[0] as number), Math.round(c[1] as number)];
    const rq = (o.requirements && typeof o.requirements === 'object' ? o.requirements : {}) as Record<string, unknown>;
    const tw0 = rq.timeWindow as Record<string, unknown> | undefined;
    const region = (REGION[o.region as RegionId] ? o.region : regionAt(coords[0], coords[1])?.id ?? 'vice-city') as RegionId;
    const requirements: Requirements = {
      character: (['lucia', 'jason', 'ambos'] as Character[]).includes(rq.character as Character) ? rq.character as Character : 'ambos',
      ...(tw0 && typeof tw0.from === 'string' && typeof tw0.to === 'string' ? { timeWindow: { from: tw0.from.slice(0, 5), to: tw0.to.slice(0, 5) } } : {}),
      ...(Array.isArray(rq.weather) ? { weather: rq.weather.filter((w): w is Weather => typeof w === 'string' && w in WEATHER_LABEL) } : {}),
      ...(str(rq.prerequisite) ? { prerequisite: str(rq.prerequisite, 200) } : {}),
      ...(str(rq.notes) ? { notes: str(rq.notes, 300) } : {}),
    };
    const rewards = Array.isArray(o.rewards) ? o.rewards.flatMap((r): Reward[] => {
      if (!r || typeof r !== 'object') return [];
      const rr = r as Record<string, unknown>, label = str(rr.label, 120);
      return label ? [{ type: REWARD_TYPES.includes(rr.type as Reward['type']) ? rr.type as Reward['type'] : 'item', label }] : [];
    }) : [];
    seen.add(id);
    out.push({
      id, title: str(o.title, 120) || 'Sem título', region, category: SUB_CATEGORY[sub], subcategory: sub, coordinates: coords,
      description: str(o.description), howToSteps: Array.isArray(o.howToSteps) ? o.howToSteps.map(v => str(v, 400)).filter(Boolean).slice(0, 30) : [],
      requirements, rewards, status: STATUS_TYPES.includes(o.status as MapMarker['status']) ? o.status as MapMarker['status'] : 'nao-verificado',
      ...(typeof o.chapter === 'number' && o.chapter >= 0 && o.chapter <= 9 ? { chapter: Math.round(o.chapter) } : {}),
      ...(str(o.collection) ? { collection: str(o.collection, 80) } : {}),
      ...(Array.isArray(o.tags) ? { tags: o.tags.map(t => str(t, 40)).filter(Boolean).slice(0, 12) } : {}),
      ...sanitizeExtras(o),
    });
  }
  return out;
}
/** Caminho de imagem aceito: relativo (imagens/…) ou https. Nada de javascript:, data: etc. */
export function safeImageSrc(v: unknown): string {
  const src = str(v, 500).trim();
  if (!src || /\s/.test(src)) return '';
  if (/^[a-z][a-z0-9+.-]*:/i.test(src)) return /^https:\/\//i.test(src) ? src : '';
  return src.startsWith('//') ? '' : src;
}
/** Fotos, ficha, fonte e data de atualização (todos opcionais). */
function sanitizeExtras(o: Record<string, unknown>): Pick<MapMarker, 'midia' | 'ficha' | 'fonte' | 'fonteUrl' | 'atualizadoEm'> {
  const out: Pick<MapMarker, 'midia' | 'ficha' | 'fonte' | 'fonteUrl' | 'atualizadoEm'> = {};
  if (Array.isArray(o.midia)) {
    const midia = o.midia.flatMap((x): Midia[] => {
      if (!x || typeof x !== 'object') return [];
      const r = x as Record<string, unknown>, src = safeImageSrc(r.src);
      if (!src) return [];
      const legenda = str(r.legenda, 160).trim(), credito = str(r.credito, 120).trim();
      return [{ src, ...(legenda ? { legenda } : {}), ...(credito ? { credito } : {}) }];
    }).slice(0, 12);
    if (midia.length) out.midia = midia;
  }
  if (o.ficha && typeof o.ficha === 'object' && !Array.isArray(o.ficha)) {
    const ficha: Record<string, FichaValor> = {};
    for (const [k, v] of Object.entries(o.ficha as Record<string, unknown>).slice(0, 80)) {
      if (!/^[a-zA-Z0-9-]{1,40}$/.test(k)) continue;
      if (typeof v === 'string') { const t = v.trim().slice(0, 400); if (t) ficha[k] = t; }
      else if (typeof v === 'number' && Number.isFinite(v)) ficha[k] = v;
      else if (typeof v === 'boolean') ficha[k] = v;
      else if (Array.isArray(v)) { const a = v.map(x => str(x, 120).trim()).filter(Boolean).slice(0, 20); if (a.length) ficha[k] = a; }
    }
    if (Object.keys(ficha).length) out.ficha = ficha;
  }
  const fonte = str(o.fonte, 300).trim();
  if (fonte) out.fonte = fonte;
  const fonteUrl = str(o.fonteUrl, 300).trim();
  if (/^https:\/\/(gta\.wiki|gtadb\.org|github\.com|fbritoferreira\.github\.io)\//.test(fonteUrl) && !/[\s"'<>]/.test(fonteUrl)) out.fonteUrl = fonteUrl;
  if (typeof o.atualizadoEm === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(o.atualizadoEm)) out.atualizadoEm = o.atualizadoEm;
  return out;
}
function sanitizeMapConfig(raw: unknown): MapConfig | null {
  if (!raw || typeof raw !== 'object') return null;
  const o = raw as Record<string, unknown>;
  const imagem = str(o.imagem, 300), largura = Number(o.largura), altura = Number(o.altura);
  if (!imagem || /^\s*javascript:/i.test(imagem) || !(largura > 0) || !(altura > 0)) return null;
  return { imagem, largura, altura };
}
/** Aceita o arquivo completo ({ marcadores, mapa }) ou só uma lista de marcações. */
export function parseDatasetFile(raw: unknown): { markers: MapMarker[]; map: MapConfig | null } | null {
  if (Array.isArray(raw)) return { markers: sanitizeMarkers(raw), map: null };
  if (!raw || typeof raw !== 'object') return null;
  const o = raw as Record<string, unknown>;
  if (!Array.isArray(o.marcadores)) return null;
  if (Array.isArray(o.ocultos)) OCULTOS = new Set(o.ocultos.map(v => str(v, 80)).filter(Boolean).slice(0, 20000));
  return { markers: sanitizeMarkers(o.marcadores), map: sanitizeMapConfig(o.mapa) };
}
/** Arquivo de dados (cópia de trabalho e markers.json): só os pontos próprios; os das fontes se remontam sozinhos. */
export const datasetFile = (list: MapMarker[]): DatasetFile =>
  ({ app: 'gta6-leonida-mapa', tipo: 'dataset', schemaVersion: 4, atualizadoEm: new Date().toISOString(), mapa: DATASET_MAP, marcadores: soProprios(list), ...(OCULTOS.size ? { ocultos: [...OCULTOS] } : {}) });
function saveWorkingCopy(list: MapMarker[]) { localStorage.setItem(DATA_KEY, JSON.stringify(datasetFile(list))); }

/** Carrega os dados de base: arquivo publicado (data/markers.json) ou exemplos. */
/** Catálogo de veículos vindo de JSON (arquivo publicado, importação ou cópia do editor). */
export function sanitizeVeiculos(raw: unknown): MapMarker[] {
  const lista = Array.isArray(raw) ? raw : raw && typeof raw === 'object' && Array.isArray((raw as Record<string, unknown>).veiculos) ? (raw as Record<string, unknown[]>).veiculos : null;
  if (!lista) return [];
  const seen = new Set<string>(), out: MapMarker[] = [];
  for (const x of lista) {
    if (!x || typeof x !== 'object') continue;
    const o = x as Record<string, unknown>, id = str(o.id, 80).trim();
    if (!/^v-[a-z0-9-]{1,76}$/.test(id) || seen.has(id)) continue;
    const ex = sanitizeExtras(o), ci = classeIndex(ex.ficha?.classe);
    const rq = (o.requirements && typeof o.requirements === 'object' ? o.requirements : {}) as Record<string, unknown>;
    const tw0 = rq.timeWindow as Record<string, unknown> | undefined;
    seen.add(id);
    out.push({
      id, title: str(o.title, 120).trim() || 'Sem nome', region: 'vice-city', category: 'veiculos', subcategory: CLASSE_SUB(ci), coordinates: [0, 0],
      description: str(o.description), howToSteps: Array.isArray(o.howToSteps) ? o.howToSteps.map(v => str(v, 400)).filter(Boolean).slice(0, 30) : [],
      requirements: {
        character: (['lucia', 'jason', 'ambos'] as Character[]).includes(rq.character as Character) ? rq.character as Character : 'ambos',
        ...(tw0 && typeof tw0.from === 'string' && typeof tw0.to === 'string' ? { timeWindow: { from: tw0.from.slice(0, 5), to: tw0.to.slice(0, 5) } } : {}),
        ...(Array.isArray(rq.weather) ? { weather: rq.weather.filter((w): w is Weather => typeof w === 'string' && w in WEATHER_LABEL) } : {}),
        ...(str(rq.prerequisite) ? { prerequisite: str(rq.prerequisite, 200) } : {}),
        ...(str(rq.notes) ? { notes: str(rq.notes, 300) } : {}),
      },
      rewards: Array.isArray(o.rewards) ? o.rewards.flatMap((r): Reward[] => {
        if (!r || typeof r !== 'object') return [];
        const rr = r as Record<string, unknown>, label = str(rr.label, 120);
        return label ? [{ type: REWARD_TYPES.includes(rr.type as Reward['type']) ? rr.type as Reward['type'] : 'item', label }] : [];
      }) : [],
      status: STATUS_TYPES.includes(o.status as MapMarker['status']) ? o.status as MapMarker['status'] : 'nao-verificado',
      ...ex, ficha: { classe: CLASSES_VEICULO[ci], ...(ex.ficha ?? {}) }, semLocal: true, estreia: o.estreia === 'novo' ? 'novo' : 'retorno',
    });
  }
  return out;
}
/** Arquivo data/veiculos.json (só os campos que importam; categoria, posição etc. são deduzidos). */
export function veiculosFile(list: MapMarker[]) {
  return {
    app: 'gta6-leonida-mapa', tipo: 'veiculos', schemaVersion: 1, atualizadoEm: new Date().toISOString(),
    fonteDaLista: { ...VEICULOS_FONTE, nota: 'Nomes, variantes e classes vêm do GTA Wiki sob CC BY-NC-SA 3.0; este arquivo segue sob a mesma licença.' },
    veiculos: list.map(m => ({
      id: m.id, title: m.title, estreia: m.estreia, status: m.status,
      ...(m.description ? { description: m.description } : {}), ...(m.howToSteps.length ? { howToSteps: m.howToSteps } : {}),
      ...(m.requirements.character !== 'ambos' || m.requirements.timeWindow || m.requirements.weather?.length || m.requirements.prerequisite || m.requirements.notes ? { requirements: m.requirements } : {}),
      ...(m.rewards.length ? { rewards: m.rewards } : {}),
      ...(m.ficha ? { ficha: m.ficha } : {}), ...(m.midia ? { midia: m.midia } : {}),
      ...(m.fonte ? { fonte: m.fonte } : {}), ...(m.atualizadoEm ? { atualizadoEm: m.atualizadoEm } : {}),
    })),
  };
}
const VEIC_KEY = 'gta6-leonida-veiculos:v1';
const saveVeiculosCopy = (list: MapMarker[]) => localStorage.setItem(VEIC_KEY, JSON.stringify(veiculosFile(list)));
const clearVeiculosCopy = () => { try { localStorage.removeItem(VEIC_KEY); } catch { /* ignore */ } };
async function loadBaseVeiculos() {
  try {
    const r = await fetch('data/veiculos.json', { cache: 'no-cache' });
    if (r.ok) { const list = sanitizeVeiculos(await r.json()); if (list.length) { setVeiculos(list); VEIC_SOURCE = 'arquivo'; return; } }
  } catch { /* sem arquivo publicado: fica a lista base */ }
  setVeiculos(DEFAULT_VEICULOS); VEIC_SOURCE = 'base';
}
async function loadVeiculos() {
  try {
    const list = sanitizeVeiculos(JSON.parse(localStorage.getItem(VEIC_KEY) || 'null'));
    if (list.length) { setVeiculos(list); VEIC_SOURCE = 'editor'; return; }
  } catch { /* sem cópia de trabalho */ }
  await loadBaseVeiculos();
}
async function loadBaseDataset() {
  try {
    const r = await fetch('data/markers.json', { cache: 'no-cache' });
    if (r.ok) {
      const d = parseDatasetFile(await r.json());
      if (d && d.markers.length) { setDataset(d.markers); DATASET_MAP = d.map; DATASET_SOURCE = 'arquivo'; return; }
    }
  } catch { /* sem arquivo publicado */ }
  setDataset(DEFAULT_MARKERS); DATASET_MAP = null; DATASET_SOURCE = 'exemplos';
}
const comFonte = (ms: MapMarker[], id: string) => ms.map(m => ({ ...m, tags: [...new Set([...(m.tags ?? []), 'fonte-externa', id])] }));
async function fetchComPrazo(url: string, ms: number, init?: RequestInit) {
  const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), ms);
  try { return await fetch(url, { ...init, signal: ctl.signal }); } finally { clearTimeout(t); }
}
/** Bases abertas publicadas junto com o site (data/fontes/index.json, gerado por scripts/importar-fontes.mjs). */
async function carregarFontesLocais(): Promise<boolean> {
  try {
    const r = await fetchComPrazo('data/fontes/index.json', 4000, { cache: 'no-cache' });
    if (!r.ok) return false;
    const idx = await r.json() as { fontes?: Record<string, unknown>[] };
    const novas: typeof EXTRAS = [];
    for (const f of Array.isArray(idx.fontes) ? idx.fontes : []) {
      const id = str(f.id, 40), arquivo = str(f.arquivo, 80);
      if (!/^[a-z0-9-]{2,40}$/.test(id) || !/^[a-z0-9-]+\.json$/.test(arquivo) || id === 'gtadb') continue;
      try {
        const rr = await fetchComPrazo('data/fontes/' + arquivo, 15000, { cache: 'no-cache' });
        if (!rr.ok) continue;
        const j = await rr.json() as { marcadores?: unknown };
        const ms = comFonte(sanitizeMarkers(j.marcadores), id);
        novas.push({ info: { id, nome: str(f.nome, 80) || id, licenca: str(f.licenca, 40), url: safeUrl(str(f.url, 300)), credito: str(f.credito, 200), total: ms.length, origem: 'arquivo', geradoEm: str(f.geradoEm, 40) || undefined }, marcadores: ms });
      } catch { /* arquivo com problema: segue sem ele */ }
    }
    if (!novas.length) return false;
    EXTRAS = [EXTRAS[0], ...novas]; FONTES = EXTRAS.map(e => e.info);
    // "tem a base local" = tem a Open GTA 6 Map; sem ela (antes do primeiro Action), o site ainda baixa da fonte
    return novas.some(n => n.info.id === FONTE_OPENGTA6.id);
  } catch { return false; }
}
/** Sem arquivo local: baixa a base aberta direto da fonte e converte no navegador (em segundo plano). */
async function carregarFontesRemotas(): Promise<boolean> {
  if ((import.meta.env as Record<string, unknown> | undefined)?.VITE_FONTES_REMOTAS === '0') return false;
  try {
    const r = await fetchComPrazo(FONTE_OPENGTA6.dados, 20000, { cache: 'force-cache' });
    if (!r.ok) return false;
    const { marcadores } = converterOpenGta6(await r.json());
    const ms = comFonte(sanitizeMarkers(marcadores), FONTE_OPENGTA6.id);
    if (!ms.length) return false;
    // junta às bases locais que já vieram (ex.: GTA Wiki), trocando só a Open GTA 6 Map
    EXTRAS = [...EXTRAS.filter(e => e.info.id !== FONTE_OPENGTA6.id), { info: { id: FONTE_OPENGTA6.id, nome: FONTE_OPENGTA6.nome, licenca: FONTE_OPENGTA6.licenca, url: FONTE_OPENGTA6.url, credito: FONTE_OPENGTA6.credito, total: ms.length, origem: 'remota' }, marcadores: ms }];
    FONTES = EXTRAS.map(e => e.info);
    return true;
  } catch { return false; }
}
function safeUrl(u: string) { return /^https:\/\/[^\s"'<>]+$/.test(u) ? u : ''; }
/**
 * Para scripts em Node (scripts/gerar-paginas.mjs, páginas do guia para buscadores):
 * registra as bases já lidas do disco e monta o conjunto do mesmo jeito que o app.
 */
export function montarConjunto(proprios: unknown, fontes: { id: string; nome?: string; licenca?: string; url?: string; credito?: string; marcadores: unknown }[] = []) {
  const novas = fontes.filter(f => /^[a-z0-9-]{2,40}$/.test(f.id) && f.id !== 'gtadb').map(f => {
    const ms = comFonte(sanitizeMarkers(f.marcadores), f.id);
    return { info: { id: f.id, nome: f.nome || f.id, licenca: f.licenca ?? '', url: safeUrl(f.url ?? ''), credito: f.credito ?? '', total: ms.length, origem: 'arquivo' as const }, marcadores: ms };
  });
  EXTRAS = [EXTRAS[0], ...novas]; FONTES = EXTRAS.map(e => e.info);
  setDataset(sanitizeMarkers(proprios));
  return { marcadores: markersData, pendentes: pendentesData, fontes: FONTES };
}

/** Inicialização: login (retorno do OAuth) + dados. Chamado em main.tsx antes do render. */
export async function bootstrap() {
  await completeOAuthRedirect();
  await Promise.race([loadLocalImages(), new Promise(r => setTimeout(r, 1500))]); // fotos enviadas no editor (nunca trava a abertura)
  const marcacoes = async () => {
    try {
      const d = parseDatasetFile(JSON.parse(localStorage.getItem(DATA_KEY) || 'null'));
      if (d && d.markers.length) { setDataset(d.markers); DATASET_MAP = d.map; DATASET_SOURCE = 'editor'; return; }
    } catch { /* sem cópia de trabalho */ }
    await loadBaseDataset();
  };
  const [temLocal] = await Promise.all([carregarFontesLocais(), marcacoes(), loadVeiculos()]);
  setDataset(markersData); // junta as fontes que chegaram
  if (!temLocal) void carregarFontesRemotas().then(ok => { if (ok) { setDataset(markersData); window.dispatchEvent(new Event('leonida:fontes')); } });
}

/* ---------- IndexedDB: imagem do mapa base e fotos dos pins enviadas no editor ---------- */
type StoredImage = { blob: Blob; w: number; h: number; nome: string };
let idbConn: Promise<IDBDatabase> | null = null;
function idbOpen(): Promise<IDBDatabase> {
  if (!idbConn) idbConn = new Promise((resolve, reject) => {
    try {
      const open = indexedDB.open('gta6-leonida', 1);
      open.onupgradeneeded = () => open.result.createObjectStore('arquivos');
      open.onerror = () => { idbConn = null; reject(open.error); };
      open.onsuccess = () => resolve(open.result);
    } catch (e) { idbConn = null; reject(e); }
  });
  return idbConn;
}
function idb<T>(mode: IDBTransactionMode, fn: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  return idbOpen().then(db => new Promise<T>((resolve, reject) => {
    const req = fn(db.transaction('arquivos', mode).objectStore('arquivos'));
    req.onsuccess = () => resolve(req.result); req.onerror = () => reject(req.error);
  }));
}
/*
 * Fotos dos pins enviadas no editor: ficam no IndexedDB com a chave
 * "img:<caminho>" (ex.: img:imagens/carro-1a2b.webp). O pin guarda só o
 * caminho; aqui o caminho vira um blob: URL até a foto ser publicada em
 * public/imagens/ (o editor exporta um .zip com todas).
 */
const LOCAL_IMG = new Map<string, string>();
export const imgSrc = (src: string) => LOCAL_IMG.get(src) ?? src;
const IMG_PREFIX = 'img:';
function listLocalImages(): Promise<{ path: string; blob: Blob }[]> {
  return idbOpen().then(db => new Promise((resolve, reject) => {
    const out: { path: string; blob: Blob }[] = [];
    const req = db.transaction('arquivos', 'readonly').objectStore('arquivos').openCursor();
    req.onsuccess = () => {
      const cur = req.result;
      if (!cur) { resolve(out); return; }
      const k = String(cur.key), v = cur.value as { blob?: Blob } | undefined;
      if (k.startsWith(IMG_PREFIX) && v?.blob instanceof Blob) out.push({ path: k.slice(IMG_PREFIX.length), blob: v.blob });
      cur.continue();
    };
    req.onerror = () => reject(req.error);
  }));
}
export async function loadLocalImages() {
  try { for (const { path, blob } of await listLocalImages()) if (!LOCAL_IMG.has(path)) LOCAL_IMG.set(path, URL.createObjectURL(blob)); }
  catch { /* sem IndexedDB: as fotos enviadas só valem nesta sessão */ }
}
async function saveLocalImage(path: string, blob: Blob) {
  LOCAL_IMG.set(path, URL.createObjectURL(blob));
  try { await idb('readwrite', s => s.put({ blob }, IMG_PREFIX + path)); } catch { /* fica só na memória */ }
}
async function deleteLocalImage(path: string) {
  const u = LOCAL_IMG.get(path); if (u) URL.revokeObjectURL(u);
  LOCAL_IMG.delete(path);
  try { await idb('readwrite', s => s.delete(IMG_PREFIX + path)); } catch { /* ignore */ }
}
/** Reduz a foto (lado maior até 1600 px) e converte para WebP (ou JPEG, se o navegador não gerar WebP). */
async function prepararFoto(file: File, max = 1600): Promise<{ blob: Blob; ext: string; w: number; h: number }> {
  const bmp = await createImageBitmap(file);
  const sc = Math.min(1, max / Math.max(bmp.width, bmp.height)), w = Math.round(bmp.width * sc), h = Math.round(bmp.height * sc);
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  const g = cv.getContext('2d'); if (!g) throw new Error('canvas');
  g.imageSmoothingQuality = 'high'; g.drawImage(bmp, 0, 0, w, h); bmp.close();
  const toBlob = (type: string) => new Promise<Blob | null>(r => cv.toBlob(r, type, 0.86));
  let blob = await toBlob('image/webp'), ext = 'webp';
  if (!blob || blob.type !== 'image/webp') { blob = await toBlob('image/jpeg'); ext = 'jpg'; }
  if (!blob) throw new Error('falha ao converter');
  return { blob, ext, w, h };
}
/* .zip simples (sem compressão: as fotos já vêm comprimidas) para publicar as fotos de uma vez. */
const CRC_TABLE = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
const crc32 = (d: Uint8Array) => { let c = 0xFFFFFFFF; for (let i = 0; i < d.length; i++) c = CRC_TABLE[(c ^ d[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
export async function makeZip(files: { name: string; blob: Blob }[]): Promise<Blob> {
  const enc = new TextEncoder(), parts: BlobPart[] = [], central: Uint8Array[] = [];
  let offset = 0;
  const now = new Date(), dosTime = (now.getHours() << 11) | (now.getMinutes() << 5) | (now.getSeconds() >> 1);
  const dosDate = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
  for (const f of files) {
    const data = new Uint8Array(await f.blob.arrayBuffer()), name = enc.encode(f.name), crc = crc32(data);
    const lh = new DataView(new ArrayBuffer(30));
    lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true); lh.setUint16(8, 0, true);
    lh.setUint16(10, dosTime, true); lh.setUint16(12, dosDate, true); lh.setUint32(14, crc, true);
    lh.setUint32(18, data.length, true); lh.setUint32(22, data.length, true); lh.setUint16(26, name.length, true); lh.setUint16(28, 0, true);
    parts.push(lh.buffer, name, data);
    const ch = new DataView(new ArrayBuffer(46));
    ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true); ch.setUint16(10, 0, true);
    ch.setUint16(12, dosTime, true); ch.setUint16(14, dosDate, true); ch.setUint32(16, crc, true); ch.setUint32(20, data.length, true);
    ch.setUint32(24, data.length, true); ch.setUint16(28, name.length, true); ch.setUint32(42, offset, true);
    const entry = new Uint8Array(46 + name.length); entry.set(new Uint8Array(ch.buffer), 0); entry.set(name, 46); central.push(entry);
    offset += 30 + name.length + data.length;
  }
  const size = central.reduce((a, c) => a + c.length, 0), end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true);
  end.setUint32(12, size, true); end.setUint32(16, offset, true);
  return new Blob([...parts, ...central, end.buffer] as BlobPart[], { type: 'application/zip' });
}
const loadStoredImage = () => idb<StoredImage | undefined>('readonly', s => s.get('mapa-base') as IDBRequest<StoredImage | undefined>);
const saveStoredImage = (img: StoredImage) => idb('readwrite', s => s.put(img, 'mapa-base'));
const deleteStoredImage = () => idb('readwrite', s => s.delete('mapa-base'));
export type BaseImage = { url: string; w: number; h: number; origem: 'navegador' | 'arquivo' | 'oficial' };
/** Imagem definida pelos dados (campo "mapa") ou, sem ela, o mapa oficial. */
export function datasetBaseImage(): BaseImage {
  const m = DATASET_MAP ?? DEFAULT_MAP;
  return { url: m.imagem, w: m.largura, h: m.altura, origem: DATASET_MAP ? 'arquivo' : 'oficial' };
}

/* =========================================================================
   4c. NUVEM (Supabase via REST, sem SDK). Ativa só com as variáveis
   VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY (veja .env.example e README).
   ========================================================================= */
const ENV: Record<string, string | undefined> = (import.meta as unknown as { env?: Record<string, string | undefined> }).env ?? {};
const SUPA_URL = (ENV.VITE_SUPABASE_URL ?? '').replace(/\/$/, '');
/*
 * Mapa detalhado: blocos do projeto gtadb.org (dados sob CC BY 4.0 — crédito:
 * "gtadb.org and all contributors"). O gtadb pede para não buscar mídia ao vivo
 * do site deles, então os blocos vêm do repositório público no GitHub, num
 * commit fixo, ou de uma cópia própria apontada por VITE_TILES_URL
 * (scripts/baixar-tiles.mjs baixa os blocos pelo git).
 * O alinhamento com as unidades do mapa (pôster 1000 × 1396) foi medido por
 * correspondência de pontos (SIFT) entre o pôster oficial e o mapa do gtadb.
 */
const GTADB_COMMIT = '3e7fac70f7cfef612d5958ba2253133e60095e26';
export const GTADB_TILES: TileSet = {
  url: ENV.VITE_TILES_URL || `https://raw.githubusercontent.com/rolux/gtadb.org/${GTADB_COMMIT}/maps/tiles/6/day/{z}/{z},{y},{x}.jpg`,
  ax: 0.447038, bx: 175.4749, ay: 0.446994, by: 174.9066,
  ranges: { 0: [[0, 0], [2, 3]], 1: [[1, 1], [5, 6]], 2: [[2, 2], [10, 12]], 3: [[4, 4], [20, 25]], 4: [[8, 8], [41, 51]], 5: [[17, 17], [83, 103]], 6: [[34, 34], [167, 206]] },
  maxZ: 6, baseZ: 1, ocean: '#2F90B0',
};
export const tileUrl = (t: TileSet, z: number, x: number, y: number) => t.url.replaceAll('{z}', String(z)).replaceAll('{x}', String(x)).replaceAll('{y}', String(y));
/** Retângulo de um bloco em unidades do mapa (com uma sobra mínima contra frestas). */
function tileRect(t: TileSet, z: number, x: number, y: number, pad = 0) {
  const n = 256 / 2 ** z;
  return { x: (x * n - t.bx) / t.ax - pad, y: (y * n - t.by) / t.ay - pad, w: n / t.ax + 2 * pad, h: n / t.ay + 2 * pad };
}
const SUPA_KEY = ENV.VITE_SUPABASE_ANON_KEY ?? '';
export const CLOUD_ENABLED = !!(SUPA_URL && SUPA_KEY);
const SESSION_KEY = 'gta6-leonida-sessao:v1';
type Session = { access_token: string; refresh_token: string; expires_at: number; user: { id: string; email: string } };
export interface CloudData { completed: string[]; notes: Record<string, string>; customMarkers: CustomMarker[]; manualTrophies: string[]; favSubs: string[] }

async function supa<T = unknown>(path: string, init: RequestInit = {}, token?: string): Promise<T | null> {
  const r = await fetch(SUPA_URL + path, {
    ...init, headers: { apikey: SUPA_KEY, Authorization: `Bearer ${token ?? SUPA_KEY}`, 'Content-Type': 'application/json', ...(init.headers as Record<string, string> | undefined) },
  });
  if (!r.ok) throw new Error(`Supabase ${r.status}`);
  const text = await r.text();
  return text ? JSON.parse(text) as T : null;
}
const loadSession = (): Session | null => { try { return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null'); } catch { return null; } };
const saveSession = (s: Session | null) => { try { if (s) localStorage.setItem(SESSION_KEY, JSON.stringify(s)); else localStorage.removeItem(SESSION_KEY); } catch { /* ignore */ } };
function loginWithGoogle() {
  location.href = `${SUPA_URL}/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent(location.origin + location.pathname)}`;
}
/** Lê os tokens que o Supabase devolve no #fragmento depois do login Google. */
async function completeOAuthRedirect() {
  if (!CLOUD_ENABLED || !location.hash.includes('access_token=')) return;
  const h = new URLSearchParams(location.hash.slice(1));
  try { history.replaceState(null, '', location.pathname + location.search); } catch { /* ignore */ }
  const access_token = h.get('access_token') ?? '';
  try {
    const user = await supa<{ id: string; email: string }>('/auth/v1/user', {}, access_token);
    if (user) saveSession({ access_token, refresh_token: h.get('refresh_token') ?? '', expires_at: Date.now() / 1000 + Number(h.get('expires_in') ?? 3600), user: { id: user.id, email: user.email } });
  } catch { /* token inválido: segue sem login */ }
}
async function freshSession(s: Session): Promise<Session> {
  if (s.expires_at - 60 > Date.now() / 1000) return s;
  const d = await supa<{ access_token: string; refresh_token: string; expires_in: number }>('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: JSON.stringify({ refresh_token: s.refresh_token }) });
  if (!d) throw new Error('refresh');
  const n = { ...s, access_token: d.access_token, refresh_token: d.refresh_token, expires_at: Date.now() / 1000 + d.expires_in };
  saveSession(n); return n;
}
async function pullCloud(s: Session) {
  const rows = await supa<{ data: CloudData }[]>(`/rest/v1/progresso?select=data&user_id=eq.${encodeURIComponent(s.user.id)}`, {}, s.access_token);
  return rows?.[0]?.data ?? null;
}
async function pushCloud(s: Session, data: CloudData) {
  await supa('/rest/v1/progresso?on_conflict=user_id', {
    method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
    body: JSON.stringify({ user_id: s.user.id, data, updated_at: new Date().toISOString() }),
  }, s.access_token);
}
export async function sendCloudReport(report: Record<string, unknown>) {
  const s = loadSession();
  await supa('/rest/v1/relatorios', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: JSON.stringify({ ...report, user_id: s?.user.id ?? null }) }, s?.access_token);
}
/** Junta o progresso local com o da nuvem sem perder nada (união; em conflito, o local vence). */
function mergeCloud(local: CloudData, remote: Partial<CloudData>): CloudData {
  const custom = new Map<string, CustomMarker>();
  sanitizeCustom(remote.customMarkers).forEach(c => custom.set(c.id, c));
  local.customMarkers.forEach(c => custom.set(c.id, c));
  return {
    completed: [...new Set([...(Array.isArray(remote.completed) ? remote.completed.filter(x => typeof x === 'string') : []), ...local.completed])],
    notes: { ...sanitizeNotes(remote.notes), ...local.notes },
    customMarkers: [...custom.values()],
    manualTrophies: [...new Set([...sanitizeTrophies(remote.manualTrophies), ...local.manualTrophies])],
    favSubs: [...new Set([...(Array.isArray(remote.favSubs) ? remote.favSubs.filter(s => typeof s === 'string' && SUB[s]) : []), ...local.favSubs])],
  };
}
type CloudStatus = 'desligado' | 'sincronizando' | 'sincronizado' | 'erro';
function useCloudSync(snapshot: CloudData, apply: (d: CloudData) => void) {
  const [session, setSession] = useState<Session | null>(() => (CLOUD_ENABLED ? loadSession() : null));
  const [status, setStatus] = useState<CloudStatus>('desligado');
  const ready = useRef(false);
  const snapRef = useRef(snapshot); snapRef.current = snapshot;
  const applyRef = useRef(apply); applyRef.current = apply;
  useEffect(() => {
    if (!session) { ready.current = false; return; }
    let alive = true;
    (async () => {
      try {
        setStatus('sincronizando');
        const s = await freshSession(session);
        const remote = await pullCloud(s);
        if (!alive) return;
        if (remote) applyRef.current(mergeCloud(snapRef.current, remote));
        ready.current = true;
        await pushCloud(s, remote ? mergeCloud(snapRef.current, remote) : snapRef.current);
        if (alive) setStatus('sincronizado');
      } catch { if (alive) setStatus('erro'); }
    })();
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.user.id]);
  useEffect(() => {
    if (!session || !ready.current) return;
    const t = setTimeout(async () => {
      try { setStatus('sincronizando'); const s = await freshSession(session); await pushCloud(s, snapshot); setStatus('sincronizado'); }
      catch { setStatus('erro'); }
    }, 1500);
    return () => clearTimeout(t);
  }, [snapshot, session]);
  return {
    enabled: CLOUD_ENABLED, session, status,
    login: loginWithGoogle,
    logout: () => { saveSession(null); setSession(null); setStatus('desligado'); },
  };
}

/* =========================================================================
   8. APP
   ========================================================================= */
export default function App() {
  const [saved] = useState(loadSaved);
  // ids desconhecidos são mantidos: o progresso sobrevive a trocas do arquivo de dados
  const [completed, setCompleted] = useState(() => new Set((Array.isArray(saved.completed) ? saved.completed : []).filter((id): id is string => typeof id === 'string').slice(0, 20000)));
  const [hiddenSubs, setHiddenSubs] = useState(() => {
    const h = new Set((Array.isArray(saved.hiddenSubs) ? saved.hiddenSubs : []).filter(s => SUB[s]));
    const conhecidas = new Set(Array.isArray(saved.knownSubs) ? saved.knownSubs : []);
    OCULTAS_PADRAO.forEach(s => { if (!conhecidas.has(s)) h.add(s); });
    return h;
  });
  const [status, setStatus] = useState<StatusFilter>(() => (saved.status && STATUSES.includes(saved.status) ? saved.status : saved.hideDone ? 'faltam' : 'todos'));
  const [layer, setLayer] = useState<MapLayer>(saved.layer && LAYERS.some(l => l.id === saved.layer) ? saved.layer : 'detalhado');
  const [notes, setNotes] = useState(() => sanitizeNotes(saved.notes));
  const [customMarkers, setCustomMarkers] = useState(() => sanitizeCustom(saved.customMarkers));
  const [manualTrophies, setManualTrophies] = useState(() => new Set(sanitizeTrophies(saved.manualTrophies)));
  const [clustering, setClustering] = useState(saved.clustering !== false);
  const [stress, setStress] = useState(false);
  const [favSubs, setFavSubs] = useState(() => new Set((saved.favSubs ?? []).filter(s => SUB[s])));
  const [chapter, setChapter] = useState<number | null>(null);
  const [dataVersion, setDataVersion] = useState(0);
  const [editor, setEditor] = useState(false);
  const [editorTarget, setEditorTarget] = useState<null | { coordinates: Coords; id?: string; catalogo?: boolean }>(null);
  const [moving, setMoving] = useState<string | null>(null);
  const [baseImage, setBaseImage] = useState<BaseImage | null>(datasetBaseImage);
  /*
   * Mapa detalhado: antes de usar, testa se um bloco carrega (sem rede, ou em
   * ambientes que bloqueiam imagens externas, cai no pôster oficial).
   */
  const [tilesStatus, setTilesStatus] = useState<'testando' | 'ok' | 'falhou'>('testando');
  useEffect(() => {
    const img = new Image(), [[x, y]] = GTADB_TILES.ranges[GTADB_TILES.baseZ];
    let alive = true;
    const end = (st: 'ok' | 'falhou') => { if (alive) { alive = false; setTilesStatus(st); } };
    const timer = window.setTimeout(() => end('falhou'), 8000);
    img.onload = () => end('ok'); img.onerror = () => end('falhou');
    img.src = tileUrl(GTADB_TILES, GTADB_TILES.baseZ, x + 2, y + 2);
    return () => { alive = false; clearTimeout(timer); };
  }, []);
  const officialBase = !baseImage || baseImage.origem === 'oficial'; // os blocos só se alinham ao mapa oficial
  const tiles = officialBase && layer !== 'poster' && tilesStatus === 'ok' ? GTADB_TILES : null;
  const lastSub = useRef<SubcategoryId>('principal');
  const [tab, setTab] = useState<SidebarTab>('leonida');
  const [region, setRegion] = useState<RegionId | 'todas'>('todas');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [pinsHidden, setPinsHidden] = useState(false);
  const [modal, setModal] = useState<null | 'progresso' | 'save' | 'ajuda' | 'dados' | 'conta'>(null);
  const [placing, setPlacing] = useState(false);
  const [customEdit, setCustomEdit] = useState<null | { coordinates: Coords; id?: string }>(null);
  const [reportFor, setReportFor] = useState<string | null>(null);
  const isMobile = useMediaQuery('(max-width: 767px)');
  const [sidebarOpen, setSidebarOpen] = useState(() => !window.matchMedia('(max-width: 767px)').matches);
  const [toast, showToast] = useToast();
  const [downloads, setDownloads] = useState<DownloadsApi | null>(null);
  const mapRef = useRef<MapHandle>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const selectedRef = useRef(selectedId);
  selectedRef.current = selectedId;
  const placingRef = useRef(placing);
  placingRef.current = placing;
  const standalone = useMemo(() => { try { return window.top === window.self; } catch { return false; } }, []);

  // salva automaticamente no localStorage (só ids, notas e preferências)
  useEffect(() => {
    const data: SavedState = { completed: [...completed].filter(id => !id.startsWith('teste-')), hiddenSubs: [...hiddenSubs], status, layer, notes, customMarkers, manualTrophies: [...manualTrophies], clustering, favSubs: [...favSubs], knownSubs: ALL_SUBS };
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch { /* storage indisponível */ }
  }, [completed, hiddenSubs, status, layer, notes, customMarkers, manualTrophies, clustering, favSubs]);

  // nuvem (opcional): só aparece com Supabase configurado
  const cloudSnapshot = useMemo<CloudData>(() => ({
    completed: [...completed].filter(id => !id.startsWith('teste-')), notes, customMarkers, manualTrophies: [...manualTrophies], favSubs: [...favSubs],
  }), [completed, notes, customMarkers, manualTrophies, favSubs]);
  const cloud = useCloudSync(cloudSnapshot, d => {
    setCompleted(new Set(d.completed)); setNotes(d.notes); setCustomMarkers(d.customMarkers);
    setManualTrophies(new Set(d.manualTrophies)); setFavSubs(new Set(d.favSubs));
  });

  // imagem do mapa-base: a enviada no editor (IndexedDB) tem prioridade sobre a dos dados / mapa oficial
  useEffect(() => {
    let alive = true;
    loadStoredImage().then(img => {
      if (alive && img) setBaseImage({ url: URL.createObjectURL(img.blob), w: img.w, h: img.h, origem: 'navegador' });
    }, () => undefined);
    return () => { alive = false; };
  }, []);

  // capacidade de download do Claude (fora do Claude, o botão usa download nativo)
  useEffect(() => {
    let alive = true;
    const tryInit = () => { if (window.claude?.use) window.claude.use('downloads').then(d => { if (alive && d) setDownloads(d as DownloadsApi); }, () => {}); };
    tryInit(); const t = setTimeout(tryInit, 1500);
    return () => { alive = false; clearTimeout(t); };
  }, []);

  const noteIds = useMemo(() => new Set(Object.keys(notes).filter(k => notes[k].trim())), [notes]);
  const scope = TAB_SCOPE[tab];
  const visibleMarkers = useMemo(() => {
    const q = norm(query.trim());
    const source = stress ? markersData.concat(getStressMarkers()) : markersData;
    return source.filter(m => m.id === selectedId || (
      (!scope || scope.includes(m.category)) &&
      !hiddenSubs.has(m.subcategory) &&
      (region === 'todas' || m.region === region) &&
      (status === 'todos' || (status === 'achados') === completed.has(m.id)) &&
      (chapter === null || m.category !== 'historia' || m.chapter === chapter) &&
      (!q || (SEARCH_INDEX.get(m.id) ?? norm(m.title)).includes(q))));
  }, [query, hiddenSubs, region, status, completed, selectedId, scope, stress, chapter, dataVersion]); // eslint-disable-line react-hooks/exhaustive-deps
  const activeFilters = Number(temFiltroDeSub(hiddenSubs)) + Number(region !== 'todas') + Number(status !== 'todos') + Number(!!query.trim()) + Number(pinsHidden) + Number(chapter !== null);

  const openMarker = useCallback((id: string, fly = true) => {
    const m = findMarker(id); if (!m) return;
    setPlacing(false); setMoving(null);
    setSelectedId(id);
    if (fly && !m.semLocal && !m.pendente) mapRef.current?.flyTo(m, { drawer: true });
    if (location.hash.slice(1) !== id) { try { location.replace('#' + id); } catch { /* sandbox */ } }
  }, []);
  const closeDrawer = useCallback(() => {
    setSelectedId(null);
    if (location.hash) { try { location.replace('#'); } catch { /* sandbox */ } }
  }, []);
  const closeSidebarOnMobile = () => { if (isMobile) setSidebarOpen(false); };
  const toggleDone = useCallback((id: string) => {
    const had = completed.has(id);
    setCompleted(prev => { const n = new Set(prev); if (had) n.delete(id); else n.add(id); return n; });
    if (VEICULO[id]) {
      const n = veiculosData.filter(m => completed.has(m.id)).length + (had ? -1 : 1);
      showToast(had ? 'Desmarcado' : `Já dirigi! ${n} de ${veiculosData.length} veículos`);
      return;
    }
    const m0 = MARKER[id] ?? PENDENTE[id];
    if (!m0) return;
    if (!contaNoProgresso(m0)) { showToast(had ? 'Marcação desfeita' : 'Marcado como visitado (não conta para os 100%)'); return; }
    const novo = new Set(completed); if (had) novo.delete(id); else novo.add(id);
    const sub = progressoDe([m0.subcategory], novo), geral = progressoDe(ALL_SUBS, novo);
    showToast(had ? 'Marcação desfeita' : `${m0.pendente ? 'Encontrado' : 'Concluído'}! ${SUB[m0.subcategory].label}: ${sub.done} de ${sub.total} · geral ${geral.done} de ${geral.total}`);
  }, [completed, showToast]);
  const setNote = useCallback((id: string, text: string) => setNotes(prev => {
    const n = { ...prev }; if (text) n[id] = text.slice(0, 2000); else delete n[id]; return n;
  }), []);

  // marcadores pessoais
  const startPlacing = () => { closeDrawer(); closeSidebarOnMobile(); setPlacing(true); };
  const onMapClick = (c: Coords) => {
    if (moving) { moveMarker(moving, c); return; }
    if (placingRef.current) { setPlacing(false); setCustomEdit({ coordinates: c }); return; }
    if (editor) { closeDrawer(); setEditorTarget({ coordinates: c }); }
  };
  const openCustom = (id: string) => {
    const c = customMarkers.find(x => x.id === id); if (!c) return;
    closeSidebarOnMobile(); mapRef.current?.flyToPoint(c.coordinates); setCustomEdit({ coordinates: c.coordinates, id });
  };
  const saveCustom = (data: { title: string; note: string; color: string }) => {
    if (!customEdit) return;
    const editId = customEdit.id;
    if (editId) setCustomMarkers(prev => prev.map(c => (c.id === editId ? { ...c, ...data } : c)));
    else setCustomMarkers(prev => [...prev, { id: 'meu-' + Date.now().toString(36), coordinates: customEdit.coordinates, createdAt: new Date().toISOString(), ...data }]);
    setCustomEdit(null);
    showToast(editId ? 'Marcador atualizado' : 'Marcador criado');
  };
  const deleteCustom = (id: string) => { setCustomMarkers(prev => prev.filter(c => c.id !== id)); setCustomEdit(null); showToast('Marcador excluído'); };

  // filtros
  const changeRegion = (r: RegionId | 'todas') => { setRegion(r); mapRef.current?.fitRegion(r); };
  const toggleSub = (s: SubcategoryId) => setHiddenSubs(prev => { const n = new Set(prev); if (n.has(s)) n.delete(s); else n.add(s); return n; });
  const toggleGroup = (c: CategoryId) => setHiddenSubs(prev => {
    const subs = CATEGORY[c].subs.map(s => s.id), anyOn = subs.some(s => !prev.has(s)), n = new Set(prev);
    subs.forEach(s => (anyOn ? n.add(s) : n.delete(s))); return n;
  });
  const setSubsVisible = (ids: SubcategoryId[], visible: boolean) => setHiddenSubs(prev => { const n = new Set(prev); ids.forEach(s => (visible ? n.delete(s) : n.add(s))); return n; });
  const clearFound = (ids: string[]) => { setCompleted(prev => { const n = new Set(prev); ids.forEach(id => n.delete(id)); return n; }); showToast(`${ids.length} achados limpos`); };
  const clearFilters = (resetTab = false) => {
    setHiddenSubs(prev => new Set([...prev].filter(s => OCULTAS_PADRAO.includes(s)))); setRegion('todas'); setQuery(''); setStatus('todos'); setPinsHidden(false); setChapter(null);
    if (resetTab) setTab('leonida');
    mapRef.current?.reset();
  };
  const toggleStress = (v: boolean) => { setStress(v); if (v) showToast(`${STRESS_COUNT} pins de teste adicionados ao mapa`); };
  /** Mostra só estas subcategorias (Destaques, Meus atalhos, "Só esta"). */
  const solo = (ids: SubcategoryId[], label: string) => {
    const set = new Set(ids);
    setHiddenSubs(new Set(ALL_SUBS.filter(s => !set.has(s))));
    const ms = markersData.filter(m => set.has(m.subcategory) && (region === 'todas' || m.region === region));
    showToast(ms.length ? `Mostrando só: ${label} (${ms.length})` : `${label}: ainda sem pontos cadastrados`);
    if (ms.length > 1) {
      const xs = ms.map(m => m.coordinates[0]), ys = ms.map(m => m.coordinates[1]);
      mapRef.current?.fitBounds([Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]);
    } else if (ms.length === 1) mapRef.current?.flyTo(ms[0]);
  };
  const toggleFav = (sid: SubcategoryId) => setFavSubs(prev => { const n = new Set(prev); if (n.has(sid)) n.delete(sid); else n.add(sid); return n; });

  // modo editor: a lista editada vira a cópia de trabalho (localStorage) e reconstrói os índices
  const commitDataset = (list: MapMarker[], msg?: string) => {
    setDataset(list); DATASET_SOURCE = 'editor';
    setDataVersion(v => v + 1);
    try { saveWorkingCopy(list); if (msg) showToast(msg); }
    catch { showToast('Sem espaço no navegador para a cópia de trabalho: exporte o JSON'); }
  };
  const toggleEditor = (v: boolean) => {
    setEditor(v); setMoving(null); setPlacing(false);
    if (v) { closeSidebarOnMobile(); showToast('Modo editor ligado: clique no mapa para criar uma marcação'); }
  };
  const commitVeiculos = (list: MapMarker[], msg?: string) => {
    setVeiculos(list); VEIC_SOURCE = 'editor';
    setDataVersion(v => v + 1);
    try { saveVeiculosCopy(list); if (msg) showToast(msg); }
    catch { showToast('Sem espaço no navegador para a cópia do catálogo: exporte o veiculos.json'); }
  };
  const saveVeiculo = (m: MapMarker) => {
    const editId = editorTarget?.id;
    commitVeiculos(editId ? veiculosData.map(x => (x.id === editId ? m : x)) : [...veiculosData, m], editId ? 'Veículo atualizado' : 'Veículo adicionado ao catálogo');
    setEditorTarget(null);
    openMarker(m.id, false);
  };
  const deleteVeiculo = (id: string) => { closeDrawer(); commitVeiculos(veiculosData.filter(x => x.id !== id), 'Veículo removido do catálogo'); };
  const importVeiculos = (text: string) => {
    let raw: unknown;
    try { raw = JSON.parse(text); } catch { showToast('JSON inválido'); return; }
    const list = sanitizeVeiculos(raw);
    if (!list.length) { showToast('Nenhum veículo válido no arquivo'); return; }
    closeDrawer(); commitVeiculos(list, `${list.length} veículos importados`);
  };
  const restoreVeiculos = async () => {
    clearVeiculosCopy();
    await loadBaseVeiculos();
    closeDrawer(); setDataVersion(v => v + 1);
    showToast(VEIC_SOURCE === 'arquivo' ? 'Catálogo publicado restaurado' : 'Catálogo base restaurado');
  };
  const saveMarker = (m: MapMarker) => {
    if (m.semLocal) { saveVeiculo(m); return; }
    const editId = editorTarget?.id;
    const proprio = { ...m, tags: m.tags?.filter(t => t !== 'fonte-externa') }; // editado vira ponto próprio (com o mesmo id)
    commitDataset(editId ? markersData.map(x => (x.id === editId ? proprio : x)) : [...markersData, proprio], editId ? 'Marcação atualizada' : 'Marcação criada');
    lastSub.current = m.subcategory;
    setEditorTarget(null);
    openMarker(m.id, false);
  };
  const moveMarker = (id: string, c: Coords) => {
    commitDataset(markersData.map(x => (x.id === id ? { ...x, coordinates: c, region: regionAt(c[0], c[1])?.id ?? x.region, tags: x.tags?.filter(t => t !== 'fonte-externa') } : x)), 'Marcação movida');
    setMoving(null);
  };
  const deleteMarker = (id: string) => {
    closeDrawer();
    if (MARKER[id]?.tags?.includes('fonte-externa')) OCULTOS.add(id); // ponto de fonte: fica escondido (volta se tirar da lista de ocultos)
    commitDataset(markersData.filter(x => x.id !== id), 'Marcação excluída');
  };
  const exportDataset = () => JSON.stringify(datasetFile(markersData), null, 2);
  const importDataset = (text: string) => {
    let raw: unknown;
    try { raw = JSON.parse(text); } catch { showToast('JSON inválido'); return; }
    const d = parseDatasetFile(raw);
    if (!d || !d.markers.length) { showToast('Nenhuma marcação válida no arquivo'); return; }
    const total = Array.isArray(raw) ? raw.length : ((raw as { marcadores: unknown[] }).marcadores.length);
    if (d.map) { DATASET_MAP = d.map; if (baseImage?.origem !== 'navegador') setBaseImage(datasetBaseImage()); }
    closeDrawer();
    commitDataset(d.markers, `${d.markers.length} marcações importadas${total > d.markers.length ? ` · ${total - d.markers.length} inválidas ignoradas` : ''}`);
  };
  const restoreDataset = async () => {
    try { localStorage.removeItem(DATA_KEY); } catch { /* ignore */ }
    await loadBaseDataset();
    closeDrawer(); setDataVersion(v => v + 1);
    if (baseImage?.origem !== 'navegador') setBaseImage(datasetBaseImage());
    showToast(DATASET_SOURCE === 'arquivo' ? 'Dados publicados restaurados' : 'Exemplos restaurados');
  };
  const uploadBaseImage = async (file: File) => {
    try {
      const bmp = await createImageBitmap(file), nw = bmp.width, nh = bmp.height; bmp.close();
      const w = 1000, h = Math.round((1000 * nh) / nw);
      await saveStoredImage({ blob: file, w, h, nome: file.name }).catch(() => undefined);
      DATASET_MAP = { imagem: 'mapa/' + (file.name.replace(/[^\w.-]+/g, '-') || 'mapa.webp'), largura: w, altura: h };
      if (baseImage?.origem === 'navegador') URL.revokeObjectURL(baseImage.url);
      setBaseImage({ url: URL.createObjectURL(file), w, h, origem: 'navegador' });
      commitDataset(markersData, `Mapa-base trocado (${nw} × ${nh} px)`);
    } catch { showToast('Não foi possível usar esta imagem'); }
  };
  const removeBaseImage = () => {
    deleteStoredImage().catch(() => undefined);
    if (baseImage?.origem === 'navegador') URL.revokeObjectURL(baseImage.url);
    DATASET_MAP = null; setBaseImage(datasetBaseImage());
    commitDataset(markersData, 'De volta ao mapa oficial');
  };

  // troféus
  const toggleTrophy = (id: string) => setManualTrophies(prev => { const n = new Set(prev); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const showTrophy = (t: Trophy) => {
    const ids = missoesDaRegra(t.rule);
    if (ids) { const prox = ids.find(id => !completed.has(id)) ?? ids[0]; if (prox) openMarker(prox); return; }
    const alvo = new Set(subsDaRegra(t.rule) ?? []);
    const ms = markersData.filter(m => alvo.has(m.subcategory));
    if (!ms.length) { showToast(`${t.title}: ainda não há pins com local para isso no mapa`); return; }
    const subs = new Set(ms.map(m => m.subcategory));
    setTab('leonida'); setRegion('todas'); setQuery(''); setPinsHidden(false); setStatus('todos');
    setHiddenSubs(new Set(ALL_SUBS.filter(s => !subs.has(s))));
    closeSidebarOnMobile();
    const xs = ms.map(m => m.coordinates[0]), ys = ms.map(m => m.coordinates[1]);
    mapRef.current?.fitBounds([Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]);
    showToast(`Mostrando no mapa: ${t.title}`);
  };

  // save v2: achados + notas + marcadores pessoais + troféus manuais
  const exportText = useMemo(() => JSON.stringify({
    app: 'gta6-leonida-mapa', schemaVersion: 2, exportedAt: new Date().toISOString(),
    completed: [...completed].filter(id => !id.startsWith('teste-')).sort(), notes, customMarkers, manualTrophies: [...manualTrophies].sort(), favSubs: [...favSubs],
  }, null, 2), [completed, notes, customMarkers, manualTrophies, favSubs]);
  const importSave = (text: string) => {
    let data: unknown;
    try { data = JSON.parse(text); } catch { showToast('JSON inválido'); return; }
    const obj = (Array.isArray(data) ? { completed: data } : data) as { completed?: unknown; notes?: unknown; customMarkers?: unknown; manualTrophies?: unknown; favSubs?: unknown } | null;
    if (!obj || !Array.isArray(obj.completed)) { showToast('Formato não reconhecido: esperado { "completed": [...] }'); return; }
    const ids = obj.completed.filter((x): x is string => typeof x === 'string');
    const valid = ids.filter(x => MARKER[x] || VEICULO[x]);
    setCompleted(new Set(ids));
    if (Array.isArray(obj.favSubs)) setFavSubs(new Set(obj.favSubs.filter((x): x is string => typeof x === 'string' && !!SUB[x])));
    if (obj.notes !== undefined) setNotes(sanitizeNotes(obj.notes));
    if (obj.customMarkers !== undefined) setCustomMarkers(sanitizeCustom(obj.customMarkers));
    if (obj.manualTrophies !== undefined) setManualTrophies(new Set(sanitizeTrophies(obj.manualTrophies)));
    const skipped = ids.length - valid.length;
    showToast(`${valid.length} achados importados${skipped ? ` · ${skipped} não estão no mapa atual (guardados)` : ''}`);
  };
  const resetProgress = () => { setCompleted(new Set()); setManualTrophies(new Set()); showToast('Progresso zerado'); };
  const copyLink = () => {
    try { navigator.clipboard.writeText(location.href).then(() => showToast('Link copiado'), () => showToast('Não foi possível copiar')); } catch { showToast('Não foi possível copiar'); }
  };

  useEffect(() => {
    const f = () => setDataVersion(v => v + 1);
    window.addEventListener('leonida:fontes', f);
    return () => window.removeEventListener('leonida:fontes', f);
  }, []);
  useEffect(() => {
    const onHash = () => { const h = location.hash.slice(1); if (MARKER[h] || VEICULO[h] || PENDENTE[h]) { if (selectedRef.current !== h) openMarker(h); } else if (selectedRef.current) setSelectedId(null); };
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, [openMarker]);
  const onReady = useCallback(() => { const h = location.hash.slice(1); if (MARKER[h] || VEICULO[h] || PENDENTE[h]) openMarker(h); }, [openMarker]);

  // atalhos: / busca · ? ajuda · Esc fecha
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (editorTarget) { setEditorTarget(null); return; }
        if (customEdit) { setCustomEdit(null); return; }
        if (reportFor) { setReportFor(null); return; }
        if (modal) { setModal(null); return; }
        if (placingRef.current) { setPlacing(false); return; }
        if (moving) { setMoving(null); return; }
        if (selectedRef.current) { closeDrawer(); return; }
        if (isMobile && sidebarOpen) { setSidebarOpen(false); return; }
      }
      const tag = (document.activeElement as HTMLElement | null)?.tagName;
      if (modal || customEdit || reportFor || editorTarget || tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === '/') { e.preventDefault(); searchRef.current?.focus(); }
      else if (e.key === '?') { e.preventDefault(); setModal('ajuda'); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [modal, customEdit, reportFor, editorTarget, moving, closeDrawer, isMobile, sidebarOpen]);

  const selected = findMarker(selectedId) ?? null;
  const progAll = useMemo(() => progressoDe(ALL_SUBS, completed), [completed, dataVersion]); // eslint-disable-line react-hooks/exhaustive-deps
  const done = progAll.done;
  const editing = customEdit?.id ? customMarkers.find(c => c.id === customEdit.id) : undefined;
  const pctAll = progAll.pct;
  const editingMarker = editorTarget?.id ? MARKER[editorTarget.id] ?? VEICULO[editorTarget.id] : undefined;
  const movingMarker = moving ? MARKER[moving] : undefined;
  const bannerLeft = (!isMobile && sidebarOpen ? 340 : 0) - (!isMobile && selected ? 448 : 0);
  const banner = movingMarker ? { icon: Move, text: <>Clique no novo local de <b className="text-[#00F5D4]">{movingMarker.title}</b></>, actions: null, cancel: () => setMoving(null) }
    : placing ? { icon: MapPinPlus, text: 'Clique no mapa para posicionar seu marcador', actions: null, cancel: () => setPlacing(false) }
    : editor ? { icon: PencilLine, text: isMobile ? 'Editor: toque no mapa para criar' : 'Modo editor · clique no mapa para criar uma marcação', cancel: null,
        actions: <>
          <button onClick={() => setModal('dados')} className={cx('inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border border-[#2E1A47] px-3 text-[13px] hover:bg-white/10', FOCUS)}><Database size={15} className="text-[#00F5D4]" /><span className="hidden sm:inline">Dados e mapa-base</span><span className="sm:hidden">Dados</span></button>
          <button onClick={() => toggleEditor(false)} className={cx('inline-flex h-9 shrink-0 items-center rounded-xl border border-[#2E1A47] px-3 text-[13px] hover:bg-white/10', FOCUS)}>Sair</button>
        </> }
    : null;
  const navBtn = `inline-flex h-11 shrink-0 items-center gap-2 rounded-xl border border-[#2E1A47] bg-white/[.04] px-2.5 text-sm sm:px-3 font-semibold transition hover:border-[#4a2d70] hover:bg-white/10 ${FOCUS}`;

  return (
    <div className="ff-body no-scroll fixed inset-0 flex h-[100dvh] w-screen flex-col bg-[#0B0512] text-[#F8F9FA] antialiased">
      <style>{GLOBAL_CSS}</style>

      {/* ---------- Barra superior ---------- */}
      <header className="relative z-50 flex flex-wrap items-center gap-2 bg-[#13091F]/95 px-3 py-2.5 backdrop-blur-md md:flex-nowrap md:gap-4 md:px-4">
        <button className={ICON_BTN} onClick={() => setSidebarOpen(o => !o)} aria-label={sidebarOpen ? 'Recolher painel' : 'Abrir painel'} aria-expanded={sidebarOpen}>
          {sidebarOpen ? <PanelLeftClose size={19} /> : <PanelLeftOpen size={19} />}
        </button>
        <a href="#" onClick={e => { e.preventDefault(); clearFilters(true); closeDrawer(); }} className={cx('ff-display whitespace-nowrap rounded-lg text-[19px] uppercase leading-none sm:text-[21px] md:text-[24px]', FOCUS)} aria-label="Mapa interativo GTA VI, Leonida — voltar à visão geral">
          <span className="hidden text-[#F8F9FA] lg:inline">Mapa Interativo </span><span className="sunset-text">GTA VI</span><span className="text-[#F8F9FA]"> — Leonida</span>
        </a>
        <div className="order-last w-full md:order-none md:flex-1">
          <SearchBox query={query} setQuery={setQuery} completed={completed} customMarkers={customMarkers} inputRef={searchRef} isMobile={isMobile} dataVersion={dataVersion}
            onPick={h => (h.kind === 'marker' ? openMarker(h.m.id) : openCustom(h.c.id))} />
        </div>
        <div className="ml-auto flex items-center gap-1.5 sm:gap-2 md:ml-0">
          <button className={navBtn} onClick={() => setPinsHidden(h => !h)} aria-pressed={pinsHidden} title={pinsHidden ? 'Mostrar todos os pins' : 'Ocultar todos os pins'}>
            {pinsHidden ? <EyeOff size={18} /> : <Eye size={18} />}<span className="hidden xl:inline">{pinsHidden ? 'Mostrar Pins' : 'Ocultar Pins'}</span>
          </button>
          <button className={navBtn} onClick={() => setModal('progresso')} title="Progresso 100%">
            <Trophy size={18} className="text-[#FFD166]" /><span className="hidden xl:inline">Progresso 100%</span>
            <span className="hidden tabular-nums text-[#C2B6D6] sm:inline xl:hidden">{pctAll}%</span>
          </button>
          <button className={navBtn} onClick={() => setModal('save')} title="Exportar ou importar save (JSON)">
            <FileJson size={18} className="text-[#00F5D4]" /><span className="hidden xl:inline">Exportar / Importar Save</span>
          </button>
          {cloud.enabled && (
            <button className={navBtn} onClick={() => setModal('conta')} title={cloud.session ? `Sincronização: ${cloud.session.user.email}` : 'Entrar para sincronizar'}>
              {cloud.session
                ? (cloud.status === 'erro' ? <CloudOff size={18} className="text-[#FF7B00]" /> : cloud.status === 'sincronizando' ? <RefreshCw size={18} className="animate-spin text-[#00F5D4]" /> : <Cloud size={18} className="text-[#00F5D4]" />)
                : <LogIn size={18} />}
              <span className="hidden xl:inline">{cloud.session ? 'Sincronizado' : 'Entrar'}</span>
            </button>
          )}
        </div>
        <div className="sunset-bg absolute inset-x-0 bottom-0 h-[2px]" />
      </header>

      {/* ---------- Área do mapa ---------- */}
      <main className="no-scroll relative min-h-0 flex-1">
        <MapViewport ref={mapRef} markers={visibleMarkers} completed={completed} selectedId={selectedId} layer={layer} onLayer={setLayer}
          sidebarOpen={sidebarOpen} drawerOpen={!!selected} pinsHidden={pinsHidden} isMobile={isMobile} clustering={clustering} onSelect={openMarker} onReady={onReady}
          customMarkers={customMarkers} noteIds={noteIds} placing={placing} onMapClick={onMapClick} onCustomSelect={openCustom}
          crosshair={placing || editor || !!moving} baseImage={baseImage} tiles={tiles} tilesDown={!officialBase || tilesStatus === 'falhou'}
          waitTiles={officialBase && layer !== 'poster' && tilesStatus === 'testando'} canvasMode={!pinsHidden && !clustering && visibleMarkers.length > 300}
          onStartPlacing={startPlacing} onCancelPlacing={() => setPlacing(false)}
          empty={(pinsHidden || visibleMarkers.length === 0) && !placing && !editor && (
            <div data-ui className={cx('absolute left-1/2 top-1/2 z-10 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center gap-3 rounded-2xl px-6 py-5 text-center', PANEL)}>
              {!pinsHidden && tab === 'veiculos' && !markersData.some(m => TAB_SCOPE.veiculos!.includes(m.category)) ? (
                <>
                  <b>Ainda não há veículos marcados no mapa.</b>
                  <span className="max-w-[300px] text-sm text-[#C2B6D6]">Os {veiculosData.length} veículos do jogo estão no catálogo, na aba Veículos. Os pins entram quando alguém marcar onde achar cada um.</span>
                  <button className={navBtn} onClick={() => setTab('leonida')}>Ver o mapa todo</button>
                </>
              ) : <>
                <b>{pinsHidden ? 'Todos os pins estão ocultos.' : 'Nenhuma marcação com esses filtros.'}</b>
                <button className={navBtn} onClick={pinsHidden ? () => setPinsHidden(false) : () => clearFilters()}>{pinsHidden ? 'Mostrar pins' : 'Limpar filtros'}</button>
              </>}
            </div>
          )} />
        {banner && (
          <div role="status" style={{ left: `calc(50% + ${bannerLeft / 2}px)` }}
            className={cx('absolute top-16 z-[25] flex max-w-[calc(100%_-_24px)] -translate-x-1/2 items-center gap-2.5 rounded-2xl py-2 pl-4 pr-2 text-sm font-semibold transition-[left] duration-300', PANEL)}>
            <banner.icon size={18} className="shrink-0 text-[#FF2A85]" />
            <span className="min-w-0">{banner.text}</span>
            {banner.actions}
            {banner.cancel && <button onClick={banner.cancel} className={cx('h-9 shrink-0 rounded-xl border border-[#2E1A47] px-3 text-[13px] hover:bg-white/10', FOCUS)}>Cancelar</button>}
          </div>
        )}
        {isMobile && sidebarOpen && <div className="absolute inset-0 z-20 bg-[#05020A]/55" onClick={() => setSidebarOpen(false)} />}
        <Sidebar open={sidebarOpen} tab={tab} onTab={setTab} completed={completed} hiddenSubs={hiddenSubs} region={region} status={status} noteIds={noteIds}
          onRegion={changeRegion} onStatus={setStatus} onToggleSub={toggleSub} onToggleGroup={toggleGroup} onSetSubsVisible={setSubsVisible}
          onToggleDone={toggleDone} onOpenMarker={id => { closeSidebarOnMobile(); openMarker(id); }} onClearFound={clearFound}
          customMarkers={customMarkers} onOpenCustom={openCustom} onAddCustom={startPlacing}
          manualTrophies={manualTrophies} onToggleTrophy={toggleTrophy} onShowTrophy={showTrophy} onHelp={() => setModal('ajuda')}
          activeFilters={activeFilters} onClearFilters={() => clearFilters()} clustering={clustering} onClustering={setClustering} stress={stress} onStress={toggleStress}
          favSubs={favSubs} onToggleFav={toggleFav} onSolo={solo} chapter={chapter} onChapter={setChapter} editor={editor} onEditor={toggleEditor}
          onAddVeiculo={() => setEditorTarget({ coordinates: [0, 0], catalogo: true })} selectedId={selectedId} />
        <PinDrawer marker={selected} done={!!selected && completed.has(selected.id)} isMobile={isMobile} note={selected ? notes[selected.id] ?? '' : ''}
          onNote={t => selected && setNote(selected.id, t)} onReport={() => selected && setReportFor(selected.id)} onCopyLink={standalone ? copyLink : undefined}
          onToggleDone={() => selected && toggleDone(selected.id)} onClose={closeDrawer} onCenter={() => selected && mapRef.current?.flyTo(selected)}
          editor={editor && selected && MARKER[selected.id] ? {
            onEdit: () => setEditorTarget({ coordinates: selected.coordinates, id: selected.id }),
            onMove: () => setMoving(selected.id),
            onDelete: () => deleteMarker(selected.id),
          } : editor && selected && VEICULO[selected.id] ? {
            onEdit: () => setEditorTarget({ coordinates: [0, 0], id: selected.id, catalogo: true }),
            onDelete: () => deleteVeiculo(selected.id),
          } : undefined} />
      </main>

      {modal === 'progresso' && <ProgressModal completed={completed} onClose={() => setModal(null)} onOpen={id => { setModal(null); openMarker(id); }} />}
      {modal === 'save' && (
        <SaveModal exportText={exportText} completedCount={done} downloads={downloads} toast={showToast} onClose={() => setModal(null)}
          onImport={importSave} onReset={resetProgress} />
      )}
      {modal === 'ajuda' && <HelpModal onClose={() => setModal(null)} />}
      {modal === 'dados' && (
        <DatasetModal count={soProprios(markersData).length} baseImage={baseImage} downloads={downloads} toast={showToast} getExport={exportDataset}
          veiculos={{ count: veiculosData.length, getExport: () => JSON.stringify(veiculosFile(veiculosData), null, 2), onImport: t => { importVeiculos(t); setModal(null); }, onRestore: () => { void restoreVeiculos(); setModal(null); } }}
          onImport={t => { importDataset(t); setModal(null); }} onRestore={() => { void restoreDataset(); setModal(null); }}
          onImage={f => { void uploadBaseImage(f); }} onRemoveImage={removeBaseImage} onClose={() => setModal(null)} />
      )}
      {modal === 'conta' && <CloudModal cloud={cloud} onClose={() => setModal(null)} />}
      {editorTarget && (
        <MarkerEditorModal key={editorTarget.id ?? `novo-${editorTarget.catalogo ? 'veiculo' : editorTarget.coordinates.join(',')}`} marker={editingMarker} coordinates={editorTarget.coordinates}
          catalogo={editorTarget.catalogo} defaultSub={lastSub.current} onSave={saveMarker} onClose={() => setEditorTarget(null)} toast={showToast} />
      )}
      {customEdit && (
        <CustomMarkerModal key={customEdit.id ?? 'novo'} marker={editing} coordinates={customEdit.coordinates} onSave={saveCustom}
          onDelete={editing ? () => deleteCustom(editing.id) : undefined} onClose={() => setCustomEdit(null)} />
      )}
      {reportFor && findMarker(reportFor) && <ReportModal marker={findMarker(reportFor)!} toast={showToast} onClose={() => setReportFor(null)} />}

      <div role="status" aria-live="polite"
        className={cx('pointer-events-none fixed left-1/2 z-[70] max-w-[calc(100%_-_32px)] -translate-x-1/2 rounded-xl border border-[#FF2A85]/50 bg-[#1A0E29] px-4 py-3 font-semibold shadow-[0_12px_30px_rgba(0,0,0,.5)] transition-all duration-200',
          modal || customEdit || reportFor || editorTarget ? 'top-6' : 'bottom-6',
          toast ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0')}>
        {toast?.msg}
      </div>
    </div>
  );
}

/* =========================================================================
   9. NOTA TÉCNICA — dados reais, mapa-base, escala e nuvem
   -------------------------------------------------------------------------
   DADOS
   • Ordem de carga (bootstrap, em main.tsx): cópia de trabalho do editor
     (localStorage) → public/data/markers.json → DEFAULT_MARKERS.
   • Fluxo: ligue o Modo editor, cadastre/ajuste pontos, exporte markers.json
     em "Dados e mapa-base" e publique em public/data/. Todo item passa por
     sanitizeMarkers() (subcategoria válida, coordenadas numéricas, ids únicos).
   • Ids são a chave do progresso dos jogadores: nunca reutilize nem renomeie.
     Ids desconhecidos no save são mantidos, então trocar o arquivo não apaga progresso.

   MAPA-BASE
   • Imagem própria: o campo "mapa" do JSON ({ imagem, largura, altura }) troca o
     desenho estilizado por <image> no mesmo SVG; as coordenadas usam a largura
     1000 e a altura proporcional. No editor, a imagem enviada fica no IndexedDB.
   • Mapa detalhado (padrão): blocos z/x/y do gtadb.org (CC BY 4.0), níveis 0–6,
     desenhados no mesmo SVG por cima das coordenadas do pôster (GTADB_TILES:
     P0 = a·mundo + b, medido por SIFT). O nível 1 fica sempre por baixo; o nível
     certo para o zoom entra direto no DOM (updateTiles). Se um bloco de teste não
     carrega, o app cai no pôster. Para hospedar os blocos você mesmo, rode
     scripts/baixar-tiles.mjs e aponte VITE_TILES_URL para a cópia.

   ESCALA
   • Agrupamento por raio com grade espacial, recalculado a cada meio nível de zoom.
   • Sem agrupamento e com mais de 300 pins visíveis, os pins vão para um <canvas>
     (um Path2D por cor), com clique e dica por distância; o selecionado fica em DOM.
   • Milhares de pins: divida em index.json (id, coordenadas, subcategoria) +
     detalhes por região sob demanda, e rode supercluster num Web Worker.

   NUVEM (opcional, gratuita no plano free do Supabase)
   • Defina VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY e rode supabase/schema.sql.
     Login Google (fluxo implícito, tokens no #fragmento), uma linha por usuário
     em "progresso" (merge sem perder nada) e relatórios na tabela "relatorios",
     ambas com RLS. Sem as variáveis, o botão de conta nem aparece.
   ========================================================================= */
