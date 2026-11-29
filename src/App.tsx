/**
 * O CORRE · MAPA 100% DO GTA VI (LEONIDA)
 * React + TypeScript + Tailwind CSS + ícones Lucide
 *
 * Arquivo único, na ordem:
 *   1. Tipos            2. Catálogos (seções, categorias, destaques)   3. Dados de exemplo
 *   4. Utilidades, dataset dinâmico, IndexedDB e nuvem (Supabase REST)
 *   5. Geometria do mapa SVG   6. Estilos   7. Componentes   8. App   9. Nota técnica
 *
 * Recursos: mapa em tela cheia com HUD flutuante (barra do topo, filtros, dock, legenda); o mapa abre
 * limpo e o jogador liga o que quer ver; um desenho por tipo de pin (src/dados/tipos-de-pin.tsx);
 * ficha com foto real, passo a passo dos easter eggs, "Marcar como visitado" e "Rota até aqui";
 * abas Mapa/Veículos/Easter eggs; notas e marcadores pessoais; save JSON; modo editor; agrupamento
 * de pins e camada canvas; login com e-mail (sem senha) e sincronização entre aparelhos, opcionais.
 *
 * Gratuito e sem bloqueios. Projeto de fã, sem afiliação com a Rockstar Games.
 * Mapa-base: blocos do gtadb.org (CC BY 4.0) ou o pôster oficial; pontos das bases abertas, com crédito.
 */
import { createContext, memo, useCallback, useContext, useDeferredValue, useEffect, useId, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { AUTOR, PIX_APOIO, PIX_CIDADE, PIX_NOME } from './dados/autor';
import { brCodePix, qrCaminhoSvg, qrMatriz } from './qr';
import { BASE_VISITAS, deveContarVisita, totalValido } from './visitas.js';
import { expandirBase } from './fontes/compactar.js';
export { AUTOR, PIX_APOIO };
/** Pix copia e cola (BR Code) da chave do apoio: o mesmo texto vira o QR Code. */
export const PIX_COPIA_E_COLA = brCodePix({ chave: PIX_APOIO, nome: PIX_NOME, cidade: PIX_CIDADE });
import { VERSAO, VERSAO_DATA, VERSAO_TITULO } from './versao';
import { REGIOES } from './dados/regioes';
import { ICONE_DA_CAMADA, CAMADAS_DE_CARRO, IconeTipo, LEGENDA, type TipoIcone } from './dados/tipos-de-pin';
import { ORDEM_TIPOS, TIPOS_ATIVACAO, ehVeiculo, rotuloTipo, subtituloDe } from './fontes/guias-rotulos.js';
import type { GuiaInteracao, TipoAtivacao } from './fontes/guias';
import { chaveSecreta, codigoLimpo, emailValido, lerConfigNuvem, mensagemDeErroConta, type ErroConta } from './conta';
import { createPortal } from 'react-dom';
import type { CSSProperties, HTMLAttributes, MouseEvent as RMouseEvent, PointerEvent as RPointerEvent, ReactNode, Ref, RefObject } from 'react';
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
  LuMousePointer2 as MousePointer2, LuInfo as Info, LuShare2 as Share2, LuArrowRight as ArrowRight, LuMegaphone as Megaphone, LuHeart as Heart, LuQrCode as QrCode, LuLayoutGrid as LayoutGrid, LuEgg as Egg, LuZoomIn as ZoomIn, LuZoomOut as ZoomOut, LuLayers as Layers, LuChevronUp as ChevronUp, LuImageOff as ImageOff, LuListOrdered as ListOrdered, LuEraser as Eraser, LuNotebookPen as NotebookPen, LuMapPinPlus as MapPinPlus,
  LuRoute as Route, LuUsers as Users, LuMonitorSmartphone as MonitorSmartphone,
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
import { FONTE_OPENGTA6, converterOpenGta6, traduzirDescricao, type TraducoesOpenGta6 } from './fontes/opengta6.js';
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
  tituloOriginal?: string;              // nome como está na fonte (em inglês), quando o título foi traduzido: entra na busca
  atualizadoEm?: string;                // AAAA-MM-DD, preenchido pelo editor ao salvar
  semLocal?: boolean;                   // item do catálogo de veículos: sem posição no mapa
  pendente?: boolean;                   // item numerado de uma subcategoria com total conhecido, ainda sem local no mapa
  estreia?: 'novo' | 'retorno';         // catálogo: novo no GTA VI ou volta da série
  guia?: GuiaInteracao;                 // easter eggs e eventos: tipo de ativação, pré-requisitos, passo a passo, recompensa (3.10)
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
export type SidebarTab = 'leonida' | 'roubos' | 'colecionaveis' | 'veiculos' | 'easter' | 'platina';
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
/* Condados e cidade do mapa oficial: banco em src/dados/regioes.ts. */
export const REGIONS: Region[] = REGIOES;

/* Seções da sidebar (agrupam as categorias). */
/* Seções na mesma ordem dos chips (3.9): situar-se, veículos, coleção, eventos e segredos, atividades, história, grana… */
export const SECTIONS: Section[] = [
  { id: 'lugares', label: 'Locais e transporte', icon: MapIcon },
  { id: 'garagem', label: 'Carros e veículos', icon: Car },
  { id: 'colecoes', label: 'Coleção', icon: Gem },
  { id: 'mundo', label: 'Mundo', icon: Sparkles },
  { id: 'cidade', label: 'Lazer e cidade', icon: Building2 },
  { id: 'jornada', label: 'História', icon: Flag },
  { id: 'crime', label: 'Grana e roubos', icon: Banknote },
  { id: 'natureza', label: 'Animais e natureza', icon: PawPrint },
  { id: 'estilo', label: 'Estilo', icon: Shirt },
  { id: 'cem', label: 'Rumo aos 100%', icon: Trophy },
];
/*
 * Camadas que já vêm ligadas (o resto começa desligado: é muita coisa de uma vez).
 * Tudo que dá para roubar, cofres, relógios, meteoritos, easter eggs, todos os animais, carros que valem a pena,
 * as lojas de estilo (com o que cada uma vende), eventos aleatórios, os lugares do WAiNK e as operações ilegais.
 */
export const IMPORTANTES: SubcategoryId[] = [
  'conveniencia', 'lanchonete', 'bebidas', 'penhor', 'joalheria', 'agencia', 'banco-grande', 'agiota', 'gangue', 'carro-forte', 'caixa',
  'cofre', 'relogio', 'meteorito', 'easter',
  'caca-local', 'caca', 'peixe', 'pesca', 'ave', 'mamifero', 'pet', 'reptil', 'marinho', 'outros-animais',
  'especial', 'encomenda', 'wyman', 'unico',
  'casual', 'esportiva', 'social', 'praia', 'brecho', 'calcado', 'tatuagem',
  'evento', 'ponto', 'curiosidade', 'escultura', 'flusher', 'placa',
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
  cat('acontecimentos', 'mundo', 'Acontecimentos', '#FF6FB5', Shuffle, 'Como Fazer', [
    ['evento', 'Eventos aleatórios', Shuffle, 512, 'Evento aleatório'], ['estranho', 'Personagens excêntricos', Drama], ['emergencia', 'Emergências na estrada', Siren]]),
  cat('contratos', 'crime', 'Golpes & Contratos', '#FF4D6D', Banknote, 'Como Fazer', [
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
  cat('dinheiro', 'crime', 'Dinheiro & Armas', '#FFB84D', Coins, 'Como Encontrar', [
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
  cat('exploracao', 'natureza', 'Exploração', '#00F0FF', Compass, 'Como Encontrar', [
    ['subaquatico', 'Descobertas subaquáticas', Anchor, 33, 'Descoberta subaquática'], ['naufragio', 'Naufrágios', Ship, 8, 'Naufrágio'],
    ['tesouro', 'Tesouros', Shovel, 47, 'Tesouro'], ['arte', 'Arte de rua Ahol', SprayCan, 112, 'Arte Ahol'], ['mural', 'Murais 1010', Shapes, 5, 'Mural 1010'],
    ['outro', 'Outros pontos das bases', MapPin]]),
  cat('turismo', 'mundo', 'Turismo & WAiNK', '#4CC9F0', Camera, 'Como Encontrar', [
    ['ponto', 'Pontos turísticos', Camera, 31, 'Ponto turístico'], ['curiosidade', 'Curiosidades', Lightbulb, 36, 'Curiosidade'],
    ['escultura', 'Esculturas', Shapes, 23, 'Escultura'], ['placa', 'Outdoors da Peewees', Signpost, 4, 'Outdoor da Peewees'],
    ['flusher', 'Marcas No Flusher', Sparkle, 15, 'Marca No Flusher']]),
  cat('misterios', 'colecoes', 'Mistérios & easter eggs', '#E040FB', Sparkles, 'Como Encontrar', [
    ['easter', 'Easter eggs', Gift, 121, 'Easter egg'], ['ovni', 'OVNIs', Radar], ['fantasma', 'Fantasmas e noite', Ghost],
    ['classico', 'Referências clássicas (1986)', CassetteTape], ['lenda', 'Lendas de Grassrivers', Footprints], ['submerso', 'Segredos submersos', Sparkle]]),
  cat('fauna', 'natureza', 'Animais', '#A3E635', PawPrint, 'Como Encontrar', [
    ['caca-local', 'Áreas de caça', Target, 21, 'Área de caça'], ['caca', 'Animais de caça', Target, 61, 'Animal de caça'],
    ['peixe', 'Peixes', Fish, 35, 'Peixe'], ['pesca', 'Pontos de pesca', Fish, 36, 'Ponto de pesca'], ['ave', 'Aves', Bird, 60, 'Ave'],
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
  cat('transporte', 'lugares', 'Transporte', '#94A3B8', Bus, 'Como Encontrar', [
    ['onibus', 'Pontos de ônibus', Bus, 287, 'Ponto de ônibus'], ['trem', 'Estações de trem e metrô', TrainFront, 31, 'Estação'],
    ['balsa', 'Terminais de balsa', Ship, 2, 'Terminal de balsa'], ['marina', 'Marinas', Sailboat, 17, 'Marina'], ['heliponto', 'Helipontos', Target, 50, 'Heliponto']]),
  /* Cidade & Lazer */
  cat('servicos', 'cidade', 'Serviços da cidade', '#FDE047', Building2, 'Como Encontrar', [
    ['atm', 'Caixas eletrônicos', CreditCard, 227, 'Caixa eletrônico'], ['academia', 'Academias', Dumbbell, 9, 'Academia'],
    ['boate', 'Boates', PartyPopper, 5, 'Boate'], ['loja-armas', 'Ammu-Nation (lojas de armas)', Crosshair, 24, 'Ammu-Nation'],
    ['esconderijo', 'Esconderijos', House, 5, 'Esconderijo'], ['negocio', 'Negócios à venda', Building2],
    ['hospital', 'Hospitais', Hospital, 8, 'Hospital'], ['policia', 'Delegacias', ShieldAlert, 19, 'Delegacia'],
    ['bombeiros', 'Quartéis de bombeiros', Flame, 17, 'Quartel de bombeiros']]),
  cat('estilo', 'estilo', 'Estilo & visual', '#FB7185', Shirt, 'Como Encontrar', [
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
    ['tiro', 'Estandes de tiro', Target, 15, 'Estande de tiro'], ['luta', 'Lutas clandestinas', Swords]]),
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
      fc('consequencia', 'Consequência', 'texto', { destaque: true, dica: 'Ex.: libera um contato, rende um veículo' }),
      fc('referencia', 'Referência a', 'texto'),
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
      fc('tipo', 'Tipo de roubo', 'texto', { destaque: true }),
      fc('nivel', 'Nível de segurança', 'opcao', { opcoes: ['Baixa', 'Média', 'Alta'], tons: ['ok', 'alerta', 'perigo'], destaque: true }),
      fc('gangue', 'Gangue', 'texto', { destaque: true }),
      fc('precisa', 'Precisa de', 'texto', { destaque: true }),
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
      fc('referencia', 'Referência a', 'texto', { destaque: true }),
      fc('confirmado', 'Confirmado por mais de um jogador', 'sim-nao', { destaque: true }),
      fc('recompensa', 'O que ganha', 'texto'),
    ]),
  ],
  fauna: [
    fg('caca', 'Área de caça', Target, [
      fc('animais', 'Animais aqui', 'lista', { destaque: true }),
      fc('arma', 'Arma recomendada', 'texto', { destaque: true }),
    ]),
    fg('animal', 'O animal', PawPrint, [
      fc('especie', 'Espécie', 'texto', { destaque: true }),
      RARIDADE,
      fc('habitat', 'Onde vive', 'texto'),
      fc('periodo', 'Quando aparece', 'texto', { dica: 'Ex.: ao amanhecer, com chuva' }),
      fc('isca', 'Arma ou isca recomendada', 'texto'),
      fc('valor', 'Valor de venda', 'dinheiro', { destaque: true }),
      fc('perigoso', 'Ataca', 'sim-nao'),
      fc('comprador', 'Quem compra', 'texto'),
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
      fc('aparece', 'Onde e como pegar', 'texto', { destaque: true, dica: 'Ex.: dentro de uma garagem, só à noite' }),
      fc('referencia', 'Homenagem ou referência', 'texto', { destaque: true }),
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
      fc('estilo', 'Estilo', 'texto', { destaque: true }),
      fc('faixa', 'Faixa de preço', 'texto', { destaque: true }),
      fc('destaques', 'O que vende', 'lista', { destaque: true }),
      fc('marca', 'Loja ou marca', 'texto'),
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
    fg('assalto', 'Dá para assaltar', Store, [
      fc('ganho', 'Quanto rende', 'texto', { destaque: true }),
      fc('nivel', 'Nível de segurança', 'opcao', { opcoes: ['Baixa', 'Média', 'Alta'], tons: ['ok', 'alerta', 'perigo'], destaque: true }),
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

/*
 * Modo sem spoiler: o jogador diz até que capítulo chegou; nomes de missões principais (e dos capítulos)
 * depois dele ficam escondidos até ele tocar para ver. null = desligado. Fica só no navegador.
 */
const CHAVE_CAPITULO = 'o-corre:capitulo';
function lerCapitulo(): number | null {
  try { const v = localStorage.getItem(CHAVE_CAPITULO); if (v === null || v === '') return null; const n = Number(v); return Number.isInteger(n) && n >= 0 && n <= 9 ? n : null; } catch { return null; }
}
const SPOILER = { cap: lerCapitulo(), vistos: new Set<string>() };
/** A missão está escondida pelo modo sem spoiler? */
export function escondido(m: Pick<MapMarker, 'id' | 'subcategory' | 'chapter'>, cap: number | null = SPOILER.cap, vistos: Set<string> = SPOILER.vistos): boolean {
  return cap !== null && m.subcategory === 'principal' && m.chapter !== undefined && m.chapter > cap && !vistos.has(m.id);
}
/** Nome do capítulo, ou vazio se ele vem depois de onde o jogador está (o nome também entrega a história). */
export function nomeDoCapitulo(c: number, cap: number | null = SPOILER.cap): string { return cap !== null && c > cap ? '' : (CAPITULOS_WIKI[c] ?? ''); }
/** Cópia da missão sem nada que entregue a história (nome, contato, link do wiki), para a ficha. */
function missaoSemSpoiler(m: MapMarker): MapMarker {
  return { ...m, title: `Missão do capítulo ${m.chapter}`, tituloOriginal: undefined, fonteUrl: undefined, ficha: undefined,
    description: `O nome desta missão está escondido pelo modo sem spoiler (você disse que está ${SPOILER.cap === 0 ? 'no Prólogo' : `no capítulo ${SPOILER.cap}`}). Dá para marcar como feita mesmo assim.` };
}
interface SpoilerValor { cap: number | null; tick: number; setCap(c: number | null): void; revelar(id: string): void }
const SpoilerCtx = createContext<SpoilerValor>({ cap: null, tick: 0, setCap: () => undefined, revelar: () => undefined });

/** Capítulos da história (filtro da categoria História). 0 = prólogo. */
export const CHAPTERS = [{ n: 0, label: 'Prólogo' }, { n: 1, label: 'Cap. 1' }, { n: 2, label: 'Cap. 2' }, { n: 3, label: 'Cap. 3' }, { n: 4, label: 'Cap. 4' }, { n: 5, label: 'Cap. 5' }];
const CHAPTER_LABEL: Record<number, string> = Object.fromEntries(CHAPTERS.map(c => [c.n, c.label]));

/** Destaques: atalhos prontos que juntam subcategorias de várias categorias. */
export interface Highlight { id: string; label: string; icon: Icon; color: string; subs: SubcategoryId[] }
export const HIGHLIGHTS: Highlight[] = [
  { id: 'grana', label: 'Dinheiro rápido', icon: Coins, color: '#FFB84D', subs: ['grana', 'caixa-amarela', 'conveniencia', 'lanchonete', 'bebidas', 'penhor', 'joalheria', 'agencia', 'banco-grande', 'agiota', 'caixa', 'cofre'] },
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
const TIER_COLOR: Record<TrophyTier, string> = { bronze: '#E0915A', prata: '#C9D1DC', ouro: '#FFB84D', platina: '#4CC9F0' };
const TIER_LABEL: Record<TrophyTier, string> = { bronze: 'Bronze', prata: 'Prata', ouro: 'Ouro', platina: 'Platina' };
const TIPS = [
  'clique duas vezes no mapa para aproximar; arraste para mover.',
  'aperte / em qualquer lugar para buscar e ? para ver os atalhos.',
  'marque achados direto na lista: abra a subcategoria pela setinha e toque no círculo.',
  'use “Faltam” para ver só o que ainda não achou.',
  'crie marcadores pessoais com o botão de pin + no canto do mapa.',
  'escreva notas em qualquer pin; elas ficam só no seu navegador.',
  'exporte o progresso antes de trocar de navegador ou aparelho.',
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
function missaoItem([nome, cap, contato, pagina, opcional]: WikiMissao | [string, number, string, string, number]): MapMarker {
  const onde = cap === 0 ? 'Prólogo' : cap > 0 ? `Capítulo ${cap}${CAPITULOS_WIKI[cap] ? `: ${CAPITULOS_WIKI[cap]}` : ''}` : 'Missão secundária (Strangers & Freaks)';
  return {
    id: missaoId(nome), title: nome, region: 'vice-city', category: 'historia', subcategory: cap >= 0 ? 'principal' : 'secundaria', coordinates: [0, 0],
    description: `${onde}${contato ? ` · passada por ${contato}` : ''}.${opcional ? ' Missão opcional.' : ''} Ainda não há local conhecido para o início dela (o mapa usa o local informado no GTA Wiki e vira pin sozinho quando ele aparecer). Marque aqui quando concluir para contar no seu progresso.`,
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
/** Camada com conteúdo: tem pin no mapa ou um total do jogo (itens a achar). Camada vazia não aparece na lista lateral. */
export const subTemConteudo = (sub: SubcategoryId) => (PINS_POR_SUB.get(sub)?.length ?? 0) > 0 || !!SUB_TOTAL[sub];
/** Quantos pins a camada tem no mapa. */
const PINS_POR_SUB_N = (sub: SubcategoryId) => PINS_POR_SUB.get(sub)?.length ?? 0;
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
  // fotos das duas bases (a captura real do lugar vem junto), sem repetir
  const midia = [...(a.midia ?? []), ...(e.midia ?? [])].filter((x, i, l) => l.findIndex(y => y.src === x.src) === i).slice(0, 12);
  return {
    ...a, ficha, ...(midia.length ? { midia } : {}),
    description: e.description ? `${a.description}${a.description ? '\n\n' : ''}Na base ${nomeFonte}: ${e.description}` : a.description,
    fonte: e.fonte && !a.fonte?.includes(e.fonte) ? `${a.fonte ?? ''}${a.fonte ? ' · ' : ''}${e.fonte}` : a.fonte,
    requirements: a.requirements.notes || !e.requirements.notes ? a.requirements : { ...a.requirements, notes: e.requirements.notes },
    status: e.status === 'verificado' ? 'verificado' : a.status,
    tags: [...new Set([...(a.tags ?? []), 'juntado'])],
  };
}
/* Lugar com nome (só informativo) que outra base já tem com o mesmo nome perto, em qualquer subcategoria: é o mesmo lugar. */
const nomeLimpo = (s: string) => norm(s).replace(/^the /, '').replace(/\s*\(\w{1,2}\)$/, '').replace(/[^a-z0-9]+/g, ' ').trim();
const mesmoNome = (a: MapMarker, b: MapMarker) => { const na = [a.title, a.tituloOriginal].filter(Boolean).map(x => nomeLimpo(x!)); return [b.title, b.tituloOriginal].some(x => x && na.includes(nomeLimpo(x))); };
function mesclarFontes(proprios: MapMarker[]): MapMarker[] {
  const out = [...proprios], ids = new Set(out.map(m => m.id)), grade = new Map<string, number[]>(), todos = new Map<string, number[]>();
  const chave = (sub: string, cx: number, cy: number) => `${grupoDe(sub)}|${cx}|${cy}`;
  const indexar = (i: number) => {
    const m = out[i], cx = Math.floor(m.coordinates[0] / 6), cy = Math.floor(m.coordinates[1] / 6), k = chave(m.subcategory, cx, cy), kt = `${cx}|${cy}`;
    const l = grade.get(k); if (l) l.push(i); else grade.set(k, [i]);
    const lt = todos.get(kt); if (lt) lt.push(i); else todos.set(kt, [i]);
  };
  out.forEach((_, i) => indexar(i));
  let adicionados = 0, juntados = 0;
  // cada ponto absorve no máximo um ponto de cada base: três cursos de drone no mesmo lugar, numa base, são três itens
  const absorveu = new Map<number, Set<string>>();
  for (const { info, marcadores } of EXTRAS) for (const e of marcadores) {
    if (ids.has(e.id) || OCULTOS.has(e.id)) continue;
    const [x, y] = e.coordinates, cx = Math.floor(x / 6), cy = Math.floor(y / 6);
    let alvo = -1, melhor = Infinity;
    if (e.tags?.includes('lugar')) for (let dx = -2; dx <= 2; dx++) for (let dy = -2; dy <= 2; dy++) for (const i of todos.get(`${cx + dx}|${cy + dy}`) ?? []) {
      const m = out[i];
      if (m.tags?.includes(info.id) && m.tags?.includes('lugar')) continue;
      const d = Math.hypot(m.coordinates[0] - x, m.coordinates[1] - y);
      if (d <= 8 && d < melhor && mesmoNome(m, e)) { alvo = i; melhor = d; }
    }
    if (alvo < 0) for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) for (const i of grade.get(chave(e.subcategory, cx + dx, cy + dy)) ?? []) {
      const m = out[i];
      if (m.tags?.includes(info.id)) continue; // dentro da mesma base, pontos vizinhos são coisas diferentes (dois cofres no mesmo prédio, por ex.)
      if (absorveu.get(i)?.has(info.id)) continue;
      const d = Math.hypot(m.coordinates[0] - x, m.coordinates[1] - y);
      if ((d <= 2 || (d <= 5 && nomesParecidos(m.title, e.title))) && d < melhor) { alvo = i; melhor = d; }
    }
    if (alvo >= 0) {
      // ponto próprio do mapa manda; ponto de outra fonte ganha as informações desta
      if (out[alvo].tags?.includes('fonte-externa')) out[alvo] = juntar(out[alvo], e, info.nome);
      const ja = absorveu.get(alvo); if (ja) ja.add(info.id); else absorveu.set(alvo, new Set([info.id]));
      juntados++; continue;
    }
    out.push(e); ids.add(e.id); indexar(out.length - 1); adicionados++;
  }
  MESCLA = { adicionados, juntados };
  return out;
}
const soProprios = (list: MapMarker[]) => list.filter(m => !m.tags?.includes('fonte-externa'));
/*
 * Missões no mapa: o GTA Wiki diz onde cada uma acontece ("Starlet Motel, Kelly County"). O pin vai para o
 * lugar com o mesmo nome nas bases (o mais perto do bairro citado, quando há vários: Fleeca de Key Lento) ou,
 * sem o lugar, para o bairro/condado — e o painel avisa que é aproximado. Mesmo id do item da lista (ms-…).
 */
const variantesNome = (n: string) => { const k = nomeLimpo(n); return [...new Set([k, k.replace(/ safehouse$/, ' house'), k.replace(/ house$/, ' safehouse'), k.replace(/^the /, '')])]; };
function pinsDeMissao(base: MapMarker[]): MapMarker[] {
  const porNome = new Map<string, MapMarker[]>();
  const pesoLugar = (m: MapMarker) => (m.category === 'lugares' ? 0 : m.tags?.includes('missao') ? 2 : 1);
  for (const m of base) for (const n of [m.title, m.tituloOriginal]) if (n) { const k = nomeLimpo(n); porNome.set(k, [...(porNome.get(k) ?? []), m]); }
  const regiao = new Map(REGIONS.map(r => [nomeLimpo(r.label), r.labelAt] as const));
  const achar = (nome: string): MapMarker[] => variantesNome(nome).flatMap(k => porNome.get(k) ?? []).sort((a, b) => pesoLugar(a) - pesoLugar(b));
  const coordsDe = (nome: string): Coords | null => achar(nome)[0]?.coordinates ?? regiao.get(nomeLimpo(nome)) ?? null;
  const jaTem = new Set(base.filter(m => m.subcategory === 'principal' || m.subcategory === 'secundaria').flatMap(m => [m.id, nomeLimpo(m.title)]));
  const out: MapMarker[] = [];
  for (const linha of MISSOES) {
    const local = (linha as unknown[])[5];
    if (typeof local !== 'string' || !local) continue;
    const item = missaoItem(linha);
    if (jaTem.has(item.id) || jaTem.has(nomeLimpo(item.title))) continue;
    const nomes = local.split('|').map(x => x.trim()).filter(Boolean);
    const area = nomes.slice(1).map(coordsDe).find(Boolean) ?? null;
    let coords: Coords | null = null, exato = '', soRegiao = false;
    for (let i = 0; i < nomes.length && !coords; i++) {
      const reg = regiao.get(nomeLimpo(nomes[i])), cands = reg ? [] : achar(nomes[i]); // nome de região (Vice City, Kelly County) vale como região
      if (cands.length) {
        const c = area && cands.length > 1 ? [...cands].sort((a, b) => Math.hypot(a.coordinates[0] - area[0], a.coordinates[1] - area[1]) - Math.hypot(b.coordinates[0] - area[0], b.coordinates[1] - area[1]))[0] : cands[0];
        coords = c.coordinates; exato = nomes[i]; soRegiao = c.subcategory === 'bairro';
      } else if (reg) { coords = reg; exato = nomes[i]; soRegiao = true; }
    }
    if (!coords) continue;
    const aproximado = nomes[0] !== exato || soRegiao;
    const onde = nomes.join(', ');
    out.push({
      ...item, coordinates: coords, pendente: undefined,
      region: (REGIONS.find(r => pointInPoly(coords!, r.poly)) ?? REGIONS[0]).id,
      description: `${item.description.replace(/ O ponto de início ainda não está no mapa:.*$/, '')} Onde acontece, segundo o GTA Wiki: ${onde}.${aproximado ? ` Local aproximado: o pin marca ${exato}${nomes[0] !== exato ? ` (o lugar "${nomes[0]}" ainda não está nas bases)` : ', não um ponto exato'}.` : ''}`,
      tags: [...(item.tags ?? []), 'fonte-externa', 'gtawiki', aproximado ? 'local-aproximado' : 'local-wiki'],
    });
  }
  return out;
}
/* Peixes: cada espécie tem o seu ponto de pesca na base ("Hotspot - Cobia"): a espécie vira pin ali, em "Peixes". */
function pinsDePeixe(base: MapMarker[]): MapMarker[] {
  const out: MapMarker[] = [], vistos = new Set(base.filter(m => m.subcategory === 'peixe').map(m => m.id));
  for (const m of base) {
    if (m.subcategory !== 'pesca') continue;
    const especie = (m.tituloOriginal ?? m.title).match(/^hotspot\s*-\s*(.+)$/i)?.[1]?.trim();
    if (!especie) continue;
    const id = `peixe-${slugId(especie)}`;
    if (vistos.has(id)) continue; vistos.add(id);
    const pt = m.title.replace(/^ponto de pesca:\s*/i, '');
    out.push({
      ...m, id, title: pt.charAt(0).toUpperCase() + pt.slice(1), tituloOriginal: especie, category: 'fauna', subcategory: 'peixe',
      description: `Espécie para pescar. Ela aparece neste ponto de pesca (${m.title}, em Locais de pesca).`,
      tags: [...new Set([...(m.tags ?? []), 'fonte-externa'])], ficha: {},
    });
  }
  return out;
}
/*
 * Animais: as áreas de caça dizem quais espécies vivem ali ("javalis, panteras de Leonida…", ficha.animais).
 * Cada espécie vira um pin em Caça, na primeira área onde aparece; ao abrir, o mapa mostra todas as áreas dela.
 * Nenhuma base tem o ponto exato de cada bicho: a ficha diz que é a área.
 */
const ESPECIE_AREAS = new Map<string, string[]>();
function pinsDeEspecie(base: MapMarker[]): MapMarker[] {
  ESPECIE_AREAS.clear();
  const areas = new Map<string, MapMarker[]>();
  for (const m of base) {
    if (m.subcategory !== 'caca-local' || !Array.isArray(m.ficha?.animais)) continue;
    for (const e of m.ficha!.animais as string[]) { const l = areas.get(e); if (l) l.push(m); else areas.set(e, [m]); }
  }
  const ja = new Set(base.map(m => m.id)), out: MapMarker[] = [];
  const unicos = new Set(base.filter(m => m.subcategory === 'caca').map(m => norm(m.title)));
  for (const [especie, ms] of areas) {
    const id = `animal-${slugId(especie)}`;
    if (ja.has(id) || unicos.has(norm(especie))) continue;
    const nomes = ms.map(a => a.title.replace(/^área de caça:\s*/i, ''));
    ESPECIE_AREAS.set(id, ms.map(a => a.id));
    out.push({
      id, title: especie, region: ms[0].region, category: 'fauna', subcategory: 'caca', coordinates: ms[0].coordinates,
      description: `Vive ${ms.length > 1 ? `nestas ${ms.length} áreas de caça` : 'nesta área de caça'}: ${nomes.join(', ')}. Ao abrir, o mapa mostra ${ms.length > 1 ? 'todas' : 'a área'}. A posição é a da área, não a de um bicho.`,
      howToSteps: [], requirements: { character: 'ambos' }, rewards: [], status: 'nao-verificado',
      ficha: { especie, habitat: nomes.join(', ') }, tags: ['fonte-externa', 'opengta6', 'animal', 'local-area'],
      fonte: ms[0].fonte, fonteUrl: ms[0].fonteUrl,
    });
  }
  return out;
}
/* ---------- Ferramentas do jogador (rota de coleta, estou aqui, comparar com amigo) ---------- */
const dist = (a: Coords, b: Coords) => Math.hypot(a[0] - b[0], a[1] - b[1]);
/**
 * Rota de coleta: as paradas mais perto do começo, na ordem do vizinho mais próximo, melhorada com 2-opt
 * (troca de trechos enquanto a rota encurta). Caminho aberto: começa no ponto dado e termina na última parada.
 * É em linha reta entre os pontos (não segue as ruas).
 */
export function calcularRota(inicio: Coords, pins: MapMarker[], max = 20): MapMarker[] {
  const sel = pins.map(m => ({ m, d: dist(m.coordinates, inicio) })).sort((a, b) => a.d - b.d).slice(0, max).map(x => x.m);
  const rota: MapMarker[] = [], resto = new Set(sel);
  let cur = inicio;
  while (resto.size) {
    let best = sel[0], bd = Infinity;
    for (const m of resto) { const d = dist(m.coordinates, cur); if (d < bd) { bd = d; best = m; } }
    rota.push(best); resto.delete(best); cur = best.coordinates;
  }
  const P = (i: number) => (i < 0 ? inicio : rota[i].coordinates);
  for (let melhorou = true, voltas = 0; melhorou && voltas < 60; voltas++) {
    melhorou = false;
    for (let i = 0; i < rota.length - 1; i++) for (let j = i + 1; j < rota.length; j++) {
      const a = P(i - 1), b = P(i), c = P(j), d = j + 1 < rota.length ? P(j + 1) : null;
      if (dist(a, c) + (d ? dist(b, d) : 0) + 1e-9 < dist(a, b) + (d ? dist(c, d) : 0)) { rota.splice(i, j - i + 1, ...rota.slice(i, j + 1).reverse()); melhorou = true; }
    }
  }
  return rota;
}
export const tamanhoRota = (inicio: Coords, r: MapMarker[]) => r.reduce((t, m, i) => t + dist(i ? r[i - 1].coordinates : inicio, m.coordinates), 0);
/** Para que lado fica um ponto (no mapa, o norte é para cima). */
export function direcao(de: Coords, para: Coords) {
  const a = (Math.atan2(-(para[1] - de[1]), para[0] - de[0]) * 180) / Math.PI;
  return ['leste', 'nordeste', 'norte', 'noroeste', 'oeste', 'sudoeste', 'sul', 'sudeste'][Math.round(((a + 360) % 360) / 45) % 8];
}
/* Comparar com amigo: a lista do que você achou vai no próprio link (#amigo=…), compactada; nada passa por servidor. */
const b64url = (u: Uint8Array) => { let t = ''; for (let i = 0; i < u.length; i += 0x8000) t += String.fromCharCode(...u.subarray(i, i + 0x8000)); return btoa(t).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
export async function codificarIds(ids: string[]): Promise<string> {
  const z = await new Response(new Blob([ids.join('\n')]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer();
  return b64url(new Uint8Array(z));
}
export async function decodificarIds(txt: string): Promise<string[]> {
  const bin = atob(txt.replace(/-/g, '+').replace(/_/g, '/')), u = Uint8Array.from(bin, ch => ch.charCodeAt(0));
  const t = await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
  return t.split('\n').filter(x => /^[\w:.-]{1,120}$/.test(x)).slice(0, 30000);
}

/** Pins que o mapa mostra ao abrir um item que não é um ponto só (veículo do catálogo, espécie que vive em várias áreas). */
export function alvosNoMapa(m: MapMarker): MapMarker[] {
  const areas = ESPECIE_AREAS.get(m.id);
  if (areas) return areas.map(id => MARKER[id]).filter(Boolean);
  if (m.semLocal) { const ps = pinsDoVeiculo(m.id); return ps.length ? ps : ondeProcurar(m)?.pins ?? []; }
  return [];
}
export function setDataset(list: MapMarker[]) {
  list = mesclarFontes(soProprios(list));
  list = [...list, ...pinsDeMissao(list)];
  list = [...list, ...pinsDePeixe(list)];
  list = [...list, ...pinsDeEspecie(list)];
  markersData = list;
  MARKER = Object.fromEntries(list.map(m => [m.id, m]));
  gerarPendentes();
  SEARCH_INDEX = new Map(list.map(m => [m.id,
    norm([m.title, m.tituloOriginal ?? '', REGION[m.region].label, CATEGORY[m.category].label, SUB[m.subcategory].label, m.description, m.collection ?? '',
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

/*
 * Catálogo ↔ mapa: os pins de veículos (especiais, encomendas, carros do Wyman, "onde achar") são ligados
 * ao modelo do catálogo pelo nome ("Bravado Copperheads Gauntlet" → Gauntlet; "Annis '95 Hellion" → Hellion (1995)).
 * Assim a ficha do catálogo mostra onde achar no mapa, e o pin mostra a foto e a ficha do catálogo.
 */
const SUBS_DE_VEICULO = new Set<string>(['especial', 'spawn', 'encomenda', 'wyman', 'unico', 'abandonado', 'moto', 'barco', 'aereo', 'gratis']);
let PINS_DO_VEICULO = new Map<string, string[]>();
let VEICULO_DO_PIN = new Map<string, string>();
const baseVeiculo = (s: string) => ` ${norm(s.replace(/^onde achar:\s*/i, '').replace(/\(.*?\)/g, ' ').replace(/['’]\d{2}\b/g, ' ').replace(/\b(part|pe[çc]a) \d+\/\d+/i, ' ')).replace(/[^a-z0-9]+/g, ' ').trim()} `;
function ligarVeiculos() {
  const porBase = new Map<string, MapMarker[]>();
  for (const v of veiculosData) { const k = baseVeiculo(v.title); if (k.trim().length >= 3) porBase.set(k, [...(porBase.get(k) ?? []), v]); }
  const bases = [...porBase.keys()].sort((a, b) => b.length - a.length);
  // reserva: pintura especial entre marca e modelo ("Bravado Copperheads Gauntlet", "Grotti Dolce Vita RSX"):
  // o modelo é a última palavra; vale quando ela aponta para um modelo só do catálogo (variantes de polícia/táxi fora)
  const porPalavra = new Map<string, MapMarker[]>();
  for (const v of veiculosData) {
    if (/\((pol[ií]cia|t[áa]xi|ambul[âa]ncia|salva-vidas|civil|ca[mn]inh[ãa]o)/i.test(v.title) || /^police\b/i.test(v.title)) continue;
    const ws = baseVeiculo(v.title).trim().split(' ').filter(w => w.length >= 3);
    for (const w of new Set([ws[0], ws[ws.length - 1]])) if (w) porPalavra.set(w, [...(porPalavra.get(w) ?? []), v]);
  }
  const GENERICAS = new Set(['car', 'cars', 'boat', 'bike', 'truck', 'van', 'helicopter', 'plane', 'jet', 'ski', 'trailer', 'garage', 'sports', 'livery', 'wreck']);
  const pins = new Map<string, string[]>(), doPin = new Map<string, string>();
  for (const m of markersData) {
    if (!SUBS_DE_VEICULO.has(m.subcategory) || m.semLocal) continue;
    const nome = m.tituloOriginal ?? m.title; // o nome da fonte (o título pode estar traduzido)
    const t = baseVeiculo(nome), k = bases.find(b => t.includes(b)), ano = nome.match(/['’](\d{2})\b/)?.[1];
    let lista = k ? porBase.get(k)! : null;
    if (!lista) {
      const ws = t.trim().split(' '), ult = ws[ws.length - 1] ?? '';
      const cands = !GENERICAS.has(ult) ? porPalavra.get(ult) ?? porPalavra.get(`${ws[ws.length - 2] ?? ''}${ult}`) : undefined;
      if (!cands) continue;
      const porAno = ano ? cands.filter(x => new RegExp(`\\((19|20)${ano}\\)`).test(x.title)) : [];
      const modelos = new Set(cands.map(x => baseVeiculo(x.title)));
      if (porAno.length) lista = porAno; else if (modelos.size === 1) lista = cands; else continue;
    }
    const v = (ano && lista.find(x => new RegExp(`\\((19|20)${ano}\\)`).test(x.title))) || lista.find(x => !/\(/.test(x.title)) || lista[0];
    doPin.set(m.id, v.id);
    pins.set(v.id, [...(pins.get(v.id) ?? []), m.id]);
  }
  PINS_DO_VEICULO = pins; VEICULO_DO_PIN = doPin;
}
// calculado sob demanda e refeito quando os pins ou o catálogo mudam
let ligacaoDe: [MapMarker[], MapMarker[]] | null = null;
const ligacao = () => { if (!ligacaoDe || ligacaoDe[0] !== markersData || ligacaoDe[1] !== veiculosData) { ligarVeiculos(); ligacaoDe = [markersData, veiculosData]; } };
export const pinsDoVeiculo = (id: string) => { ligacao(); return (PINS_DO_VEICULO.get(id) ?? []).map(p => MARKER[p]).filter(Boolean); };
/*
 * Veículo sem pin próprio: onde ele costuma aparecer, pelo tipo (viatura perto das delegacias, barco nas marinas…).
 * São os lugares de verdade dessas subcategorias; carro comum de trânsito não tem lugar fixo e fica sem.
 */
const ONDE_PROCURAR: [RegExp, SubcategoryId[], string, RegExp?][] = [
  [/\bpol[ií]cia\b|\bpolice\b|\bxerife\b|\bsheriff\b|\briot\b|\benforcer\b|\binterceptor\b/i, ['policia'], 'Viatura: aparece perto das delegacias'],
  [/ambul[âa]ncia|ambulance/i, ['hospital'], 'Ambulância: aparece perto dos hospitais'],
  [/bombeiro|\bfire\b|pumper|brigade/i, ['bombeiros'], 'Bombeiros: aparece perto dos quartéis'],
  [/locomotiva|\btrem\b|freight train|vag[ãa]o|vcmm/i, ['trem'], 'Trem: passa pelas estações de trem e metrô'],
  [/airport bus|airtug|ripley|bagagem|escada de embarque/i, ['aeroporto'], 'Veículo de aeroporto: fica nos aeroportos'],
  [/^bus$|dashound|shuttle|rental bus|ônibus/i, ['onibus'], 'Ônibus: passa pelos pontos de ônibus'],
  [/salva-vidas|lifeguard/i, ['bairro', 'natural', 'atracao', 'ponto'], 'Salva-vidas: aparece nas praias', /\bbeach\b|\bpraia\b/i],
  [/reboque de (barco|jet ski)|boat trailer/i, ['marina'], 'Reboque de barco: aparece perto das marinas'],
];
export function ondeProcurar(v: MapMarker): { texto: string; pins: MapMarker[] } | null {
  const nome = `${v.title} ${String(v.ficha?.classe ?? '')} ${String(v.ficha?.estilo ?? '')}`;
  let regra = ONDE_PROCURAR.find(([re]) => re.test(nome));
  if (!regra && v.subcategory === 'barco') regra = [/./, ['marina'], 'Barco: procure nas marinas'];
  if (!regra && v.subcategory === 'aereo') regra = [/./, /helic[oó]ptero|heli\b/i.test(nome) ? ['heliponto', 'aeroporto'] : ['aeroporto', 'heliponto'], 'Aeronave: procure nos aeroportos e helipontos'];
  if (!regra) return null;
  const subs = new Set(regra[1]), filtro = regra[3];
  const pins = markersData.filter(m => subs.has(m.subcategory) && (!filtro || filtro.test(`${m.title} ${m.tituloOriginal ?? ''}`)));
  return pins.length ? { texto: regra[2], pins } : null;
}
export const veiculoDoPin = (id: string): MapMarker | undefined => { ligacao(); const v = VEICULO_DO_PIN.get(id); return v ? VEICULO[v] : undefined; };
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
.ff-display{font-family:'Bebas Neue',Anton,Oswald,Impact,'Arial Narrow',sans-serif;font-weight:400;letter-spacing:.04em}
.ff-body{font-family:'Plus Jakarta Sans',Inter,Montserrat,system-ui,-apple-system,'Segoe UI',sans-serif}
.vidro{background:rgba(13,15,32,.66);-webkit-backdrop-filter:blur(20px) saturate(150%);backdrop-filter:blur(20px) saturate(150%);border:1px solid rgba(255,255,255,.09);box-shadow:inset 0 1px 0 rgba(255,255,255,.13),0 18px 50px rgba(0,0,0,.45)}
.sunset-text{background:linear-gradient(90deg,#FFB84D 0%,#FF5E62 45%,#FF2A85 100%);-webkit-background-clip:text;background-clip:text;color:transparent}
.sunset-bg{background:linear-gradient(90deg,#FF5E62 0%,#FF2A85 100%)}
.thin-scroll{scrollbar-width:thin;scrollbar-color:#272B4D transparent}
.no-scroll{overflow:hidden;overflow:clip}
[data-segunda] .mp-dot{scale:1.3}[data-segunda] .mp-tip{font-size:15px}
.mp-aqui .mp-dot{box-shadow:0 0 0 6px rgba(0,240,255,.3)}
.mp[data-foco] .mp-pin:not(.is-sel):not(.mp-aqui) .mp-dot{opacity:.3;filter:saturate(.35)}
.vista-ping{position:absolute;left:50%;top:50%;width:62px;height:62px;margin:-31px 0 0 -31px;border-radius:9999px;border:2px solid var(--c);animation:mp-ping 1.6s ease-out infinite}
.mp-previa{position:absolute;z-index:20;width:252px;transform:translate(-50%,calc(-100% - 20px));pointer-events:none;border-radius:14px;overflow:hidden;background:rgba(13,15,32,.96);border:1px solid rgba(255,255,255,.12);box-shadow:0 18px 40px rgba(0,0,0,.55)}
.mp-previa.baixo{transform:translate(-50%,14px)}
.mp-previa img{display:block;width:100%;aspect-ratio:16/9;object-fit:cover;background:#070913}
@media (hover:hover){.mp-pin.tem-foto:hover .mp-tip{opacity:0}}
.mp-calor{pointer-events:none}
.mp[data-foco] .mp-pin.is-sel{z-index:3}
.sem-barra{scrollbar-width:none}.sem-barra::-webkit-scrollbar{display:none}
.rola-dir{-webkit-mask-image:linear-gradient(90deg,#000 calc(100% - 22px),transparent);mask-image:linear-gradient(90deg,#000 calc(100% - 22px),transparent);padding-right:18px}
.barra-filtros{padding-right:4px}
.faixa{--fade:40px}
.faixa[data-dir]{-webkit-mask-image:linear-gradient(90deg,#000 calc(100% - var(--fade)),transparent);mask-image:linear-gradient(90deg,#000 calc(100% - var(--fade)),transparent)}
.faixa[data-esq]{-webkit-mask-image:linear-gradient(90deg,transparent,#000 var(--fade));mask-image:linear-gradient(90deg,transparent,#000 var(--fade))}
.faixa[data-esq][data-dir]{-webkit-mask-image:linear-gradient(90deg,transparent,#000 var(--fade),#000 calc(100% - var(--fade)),transparent);mask-image:linear-gradient(90deg,transparent,#000 var(--fade),#000 calc(100% - var(--fade)),transparent)}
@media (hover:hover) and (pointer:fine){.faixa[data-rola]{cursor:grab}.faixa[data-arrastando]{cursor:grabbing;user-select:none;-webkit-user-select:none}.faixa[data-arrastando] *{pointer-events:none}}
.faixa-seta{background:rgba(13,15,32,.92);border:1px solid rgba(255,255,255,.16);color:#F4F2FF;box-shadow:0 6px 18px rgba(0,0,0,.45);transition:background .15s,transform .15s}
.faixa-seta:hover{background:rgba(32,36,70,.98)}
@media (hover:none),(pointer:coarse){.faixa-seta{display:none}}
.chip{flex:none;display:inline-flex;align-items:center;gap:8px;height:40px;padding:0 14px 0 6px;border-radius:999px;font-weight:700;font-size:14px;color:#C4C2E0;background:rgba(13,15,32,.7);-webkit-backdrop-filter:blur(20px) saturate(150%);backdrop-filter:blur(20px) saturate(150%);border:1px solid rgba(255,255,255,.1);box-shadow:inset 0 1px 0 rgba(255,255,255,.12),0 8px 22px rgba(0,0,0,.35);transition:color .15s,border-color .15s,background .15s;white-space:nowrap}
.chip:hover{color:#F4F2FF;border-color:rgba(255,255,255,.22)}
.chip .chip-ico{display:grid;place-items:center;width:28px;height:28px;border-radius:999px;background:var(--c,#FFB84D);color:#0B0B18;flex:none}
.chip .chip-ico.livre{background:none;color:var(--c,#FFB84D)}
.chip .n{font-weight:600;font-size:12.5px;opacity:.75;font-variant-numeric:tabular-nums}
.chip[aria-pressed=true]{color:#F4F2FF;border-color:var(--c,#FFB84D);background:color-mix(in srgb,var(--c,#FFB84D) 20%,rgba(13,15,32,.78))}
.chip[data-parcial]{color:#F4F2FF;border-style:dashed;border-color:var(--c,#FFB84D)}
.chip.destaque[aria-pressed=true]{background:linear-gradient(90deg,#FF5E62,#FF2A85);border-color:transparent;color:#fff}
.chip.destaque[aria-pressed=true] .chip-ico{background:rgba(255,255,255,.22);color:#fff}
.chip:disabled{opacity:.45;cursor:default}
.dock-btn{position:relative;display:grid;place-items:center;width:48px;height:48px;border-radius:13px;color:#F4F2FF;transition:background .15s,color .15s}
.dock-btn:hover{background:rgba(255,255,255,.08)}
.dock-btn[aria-pressed=true]{background:rgba(0,240,255,.14);color:#00F0FF;box-shadow:inset 0 0 0 1px rgba(0,240,255,.5),0 0 18px rgba(0,240,255,.25)}
.dock-btn .dica{position:absolute;left:60px;top:50%;transform:translateY(-50%);white-space:nowrap;padding:7px 11px;border-radius:9px;background:rgba(7,9,19,.94);border:1px solid rgba(255,255,255,.1);font-size:13px;font-weight:700;color:#F4F2FF;opacity:0;pointer-events:none;transition:opacity .15s;z-index:5}
.dock-btn:hover .dica,.dock-btn:focus-visible .dica{opacity:1}
.dock-btn .marca{position:absolute;right:6px;top:6px;width:8px;height:8px;border-radius:50%;background:#FFB84D;box-shadow:0 0 8px #FFB84D}
@media (max-height:720px) and (min-width:768px){.dock-btn{width:42px;height:42px}}
.chip.chip-raro{background-image:linear-gradient(90deg,rgba(255,209,102,.18),rgba(199,125,255,.18));border-color:rgba(255,209,102,.55)}
@media (max-width:767px){.chip{height:36px;font-size:13px;padding:0 12px 0 5px;gap:6px}.chip .chip-ico{width:26px;height:26px}
 .dock-btn{flex:1 0 54px;width:auto;height:54px;grid-template-rows:auto auto;align-content:center;gap:3px;padding:0 3px}
 .dock-btn .dica{position:static;transform:none;opacity:1;padding:0;border:0;background:none;font-size:10.5px;line-height:1;color:inherit}
 .dock-btn .marca{right:10px;top:6px}
 [data-barra-celular] .dock-btn{flex:1 1 0;min-width:0}
 [data-barra-celular] .dock-btn .dica{max-width:100%;overflow:hidden;text-overflow:ellipsis;font-size:10px;letter-spacing:-.01em}}
button:not(:disabled),label[for],[role=switch]{cursor:pointer}
.mp{position:absolute;inset:0;overflow:hidden;overflow:clip;touch-action:none;cursor:grab;user-select:none;-webkit-user-select:none;background:var(--ocean2)}
.mp.grabbing{cursor:grabbing}
.mp>svg{position:absolute;display:block;transform-origin:0 0;will-change:transform}
.mp{--ocean1:#1C0D36;--ocean2:#070913;--sun-o:1;--grid:rgba(76,201,240,.07);--shallow:#4CC9F0;--sh-o:.09;--land:#2A1746;
 --veg1:#000;--veg2:#000;--veg-o:0;--noise-o:0;--tint-o:.17;--block:rgba(248,249,250,.08);--farm-a:rgba(255,123,0,.11);--farm-b:rgba(255,209,102,.05);
 --tuft:rgba(0,240,255,.2);--contour:rgba(177,92,255,.4);--mtn:#3E2468;--mtn-l:#5D3C96;--water:#1E2E66;
 --lt1:#FFB84D;--lt2:#FF2A85;--lt3:#00F0FF;--lights-o:0;--border:rgba(248,249,250,.22);--coast:#7FE3F7;--coast-o:.65;
 --road:#FF2A85;--road2:#FF8FC0;--road-o:.62;--hw-w:2.2px;--label:#F4F2FF}
.mp[data-layer=neon]{--ocean1:#0B0416;--ocean2:#030108;--sun-o:.45;--grid:rgba(255,42,133,.07);--shallow:#00F0FF;--sh-o:.05;--land:#0F0919;
 --veg-o:0;--noise-o:0;--tint-o:.05;--block:rgba(255,42,133,.13);--farm-a:rgba(255,123,0,.05);--farm-b:rgba(255,255,255,.02);
 --tuft:rgba(0,240,255,.15);--contour:rgba(177,92,255,.45);--mtn:#190E2E;--mtn-l:#2D1856;--water:#07243C;
 --lights-o:.95;--border:rgba(177,92,255,.32);--coast:#00F0FF;--coast-o:1;--road:#FF2A85;--road2:#FF2A85;--road-o:.95;--hw-w:2px}
.mp-ocean{fill:url(#mp-ocean)}.mp-o1{stop-color:var(--ocean1)}.mp-o2{stop-color:var(--ocean2)}
.mp-sun{fill:url(#mp-sun);opacity:var(--sun-o)}
.mp-grid{fill:none;stroke:var(--grid);stroke-width:1;vector-effect:non-scaling-stroke}
.mp-sh{fill:none;stroke:var(--shallow);stroke-linejoin:round}
.mp-sh1{stroke-width:32;opacity:var(--sh-o)}.mp-sh2{stroke-width:12;opacity:calc(var(--sh-o) * 1.7)}
.mp-land{fill:var(--land)}.mp-noise{opacity:var(--noise-o)}
.mp-veg{opacity:var(--veg-o)}.mp-v1{fill:var(--veg1)}.mp-v2{fill:var(--veg2)}
.mp-tint{opacity:var(--tint-o)}
.mp-tint[data-r=vice-city]{fill:#FF2A85}.mp-tint[data-r=leonida-keys]{fill:#00F0FF}.mp-tint[data-r=grassrivers]{fill:#2EC4A6}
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
.mp-state{fill:none;stroke:#C4C2E0;stroke-width:1;stroke-dasharray:2 6;vector-effect:non-scaling-stroke;opacity:.45}
.mp-nf0{stop-color:var(--ocean2);stop-opacity:1}.mp-nf1{stop-color:var(--ocean2);stop-opacity:0}
.mp[data-layer=neon] .mp-coast,.mp[data-layer=neon] .mp-roads{filter:url(#mp-glow)}
.mp-layer{position:absolute;left:0;top:0;width:0;height:0;pointer-events:none;will-change:transform}
.mp-label{position:absolute;left:0;top:0;font-family:Anton,Oswald,Impact,sans-serif;font-size:23px;line-height:1;text-transform:uppercase;letter-spacing:.05em;
 color:var(--label);white-space:nowrap;text-shadow:0 2px 0 rgba(0,0,0,.55),0 0 14px rgba(11,5,18,.95);pointer-events:none}
.mp-pin{position:absolute;left:0;top:0;width:0;height:0;padding:0;border:0;background:none;pointer-events:auto;cursor:pointer}
.mp-dot{position:absolute;left:-17px;top:-17px;width:34px;height:34px;display:grid;place-items:center;border-radius:9999px;
 background:var(--c);border:2px solid rgba(7,9,19,.92);color:#0B0B18;
 box-shadow:0 0 0 1.5px color-mix(in srgb,var(--c) 70%,#fff),0 0 14px color-mix(in srgb,var(--c) 55%,transparent),0 6px 12px rgba(0,0,0,.45);transition:transform .15s,opacity .2s,filter .2s}
.mp-pin:hover .mp-dot,.mp-pin:focus-visible .mp-dot{transform:scale(1.14)}
.mp-pin:focus-visible{outline:none}.mp-pin:focus-visible .mp-dot{outline:2px solid #F4F2FF;outline-offset:3px}
.mp-tip{position:absolute;left:0;bottom:24px;transform:translateX(-50%);white-space:nowrap;padding:6px 10px;border-radius:8px;background:#12142B;
 border:1px solid #272B4D;color:#F4F2FF;font:600 13px/1.2 Inter,system-ui,sans-serif;opacity:0;pointer-events:none;transition:opacity .15s}
.mp-pin:hover .mp-tip,.mp-pin:focus-visible .mp-tip{opacity:1}
.mp-pin.is-done .mp-dot{opacity:.42;filter:saturate(.3)}
.mp-secreto .mp-dot{box-shadow:0 0 0 2.5px #C77DFF,0 0 16px rgba(199,125,255,.75),0 6px 12px rgba(0,0,0,.45)}
.mp-raro .mp-dot{box-shadow:0 0 0 2.5px #FFD166,0 0 16px rgba(255,209,102,.7),0 6px 12px rgba(0,0,0,.45)}
.mp-rar{position:absolute;left:-27px;top:-25px;width:18px;height:18px;border-radius:9999px;display:grid;place-items:center;color:#140A22;box-shadow:0 0 8px rgba(0,0,0,.6)}
.mp-secreto .mp-rar{background:#C77DFF}.mp-raro .mp-rar{background:#FFD166}
.mp-check{position:absolute;left:6px;top:-25px;width:19px;height:19px;border-radius:9999px;background:#00F0FF;color:#070913;display:grid;place-items:center;box-shadow:0 0 10px rgba(0,240,255,.85)}
.mp-pin.is-sel .mp-dot{transform:scale(1.3);box-shadow:0 0 0 3px #fff,0 0 22px var(--c)}
.mp-ping{position:absolute;left:-26px;top:-26px;width:52px;height:52px;border-radius:9999px;border:2px solid var(--c);animation:mp-ping 1.6s ease-out infinite}
@keyframes mp-ping{from{transform:scale(.7);opacity:.9}to{transform:scale(1.5);opacity:0}}
.mp-clu .mp-dot{left:-22px;top:-22px;width:44px;height:44px;border:0;padding:4px;box-shadow:0 0 0 3px rgba(11,5,18,.55),0 0 18px rgba(255,42,133,.45)}
.mp-clu .mp-dot b{display:grid;place-items:center;width:100%;height:100%;border-radius:9999px;background:#140A22;color:#F4F2FF;font:400 18px/1 Anton,Impact,sans-serif}
.mp-clu:focus-visible{outline:none}.mp-clu:focus-visible .mp-dot{outline:2px solid #F4F2FF;outline-offset:3px}
.mp.placing,.mp.placing *{cursor:crosshair!important}
.mp.on-pin{cursor:pointer}
.mp-canvas{position:absolute;left:0;top:0;pointer-events:none}
.mp-ctip{position:absolute;left:0;top:0;z-index:5;white-space:nowrap;padding:6px 10px;border-radius:8px;background:#12142B;border:1px solid #272B4D;
 color:#F4F2FF;font:600 13px/1.2 Inter,system-ui,sans-serif;opacity:0;pointer-events:none;transition:opacity .12s}
.mp-img{image-rendering:auto}
.mp[data-layer=neon] .mp-img{filter:hue-rotate(75deg) saturate(1.8) brightness(.6) contrast(1.2)}
.mp-tiles image{image-rendering:auto}
.mp[data-layer=neon] .mp-tiles,.mp[data-layer=neon] .mp-tiles-sea{filter:grayscale(.7) brightness(.8) contrast(2.4) brightness(.5) sepia(.9) hue-rotate(275deg) saturate(3.5)}
.mp-note{position:absolute;left:8px;top:6px;width:15px;height:15px;border-radius:9999px;background:#FFB84D;color:#070913;display:grid;place-items:center;box-shadow:0 0 0 2px #070913}
.mp-pin.mp-custom .mp-dot{left:-15px;top:-36px;width:30px;height:30px;border-radius:50% 50% 50% 2px;transform:rotate(-45deg);background:var(--c);border:2px solid #F4F2FF;color:#070913;box-shadow:0 6px 14px rgba(0,0,0,.45)}
.mp-pin.mp-custom .mp-dot>svg{transform:rotate(45deg)}
.mp-pin.mp-custom:hover .mp-dot,.mp-pin.mp-custom:focus-visible .mp-dot{transform:rotate(-45deg) scale(1.12)}
.mp-pin.mp-custom .mp-tip{bottom:44px}
.mp-dense .mp-pin:not(.mp-clu):not(.mp-custom) .mp-dot{left:-12px;top:-12px;width:24px;height:24px;border-width:1.5px;box-shadow:0 0 0 2px rgba(11,5,18,.6)}
.mp-dense .mp-pin:not(.mp-clu):not(.mp-custom) .mp-dot svg{width:14px;height:14px}
.mp-dense .mp-pin:not(.mp-clu):not(.mp-custom) .mp-dot svg{width:13px;height:13px}
.mp-dense .mp-check{left:3px;top:-20px;width:15px;height:15px}.mp-dense .mp-note{display:none}
@media (max-width:767px){.mp-label{font-size:16px}}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{transition:none!important;animation:none!important}}
`;

/* =========================================================================
   7. COMPONENTES
   ========================================================================= */
const PANEL = 'vidro';
const FOCUS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00F0FF]';
const ICON_BTN = `grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-[#272B4D] bg-white/[.04] text-[#F4F2FF] transition hover:border-[#3A3F6A] hover:bg-white/10 ${FOCUS}`;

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
  flyTo(m: MapMarker, opts?: { drawer?: boolean; perto?: boolean }): void;
  fitRegion(id: RegionId | 'todas'): void;
  reset(): void;
  flyToPoint(c: Coords, opts?: { drawer?: boolean }): void;
  fitBounds(b: [number, number, number, number]): void;
  /** Ponto do mapa que está no centro da tela. */
  center(): Coords;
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
  /** Pins em destaque (anel pulsando), sem abrir a ficha. */
  destaques?: Set<string>;
  layer: MapLayer;
  onLayer(l: MapLayer): void;
  /** Espaço ocupado pelo HUD (barra do topo + filtros, dock e painel aberto), para enquadrar os pins fora dele. */
  hud: { top: number; left: number; bottom: number };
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
  /** Rota de coleta (linha entre as paradas) e o ponto "estou aqui". */
  rota?: Coords[] | null;
  /** Mapa de calor: os pontos do que ainda falta. */
  calor?: Coords[] | null;
  aqui?: Coords | null;
  onCustomSelect(id: string): void;
}

const LAYERS: { id: MapLayer; label: string; short: string; icon: Icon }[] = [
  { id: 'detalhado', label: 'Mapa detalhado', short: 'Detalhado', icon: MapIcon },
  { id: 'poster', label: 'Pôster oficial', short: 'Pôster', icon: ImageIcon },
  { id: 'neon', label: 'Modo Neon', short: 'Neon', icon: Sparkles },
];

type PinRef = (el: HTMLElement | null) => (() => void) | undefined;
/** Pin de uma marcação. Memoizado: só re-renderiza quando o próprio estado muda. */
/** Desenho do pin pelo tipo (pinTypesConfig): carro de luxo ou comum pela classe do catálogo, a espécie no animal de caça… */
export function tipoDoPin(m: MapMarker): TipoIcone | null {
  if (CAMADAS_DE_CARRO.has(m.subcategory)) {
    const c = classeDoPin(m); // sem ficha no catálogo (-1): carro comum (não dá para dizer que é de luxo)
    return c === 0 || c === 1 ? 'carro-luxo' : c === 11 || c === 12 ? 'moto' : c === 13 ? 'barco' : c === 14 || c === 15 ? 'aviao' : 'carro';
  }
  if (m.subcategory === 'caca') return /jacar|crocod/i.test(m.title) ? 'reptil' : /\bperu/i.test(m.title) ? 'ave' : 'pata';
  return ICONE_DA_CAMADA[m.subcategory] ?? null;
}
/** Carros raros e escondidos (3.11): "secreto" (garagem fechada, galpão, contêiner, etapas) ou "raro" (variante especial). */
export const raridadeDoPin = (m: MapMarker) => (ehVeiculo(m.subcategory) ? m.guia?.raridade?.nivel ?? null : null);
export const COR_RARIDADE = { secreto: '#C77DFF', raro: '#FFD166' } as const;
const MarkerPin = memo(function MarkerPin({ m, done, sel, note, onSelect, pinRef, onHover }: { m: MapMarker; done: boolean; sel: boolean; note: boolean; onSelect(id: string): void; pinRef: PinRef; onHover?: (m: MapMarker, el: HTMLElement | null) => void }) {
  const cat = CATEGORY[m.category], SubIcon = SUB[m.subcategory].icon, tipo = tipoDoPin(m), foto = !!m.midia?.length, rar = raridadeDoPin(m);
  return (
    <button ref={pinRef} data-ui className={cx('mp-pin', done && 'is-done', sel && 'is-sel', foto && 'tem-foto', rar && `mp-${rar}`)} style={{ '--c': cat.color } as CSSProperties} data-raridade={rar ?? undefined}
      onPointerEnter={foto && onHover ? e => { if (e.pointerType === 'mouse') onHover(m, e.currentTarget); } : undefined}
      onPointerLeave={foto && onHover ? () => onHover(m, null) : undefined}
      onClick={() => onSelect(m.id)} aria-label={`${m.title} — ${SUB[m.subcategory].label}${done ? ' (concluído)' : ''}`}>
      {sel && <span className="mp-ping" />}
      <span className="mp-dot">{tipo ? <IconeTipo tipo={tipo} size={19} /> : <SubIcon size={17} />}</span>
      {done && <span className="mp-check"><Check size={12} /></span>}
      {rar && <span className="mp-rar" title={rar === 'secreto' ? 'Carro escondido ou por etapas' : 'Carro raro'}>{rar === 'secreto' ? <KeyRound size={10} /> : <Gem size={10} />}</span>}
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
/** Mapa de calor: junta os pontos em células e dá 5 níveis (frio → quente) pela densidade relativa. */
const CALOR_CELULA = 22;
const CALOR_CORES = ['#7C5CFF', '#C13CFF', '#FF2A85', '#FF6B3D', '#FFD84D'];
function celulasDoCalor(pontos: Coords[] | null | undefined) {
  if (!pontos?.length) return [];
  const mapa = new Map<string, { sx: number; sy: number; c: number }>();
  for (const [x, y] of pontos) {
    const k = `${Math.floor(x / CALOR_CELULA)},${Math.floor(y / CALOR_CELULA)}`;
    const v = mapa.get(k); if (v) { v.sx += x; v.sy += y; v.c++; } else mapa.set(k, { sx: x, sy: y, c: 1 });
  }
  const max = Math.max(...[...mapa.values()].map(v => v.c));
  return [...mapa.values()].map(v => ({ x: v.sx / v.c, y: v.sy / v.c, n: max <= 1 ? 2 : Math.min(4, Math.floor(Math.sqrt(v.c / max) * 5)) }))
    .sort((a, b) => a.n - b.n); // quentes por cima
}
function MapViewport({ ref, markers, completed, selectedId, destaques, layer, onLayer, hud, drawerOpen, pinsHidden, isMobile, clustering, onSelect, onReady, empty,
  customMarkers, noteIds, placing, crosshair, baseImage, tiles, tilesDown, waitTiles, canvasMode, onMapClick, onCustomSelect, rota, aqui, calor }: MapViewportProps) {
  // prévia com foto ao passar o mouse num pin (só com mouse; no toque, o pin abre a ficha)
  const [previa, setPrevia] = useState<{ m: MapMarker; x: number; y: number; y2: number } | null>(null);
  const onHover = useCallback((m: MapMarker, el: HTMLElement | null) => {
    if (!el || !boxRef.current) { setPrevia(p => (p?.m.id === m.id ? null : p)); return; }
    const r = el.getBoundingClientRect(), b = boxRef.current.getBoundingClientRect();
    setPrevia({ m, x: r.left - b.left + r.width / 2, y: r.top - b.top, y2: r.bottom - b.top });
  }, []);
  const boxRef = useRef<HTMLDivElement>(null);
  const celulasCalor = useMemo(() => celulasDoCalor(calor), [calor]);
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
  const uiRef = useRef({ hud, drawerOpen });
  uiRef.current = { hud, drawerOpen };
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
      const rar = raridadeDoPin(m), done = completed.has(m.id), color = rar ? COR_RARIDADE[rar] : CATEGORY[m.category].color, key = color + (done ? '1' : '0');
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
      g.fillStyle = '#0E1024'; g.fill(outer);
      g.lineWidth = 2; g.strokeStyle = b.color; g.stroke(outer);
      g.fillStyle = b.done ? '#9A98BE' : b.color; g.fill(inner);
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
    const hd = uiRef.current.hud;
    if (w < 768) return { l: 12, r: 12, t: hd.top + 8, b: dr ? h * 0.6 : hd.bottom };
    return { l: hd.left, r: dr ? 508 : 16, t: hd.top + 8, b: 24 };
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
    flyTo: (m, opts) => animateTo(camAt(m.coordinates[0], m.coordinates[1], Math.max(camRef.current.k, viewRef.current.fitK * (opts?.perto ? 6 : 3.2)), opts?.drawer)),
    fitRegion: id => animateTo(camForBounds(id === 'todas' ? boundsRef.current : REGION[id].bbox)),
    reset: () => animateTo(camForBounds(boundsRef.current)),
    flyToPoint: (c, opts) => animateTo(camAt(c[0], c[1], Math.max(camRef.current.k, viewRef.current.fitK * 3.2), opts?.drawer)),
    fitBounds: ([x0, y0, x1, y1]) => {
      const t = camForBounds([x0 - 30, y0 - 30, x1 + 30, y1 + 30]), maxK = viewRef.current.fitK * 4;
      animateTo(t.k > maxK ? camAt((x0 + x1) / 2, (y0 + y1) / 2, maxK) : t);
    },
    center: () => { const c = camRef.current, { w, h } = viewRef.current; return [Math.round((w / 2 - c.x) / c.k), Math.round((h / 2 - c.y) / c.k)]; },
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
  useEffect(() => setPrevia(null), [markers]);
  const onPointerDown = (e: RPointerEvent) => {
    setPrevia(null);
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
    <div ref={boxRef} className={cx('mp', crosshair && 'placing')} data-layer={layer} data-foco={destaques?.size ? '' : undefined} onPointerDown={onPointerDown} onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd} onPointerCancel={onPointerEnd} onDoubleClick={onDoubleClick}>
      <svg ref={svgRef} role="img" aria-label={baseImage ? 'Mapa de Leonida' : 'Mapa vetorial estilizado de Leonida'}
        style={{ left: -view.w * OVERSCAN, top: -view.h * OVERSCAN, width: view.w * (1 + 2 * OVERSCAN) || '100%', height: view.h * (1 + 2 * OVERSCAN) || '100%' }}>
        <MapDefs />
        {CALOR_CORES.map((c, i) => (
          <radialGradient key={i} id={`mp-calor-${i}`}><stop offset="0" stopColor={c} stopOpacity={.42 + i * .1} /><stop offset=".55" stopColor={c} stopOpacity={.16 + i * .06} /><stop offset="1" stopColor={c} stopOpacity="0" /></radialGradient>
        ))}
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
          {celulasCalor.length > 0 && (
            <g className="mp-calor" aria-hidden="true">
              {celulasCalor.map((c, i) => <circle key={i} cx={c.x} cy={c.y} r={CALOR_CELULA * (.75 + c.n * .14)} fill={`url(#mp-calor-${c.n})`} />)}
            </g>
          )}
          {rota && rota.length > 1 && (
            <g className="mp-rota" aria-hidden="true">
              <polyline points={rota.map(c => c.join(',')).join(' ')} fill="none" stroke="#070913" strokeWidth={7} strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" opacity={0.55} />
              <polyline points={rota.map(c => c.join(',')).join(' ')} fill="none" stroke="#FFB84D" strokeWidth={3.5} strokeDasharray="10 7" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
            </g>
          )}
        </g>
      </svg>
      <canvas ref={canvasRef} className="mp-canvas" aria-hidden="true" />
      <span ref={ctipRef} className="mp-ctip" aria-hidden="true" />

      {/* camada única que acompanha a câmera: rótulos, pins, clusters e marcadores pessoais */}
      <div ref={layerRef} className="mp-layer">
        {(!baseImage || tiles) && REGIONS.map((r, i) => <span key={r.id} ref={el => { labelRefs.current[i] = el; }} className="mp-label">{r.label}</span>)}
        {!pinsHidden && groups.filter(g => !canvasMode || g.key === selectedId).map(g => g.items.length > 1
          ? <ClusterPin key={g.key} g={g} onOpen={openCluster} pinRef={pinRef(g.key, g.x, g.y)} />
          : <MarkerPin key={g.key} m={g.items[0]} done={completed.has(g.key)} sel={g.key === selectedId || !!destaques?.has(g.key)} note={noteIds.has(g.key)} onSelect={onSelect} pinRef={pinRef(g.key, g.x, g.y)} onHover={onHover} />)}
        {aqui && (
          <span ref={pinRef('aqui:', aqui[0], aqui[1])} className="mp-pin mp-aqui" aria-label="Você está aqui" role="img">
            <span className="mp-dot" style={{ background: '#00F0FF', color: '#070913' }}><LocateFixed size={15} /></span>
            <span className="mp-tip">Você está aqui</span>
          </span>
        )}
        {!pinsHidden && customMarkers.map(c => (
          <button key={'u:' + c.id} ref={pinRef('u:' + c.id, c.coordinates[0], c.coordinates[1])} data-ui className="mp-pin mp-custom"
            style={{ '--c': c.color } as CSSProperties} onClick={() => onCustomSelect(c.id)} aria-label={`Meu marcador: ${c.title}`}>
            <span className="mp-dot"><Star size={14} /></span>
            <span className="mp-tip">{c.title}</span>
          </button>
        ))}
      </div>

      {/* canto inferior direito: zoom e camada do mapa (andam para o lado quando a ficha abre) */}
      <div data-ui className={cx('absolute z-10 flex items-end gap-2 transition-[right] duration-300', isMobile ? 'right-2 flex-col' : 'bottom-4 flex-col', shiftRight ? 'right-[504px]' : !isMobile && 'right-3')}
        style={isMobile ? { bottom: hud.bottom + 6 } : undefined}>
        {!isMobile && (
          <div className={cx('flex flex-col overflow-hidden rounded-2xl', PANEL)}>
            {[
              { label: 'Aproximar', icon: Plus, run: () => zoomCenter(1.8) },
              { label: 'Afastar', icon: Minus, run: () => zoomCenter(1 / 1.8) },
              { label: 'Ver Leonida inteira', icon: RotateCcw, run: () => animateTo(camForBounds(boundsRef.current)) },
            ].map(({ label, icon: BIcon, run }, i) => (
              <button key={i} title={label} aria-label={label} onClick={run}
                className={cx('grid h-11 w-11 place-items-center text-[#F4F2FF] transition hover:bg-white/10', FOCUS, i > 0 && 'border-t border-white/10')}>
                <BIcon size={18} />
              </button>
            ))}
          </div>
        )}
        <div className={cx('flex gap-1 rounded-2xl p-1', PANEL, isMobile && 'flex-col')} role="radiogroup" aria-label="Camada do mapa">
          {LAYERS.map(l => {
            const off = l.id === 'detalhado' && tilesDown;
            const on = !off && (l.id === layer || (layer === 'detalhado' && tilesDown && l.id === 'poster')), LIcon = l.icon;
            return (
              <button key={l.id} role="radio" aria-checked={on} aria-disabled={off || undefined} aria-label={l.label}
                title={off ? 'Mapa detalhado indisponível aqui (os blocos do mapa não carregaram, ou outra imagem de mapa está em uso).' : l.label}
                onClick={() => !off && onLayer(l.id)}
                className={cx('flex h-10 items-center gap-2 rounded-xl px-3 text-sm font-semibold transition', FOCUS, off && 'cursor-not-allowed opacity-45', isMobile && 'w-10 justify-center px-0',
                  on ? 'bg-[#FF2A85]/15 text-[#F4F2FF] shadow-[inset_0_0_0_1px_rgba(255,42,133,.6)]' : 'text-[#C4C2E0] hover:text-[#F4F2FF]')}>
                <LIcon size={16} className={on ? 'text-[#FF2A85]' : ''} />
                {!isMobile && <span className="hidden lg:inline">{l.short}</span>}
              </button>
            );
          })}
        </div>
      </div>

      {tiles ? (
        <p data-ui className={cx('absolute bottom-1 z-10 m-0 font-semibold text-white/90 [text-shadow:0_1px_3px_rgba(0,0,0,.85)]',
          isMobile ? 'left-2 right-16 text-[10px] leading-tight' : 'left-1/2 -translate-x-1/2 whitespace-nowrap text-[11px]')} style={isMobile ? { bottom: hud.bottom - 4 } : undefined}>
          {isMobile ? 'Mapa: ' : 'Mapa-base: '}<a className="underline decoration-white/40 underline-offset-2 hover:text-[#00F0FF]" href="https://gtadb.org" target="_blank" rel="noopener">gtadb.org e colaboradores</a>
          {' '}(<a className="underline decoration-white/40 underline-offset-2 hover:text-[#00F0FF]" href="https://creativecommons.org/licenses/by/4.0/deed.pt_BR" target="_blank" rel="noopener">CC BY 4.0</a>)
          {!isMobile && FONTES.filter(f => f.id !== 'gtadb').map(f => <span key={f.id}> · Pontos: <a className="underline decoration-white/40 underline-offset-2 hover:text-[#00F0FF]" href={f.url} target="_blank" rel="noopener">{f.nome}</a></span>)}
          {' '}· Leonida © Rockstar Games
        </p>
      ) : baseImage && !imgFailed && (
        <p data-ui className="pointer-events-none absolute bottom-1 left-1/2 z-10 m-0 -translate-x-1/2 whitespace-nowrap text-[11px] font-semibold text-white/85 [text-shadow:0_1px_3px_rgba(0,0,0,.8)]">
          {baseImage.origem === 'navegador' ? 'Imagem enviada no editor' : 'Mapa oficial de Leonida © Rockstar Games'}
        </p>
      )}
      {/* coordenadas em tempo real: só quando é para tocar num ponto (marcador, editor, estou aqui…) */}
      {!isMobile && crosshair && (
        <div data-ui className={cx('pointer-events-none absolute bottom-7 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2 rounded-xl px-3 py-2 text-[13px] text-[#C4C2E0] tabular-nums', PANEL)}>
          <MousePointer2 size={14} className="text-[#00F0FF]" />
          <span ref={coordsRef}>[X, Y] — passe o mouse no mapa</span>
        </div>
      )}
      {celulasCalor.length > 0 && (
        <div data-ui data-escala-calor className={cx('pointer-events-none absolute z-10 flex items-center gap-2 rounded-xl px-3 py-1.5 text-[12px] font-semibold text-[#C4C2E0]', PANEL)}
          style={isMobile ? { left: '50%', transform: 'translateX(-50%)', top: hud.top + 8, whiteSpace: 'nowrap' } : { right: drawerOpen ? 12 : 76, top: hud.top + 8 }}>
          Falta pouco
          <span className="h-2 w-20 rounded-full" style={{ background: `linear-gradient(90deg, ${CALOR_CORES.join(', ')})` }} />
          Falta muito
        </div>
      )}
      {previa && previa.m.midia?.[0] && (
        // perto do topo (atrás dos filtros), a prévia abre embaixo do pin
        <div className={cx('mp-previa', previa.y - 210 < hud.top && 'baixo')} style={{ left: clamp(previa.x, hud.left + 134, (boxRef.current?.clientWidth ?? 9999) - 134), top: previa.y - 210 < hud.top ? previa.y2 : previa.y }} data-previa>
          <img src={imgSrc(previa.m.midia[0].src)} alt="" />
          <div className="px-3 py-2">
            <b className="block truncate text-[14px]">{previa.m.title}</b>
            <small className="block truncate text-[12px] text-[#9A98BE]">{subtituloDoPin(previa.m) || `${SUB[previa.m.subcategory].label} · clique para abrir`}</small>
          </div>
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
          <stop offset="0" stopColor={scene === 'ilhas' ? '#0F4A63' : '#1B0B30'} /><stop offset="1" stopColor="#070913" />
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
            for (let k = 0; k < 4; k++) if (r() > 0.45) out.push(<rect key={`${x}-${k}`} x={x + 3 + r() * (w - 7)} y={horizon - h + 6 + r() * (h - 12)} width="2.4" height="2.4" fill="#FFB84D" opacity=".75" />);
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
    <figure className="relative m-0 aspect-[2/1] overflow-hidden rounded-2xl border border-[#272B4D]">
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
/** O desenho do pin em miniatura (lista da busca, ficha): mesmo tipo e cor do mapa. */
function IconeDoPin({ m, cor, size = 28 }: { m: MapMarker; cor: string; size?: number }) {
  const tipo = tipoDoPin(m), SIcon = SUB[m.subcategory]?.icon ?? MapPin;
  return (
    <span className="grid shrink-0 place-items-center rounded-full" style={{ width: size, height: size, background: cor, color: '#0B0B18', '--c': cor, boxShadow: `0 0 10px ${cor}66` } as CSSProperties} aria-hidden="true">
      {tipo ? <IconeTipo tipo={tipo} size={Math.round(size * 0.58)} /> : <SIcon size={Math.round(size * 0.52)} />}
    </span>
  );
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
      <Search size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#C4C2E0]" />
      <input ref={inputRef} type="search" value={query} placeholder={isMobile ? 'Buscar em Leonida…' : 'O que você procura em Leonida?'}
        role="combobox" aria-expanded={showList} aria-controls="search-results" aria-autocomplete="list"
        aria-activedescendant={showList && results[idx] ? `res-${hitId(results[idx])}` : undefined} aria-label="Buscar no mapa"
        onChange={e => { setQuery(e.target.value); setOpen(true); }} onFocus={() => setOpen(true)}
        onKeyDown={e => {
          if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); setIdx(i => (results.length ? (i + 1) % results.length : 0)); }
          else if (e.key === 'ArrowUp') { e.preventDefault(); setIdx(i => (results.length ? (i - 1 + results.length) % results.length : 0)); }
          else if (e.key === 'Enter') { e.preventDefault(); if (results[idx]) pick(results[idx]); }
          else if (e.key === 'Escape') { e.stopPropagation(); if (showList) setOpen(false); else if (query) setQuery(''); else inputRef.current?.blur(); }
        }}
        className="h-11 w-full appearance-none rounded-xl border border-white/10 bg-[#070913]/55 pl-11 pr-12 text-base text-[#F4F2FF] placeholder:text-[#9A98BE] focus:border-[#00F0FF]/60 focus:shadow-[0_0_0_3px_rgba(0,240,255,.18)] focus:outline-none [&::-webkit-search-cancel-button]:hidden" />
      {query
        ? <button aria-label="Limpar busca" onClick={() => { setQuery(''); inputRef.current?.focus(); }} className={cx('absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-[#C4C2E0] hover:bg-white/10', FOCUS)}><X size={16} /></button>
        : <kbd className="absolute right-2.5 top-1/2 hidden h-6 w-6 -translate-y-1/2 place-items-center rounded-md border border-[#272B4D] text-[13px] text-[#9A98BE] sm:grid">/</kbd>}
      {showList && (
        <div id="search-results" role="listbox" className="vidro thin-scroll absolute inset-x-0 top-[52px] z-50 max-h-[min(440px,60vh)] overflow-auto rounded-2xl p-1.5" style={{ background: 'rgba(13,15,32,.94)' }}>
          {results.length === 0 && <p className="m-0 p-3.5 text-[#C4C2E0]">Nada encontrado para “{query.trim()}”.</p>}
          {results.map((h, i) => {
            const id = hitId(h), color = h.kind === 'marker' ? CATEGORY[h.m.category].color : h.c.color;
            return (
              <button key={id} id={`res-${id}`} role="option" aria-selected={i === idx} tabIndex={-1} onMouseEnter={() => setIdx(i)} onClick={() => pick(h)}
                className={cx('flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left', i === idx ? 'bg-[#FF2A85]/15' : 'hover:bg-white/5')}>
                {h.kind === 'marker'
                  ? <IconeDoPin m={h.m} cor={color} />
                  : <Star size={14} className="shrink-0" style={{ color }} />}
                <span className="min-w-0 flex-1">
                  <b className="block truncate text-[15px] font-semibold">{highlight(h.kind === 'marker' ? h.m.title : h.c.title, q)}</b>
                  <small className="block truncate text-[13px] text-[#C4C2E0]">
                    {h.kind === 'marker' ? (h.m.semLocal ? `Catálogo de veículos · ${String(h.m.ficha?.classe ?? '')}` : `${ondeFica(h.m)} · ${subtituloDoPin(h.m) || SUB[h.m.subcategory].label}`) : 'Meu marcador'}
                  </small>
                </span>
                {h.kind === 'marker' && completed.has(h.m.id) && <Check size={16} className="text-[#00F0FF]" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

/* ---------- 7.5 Sidebar: abas, progresso, filtros, lista de itens, platina ---------- */
/**
 * Logo do site "O Corre": o pino de mapa é o "O" do nome, com linhas de velocidade (o corre, a rota de coleta)
 * e as listras do pôr do sol. Desenho próprio: não usa nem imita o logo oficial do jogo.
 */
export function LogoCorre({ size = 40 }: { size?: number }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className="shrink-0">
      <defs>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#FFB84D" /><stop offset=".55" stopColor="#FF5E62" /><stop offset="1" stopColor="#FF2A85" /></linearGradient>
        <mask id={`${id}m`} maskUnits="userSpaceOnUse" x="0" y="0" width="64" height="64"><rect width="64" height="64" fill="#fff" /><rect y="41" width="64" height="2.6" /><rect y="47" width="64" height="3.2" /></mask>
      </defs>
      <path fill={`url(#${id}g)`} fillRule="evenodd" mask={`url(#${id}m)`} d="M38 61C32 52 19 40 19 25a19 19 0 0 1 38 0c0 15-13 27-19 36ZM38 16.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17Z" />
      <g stroke="#00F0FF" strokeWidth="3.6" strokeLinecap="round"><path d="M4 17h9" /><path d="M1.8 25h11.4" /><path d="M5 33h8" /></g>
    </svg>
  );
}

function ProgressBar({ value, color, height = 'h-2.5' }: { value: number; color?: string; height?: string }) {
  return (
    <div className={cx('w-full overflow-hidden rounded-full bg-white/[.08]', height)}>
      <div className={cx('h-full rounded-full transition-[width] duration-500', !color && 'sunset-bg')}
        style={{ width: `${value}%`, background: color }} />
    </div>
  );
}

/** Categorias que o painel lista em cada aba (o mapa mostra o que estiver ligado; ao trocar de aba, liga só o daquela aba). */
const TAB_SCOPE: Record<SidebarTab, CategoryId[] | null> = { leonida: null, roubos: ['roubos'], colecionaveis: ['reliquias', 'cartas', 'midia', 'exploracao'], veiculos: ['veiculos', 'servicos-auto', 'transporte'], easter: ['misterios'], platina: null };
/* Abas na ordem do que mais se procura: o mapa, veículos, coleção, segredos e, por fim, os roubos (que também estão nos chips). */
const TABS: { id: SidebarTab; label: string; curto?: string }[] = [
  { id: 'leonida', label: 'Mapa' }, { id: 'veiculos', label: 'Veículos' }, { id: 'colecionaveis', label: 'Colecionáveis', curto: 'Coleção' },
  { id: 'easter', label: 'Easter eggs' }, { id: 'roubos', label: 'Roubos' },
];
/** O que liga no mapa ao entrar em cada aba (só aquilo: o resto sai do mapa). */
const SUBS_DA_ABA = (t: SidebarTab): SubcategoryId[] => t === 'roubos' ? GRUPOS_ROUBO.flatMap(g => g.subs) : (TAB_SCOPE[t] ?? []).flatMap(c => CATEGORY[c].subs.map(x => x.id));
const SECTION_H = 'ff-display m-0 text-[15px] uppercase tracking-[.06em] text-[#FFB84D]';
const SMALL_BTN = `inline-flex h-8 items-center gap-1.5 rounded-lg border border-[#272B4D] bg-white/[.04] px-2.5 text-[13px] font-semibold text-[#F4F2FF] transition hover:bg-white/10 ${FOCUS}`;

function TipBubble() {
  const [i, setI] = useState(() => Math.floor(Math.random() * TIPS.length));
  const [hidden, setHidden] = useState(false);
  useEffect(() => { const t = setInterval(() => setI(n => (n + 1) % TIPS.length), 9000); return () => clearInterval(t); }, []);
  if (hidden) return null;
  return (
    <div className="mt-3 flex items-start gap-2 rounded-2xl border border-[#FFB84D]/30 bg-[#FFB84D]/[.07] py-2 pl-3 pr-1.5 text-sm">
      <Lightbulb size={17} className="mt-0.5 shrink-0 text-[#FFB84D]" />
      <p className="m-0 min-w-0 flex-1 leading-snug"><b className="text-[#FFB84D]">Dica: </b>{TIPS[i]}</p>
      <button onClick={() => setI(n => (n + 1) % TIPS.length)} aria-label="Próxima dica" className={cx('grid h-7 w-7 shrink-0 place-items-center rounded-lg text-[#C4C2E0] hover:bg-white/10', FOCUS)}><ChevronRight size={15} /></button>
      <button onClick={() => setHidden(true)} aria-label="Esconder dicas" className={cx('grid h-7 w-7 shrink-0 place-items-center rounded-lg text-[#C4C2E0] hover:bg-white/10', FOCUS)}><X size={14} /></button>
    </div>
  );
}

function PlatinaPanel({ completed, manual, onToggle, onShow }: { completed: Set<string>; manual: Set<string>; onToggle(id: string): void; onShow(t: Trophy): void }) {
  const rows = trophiesData.map(t => { const pr = trophyProgress(t, completed, manual); return { t, ...pr, ok: pr.total > 0 && pr.done >= pr.total }; });
  const got = rows.filter(r => r.ok).length, C = 2 * Math.PI * 34, gs = trophiesData.reduce((a, t) => a + (t.gamerscore ?? 0), 0);
  return (
    <>
      <section className="flex items-center gap-4 rounded-2xl border border-[#272B4D] bg-[#070913]/50 p-4">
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
          <p className="m-0 mt-1 text-sm text-[#C4C2E0]">troféus conquistados</p>
        </div>
      </section>
      <p className="m-0 mt-3 text-[13px] leading-relaxed text-[#9A98BE]">Lista oficial do jogo: {rows.length} troféus ({gs} G no Xbox), segundo o <a href={WIKI_FONTE.paginas[1]} target="_blank" rel="noopener noreferrer" className="underline decoration-dotted hover:text-[#F4F2FF]">GTA Wiki</a>. Os ligados ao mapa e às missões avançam sozinhos quando você marca; os outros você marca à mão.</p>
      <div className="mt-3 grid gap-2">
        {rows.map(({ t, done, total, ok }) => {
          const color = TIER_COLOR[t.tier], TIcon = t.tier === 'platina' ? Crown : ok ? Award : Medal;
          const canShow = !!subsDaRegra(t.rule), deMissao = !!missoesDaRegra(t.rule);
          return (
            <div key={t.id} className="rounded-2xl border p-3" style={{ borderColor: ok ? `${color}88` : '#272B4D', background: ok ? `${color}14` : 'rgba(11,5,18,.4)' }}>
              <div className="flex gap-3">
                <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl" style={{ color, background: `${color}22`, border: `1px solid ${color}66` }}><TIcon size={20} /></span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-x-2">
                    <b className="text-[15px]" title={t.original}>{t.title}</b>
                    <span className="text-[13px] font-semibold" style={{ color }}>{TIER_LABEL[t.tier]}{t.gamerscore ? <span className="font-normal text-[#9A98BE]"> · {t.gamerscore} G</span> : null}</span>
                    {ok && <span className="text-[13px] font-semibold text-[#00F0FF]">✓ Conquistado</span>}
                  </div>
                  <p className="m-0 mt-0.5 text-[13px] leading-snug text-[#C4C2E0]">{t.description}</p>
                  {t.rule.kind !== 'manual' && (
                    <div className="mt-2 flex items-center gap-2">
                      <ProgressBar value={total ? (done / total) * 100 : 0} color={color} height="h-1.5" />
                      <span className="shrink-0 text-[13px] tabular-nums text-[#C4C2E0]">{done}/{total}</span>
                    </div>
                  )}
                  <div className="mt-2 flex gap-2">
                    {t.rule.kind === 'manual' && (
                      <button onClick={() => onToggle(t.id)} aria-pressed={ok} className={SMALL_BTN}>{ok ? <><CircleCheck size={14} className="text-[#00F0FF]" />Conquistado</> : <><CircleIcon size={14} />Marcar como conquistado</>}</button>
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
  onNovidades(): void;
  onPix(): void;
  onQr(): void;
  onInstalar?: () => void;
  activeFilters: number; onClearFilters(): void;
  clustering: boolean; onClustering(v: boolean): void;
  stress: boolean; onStress(v: boolean): void;
  favSubs: Set<SubcategoryId>; onToggleFav(s: SubcategoryId): void; onSolo(ids: SubcategoryId[], label: string): void;
  chapter: number | null; onChapter(n: number | null): void;
  editor: boolean; onEditor(v: boolean): void;
  onAddVeiculo(): void; selectedId: string | null;
  /** Ir direto ao ponto no mapa (fecha o painel e destaca o pin). */
  onIrNoMapa(id: string): void;
  /** Vários pontos de uma vez (lista de carros raros). */
  onIrNoMapaVarios?: (ids: string[]) => void;
  /** Carros raros e escondidos no mapa (o mesmo do chip da barra de filtros). */
  onRaros?: (qual?: string) => void;
  /** Painel flutuante do HUD: onde abre (topo; no celular, também a distância do rodapé) e como fecha. */
  isMobile: boolean; topo: number; baixo: number; onClose(): void; onSave(): void; conta?: ContaResumo;
}
const TITULO_PAINEL: Record<SidebarTab, string> = { leonida: 'Camadas e listas', roubos: 'Roubos', colecionaveis: 'Colecionáveis', veiculos: 'Veículos', easter: 'Easter eggs', platina: 'Platina' };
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
    <div className="mt-2 rounded-xl border border-[#272B4D] bg-white/[.03] p-3">
      <p className="m-0 text-base leading-relaxed">{pt}</p>
      <p className="m-0 mt-1.5 flex items-center gap-1.5 text-[13px] text-[#9A98BE]"><Languages size={14} />Tradução automática feita pelo seu navegador</p>
    </div>
  );
  return (
    <div className="mt-2 flex flex-wrap items-center gap-2">
      {T && estado !== 'erro'
        ? <button onClick={traduzir} disabled={estado === 'traduzindo'} className={SMALL_BTN}><Languages size={14} />{estado === 'traduzindo' ? 'Traduzindo…' : 'Traduzir para português'}</button>
        : <a href={google} target="_blank" rel="noopener noreferrer" className={SMALL_BTN}><Languages size={14} />Traduzir no Google Tradutor</a>}
      {estado === 'erro' && <span className="text-[13px] text-[#9A98BE]">O tradutor do navegador não está disponível aqui.</span>}
    </div>
  );
}

/** Missões sem local: lista com nome, agrupada por capítulo (principais) ou por quem passa (secundárias). */
function ListaDeMissoes({ pend, cor, completed, onToggle, onOpen, chapter }: { pend: MapMarker[]; cor: string; completed: Set<string>; onToggle(id: string): void; onOpen(id: string): void; chapter: number | null }) {
  const sp = useContext(SpoilerCtx);
  const principais = pend.some(m => m.subcategory === 'principal');
  const lista = pend.filter(m => chapter === null || m.chapter === undefined || m.chapter === chapter);
  const grupos = new Map<string, MapMarker[]>();
  for (const m of lista) {
    const nomeCap = m.chapter !== undefined ? nomeDoCapitulo(m.chapter, sp.cap) : '';
    const k = m.chapter !== undefined ? (m.chapter === 0 ? 'Prólogo' : `Capítulo ${m.chapter}${nomeCap ? ` · ${nomeCap}` : ''}`) : String(m.ficha?.contato ?? 'Outras');
    const l = grupos.get(k); if (l) l.push(m); else grupos.set(k, [m]);
  }
  const feitos = lista.filter(m => completed.has(m.id)).length;
  const [aberto, setAberto] = useState<string | null>(() => [...grupos.entries()].find(([, l]) => l.some(m => !completed.has(m.id)))?.[0] ?? null);
  return (
    <li className="mb-1 mt-1 rounded-lg border border-dashed border-[#3a2758] bg-white/[.02] p-2">
      {principais && (
        <label className="mb-1.5 flex flex-wrap items-center gap-2 rounded-md bg-white/[.03] px-2 py-1.5 text-[13px] text-[#C4C2E0]" data-sem-spoiler>
          <EyeOff size={14} className="shrink-0 text-[#FF7AB8]" /><b className="text-[#F4F2FF]">Sem spoiler</b>
          <select value={sp.cap ?? ''} onChange={e => sp.setCap(e.target.value === '' ? null : Number(e.target.value))} className="ml-auto h-8 rounded-md border border-[#272B4D] bg-[#0b0d1c] px-2 text-[13px] text-[#F4F2FF]" aria-label="Modo sem spoiler: em que capítulo você está">
            <option value="">desligado (mostrar tudo)</option>
            {CHAPTERS.map(c => <option key={c.n} value={c.n}>{c.n === 0 ? 'estou no Prólogo' : `estou no Capítulo ${c.n}`}</option>)}
          </select>
        </label>
      )}
      <p className="m-0 text-[13px] leading-tight text-[#C4C2E0]"><b className="text-[#F4F2FF]">{feitos} de {lista.length}</b> concluídas{chapter !== null ? ` (${CHAPTER_LABEL[chapter]})` : ''} · lista do <a href={WIKI_FONTE.paginas[0]} target="_blank" rel="noopener noreferrer" className="underline decoration-dotted">GTA Wiki</a></p>
      <div className="mt-1.5 flex flex-col gap-1">
        {[...grupos.entries()].map(([g, ms]) => {
          const ok = ms.filter(m => completed.has(m.id)).length, open = aberto === g;
          return (
            <div key={g}>
              <button onClick={() => setAberto(open ? null : g)} aria-expanded={open} className={cx('flex w-full items-center gap-2 rounded-md px-1.5 py-1 text-left text-[13px] font-semibold hover:bg-white/5', FOCUS)}>
                <ChevronRight size={13} className={cx('shrink-0 transition', open && 'rotate-90')} />
                <span className="min-w-0 flex-1 truncate">{g}</span>
                <span className="shrink-0 tabular-nums text-[#9A98BE]" style={ok === ms.length ? { color: cor } : undefined}>{ok}/{ms.length}</span>
              </button>
              {open && (
                <ul className="m-0 list-none p-0 pl-4" aria-label={g}>
                  {ms.map(m => {
                    const d = completed.has(m.id), oculto = escondido(m, sp.cap);
                    return (
                      <li key={m.id} className="flex items-center gap-1.5">
                        <button onClick={() => onToggle(m.id)} aria-pressed={d} aria-label={`${d ? 'Desmarcar' : 'Marcar'} ${oculto ? `missão escondida do capítulo ${m.chapter}` : m.title}`} className={cx('grid h-7 w-7 shrink-0 place-items-center rounded-md', FOCUS)}>
                          {d ? <CircleCheck size={16} style={{ color: cor }} /> : <CircleIcon size={16} className="text-[#9A98BE]" />}
                        </button>
                        {oculto ? (
                          <button onClick={() => sp.revelar(m.id)} className={cx('flex min-w-0 flex-1 items-center gap-1.5 rounded-md py-1 text-left text-[13px] text-[#9A98BE]', FOCUS, d && 'line-through')} data-spoiler title="Escondida pelo modo sem spoiler: toque para ver o nome">
                            <span className="h-2.5 w-24 shrink-0 rounded-full bg-[#9A98BE]/30" aria-hidden="true" /><span className="truncate">escondida · ver</span>
                          </button>
                        ) : (
                          <button onClick={() => onOpen(m.id)} className={cx('min-w-0 flex-1 truncate rounded-md py-1 text-left text-[13px] hover:underline', FOCUS, d && 'text-[#9A98BE] line-through')}>
                            {m.title}{m.tags?.includes('opcional') ? <span className="text-[#9A98BE]"> (opcional)</span> : null}
                          </button>
                        )}
                        {!oculto && m.chapter !== undefined && m.ficha?.contato ? <span className="max-w-[40%] shrink-0 truncate text-[12px] text-[#9A98BE]">{String(m.ficha.contato)}</span> : null}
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
/*
 * Itens de uma camada que ainda não têm posição em nenhuma base aberta: não viram lista clicável
 * (nada para mostrar no mapa), só um contador para marcar os que você achou no jogo.
 * Os ids ck-<sub>-<n> continuam os mesmos, então o progresso salvo não muda.
 */
function PendentesNumerados({ sub, completed, onToggle }: PendentesProps) {
  const pend = itensDaSub(sub).pendentes;
  const feitos = pend.filter(m => completed.has(m.id)).length;
  const proximo = pend.find(m => !completed.has(m.id)), ultimo = [...pend].reverse().find(m => completed.has(m.id));
  const btn = cx('inline-flex h-8 min-w-8 items-center justify-center gap-0.5 rounded-lg border border-[#272B4D] px-1.5 text-[13px] font-semibold text-[#F4F2FF] hover:bg-white/10 disabled:opacity-40', FOCUS);
  return (
    <li className="mb-1 mt-1 rounded-lg border border-dashed border-[#3a2758] bg-white/[.02] p-2" data-contador-sem-local={sub}>
      <div className="flex items-center gap-1.5">
        <span className="min-w-0 flex-1 text-[13px] leading-tight text-[#C4C2E0]"><b className="text-[#F4F2FF]">+{pend.length} ainda sem local</b> nas bases · achei <b className="tabular-nums text-[#F4F2FF]">{feitos}</b>{PARA_100[sub] ? <> · <b className="text-[#F4F2FF]">{PARA_100[sub]}</b> bastam para os 100%</> : null}</span>
        <button className={btn} disabled={!ultimo} onClick={() => ultimo && onToggle(ultimo.id)} aria-label="Desmarcar o último achado sem local" title="Desmarcar o último"><Minus size={14} /></button>
        <button className={btn} disabled={!proximo} onClick={() => proximo && onToggle(proximo.id)} aria-label="Marcar mais um achado sem local" title="Marcar mais um achado"><Plus size={14} />1</button>
      </div>
      <p className="m-0 mt-1 text-[12px] leading-snug text-[#9A98BE]">Ainda não há posição deles em nenhuma base aberta, então não dá para mostrar no mapa. Achou um no jogo? Use o +1. Quando a posição aparecer numa base, ele vira pin sozinho.</p>
    </li>
  );
}

/* ---------- Aba Roubos: tudo que dá para roubar, com quanto rende e a segurança ---------- */
export const GRUPOS_ROUBO: { id: string; label: string; subs: SubcategoryId[] }[] = [
  { id: 'lojas', label: 'Lojas', subs: ['conveniencia', 'lanchonete', 'bebidas', 'penhor'] },
  { id: 'joalherias', label: 'Joalherias', subs: ['joalheria'] },
  { id: 'bancos', label: 'Bancos', subs: ['agencia', 'banco-grande'] },
  { id: 'agiotas', label: 'Agiotas', subs: ['agiota'] },
  { id: 'ilegais', label: 'Operações ilegais', subs: ['gangue'] },
  { id: 'carros-fortes', label: 'Carros-fortes', subs: ['carro-forte'] },
  { id: 'caixas', label: 'Caixas eletrônicos', subs: ['caixa'] },
  { id: 'golpes', label: 'Grandes golpes', subs: ['golpe'] },
  { id: 'receptadores', label: 'Onde vender', subs: ['receptador'] },
];
/** Maior valor citado em "Quanto rende" ($4.500 a $12.000 → 12000); sem número, -1 (vai para o fim). */
export function valorDoRoubo(m: MapMarker): number {
  const t = String(m.ficha?.ganho ?? ''), ns = [...t.matchAll(/\$\s*([\d.,]+)\s*(mil|k)?/gi)].map(x => Number(x[1].replace(/[.,]/g, '')) * (x[2] ? 1000 : 1));
  return ns.length ? Math.max(...ns) : -1;
}
const ORDEM_NIVEL: Record<string, number> = { Baixa: 1, Média: 2, Alta: 3 };
const NIVEL_CAMPO = fichaCampos('roubos').find(c => c.id === 'nivel')!;
function ListaRoubos({ completed, hiddenSubs, onToggleDone, onIr, onSolo }: { completed: Set<string>; hiddenSubs: Set<SubcategoryId>; onToggleDone(id: string): void; onIr(id: string): void; onSolo(ids: SubcategoryId[], label: string): void }) {
  const [ordem, setOrdem] = useState<'valor' | 'seguranca' | 'nome'>('valor');
  const [mostrar, setMostrar] = useState(80);
  const grupos = GRUPOS_ROUBO.map(g => ({ ...g, pins: markersData.filter(m => g.subs.includes(m.subcategory)) })).filter(g => g.pins.length);
  const soEste = (subs: SubcategoryId[]) => { const set = new Set(subs.filter(subTemConteudo)); return set.size > 0 && ALL_SUBS.every(x => hiddenSubs.has(x) !== set.has(x)); };
  const todosSubs = grupos.flatMap(g => g.subs);
  const ativo = grupos.find(g => soEste(g.subs));
  const base = ativo ? ativo.pins : grupos.flatMap(g => g.pins);
  const lista = [...base].sort((a, b) => ordem === 'valor' ? valorDoRoubo(b) - valorDoRoubo(a) || a.title.localeCompare(b.title)
    : ordem === 'seguranca' ? (ORDEM_NIVEL[String(a.ficha?.nivel)] ?? 9) - (ORDEM_NIVEL[String(b.ficha?.nivel)] ?? 9) || valorDoRoubo(b) - valorDoRoubo(a)
    : a.title.localeCompare(b.title));
  const feitos = base.filter(m => completed.has(m.id)).length;
  useEffect(() => setMostrar(80), [ativo?.id, ordem]);
  return (
    <section data-lista-roubos>
      <p className="m-0 text-[13px] leading-snug text-[#C4C2E0]">Tudo o que dá para roubar em Leonida, com <b className="text-[#F4F2FF]">quanto rende</b> e a <b className="text-[#F4F2FF]">segurança</b>. Toque num lugar para ir direto ao ponto no mapa.</p>
      <div role="group" aria-label="Tipo de roubo" className="mt-3 flex flex-wrap gap-1.5">
        <button aria-pressed={!ativo} onClick={() => onSolo(todosSubs, 'Roubos')} className={cx('h-8 rounded-full border px-3 text-[13px] font-semibold', FOCUS, !ativo ? 'border-[#FF7B00] bg-[#FF7B00]/20 text-[#F4F2FF]' : 'border-white/10 text-[#C4C2E0] hover:text-[#F4F2FF]')}>Todos <span className="tabular-nums opacity-70">{grupos.reduce((t, g) => t + g.pins.length, 0)}</span></button>
        {grupos.map(g => {
          const on = ativo?.id === g.id;
          return (
            <button key={g.id} aria-pressed={on} data-tipo-roubo={g.id} onClick={() => (on ? onSolo(todosSubs, 'Roubos') : onSolo(g.subs, g.label))}
              className={cx('h-8 rounded-full border px-3 text-[13px] font-semibold', FOCUS, on ? 'border-[#FF7B00] bg-[#FF7B00]/20 text-[#F4F2FF]' : 'border-white/10 text-[#C4C2E0] hover:text-[#F4F2FF]')}>
              {g.label} <span className="tabular-nums opacity-70">{g.pins.length}</span>
            </button>
          );
        })}
      </div>
      <div className="mt-3 flex items-center justify-between gap-2">
        <span className="text-[13px] text-[#9A98BE]"><b className="tabular-nums text-[#F4F2FF]">{feitos}</b> de {base.length} feitos</span>
        <span role="group" aria-label="Ordenar por" className="flex overflow-hidden rounded-lg border border-white/10">
          {([['valor', 'Valor'], ['seguranca', 'Segurança'], ['nome', 'Nome']] as const).map(([k, l], i) => (
            <button key={k} aria-pressed={ordem === k} onClick={() => setOrdem(k)} className={cx('h-8 px-2.5 text-[12px] font-semibold', FOCUS, i > 0 && 'border-l border-white/10', ordem === k ? 'bg-white/15 text-[#F4F2FF]' : 'text-[#C4C2E0] hover:bg-white/5')}>{l}</button>
          ))}
        </span>
      </div>
      <ul className="m-0 mt-2 grid list-none gap-1.5 p-0">
        {lista.slice(0, mostrar).map(m => {
          const d = completed.has(m.id), nivel = m.ficha?.nivel !== undefined ? String(m.ficha.nivel) : '', cor = nivel ? tomDe(NIVEL_CAMPO, nivel) : undefined;
          const ganho = m.ficha?.ganho !== undefined ? String(m.ficha.ganho) : '', venda = m.subcategory === 'receptador';
          return (
            <li key={m.id} className="flex items-stretch gap-1" data-roubo={m.id}>
              <button onClick={() => onIr(m.id)} className={cx('grid min-w-0 flex-1 grid-cols-[30px_minmax(0,1fr)] items-start gap-2.5 rounded-xl border border-white/10 bg-white/[.03] px-2.5 py-2 text-left transition hover:border-[#FF7B00]/60', FOCUS)}>
                <span className="mt-0.5"><IconeDoPin m={m} cor={CATEGORY[m.category].color} size={30} /></span>
                <span className="min-w-0">
                  <span className={cx('block text-[14px] font-semibold leading-snug', d && 'text-[#9A98BE] line-through')}>{m.title}</span>
                  <span className="block truncate text-[12px] text-[#9A98BE]">{SUB[m.subcategory].label} · {ondeFica(m)}</span>
                  {!venda && (
                    <span className="mt-1.5 flex flex-wrap gap-1.5">
                      <span className={cx('inline-flex max-w-full items-center gap-1 rounded-full border px-2 py-0.5 text-[12px] font-bold tabular-nums', ganho ? 'border-[#FFB84D]/45 bg-[#FFB84D]/10 text-[#FFB84D]' : 'border-dashed border-white/15 text-[#9A98BE]')} title="Quanto rende">
                        <Banknote size={13} className="shrink-0" /><span className="truncate">{ganho || 'valor a confirmar'}</span>
                      </span>
                      <span className={cx('inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[12px] font-bold', !cor && 'border-dashed border-white/15')} style={cor ? { color: cor, borderColor: `${cor}66`, background: `${cor}14` } : { color: '#9A98BE' }} title="Nível de segurança">
                        <Shield size={12} className="shrink-0" />{nivel ? `Segurança ${nivel.toLowerCase()}` : 'segurança a confirmar'}
                      </span>
                    </span>
                  )}
                  {m.ficha?.precisa ? <span className="mt-1 block text-[12px] leading-snug text-[#C4C2E0]">Precisa: {String(m.ficha.precisa)}</span> : null}
                </span>
              </button>
              {!venda && <button role="checkbox" aria-checked={d} aria-label={`Feito: ${m.title}`} onClick={() => onToggleDone(m.id)}
                className={cx('grid w-9 shrink-0 place-items-center rounded-xl border border-white/10 transition hover:bg-white/10', FOCUS)} style={{ color: d ? '#00F0FF' : '#9A98BE' }}>
                {d ? <CircleCheck size={18} /> : <CircleIcon size={18} />}
              </button>}
            </li>
          );
        })}
      </ul>
      {lista.length > mostrar && <button onClick={() => setMostrar(x => x + 120)} className={cx(SMALL_BTN, 'mt-2 w-full justify-center')}>Mostrar mais {Math.min(120, lista.length - mostrar)} de {lista.length - mostrar}</button>}
      <p className="m-0 mt-3 text-[12px] leading-snug text-[#9A98BE]">Valor e segurança vêm das bases abertas e dos guias de jogadores. Onde ainda não se sabe, aparece "a confirmar" (nada é inventado).</p>
    </section>
  );
}

/* ---------- Aba Veículos › Raros (3.11): carros escondidos, por etapas e variantes raras, com o passo a passo ---------- */
const GRUPOS_RAROS: { id: string; label: string; dica: string; teste(m: MapMarker): boolean }[] = [
  { id: 'etapas', label: 'Por etapas e recompensas', dica: 'Saem completando algo: murais, trilhas, desafios, missões, códigos.', teste: m => ['recompensa', 'etapas', 'encontro', 'horario-clima', 'pistas'].includes(m.guia?.tipoAtivacao ?? '') && !m.guia?.cadeia?.id.startsWith('wyman-') },
  { id: 'wyman', label: 'Projetos do Wyman (peças e encomendas)', dica: 'As peças de cada clássico ficam espalhadas; a encomenda pede para escanear com o WAiNK.', teste: m => !!m.guia?.cadeia?.id.startsWith('wyman-') },
  { id: 'garagem', label: 'Em garagens fechadas', dica: 'Dentro de garagens de casas, mansões e lojas.', teste: m => m.guia?.tipoAtivacao === 'garagem' },
  { id: 'escondido', label: 'Escondidos (galpões, celeiros, hangares)', dica: 'Em lugares fechados ou fora de vista.', teste: m => m.guia?.tipoAtivacao === 'escondido' },
  { id: 'container', label: 'Trancados em contêineres', dica: 'Precisam do cortador (Cut-Off Tool) e, às vezes, de um veículo para tirar o que está na frente.', teste: m => m.guia?.tipoAtivacao === 'container' },
  { id: 'variante', label: 'Variantes raras e homenagens', dica: 'Rosa, dourados, roxos e a homenagem ao Paul Walker.', teste: m => m.guia?.raridade?.nivel === 'raro' },
];
function ListaCarrosRaros({ completed, onToggleDone, onOpen, onVer, onRaros }: { completed: Set<string>; onToggleDone(id: string): void; onOpen(id: string): void; onVer?: (ids: string[]) => void; onRaros?: (qual?: string) => void }) {
  const [aberto, setAberto] = useState<string | null>('etapas');
  const todos = markersData.filter(m => raridadeDoPin(m));
  const usados = new Set<string>();
  const grupos = GRUPOS_RAROS.map(g => { const ms = todos.filter(m => !usados.has(m.id) && g.teste(m)); ms.forEach(m => usados.add(m.id)); return { ...g, ms }; }).filter(g => g.ms.length);
  const feitos = todos.filter(m => completed.has(m.id)).length;
  return (
    <section data-lista-raros>
      <div className="rounded-2xl border border-[#FFD166]/35 bg-gradient-to-br from-[#FFD166]/[.10] to-[#C77DFF]/[.10] p-3">
        <div className="flex items-center justify-between gap-3">
          <p className="m-0 min-w-0 flex-1 text-sm leading-snug text-[#C4C2E0]"><Gem size={16} className="mr-1.5 inline align-[-3px] text-[#FFD166]" /><b className="text-[#F4F2FF]">{feitos} de {todos.length}</b> carros raros e escondidos</p>
          {onRaros && <button onClick={() => onRaros('raros')} className={cx(SMALL_BTN, 'h-8 shrink-0 whitespace-nowrap')} data-ver-raros><MapPin size={13} />Ver no mapa</button>}
        </div>
        <p className="m-0 mt-2 text-[12px] leading-snug text-[#9A98BE]">
          <span className="mr-1 inline-flex items-center gap-1 font-semibold text-[#C77DFF]"><KeyRound size={12} />roxo</span>= escondido ou por etapas ·
          <span className="mx-1 inline-flex items-center gap-1 font-semibold text-[#FFD166]"><Gem size={12} />dourado</span>= variante rara. Toque num carro para ver o passo a passo.
        </p>
      </div>
      {grupos.map(g => {
        const open = aberto === g.id, ok = g.ms.filter(m => completed.has(m.id)).length;
        return (
          <div key={g.id} className="mt-3 rounded-xl border border-white/10 bg-white/[.03]" data-grupo-raro={g.id}>
            <div className="flex items-center gap-1">
              <button aria-expanded={open} onClick={() => setAberto(open ? null : g.id)} className={cx('flex min-w-0 flex-1 items-center gap-2 rounded-xl px-2.5 py-2 text-left', FOCUS)}>
                <ChevronRight size={16} className={cx('shrink-0 text-[#9A98BE] transition-transform', open && 'rotate-90')} />
                <span className="min-w-0 flex-1"><b className="block truncate text-[14px]">{g.label}</b><span className="block truncate text-[11.5px] text-[#9A98BE]">{g.dica}</span></span>
                <span className="shrink-0 text-[12px] tabular-nums text-[#C4C2E0]">{ok}/{g.ms.length}</span>
              </button>
              {onVer && <button onClick={() => onVer(g.ms.map(m => m.id))} aria-label={`Ver no mapa: ${g.label}`} className={cx('grid h-10 w-9 shrink-0 place-items-center rounded-lg text-[#9A98BE] hover:bg-white/10 hover:text-[#F4F2FF]', FOCUS)}><MapPin size={16} /></button>}
            </div>
            {open && (
              <ul className="m-0 mb-2 ml-3 mr-2 list-none border-l border-white/10 p-0 pl-1.5">
                {g.ms.map(m => { const d = completed.has(m.id), rar = raridadeDoPin(m); return (
                  <li key={m.id} className="flex items-center gap-0.5" data-carro-raro={rar ?? 'serie'}>
                    <button role="checkbox" aria-checked={d} aria-label={`Peguei: ${m.title}`} onClick={() => onToggleDone(m.id)} className={cx('grid h-8 w-8 shrink-0 place-items-center rounded-full hover:bg-white/10', FOCUS)} style={{ color: d ? '#00F0FF' : '#9A98BE' }}>
                      {d ? <CircleCheck size={17} /> : <CircleIcon size={17} />}
                    </button>
                    <button onClick={() => onOpen(m.id)} className={cx('flex min-w-0 flex-1 items-center gap-2 rounded-lg px-1.5 py-1 text-left hover:bg-white/5', FOCUS)}>
                      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full" style={{ background: `${rar ? COR_RARIDADE[rar] : '#D49BFF'}26`, color: rar ? COR_RARIDADE[rar] : '#D49BFF' }}>{rar === 'raro' ? <Gem size={14} /> : rar === 'secreto' ? <KeyRound size={14} /> : <Route size={14} />}</span>
                      <span className="min-w-0 flex-1">
                        <span className={cx('block truncate text-sm', d && 'text-[#9A98BE] line-through')}>{m.title}</span>
                        <span className="block truncate text-[12px] text-[#9A98BE]">{subtituloDoPin(m)} · {m.guia?.etapas.length ?? 0} passos</span>
                      </span>
                    </button>
                  </li>); })}
              </ul>
            )}
          </div>
        );
      })}
      <p className="m-0 mt-3 text-[12px] leading-snug text-[#7E7CA3]">Raro = o que a fonte diz: garagem fechada, galpão, contêiner, etapas, recompensa, horário, variante rosa, dourada ou roxa e homenagem. Nada inventado.</p>
    </section>
  );
}

/* ---------- Aba Colecionáveis: todas as coleções, com o progresso de cada uma ---------- */
function ListaColecionaveis({ completed, hiddenSubs, onToggleDone, onIr, onSolo }: { completed: Set<string>; hiddenSubs: Set<SubcategoryId>; onToggleDone(id: string): void; onIr(id: string): void; onSolo(ids: SubcategoryId[], label: string): void }) {
  const [aberta, setAberta] = useState<SubcategoryId | null>(null);
  const cats = TAB_SCOPE.colecionaveis!.map(c => CATEGORY[c]).map(c => ({ c, subs: c.subs.filter(x => subTemConteudo(x.id)) })).filter(x => x.subs.length);
  const todos = cats.flatMap(x => x.subs.map(y => y.id)), geral = progressoDe(todos, completed);
  const soEste = (id: SubcategoryId) => ALL_SUBS.every(x => hiddenSubs.has(x) !== (x === id));
  return (
    <section data-lista-colecionaveis>
      <div className="rounded-2xl border border-white/10 bg-white/[.03] p-3">
        <div className="flex items-end justify-between gap-3">
          <p className="m-0 text-sm text-[#C4C2E0]"><b className="text-[#F4F2FF]">{geral.done} de {geral.total}</b> colecionáveis</p>
          <p className="ff-display m-0 text-[30px] leading-none">{geral.pct}%</p>
        </div>
        <div className="mt-2"><ProgressBar value={geral.pct} /></div>
        <p className="m-0 mt-2 text-[12px] leading-snug text-[#9A98BE]">Toque numa coleção para ver só ela no mapa; a setinha abre os itens, e cada item leva direto ao ponto.</p>
      </div>
      {cats.map(({ c, subs }) => (
        <div key={c.id} className="mt-4">
          <p className="m-0 mb-1.5 flex items-center gap-2 px-1 text-[12px] font-bold uppercase tracking-[.08em]" style={{ color: c.color }}><c.icon size={14} />{c.label}</p>
          <ul className="m-0 grid list-none gap-1.5 p-0">
            {subs.map(sub => {
              const it = itensDaSub(sub.id), pins = markersData.filter(m => m.subcategory === sub.id), feitos = Math.min(it.total || pins.length, it.lista.filter(m => completed.has(m.id)).length);
              const total = it.total || pins.length, pct = total ? Math.round((feitos / total) * 100) : 0, on = soEste(sub.id), open = aberta === sub.id, SIcon = sub.icon;
              return (
                <li key={sub.id} className="rounded-xl border border-white/10 bg-white/[.03]" data-colecao={sub.id}>
                  <div className="flex items-center gap-1">
                    <button aria-pressed={on} onClick={() => onSolo([sub.id], sub.label)} disabled={!pins.length}
                      className={cx('flex min-w-0 flex-1 items-center gap-2.5 rounded-xl px-2.5 py-2 text-left disabled:cursor-default', FOCUS, on && 'bg-white/[.06]')}>
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg" style={{ color: c.color, background: `${c.color}1f`, border: `1px solid ${on ? c.color : `${c.color}55`}` }}><SIcon size={16} /></span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-baseline justify-between gap-2"><b className="truncate text-[14px]">{sub.label}</b><span className="shrink-0 text-[12px] tabular-nums text-[#C4C2E0]">{feitos}/{total}</span></span>
                        <span className="mt-1 block h-[3px] overflow-hidden rounded-full bg-white/[.08]"><span className="block h-full rounded-full" style={{ width: `${pct}%`, background: c.color }} /></span>
                        <span className="mt-0.5 block text-[11.5px] text-[#9A98BE]">{pins.length ? `${pins.length} no mapa` : 'ainda sem local no mapa'}{it.pendentes.length ? ` · ${it.pendentes.length} sem local` : ''}</span>
                        {it.total > 0 && pins.length > it.total && <span className="mt-0.5 block text-[11.5px] leading-snug text-[#D49BFF]" data-mais-lugares>Mais lugares que itens: o mesmo item aparece em vários pontos{sub.id.startsWith('carta') ? ' ou em versões de cor e raridade' : ''}.</span>}
                      </span>
                    </button>
                    <button aria-expanded={open} aria-label={`${open ? 'Esconder' : 'Ver'} itens de ${sub.label}`} onClick={() => setAberta(open ? null : sub.id)}
                      className={cx('grid h-10 w-9 shrink-0 place-items-center rounded-lg text-[#9A98BE] hover:bg-white/10 hover:text-[#F4F2FF]', FOCUS)}>
                      <ChevronRight size={16} className={cx('transition-transform', open && 'rotate-90')} />
                    </button>
                  </div>
                  {open && (
                    <ul className="m-0 mb-2 ml-3 mr-2 list-none border-l border-white/10 p-0 pl-1.5">
                      {pins.map(m => { const d = completed.has(m.id); return (
                        <li key={m.id} className="flex items-center gap-0.5">
                          <button role="checkbox" aria-checked={d} aria-label={`Achado: ${m.title}`} onClick={() => onToggleDone(m.id)} className={cx('grid h-8 w-8 shrink-0 place-items-center rounded-full hover:bg-white/10', FOCUS)} style={{ color: d ? '#00F0FF' : c.color }}>
                            {d ? <CircleCheck size={17} /> : <CircleIcon size={17} />}
                          </button>
                          <button onClick={() => onIr(m.id)} className={cx('flex min-w-0 flex-1 items-center gap-2 rounded-lg px-1.5 py-1 text-left hover:bg-white/5', FOCUS)}>
                            {m.midia?.[0] && <img src={imgSrc(m.midia[0].src)} alt="" loading="lazy" className="h-9 w-14 shrink-0 rounded-md object-cover" data-miniatura />}
                            <span className="min-w-0 flex-1">
                              <span className={cx('block truncate text-sm', d && 'text-[#9A98BE] line-through')}>{m.title}</span>
                              <span className="block truncate text-[12px] text-[#9A98BE]">{ondeFica(m)}</span>
                            </span>
                          </button>
                        </li>); })}
                      {it.pendentes.length > 0 && <PendentesDaSub sub={sub.id} cor={c.color} completed={completed} onToggle={onToggleDone} onOpen={onIr} />}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </section>
  );
}

/** Catálogo de veículos (aba Veículos): busca, classe, novos/retornos e a ficha de cada um. */
function CatalogoVeiculos({ completed, onOpen, editor, onAdd, selectedId }: { completed: Set<string>; onOpen(id: string): void; editor: boolean; onAdd(): void; selectedId: string | null }) {
  const [q, setQ] = useState('');
  const [classe, setClasse] = useState(-1); // -1 = todos, -2 = valem a pena
  const [estreia, setEstreia] = useState<'todos' | 'novo' | 'retorno'>('todos');
  const [soFaltam, setSoFaltam] = useState(false);
  const nq = norm(q.trim()), campos = fichaCampos('veiculos').filter(c => c.id !== 'classe');
  const preenchidos = (m: MapMarker) => campos.filter(c => temValor(m.ficha?.[c.id])).length;
  const lista = veiculosData.filter(m => (classe === -1 || (classe === -2 ? valeAPena(m) : classeIndex(m.ficha?.classe) === classe)) && (estreia === 'todos' || m.estreia === estreia)
    && (!soFaltam || !completed.has(m.id)) && (!nq || (VEIC_INDEX.get(m.id) ?? '').includes(nq)));
  const grupos = CLASSES_VEICULO.map((c, i) => ({ c, i, itens: lista.filter(m => classeIndex(m.ficha?.classe) === i) })).filter(g => g.itens.length);
  const dirigidos = veiculosData.filter(m => completed.has(m.id)).length, total = veiculosData.length;
  const comFicha = veiculosData.filter(m => preenchidos(m) > 0).length;
  const pct = total ? Math.round((dirigidos / total) * 100) : 0;
  return (
    <div>
      <section className="rounded-2xl border border-[#272B4D] bg-[#070913]/50 p-4">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className={SECTION_H}>Catálogo de veículos</p>
            <p className="m-0 mt-1 text-sm text-[#C4C2E0]"><b className="text-[#F4F2FF]">{dirigidos} / {total}</b> já dirigidos</p>
          </div>
          <p className="ff-display m-0 text-[34px] leading-none">{pct}%</p>
        </div>
        <div className="mt-3"><ProgressBar value={pct} /></div>
        <p className="m-0 mt-2.5 text-[12px] leading-relaxed text-[#9A98BE]">
          {comFicha} com ficha preenchida. Nomes e classes: <a className="underline underline-offset-2 hover:text-[#F4F2FF]" href={VEICULOS_FONTE.url} target="_blank" rel="noopener">GTA Wiki</a>
          {' '}(<a className="underline underline-offset-2 hover:text-[#F4F2FF]" href={VEICULOS_FONTE.licencaUrl} target="_blank" rel="noopener">{VEICULOS_FONTE.licenca}</a>).
        </p>
      </section>
      <div className="relative mt-3">
        <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[#9A98BE]" />
        <input type="search" value={q} onChange={e => setQ(e.target.value)} placeholder="Buscar veículo (ex.: Banshee, Grotti)" aria-label="Buscar no catálogo de veículos"
          className="h-10 w-full rounded-xl border border-[#272B4D] bg-[#070913]/70 pl-9 pr-3 text-[15px] text-[#F4F2FF] placeholder:text-[#9A98BE] focus:border-[#FF2A85] focus:outline-none" />
      </div>
      <FaixaRolavel role="group" aria-label="Tipo de veículo" data-faixa="tipos-veiculo" className="mt-2.5 flex gap-1.5 px-1 pb-1">
        {[{ i: -1, label: 'Todos', n: total }, { i: -2, label: 'Valem a pena', n: veiculosData.filter(valeAPena).length },
          ...CLASSES_VEICULO.map((c, i) => ({ i, label: TIPO_VEICULO[i] ?? c, n: veiculosData.filter(m => classeIndex(m.ficha?.classe) === i).length }))].filter(t => t.n > 0).map(t => (
          <button key={t.i} aria-pressed={classe === t.i} onClick={() => setClasse(t.i)} data-tipo={t.label}
            className={cx('inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3 text-[13px] font-semibold', FOCUS,
              classe === t.i ? (t.i === -2 ? 'border-[#FFB84D] bg-[#FFB84D] text-[#070913]' : 'border-[#F4F2FF] bg-[#F4F2FF] text-[#070913]') : 'border-[#272B4D] text-[#C4C2E0] hover:text-[#F4F2FF]')}>
            {t.i === -2 && <Star size={13} />}{t.label}<span className="tabular-nums opacity-70">{t.n}</span>
          </button>
        ))}
      </FaixaRolavel>
      {classe === -2 && <p className="m-0 mt-1 text-[12px] leading-snug text-[#9A98BE]">Os que têm versão especial, encomenda (Moses, Randy) ou peça do Wyman no mapa: dá para achar, vender ou entregar. Ao abrir, o mapa mostra onde.</p>}
      <div className="mt-2 grid grid-cols-[minmax(0,1fr)_auto] gap-2">
        <div role="group" aria-label="Estreia" className="grid grid-cols-3 overflow-hidden rounded-xl border border-[#272B4D]">
          {([['todos', 'Todos'], ['novo', 'Novos no VI'], ['retorno', 'Voltaram']] as const).map(([v, label], k) => (
            <button key={v} aria-pressed={estreia === v} onClick={() => setEstreia(v)}
              className={cx('h-9 text-[13px] font-semibold', FOCUS, k > 0 && 'border-l border-[#272B4D]', estreia === v ? 'bg-[#FF2A85]/[.18] text-[#F4F2FF]' : 'text-[#C4C2E0] hover:bg-white/5')}>{label}</button>
          ))}
        </div>
        <button aria-pressed={soFaltam} onClick={() => setSoFaltam(v => !v)} title="Esconder os que você já dirigiu"
          className={cx('h-9 rounded-xl border px-3 text-[13px] font-semibold', FOCUS, soFaltam ? 'border-[#FF2A85]/70 bg-[#FF2A85]/15 text-[#F4F2FF]' : 'border-[#272B4D] text-[#C4C2E0]')}>Faltam</button>
      </div>
      {editor && <button onClick={onAdd} className={cx(SMALL_BTN, 'mt-2.5 w-full justify-center')}><Plus size={14} />Adicionar veículo que falta</button>}
      {grupos.length === 0 && <p className="m-0 mt-5 text-center text-sm text-[#9A98BE]">Nenhum veículo com esses filtros.</p>}
      {grupos.map(g => (
        <section key={g.c} className="mt-4">
          <h3 className={cx(SECTION_H, 'mb-2 flex items-center justify-between')}>{TIPO_VEICULO[g.i] ?? g.c}<span className="text-[12px] font-normal normal-case tracking-normal text-[#9A98BE]">{g.itens.length}</span></h3>
          <ul className="m-0 grid list-none grid-cols-2 gap-2 p-0" data-cartoes-veiculos>
            {g.itens.map(m => {
              const done = completed.has(m.id), foto = m.midia?.[0], SubIcon = SUB[m.subcategory].icon, noMapa = pinsDoVeiculo(m.id).length;
              const v = m.ficha?.venda;
              return (
                <li key={m.id}>
                  <button onClick={() => onOpen(m.id)} aria-current={selectedId === m.id || undefined}
                    className={cx('block w-full overflow-hidden rounded-xl border text-left transition', FOCUS,
                      selectedId === m.id ? 'border-[#FF2A85]' : 'border-[#272B4D] hover:border-[#3A3F6A]', done && 'opacity-70')}>
                    <span className="relative grid aspect-[16/10] place-items-center overflow-hidden bg-[#1A1D3A] text-[#9A98BE]">
                      {foto ? <Foto m={foto} alt="" className="h-full w-full object-cover" /> : <SubIcon size={26} />}
                      {m.estreia === 'novo' && <span className="absolute left-1.5 top-1.5 rounded-full bg-[#FF2A85] px-2 py-0.5 text-[11px] font-bold text-[#070913]">Novo</span>}
                      {done && <span className="absolute right-1.5 top-1.5 grid h-6 w-6 place-items-center rounded-full bg-[#00F0FF] text-[#070913]" aria-label="Já dirigi"><Check size={14} /></span>}
                    </span>
                    <span className="block px-2.5 py-2">
                      <span className={cx('block truncate text-[14px] font-bold leading-tight', done && 'line-through decoration-[#9A98BE]/70')}>{m.title}</span>
                      <span className="mt-0.5 block truncate text-[12px] text-[#9A98BE]">
                        {[m.ficha?.fabricante, typeof v === 'number' ? fichaTexto(fichaCampos('veiculos').find(c => c.id === 'venda')!, v) : '', noMapa ? `${noMapa} no mapa` : ''].filter(Boolean).join(' · ') || 'Sem local fixo'}
                      </span>
                    </span>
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
/* Nomes dos tipos na aba Veículos (as classes vêm do GTA Wiki, que ainda junta superesportivos e esportivos numa classe só). */
const TIPO_VEICULO: Record<number, string> = { 0: 'Superesportivos e esportivos', 1: 'Luxo e musculosos' };
/** Vale a pena: tem versão especial, encomenda ou peça do Wyman no mapa (dá para achar, vender ou entregar). */
const valeAPena = (m: MapMarker) => pinsDoVeiculo(m.id).some(p => p.subcategory === 'especial' || p.subcategory === 'encomenda' || p.subcategory === 'wyman' || p.subcategory === 'unico');
function SwitchRow({ checked, onChange, icon: SIcon, label, hint }: { checked: boolean; onChange(v: boolean): void; icon: Icon; label: string; hint: string }) {
  return (
    <label className="relative flex cursor-pointer items-start gap-3 rounded-xl px-1 py-2">
      <input type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)} className="peer sr-only" />
      <span className="relative mt-0.5 h-6 w-[42px] shrink-0 rounded-full bg-white/15 transition peer-checked:bg-[#FF2A85] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-[#00F0FF] after:absolute after:left-[3px] after:top-[3px] after:h-[18px] after:w-[18px] after:rounded-full after:bg-[#F4F2FF] after:transition-transform after:content-[''] peer-checked:after:translate-x-[18px]" />
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-1.5 text-sm font-semibold"><SIcon size={15} className="shrink-0 text-[#00F0FF]" />{label}</span>
        <span className="mt-0.5 block text-[13px] leading-snug text-[#9A98BE]">{hint}</span>
      </span>
    </label>
  );
}
/* ---------- 7.4b HUD: barra de filtros, anel de progresso, legenda e dock ---------- */
/**
 * Barra de filtros: grupos pelo que o jogador quer ver. Cada chip liga ou desliga o grupo inteiro de camadas;
 * a cor é a da categoria (a mesma dos pins) e o desenho é o do tipo de pin (pinTypesConfig).
 */
export interface GrupoFiltro { id: string; label: string; tipo: TipoIcone; cor: string; subs: SubcategoryId[] }
/** Todas as camadas de uma ou mais categorias (menos as indicadas). */
const subsDe = (cats: CategoryId[], menos: SubcategoryId[] = []): SubcategoryId[] => cats.flatMap(c => CATEGORY[c].subs.map(x => x.id)).filter(x => !menos.includes(x));
/*
 * Ordem dos chips (3.9): do que o jogador procura primeiro ao que é consulta.
 *  1. Locais principais: se situar (cidades, marcos, aeroportos, esconderijos) antes de qualquer coisa.
 *  2. Veículos: o item mais procurado num mapa de GTA (especiais, em garagens, encomendas).
 *  3–5. Colecionáveis, meteoritos e relógios: o grosso dos 100%.
 *  6–7. Eventos aleatórios e easter eggs: o que quem explora quer achar e não acha sozinho.
 *  8–10. Atividades, saltos e missões: o que fazer em cada canto.
 *  11–13. Grana, cofres e armas: dinheiro e equipamento (os roubos também têm aba própria).
 *  14–18. Operações ilegais, animais, estilo, serviços e WAiNK: pontos de nicho e de consulta.
 */
export const GRUPOS_FILTRO: GrupoFiltro[] = [
  { id: 'locais', label: 'Locais principais', tipo: 'pino', cor: '#7FE3F7', subs: [...subsDe(['lugares'], ['predio']), 'esconderijo'] },
  { id: 'carros', label: 'Carros e veículos', tipo: 'carro-luxo', cor: '#22D3EE', subs: subsDe(['veiculos']) },
  { id: 'colecao', label: 'Colecionáveis', tipo: 'colecao', cor: '#B15CFF', subs: subsDe(['reliquias', 'cartas', 'midia', 'exploracao'], ['relogio', 'meteorito']) },
  { id: 'meteoritos', label: 'Meteoritos', tipo: 'meteorito', cor: '#D49BFF', subs: ['meteorito'] },
  { id: 'relogios', label: 'Relógios de luxo', tipo: 'relogio', cor: '#D49BFF', subs: ['relogio'] },
  { id: 'eventos', label: 'Eventos aleatórios', tipo: 'evento', cor: '#FF6FB5', subs: subsDe(['acontecimentos']) },
  { id: 'easter', label: 'Easter eggs', tipo: 'easter', cor: '#E040FB', subs: subsDe(['misterios']) },
  { id: 'atividades', label: 'Corridas e atividades', tipo: 'bandeira', cor: '#34D399', subs: subsDe(['corridas', 'esportes']) },
  { id: 'manobras', label: 'Saltos e manobras', tipo: 'salto', cor: '#6C7BFF', subs: subsDe(['manobras']) },
  { id: 'missoes', label: 'Missões e contratos', tipo: 'missao', cor: '#FF2A85', subs: [...subsDe(['historia']), 'golpe', 'faccao', 'procurado'] },
  { id: 'roubos', label: 'Grana e roubos', tipo: 'banco', cor: '#FF7B00', subs: [...subsDe(['roubos'], ['gangue']), 'grana', 'caixa-amarela'] },
  { id: 'cofres', label: 'Cofres', tipo: 'cofre', cor: '#FFB347', subs: ['cofre', 'computador', 'porta'] },
  { id: 'armas', label: 'Armas', tipo: 'arma', cor: '#FFB84D', subs: ['arma', 'arma-unica', 'paraquedas', 'protecao', 'loja-armas'] },
  { id: 'ilegais', label: 'Operações ilegais', tipo: 'caveira', cor: '#FF7B00', subs: ['gangue', 'complexo', 'lab'] },
  { id: 'animais', label: 'Animais', tipo: 'pata', cor: '#A3E635', subs: subsDe(['fauna']) },
  { id: 'estilo', label: 'Estilo', tipo: 'cabide', cor: '#FB7185', subs: subsDe(['estilo']) },
  { id: 'servicos', label: 'Serviços', tipo: 'chave', cor: '#FDE047', subs: [...subsDe(['servicos'], ['loja-armas', 'esconderijo']), ...subsDe(['servicos-auto'])] },
  { id: 'waink', label: 'WAiNK', tipo: 'camera', cor: '#4CC9F0', subs: subsDe(['turismo']) },
];
/** Grupos do "Mais ▾" (pontos de consulta: não contam para os 100%). */
export const GRUPOS_MAIS: GrupoFiltro[] = [
  { id: 'comida', label: 'Comer e beber', tipo: 'garfo', cor: '#F59E0B', subs: subsDe(['comida']) },
  { id: 'transporte', label: 'Transporte', tipo: 'onibus', cor: '#94A3B8', subs: subsDe(['transporte']) },
  { id: 'lugares', label: 'Prédios e endereços', tipo: 'pino', cor: '#7FE3F7', subs: ['predio'] },
];
const TODOS_OS_GRUPOS = [...GRUPOS_FILTRO, ...GRUPOS_MAIS];

/**
 * Mesmo item em vários lugares: nas revistas, livros e cartas, o mesmo título aparece em mais de um ponto
 * (por isso uma coleção pode ter mais pins que itens). Nas cartas, o parêntese é a versão (cor, raridade): conta como outro item.
 */
export function chaveDoItem(m: MapMarker): string | null {
  if (m.category !== 'midia' && m.category !== 'cartas') return null;
  let t = (m.tituloOriginal ?? m.title).toLowerCase().replace(/^(book|magazine|livro|revista)\s*:\s*/, '');
  if (m.category === 'cartas' && !m.title.includes(':')) return null; // carta sem o nome (só a série): não dá para saber qual é
  if (m.category !== 'cartas') t = t.replace(/\s*\([^)]*\)/g, '');
  t = t.replace(/\s+/g, ' ').trim();
  if (!t || /^(carta|magazines?|revistas?)\b[^:]*$/.test(t) && !t.includes(':')) return null; // nome genérico, sem o título
  return `${m.subcategory}|${t}`;
}
let mesmoItemDe: [MapMarker[], Map<string, string[]>] | null = null;
export function mesmoItem(m: MapMarker): string[] {
  if (!mesmoItemDe || mesmoItemDe[0] !== markersData) {
    const g = new Map<string, string[]>();
    markersData.forEach(x => { const k = chaveDoItem(x); if (k) g.set(k, [...(g.get(k) ?? []), x.id]); });
    mesmoItemDe = [markersData, g];
  }
  const k = chaveDoItem(m), l = k ? mesmoItemDe[1].get(k) ?? [] : [];
  return l.length >= 2 && l.length <= 12 ? l : [];
}
/*
 * Novos no mapa: o navegador guarda um resumo (hash curto) dos ids que já viu; na volta, o que não estava lá é novo.
 * Só fica no aparelho. Se a fonte trocar os ids de quase tudo, não chama isso de novo.
 */
const CHAVE_VISTOS = 'o-corre:ids-vistos', CHAVE_NOVOS = 'o-corre:novos-sessao';
export function hashId(s: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return (h >>> 0).toString(36);
}
export function calcularNovos(ids: string[], guardado: string | null, agora = new Date()): { novos: string[]; desde: string | null; resumo: string } {
  const resumo = JSON.stringify({ em: agora.toISOString(), h: ids.map(hashId).join('.') });
  if (!guardado) return { novos: [], desde: null, resumo };
  try {
    const g = JSON.parse(guardado) as { em?: unknown; h?: unknown };
    if (typeof g.h !== 'string' || !g.h) return { novos: [], desde: null, resumo };
    const vistos = new Set(g.h.split('.'));
    const novos = ids.filter(id => !vistos.has(hashId(id)));
    if (novos.length > Math.min(1500, ids.length * 0.4)) return { novos: [], desde: null, resumo };
    return { novos, desde: typeof g.em === 'string' ? g.em : null, resumo };
  } catch { return { novos: [], desde: null, resumo }; }
}
/** Raio de "perto daqui" na ficha, em unidades do mapa (uns 2% da largura de Leonida). */
export const RAIO_PERTO = 16;
export interface PertoDaqui { perto: MapMarker[]; total: number; proximo: MapMarker | null }
/**
 * Ficha: o que ainda falta (conta para os 100%) perto deste ponto, do mais perto ao mais longe,
 * e o próximo que falta da mesma camada (o mais perto, em qualquer distância).
 */
export function faltandoPerto(m: MapMarker, completed: Set<string>, base: MapMarker[] = markersData): PertoDaqui {
  if (m.pendente || m.semLocal) return { perto: [], total: 0, proximo: null };
  const c = m.coordinates, mesmaCamada = contaNoProgresso(m), perto: { m: MapMarker; d: number }[] = [];
  let proximo: MapMarker | null = null, dp = Infinity;
  for (const x of base) {
    if (x.id === m.id || x.pendente || x.semLocal || !contaNoProgresso(x) || completed.has(x.id)) continue;
    const d = dist(c, x.coordinates);
    if (mesmaCamada && x.subcategory === m.subcategory && d < dp) { dp = d; proximo = x; }
    if (d <= RAIO_PERTO) perto.push({ m: x, d });
  }
  perto.sort((a, b) => a.d - b.d);
  return { perto: perto.slice(0, 6).map(p => p.m), total: perto.length, proximo };
}
/** Onde fica: bairro (da ficha, quando a base diz) e condado. Ex.: "Capri · Vice-Dale County". */
export function ondeFica(m: MapMarker): string {
  const r = REGION[m.region]?.label ?? '', e = typeof m.ficha?.endereco === 'string' ? m.ficha.endereco.trim() : '';
  if (!e) return r;
  // a base já diz o condado (às vezes outro, perto da divisa): fica só o que ela diz
  return REGIONS.some(x => norm(e).includes(norm(x.label))) ? e : `${e} · ${r}`;
}
/** Classe do veículo ligado ao pin (índice em CLASSES_VEICULO), ou -1 sem ficha no catálogo. */
export function classeDoPin(m: MapMarker): number {
  if (!CAMADAS_DE_CARRO.has(m.subcategory) && !['moto', 'barco', 'aereo'].includes(m.subcategory)) return -1;
  ligacao();
  const v = VEICULO[VEICULO_DO_PIN.get(m.id) ?? ''];
  return v?.ficha?.classe ? classeIndex(v.ficha.classe) : -1;
}
/** Opção da segunda linha de filtros (aparece quando um só grupo está no mapa). */
export interface OpcaoRefino { id: string; label: string; teste(m: MapMarker): boolean; n: number; tipo?: 'camada' | 'atributo' }
const CLASSES_REFINO: [string, string, number[]][] = [
  ['luxo', 'Superesportivos e luxo', [0, 1]], ['offroad', 'Off-road, picapes e SUVs', [4, 5]], ['comuns', 'Carros do dia a dia', [2, 3, 6, 7, 8, 9, 10]],
  ['motos', 'Motos e bicicletas', [11, 12]], ['aereos', 'Aviões e helicópteros', [14, 15]], ['barcos', 'Barcos', [13]],
];
const contar = (pins: MapMarker[], o: Omit<OpcaoRefino, 'n'>): OpcaoRefino => ({ ...o, n: pins.filter(o.teste).length });
/** Filtros finos de cada grupo: tipo de camada e atributos da ficha (classe do carro, segurança, o que a loja vende, gangue, espécie…). */
export function opcoesRefino(g: GrupoFiltro): OpcaoRefino[] {
  const subs = g.subs.filter(x => PINS_POR_SUB_N(x) > 0), pins = markersData.filter(m => subs.includes(m.subcategory));
  const out: OpcaoRefino[] = [];
  const valores = (k: string) => { const c = new Map<string, number>(); pins.forEach(m => { const v = m.ficha?.[k]; (Array.isArray(v) ? v : v !== undefined && v !== '' ? [String(v)] : []).forEach(x => c.set(x, (c.get(x) ?? 0) + 1)); }); return [...c].sort((a, b) => b[1] - a[1]); };
  const tem = (m: MapMarker, k: string, x: string) => { const v = m.ficha?.[k]; return Array.isArray(v) ? v.includes(x) : String(v ?? '') === x; };
  // atributos tirados do texto da fonte (só aparecem quando há pelo menos um ponto)
  const etiqueta = (id: string, label: string, tag: string) => { const o = contar(pins, { id, label, tipo: 'atributo', teste: m => !!m.tags?.includes(tag) }); if (o.n) out.push(o); };
  // tipo de ativação e séries do guia (3.10): "Só ver", "Interação", "Horário", "Etapas", "Encontro", "Pistas"
  const porGuia = () => {
    ORDEM_TIPOS.forEach(t => { const o = contar(pins, { id: `tipo-${t}`, label: rotuloTipo(t, g.id === 'carros' ? 'especial' : 'evento'), tipo: 'atributo', teste: m => m.guia?.tipoAtivacao === t }); if (o.n) out.push(o); });
    const series = new Map<string, string>(); pins.forEach(m => { const c = m.guia?.cadeia; if (c && (c.total ?? 0) > 1) series.set(c.id, c.nome); });
    [...series].sort((a, b) => a[1].localeCompare(b[1])).forEach(([id, nome]) => out.push(contar(pins, { id: `serie-${id}`, label: `Série: ${nome}`, tipo: 'atributo', teste: m => m.guia?.cadeia?.id === id })));
  };
  if (g.id === 'carros') {
    // carros raros e escondidos (3.11): o chip "Carros raros" abre o grupo já com "raros" ligado
    etiqueta('raros', 'Raros e escondidos', 'raro'); etiqueta('raros-secreto', 'Escondidos e por etapas', 'secreto'); etiqueta('raros-variante', 'Variantes raras e homenagens', 'variante-rara');
    etiqueta('garagem', 'Em garagens', 'garagem'); etiqueta('rosa', 'Carros rosa', 'rosa'); etiqueta('homenagem', 'Homenagens', 'homenagem'); etiqueta('noite-v', 'Só à noite', 'noite');
    CLASSES_REFINO.forEach(([id, label, cs]) => out.push(contar(pins, { id: `classe-${id}`, label, tipo: 'atributo', teste: m => cs.includes(classeDoPin(m)) })));
    porGuia();
  }
  if (g.id === 'easter') { etiqueta('referencia-ee', 'Referências (filmes, séries, jogos e lendas)', 'referencia'); etiqueta('noite-ee', 'À noite', 'noite'); porGuia(); }
  if (g.id === 'roubos') {
    (['Baixa', 'Média', 'Alta'] as const).forEach(nv => out.push(contar(pins, { id: `nivel-${nv}`, label: `Segurança ${nv.toLowerCase()}`, tipo: 'atributo', teste: m => m.ficha?.nivel === nv })));
    out.push(contar(pins, { id: 'bloqueador', label: 'Precisa do bloqueador de tinta', tipo: 'atributo', teste: m => /bloqueador/i.test(String(m.ficha?.precisa ?? '')) }));
    out.push(contar(pins, { id: 'rende-50', label: 'Rende $50 mil ou mais', tipo: 'atributo', teste: m => valorDoRoubo(m) >= 50000 }));
  }
  if (g.id === 'estilo') {
    valores('faixa').forEach(([x]) => out.push(contar(pins, { id: `faixa-${x}`, label: x === 'Luxo' ? 'Lojas de luxo' : x === 'Popular' ? 'Lojas populares' : x, tipo: 'atributo', teste: m => m.ficha?.faixa === x })));
    valores('destaques').filter(([, n]) => n >= 3).slice(0, 16).forEach(([x]) => out.push(contar(pins, { id: `vende-${x}`, label: `Vende ${x}`, tipo: 'atributo', teste: m => tem(m, 'destaques', x) })));
  }
  if (g.id === 'ilegais') valores('gangue').forEach(([x]) => out.push(contar(pins, { id: `gangue-${x}`, label: x === 'Independent' ? 'Gangue independente' : x, tipo: 'atributo', teste: m => m.ficha?.gangue === x })));
  if (g.id === 'animais') {
    const especies = new Map<string, number>();
    pins.forEach(m => { (Array.isArray(m.ficha?.animais) ? m.ficha!.animais as string[] : []).forEach(x => especies.set(x, (especies.get(x) ?? 0) + 1)); });
    [...especies.keys()].sort((a, b) => a.localeCompare(b)).forEach(x => out.push(contar(pins, { id: `especie-${x}`, label: x, tipo: 'atributo', teste: m => m.title === x || tem(m, 'animais', x) || m.ficha?.especie === x })));
    out.push(contar(pins, { id: 'unicos', label: 'Animais únicos e lendários', tipo: 'atributo', teste: m => m.subcategory === 'caca' && /únic|lendári|albino|mutante|jaula|sedado/i.test(`${m.title} ${m.ficha?.raridade ?? ''}`) }));
  }
  if (g.id === 'eventos') {
    etiqueta('noite-ev', 'À noite', 'noite');
    { const o = contar(pins, { id: 'pagam', label: 'Pagam em dinheiro', tipo: 'atributo', teste: m => Number(m.ficha?.pagamento) > 0 }); if (o.n) out.push(o); }
    { const o = contar(pins, { id: 'rendem', label: 'Rendem algo ou liberam missão', tipo: 'atributo', teste: m => !!m.ficha?.consequencia }); if (o.n) out.push(o); }
    etiqueta('historia-ev', 'Ligados à história', 'historia'); etiqueta('referencia-ev', 'Referências', 'referencia');
    porGuia();
    const tipos = new Map<string, number>(); pins.filter(m => m.subcategory === 'evento').forEach(m => tipos.set(m.title, (tipos.get(m.title) ?? 0) + 1));
    [...tipos].filter(([, n]) => n >= 2).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).forEach(([x]) => out.push(contar(pins, { id: `evento-${x}`, label: x, tipo: 'atributo', teste: m => m.title === x })));
  }
  // camadas do grupo (cartas viram uma opção só)
  const camadas: OpcaoRefino[] = [];
  if (g.id === 'colecao') {
    const cartas = subs.filter(x => SUB_CATEGORY[x] === 'cartas');
    if (cartas.length) camadas.push(contar(pins, { id: 'cat-cartas', label: 'Cartas colecionáveis', tipo: 'camada', teste: m => m.category === 'cartas' }));
    subs.filter(x => SUB_CATEGORY[x] !== 'cartas').forEach(x => camadas.push(contar(pins, { id: `sub-${x}`, label: SUB[x].label, tipo: 'camada', teste: m => m.subcategory === x })));
  } else if (subs.length > 1) subs.forEach(x => camadas.push(contar(pins, { id: `sub-${x}`, label: SUB[x].label, tipo: 'camada', teste: m => m.subcategory === x })));
  return [...camadas, ...out].filter(o => o.n > 0);
}

interface BarraFiltrosProps {
  hiddenSubs: Set<SubcategoryId>; status: StatusFilter; style: CSSProperties; barRef: RefObject<HTMLDivElement | null>;
  onGrupo(g: GrupoFiltro, somar: boolean): void; onImportantes(): void; onTudo(): void; onLimpar(): void; onStatus(s: StatusFilter): void;
  /** Grupo que está sozinho no mapa (mostra a segunda linha, com os filtros finos dele). */
  grupoAtivo: GrupoFiltro | null; opcoes: OpcaoRefino[]; refino: string | null; onRefino(id: string | null): void;
  region: RegionId | 'todas'; onRegion(r: RegionId | 'todas'): void;
  soComFoto: boolean; onSoComFoto(v: boolean): void; soUltimate: boolean; onSoUltimate(v: boolean): void;
  /** Pontos novos desde a última visita (chip "Novos"). */
  novos?: number; novosAtivo?: boolean; onNovos?: () => void;
  /** Carros raros e escondidos (3.11): chip próprio, logo depois de "Carros e veículos". */
  raros?: number; rarosAtivo?: boolean; onRaros?: () => void;
}
/** Janelinha que abre embaixo de um botão (Mais, Filtros). Fecha tocando fora ou com Esc. */
/*
 * Faixa horizontal rolável (menus de chips, filtros finos, tipos de veículo, fotos, seções da ficha).
 *  • Mouse: clicar, segurar e arrastar para os lados (o clique que vem junto do arrasto não conta);
 *    a roda do mouse (para cima e para baixo) rola para os lados quando a faixa só rola assim.
 *  • Setas ‹ › nas bordas (computador), só quando há mais itens daquele lado.
 *  • Esmaecido só na borda que tem mais conteúdo; toque e trackpad seguem a rolagem nativa.
 *  • Teclado: Tab/setas continuam funcionando, e o item focado entra na área visível.
 */
export function useRolagemHorizontal<T extends HTMLElement>(): { ref: (n: T | null) => void; lados: { esq: boolean; dir: boolean }; rolar(dir: 1 | -1): void } {
  // ref por função: a faixa pode aparecer depois (ficha que abre, filtros finos que surgem) e ganha os ouvintes na hora
  const [el, setEl] = useState<T | null>(null);
  const ref = useCallback((n: T | null) => setEl(n), []);
  const [lados, setLados] = useState({ esq: false, dir: false });
  useEffect(() => {
    if (!el) return;
    const medir = () => {
      const max = el.scrollWidth - el.clientWidth, esq = max > 1 && el.scrollLeft > 1, dir = max > 1 && el.scrollLeft < max - 1;
      if (esq) el.dataset.esq = ''; else delete el.dataset.esq;
      if (dir) el.dataset.dir = ''; else delete el.dataset.dir;
      if (max > 1) el.dataset.rola = ''; else delete el.dataset.rola;
      setLados(l => (l.esq === esq && l.dir === dir ? l : { esq, dir }));
    };
    let ini: { x: number; s: number; id: number } | null = null, arrastou = false;
    const bloqueiaClique = (e: Event) => { e.stopPropagation(); e.preventDefault(); };
    const down = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || e.button !== 0 || el.scrollWidth - el.clientWidth <= 1) return;
      ini = { x: e.clientX, s: el.scrollLeft, id: e.pointerId }; arrastou = false;
    };
    const move = (e: PointerEvent) => {
      if (!ini) return;
      const dx = e.clientX - ini.x;
      if (!arrastou && Math.abs(dx) > 5) { arrastou = true; el.dataset.arrastando = ''; try { el.setPointerCapture(ini.id); } catch { /* sem captura */ } }
      if (arrastou) { el.scrollLeft = ini.s - dx; e.preventDefault(); }
    };
    const up = () => {
      if (!ini) return;
      ini = null; delete el.dataset.arrastando;
      if (arrastou) { el.addEventListener('click', bloqueiaClique, { capture: true, once: true }); setTimeout(() => el.removeEventListener('click', bloqueiaClique, { capture: true }), 0); }
    };
    const roda = (e: WheelEvent) => {
      if (e.ctrlKey || Math.abs(e.deltaX) >= Math.abs(e.deltaY)) return; // trackpad lateral e zoom seguem normais
      const max = el.scrollWidth - el.clientWidth;
      if (max <= 1) return;
      const passo = e.deltaMode === 1 ? e.deltaY * 32 : e.deltaY, novo = Math.max(0, Math.min(max, el.scrollLeft + passo));
      if (novo !== el.scrollLeft) { el.scrollLeft = novo; e.preventDefault(); }
    };
    el.addEventListener('pointerdown', down); el.addEventListener('pointermove', move);
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('wheel', roda, { passive: false }); el.addEventListener('scroll', medir, { passive: true });
    const ro = new ResizeObserver(medir); ro.observe(el);
    const mo = new MutationObserver(medir); mo.observe(el, { childList: true, subtree: true, characterData: true });
    medir();
    return () => {
      el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move);
      el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up);
      el.removeEventListener('wheel', roda); el.removeEventListener('scroll', medir); ro.disconnect(); mo.disconnect();
    };
  }, [el]);
  const rolar = useCallback((dir: 1 | -1) => { if (el) el.scrollBy({ left: dir * Math.max(160, el.clientWidth * 0.7), behavior: 'smooth' }); }, [el]);
  return { ref, lados, rolar };
}
type FaixaProps = { children: ReactNode; className?: string; setas?: boolean; corSeta?: string } & Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'className'>;
/** Faixa com rolagem por arrasto, roda e setas (as setas só no computador, onde não há dedo para arrastar). */
export function FaixaRolavel({ children, className, setas = true, corSeta, ...resto }: FaixaProps) {
  const { ref, lados, rolar } = useRolagemHorizontal<HTMLDivElement>();
  const seta = (dir: 1 | -1) => (
    <button type="button" tabIndex={-1} aria-hidden="true" onClick={() => rolar(dir)} data-seta={dir < 0 ? 'esq' : 'dir'}
      className={cx('faixa-seta absolute top-1/2 z-[2] grid h-8 w-8 -translate-y-1/2 place-items-center rounded-full', dir < 0 ? 'left-0' : 'right-0')}
      style={corSeta ? { color: corSeta } : undefined}>
      {dir < 0 ? <ChevronLeft size={17} /> : <ChevronRight size={17} />}
    </button>
  );
  return (
    <div className="relative min-w-0">
      <div ref={ref} {...resto} className={cx('faixa sem-barra overflow-x-auto', className)}>{children}</div>
      {setas && lados.esq && seta(-1)}
      {setas && lados.dir && seta(1)}
    </div>
  );
}
function Popover({ ancora, onClose, label, children }: { ancora: HTMLElement | null; onClose(): void; label: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState<{ left: number; top: number } | null>(null);
  useLayoutEffect(() => {
    if (!ancora) return;
    const r = ancora.getBoundingClientRect(), w = Math.min(360, window.innerWidth - 16);
    setPos({ left: Math.max(8, Math.min(r.left, window.innerWidth - w - 8)), top: r.bottom + 6 });
  }, [ancora]);
  useEffect(() => {
    const fora = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node) && !ancora?.contains(e.target as Node)) onClose(); };
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); onClose(); ancora?.focus(); } };
    document.addEventListener('pointerdown', fora); document.addEventListener('keydown', esc, true);
    return () => { document.removeEventListener('pointerdown', fora); document.removeEventListener('keydown', esc, true); };
  }, [ancora, onClose]);
  if (!pos) return null;
  return createPortal(
    <div ref={ref} role="dialog" aria-label={label} data-popover={label} className="vidro thin-scroll fixed z-[55] max-h-[70vh] w-[min(360px,calc(100vw_-_16px))] overflow-y-auto rounded-2xl p-3"
      style={{ ...pos, background: 'rgba(13,15,32,.96)' }}>{children}</div>, document.body);
}
function ChipGrupo({ g, hiddenSubs, visiveis, onGrupo, mini }: { g: GrupoFiltro; hiddenSubs: Set<SubcategoryId>; visiveis: SubcategoryId[]; onGrupo(g: GrupoFiltro, somar: boolean): void; mini?: boolean }) {
  const subs = g.subs.filter(subTemConteudo);
  if (!subs.length) return null;
  const on = subs.filter(s => !hiddenSubs.has(s)).length, n = subs.reduce((t, s) => t + PINS_POR_SUB_N(s), 0);
  const so = on === subs.length && visiveis.length === subs.length; // só este grupo no mapa
  return (
    <button className={cx('chip', FOCUS, mini && 'w-full')} aria-pressed={on === subs.length} data-so={so || undefined} data-parcial={(on > 0 && on < subs.length) || undefined} data-grupo={g.id}
      style={{ '--c': g.cor } as CSSProperties} onClick={e => onGrupo(g, e.shiftKey || e.ctrlKey || e.metaKey)}
      title={so ? 'Tocar de novo limpa o mapa' : `Mostrar só ${g.label} (${n} no mapa). Shift ou Ctrl + clique soma ao que já está.`}>
      <span className="chip-ico"><IconeTipo tipo={g.tipo} size={16} /></span><span className={cx(mini && 'flex-1 text-left')}>{g.label}</span><span className="n">{n}</span>
    </button>
  );
}
function BarraFiltros(p: BarraFiltrosProps) {
  const { hiddenSubs } = p;
  const [aberto, setAberto] = useState<null | 'mais' | 'filtros'>(null);
  const maisRef = useRef<HTMLButtonElement>(null), filtrosBtn = useRef<HTMLButtonElement>(null);
  const fechar = useCallback(() => setAberto(null), []);
  const visiveis = ALL_SUBS.filter(s => !hiddenSubs.has(s) && subTemConteudo(s));
  const imp = IMPORTANTES.filter(subTemConteudo);
  const impOn = visiveis.length === imp.length && imp.every(s => !hiddenSubs.has(s));
  const tudoOn = ALL_SUBS.every(s => !hiddenSubs.has(s));
  const maisAtivo = GRUPOS_MAIS.find(g => p.grupoAtivo?.id === g.id);
  const nFiltros = Number(p.region !== 'todas') + Number(p.soComFoto) + Number(p.soUltimate) + Number(p.status === 'faltam');
  const sep = <span aria-hidden="true" className="mx-0.5 my-2 w-px flex-none bg-white/15" />;
  const contaFoto = markersData.filter(m => m.midia?.length).length, contaUE = markersData.filter(m => /ultimate/i.test(m.requirements?.notes ?? '')).length;
  const LINHA = 'flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left text-sm hover:bg-white/5';
  const caixa = (on: boolean) => <span className={cx('grid h-5 w-5 shrink-0 place-items-center rounded-[6px] border-[1.5px]', on ? 'border-[#FF2A85] bg-[#FF2A85] text-white' : 'border-white/30')}>{on && <Check size={13} />}</span>;
  return (
    <div ref={p.barRef} data-ui className="absolute z-40 transition-[right] duration-300" style={p.style}>
      <FaixaRolavel role="toolbar" aria-label="O que mostrar no mapa" data-faixa="filtros" className="barra-filtros flex gap-2 px-0.5 pb-1 pt-0.5">
        <button className={cx('chip destaque', FOCUS)} aria-pressed={impOn} data-filtro="importantes" onClick={p.onImportantes}><span className="chip-ico"><Star size={15} /></span>Só os importantes</button>
        <button className={cx('chip', FOCUS)} aria-pressed={tudoOn} data-filtro="tudo" style={{ '--c': '#00F0FF' } as CSSProperties} onClick={p.onTudo}><span className="chip-ico"><Layers size={15} /></span>Mostrar tudo</button>
        <button className={cx('chip', FOCUS)} data-filtro="limpar" style={{ '--c': '#C4C2E0' } as CSSProperties} onClick={p.onLimpar} title="Tirar todos os pins do mapa"><span className="chip-ico livre"><Eraser size={17} /></span>Limpar mapa</button>
        {p.novos ? (
          <button className={cx('chip', FOCUS)} aria-pressed={!!p.novosAtivo} data-filtro="novos" style={{ '--c': '#FFD84D' } as CSSProperties} onClick={p.onNovos}
            title="Pontos que entraram no mapa desde a sua última visita"><span className="chip-ico"><Sparkles size={15} /></span>Novos<span className="n">{p.novos}</span></button>
        ) : null}
        {sep}
        {GRUPOS_FILTRO.map(g => g.id === 'carros' && p.raros && p.onRaros ? (
          <span key={g.id} className="contents">
            <ChipGrupo g={g} hiddenSubs={hiddenSubs} visiveis={visiveis} onGrupo={p.onGrupo} />
            <button className={cx('chip chip-raro', FOCUS)} aria-pressed={!!p.rarosAtivo} data-filtro="raros" style={{ '--c': COR_RARIDADE.raro } as CSSProperties} onClick={p.onRaros}
              title="Carros que ficam em garagens fechadas, galpões e contêineres, que saem por etapas, e as variantes raras"><span className="chip-ico"><Gem size={15} /></span>Carros raros e escondidos<span className="n">{p.raros}</span></button>
          </span>
        ) : <ChipGrupo key={g.id} g={g} hiddenSubs={hiddenSubs} visiveis={visiveis} onGrupo={p.onGrupo} />)}
        <button ref={maisRef} className={cx('chip', FOCUS)} aria-haspopup="dialog" aria-expanded={aberto === 'mais'} aria-pressed={!!maisAtivo} data-filtro="mais"
          style={{ '--c': maisAtivo?.cor ?? '#C4C2E0' } as CSSProperties} onClick={() => setAberto(x => (x === 'mais' ? null : 'mais'))}>
          <span className="chip-ico livre">{maisAtivo ? <IconeTipo tipo={maisAtivo.tipo} size={16} /> : <Plus size={17} />}</span>{maisAtivo ? `Mais: ${maisAtivo.label}` : 'Mais'}<ChevronDown size={15} className={cx('transition-transform', aberto === 'mais' && 'rotate-180')} />
        </button>
        {sep}
        <button className={cx('chip', FOCUS)} aria-pressed={p.status === 'faltam'} data-filtro="faltam" style={{ '--c': '#FF2A85' } as CSSProperties}
          onClick={() => p.onStatus(p.status === 'faltam' ? 'todos' : 'faltam')}><span className="chip-ico livre"><EyeOff size={16} /></span>Esconder o que já fiz</button>
        <button ref={filtrosBtn} className={cx('chip', FOCUS)} aria-haspopup="dialog" aria-expanded={aberto === 'filtros'} aria-pressed={nFiltros > 0} data-filtro="filtros"
          style={{ '--c': '#00F0FF' } as CSSProperties} onClick={() => setAberto(x => (x === 'filtros' ? null : 'filtros'))}>
          <span className="chip-ico livre"><FilterX size={16} /></span>Filtros{nFiltros > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-[#00F0FF] px-1 text-[12px] text-[#070913]">{nFiltros}</span>}<ChevronDown size={15} className={cx('transition-transform', aberto === 'filtros' && 'rotate-180')} />
        </button>
      </FaixaRolavel>

      {p.grupoAtivo && p.opcoes.length > 0 && (
        <FaixaRolavel role="group" aria-label={`Filtrar ${p.grupoAtivo.label}`} data-refino={p.grupoAtivo.id} corSeta={p.grupoAtivo.cor} className="barra-filtros mt-1 flex items-center gap-1.5 px-0.5 pb-1">
          <span className="vidro flex h-8 shrink-0 items-center rounded-full px-3 text-[12px] font-bold" style={{ color: p.grupoAtivo.cor }}>{p.grupoAtivo.label}</span>
          {[{ id: '', label: 'Todos', n: p.opcoes.reduce((m, o) => (o.tipo === 'camada' ? m + o.n : m), 0) || undefined }, ...p.opcoes].map(o => {
            const on = (p.refino ?? '') === o.id;
            return (
              <button key={o.id || 'todos'} aria-pressed={on} data-opcao={o.id || 'todos'} onClick={() => p.onRefino(o.id && !on ? o.id : null)}
                className={cx('inline-flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 text-[13px] font-semibold backdrop-blur-md transition', FOCUS,
                  on ? 'text-[#F4F2FF]' : 'border-white/10 bg-[rgba(13,15,32,.72)] text-[#C4C2E0] hover:text-[#F4F2FF]')}
                style={on ? { borderColor: p.grupoAtivo!.cor, background: `color-mix(in srgb, ${p.grupoAtivo!.cor} 22%, rgba(13,15,32,.85))` } : undefined}>
                {o.label}{o.n !== undefined && <span className="tabular-nums opacity-70">{o.n}</span>}
              </button>
            );
          })}
        </FaixaRolavel>
      )}

      {aberto === 'mais' && (
        <Popover ancora={maisRef.current} onClose={fechar} label="Mais camadas">
          <p className="m-0 mb-2 text-[12px] font-bold uppercase tracking-[.08em] text-[#9A98BE]">Mais para ver no mapa</p>
          <div className="grid gap-1.5">
            {GRUPOS_MAIS.map(g => <ChipGrupo key={g.id} g={g} hiddenSubs={hiddenSubs} visiveis={visiveis} mini onGrupo={(x, somar) => { p.onGrupo(x, somar); fechar(); }} />)}
          </div>
          <p className="m-0 mt-2.5 text-[12px] leading-snug text-[#9A98BE]">Pontos para consultar: não contam para os 100%. Todas as camadas, uma a uma, ficam no painel Camadas.</p>
        </Popover>
      )}
      {aberto === 'filtros' && (
        <Popover ancora={filtrosBtn.current} onClose={fechar} label="Filtros">
          <p className="m-0 mb-1.5 text-[12px] font-bold uppercase tracking-[.08em] text-[#9A98BE]">Condado</p>
          <div className="grid grid-cols-2 gap-1.5" role="radiogroup" aria-label="Condado">
            {([{ id: 'todas', label: 'Leonida toda' }, ...REGIONS] as { id: RegionId | 'todas'; label: string }[]).map(r => {
              const on = p.region === r.id;
              return (
                <button key={r.id} role="radio" aria-checked={on} data-regiao={r.id} onClick={() => p.onRegion(r.id)}
                  className={cx('h-9 truncate rounded-xl border px-2.5 text-left text-[13px] font-semibold', FOCUS, on ? 'border-[#00F0FF] bg-[#00F0FF]/15 text-[#F4F2FF]' : 'border-white/10 text-[#C4C2E0] hover:text-[#F4F2FF]')}>{r.label}</button>
              );
            })}
          </div>
          <p className="m-0 mb-1 mt-3 text-[12px] font-bold uppercase tracking-[.08em] text-[#9A98BE]">Mostrar só</p>
          <button role="checkbox" aria-checked={p.soComFoto} data-filtro-foto onClick={() => p.onSoComFoto(!p.soComFoto)} className={cx(LINHA, FOCUS)}>{caixa(p.soComFoto)}<span className="flex-1">Pins com foto real do lugar</span><span className="text-[12px] tabular-nums text-[#9A98BE]">{contaFoto}</span></button>
          <button role="checkbox" aria-checked={p.soUltimate} data-filtro-ue onClick={() => p.onSoUltimate(!p.soUltimate)} className={cx(LINHA, FOCUS)}>{caixa(p.soUltimate)}<span className="flex-1">Só da Ultimate Edition</span><span className="text-[12px] tabular-nums text-[#9A98BE]">{contaUE}</span></button>
          <button role="checkbox" aria-checked={p.status === 'faltam'} onClick={() => p.onStatus(p.status === 'faltam' ? 'todos' : 'faltam')} className={cx(LINHA, FOCUS)}>{caixa(p.status === 'faltam')}<span className="flex-1">Esconder o que já fiz</span></button>
          {nFiltros > 0 && <button onClick={() => { p.onRegion('todas'); p.onSoComFoto(false); p.onSoUltimate(false); p.onStatus('todos'); }} className={cx(SMALL_BTN, 'mt-2 w-full justify-center')}>Tirar os filtros</button>}
        </Popover>
      )}
    </div>
  );
}

/** Botão de conta no topo: "Entrar" sem login; com login, a inicial do e-mail e o estado da sincronização. */
function BotaoConta({ cloud, compacto, onClick }: { cloud: ReturnType<typeof useCloudSync>; compacto?: boolean; onClick(): void }) {
  const s = cloud.session;
  if (!s) return (
    <button onClick={onClick} data-botao-conta title="Entrar com e-mail para salvar o progresso na nuvem" aria-label="Entrar com e-mail para salvar o progresso"
      className={cx('inline-flex h-11 shrink-0 items-center gap-2 rounded-xl border border-[#FFB84D]/55 bg-[#FFB84D]/10 font-bold text-[#FFB84D] transition hover:bg-[#FFB84D]/20', FOCUS, compacto ? 'w-11 justify-center' : 'px-3.5 text-sm')}>
      <LogIn size={18} />{!compacto && 'Entrar'}
    </button>
  );
  const cor = cloud.status === 'erro' ? '#FF7B00' : cloud.status === 'sincronizando' ? '#FFB84D' : '#00F0FF';
  return (
    <button onClick={onClick} data-botao-conta title={`Conta: ${s.user.email}`} aria-label={`Sua conta (${s.user.email})`}
      className={cx('relative grid h-11 w-11 shrink-0 place-items-center rounded-xl transition hover:bg-white/5', FOCUS)}>
      <span className="ff-display grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-[#FF5E62] to-[#FF2A85] text-[18px] text-white">{(s.user.email[0] ?? '?').toUpperCase()}</span>
      <span className="absolute bottom-1.5 right-1.5 h-3 w-3 rounded-full border-2 border-[#0D0F20]" style={{ background: cor }} />
    </button>
  );
}

/** Anel de progresso rumo aos 100% (o número completo fica no botão, para leitores de tela). */
function AnelProgresso({ pct, compacto }: { pct: number; compacto?: boolean }) {
  const id = useId().replace(/:/g, ''), r = 17, c = 2 * Math.PI * r, k = compacto ? 38 : 44;
  return (
    <span className="flex items-center gap-2.5" aria-hidden="true">
      <svg width={k} height={k} viewBox="0 0 42 42">
        <defs><linearGradient id={`anel-${id}`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#FFB84D" /><stop offset="1" stopColor="#FF2A85" /></linearGradient></defs>
        <circle cx="21" cy="21" r={r} fill="none" stroke="rgba(255,255,255,.1)" strokeWidth="4.5" />
        <circle cx="21" cy="21" r={r} fill="none" stroke={`url(#anel-${id})`} strokeWidth="4.5" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - Math.min(100, pct) / 100)} transform="rotate(-90 21 21)" style={{ transition: 'stroke-dashoffset .6s' }} />
        {compacto && <text x="21" y="25" textAnchor="middle" fontSize="11.5" fontWeight="800" fill="#F4F2FF">{pct}</text>}
      </svg>
      {!compacto && (
        <span className="text-left leading-none">
          <b className="ff-display block text-[25px] tabular-nums">{pct}%</b>
          <small className="mt-0.5 block text-[11px] font-semibold text-[#9A98BE]">de Leonida</small>
        </span>
      )}
    </span>
  );
}

/** Legenda: o que cada desenho de pin quer dizer (pinTypesConfig). */
function Legenda({ noPainel }: { noPainel?: boolean }) {
  return (
    <details className={cx('group text-[13px]', noPainel ? 'rounded-2xl border border-white/10 bg-white/[.03] px-3 py-2.5' : 'vidro max-w-[290px] rounded-[14px] px-3 py-2.5')} data-legenda>
      <summary className={cx('flex cursor-pointer list-none items-center gap-2 rounded-lg font-extrabold [&::-webkit-details-marker]:hidden', FOCUS)}>
        <Info size={15} className="text-[#00F0FF]" />{noPainel ? 'Legenda dos desenhos' : 'Legenda'}
        <ChevronUp size={15} className={cx('ml-auto text-[#9A98BE] transition-transform', noPainel ? 'rotate-180 group-open:rotate-0' : 'group-open:rotate-180')} />
      </summary>
      <div className={cx('mt-2.5 grid gap-3', !noPainel && 'thin-scroll max-h-[52vh] overflow-y-auto pr-1')}>
        {LEGENDA.map(g => (
          <div key={g.grupo}>
            <p className="m-0 mb-1.5 text-[11px] font-bold uppercase tracking-[.08em]" style={{ color: g.cor }}>{g.grupo}</p>
            <ul className={cx('m-0 grid list-none gap-1.5 p-0', noPainel && 'grid-cols-2')}>
              {g.itens.map(([t, nome]) => (
                <li key={t} className="flex items-center gap-2 text-[#C4C2E0]">
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full" style={{ background: g.cor, color: '#0B0B18', '--c': g.cor } as CSSProperties}><IconeTipo tipo={t} size={14} /></span>
                  <span className="min-w-0 leading-tight">{nome}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <p className="m-0 text-[12px] leading-snug text-[#9A98BE]">O desenho diz o tipo; a cor do pin é a da categoria. Pin apagado com um ✓ é o que você já fez.</p>
      </div>
    </details>
  );
}

/** Dock tático: na lateral esquerda (computador) ou embaixo (celular). */
interface DockItem { id: string; label: string; curto: string; icon: Icon; on?: boolean; marca?: boolean; ferramenta?: Ferramenta; run(): void }
function Dock({ itens, isMobile, top }: { itens: (DockItem | 'sep')[]; isMobile: boolean; top: number }) {
  return (
    <nav data-ui aria-label="Ferramentas" className={cx('vidro absolute z-40 flex rounded-[18px] p-1.5', isMobile ? 'sem-barra inset-x-2 bottom-2 gap-0.5 overflow-x-auto' : 'left-3 flex-col gap-1')}
      style={isMobile ? undefined : { top }}>
      {itens.map((it, i) => it === 'sep'
        ? (isMobile ? null : <hr key={`sep-${i}`} className="mx-1.5 my-0.5 border-0 border-t border-white/10" />)
        : (
          <button key={it.id} aria-pressed={it.on} aria-label={it.label} onClick={it.run} data-dock={it.id} data-ferramenta={it.ferramenta} className={cx('dock-btn', FOCUS)}>
            <it.icon size={isMobile ? 20 : 22} />
            <span className="dica" aria-hidden="true">{isMobile ? it.curto : it.label}</span>
            {it.marca && !it.on && <span className="marca" />}
          </button>
        ))}
    </nav>
  );
}

/*
 * Celular: a barra de baixo tem as partes do mapa (Camadas, Roubos, Coleção, Veículos, Easter eggs) a um toque,
 * e as ferramentas ficam na folha "Mais". No topo sobra só o logo, a busca e o progresso.
 */
interface ItemBarra { id: string; label: string; curto: string; icon: Icon; on: boolean; run(): void; aba?: SidebarTab }
function BarraCelular({ itens }: { itens: ItemBarra[] }) {
  return (
    <nav data-ui aria-label="Partes do mapa e ferramentas" className="vidro absolute inset-x-2 bottom-2 z-40 flex gap-0.5 rounded-[18px] p-1.5" data-barra-celular>
      {itens.map(it => (
        <button key={it.id} aria-pressed={it.on} aria-label={it.label} onClick={it.run} data-dock={it.aba ? undefined : it.id} data-aba={it.aba} className={cx('dock-btn', FOCUS)}>
          <it.icon size={20} />
          <span className="dica" aria-hidden="true">{it.curto}</span>
        </button>
      ))}
    </nav>
  );
}
function FolhaMais({ itens, baixo, onClose }: { itens: DockItem[]; baixo: number; onClose(): void }) {
  return (
    <>
      <div className="absolute inset-0 z-[43] bg-[#05020A]/40" onPointerDown={onClose} aria-hidden="true" />
      <div data-ui role="dialog" aria-label="Mais ferramentas" className="vidro absolute inset-x-2 z-[44] rounded-[18px] p-2" style={{ bottom: baixo }} data-folha-mais>
        <div className="grid grid-cols-4 gap-1">
          {itens.map(it => (
            <button key={it.id} aria-pressed={it.on} onClick={() => { onClose(); it.run(); }} data-dock={it.id} data-ferramenta={it.ferramenta}
              className={cx('relative flex flex-col items-center gap-1 rounded-xl px-1 py-2.5 text-center text-[11.5px] font-semibold leading-tight text-[#C4C2E0] hover:bg-white/5', FOCUS, it.on && 'bg-white/10 text-[#F4F2FF]')}>
              <it.icon size={21} className={it.on ? 'text-[#00F0FF]' : undefined} />
              <span>{it.curto}</span>
              {it.marca && !it.on && <span className="absolute right-3 top-2 h-2 w-2 rounded-full bg-[#FF2A85]" />}
            </button>
          ))}
        </div>
      </div>
    </>
  );
}

/* ---------- 7.4c Ferramentas do jogador: rota de coleta, estou aqui, achei aqui, comparar com amigo ---------- */
export type Ferramenta = 'rota' | 'aqui' | 'achei' | 'comparar';
export interface Amigo { ids: Set<string> }
export type RotaAtiva = { inicio: Coords; ids: string[] };
const FERRAMENTAS: [Ferramenta, string, Icon][] = [['rota', 'Rota de coleta', Route], ['aqui', 'Estou aqui', LocateFixed], ['achei', 'Achei aqui', MapPinPlus], ['comparar', 'Comparar com amigo', Users]];
const FERRAMENTA_CURTA: Record<Ferramenta, string> = { rota: 'Rota', aqui: 'Estou aqui', achei: 'Achei', comparar: 'Amigo' };
interface FerramentasProps {
  ativa: Ferramenta | null; onAtiva(f: Ferramenta | null): void; isMobile: boolean;
  /** Onde o painel abre: topo (computador, ao lado do dock) ou distância do rodapé (celular, acima do dock). */
  topo: number; baixo: number;
  /** Pontos que as ferramentas usam: os das camadas ligadas, ou os importantes quando o mapa está limpo. */
  base: MapMarker[]; baseImportantes: boolean; onLigar(subs: SubcategoryId[]): void;
  completed: Set<string>;
  aqui: Coords | null; toque: 'aqui' | 'achei' | null; onToque(t: 'aqui' | 'achei' | null): void;
  rota: RotaAtiva | null; onRota(r: RotaAtiva | null): void; centro(): Coords; onOpen(id: string): void; onFit(cs: Coords[]): void;
  acheiSub: SubcategoryId | null; onAcheiSub(s: SubcategoryId | null): void; acheiPonto: Coords | null; onConfirmarAchei(): void;
  amigo: Amigo | null; soDoAmigo: boolean; onSoDoAmigo(v: boolean): void; onPararAmigo(): void; onMeuLink(): void;
}
function PainelFerramentas(p: FerramentasProps) {
  const [camada, setCamada] = useState<string>('todas');
  const [paradas, setParadas] = useState(20);
  const faltam = p.base.filter(m => !p.completed.has(m.id) && contaNoProgresso(m));
  const porSub = new Map<SubcategoryId, number>();
  faltam.forEach(m => porSub.set(m.subcategory, (porSub.get(m.subcategory) ?? 0) + 1));
  const subsComFalta = [...porSub].sort((a, b) => b[1] - a[1]);
  const rotaPins = p.rota ? p.rota.ids.map(id => MARKER[id]).filter(Boolean) : [];
  const perto = p.aqui ? faltam.map(m => ({ m, d: dist(m.coordinates, p.aqui!) })).sort((a, b) => a.d - b.d).slice(0, 12) : [];
  const semLocal = ALL_SUBS.filter(s => itensDaSub(s).pendentes.some(m => !m.tags?.includes('missao')));
  const tracar = () => {
    const pins = faltam.filter(m => camada === 'todas' || m.subcategory === camada);
    if (!pins.length) return;
    const inicio = p.aqui ?? p.centro(), r = calcularRota(inicio, pins, paradas);
    p.onRota({ inicio, ids: r.map(m => m.id) });
    p.onLigar([...new Set(r.map(m => m.subcategory))]); // as paradas aparecem no mapa mesmo que a camada estivesse desligada
    p.onFit([inicio, ...r.map(m => m.coordinates)]);
  };
  const soDele = p.amigo ? [...p.amigo.ids].filter(id => !p.completed.has(id) && (MARKER[id] || VEICULO[id] || PENDENTE[id])) : [];
  const soMeu = p.amigo ? [...p.completed].filter(id => !p.amigo!.ids.has(id) && (MARKER[id] || VEICULO[id] || PENDENTE[id])) : [];
  const porCat = new Map<string, number>();
  soDele.forEach(id => { const m = findMarker(id); if (m) { const k = m.semLocal ? 'Veículos do catálogo' : CATEGORY[m.category].label; porCat.set(k, (porCat.get(k) ?? 0) + 1); } });
  const lista = 'm-0 grid list-none gap-1 p-0';
  const item = cx('flex w-full items-center gap-2.5 rounded-lg px-2 py-1.5 text-left text-sm hover:bg-white/5', FOCUS);
  if (!p.ativa) return null;
  const nome = FERRAMENTAS.find(x => x[0] === p.ativa)![1], onde = p.baseImportantes ? 'entre os importantes' : 'nas camadas ligadas';
  return (
    <section data-ui aria-label={nome} data-painel-ferramenta={p.ativa}
      className={cx('vidro thin-scroll absolute z-[45] overflow-y-auto rounded-[20px] p-4', p.isMobile ? 'inset-x-2 max-h-[56%]' : 'w-[360px]')}
      style={p.isMobile ? { bottom: p.baixo } : { left: 84, top: p.topo, maxHeight: `calc(100% - ${p.topo + 16}px)` }}>
      <button onClick={() => p.onAtiva(null)} aria-label={`Fechar ${nome}`} className={cx('absolute right-2.5 top-2.5 grid h-9 w-9 place-items-center rounded-lg text-[#C4C2E0] hover:bg-white/10 hover:text-[#F4F2FF]', FOCUS)}><X size={17} /></button>
          {p.ativa === 'rota' && (
            <>
              <h3 className="ff-display m-0 pr-10 text-[22px] tracking-[.04em]">ROTA DE COLETA</h3>
              <p className="m-0 mt-1 pr-8 text-[13px] leading-snug text-[#C4C2E0]">O caminho mais curto entre o que falta {onde}{p.baseImportantes ? ' (o mapa está limpo)' : ''}. Em linha reta: não segue as ruas.</p>
              <label className="mt-3 block text-[13px] font-semibold">O que coletar
                <select value={camada} onChange={e => setCamada(e.target.value)} className={cx(FIELD, 'mt-1 h-11')}>
                  <option value="todas">Tudo que falta {onde} ({faltam.length})</option>
                  {subsComFalta.map(([s, n]) => <option key={s} value={s}>{SUB[s].label} ({n})</option>)}
                </select>
              </label>
              <div className="mt-3 flex items-center gap-2 text-[13px] font-semibold">Paradas
                <span role="group" aria-label="Quantas paradas" className="flex gap-1">
                  {[10, 20, 30].map(n => <button key={n} aria-pressed={paradas === n} onClick={() => setParadas(n)} className={cx('h-9 w-11 rounded-lg border text-sm', FOCUS, paradas === n ? 'border-[#FFB84D] bg-[#FFB84D]/15' : 'border-[#272B4D]')}>{n}</button>)}
                </span>
              </div>
              <p className="m-0 mt-3 text-[13px] text-[#C4C2E0]">Começa {p.aqui ? <b className="text-[#F4F2FF]">onde você está</b> : <>no <b className="text-[#F4F2FF]">centro do mapa</b> · <button onClick={() => p.onToque('aqui')} className="font-semibold text-[#00F0FF] underline">marcar onde estou</button></>}</p>
              <button onClick={tracar} disabled={!faltam.length} className={cx(PRIMARY, 'mt-3 w-full')}><Route size={18} />Traçar rota</button>
              {rotaPins.length > 0 && (
                <>
                  <div className="mt-4 flex items-center justify-between"><b className="text-sm">{rotaPins.length} paradas</b><button onClick={() => p.onRota(null)} className={SMALL_BTN}>Limpar rota</button></div>
                  <ol className={cx(lista, 'mt-2')} data-rota>
                    {rotaPins.map((m, i) => (
                      <li key={m.id}><button onClick={() => p.onOpen(m.id)} className={item}>
                        <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#FFB84D] text-[12px] font-bold text-[#070913]">{i + 1}</span>
                        <span className="min-w-0 flex-1"><span className={cx('block truncate', p.completed.has(m.id) && 'text-[#9A98BE] line-through')}>{m.title}</span><span className="block truncate text-[12px] text-[#9A98BE]">{SUB[m.subcategory].label}</span></span>
                      </button></li>
                    ))}
                  </ol>
                </>
              )}
            </>
          )}
          {p.ativa === 'aqui' && (
            <>
              <h3 className="ff-display m-0 pr-10 text-[22px] tracking-[.04em]">ESTOU AQUI</h3>
              <p className="m-0 mt-1 text-[13px] leading-snug text-[#C4C2E0]">Marque no mapa onde você está no jogo e veja o que falta por perto, do mais perto ao mais longe.</p>
              {p.toque === 'aqui'
                ? <p className="m-0 mt-3 rounded-xl border border-[#00F0FF]/60 bg-[#00F0FF]/10 p-3 text-sm font-semibold">Toque no mapa onde você está… <button onClick={() => p.onToque(null)} className="ml-1 underline">cancelar</button></p>
                : <button onClick={() => p.onToque('aqui')} className={cx(PRIMARY, 'mt-3 w-full')}><LocateFixed size={18} />{p.aqui ? 'Mudar onde estou' : 'Marcar onde estou'}</button>}
              {p.aqui && (
                perto.length === 0 ? <p className="m-0 mt-3 text-sm text-[#C4C2E0]">Nada faltando {onde}.</p> : (
                  <>
                    <div className="mt-4 flex items-center justify-between"><b className="text-sm">Mais perto de você</b><button onClick={() => { p.onLigar([...new Set(perto.map(x => x.m.subcategory))]); p.onFit([p.aqui!, ...perto.map(x => x.m.coordinates)]); }} className={SMALL_BTN}>Ver no mapa</button></div>
                    <ul className={cx(lista, 'mt-2')} data-perto>
                      {perto.map(({ m }) => (
                        <li key={m.id}><button onClick={() => p.onOpen(m.id)} className={item}>
                          <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: CATEGORY[m.category].color }} />
                          <span className="min-w-0 flex-1"><span className="block truncate">{m.title}</span><span className="block truncate text-[12px] text-[#9A98BE]">{SUB[m.subcategory].label} · a {direcao(p.aqui!, m.coordinates)}</span></span>
                        </button></li>
                      ))}
                    </ul>
                  </>
                )
              )}
            </>
          )}
          {p.ativa === 'achei' && (
            <>
              <h3 className="ff-display m-0 pr-10 text-[22px] tracking-[.04em]">ACHEI AQUI</h3>
              <p className="m-0 mt-1 text-[13px] leading-snug text-[#C4C2E0]">Achou no jogo um item que ainda não tem local no mapa? Marque onde foi: entra no seu progresso, vira um marcador seu e segue para a comunidade conferir.</p>
              <label className="mt-3 block text-[13px] font-semibold">O que você achou
                <select value={p.acheiSub ?? ''} onChange={e => p.onAcheiSub((e.target.value || null) as SubcategoryId | null)} className={cx(FIELD, 'mt-1 h-11')}>
                  <option value="">Escolha…</option>
                  {semLocal.map(s => <option key={s} value={s}>{SUB[s].label} ({itensDaSub(s).pendentes.length} sem local)</option>)}
                </select>
              </label>
              {p.acheiSub && (p.toque === 'achei'
                ? <p className="m-0 mt-3 rounded-xl border border-[#00F0FF]/60 bg-[#00F0FF]/10 p-3 text-sm font-semibold">Toque no mapa onde você achou… <button onClick={() => p.onToque(null)} className="ml-1 underline">cancelar</button></p>
                : p.acheiPonto
                  ? <div className="mt-3 rounded-xl border border-[#272B4D] p-3 text-sm">Local marcado: <span className="tabular-nums">[{p.acheiPonto[0]}, {p.acheiPonto[1]}]</span>
                      <div className="mt-2 flex gap-2"><button onClick={p.onConfirmarAchei} className={cx(PRIMARY, 'flex-1')}>Confirmar</button><button onClick={() => p.onToque('achei')} className={SMALL_BTN}>Mudar</button></div>
                    </div>
                  : <button onClick={() => p.onToque('achei')} className={cx(PRIMARY, 'mt-3 w-full')}><MapPinPlus size={18} />Tocar no mapa onde achei</button>)}
              {!CLOUD_ENABLED && !REPORT_ENDPOINT && <p className="m-0 mt-3 text-[12px] text-[#9A98BE]">Sem servidor da comunidade configurado: o achado fica no seu mapa e o texto é copiado para você mandar.</p>}
            </>
          )}
          {p.ativa === 'comparar' && (
            <>
              <h3 className="ff-display m-0 pr-10 text-[22px] tracking-[.04em]">COMPARAR COM AMIGO</h3>
              {!p.amigo ? (
                <>
                  <p className="m-0 mt-1 text-[13px] leading-snug text-[#C4C2E0]">Mande o seu link para um amigo. Ao abrir, ele vê o que você já achou e o que falta para ele. A lista vai dentro do link: nada passa por servidor.</p>
                  <button onClick={p.onMeuLink} className={cx(PRIMARY, 'mt-3 w-full')}><Users size={18} />Copiar meu link</button>
                </>
              ) : (
                <>
                  <div className="mt-3 grid grid-cols-2 gap-1.5" data-comparar>
                    <div className="rounded-xl border border-[#272B4D] px-3 py-2"><small className="block text-[12px] text-[#C4C2E0]">Só seu amigo achou</small><b className="text-[22px] tabular-nums text-[#FFB84D]">{soDele.length}</b></div>
                    <div className="rounded-xl border border-[#272B4D] px-3 py-2"><small className="block text-[12px] text-[#C4C2E0]">Só você achou</small><b className="text-[22px] tabular-nums">{soMeu.length}</b></div>
                  </div>
                  {porCat.size > 0 && <ul className="m-0 mt-3 grid list-none gap-1 p-0 text-sm">{[...porCat].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, n]) => <li key={k} className="flex justify-between"><span>{k}</span><b className="tabular-nums">{n}</b></li>)}</ul>}
                  <label className="mt-3 flex items-center gap-2 text-sm font-semibold"><input type="checkbox" checked={p.soDoAmigo} onChange={e => p.onSoDoAmigo(e.target.checked)} className="h-4 w-4 accent-[#FFB84D]" />Mostrar no mapa só o que ele achou e você não</label>
                  <div className="mt-3 flex gap-2"><button onClick={p.onMeuLink} className={SMALL_BTN}>Copiar meu link</button><button onClick={p.onPararAmigo} className={SMALL_BTN}>Parar de comparar</button></div>
                </>
              )}
            </>
          )}
    </section>
  );
}

/* Dentro de cada seção, o que mais interessa primeiro (roubos antes de contratos, relíquias e easter eggs antes das cartas…). */
const ORDEM_CAT = ['roubos', 'cofres', 'dinheiro', 'contratos', 'reliquias', 'misterios', 'cartas', 'midia', 'fauna', 'exploracao', 'veiculos', 'servicos-auto'];
const ordemCat = (id: string) => { const i = ORDEM_CAT.indexOf(id); return i < 0 ? 99 : i; };
function Sidebar(p: SidebarProps) {
  const { open, tab, completed, hiddenSubs, region, status } = p;
  const [expanded, setExpanded] = useState<Set<CategoryId>>(() => new Set());
  const [expandedSubs, setExpandedSubs] = useState<Set<SubcategoryId>>(() => new Set());
  const [armed, setArmed] = useState(false);
  const [vistaVeic, setVistaVeic] = useState<'catalogo' | 'raros' | 'mapa'>('catalogo');
  const nRaros = useMemo(() => markersData.filter(m => raridadeDoPin(m)).length, [open]); // eslint-disable-line react-hooks/exhaustive-deps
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
    <aside aria-label="Camadas, listas e filtros" aria-hidden={!open} inert={!open} data-painel-camadas
      className={cx('vidro absolute z-[45] flex flex-col overflow-hidden rounded-[20px] transition-[transform,opacity] duration-300 ease-out', p.isMobile ? 'inset-x-2' : 'w-[360px]',
        open ? 'translate-x-0 opacity-100' : 'pointer-events-none -translate-x-[calc(100%_+_120px)] opacity-0')}
      style={p.isMobile ? { top: p.topo, bottom: p.baixo } : { left: 84, top: p.topo, bottom: 12 }}>
      <div className="border-b border-white/10 px-3.5 pb-3 pt-3">
        <div className="flex items-center gap-2">
          <h2 className="ff-display m-0 min-w-0 flex-1 truncate text-[24px] leading-none tracking-[.04em]">{TITULO_PAINEL[tab]}</h2>
          <button onClick={p.onClose} aria-label="Fechar o painel" className={cx('grid h-9 w-9 shrink-0 place-items-center rounded-lg text-[#C4C2E0] hover:bg-white/10 hover:text-[#F4F2FF]', FOCUS)}><X size={18} /></button>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button aria-pressed={status === 'faltam'} onClick={() => p.onStatus(status === 'faltam' ? 'todos' : 'faltam')}
            className={cx('inline-flex h-10 items-center justify-center gap-2 rounded-xl border text-[13px] font-semibold transition', FOCUS,
              status === 'faltam' ? 'border-[#FF2A85]/70 bg-[#FF2A85]/15 text-[#F4F2FF]' : 'border-[#272B4D] bg-white/[.04] text-[#F4F2FF] hover:bg-white/10')}>
            {status === 'faltam' ? <EyeOff size={16} className="text-[#FF2A85]" /> : <Eye size={16} />}Ocultar concluídos
          </button>
          <button disabled={p.activeFilters === 0} onClick={p.onClearFilters}
            className={cx('inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-[#272B4D] bg-white/[.04] text-[13px] font-semibold text-[#F4F2FF] transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40', FOCUS)}>
            <FilterX size={16} className="text-[#00F0FF]" />Limpar filtros
            {p.activeFilters > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-[#00F0FF] px-1 text-[13px] leading-none text-[#070913]">{p.activeFilters}</span>}
          </button>
        </div>
        <TipBubble />
        {p.conta?.ligada && !p.conta.email && (
          <button onClick={p.conta.abrir} className={cx('mt-3 flex w-full items-center gap-2.5 rounded-xl border border-[#FFB84D]/40 bg-[#FFB84D]/[.08] px-3 py-2.5 text-left text-sm', FOCUS)} data-convite-conta>
            <Cloud size={18} className="shrink-0 text-[#FFB84D]" /><span className="min-w-0 flex-1"><b>Salve seu progresso na nuvem</b><span className="block text-[13px] text-[#C4C2E0]">Entre com seu e-mail, sem senha</span></span><ChevronRight size={16} className="text-[#9A98BE]" />
          </button>
        )}
      </div>

      <div className="thin-scroll flex-1 overflow-y-auto px-3.5 pb-5 pt-4">
        {tab === 'veiculos' && (
          <div role="group" aria-label="Como ver os veículos" className="mb-3 grid grid-cols-3 overflow-hidden rounded-xl border border-[#272B4D]">
            {([['catalogo', `Catálogo · ${veiculosData.length}`], ['raros', `Raros · ${nRaros}`], ['mapa', 'No mapa']] as const).map(([v, label], k) => (
              <button key={v} aria-pressed={vistaVeic === v} onClick={() => setVistaVeic(v)}
                className={cx('h-10 text-[13px] font-semibold', FOCUS, k > 0 && 'border-l border-[#272B4D]', vistaVeic === v ? 'sunset-bg text-white' : 'text-[#C4C2E0] hover:bg-white/5')}>{label}</button>
            ))}
          </div>
        )}
        {tab === 'platina' ? (
          <PlatinaPanel completed={completed} manual={p.manualTrophies} onToggle={p.onToggleTrophy} onShow={p.onShowTrophy} />
        ) : tab === 'roubos' ? (
          <ListaRoubos completed={completed} hiddenSubs={hiddenSubs} onToggleDone={p.onToggleDone} onIr={p.onIrNoMapa} onSolo={p.onSolo} />
        ) : tab === 'colecionaveis' ? (
          <ListaColecionaveis completed={completed} hiddenSubs={hiddenSubs} onToggleDone={p.onToggleDone} onIr={p.onIrNoMapa} onSolo={p.onSolo} />
        ) : tab === 'veiculos' && vistaVeic === 'raros' ? (
          <ListaCarrosRaros completed={completed} onToggleDone={p.onToggleDone} onOpen={p.onOpenMarker} onVer={p.onIrNoMapaVarios} onRaros={p.onRaros} />
        ) : tab === 'veiculos' && vistaVeic === 'catalogo' ? (
          <CatalogoVeiculos completed={completed} onOpen={p.onOpenMarker} editor={p.editor} onAdd={p.onAddVeiculo} selectedId={p.selectedId} />
        ) : (
          <>
            {/* o que mostrar: só as importantes (padrão), tudo ou nada; e os atalhos (só na aba Mapa) */}
            {tab === 'leonida' && (
              <section>
                <div className="mb-2.5 flex items-baseline justify-between gap-2">
                  <h2 className={SECTION_H}>O que mostrar</h2>
                  <span className="text-[13px] text-[#9A98BE]">{ALL_SUBS.filter(s => !hiddenSubs.has(s) && subTemConteudo(s)).length} de {ALL_SUBS.filter(subTemConteudo).length} camadas</span>
                </div>
                <div role="group" aria-label="Quais camadas mostrar" className="grid grid-cols-3 gap-1 rounded-xl border border-[#272B4D] bg-[#070913]/60 p-1">
                  {([['importantes', 'Importantes'], ['tudo', 'Tudo'], ['nada', 'Limpar']] as const).map(([k, label]) => {
                    const on = k === 'importantes' ? isSolo(IMPORTANTES) : k === 'tudo' ? hiddenSubs.size === 0 : ALL_SUBS.every(s => hiddenSubs.has(s));
                    return (
                      <button key={k} aria-pressed={on} data-preset={k}
                        onClick={() => { if (k === 'tudo') p.onSetSubsVisible(ALL_SUBS, true); else { p.onSetSubsVisible(ALL_SUBS, false); if (k === 'importantes') p.onSetSubsVisible(IMPORTANTES, true); } }}
                        className={cx('h-9 rounded-lg text-[13px] font-bold transition', FOCUS, on ? 'bg-[#FF2A85] text-[#070913]' : 'text-[#F4F2FF] hover:bg-white/5')}>{label}</button>
                    );
                  })}
                </div>
                <div className="mt-3"><Legenda noPainel /></div>
                {favList.length > 0 && <div className="mb-2 mt-4 flex items-center justify-between gap-2">
                  <h2 className={SECTION_H}>Meus atalhos</h2>
                  {favList.length > 1 && <button onClick={() => p.onSolo(favList, 'Meus atalhos')} className={SMALL_BTN}><Star size={13} />Ver todos</button>}
                </div>}
                {favList.length === 0 ? null : (
                  <div className="flex flex-wrap gap-1.5">
                    {favList.map(sid => {
                      const s = SUB[sid], c = CATEGORY[s.category], on = isSolo([sid]), SIcon = s.icon;
                      return (
                        <span key={sid} className={cx('inline-flex h-9 items-center rounded-full border pl-1 text-[13px] font-semibold', on ? 'text-[#F4F2FF]' : 'border-[#272B4D] text-[#C4C2E0]')}
                          style={on ? { borderColor: `${c.color}aa`, background: `${c.color}1c` } : undefined}>
                          <button aria-pressed={on} onClick={() => (on ? p.onSetSubsVisible(ALL_SUBS, true) : p.onSolo([sid], s.label))}
                            className={cx('inline-flex h-8 items-center gap-1.5 rounded-full px-2 hover:text-[#F4F2FF]', FOCUS)}>
                            <SIcon size={14} style={{ color: c.color }} />{s.label}
                          </button>
                          <button onClick={() => p.onToggleFav(sid)} aria-label={`Remover atalho ${s.label}`} className={cx('grid h-8 w-7 place-items-center rounded-full text-[#9A98BE] hover:text-[#F4F2FF]', FOCUS)}><X size={13} /></button>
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
                <h2 className={SECTION_H}>Camadas</h2>
                {tab !== 'leonida' && <span className="flex gap-1.5">
                  <button onClick={() => p.onSetSubsVisible(scopedSubs, true)} className={SMALL_BTN} title="Mostrar tudo">Tudo</button>
                  <button onClick={() => p.onSetSubsVisible(scopedSubs, false)} className={SMALL_BTN} title="Esconder tudo">Nada</button>
                </span>}
              </div>
              {SECTIONS.map(sec => {
                const cs = categories.filter(c => c.section === sec.id && c.subs.some(s => subTemConteudo(s.id))).sort((a, b) => ordemCat(a.id) - ordemCat(b.id));
                if (!cs.length) return null;
                const secProg = progressoDe(cs.flatMap(c => c.subs.map(s => s.id)), completed), SecIcon = sec.icon;
                return (
                  <div key={sec.id} className="mb-3">
                    {categories.length > 3 && (
                      <p className="m-0 mb-1.5 mt-1 flex items-center gap-2 px-1 text-[12px] font-bold uppercase tracking-[.08em] text-[#9A98BE]">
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
                          <div key={c.id} className="rounded-2xl border border-[#272B4D] bg-[#070913]/40 p-2">
                            <div className="flex items-center gap-1.5">
                              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl" style={{ color: c.color, background: `${c.color}22`, border: `1px solid ${c.color}66` }}><CIcon size={18} /></span>
                              <button aria-expanded={isOpen} onClick={() => setExpanded(prev => toggleSet(prev, c.id))}
                                className={cx('flex h-10 min-w-0 flex-1 items-center gap-2 rounded-lg px-1 text-left text-[15px] font-semibold', FOCUS, !groupOn && 'text-[#9A98BE]')}>
                                <span className="min-w-0 flex-1 leading-tight">{c.label}</span>
                                <span className="text-[13px] font-medium tabular-nums text-[#C4C2E0]">{cProg.total || !ms.length ? `${cDone}/${cProg.total}` : ms.length}</span>
                                <ChevronDown size={16} className={cx('shrink-0 text-[#9A98BE] transition-transform', isOpen && 'rotate-180')} />
                              </button>
                              <button aria-pressed={focused} title={focused ? 'Mostrar todas as categorias' : 'Mostrar só esta categoria'} aria-label={focused ? 'Mostrar todas as categorias' : `Mostrar só ${c.label}`}
                                onClick={() => (focused ? p.onSetSubsVisible(scopedSubs, true) : p.onSolo(catSubs, c.label))}
                                className={cx('grid h-8 w-8 shrink-0 place-items-center rounded-lg transition', FOCUS, focused ? 'bg-white/10' : 'text-[#9A98BE] hover:bg-white/10 hover:text-[#F4F2FF]')}
                                style={focused ? { color: c.color } : undefined}>
                                <Focus size={16} />
                              </button>
                              <button role="switch" aria-checked={groupOn} title="Marcar/Desmarcar grupo" aria-label={`Marcar ou desmarcar o grupo ${c.label}`} onClick={() => p.onToggleGroup(c.id)}
                                className={cx('relative h-6 w-10 shrink-0 rounded-full transition', FOCUS, !groupOn && 'bg-white/15')} style={groupOn ? { background: c.color } : undefined}>
                                <span className={cx('absolute top-[3px] h-[18px] w-[18px] rounded-full bg-[#F4F2FF] shadow transition-[left]', groupOn ? 'left-[19px]' : 'left-[3px]')} />
                              </button>
                            </div>
                            <div className="mx-1 mt-2 h-[3px] overflow-hidden rounded-full bg-white/[.07]"><div className="h-full rounded-full transition-[width] duration-500" style={{ width: `${cProg.pct}%`, background: c.color }} /></div>
                            {!isOpen && (
                              <div className="mx-0.5 mt-2 flex flex-wrap gap-1.5" role="group" aria-label={`Camadas de ${c.label}`}>
                                {c.subs.filter(s => subTemConteudo(s.id)).map(s => {
                                  const on = !hiddenSubs.has(s.id), n = PINS_POR_SUB_N(s.id);
                                  return (
                                    <button key={s.id} aria-pressed={on} onClick={() => p.onToggleSub(s.id)} data-chip={s.id}
                                      className={cx('inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-[13px] font-semibold transition', FOCUS, on ? 'text-[#F4F2FF]' : 'border-[#272B4D] text-[#9A98BE] hover:text-[#F4F2FF]')}
                                      style={on ? { borderColor: c.color, background: `${c.color}24` } : undefined}>
                                      {s.label}<span className="font-medium tabular-nums opacity-75" title={`${n} no mapa`}>{n}</span>
                                    </button>
                                  );
                                })}
                              </div>
                            )}
                            {isOpen && chapterCounts.length > 0 && (
                              <div role="group" aria-label="Filtrar por capítulo" className="mx-1 mt-2.5 flex flex-wrap gap-1">
                                {[{ n: -1, label: 'Todos', n2: ms.length }, ...chapterCounts].map(ch => {
                                  const on = ch.n === -1 ? p.chapter === null : p.chapter === ch.n;
                                  return (
                                    <button key={ch.n} aria-pressed={on} onClick={() => p.onChapter(ch.n === -1 || on ? null : ch.n)}
                                      className={cx('h-8 rounded-full border px-2.5 text-[13px] font-semibold transition', FOCUS,
                                        on ? 'text-[#F4F2FF]' : 'border-[#272B4D] text-[#C4C2E0] hover:text-[#F4F2FF]')}
                                      style={on ? { borderColor: `${c.color}aa`, background: `${c.color}22` } : undefined}>
                                      {ch.label} <span className="tabular-nums text-[#9A98BE]">{ch.n2}</span>
                                    </button>
                                  );
                                })}
                              </div>
                            )}
                            {isOpen && (
                              <ul className="m-0 mt-1.5 list-none p-0">
                                {c.subs.filter(s => subTemConteudo(s.id)).map(s => {
                                  const sm = ms.filter(m => m.subcategory === s.id), it = itensDaSub(s.id), sd = Math.min(it.total, it.lista.filter(m => completed.has(m.id)).length);
                                  const on = !hiddenSubs.has(s.id), subOpen = expandedSubs.has(s.id), SIcon = s.icon, fav = p.favSubs.has(s.id);
                                  const items = sm.filter(m => (region === 'todas' || m.region === region) && passStatus(m) && passChapter(m));
                                  return (
                                    <li key={s.id}>
                                      <div className="flex items-center gap-0.5">
                                        <button aria-pressed={on} onClick={() => p.onToggleSub(s.id)}
                                          className={cx('flex min-h-[38px] min-w-0 flex-1 items-center gap-2.5 rounded-lg px-2 py-1.5 text-left text-sm transition hover:bg-white/5', FOCUS, on ? 'text-[#F4F2FF]' : 'text-[#9A98BE]')}>
                                          <span className="grid h-[18px] w-[18px] shrink-0 place-items-center rounded-[5px] border-[1.5px]"
                                            style={on ? { background: c.color, borderColor: c.color, color: '#070913' } : { borderColor: '#4a3866' }}>{on && <Check size={12} />}</span>
                                          <SIcon size={15} style={{ color: on ? c.color : undefined }} className="shrink-0" />
                                          <span className="min-w-0 flex-1">{s.label}</span>
                                          <span className={cx('text-[13px] tabular-nums', sm.length || it.total ? 'text-[#C4C2E0]' : 'text-[#5d4d78]')} title={it.total || !sm.length ? (it.pendentes.length ? `${it.pendentes.length} ainda sem local no mapa` : undefined) : 'Pontos de consulta: não contam para os 100%'}>{it.total || !sm.length ? `${sd}/${it.total}` : sm.length}</span>
                                        </button>
                                        <button aria-pressed={fav} aria-label={fav ? `Remover ${s.label} dos atalhos` : `Adicionar ${s.label} aos atalhos`} title={fav ? 'Remover dos atalhos' : 'Adicionar aos atalhos'}
                                          onClick={() => p.onToggleFav(s.id)}
                                          className={cx('grid h-8 w-7 shrink-0 place-items-center rounded-lg hover:bg-white/10', FOCUS, fav ? 'text-[#FFB84D]' : 'text-[#5d4d78] hover:text-[#C4C2E0]')}>
                                          <Star size={14} fill={fav ? 'currentColor' : 'none'} />
                                        </button>
                                        <button aria-expanded={subOpen} aria-label={`${subOpen ? 'Esconder' : 'Ver'} itens de ${s.label}`} onClick={() => setExpandedSubs(prev => toggleSet(prev, s.id))}
                                          className={cx('grid h-8 w-7 shrink-0 place-items-center rounded-lg text-[#9A98BE] hover:bg-white/10 hover:text-[#F4F2FF]', FOCUS)}>
                                          <ChevronRight size={15} className={cx('transition-transform', subOpen && 'rotate-90')} />
                                        </button>
                                      </div>
                                      {subOpen && (
                                        <ul className="m-0 mb-1 ml-[22px] list-none border-l border-[#272B4D] p-0 pl-1.5">
                                          {items.length === 0 && !it.pendentes.length && <li className="px-2 py-1.5 text-[13px] text-[#9A98BE]">{sm.length ? 'Nada aqui com os filtros atuais.' : 'Ainda sem pontos cadastrados.'}</li>}
                                          {items.map(m => {
                                            const d = completed.has(m.id);
                                            const extra = [m.chapter !== undefined ? CHAPTER_LABEL[m.chapter] : '', m.collection ?? '', p.noteIds.has(m.id) ? 'com nota' : ''].filter(Boolean).join(' · ');
                                            return (
                                              <li key={m.id} className="flex items-center gap-0.5">
                                                <button role="checkbox" aria-checked={d} aria-label={`Achado: ${m.title}`} onClick={() => p.onToggleDone(m.id)}
                                                  className={cx('grid h-8 w-8 shrink-0 place-items-center rounded-full transition hover:bg-white/10', FOCUS)} style={{ color: d ? '#00F0FF' : c.color }}>
                                                  {d ? <CircleCheck size={18} /> : <CircleIcon size={18} />}
                                                </button>
                                                <button onClick={() => p.onOpenMarker(m.id)} className={cx('min-w-0 flex-1 rounded-lg px-1.5 py-1 text-left hover:bg-white/5', FOCUS)}>
                                                  <span className={cx('block truncate text-sm', d && 'text-[#9A98BE] line-through')}>{m.title}</span>
                                                  <span className="block truncate text-[13px] text-[#9A98BE]">{ondeFica(m)}{extra ? ' · ' + extra : ''}</span>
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

            {/* progresso do escopo */}
            <section className="mt-5 rounded-2xl border border-[#272B4D] bg-[#070913]/50 p-4">
              <div className="flex items-end justify-between gap-3">
                <div>
                  <p className={SECTION_H}>{tab === 'leonida' ? 'Progresso geral' : `Progresso · ${TABS.find(t => t.id === tab)!.label}`}</p>
                  <p className="m-0 mt-1 text-sm text-[#C4C2E0]"><b className="text-[#F4F2FF]">{done} / {total}</b> Concluídos</p>
                </div>
                <p className="ff-display m-0 text-[34px] leading-none">{pct}%</p>
              </div>
              <div className="mt-3"><ProgressBar value={pct} /></div>
              <div className="mt-3 flex justify-end">
                <button disabled={foundInScope.length === 0} onClick={() => { if (!armed) { setArmed(true); return; } setArmed(false); p.onClearFound(foundInScope); }}
                  className={cx('inline-flex h-8 items-center gap-1.5 rounded-lg px-2.5 text-[13px] font-semibold transition disabled:cursor-not-allowed disabled:opacity-40', FOCUS,
                    armed ? 'bg-[#FF2A85] text-white' : 'border border-[#FF2A85]/40 text-[#FF7AB8] hover:bg-[#FF2A85]/10')}>
                  <Trash2 size={14} />{armed ? `Confirmar: limpar ${foundInScope.length}` : 'Limpar achados'}
                </button>
              </div>
            </section>

            {/* quais pontos mostrar */}
            <div role="group" aria-label="Quais pontos mostrar" className="mt-4 grid grid-cols-3 overflow-hidden rounded-xl border border-[#272B4D]">
              {([['todos', 'Todos'], ['achados', 'Só achados'], ['faltam', 'Faltam']] as [StatusFilter, string][]).map(([s, label], i) => (
                <button key={s} aria-pressed={status === s} onClick={() => p.onStatus(s)}
                  className={cx('flex h-10 items-center justify-center gap-1.5 text-[13px] font-semibold transition', FOCUS, i > 0 && 'border-l border-[#272B4D]',
                    status === s ? 'bg-[#FF2A85]/[.18] text-[#F4F2FF]' : 'text-[#C4C2E0] hover:bg-white/5')}>
                  {label}<span className={cx('tabular-nums', status === s ? 'text-[#FF2A85]' : 'text-[#9A98BE]')}>{statusCount[s]}</span>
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
                        on ? 'border-[#FF2A85]/70 bg-[#FF2A85]/15 text-[#F4F2FF]' : 'border-[#272B4D] bg-white/[.03] text-[#C4C2E0] hover:text-[#F4F2FF]')}>
                      {r.label}<span className={cx('text-[13px]', on ? 'text-[#FF2A85]' : 'text-[#9A98BE]')}>{n}</span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* marcadores pessoais */}
            {tab === 'leonida' && (
              <section className="mt-5">
                <div className="mb-2.5 flex items-center justify-between gap-2">
                  <h2 className={SECTION_H}>Meus marcadores</h2>
                  <button onClick={p.onAddCustom} className={SMALL_BTN}><MapPinPlus size={14} />Novo</button>
                </div>
                {p.customMarkers.length === 0 ? (
                  <p className="m-0 rounded-xl border border-dashed border-[#272B4D] p-3 text-[13px] leading-relaxed text-[#C4C2E0]">Crie pins só seus, com nome, cor e nota. Toque em “Novo” e depois no ponto do mapa.</p>
                ) : (
                  <ul className="m-0 grid list-none gap-1 p-0">
                    {p.customMarkers.map(c => (
                      <li key={c.id}>
                        <button onClick={() => p.onOpenCustom(c.id)} className={cx('flex w-full items-center gap-2.5 rounded-xl px-2 py-1.5 text-left hover:bg-white/5', FOCUS)}>
                          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg" style={{ background: c.color, color: '#070913' }}><Star size={14} /></span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-medium">{c.title}</span>
                            {c.note && <span className="block truncate text-[13px] text-[#9A98BE]">{c.note}</span>}
                          </span>
                          <span className="shrink-0 text-[13px] tabular-nums text-[#9A98BE]">[{c.coordinates[0]}, {c.coordinates[1]}]</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            )}
          </>
        )}

        <section className="mt-6 rounded-2xl border border-[#272B4D] bg-[#070913]/40 px-3 py-2">
          <h2 className={cx(SECTION_H, 'mb-1 mt-1.5')}>Ferramentas</h2>
          <SwitchRow checked={p.clustering} onChange={p.onClustering} icon={Boxes} label="Agrupar pins próximos" hint="Junta pins vizinhos em um círculo com número quando o mapa está afastado." />
          <SwitchRow checked={p.stress} onChange={p.onStress} icon={Activity} label={`Teste de carga (+${STRESS_COUNT} pins)`} hint="Pins sintéticos para conferir a fluidez. Não entram na contagem nem no progresso salvo." />
          <SwitchRow checked={p.editor} onChange={p.onEditor} icon={PencilLine} label="Modo editor" hint="Crie, mova e edite marcações, troque a imagem do mapa e exporte os dados em JSON." />
        </section>
        <div className="mt-5 border-t border-[#272B4D] pt-4">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <button onClick={p.onHelp} className={cx('inline-flex items-center gap-2 rounded-lg text-sm font-semibold text-[#F4F2FF] hover:text-[#00F0FF]', FOCUS)}><CircleHelp size={17} />Dúvidas e atalhos</button>
            <button onClick={p.onSave} className={cx('inline-flex items-center gap-2 rounded-lg text-sm font-semibold text-[#F4F2FF] hover:text-[#00F0FF]', FOCUS)}><FileJson size={17} />Exportar / importar progresso</button>
            <a href="guia/" className={cx('inline-flex items-center gap-2 rounded-lg text-sm font-semibold text-[#F4F2FF] hover:text-[#00F0FF]', FOCUS)}><ListChecks size={17} />Guia em listas</a>
            {p.onInstalar && <button onClick={p.onInstalar} className={cx('inline-flex items-center gap-2 rounded-lg text-sm font-semibold text-[#F4F2FF] hover:text-[#00F0FF]', FOCUS)} data-instalar><Smartphone size={17} />Instalar o app</button>}
          </div>
          <button onClick={p.onNovidades} className={cx('m-0 mt-3 block rounded text-left text-[12px] font-semibold text-[#FFB84D] hover:text-[#FFD08A]', FOCUS)} data-versao title="Ver o que mudou em cada versão">
            Versão {VERSAO} · {VERSAO_DATA.split('-').reverse().join('/')} · {VERSAO_TITULO} · <span className="underline underline-offset-2">novidades</span>
          </button>
          {DADOS_EM && <p className="m-0 mt-1 text-[12px] text-[#9A98BE]" data-dados-em>Pontos das bases atualizados em {dataCurta(DADOS_EM)}</p>}
          <ContadorAcessos />
          <Apoio onPix={p.onPix} onQr={p.onQr} variante="rodape" />
          <p className="m-0 mt-3 text-[13px] leading-relaxed text-[#9A98BE]">
            {DATASET_SOURCE === 'editor' ? 'Mostrando a sua cópia de trabalho do modo editor. ' : markersData.every(m => m.status === 'exemplo') ? 'Marcações e troféus de demonstração, não verificados no jogo. ' : ''}Mapa oficial de Leonida © Rockstar Games. Mapa detalhado e prédios: gtadb.org e colaboradores (CC BY 4.0).{FONTES.filter(f => f.id !== 'gtadb').map(f => ` Pontos: ${f.credito}.`).join('')} Veículos, missões e troféus: GTA Wiki (CC BY-NC-SA 3.0). Os pontos vêm de bases abertas, atualizadas sozinhas, e cada um mostra de onde veio. Gratuito, sem cadastro obrigatório. Projeto de fã, sem afiliação com a Rockstar Games.
          </p>
        </div>
      </div>
    </aside>
  );
}

/* ---------- 7.5b Galeria, tela cheia e ficha do pin ---------- */
const TOM_COR: Record<FichaTom, string> = { ok: '#00F0FF', alerta: '#FFB84D', perigo: '#FF4D6D', raro: '#B15CFF', info: '#4CC9F0' };
const tomDe = (c: FichaCampo, v: string) => { const i = c.opcoes?.indexOf(v) ?? -1; return i >= 0 && c.tons?.[i] ? TOM_COR[c.tons[i]] : undefined; };

function Foto({ m, alt, className }: { m: Midia; alt: string; className?: string }) {
  const [erro, setErro] = useState(false);
  useEffect(() => setErro(false), [m.src]);
  if (erro) return <span className={cx('grid place-items-center bg-[#070913] text-sm text-[#9A98BE]', className)}><ImageIcon size={22} className="mb-1" />Imagem indisponível</span>;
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
      <figure className="group relative m-0 aspect-[16/9] touch-pan-y overflow-hidden rounded-2xl border border-[#272B4D] bg-[#070913]" style={{ boxShadow: `0 0 0 1px ${cor}22` }}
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
          <figcaption className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col items-start gap-0.5 bg-gradient-to-t from-black/85 to-transparent px-3 pb-2 pt-8 text-[13px] text-white">
            {cur.legenda && <span className="max-w-full truncate font-semibold">{cur.legenda}</span>}
            {cur.credito && <span className="max-w-full truncate text-[11px] text-white/75">Foto: {cur.credito}</span>}
          </figcaption>
        )}
      </figure>
      {n > 1 && (
        <FaixaRolavel className="mt-2 flex gap-1.5 pb-1" role="tablist" aria-label="Fotos" data-faixa="fotos">
          {midia.map((f, k) => (
            <button key={f.src + k} role="tab" aria-selected={k === i} onClick={() => setI(k)} aria-label={`Foto ${k + 1}${f.legenda ? ': ' + f.legenda : ''}`}
              className={cx('h-12 w-[72px] shrink-0 overflow-hidden rounded-lg border-2 transition', FOCUS, k === i ? 'opacity-100' : 'border-transparent opacity-60 hover:opacity-100')}
              style={k === i ? { borderColor: cor } : undefined}>
              <Foto m={f} alt="" className="h-full w-full object-cover" />
            </button>
          ))}
        </FaixaRolavel>
      )}
    </div>
  );
}

/** Sem captura real do lugar: diz isso com todas as letras (nada de imagem inventada) e pede uma foto à comunidade. */
function SemFoto({ m, cor, onReport }: { m: MapMarker; cor: string; onReport(): void }) {
  return (
    <figure className="relative m-0 grid aspect-[16/9] place-items-center overflow-hidden rounded-2xl border border-dashed border-white/15 bg-[#070913]/60 text-center" data-sem-foto
      style={{ backgroundImage: `radial-gradient(circle at 50% 38%, ${cor}2a, transparent 60%)` }}>
      <div className="flex flex-col items-center gap-2 px-6">
        <IconeDoPin m={m} cor={cor} size={52} />
        <figcaption className="text-[15px] font-bold">Ainda sem foto real deste lugar</figcaption>
        <span className="max-w-[300px] text-[13px] leading-snug text-[#9A98BE]">Aqui só entra captura de verdade do jogo. Tirou uma? Mande para a comunidade conferir.</span>
        <button onClick={onReport} className={cx(SMALL_BTN, 'mt-1')}><ImageOff size={14} className="text-[#FFB84D]" />Enviar uma foto</button>
      </div>
    </figure>
  );
}

/**
 * Vista do local no mapa: um recorte aproximado dos blocos do mapa detalhado (gtadb.org, CC BY 4.0) com o pin no meio.
 * Toda ficha com posição ganha uma imagem de onde fica, mesmo sem foto do jogo, e diz que é o mapa (não uma captura).
 */
function VistaDoLocal({ m, tiles, cor }: { m: MapMarker; tiles: TileSet; cor: string }) {
  const [z, setZ] = useState(5);
  useEffect(() => setZ(5), [m.id]);
  const zz = clamp(z, 3, tiles.maxZ), [x, y] = m.coordinates;
  // tela de alta densidade (celular, retina): blocos do nível seguinte na metade do tamanho, mesma escala e bem mais nítido
  const fino = (window.devicePixelRatio || 1) >= 1.5 && zz < tiles.maxZ && !!tiles.ranges[zz + 1];
  const tz = fino ? zz + 1 : zz, S = fino ? 128 : 256, R = fino ? 2 : 1;
  const fx = ((x * tiles.ax + tiles.bx) * 2 ** tz) / 256, fy = ((y * tiles.ay + tiles.by) * 2 ** tz) / 256;
  const [[x0, y0], [x1, y1]] = tiles.ranges[tz], tx = Math.floor(fx), ty = Math.floor(fy);
  const blocos: { i: number; j: number }[] = [];
  for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) { const i = tx + dx, j = ty + dy; if (i >= x0 && i <= x1 && j >= y0 && j <= y1) blocos.push({ i, j }); }
  const ZB = cx('grid h-9 w-9 place-items-center bg-black/60 text-white backdrop-blur-sm transition hover:bg-black/80 disabled:opacity-40', FOCUS);
  return (
    <figure className="relative m-0 aspect-[16/9] overflow-hidden rounded-2xl border border-white/10" style={{ background: tiles.ocean }} data-vista-local>
      <div className="absolute left-1/2 top-1/2 h-0 w-0" aria-hidden="true">
        {blocos.map(b => <img key={`${tz}-${b.i}-${b.j}`} src={tileUrl(tiles, tz, b.i, b.j)} alt="" draggable={false} className="absolute max-w-none select-none" style={{ left: (b.i - fx) * S, top: (b.j - fy) * S, width: S, height: S }} />)}
      </div>
      <span className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" style={{ '--c': cor } as CSSProperties}>
        <span className="vista-ping" /><IconeDoPin m={m} cor={cor} size={36} />
      </span>
      <span className="absolute right-2 top-2 flex flex-col overflow-hidden rounded-xl">
        <button className={ZB} onClick={() => setZ(zz + 1)} disabled={zz >= tiles.maxZ} aria-label="Aproximar a vista"><ZoomIn size={16} /></button>
        <button className={cx(ZB, 'border-t border-white/15')} onClick={() => setZ(zz - 1)} disabled={zz <= 3} aria-label="Afastar a vista"><ZoomOut size={16} /></button>
      </span>
      <figcaption className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent px-3 pb-2 pt-7 text-[11.5px] text-white/85">
        <b className="block text-[13px] text-white">Onde fica no mapa</b>Vista do mapa, não é foto do jogo · gtadb.org e colaboradores (CC BY 4.0)
      </figcaption>
    </figure>
  );
}
/** Foto do jogo e vista do mapa, em abas: com foto, abre na foto; sem foto, abre no mapa (e pede uma foto). */
function MidiaDoPin({ m, cor, tiles, onAmpliar, onReport }: { m: MapMarker; cor: string; tiles: TileSet | null; onAmpliar(i: number): void; onReport(): void }) {
  const tem = !!m.midia?.length, mapa = !!tiles && !m.pendente && !m.semLocal;
  const [aba, setAba] = useState<'foto' | 'mapa'>(tem || !mapa ? 'foto' : 'mapa');
  useEffect(() => setAba(tem || !mapa ? 'foto' : 'mapa'), [m.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const foto = tem ? <Galeria midia={m.midia!} titulo={m.title} cor={cor} onAmpliar={onAmpliar} /> : <SemFoto m={m} cor={cor} onReport={onReport} />;
  if (!mapa) return foto;
  const ABA = (on: boolean) => cx('inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-[13px] font-bold transition', FOCUS, on ? 'bg-[#F4F2FF] text-[#0B0B18]' : 'text-[#C4C2E0] hover:text-[#F4F2FF]');
  return (
    <div data-midia-pin>
      <div role="tablist" aria-label="Imagens do lugar" className="mb-2 inline-flex gap-1 rounded-xl bg-white/[.06] p-1">
        <button role="tab" aria-selected={aba === 'foto'} onClick={() => setAba('foto')} className={ABA(aba === 'foto')}><ImageIcon size={14} />{tem ? `Foto do jogo${m.midia!.length > 1 ? ` (${m.midia!.length})` : ''}` : 'Foto do jogo'}</button>
        <button role="tab" aria-selected={aba === 'mapa'} onClick={() => setAba('mapa')} className={ABA(aba === 'mapa')} data-aba-mapa><MapIcon size={14} />Onde fica no mapa</button>
      </div>
      {aba === 'foto' ? foto : <VistaDoLocal m={m} tiles={tiles!} cor={cor} />}
      {aba === 'mapa' && !tem && (
        <p className="m-0 mt-2 flex flex-wrap items-center gap-2 text-[13px] text-[#9A98BE]">Ainda sem foto real deste lugar.
          <button onClick={onReport} className={cx(SMALL_BTN, 'h-7')}><ImageOff size={13} className="text-[#FFB84D]" />Enviar uma foto</button>
        </p>
      )}
    </div>
  );
}

/** Passo a passo de um easter egg (easterEggsGuides): antes de ir, passos numerados, o que acontece e a referência. */
/* ---------- Guia de interação (easter eggs e eventos, 3.10): selos, passo a passo, desfecho e recompensa ---------- */
const fmtMoney = (n: number) => `$${BRL.format(n)}`;
const ICONE_TIPO: Record<TipoAtivacao, Icon> = { passivo: Eye, interacao: MousePointer2, 'horario-clima': Clock, etapas: ListOrdered, encontro: Shuffle, pistas: Search,
  rua: CarFront, garagem: Warehouse, escondido: Lock, container: Container, recompensa: Award, spawn: RefreshCw, encomenda: ClipboardList };
const COR_TIPO: Record<TipoAtivacao, string> = { passivo: '#4CC9F0', interacao: '#34D399', 'horario-clima': '#B15CFF', etapas: '#FF7B00', encontro: '#FF6FB5', pistas: '#FFB84D',
  rua: '#22D3EE', garagem: '#C77DFF', escondido: '#C77DFF', container: '#FF7B00', recompensa: '#FFD166', spawn: '#94A3B8', encomenda: '#7DD3FC' };
/** Subtítulo padronizado do pin ("Aparição Noturna - Gatilho de Horário/Clima"); vazio quando não há guia. */
export const subtituloDoPin = (m: MapMarker) => (m.guia ? subtituloDe(m.guia, m.subcategory) : '');
let cadeiasDe: [MapMarker[], Map<string, MapMarker[]>] | null = null;
/** Pontos da mesma série (cadeia) do guia, na ordem do mapa. */
export function membrosDaCadeia(id: string): MapMarker[] {
  if (!cadeiasDe || cadeiasDe[0] !== markersData) {
    const g = new Map<string, MapMarker[]>();
    markersData.forEach(x => { const c = x.guia?.cadeia?.id; if (c) g.set(c, [...(g.get(c) ?? []), x]); });
    cadeiasDe = [markersData, g];
  }
  return cadeiasDe[1].get(id) ?? [];
}
function Selo({ icon: I, cor, children, title, ...rest }: { icon: Icon; cor: string; children: ReactNode; title?: string } & HTMLAttributes<HTMLSpanElement>) {
  return (
    <span {...rest} title={title} className="inline-flex max-w-full items-center gap-1.5 rounded-full border px-2.5 py-1 text-[13px] font-semibold leading-tight text-[#F4F2FF]" style={{ borderColor: `${cor}66`, background: `${cor}1f` }}>
      <I size={14} className="shrink-0" style={{ color: cor }} /><span className="min-w-0">{children}</span>
    </span>
  );
}
function GuiaInteracaoView({ m, g, H4, onOpen, onIrVarios }: { m: MapMarker; g: GuiaInteracao; H4: string; onOpen?(id: string): void; onIrVarios?(ids: string[]): void }) {
  const tipo = TIPOS_ATIVACAO[g.tipoAtivacao], TI = ICONE_TIPO[g.tipoAtivacao], cor = COR_TIPO[g.tipoAtivacao], veiculo = ehVeiculo(m.subcategory);
  const p = g.prerequisitos, rr = g.recompensaOuReferencia ?? {};
  const serie = g.cadeia ? membrosDaCadeia(g.cadeia.id) : [];
  const outros = serie.filter(x => x.id !== m.id);
  const ligados = (g.ligados ?? []).filter(l => markersData.some(x => x.id === l.id));
  const temRecompensa = !!(rr.recompensa?.length || rr.dinheiro || rr.itens?.length);
  return (
    <div data-guia data-guia-tipo={g.tipoAtivacao}>
      <h4 className={H4}><ListOrdered size={16} />{veiculo ? 'Como conseguir' : m.subcategory === 'easter' ? 'Como desbloquear' : 'Como acontece'} · passo a passo</h4>
      <div className="mb-3 flex flex-wrap gap-1.5" data-selos>
        {g.raridade && <Selo icon={g.raridade.nivel === 'secreto' ? KeyRound : Gem} cor={COR_RARIDADE[g.raridade.nivel]} title={g.raridade.motivos.join(' · ')} data-selo="raridade">{g.raridade.nivel === 'secreto' ? 'Raro · escondido' : 'Raro · variante especial'}</Selo>}
        <Selo icon={TI} cor={cor} title={tipo.dica} data-selo="tipo">{rotuloTipo(g.tipoAtivacao, m.subcategory)}</Selo>
        {p.horario && <Selo icon={Clock} cor="#B15CFF" data-selo="horario">{p.horario}</Selo>}
        {p.clima && <Selo icon={CloudSun} cor="#4CC9F0" data-selo="clima">{p.clima}</Selo>}
        {p.missao && <Selo icon={Flag} cor="#FF2A85" data-selo="missao">{p.missao}</Selo>}
        {p.personagem && <Selo icon={User} cor="#00F0FF" data-selo="personagem">Só com {p.personagem}</Selo>}
        {rr.dinheiro ? <Selo icon={Coins} cor="#FFB84D" data-selo="dinheiro">Rende {fmtMoney(rr.dinheiro)}</Selo> : null}
        {rr.custo ? <Selo icon={HandCoins} cor="#FF7B00" data-selo="custo">Pedem até {fmtMoney(rr.custo)}</Selo> : null}
        {g.cadeia && serie.length > 1 && <Selo icon={Route} cor="#D49BFF" data-selo="cadeia">Série: {g.cadeia.nome}</Selo>}
      </div>
      {g.raridade && <p className="m-0 -mt-1.5 mb-3 text-[13px] leading-snug text-[#C4C2E0]" data-motivos><b style={{ color: COR_RARIDADE[g.raridade.nivel] }}>Por que é raro: </b>{g.raridade.motivos.join(' · ')}.</p>}
      {(p.itens?.length || p.outros?.length) ? (
        <div className="mb-3 rounded-xl border border-[#FFB84D]/35 bg-[#FFB84D]/[.07] px-3 py-2.5" data-antes>
          <p className="m-0 mb-1 text-[12px] font-bold uppercase tracking-[.08em] text-[#FFB84D]">Antes de ir</p>
          <ul className="m-0 grid gap-1 pl-4 text-[15px] leading-snug">
            {p.itens?.length ? <li><b>Leve:</b> {p.itens.map(x => x.replace(/^\S/, c => c.toLowerCase())).join(' · ')}</li> : null}
            {p.outros?.map(x => <li key={x}>{x}</li>)}
          </ul>
        </div>
      ) : null}
      <ol className="m-0 grid list-none gap-3 p-0" data-passos>
        {g.etapas.map((x, i) => (
          <li key={i} className="grid grid-cols-[30px_1fr] items-start gap-3">
            <span className="ff-display grid h-[30px] w-[30px] place-items-center rounded-full border border-[#FF2A85]/45 bg-[#FF2A85]/15 text-base text-[#FF2A85]">{i + 1}</span>
            <span className="pt-1 leading-snug">{x}</span>
          </li>
        ))}
      </ol>
      {rr.desfecho?.length ? (
        <div className="m-0 mt-3 rounded-xl border border-[#00F0FF]/35 bg-[#00F0FF]/[.07] px-3 py-2.5 text-[15px] leading-snug" data-desfecho>
          <b className="text-[#00F0FF]">{m.subcategory === 'evento' ? 'Desfecho: ' : 'O que acontece: '}</b>{rr.desfecho.join(' ')}
        </div>
      ) : null}
      {temRecompensa && (
        <div className="mt-3 rounded-xl border border-[#FFB84D]/40 bg-[#FFB84D]/[.08] px-3 py-2.5 text-[15px] leading-snug" data-recompensa>
          <p className="m-0 mb-1 flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[.08em] text-[#FFB84D]"><Gift size={14} />Recompensa</p>
          {rr.recompensa?.map(x => <p key={x} className="m-0">{x}</p>)}
          {rr.dinheiro && !rr.recompensa?.some(x => x.includes('$')) ? <p className="m-0">Até {fmtMoney(rr.dinheiro)}, segundo a fonte.</p> : null}
          {rr.itens?.length ? (
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {rr.itens.map(x => { const l = ligados.find(y => y.titulo === x); return l && onOpen
                ? <button key={x} onClick={() => onOpen(l.id)} className={cx(SMALL_BTN, 'h-auto min-h-8 py-1 text-left')} data-ligado={l.id}><Award size={13} />{x}<ChevronRight size={13} /></button>
                : <span key={x} className="inline-flex items-center gap-1.5 text-[14px]"><Award size={13} className="text-[#FFB84D]" />{x}</span>; })}
            </div>
          ) : null}
        </div>
      )}
      {rr.referencia && (
        <div className="mt-3 text-[14px] leading-snug text-[#C4C2E0]" data-referencia>
          <p className="m-0"><b className="text-[#F4F2FF]">Referência: </b>{rr.referencia}
            {rr.confirmada === false && <span className="ml-1.5 inline-block rounded-full border border-[#B15CFF]/50 bg-[#B15CFF]/10 px-2 py-0.5 align-middle text-[12px] font-semibold text-[#D49BFF]">teoria, não confirmada</span>}
          </p>
          {rr.explicacao && <p className="m-0 mt-1 text-[13px] text-[#9A98BE]">{rr.explicacao}</p>}
        </div>
      )}
      {rr.relatos?.length ? (
        <div className="mt-3 text-[14px] leading-snug text-[#C4C2E0]" data-relatos>
          <p className="m-0 mb-0.5 flex items-center gap-1.5 text-[12px] font-bold uppercase tracking-[.08em] text-[#9A98BE]"><Users size={13} />Relatos de jogadores (não confirmados)</p>
          {rr.relatos.map(x => <p key={x} className="m-0">{x}</p>)}
        </div>
      ) : null}
      {g.dicas?.length ? <ul className="m-0 mt-3 grid gap-1 pl-4 text-[14px] leading-snug text-[#C4C2E0]">{g.dicas.map(x => <li key={x}><b className="text-[#F4F2FF]">Dica: </b>{x}</li>)}</ul> : null}
      {g.alertas?.length ? <div className="mt-3 grid gap-1.5" data-alertas>{g.alertas.map(x => <p key={x} className="m-0 flex gap-2 rounded-xl border border-[#FF7B00]/40 bg-[#FF7B00]/[.08] px-3 py-2 text-[14px] leading-snug"><TriangleAlert size={16} className="mt-0.5 shrink-0 text-[#FF7B00]" />{x}</p>)}</div> : null}
      {g.cadeia && outros.length > 0 && (
        <div className="mt-3 rounded-xl border border-[#D49BFF]/35 bg-[#B15CFF]/[.07] px-3 py-2.5" data-cadeia>
          <p className="m-0 flex flex-wrap items-center gap-2 text-[14px]"><Route size={15} className="text-[#D49BFF]" /><span className="min-w-0 flex-1">Faz parte de <b>{g.cadeia.nome}</b> · {serie.length} pontos</span>
            {onIrVarios && <button onClick={() => onIrVarios(serie.map(x => x.id))} className={cx(SMALL_BTN, 'h-7')}><MapPin size={13} />Ver a série</button>}
          </p>
          {onOpen && (
            <ul className="m-0 mt-1.5 grid list-none gap-0.5 p-0">
              {outros.slice(0, 6).map(x => (
                <li key={x.id}><button onClick={() => onOpen(x.id)} className={cx('flex w-full items-center gap-2 rounded-lg px-1.5 py-1 text-left text-[14px] transition hover:bg-white/5', FOCUS)}>
                  <IconeDoPin m={x} cor={CATEGORY[x.category].color} size={22} /><span className="min-w-0 flex-1 truncate">{x.title}</span><ChevronRight size={14} className="shrink-0 text-[#9A98BE]" />
                </button></li>
              ))}
              {outros.length > 6 && <li className="px-1.5 text-[13px] text-[#9A98BE]">e mais {outros.length - 6}…</li>}
            </ul>
          )}
        </div>
      )}
      {(() => {
        const outrosLig = ligados.filter(l => !(rr.itens ?? []).includes(l.titulo));
        if (!outrosLig.length || !onOpen) return null;
        return (
          <div className="mt-3 rounded-xl border border-white/10 bg-white/[.03] px-3 py-2.5" data-ligados>
            <p className="m-0 flex flex-wrap items-center gap-2 text-[14px]"><LinkIcon size={15} className="text-[#7FE3F7]" /><span className="min-w-0 flex-1"><b>Pontos ligados</b> · {outrosLig.length}</span>
              {onIrVarios && <button onClick={() => onIrVarios([m.id, ...outrosLig.map(l => l.id)])} className={cx(SMALL_BTN, 'h-7')}><MapPin size={13} />Ver no mapa</button>}
            </p>
            <ul className="m-0 mt-1.5 grid list-none gap-0.5 p-0">
              {outrosLig.slice(0, 8).map(l => { const x = markersData.find(y => y.id === l.id)!; return (
                <li key={l.id}><button onClick={() => onOpen(l.id)} className={cx('flex w-full items-center gap-2 rounded-lg px-1.5 py-1 text-left text-[14px] transition hover:bg-white/5', FOCUS)}>
                  <IconeDoPin m={x} cor={CATEGORY[x.category].color} size={22} /><span className="min-w-0 flex-1 truncate">{l.titulo}</span><ChevronRight size={14} className="shrink-0 text-[#9A98BE]" />
                </button></li>); })}
              {outrosLig.length > 8 && <li className="px-1.5 text-[13px] text-[#9A98BE]">e mais {outrosLig.length - 8}…</li>}
            </ul>
          </div>
        );
      })()}
      {g.faltaSaber?.length ? <p className="m-0 mt-3 flex items-start gap-1.5 text-[13px] leading-snug text-[#9A98BE]" data-falta-saber><CircleHelp size={14} className="mt-0.5 shrink-0" />A fonte ainda não diz: {g.faltaSaber.join(' · ')}.</p> : null}
      <p className="m-0 mt-2 text-[12px] leading-snug text-[#7E7CA3]">{g.curado ? 'Passo a passo revisado à mão a partir das fontes abertas.' : 'Passo a passo montado frase a frase a partir do texto da fonte, sem inventar o que ela não diz.'}</p>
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
  // roubo sempre diz quanto rende e a segurança (o que não se sabe aparece como "a confirmar")
  const obrigatorios = m.category === 'roubos' && m.subcategory !== 'receptador' ? ['ganho', 'nivel'] : [];
  const campos = fichaCampos(m.category).filter(c => c.destaque && (temValor(ficha[c.id]) || obrigatorios.includes(c.id)))
    .sort((a, b) => Number(obrigatorios.includes(b.id)) - Number(obrigatorios.includes(a.id)));
  const listas = campos.filter(c => c.tipo === 'lista' && Array.isArray(ficha[c.id])), itens = campos.filter(c => !listas.includes(c)).slice(0, 4);
  if (!itens.length && !listas.length) return null;
  return (
    <>
    {listas.map(c => (
      <div key={c.id} className="mt-3" data-ficha-lista={c.id}>
        <small className="mb-1.5 block text-[12px] font-bold uppercase tracking-[.08em] text-[#B7A8D6]">{c.label}</small>
        <div className="flex flex-wrap gap-1.5">
          {(ficha[c.id] as string[]).map(x => <span key={x} className="rounded-full border border-[#272B4D] bg-white/[.05] px-3 py-1 text-sm font-semibold first-letter:uppercase">{x}</span>)}
        </div>
      </div>
    ))}
    {itens.length > 0 && <div className={cx('mt-3 grid gap-1.5', itens.length === 1 ? 'grid-cols-1' : itens.length === 3 ? 'grid-cols-3' : 'grid-cols-2')}>
      {itens.map(c => {
        const v = ficha[c.id];
        if (!temValor(v)) return (
          <div key={c.id} className="min-w-0 rounded-xl border border-dashed border-white/15 px-3 py-2" data-a-confirmar={c.id}>
            <small className="block truncate text-[12px] leading-tight text-[#C4C2E0]">{c.label}</small>
            <span className="mt-0.5 block truncate text-[15px] font-semibold text-[#9A98BE]">a confirmar</span>
          </div>
        );
        const txt = fichaTexto(c, v!), cor = typeof v === 'string' ? tomDe(c, v) : undefined;
        return (
          <div key={c.id} className="min-w-0 rounded-xl border border-[#272B4D] bg-white/[.04] px-3 py-2">
            <small className="block truncate text-[12px] leading-tight text-[#C4C2E0]">{c.label}</small>
            <span className="mt-0.5 flex items-center gap-1.5 truncate text-[17px] font-bold tabular-nums" style={cor ? { color: cor } : undefined} title={txt}>
              {cor && <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: cor }} />}{txt}
            </span>
          </div>
        );
      })}
    </div>}
    </>
  );
}

/** Valor de um campo, já formatado para o painel. */
function FichaValorView({ c, v }: { c: FichaCampo; v: FichaValor }) {
  if (typeof v === 'boolean')
    return <span className={cx('inline-flex items-center gap-1 font-semibold', v ? 'text-[#00F0FF]' : 'text-[#C4C2E0]')}>{v ? <CircleCheck size={15} /> : <CircleX size={15} />}{v ? 'Sim' : 'Não'}</span>;
  if (Array.isArray(v) && c.tipo === 'lista')
    return <ul className="m-0 mt-1 grid list-none gap-1 p-0">{v.map((x, k) => <li key={k} className="flex gap-2"><span className="mt-[9px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#FF2A85]" />{x}</li>)}</ul>;
  if (Array.isArray(v))
    return <span className="flex flex-wrap justify-end gap-1">{v.map(x => { const cor = tomDe(c, x); return <span key={x} className="rounded-full border px-2 py-0.5 text-[13px] font-semibold" style={{ color: cor ?? '#F4F2FF', borderColor: (cor ?? '#F4F2FF') + '55', background: (cor ?? '#F4F2FF') + '14' }}>{x}</span>; })}</span>;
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
              <div className="grid gap-2 rounded-xl border border-[#272B4D] bg-white/[.03] px-3 py-3">
                {barras.map(c => {
                  const v = ficha[c.id] as number, max = c.max ?? 10, w = clamp(v / max, 0, 1) * 100;
                  return (
                    <div key={c.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1">
                      <span className="text-[14px] text-[#C4C2E0]">{c.label}</span>
                      <b className="text-[15px] tabular-nums">{DEC1.format(v)}<span className="text-[12px] font-normal text-[#9A98BE]">/{max}</span></b>
                      <span className="col-span-2 h-2 overflow-hidden rounded-full bg-white/10" role="meter" aria-valuemin={0} aria-valuemax={max} aria-valuenow={v} aria-label={c.label}>
                        <span className="block h-full rounded-full sunset-bg" style={{ width: `${w}%` }} />
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
            {outros.length > 0 && (
              <dl className={cx('m-0 overflow-hidden rounded-xl border border-[#272B4D] bg-white/[.03]', barras.length > 0 && 'mt-2')}>
                {outros.map((c, k) => {
                  const v = ficha[c.id]!, bloco = c.tipo === 'lista' || (typeof v === 'string' && !c.opcoes && v.length > 26);
                  return (
                    <div key={c.id} className={cx('px-3 py-2.5', k > 0 && 'border-t border-[#272B4D]', bloco ? 'block' : 'flex items-center justify-between gap-3')}>
                      <dt className="shrink-0 text-[14px] text-[#C4C2E0]">{c.label}</dt>
                      <dd className={cx('m-0 min-w-0', bloco ? 'mt-0.5' : 'text-right')}><FichaValorView c={c} v={v} /></dd>
                    </div>
                  );
                })}
              </dl>
            )}
          </section>
        );
      })}
      <div className="mt-4 rounded-xl border border-dashed border-[#272B4D] px-3 py-2.5">
        <div className="flex items-center justify-between gap-3 text-[13px]">
          <span className="text-[#C4C2E0]">Ficha: <b className="text-[#F4F2FF] tabular-nums">{feitos.length}</b> de {todos.length} campos</span>
          {faltam.length > 0 && (
            <button onClick={() => setVerFaltam(v => !v)} aria-expanded={verFaltam} className={cx('inline-flex items-center gap-1 font-semibold text-[#4CC9F0] hover:text-[#F4F2FF]', FOCUS)}>
              {verFaltam ? 'Esconder' : 'O que falta'}<ChevronDown size={14} className={cx('transition', verFaltam && 'rotate-180')} />
            </button>
          )}
        </div>
        <span className="mt-1.5 block h-1.5 overflow-hidden rounded-full bg-white/10"><span className="block h-full rounded-full bg-[#00F0FF]" style={{ width: `${pct}%` }} /></span>
        {verFaltam && (
          <div className="mt-2.5">
            <p className="m-0 flex flex-wrap gap-1">{faltam.map(c => <span key={c.id} className="rounded-full border border-[#272B4D] px-2 py-0.5 text-[12px] text-[#C4C2E0]">{c.label}</span>)}</p>
            <button onClick={onReport} className={cx('mt-2.5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#FFB84D] underline underline-offset-4 hover:text-[#F4F2FF]', FOCUS)}>
              <ClipboardPen size={14} />Sabe algum desses dados? Envie para a gente
            </button>
          </div>
        )}
      </div>
    </>
  );
}
const dataBR = (iso: string) => { const [y, mo, d] = iso.split('-'); return `${d}/${mo}/${y}`; };

/* Catálogo ↔ mapa: na ficha do catálogo, onde achar o veículo; no pin, o atalho para a ficha (com a foto). */
function VeiculoNoMapa({ m, H4, onOpen, onIr, onIrVarios }: { m: MapMarker; H4: string; onOpen?: (id: string) => void; onIr?: (id: string) => void; onIrVarios?: (ids: string[]) => void }) {
  if (m.semLocal) {
    const ps = pinsDoVeiculo(m.id), op = ps.length ? null : ondeProcurar(m), lista = ps.length ? ps : op?.pins ?? [];
    return (
      <>
        <h4 className={H4}><MapPin size={16} />Onde achar no mapa</h4>
        {ps.length === 0 && !op ? <p className="m-0 text-sm text-[#9A98BE]">Carro de trânsito: aparece andando pelas ruas, sem lugar fixo. Nenhuma base aberta marca um ponto certo para ele ainda.</p> : (
          <ul className="m-0 grid list-none gap-1.5 p-0">
            {ps.length === 0 && op && <li className="px-1 text-[13px] text-[#C4C2E0]">{op.texto}. Não é um ponto exato do veículo.</li>}
            {lista.length > 1 && onIrVarios && (
              <li><button onClick={() => onIrVarios(lista.map(p => p.id))} data-ver-todos className={cx(PRIMARY, 'h-11 w-full')}><MapPin size={17} />Ver os {lista.length} lugares no mapa</button></li>
            )}
            {lista.slice(0, 12).map(p => { const S = SUB[p.subcategory]; return (
              <li key={p.id}>
                <button onClick={() => (onIr ?? onOpen)?.(p.id)} data-ir-ponto className={cx('grid w-full grid-cols-[28px_minmax(0,1fr)_auto] items-center gap-2.5 rounded-xl border border-[#272B4D] bg-white/[.03] px-2.5 py-2 text-left hover:border-[#22D3EE]/60', FOCUS)}>
                  <span className="grid h-7 w-7 place-items-center rounded-lg bg-[#22D3EE]/10 text-[#22D3EE]"><S.icon size={15} /></span>
                  <span className="min-w-0"><span className="block truncate text-[14px] font-semibold">{p.title}</span>
                    <span className="block truncate text-[12px] text-[#9A98BE]">{S.label} · {ondeFica(p)}</span></span>
                  <ChevronRight size={16} className="text-[#9A98BE]" />
                </button>
              </li>); })}
            {lista.length > 12 && <li className="px-1 text-[13px] text-[#9A98BE]">e mais {lista.length - 12} locais no mapa</li>}
          </ul>
        )}
      </>
    );
  }
  const v = veiculoDoPin(m.id);
  if (!v) return null;
  const foto = v.midia?.[0];
  return (
    <button onClick={() => onOpen?.(v.id)} className={cx('mt-3 grid w-full grid-cols-[64px_minmax(0,1fr)_auto] items-center gap-3 rounded-xl border border-[#22D3EE]/40 bg-[#22D3EE]/[.06] p-2 text-left hover:border-[#22D3EE]', FOCUS)}>
      <span className="grid h-10 w-16 place-items-center overflow-hidden rounded-lg bg-[#22D3EE]/10 text-[#22D3EE]">{foto ? <Foto m={foto} alt="" className="h-full w-full object-cover" /> : <Car size={18} />}</span>
      <span className="min-w-0"><small className="block text-[12px] text-[#9A98BE]">Ficha no catálogo</small><span className="block truncate text-[15px] font-semibold">{v.title}</span>
        {v.ficha?.classe ? <span className="block truncate text-[12px] text-[#C4C2E0]">{String(v.ficha.classe)}</span> : null}</span>
      <ChevronRight size={18} className="text-[#22D3EE]" />
    </button>
  );
}

/* ---------- 7.6 Drawer de detalhes do pin ---------- */
interface DrawerProps {
  marker: MapMarker | null; done: boolean; note: string; isMobile: boolean;
  /** Onde a ficha começa no computador (logo abaixo da barra do topo). */
  topo: number;
  /** Blocos do mapa detalhado (para a vista do local); null se não carregaram. */
  tiles: TileSet | null;
  onToggleDone(): void; onClose(): void; onCenter(): void; onNote(text: string): void; onReport(): void; onCopyLink?: () => void;
  onOpen?: (id: string) => void;
  /** Rota até aqui: traça a linha de onde você está (ou do centro do mapa) até este ponto. */
  onRotaAte?: () => void;
  /** Ir direto ao ponto (fecha a ficha e destaca o pin no mapa). */
  onIrNoMapa?: (id: string) => void; onIrNoMapaVarios?: (ids: string[]) => void;
  /** O que falta perto deste ponto e o próximo da mesma camada. */
  perto?: PertoDaqui;
  /** Missão escondida pelo modo sem spoiler: botão para ver o nome mesmo assim. */
  onRevelar?: () => void;
  editor?: { onEdit(): void; onMove?: () => void; onDelete(): void };
}
function PinDrawer({ marker, done, note, isMobile, topo, tiles, onToggleDone, onClose, onCenter, onNote, onReport, onCopyLink, onOpen, onRotaAte, onIrNoMapa, onIrNoMapaVarios, perto, onRevelar, editor }: DrawerProps) {
  const [armedDel, setArmedDel] = useState(false);
  const [foto, setFoto] = useState<number | null>(null);
  // celular: a ficha abre baixa (nome + botões, com o mapa à vista) e sobe arrastando ou tocando no nome
  const [folha, setFolha] = useState<'baixo' | 'alto'>('baixo');
  const arrasto = useRef<{ y: number; t: number } | null>(null), arrastou = useRef(false);
  useEffect(() => { setArmedDel(false); setFoto(null); setFolha('baixo'); }, [marker?.id]);
  const baixa = isMobile && folha === 'baixo';
  const pegaArrasto = {
    onPointerDown: (e: RPointerEvent<HTMLElement>) => { arrasto.current = { y: e.clientY, t: Date.now() }; try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* sem captura */ } },
    onPointerUp: (e: RPointerEvent<HTMLElement>) => {
      const a = arrasto.current; arrasto.current = null;
      if (!a) return;
      const dy = e.clientY - a.y;
      arrastou.current = Math.abs(dy) > 12; // depois de arrastar, o "clique" que vem junto não conta
      if (dy < -24) setFolha('alto');
      else if (dy > 40) { if (folha === 'alto') setFolha('baixo'); else onClose(); }
    },
  };
  const toque = (f: () => void) => () => { if (arrastou.current) { arrastou.current = false; return; } f(); };
  const last = useRef<MapMarker | null>(null);
  if (marker) last.current = marker;
  const m = marker ?? last.current;
  const open = !!marker;
  const doneBtn = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (marker) doneBtn.current?.focus({ preventScroll: true }); }, [marker?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const cat = m ? CATEGORY[m.category] : null;
  const req = m?.requirements;
  const H4 = 'ff-display m-0 mb-2.5 mt-6 flex items-center gap-2 text-[16px] uppercase tracking-[.06em] text-[#00F0FF]';
  const rolagem = useRef<HTMLDivElement>(null);
  useEffect(() => { rolagem.current?.scrollTo({ top: 0 }); }, [marker?.id]);
  const guia = m?.guia;
  const subtitulo = m ? subtituloDoPin(m) : '';
  const temPassos = !!guia || !!m?.howToSteps.length;
  const secoes: [string, string][] = [['resumo', 'Resumo'], ...(temPassos ? [['passos', guia ? 'Passo a passo' : 'Como fazer'] as [string, string]] : []), ['ficha', 'Ficha'], ['requisitos', 'Requisitos'], ['notas', 'Notas']];
  const navSecoes = useRolagemHorizontal<HTMLElement>();
  const irPara = (id: string) => rolagem.current?.querySelector(`[data-secao="${id}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  return (
    <section aria-labelledby="pin-title" aria-hidden={!open} inert={!open}
      className={cx('vidro absolute z-[48] flex flex-col overflow-hidden rounded-[22px] transition-transform duration-300 ease-out',
        isMobile ? cx('inset-x-2 bottom-2', folha === 'alto' ? 'max-h-[88%]' : 'max-h-[60%]') : 'bottom-3 right-3 w-[480px]',
        open ? 'translate-x-0 translate-y-0' : isMobile ? 'translate-y-[calc(100%_+_16px)]' : 'translate-x-[calc(100%_+_24px)]')}
      style={{ ...(cat ? { backgroundImage: `linear-gradient(160deg, ${cat.color}2e, transparent 34%)` } : {}), ...(isMobile ? {} : { top: topo }) }}
      data-folha={isMobile ? folha : undefined}>
      {m && cat && req && (
        <>
          {isMobile && (
            <button type="button" {...pegaArrasto} onClick={toque(() => setFolha(f => (f === 'alto' ? 'baixo' : 'alto')))} data-alca
              aria-label={folha === 'alto' ? 'Baixar a ficha e ver o mapa' : 'Abrir a ficha inteira'} aria-expanded={folha === 'alto'}
              className={cx('flex w-full shrink-0 touch-none justify-center pb-1 pt-2', FOCUS)}>
              <span className="h-1.5 w-11 rounded-full bg-white/30" />
            </button>
          )}
          {baixa ? (
            <div className="flex items-center gap-2 px-3 pb-1">
              <button type="button" {...pegaArrasto} onClick={toque(() => setFolha('alto'))} data-abrir-ficha className={cx('flex min-w-0 flex-1 touch-none items-center gap-2.5 rounded-xl px-1 py-1 text-left', FOCUS)}>
                <IconeDoPin m={m} cor={cat.color} size={34} />
                <span className="min-w-0 flex-1">
                  <b className="block truncate text-[16px] leading-tight">{m.title}</b>
                  <small className="block truncate text-[12.5px] text-[#9A98BE]">{SUB[m.subcategory].label}{!m.pendente && !m.semLocal ? ` · ${ondeFica(m)}` : ''}</small>
                </span>
                <ChevronUp size={18} className="shrink-0 text-[#9A98BE]" />
              </button>
              <button className={ICON_BTN} onClick={onClose} aria-label="Fechar detalhes"><X size={18} /></button>
            </div>
          ) : (
          <div className={cx('flex items-start justify-between gap-3 px-4', isMobile ? 'pt-1' : 'pt-4')}>
            <div className="flex flex-wrap gap-1.5 pt-1.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[13px] font-semibold" style={{ color: cat.color, borderColor: `${cat.color}88`, background: `${cat.color}1f` }}>
                <cat.icon size={14} />{cat.label}
              </span>
              {m.semLocal ? (
                <>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#4CC9F0]/50 bg-[#4CC9F0]/10 px-2.5 py-1 text-[13px] font-semibold text-[#4CC9F0]">
                    <ListTree size={14} />{String(m.ficha?.classe ?? 'Catálogo')}
                  </span>
                  {m.estreia && <span className={cx('rounded-full border px-2.5 py-1 text-[13px] font-semibold', m.estreia === 'novo' ? 'border-[#FF2A85]/45 bg-[#FF2A85]/10 text-[#FF7AB8]' : 'border-[#272B4D] text-[#C4C2E0]')}>{m.estreia === 'novo' ? 'Novo no GTA VI' : 'Volta da série'}</span>}
                </>
              ) : m.pendente ? (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FFB84D]/50 bg-[#FFB84D]/10 px-2.5 py-1 text-[13px] font-semibold text-[#FFB84D]">
                  <MapPin size={14} />Sem local no mapa ainda
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#4CC9F0]/50 bg-[#4CC9F0]/10 px-2.5 py-1 text-[13px] font-semibold text-[#4CC9F0]">
                  <MapPin size={14} />{ondeFica(m)}
                </span>
              )}
              {m.chapter !== undefined && <span className="rounded-full border border-[#FF2A85]/45 bg-[#FF2A85]/10 px-2.5 py-1 text-[13px] font-semibold text-[#FF7AB8]">{CHAPTER_LABEL[m.chapter] ?? `Cap. ${m.chapter}`}</span>}
              {m.collection && <span className="rounded-full border border-[#B15CFF]/45 bg-[#B15CFF]/10 px-2.5 py-1 text-[13px] font-semibold text-[#D49BFF]">{m.collection}</span>}
              {m.status === 'exemplo' && <span className="rounded-full border border-[#FFB84D]/45 px-2.5 py-1 text-[13px] font-semibold text-[#FFB84D]">Dado de exemplo</span>}
              {m.status === 'verificado' && <span className="rounded-full border border-[#00F0FF]/45 px-2.5 py-1 text-[13px] font-semibold text-[#00F0FF]">✓ Verificado</span>}
            </div>
            <span className="flex shrink-0 gap-1.5">
              {onCopyLink && <button className={ICON_BTN} onClick={onCopyLink} aria-label="Copiar link deste ponto" title="Copiar link deste ponto"><LinkIcon size={17} /></button>}
              <button className={ICON_BTN} onClick={onClose} aria-label="Fechar detalhes"><X size={18} /></button>
            </span>
          </div>
          )}
          <div ref={rolagem} className={cx('thin-scroll flex-1 overflow-y-auto px-4 pb-5 pt-3', baixa && 'hidden')}>
            {editor && (
              <div className="mb-3 flex flex-wrap items-center gap-1.5 rounded-xl border border-dashed border-[#00F0FF]/45 bg-[#00F0FF]/[.06] p-2">
                <span className="mr-1 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#00F0FF]"><PencilLine size={14} />Editor</span>
                <button onClick={editor.onEdit} className={SMALL_BTN}><Pencil size={13} />Editar</button>
                {editor.onMove && <button onClick={editor.onMove} className={SMALL_BTN}><Move size={13} />Mover</button>}
                <button onClick={() => { if (!armedDel) { setArmedDel(true); return; } setArmedDel(false); editor.onDelete(); }}
                  className={cx(SMALL_BTN, armedDel && 'border-[#FF2A85] bg-[#FF2A85] text-white hover:bg-[#FF2A85]')}><Trash2 size={13} />{armedDel ? 'Confirmar exclusão' : 'Excluir'}</button>
              </div>
            )}
            {onRevelar && (
              <p className="m-0 mb-3 flex flex-wrap items-center gap-2 rounded-xl border border-[#FF2A85]/40 bg-[#FF2A85]/[.08] px-3 py-2 text-sm text-[#C4C2E0]" data-spoiler-ficha>
                <EyeOff size={16} className="shrink-0 text-[#FF7AB8]" /><span className="min-w-0 flex-1">Nome escondido pelo modo sem spoiler.</span>
                <button onClick={onRevelar} className={SMALL_BTN}>Mostrar mesmo assim</button>
              </p>
            )}
            <MidiaDoPin m={m} cor={cat.color} tiles={tiles} onAmpliar={setFoto} onReport={onReport} />
            <h3 id="pin-title" className="ff-display m-0 mt-4 text-[34px] uppercase leading-[1.02] [text-wrap:balance]">{m.title}</h3>
            {guia && subtitulo && (
              <p className="m-0 mt-1.5 inline-flex max-w-full items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[13px] font-semibold text-[#F4F2FF]" style={{ borderColor: `${COR_TIPO[guia.tipoAtivacao]}66`, background: `${COR_TIPO[guia.tipoAtivacao]}1a` }} data-subtitulo>
                {(() => { const I = ICONE_TIPO[guia.tipoAtivacao]; return <I size={13} className="shrink-0" style={{ color: COR_TIPO[guia.tipoAtivacao] }} />; })()}<span className="min-w-0">({subtitulo})</span>
              </p>
            )}
            {m.tituloOriginal && <p className="m-0 mt-1 text-[13px] text-[#9A98BE]" lang="en">Na fonte: {m.tituloOriginal}</p>}
            <p className="m-0 mt-2 flex items-center gap-2 text-sm text-[#C4C2E0]">
              <IconeDoPin m={m} cor={cat.color} size={26} />
              <span className="min-w-0">{m.semLocal ? 'Catálogo de veículos · sem local fixo no mapa' : m.pendente ? `${SUB[m.subcategory].label} · posição ainda desconhecida` : <>{SUB[m.subcategory].label} · <span className="whitespace-nowrap tabular-nums">[{m.coordinates[0]}, {m.coordinates[1]}]</span></>}</span>
            </p>

            <nav ref={navSecoes.ref} aria-label="Partes da ficha" className="faixa sem-barra sticky -top-3 z-10 -mx-4 mt-3 flex gap-1.5 overflow-x-auto border-b border-white/10 bg-[rgba(13,15,32,.94)] px-4 py-2" data-secoes>
              {secoes.map(([id, label]) => (
                <button key={id} onClick={() => irPara(id)} className={cx('h-8 shrink-0 rounded-full border border-white/10 px-3 text-[13px] font-semibold text-[#C4C2E0] transition hover:border-white/25 hover:text-[#F4F2FF]', FOCUS)}>{label}</button>
              ))}
            </nav>

            <div data-secao="resumo" className="scroll-mt-14">
              {!m.pendente && !m.semLocal && mesmoItem(m).length > 1 && (
                <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-[#B15CFF]/40 bg-[#B15CFF]/[.08] px-3 py-2.5 text-sm" data-mesmo-item>
                  <span className="min-w-0 flex-1">Este mesmo título aparece em <b>{mesmoItem(m).length} lugares</b> do mapa.</span>
                  {onIrNoMapaVarios && <button onClick={() => onIrNoMapaVarios(mesmoItem(m))} className={SMALL_BTN}><MapPin size={13} />Ver os {mesmoItem(m).length}</button>}
                </div>
              )}
              <FichaDestaques m={m} />
              {m.description && <p className="m-0 mt-3 text-base leading-relaxed">{m.description}</p>}
              {m.description.includes(MARCA_INGLES) && <TraduzirTexto key={m.id} texto={m.description} />}
              <VeiculoNoMapa m={m} H4={H4} onOpen={onOpen} onIr={onIrNoMapa} onIrVarios={onIrNoMapaVarios} />
              {perto && perto.perto.length > 0 && onOpen && (
                <div data-perto-daqui>
                  <h4 className={H4}><Radar size={16} />Aproveite: falta perto daqui</h4>
                  <ul className="m-0 grid list-none gap-0.5 p-0">
                    {perto.perto.map(x => (
                      <li key={x.id}>
                        <button onClick={() => onOpen(x.id)} className={cx('flex w-full items-center gap-3 rounded-xl px-2 py-1.5 text-left transition hover:bg-white/5', FOCUS)}>
                          <IconeDoPin m={x} cor={CATEGORY[x.category].color} size={26} />
                          <span className="min-w-0 flex-1"><b className="block truncate text-[15px] font-semibold">{x.title}</b><small className="block truncate text-[13px] text-[#9A98BE]">{SUB[x.subcategory].label}</small></span>
                          <ChevronRight size={16} className="shrink-0 text-[#9A98BE]" />
                        </button>
                      </li>
                    ))}
                  </ul>
                  <p className="m-0 mt-1.5 flex flex-wrap items-center gap-2 text-[13px] text-[#9A98BE]">
                    {perto.total > perto.perto.length ? `Os ${perto.perto.length} mais perto de ${perto.total} que faltam em volta.` : 'Tudo o que falta em volta deste ponto.'}
                    {onIrNoMapaVarios && <button onClick={() => onIrNoMapaVarios([m.id, ...perto.perto.map(x => x.id)])} className={cx(SMALL_BTN, 'h-7')}><MapPin size={13} />Ver no mapa</button>}
                  </p>
                </div>
              )}
            </div>

            {temPassos && (
              <div data-secao="passos" className="scroll-mt-14">
                {guia ? <GuiaInteracaoView m={m} g={guia} H4={H4} onOpen={onOpen} onIrVarios={onIrNoMapaVarios} /> : (
                  <>
                    <h4 className={H4}><ListOrdered size={16} />Guia passo a passo · {cat.guide}</h4>
                    <ol className="m-0 grid list-none gap-3 p-0" data-passos>
                      {m.howToSteps.map((x, i) => (
                        <li key={i} className="grid grid-cols-[30px_1fr] items-start gap-3">
                          <span className="ff-display grid h-[30px] w-[30px] place-items-center rounded-full border border-[#FF2A85]/45 bg-[#FF2A85]/15 text-base text-[#FF2A85]">{i + 1}</span>
                          <span className="pt-1">{x}</span>
                        </li>
                      ))}
                    </ol>
                  </>
                )}
              </div>
            )}

            <div data-secao="ficha" className="scroll-mt-14"><FichaView m={m} H4={H4} onReport={onReport} /></div>

            <div data-secao="requisitos" className="scroll-mt-14">
              <h4 className={H4}>Requisitos</h4>
              <div className="grid gap-1.5">
                {[
                  { icon: User, k: 'Personagem', v: CHARACTER_LABEL[req.character] },
                  { icon: Clock, k: 'Horário no jogo', v: req.timeWindow ? `${req.timeWindow.from} – ${req.timeWindow.to}` : guia ? (guia.prerequisitos.horario ?? 'A fonte não diz') : 'Qualquer horário' },
                  { icon: CloudSun, k: 'Clima', v: req.weather?.length ? req.weather.map(w => WEATHER_LABEL[w]).join(' ou ') : guia ? (guia.prerequisitos.clima ?? 'A fonte não diz') : 'Qualquer clima' },
                  ...(guia?.prerequisitos.missao ? [{ icon: Flag, k: 'Progresso na história', v: guia.prerequisitos.missao }] : []),
                  ...(req.prerequisite ? [{ icon: Lock, k: 'Pré-requisito', v: req.prerequisite }] : []),
                  ...(req.notes ? [{ icon: Info, k: 'Observação', v: req.notes }] : []),
                ].map(({ icon: RIcon, k, v }) => (
                  <div key={k} className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[.03] px-3 py-2.5">
                    <RIcon size={18} className="shrink-0 text-[#4CC9F0]" />
                    <span><small className="block text-[13px] leading-tight text-[#C4C2E0]">{k}</small>{v}</span>
                  </div>
                ))}
              </div>
            </div>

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
              <p className="m-0 mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-[#9A98BE]">
                {m.fonte && <span className="inline-flex items-center gap-1.5"><BookMarked size={14} />Fonte: {m.fonte}</span>}
                {m.fonteUrl && <a href={m.fonteUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 underline decoration-dotted hover:text-[#F4F2FF]"><ExternalLink size={14} />Ver na fonte</a>}
                {m.atualizadoEm && <span className="inline-flex items-center gap-1.5"><Calendar size={14} />Atualizado em {dataBR(m.atualizadoEm)}</span>}
              </p>
            )}

            <div data-secao="notas" className="scroll-mt-14">
              <h4 className={H4}><NotebookPen size={16} />Minhas notas</h4>
              <textarea value={note} onChange={e => onNote(e.target.value)} maxLength={2000} rows={3}
                placeholder="Ex.: voltar à noite com o airboat; falta a foto do lado norte…" aria-label="Minhas notas sobre este ponto"
                className="thin-scroll block w-full resize-y rounded-xl border border-white/10 bg-[#070913]/70 px-3 py-2.5 text-[15px] leading-relaxed text-[#F4F2FF] placeholder:text-[#9A98BE] focus:border-[#FFB84D] focus:outline-none" />
              <p className="m-0 mt-1.5 text-[13px] text-[#9A98BE]">Salvas só neste navegador e incluídas no progresso exportado (JSON).</p>
            </div>

            <button onClick={onReport} className={cx('mt-5 inline-flex items-center gap-2 rounded-lg text-sm font-medium text-[#C4C2E0] underline underline-offset-4 hover:text-[#F4F2FF]', FOCUS)}>
              <TriangleAlert size={16} className="text-[#FF7B00]" />Reportar problema neste ponto
            </button>
          </div>
          <div className="flex gap-2 border-t border-white/10 bg-[#070913]/45 px-4 py-3.5">
            <button ref={doneBtn} onClick={onToggleDone} aria-pressed={done} data-acao="visitado" title={done ? 'Toque para desmarcar' : undefined}
              className={cx('flex h-12 min-w-0 flex-1 items-center justify-center gap-2 rounded-xl px-2 text-[15px] font-bold transition', FOCUS,
                done ? 'bg-[#00F0FF]/10 text-[#00F0FF] shadow-[inset_0_0_0_1px_rgba(0,240,255,.6)] hover:bg-[#00F0FF]/15' : 'sunset-bg text-white hover:brightness-110')}>
              <Check size={19} className="shrink-0" /><span className="truncate">{m.semLocal ? (done ? 'Já dirigi · Desmarcar' : 'Marcar como “já dirigi”') : m.pendente ? (m.tags?.includes('missao') ? (done ? 'Concluída · Desmarcar' : 'Marcar como concluída') : done ? 'Encontrado · Desmarcar' : 'Marcar como encontrado') : done ? (perto?.proximo ? 'Visitado' : 'Visitado · Desmarcar') : 'Marcar como visitado'}</span>
            </button>
            {done && perto?.proximo && onOpen && (
              <button onClick={() => onOpen(perto.proximo!.id)} data-acao="proximo" title={`Próximo que falta em ${SUB[m.subcategory].label}: ${perto.proximo.title} (atalho N)`}
                className={cx('inline-flex h-12 shrink-0 items-center gap-1.5 rounded-xl px-3.5 text-[14px] font-bold text-white transition sunset-bg hover:brightness-110', FOCUS)}>
                Próximo<ArrowRight size={18} />
              </button>
            )}
            {onRotaAte && !m.semLocal && !m.pendente && (
              <button onClick={onRotaAte} data-acao="rota" className={cx('inline-flex h-12 shrink-0 items-center gap-2 rounded-xl border border-[#FFB84D]/55 bg-[#FFB84D]/10 px-3.5 text-[14px] font-bold text-[#FFB84D] transition hover:bg-[#FFB84D]/20', FOCUS)}>
                <Route size={18} /><span className={isMobile ? 'sr-only' : ''}>Rota até aqui</span>
              </button>
            )}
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
        className={cx('thin-scroll max-h-[calc(100dvh_-_32px)] w-full overflow-auto rounded-[20px] border border-[#272B4D] bg-[#12142B] shadow-[0_30px_80px_rgba(0,0,0,.6)]', wide ? 'max-w-[680px]' : 'max-w-[560px]')}>
        <div className="flex items-center justify-between gap-3 px-5 pb-1 pt-4">
          <h3 className="ff-display m-0 text-[30px] uppercase leading-none">{title}</h3>
          <button ref={closeRef} className={ICON_BTN} onClick={onClose} aria-label="Fechar"><X size={18} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

/** Convite para entrar (só aparece com a nuvem configurada e sem login). */
export interface ContaResumo { ligada: boolean; email: string | null; abrir(): void }
function ConviteConta({ conta, className }: { conta?: ContaResumo; className?: string }) {
  if (!conta?.ligada) return null;
  if (conta.email) return (
    <p className={cx('m-0 flex items-center gap-2 rounded-xl border border-[#00F0FF]/35 bg-[#00F0FF]/[.07] px-3 py-2.5 text-sm', className)} data-conta-logada>
      <Cloud size={17} className="shrink-0 text-[#00F0FF]" /><span className="min-w-0 flex-1">Salvo na nuvem como <b className="break-all">{conta.email}</b></span>
      <button onClick={conta.abrir} className={SMALL_BTN}>Conta</button>
    </p>
  );
  return (
    <div className={cx('flex flex-wrap items-center gap-3 rounded-xl border border-[#FFB84D]/40 bg-[#FFB84D]/[.08] px-3 py-3', className)} data-convite-conta>
      <Cloud size={20} className="shrink-0 text-[#FFB84D]" />
      <p className="m-0 min-w-0 flex-1 text-sm leading-snug"><b>Não perca seu progresso.</b> Entre com seu e-mail e ele fica guardado na nuvem, em qualquer aparelho.</p>
      <button onClick={conta.abrir} className={cx(PRIMARY, 'h-10')}><LogIn size={17} />Entrar com e-mail</button>
    </div>
  );
}

/** Melhores categorias do jogador (mais adiantadas; empate: as maiores). */
function categoriasDoCard(completed: Set<string>) {
  return CATEGORIES.map(c => ({ c, p: progressoDe(c.subs.map(x => x.id), completed) })).filter(x => x.p.total > 0)
    .sort((a, b) => b.p.done / b.p.total - a.p.done / a.p.total || b.p.total - a.p.total).slice(0, 6);
}
/** Card de progresso para compartilhar (PNG 1080 × 1350, feito no navegador, sem servidor). */
export async function cardDeProgresso(completed: Set<string>, endereco: string): Promise<Blob> {
  try { await Promise.all(['400 200px "Bebas Neue"', '700 40px "Plus Jakarta Sans"', '600 30px "Plus Jakarta Sans"'].map(f => document.fonts?.load(f))); } catch { /* usa a fonte de reserva */ }
  const W = 1080, H = 1350, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d')!, D = '"Bebas Neue", Anton, Impact, sans-serif', T = '"Plus Jakarta Sans", Inter, Arial, sans-serif';
  const fundo = g.createLinearGradient(0, 0, 0, H); fundo.addColorStop(0, '#070913'); fundo.addColorStop(1, '#12142B');
  g.fillStyle = fundo; g.fillRect(0, 0, W, H);
  const sol = g.createRadialGradient(W * 0.8, 260, 10, W * 0.8, 260, 560); sol.addColorStop(0, 'rgba(255,184,77,.55)'); sol.addColorStop(0.45, 'rgba(255,42,133,.25)'); sol.addColorStop(1, 'rgba(255,42,133,0)');
  g.fillStyle = sol; g.fillRect(0, 0, W, H);
  g.globalAlpha = 0.18; g.fillStyle = '#070913'; for (let i = 0; i < 6; i++) g.fillRect(W * 0.55, 330 + i * 26, W * 0.5, 6 + i * 2); g.globalAlpha = 1;
  // logo (o pino é o "O") e nome
  g.save(); g.translate(70, 64); g.scale(2.1, 2.1);
  const grad = g.createLinearGradient(0, 6, 0, 61); grad.addColorStop(0, '#FFB84D'); grad.addColorStop(0.55, '#FF5E62'); grad.addColorStop(1, '#FF2A85');
  g.fillStyle = grad; g.fill(new Path2D('M38 61C32 52 19 40 19 25a19 19 0 0 1 38 0c0 15-13 27-19 36ZM38 16.5a8.5 8.5 0 1 0 0 17 8.5 8.5 0 0 0 0-17Z'), 'evenodd');
  g.strokeStyle = '#00F0FF'; g.lineWidth = 3.6; g.lineCap = 'round'; g.beginPath(); g.moveTo(4, 17); g.lineTo(13, 17); g.moveTo(1.8, 25); g.lineTo(13.2, 25); g.moveTo(5, 33); g.lineTo(13, 33); g.stroke();
  g.restore();
  g.fillStyle = '#F4F2FF'; g.font = `italic 400 112px ${D}`; g.fillText('CORRE', 214, 182);
  g.fillStyle = '#FFB84D'; g.font = `700 30px ${T}`; g.fillText('MAPA 100% DO GTA VI', 220, 228);
  // porcentagem
  const p = progressoDe(ALL_SUBS, completed);
  const pg = g.createLinearGradient(70, 300, 620, 560); pg.addColorStop(0, '#FFB84D'); pg.addColorStop(0.5, '#FF5E62'); pg.addColorStop(1, '#FF2A85');
  g.fillStyle = pg; g.font = `400 300px ${D}`; g.fillText(`${p.pct}%`, 64, 560);
  g.fillStyle = '#F4F2FF'; g.font = `700 50px ${T}`; g.fillText('de Leonida', 74, 636);
  g.fillStyle = '#C4C2E0'; g.font = `600 32px ${T}`; g.fillText(`${p.done.toLocaleString('pt-BR')} de ${p.total.toLocaleString('pt-BR')} coisas feitas`, 74, 690);
  // categorias
  let y = 790;
  for (const { c, p: cp } of categoriasDoCard(completed)) {
    g.fillStyle = '#F4F2FF'; g.font = `700 32px ${T}`; g.fillText(c.label, 74, y);
    const txt = `${cp.done}/${cp.total}`; g.fillStyle = '#C4C2E0'; g.font = `600 30px ${T}`; g.fillText(txt, W - 74 - g.measureText(txt).width, y);
    g.fillStyle = 'rgba(255,255,255,.1)'; g.beginPath(); g.roundRect(74, y + 18, W - 148, 16, 8); g.fill();
    g.fillStyle = c.color; g.beginPath(); g.roundRect(74, y + 18, Math.max(16, ((W - 148) * cp.done) / cp.total), 16, 8); g.fill();
    y += 84;
  }
  g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(74, H - 120, W - 148, 2);
  g.fillStyle = '#9A98BE'; g.font = `600 28px ${T}`; g.fillText('Mapa gratuito, em português', 74, H - 66);
  g.fillStyle = '#00F0FF'; g.font = `700 28px ${T}`; const e = endereco.replace(/^https?:\/\//, '').replace(/\/$/, ''); g.fillText(e, W - 74 - g.measureText(e).width, H - 66);
  return new Promise((ok, falha) => cv.toBlob(b => (b ? ok(b) : falha(new Error('png'))), 'image/png'));
}
async function compartilharProgresso(completed: Set<string>, toast: (m: string) => void) {
  try {
    const endereco = location.origin + location.pathname, blob = await cardDeProgresso(completed, endereco);
    const arq = new File([blob], 'meu-progresso-o-corre.png', { type: 'image/png' });
    const nav = navigator as Navigator & { canShare?: (d: { files: File[] }) => boolean };
    if (nav.canShare?.({ files: [arq] })) { await navigator.share({ files: [arq], title: 'Meu progresso no O Corre', text: `Já fiz ${progressoDe(ALL_SUBS, completed).pct}% de Leonida. ${endereco}` }); return; }
    if (!isStandalone()) { toast('Na prévia não dá para baixar: abra o site publicado'); return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'meu-progresso-o-corre.png';
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast('Imagem do seu progresso baixada: é só postar');
  } catch (e) { if ((e as Error)?.name !== 'AbortError') toast('Não deu para gerar a imagem agora'); }
}

function ProgressModal({ completed, onClose, onOpen, conta, toast }: { completed: Set<string>; onClose(): void; onOpen(id: string): void; conta?: ContaResumo; toast(m: string): void }) {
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
    <section className="border-t border-[#272B4D] px-5 py-4">
      <h4 className={MODAL_H4}>Fotos</h4>
      <p className="m-0 mb-2.5 text-sm text-[#C4C2E0]">
        <b className="text-[#F4F2FF]">{emUso.length}</b> fotos enviadas neste navegador em uso nos pins{sobra.length ? <>, {sobra.length} sem uso</> : ''} · {mb} MB.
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
const MODAL_H4 = 'ff-display m-0 mb-1.5 text-[15px] uppercase tracking-[.06em] text-[#00F0FF]';
const MODAL_TA = 'thin-scroll h-28 w-full resize-y rounded-xl border border-[#272B4D] bg-[#070913]/70 px-3 py-2.5 font-mono text-[13px] leading-relaxed focus:border-[#FF2A85] focus:outline-none';
const MODAL_BTN = `inline-flex h-11 items-center gap-2 rounded-xl border border-[#272B4D] bg-white/[.06] px-4 font-semibold hover:bg-white/10 ${FOCUS}`;
const FIELD = 'mt-1.5 block w-full rounded-xl border border-[#272B4D] bg-[#070913]/70 px-3 text-base font-normal text-[#F4F2FF] placeholder:text-[#9A98BE] focus:border-[#FF2A85] focus:outline-none';
const PRIMARY = `sunset-bg inline-flex h-11 items-center justify-center gap-2 rounded-xl px-4 font-bold text-white hover:brightness-110 disabled:opacity-60 ${FOCUS}`;

function SaveModal({ exportText, completedCount, onImport, onReset, onClose, toast, downloads, conta }: {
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

const CUSTOM_COLORS: [string, string][] = [['#FF2A85', 'Rosa'], ['#00F0FF', 'Verde'], ['#FF7B00', 'Laranja'], ['#B15CFF', 'Violeta'], ['#FFB84D', 'Amarelo'], ['#4CC9F0', 'Azul']];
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
function CloudModal({ cloud, onClose, toast }: { cloud: ReturnType<typeof useCloudSync>; onClose(): void; toast(msg: string): void }) {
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

/*
 * Instalar como app: o Chrome/Edge (Android e computador) avisam com "beforeinstallprompt"; guardamos o aviso
 * para o botão "Instalar O Corre". No iPhone não há aviso: o botão mostra o caminho (Compartilhar › Adicionar à Tela de Início).
 */
type AvisoInstalar = Event & { prompt(): Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> };
let AVISO_INSTALAR: AvisoInstalar | null = null;
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); AVISO_INSTALAR = e as AvisoInstalar; window.dispatchEvent(new Event('o-corre:instalar')); });
  window.addEventListener('appinstalled', () => { AVISO_INSTALAR = null; window.dispatchEvent(new Event('o-corre:instalar')); });
}
export const appInstalado = () => { try { return matchMedia('(display-mode: standalone)').matches || (navigator as Navigator & { standalone?: boolean }).standalone === true; } catch { return false; } };
const ehIphone = () => typeof navigator !== 'undefined' && (/iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1));
/** 'aviso' = o navegador instala direto; 'iphone' = mostra o caminho; null = já instalado ou o navegador não oferece. */
function useInstalar(): { modo: 'aviso' | 'iphone' | null; instalar(): Promise<'instalou' | 'cancelou' | 'iphone' | null> } {
  const [, setTick] = useState(0);
  useEffect(() => { const f = () => setTick(t => t + 1); window.addEventListener('o-corre:instalar', f); return () => window.removeEventListener('o-corre:instalar', f); }, []);
  const modo = appInstalado() || !isStandalone() ? null : AVISO_INSTALAR ? 'aviso' : ehIphone() ? 'iphone' : null;
  const instalar = async () => {
    if (AVISO_INSTALAR) {
      const a = AVISO_INSTALAR; AVISO_INSTALAR = null;
      try { await a.prompt(); const r = await a.userChoice; window.dispatchEvent(new Event('o-corre:instalar')); return r.outcome === 'accepted' ? 'instalou' as const : 'cancelou' as const; }
      catch { return null; }
    }
    return ehIphone() ? 'iphone' as const : null;
  };
  return { modo, instalar };
}
function InstalarIphoneModal({ onClose }: { onClose(): void }) {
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
/** 2026-11-30T09:17:00Z → "30/11/2026" (no horário de Brasília). */
export const dataCurta = (iso: string) => { try { return new Date(iso).toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' }); } catch { return iso.slice(0, 10); } };
/** Copia um texto; se o navegador não deixar, tenta o jeito antigo. */
export async function copiarTexto(t: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(t); return true; } catch { /* sem permissão: tenta o jeito antigo */ }
  try {
    const a = document.createElement('textarea'); a.value = t; a.setAttribute('readonly', ''); a.style.cssText = 'position:fixed;opacity:0;left:0;top:0';
    document.body.appendChild(a); a.select(); const ok = document.execCommand('copy'); a.remove(); return ok;
  } catch { return false; }
}
/** Quem faz o site e o convite (discreto) para apoiar com Pix. */
/* ---------- Contador de acessos (3.11): começa em 200, conta 1 vez por sessão ---------- */
const VISITA_SESSAO = 'o-corre:visita-sessao', VISITA_EM = 'o-corre:visita-em', VISITAS_CACHE = 'o-corre:visitas';
/** Lê (ou soma e lê) o total: primeiro no contador.php do próprio servidor; sem PHP, na função contar_visita do Supabase (se configurado). */
async function pedirVisitas(somar: boolean): Promise<number | null> {
  const ok = totalValido;
  try {
    const r = await fetchComPrazo(`contador.php?acao=${somar ? 'somar' : 'ler'}`, 4000, { method: somar ? 'POST' : 'GET', cache: 'no-store' });
    if (r.ok && /json/i.test(r.headers.get('content-type') ?? '')) { const n = ok(((await r.json()) as { total?: unknown }).total); if (n !== null) return n; }
  } catch { /* sem PHP no servidor: tenta a nuvem */ }
  await carregarConfigNuvem();
  if (CLOUD_ENABLED) {
    try {
      const r = await fetchComPrazo(`${SUPA_URL}/rest/v1/rpc/contar_visita`, 4000, { method: 'POST', headers: cabecalhos(), body: JSON.stringify({ somar }) });
      if (r.ok) { const n = ok(await r.json()); if (n !== null) return n; }
    } catch { /* sem a função no Supabase: o contador fica escondido */ }
  }
  return null;
}
let visitaPedido: Promise<number | null> | null = null; // um pedido só por carregamento, mesmo com o contador em dois lugares
function buscarVisitas(): Promise<number | null> {
  if (!visitaPedido) visitaPedido = (async () => {
    let sessao: string | null = null, ultima: string | null = null;
    try { sessao = sessionStorage.getItem(VISITA_SESSAO); ultima = localStorage.getItem(VISITA_EM); } catch { /* navegador sem armazenamento: só lê */ }
    const somar = deveContarVisita(Date.now(), sessao, ultima, navigator.userAgent);
    const total = await pedirVisitas(somar);
    if (total !== null) try {
      if (somar) { sessionStorage.setItem(VISITA_SESSAO, '1'); localStorage.setItem(VISITA_EM, String(Date.now())); }
      localStorage.setItem(VISITAS_CACHE, String(total));
    } catch { /* ok */ }
    return total;
  })();
  return visitaPedido;
}
/** Total de acessos (o último conhecido aparece na hora; o do servidor chega em seguida). null = sem contador no servidor. */
export function useVisitas(): number | null {
  const [n, setN] = useState<number | null>(() => { try { const c = Number(localStorage.getItem(VISITAS_CACHE)); return c >= BASE_VISITAS ? c : null; } catch { return null; } });
  useEffect(() => { let vivo = true; void buscarVisitas().then(t => { if (vivo && t !== null) setN(t); }); return () => { vivo = false; }; }, []);
  return n;
}
/** Número que sobe até o valor (só quando muda). */
function NumeroQueSobe({ n }: { n: number }) {
  const [v, setV] = useState(n), de = useRef(n);
  useEffect(() => {
    const a = de.current, ini = performance.now(); let raf = 0;
    if (a === n) return;
    const passo = (t: number) => { const k = Math.min(1, (t - ini) / 700); setV(Math.round(a + (n - a) * (1 - (1 - k) ** 3))); if (k < 1) raf = requestAnimationFrame(passo); else de.current = n; };
    raf = requestAnimationFrame(passo);
    return () => cancelAnimationFrame(raf);
  }, [n]);
  return <>{BRL.format(v)}</>;
}
function ContadorAcessos({ variante = 'rodape' }: { variante?: 'rodape' | 'cartao' }) {
  const n = useVisitas();
  if (n === null) return null;
  return (
    <p className={cx('m-0 inline-flex items-center gap-1.5 text-[12px] text-[#9A98BE]', variante === 'cartao' ? 'mt-2 rounded-full border border-white/10 bg-white/[.04] px-2.5 py-1' : 'mt-1')} data-visitas aria-label={`${BRL.format(n)} acessos ao mapa`}>
      <Eye size={13} className="text-[#FF6FB5]" /><b className="tabular-nums font-semibold text-[#C4C2E0]"><NumeroQueSobe n={n} /></b> acessos ao mapa
    </p>
  );
}

function Apoio({ onPix, onQr, variante = 'cartao' }: { onPix(): void; onQr(): void; variante?: 'cartao' | 'rodape' }) {
  const autor = <a href={AUTOR.instagram} target="_blank" rel="noopener noreferrer" className={cx('rounded font-semibold text-[#FFB84D] underline-offset-2 hover:underline', FOCUS)} data-autor>{AUTOR.nome}</a>;
  if (variante === 'rodape') return (
    <p className="m-0 mt-2 text-[12.5px] leading-snug text-[#9A98BE]" data-apoio="rodape">
      Desenvolvido por {autor} · totalmente grátis · <button onClick={onQr} className={cx('rounded font-semibold text-[#C4C2E0] underline underline-offset-2 hover:text-[#F4F2FF]', FOCUS)} data-abrir-pix>apoie com um Pix</button>
    </p>
  );
  return (
    <div className="w-full border-t border-white/10 pt-3 text-[13px] leading-snug text-[#9A98BE]" data-apoio="cartao">
      <p className="m-0">Desenvolvido por {autor} · totalmente grátis</p>
      <p className="m-0 mt-1">Se quiser ajudar este e outros projetos, um Pix de qualquer valor faz diferença.</p>
      <ContadorAcessos variante="cartao" />
      <div className="mt-2.5 flex flex-wrap justify-center gap-2">
        <button onClick={onQr} className={SMALL_BTN} data-abrir-pix><QrCode size={13} className="text-[#00F0FF]" />QR Code do Pix</button>
        <button onClick={onPix} className={SMALL_BTN} data-copiar-pix><Heart size={13} className="text-[#FF2A85]" />Copiar chave Pix</button>
      </div>
    </div>
  );
}
/** Janela do Pix: QR Code (BR Code estático, sem valor), chave aleatória e Pix copia e cola. */
const PIX_QR = (() => { try { return qrCaminhoSvg(qrMatriz(PIX_COPIA_E_COLA)); } catch { return null; } })();
function PixModal({ onClose, toast }: { onClose(): void; toast(m: string): void }) {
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
/** Uma versão do CHANGELOG.md (o build gera data/novidades.json com todas). */
export interface Novidade { versao: string; data: string; titulo?: string; nota?: string; itens: { t: string; sub?: string[] }[] }
export function novidadesValidas(j: unknown): Novidade[] | null {
  const vs = (j as { versoes?: unknown } | null)?.versoes;
  if (!Array.isArray(vs)) return null;
  const txt = (x: unknown) => typeof x === 'string' && x.length < 2000;
  return vs.filter((v): v is Novidade => !!v && typeof v === 'object' && /^\d+\.\d+\.\d+$/.test(String((v as Novidade).versao)) && txt((v as Novidade).data)
    && Array.isArray((v as Novidade).itens) && (v as Novidade).itens.every(i => !!i && txt(i.t) && (i.sub === undefined || (Array.isArray(i.sub) && i.sub.every(txt))))).slice(0, 200);
}
/** Texto do CHANGELOG com **negrito** e `código`. */
function TextoMd({ t }: { t: string }) {
  return <>{t.split(/(\*\*[^*]+\*\*|`[^`]+`)/).map((p, i) => p.startsWith('**') && p.endsWith('**') && p.length > 4 ? <b key={i} className="text-[#F4F2FF]">{p.slice(2, -2)}</b>
    : p.startsWith('`') && p.endsWith('`') && p.length > 2 ? <code key={i} className="rounded bg-white/[.07] px-1 text-[13px]">{p.slice(1, -1)}</code> : p)}</>;
}
const CHAVE_VERSAO_VISTA = 'o-corre:versao-vista';
function NovidadesModal({ onClose }: { onClose(): void }) {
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
function HelpModal({ onClose, onNovidades, onPix, onQr, onInstalar }: { onClose(): void; onNovidades(): void; onPix(): void; onQr(): void; onInstalar?: () => void }) {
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
/** O botão "Só os importantes" esconde tudo que não está em IMPORTANTES. */
const OCULTAS_PADRAO: SubcategoryId[] = ALL_SUBS.filter(s => !IMPORTANTES.includes(s));
/**
 * Versão do padrão de camadas. 3 (versão 3.0): o mapa abre limpo, sem pins, e o jogador liga o que quer ver
 * (barra de filtros, busca ou ferramentas). A última escolha fica guardada para "Continuar de onde parei".
 */
const PADRAO_CAMADAS = 3;
interface SavedState {
  completed: string[]; hiddenSubs: SubcategoryId[]; status: StatusFilter; layer: MapLayer;
  notes: Record<string, string>; customMarkers: CustomMarker[]; manualTrophies: string[];
  clustering: boolean;
  favSubs?: SubcategoryId[];
  knownSubs?: SubcategoryId[]; // subcategorias que já existiam no último acesso (as novas que nascem ocultas entram ocultas)
  padrao?: number;             // versão do padrão de camadas (PADRAO_CAMADAS)
  ultimaSelecao?: SubcategoryId[]; // camadas ligadas da última vez (para "Continuar de onde parei")
  hideDone?: boolean; // legado do save v1
}
function loadSaved(): Partial<SavedState> {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') as Partial<SavedState>; } catch { return {}; }
}
/** Camadas que estavam ligadas na última visita (saves da 2.x: tiradas de hiddenSubs). Nada escolhido = null. */
export function selecaoSalva(saved: Partial<SavedState>): SubcategoryId[] | null {
  if (Array.isArray(saved.ultimaSelecao)) { const l = saved.ultimaSelecao.filter(s => typeof s === 'string' && !!SUB[s]); return l.length ? l : null; }
  if (!Array.isArray(saved.hiddenSubs) || saved.padrao === undefined) return null;
  const h = new Set(saved.hiddenSubs), conhecidas = new Set(Array.isArray(saved.knownSubs) ? saved.knownSubs : []);
  const l = ALL_SUBS.filter(s => !h.has(s) && conhecidas.has(s));
  return l.length ? l : null;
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
function sanitizeExtras(o: Record<string, unknown>): Pick<MapMarker, 'midia' | 'ficha' | 'fonte' | 'fonteUrl' | 'tituloOriginal' | 'atualizadoEm' | 'guia'> {
  const out: Pick<MapMarker, 'midia' | 'ficha' | 'fonte' | 'fonteUrl' | 'tituloOriginal' | 'atualizadoEm' | 'guia'> = {};
  const guia = sanitizeGuia(o.guia);
  if (guia) out.guia = guia;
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
  const tituloOriginal = str(o.tituloOriginal, 160).trim();
  if (tituloOriginal) out.tituloOriginal = tituloOriginal;
  if (typeof o.atualizadoEm === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(o.atualizadoEm)) out.atualizadoEm = o.atualizadoEm;
  return out;
}
/** Guia de interação (easter eggs e eventos): só textos curtos, listas limitadas e o tipo conhecido. */
export function sanitizeGuia(raw: unknown): GuiaInteracao | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const o = raw as Record<string, unknown>;
  const tipo = o.tipoAtivacao as TipoAtivacao;
  if (!ORDEM_TIPOS.includes(tipo)) return null;
  const lista = (v: unknown, n = 12, max = 400) => (Array.isArray(v) ? v.map(x => str(x, max).trim()).filter(Boolean).slice(0, n) : []);
  const txt = (v: unknown, max = 200) => str(v, max).trim();
  const pr = (o.prerequisitos && typeof o.prerequisitos === 'object' ? o.prerequisitos : {}) as Record<string, unknown>;
  const prerequisitos: GuiaInteracao['prerequisitos'] = {};
  for (const k of ['horario', 'clima', 'missao', 'personagem'] as const) { const v = txt(pr[k]); if (v) prerequisitos[k] = v; }
  for (const k of ['itens', 'outros'] as const) { const v = lista(pr[k], 8, 300); if (v.length) prerequisitos[k] = v; }
  const etapas = lista(o.etapas, 20);
  if (!etapas.length) return null;
  const g: GuiaInteracao = { tipoAtivacao: tipo, prerequisitos, etapas };
  if (o.recompensaOuReferencia && typeof o.recompensaOuReferencia === 'object') {
    const r = o.recompensaOuReferencia as Record<string, unknown>, rr: NonNullable<GuiaInteracao['recompensaOuReferencia']> = {};
    for (const k of ['desfecho', 'recompensa', 'itens', 'relatos'] as const) { const v = lista(r[k], 8, 300); if (v.length) rr[k] = v; }
    for (const k of ['dinheiro', 'custo'] as const) { const n = Number(r[k]); if (Number.isFinite(n) && n > 0 && n < 1e9) rr[k] = Math.round(n); }
    const ref = txt(r.referencia, 240), exp = txt(r.explicacao, 400);
    if (ref) { rr.referencia = ref; rr.confirmada = r.confirmada !== false; if (exp) rr.explicacao = exp; }
    if (Object.keys(rr).length) g.recompensaOuReferencia = rr;
  }
  for (const k of ['alertas', 'dicas', 'faltaSaber'] as const) { const v = lista(o[k], 8, 300); if (v.length) g[k] = v; }
  if (o.cadeia && typeof o.cadeia === 'object') {
    const c = o.cadeia as Record<string, unknown>, id = txt(c.id, 40), nome = txt(c.nome, 80);
    if (/^[a-z0-9-]+$/.test(id) && nome) g.cadeia = { id, nome, ...(Number(c.total) > 1 ? { total: Math.round(Number(c.total)) } : {}) };
  }
  if (Array.isArray(o.ligados)) {
    const l = o.ligados.flatMap(x => { const r = (x ?? {}) as Record<string, unknown>, id = txt(r.id, 80), titulo = txt(r.titulo, 120); return id && titulo ? [{ id, titulo }] : []; }).slice(0, 8);
    if (l.length) g.ligados = l;
  }
  if (o.curado === true) g.curado = true;
  const variante = txt(o.variante, 60);
  if (variante) g.variante = variante;
  if (o.raridade && typeof o.raridade === 'object') {
    const r = o.raridade as Record<string, unknown>;
    if (r.nivel === 'secreto' || r.nivel === 'raro') g.raridade = { nivel: r.nivel, motivos: lista(r.motivos, 8, 80) };
  }
  return g;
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
/** Quando o robô atualizou as bases pela última vez (data/fontes/index.json): aparece ao lado da versão. */
export let DADOS_EM: string | null = null;
/** Bases abertas publicadas junto com o site (data/fontes/index.json, gerado por scripts/importar-fontes.mjs). */
async function carregarFontesLocais(): Promise<boolean> {
  try {
    const r = await fetchComPrazo('data/fontes/index.json', 4000, { cache: 'no-cache' });
    if (!r.ok) return false;
    const idx = await r.json() as { fontes?: Record<string, unknown>[]; atualizadoEm?: unknown };
    if (typeof idx.atualizadoEm === 'string' && !Number.isNaN(Date.parse(idx.atualizadoEm))) DADOS_EM = idx.atualizadoEm;
    const novas: typeof EXTRAS = [];
    for (const f of Array.isArray(idx.fontes) ? idx.fontes : []) {
      const id = str(f.id, 40), arquivo = str(f.arquivo, 80);
      if (!/^[a-z0-9-]{2,40}$/.test(id) || !/^[a-z0-9-]+\.json$/.test(arquivo) || id === 'gtadb') continue;
      try {
        const rr = await fetchComPrazo('data/fontes/' + arquivo, 15000, { cache: 'no-cache' });
        if (!rr.ok) continue;
        const j = await rr.json() as { marcadores?: unknown; padrao?: unknown };
        const ms = comFonte(sanitizeMarkers(expandirBase(j)), id); // arquivo compacto: volta a ter crédito, etiquetas e fotos em cada ponto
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
    const [r, rt, rl] = await Promise.all([
      fetchComPrazo(FONTE_OPENGTA6.dados, 20000, { cache: 'force-cache' }),
      fetchComPrazo('data/traducoes/opengta6-pt.json', 15000, { cache: 'no-cache' }).catch(() => null), // dicionário publicado com o site
      fetchComPrazo(FONTE_OPENGTA6.lugares, 20000, { cache: 'force-cache' }).catch(() => null), // lugares com nome da mesma base
    ]);
    if (!r.ok) return false;
    let traducoes: TraducoesOpenGta6 | undefined, lugares: unknown;
    try { if (rt?.ok) traducoes = await rt.json() as TraducoesOpenGta6; } catch { /* sem dicionário: nomes genéricos traduzidos pelas regras */ }
    try { if (rl?.ok) lugares = await rl.json(); } catch { /* sem os lugares: seguem só os pontos */ }
    const { marcadores } = converterOpenGta6(await r.json(), { traducoes, lugares });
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
  await carregarConfigNuvem();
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
   4c. NUVEM (Supabase via REST, sem SDK): login com e-mail (código ou link,
   sem senha), Google opcional, progresso sincronizado e relatórios. Liga com
   o arquivo data/nuvem.json no site (sem precisar montar de novo) ou com as
   variáveis VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY no build (veja o README).
   ========================================================================= */
const ENV: Record<string, string | undefined> = (import.meta as unknown as { env?: Record<string, string | undefined> }).env ?? {};
let SUPA_URL = (ENV.VITE_SUPABASE_URL ?? '').replace(/\/$/, '');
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
let SUPA_KEY = ENV.VITE_SUPABASE_ANON_KEY ?? '';
if (SUPA_KEY && chaveSecreta(SUPA_KEY)) { SUPA_KEY = ''; console.warn('VITE_SUPABASE_ANON_KEY é a chave SECRETA do Supabase: use a chave pública (publishable/anon).'); }
export let CLOUD_ENABLED = !!(SUPA_URL && SUPA_KEY);
let LOGIN_GOOGLE = ENV.VITE_LOGIN_GOOGLE === 'sim';
/** Sem as variáveis no build, lê data/nuvem.json do próprio site (o arquivo fica no servidor e não some ao subir uma versão nova). */
async function carregarConfigNuvem() {
  if (CLOUD_ENABLED) return;
  try {
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 2500);
    const r = await fetch('data/nuvem.json', { cache: 'no-cache', signal: ctl.signal }).finally(() => clearTimeout(t));
    if (!r.ok) return;
    const c = lerConfigNuvem(await r.json());
    if (c) { SUPA_URL = c.url; SUPA_KEY = c.chave; LOGIN_GOOGLE = c.google; CLOUD_ENABLED = true; }
    else console.warn('data/nuvem.json inválido: precisa de "supabaseUrl" (https) e "chavePublica" (nunca a chave secreta).');
  } catch { /* sem arquivo: o site funciona sem conta */ }
}
const SESSION_KEY = 'gta6-leonida-sessao:v1';
type Session = { access_token: string; refresh_token: string; expires_at: number; user: { id: string; email: string } };
export interface CloudData { completed: string[]; notes: Record<string, string>; customMarkers: CustomMarker[]; manualTrophies: string[]; favSubs: string[] }

/** A chave pública vai no cabeçalho apikey; Authorization só leva o token do jogador (ou a chave antiga em JWT). */
function cabecalhos(token?: string): Record<string, string> {
  const h: Record<string, string> = { apikey: SUPA_KEY, 'Content-Type': 'application/json' };
  if (token) h.Authorization = `Bearer ${token}`;
  else if (SUPA_KEY.startsWith('eyJ')) h.Authorization = `Bearer ${SUPA_KEY}`;
  return h;
}
async function supa<T = unknown>(path: string, init: RequestInit = {}, token?: string): Promise<T | null> {
  let r: Response;
  try { r = await fetch(SUPA_URL + path, { ...init, headers: { ...cabecalhos(token), ...(init.headers as Record<string, string> | undefined) } }); }
  catch { throw { status: 0, codigo: 'rede', msg: '' } satisfies ErroConta; }
  const text = await r.text();
  let j: unknown = null;
  try { j = text ? JSON.parse(text) : null; } catch { /* resposta sem JSON */ }
  if (!r.ok) {
    const e = (j && typeof j === 'object' ? j : {}) as Record<string, unknown>;
    throw { status: r.status, codigo: String(e.error_code ?? e.code ?? ''), msg: String(e.msg ?? e.error_description ?? e.message ?? '') } satisfies ErroConta;
  }
  return j as T;
}
const loadSession = (): Session | null => { try { return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null'); } catch { return null; } };
const saveSession = (s: Session | null) => { try { if (s) localStorage.setItem(SESSION_KEY, JSON.stringify(s)); else localStorage.removeItem(SESSION_KEY); } catch { /* ignore */ } };
const enderecoDeVolta = () => location.origin + location.pathname;
function loginWithGoogle() {
  location.href = `${SUPA_URL}/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent(enderecoDeVolta())}`;
}
/** Pede o código de entrada: o Supabase manda um e-mail com o código (e um link que também entra). Cria a conta na primeira vez. */
async function pedirCodigo(email: string) {
  await supa(`/auth/v1/otp?redirect_to=${encodeURIComponent(enderecoDeVolta())}`, { method: 'POST', body: JSON.stringify({ email: email.trim().toLowerCase(), create_user: true }) });
}
const sessaoDe = (d: { access_token: string; refresh_token: string; expires_in: number; user: { id: string; email?: string } }, email = ''): Session =>
  ({ access_token: d.access_token, refresh_token: d.refresh_token, expires_at: Date.now() / 1000 + (Number(d.expires_in) || 3600), user: { id: d.user.id, email: d.user.email ?? email } });
/** Confere o código digitado e abre a sessão. */
async function confirmarCodigo(email: string, codigo: string): Promise<Session> {
  const e = email.trim().toLowerCase();
  const d = await supa<{ access_token: string; refresh_token: string; expires_in: number; user: { id: string; email?: string } }>('/auth/v1/verify', { method: 'POST', body: JSON.stringify({ type: 'email', email: e, token: codigoLimpo(codigo) }) });
  if (!d?.access_token || !d.user?.id) throw { status: 403, codigo: 'sem-sessao', msg: '' } satisfies ErroConta;
  const s = sessaoDe(d, e); saveSession(s); return s;
}
/** Volta do login (link do e-mail ou Google): tokens no #fragmento. O resultado vira um aviso na tela. */
export let RETORNO_LOGIN: null | { ok: true; email: string } | { ok: false; msg: string } = null;
async function completeOAuthRedirect() {
  const hash = location.hash;
  if (!CLOUD_ENABLED || !/(^|[#&])(access_token|error_description)=/.test(hash)) return;
  const h = new URLSearchParams(hash.slice(1));
  try { history.replaceState(null, '', location.pathname + location.search); } catch { /* ignore */ }
  if (h.get('error_description') || h.get('error')) {
    RETORNO_LOGIN = { ok: false, msg: /expired|invalid/i.test(`${h.get('error_code')} ${h.get('error_description')}`) ? 'O link do e-mail venceu ou já foi usado. Peça um código novo em “Entrar”.' : 'Não deu para entrar por esse link. Tente de novo em “Entrar”.' };
    return;
  }
  const access_token = h.get('access_token') ?? '';
  try {
    const user = await supa<{ id: string; email: string }>('/auth/v1/user', {}, access_token);
    if (user) {
      saveSession({ access_token, refresh_token: h.get('refresh_token') ?? '', expires_at: Date.now() / 1000 + Number(h.get('expires_in') ?? 3600), user: { id: user.id, email: user.email } });
      RETORNO_LOGIN = { ok: true, email: user.email };
    }
  } catch { RETORNO_LOGIN = { ok: false, msg: 'Não deu para entrar por esse link. Tente de novo em “Entrar”.' }; }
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
  const sessRef = useRef(session); sessRef.current = session;
  /** Puxa a nuvem, junta com o que está aqui e devolve a soma para a nuvem. */
  const sincronizar = useCallback(async () => {
    const atual = sessRef.current; if (!atual) return;
    const saiu = () => { saveSession(null); setSession(null); setStatus('desligado'); };
    let s: Session;
    try { setStatus('sincronizando'); s = await freshSession(atual); }
    catch (e) {
      // login que não renova mais (conta apagada ou vencido): sai da conta sem apagar nada deste navegador
      const st = (e as Partial<ErroConta>).status;
      if (st === 400 || st === 401 || st === 403) saiu(); else setStatus('erro');
      return;
    }
    try {
      const remote = await pullCloud(s);
      if (sessRef.current?.user.id !== s.user.id) return;
      const soma = remote ? mergeCloud(snapRef.current, remote) : snapRef.current;
      if (remote) applyRef.current(soma);
      ready.current = true;
      await pushCloud(s, soma);
      setStatus('sincronizado');
    } catch (e) {
      if ((e as Partial<ErroConta>).status === 401) saiu(); else setStatus('erro');
    }
  }, []);
  useEffect(() => {
    if (!session) { ready.current = false; return; }
    void sincronizar();
  }, [session?.user.id, sincronizar]); // eslint-disable-line react-hooks/exhaustive-deps
  // voltou para a aba (ou para o celular): busca o que mudou em outro aparelho
  useEffect(() => {
    if (!session) return;
    const volta = () => { if (document.visibilityState === 'visible' && ready.current) void sincronizar(); };
    document.addEventListener('visibilitychange', volta);
    return () => document.removeEventListener('visibilitychange', volta);
  }, [session, sincronizar]);
  useEffect(() => {
    if (!session || !ready.current) return;
    const t = setTimeout(async () => {
      try { setStatus('sincronizando'); const s = await freshSession(session); await pushCloud(s, snapshot); setStatus('sincronizado'); }
      catch { setStatus('erro'); }
    }, 1500);
    return () => clearTimeout(t);
  }, [snapshot, session]);
  const sair = async () => {
    const s = sessRef.current;
    saveSession(null); setSession(null); setStatus('desligado');
    if (s) { try { await supa('/auth/v1/logout', { method: 'POST' }, s.access_token); } catch { /* a sessão local já saiu */ } }
  };
  return {
    enabled: CLOUD_ENABLED, google: LOGIN_GOOGLE, session, status,
    loginGoogle: loginWithGoogle,
    pedirCodigo,
    entrarComCodigo: async (email: string, codigo: string) => { const s = await confirmarCodigo(email, codigo); setSession(s); },
    sincronizar,
    logout: () => { void sair(); },
    /** Apaga a conta e o progresso guardado na nuvem (função apagar_minha_conta do schema.sql). O deste navegador fica. */
    apagarConta: async () => {
      const atual = sessRef.current; if (!atual) return;
      const s = await freshSession(atual);
      await supa('/rest/v1/rpc/apagar_minha_conta', { method: 'POST', body: '{}' }, s.access_token);
      saveSession(null); setSession(null); setStatus('desligado');
    },
  };
}

/* =========================================================================
   8. APP
   ========================================================================= */
export default function App() {
  const [saved] = useState(loadSaved);
  // ids desconhecidos são mantidos: o progresso sobrevive a trocas do arquivo de dados
  const [completed, setCompleted] = useState(() => new Set((Array.isArray(saved.completed) ? saved.completed : []).filter((id): id is string => typeof id === 'string').slice(0, 20000)));
  // 3.0: o mapa sempre abre limpo; a escolha da última visita fica no botão "Continuar de onde parei"
  const [hiddenSubs, setHiddenSubs] = useState<Set<SubcategoryId>>(() => new Set(ALL_SUBS));
  const ultimaSelecao = useMemo(() => selecaoSalva(saved), [saved]);
  const ultimaRef = useRef<SubcategoryId[] | null>(ultimaSelecao);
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
  /** Pins em destaque sem abrir a ficha ("ir direto ao ponto": veículo, listas de roubos e colecionáveis). */
  const [foco, setFoco] = useState<string[]>([]);
  /** Convite "O que você quer ver?": só na abertura, até a primeira escolha (nunca depois de "Limpar mapa"). */
  const [convite, setConvite] = useState(true);
  const [meusOcultos, setMeusOcultos] = useState(false); // "Limpar mapa" esconde também os marcadores pessoais
  const [refino, setRefino] = useState<string | null>(null); // filtro fino do grupo que está sozinho no mapa
  const [soComFoto, setSoComFoto] = useState(false);
  const [soUltimate, setSoUltimate] = useState(false);
  const [calor, setCalor] = useState(false); // mapa de calor do que ainda falta
  const [pinsHidden, setPinsHidden] = useState(false);
  // modo sem spoiler (capítulo onde o jogador está; null = desligado) e nomes que ele pediu para ver nesta visita
  const [capitulo, setCapituloEstado] = useState<number | null>(() => SPOILER.cap);
  const [spoilerTick, setSpoilerTick] = useState(0);
  const setCapitulo = useCallback((c: number | null) => {
    SPOILER.cap = c; SPOILER.vistos = new Set(); setCapituloEstado(c); setSpoilerTick(t => t + 1);
    try { if (c === null) localStorage.removeItem(CHAVE_CAPITULO); else localStorage.setItem(CHAVE_CAPITULO, String(c)); } catch { /* sem armazenamento */ }
  }, []);
  const revelar = useCallback((id: string) => { SPOILER.vistos.add(id); setSpoilerTick(t => t + 1); }, []);
  const spoilerValor = useMemo<SpoilerValor>(() => ({ cap: capitulo, tick: spoilerTick, setCap: setCapitulo, revelar }), [capitulo, spoilerTick, setCapitulo, revelar]);
  const [mais, setMais] = useState(false); // celular: folha "Mais" com as ferramentas
  const [modal, setModal] = useState<null | 'progresso' | 'save' | 'ajuda' | 'dados' | 'conta' | 'novidades' | 'pix' | 'instalar'>(null);
  // quem já usava o site e voltou numa versão nova vê o aviso de novidades (quem chega pela primeira vez, não)
  const [novaVersao, setNovaVersao] = useState(() => {
    try {
      const v = localStorage.getItem(CHAVE_VERSAO_VISTA);
      if (v === VERSAO) return false;
      const voltou = !!v || !!localStorage.getItem(STORAGE_KEY);
      if (!voltou) localStorage.setItem(CHAVE_VERSAO_VISTA, VERSAO);
      return voltou;
    } catch { return false; }
  });
  const versaoVista = useCallback(() => { setNovaVersao(false); try { localStorage.setItem(CHAVE_VERSAO_VISTA, VERSAO); } catch { /* sem armazenamento */ } }, []);
  const abrirNovidades = useCallback(() => { versaoVista(); setModal('novidades'); }, [versaoVista]);
  const [placing, setPlacing] = useState(false);
  // ferramentas do jogador
  const [ferramenta, setFerramenta] = useState<Ferramenta | null>(null);
  const [toque, setToque] = useState<'aqui' | 'achei' | null>(null);
  const [aqui, setAqui] = useState<Coords | null>(null);
  const [rota, setRota] = useState<RotaAtiva | null>(null);
  const [acheiSub, setAcheiSub] = useState<SubcategoryId | null>(null);
  const [acheiPonto, setAcheiPonto] = useState<Coords | null>(null);
  const [amigo, setAmigo] = useState<Amigo | null>(null);
  const [soDoAmigo, setSoDoAmigo] = useState(false);
  const [segundaTela, setSegundaTela] = useState(false);
  const [customEdit, setCustomEdit] = useState<null | { coordinates: Coords; id?: string }>(null);
  const [reportFor, setReportFor] = useState<string | null>(null);
  const isMobile = useMediaQuery('(max-width: 767px)');
  const largo = useMediaQuery('(min-width: 1180px)');
  const [sidebarOpen, setSidebarOpen] = useState(false); // painel de camadas: abre pelo dock
  // HUD flutuante: mede a barra do topo e a de filtros para o mapa, os painéis e a ficha começarem logo abaixo
  const topoRef = useRef<HTMLElement>(null);
  const filtrosRef = useRef<HTMLDivElement>(null);
  const [hud, setHud] = useState({ topo: 76, filtros: 128 });
  useLayoutEffect(() => {
    const medir = () => {
      const t = Math.round(topoRef.current?.getBoundingClientRect().bottom ?? 76);
      const f = t + 8 + Math.round(filtrosRef.current?.offsetHeight ?? 44);
      setHud(h => (h.topo === t && h.filtros === f ? h : { topo: t, filtros: f }));
    };
    medir();
    const ro = typeof ResizeObserver === 'function' ? new ResizeObserver(medir) : null;
    [topoRef.current, filtrosRef.current].forEach(el => { if (el) ro?.observe(el); });
    window.addEventListener('resize', medir);
    return () => { ro?.disconnect(); window.removeEventListener('resize', medir); };
  }, [isMobile]);
  const [toast, showToast] = useToast();
  // novos no mapa desde a última visita (calculado uma vez por sessão; recarregar a página mantém a lista)
  const [novos, setNovos] = useState<{ ids: string[]; desde: string | null }>({ ids: [], desde: null });
  useEffect(() => {
    try {
      const sess = sessionStorage.getItem(CHAVE_NOVOS);
      if (sess) {
        const v = JSON.parse(sess) as { ids?: unknown; desde?: unknown };
        if (Array.isArray(v.ids)) { setNovos({ ids: v.ids.filter((id): id is string => typeof id === 'string' && !!MARKER[id]), desde: typeof v.desde === 'string' ? v.desde : null }); return; }
      }
      const r = calcularNovos(markersData.map(m => m.id), localStorage.getItem(CHAVE_VISTOS));
      localStorage.setItem(CHAVE_VISTOS, r.resumo);
      sessionStorage.setItem(CHAVE_NOVOS, JSON.stringify({ ids: r.novos, desde: r.desde }));
      setNovos({ ids: r.novos, desde: r.desde });
    } catch { /* sem armazenamento: sem "novos" */ }
  }, []);
  // instalar como app (Chrome/Edge: aviso do navegador; iPhone: passo a passo)
  const { modo: modoInstalar, instalar } = useInstalar();
  const pedirInstalar = async () => {
    const r = await instalar();
    if (r === 'iphone') setModal('instalar');
    else if (r === 'instalou') showToast('O Corre instalado: o ícone fica junto dos seus apps');
  };
  const onInstalar = modoInstalar ? () => { void pedirInstalar(); } : undefined;
  const copiarPix = useCallback(() => {
    void copiarTexto(PIX_APOIO).then(ok => showToast(ok ? 'Chave Pix copiada: cole no app do seu banco, em Pagar com Pix. Valeu pelo apoio!' : `Chave Pix (aleatória): ${PIX_APOIO}`));
  }, [showToast]);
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
    const ligadas = ALL_SUBS.filter(s => !hiddenSubs.has(s));
    if (ligadas.length) ultimaRef.current = ligadas; // "limpar mapa" não apaga a última escolha
    const data: SavedState = { completed: [...completed].filter(id => !id.startsWith('teste-')), hiddenSubs: [...hiddenSubs], status, layer, notes, customMarkers, manualTrophies: [...manualTrophies], clustering, favSubs: [...favSubs], knownSubs: ALL_SUBS, padrao: PADRAO_CAMADAS, ...(ultimaRef.current ? { ultimaSelecao: ultimaRef.current } : {}) };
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
  const conta: ContaResumo = { ligada: cloud.enabled, email: cloud.session?.user.email ?? null, abrir: () => setModal('conta') };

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
  const focoSet = useMemo(() => new Set(foco), [foco]);
  /** Grupo da barra de filtros que está sozinho no mapa: abre a segunda linha com os filtros finos dele. */
  const grupoAtivo = useMemo(() => {
    const vis = ALL_SUBS.filter(x => !hiddenSubs.has(x) && subTemConteudo(x));
    if (!vis.length) return null;
    const set = new Set(vis);
    return TODOS_OS_GRUPOS.find(g => { const gs = g.subs.filter(subTemConteudo); return gs.length === set.size && gs.every(x => set.has(x)); }) ?? null;
  }, [hiddenSubs, dataVersion]); // eslint-disable-line react-hooks/exhaustive-deps
  const opcoesRefinoAtivas = useMemo(() => (grupoAtivo ? opcoesRefino(grupoAtivo) : []), [grupoAtivo, dataVersion]); // eslint-disable-line react-hooks/exhaustive-deps
  const refinoAtual = opcoesRefinoAtivas.find(o => o.id === refino) ?? null;
  const refinoPendente = useRef<string | null>(null); // o chip "Carros raros" liga o grupo e já escolhe o filtro fino
  useEffect(() => { setRefino(refinoPendente.current); refinoPendente.current = null; }, [grupoAtivo?.id]);
  const totalRaros = useMemo(() => markersData.filter(m => raridadeDoPin(m)).length, [dataVersion]); // eslint-disable-line react-hooks/exhaustive-deps
  const rarosAtivo = grupoAtivo?.id === 'carros' && !!refinoAtual?.id.startsWith('raros');
  const visibleMarkers = useMemo(() => {
    const q = norm(query.trim());
    const source = stress ? markersData.concat(getStressMarkers()) : markersData;
    return source.filter(m => m.id === selectedId || focoSet.has(m.id) || (
      (q.length >= 2 || !hiddenSubs.has(m.subcategory)) && // buscando, acha em todas as camadas (o mapa pode estar limpo)
      (!refinoAtual || refinoAtual.teste(m)) &&
      (!soComFoto || !!m.midia?.length) &&
      (!soUltimate || /ultimate/i.test(m.requirements?.notes ?? '')) &&
      (region === 'todas' || m.region === region) &&
      (status === 'todos' || (status === 'achados') === completed.has(m.id)) &&
      (chapter === null || m.category !== 'historia' || m.chapter === chapter) &&
      (!soDoAmigo || !amigo || (amigo.ids.has(m.id) && !completed.has(m.id))) &&
      (!q || (SEARCH_INDEX.get(m.id) ?? norm(m.title)).includes(q))));
  }, [query, hiddenSubs, region, status, completed, selectedId, focoSet, stress, chapter, dataVersion, soDoAmigo, amigo, refinoAtual, soComFoto, soUltimate]); // eslint-disable-line react-hooks/exhaustive-deps
  const algumaLigada = ALL_SUBS.some(s => !hiddenSubs.has(s));
  useEffect(() => { if (algumaLigada || query.trim()) setConvite(false); }, [algumaLigada, query]);
  // ferramentas (rota, estou aqui): com o mapa limpo, usam os itens importantes
  const baseFerramentas = useMemo(() => {
    if (algumaLigada) return visibleMarkers;
    const imp = new Set(IMPORTANTES);
    return markersData.filter(m => imp.has(m.subcategory) && (region === 'todas' || m.region === region));
  }, [algumaLigada, visibleMarkers, region, dataVersion]); // eslint-disable-line react-hooks/exhaustive-deps
  const activeFilters = Number(soComFoto) + Number(soUltimate) + Number(!!refinoAtual) + Number(region !== 'todas') + Number(status !== 'todos') + Number(!!query.trim()) + Number(pinsHidden) + Number(chapter !== null);

  const openMarker = useCallback((id: string, fly = true) => {
    const m = findMarker(id); if (!m) return;
    setPlacing(false); setMoving(null); setConvite(false); setFoco([]);
    setSelectedId(id);
    const alvo = fly ? alvosNoMapa(m) : [];
    if (fly && !alvo.length && !m.semLocal && !m.pendente) mapRef.current?.flyTo(m, { drawer: true });
    else if (fly && alvo.length) {
      // veículo do catálogo (pins dele ou onde costuma aparecer) ou espécie (todas as áreas de caça dela)
      if (alvo.length === 1) mapRef.current?.flyTo(alvo[0], { drawer: true });
      else if (alvo.length > 1) { const xs = alvo.map(p => p.coordinates[0]), ys = alvo.map(p => p.coordinates[1]); mapRef.current?.fitBounds([Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]); }
    }
    if (location.hash.slice(1) !== id) { try { location.replace('#' + id); } catch { /* sandbox */ } }
  }, []);
  const closeDrawer = useCallback(() => {
    setSelectedId(null);
    if (location.hash) { try { location.replace('#'); } catch { /* sandbox */ } }
  }, []);
  const closeSidebarOnMobile = () => { if (isMobile) setSidebarOpen(false); };
  /** Vai direto ao ponto no mapa: fecha a ficha e os painéis, aproxima e destaca o pin (toque nele abre a ficha). */
  const irNoMapa = (id: string) => {
    const m = findMarker(id); if (!m) return;
    if (m.semLocal || m.pendente) { openMarker(id); return; }
    closeDrawer(); setSidebarOpen(false); setFerramenta(null); setToque(null); setConvite(false); setPinsHidden(false);
    setFoco([id]);
    mapRef.current?.flyTo(m, { drawer: false, perto: true });
    showToast(`${m.title}: toque no pin para ver a ficha`);
  };
  /** Vários pontos de uma vez (onde um veículo costuma aparecer): fecha tudo e enquadra todos. */
  const novosAtivo = novos.ids.length > 0 && foco.length === novos.ids.length && foco[0] === novos.ids[0];
  const verNovos = () => {
    if (novosAtivo) { setFoco([]); return; }
    irNoMapaVarios(novos.ids);
    const quando = novos.desde ? new Date(novos.desde).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }) : '';
    showToast(`${novos.ids.length} ${novos.ids.length === 1 ? 'ponto novo' : 'pontos novos'} no mapa${quando ? ` desde ${quando}` : ' desde a sua última visita'}`);
  };
  const irNoMapaVarios = (ids: string[]) => {
    const ms = ids.map(id => MARKER[id]).filter((m): m is MapMarker => !!m);
    if (!ms.length) return;
    if (ms.length === 1) { irNoMapa(ms[0].id); return; }
    closeDrawer(); setSidebarOpen(false); setFerramenta(null); setConvite(false); setPinsHidden(false);
    setFoco(ms.map(m => m.id));
    const xs = ms.map(m => m.coordinates[0]), ys = ms.map(m => m.coordinates[1]);
    mapRef.current?.fitBounds([Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]);
    showToast(`${ms.length} lugares em destaque no mapa`);
  };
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
    if (!had && m0.subcategory === 'principal' && m0.chapter !== undefined && SPOILER.cap !== null && m0.chapter > SPOILER.cap) setCapitulo(m0.chapter); // fez: já chegou lá
    const novo = new Set(completed); if (had) novo.delete(id); else novo.add(id);
    const sub = progressoDe([m0.subcategory], novo), geral = progressoDe(ALL_SUBS, novo);
    showToast(had ? 'Marcação desfeita' : `${m0.pendente ? 'Encontrado' : 'Concluído'}! ${SUB[m0.subcategory].label}: ${sub.done} de ${sub.total} · geral ${geral.done} de ${geral.total}`);
  }, [completed, showToast, setCapitulo]);
  const setNote = useCallback((id: string, text: string) => setNotes(prev => {
    const n = { ...prev }; if (text) n[id] = text.slice(0, 2000); else delete n[id]; return n;
  }), []);

  // marcadores pessoais
  const startPlacing = () => { closeDrawer(); closeSidebarOnMobile(); setPlacing(true); };
  const onMapClick = (c: Coords) => {
    if (toque === 'aqui') { setAqui(c); setToque(null); setFerramenta('aqui'); return; }
    if (toque === 'achei') { setAcheiPonto(c); setToque(null); setFerramenta('achei'); return; }
    if (moving) { moveMarker(moving, c); return; }
    if (placingRef.current) { setPlacing(false); setCustomEdit({ coordinates: c }); return; }
    if (editor) { closeDrawer(); setEditorTarget({ coordinates: c }); return; }
    if (foco.length) setFoco([]); // tocou no mapa: tira o destaque
  };
  const pedirToque = (t: 'aqui' | 'achei' | null) => { setToque(t); if (t) { closeDrawer(); closeSidebarOnMobile(); } };
  const fitPontos = (cs: Coords[]) => {
    if (!cs.length) return;
    const xs = cs.map(c => c[0]), ys = cs.map(c => c[1]);
    mapRef.current?.fitBounds([Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]);
  };
  const confirmarAchei = () => {
    if (!acheiSub || !acheiPonto) return;
    const s = SUB[acheiSub], pend = itensDaSub(acheiSub).pendentes.find(m => !completed.has(m.id) && !m.tags?.includes('missao'));
    if (pend) setCompleted(prev => new Set(prev).add(pend.id));
    setCustomMarkers(prev => [...prev, { id: `achei-${Date.now().toString(36)}`, title: `Achei: ${s.item ?? s.label}`, note: 'Marcado por você com "Achei aqui".', color: CATEGORY[s.category].color, coordinates: acheiPonto, createdAt: new Date().toISOString() }]);
    const dados = { tipo: 'achei-aqui', subcategoria: acheiSub, coordenadas: acheiPonto, criadoEm: new Date().toISOString() };
    const ok = () => showToast('Achado salvo e enviado para a comunidade conferir. Obrigado!'), falhou = () => showToast('Achado salvo no seu mapa. Não deu para enviar agora.');
    if (CLOUD_ENABLED) sendCloudReport({ marker_id: `achei:${acheiSub}`, tipo: 'Achei aqui', descricao: `${s.label} em [${acheiPonto.join(', ')}]`, dados }).then(ok, falhou);
    else if (REPORT_ENDPOINT) fetch(REPORT_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(dados) }).then(r => (r.ok ? ok() : falhou()), falhou);
    else navigator.clipboard?.writeText(JSON.stringify(dados, null, 2)).then(() => showToast('Achado salvo no seu mapa. O texto foi copiado para você mandar.'), () => showToast('Achado salvo no seu mapa.'));
    setAcheiPonto(null); setAcheiSub(null);
  };
  const meuLink = () => {
    codificarIds([...completed]).then(code => navigator.clipboard.writeText(`${location.href.split('#')[0]}#amigo=${code}`))
      .then(() => showToast(`Link copiado com seus ${completed.size} achados: mande para o seu amigo`), () => showToast('Não foi possível gerar o link'));
  };
  // abriu o link de um amigo (#amigo=…): compara e limpa o endereço
  useEffect(() => {
    const h = location.hash.match(/^#amigo=([\w-]+)$/);
    if (!h) return;
    decodificarIds(h[1]).then(ids => { setAmigo({ ids: new Set(ids) }); setFerramenta('comparar'); history.replaceState(null, '', location.pathname + location.search); },
      () => showToast('Não deu para ler o link do amigo'));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  // segunda tela: tela sempre acesa (quando o navegador deixa), painel fechado e pins maiores
  useEffect(() => {
    if (!segundaTela) return;
    let lock: { release(): Promise<void> } | null = null, vivo = true;
    const pedir = () => (navigator as Navigator & { wakeLock?: { request(t: 'screen'): Promise<{ release(): Promise<void> }> } }).wakeLock?.request('screen').then(l => { if (vivo) lock = l; else void l.release(); }).catch(() => {});
    void pedir();
    const volta = () => { if (document.visibilityState === 'visible') void pedir(); };
    document.addEventListener('visibilitychange', volta);
    return () => { vivo = false; document.removeEventListener('visibilitychange', volta); void lock?.release(); };
  }, [segundaTela]);
  const toggleSegundaTela = () => setSegundaTela(v => {
    if (!v) { setSidebarOpen(false); showToast('Segunda tela: a tela fica acesa e os pins ficam maiores. No celular, abra este mesmo endereço e deixe ao lado da TV.'); }
    return !v;
  });
  const openCustom = (id: string) => {
    const c = customMarkers.find(x => x.id === id); if (!c) return;
    closeSidebarOnMobile(); mapRef.current?.flyToPoint(c.coordinates); setCustomEdit({ coordinates: c.coordinates, id });
  };
  const saveCustom = (data: { title: string; note: string; color: string }) => {
    if (!customEdit) return;
    const editId = customEdit.id;
    if (editId) setCustomMarkers(prev => prev.map(c => (c.id === editId ? { ...c, ...data } : c)));
    else setCustomMarkers(prev => [...prev, { id: 'meu-' + Date.now().toString(36), coordinates: customEdit.coordinates, createdAt: new Date().toISOString(), ...data }]);
    setMeusOcultos(false);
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
  /** Limpa os filtros (região, busca, status, capítulo). As camadas ligadas ficam: são o que o jogador escolheu ver. */
  const clearFilters = (resetTab = false) => {
    setRegion('todas'); setQuery(''); setStatus('todos'); setPinsHidden(false); setChapter(null); setSoComFoto(false); setSoUltimate(false); setRefino(null);
    if (resetTab) setTab('leonida');
    mapRef.current?.reset();
  };
  // o que mostrar (barra de filtros, convite do mapa limpo e painel)
  const mostrar = () => { setPinsHidden(false); setConvite(false); setMeusOcultos(false); setFoco([]); };
  const mostrarImportantes = () => { setHiddenSubs(new Set(OCULTAS_PADRAO)); mostrar(); setTab('leonida'); };
  const mostrarTudo = () => { setHiddenSubs(new Set()); mostrar(); setTab('leonida'); };
  /** Limpar mapa: tira todos os pins (camadas, busca, destaque, rota, "estou aqui" e marcadores pessoais), sem convite. */
  const limparMapa = () => {
    setHiddenSubs(new Set(ALL_SUBS)); setSoDoAmigo(false); setQuery(''); setFoco([]); setRota(null); setAqui(null);
    setMeusOcultos(true); setConvite(false); setRegion('todas'); setChapter(null); setPinsHidden(false); setTab('leonida'); setRefino(null); setSoComFoto(false); setSoUltimate(false); setCalor(false);
    closeDrawer();
    showToast('Mapa limpo');
  };
  const continuarDeOndeParei = () => {
    if (!ultimaSelecao) return;
    const v = new Set(ultimaSelecao);
    setHiddenSubs(new Set(ALL_SUBS.filter(s => !v.has(s)))); mostrar();
  };
  /** Chip da barra de filtros: mostra só aquele grupo (Shift, Ctrl ou ⌘ somam ao que já está). Tocar de novo no chip ativo limpa. */
  /** Filtro fino (segunda linha): mostra só aquilo dentro do grupo e enquadra os pins. */
  const escolherRefino = (id: string | null) => {
    setRefino(id); setFoco([]);
    const o = id ? opcoesRefinoAtivas.find(x => x.id === id) : null;
    if (!o || !grupoAtivo) return;
    const ms = markersData.filter(m => grupoAtivo.subs.includes(m.subcategory) && o.teste(m) && (region === 'todas' || m.region === region));
    if (ms.length > 1) fitPontos(ms.map(m => m.coordinates)); else if (ms.length === 1) mapRef.current?.flyTo(ms[0], { perto: true });
    showToast(`${o.label}: ${o.n} no mapa`);
  };
  /** Carros raros e escondidos: mostra os veículos com o filtro "raros" (ou o pedido) e enquadra só os raros. */
  const verRaros = (qual = 'raros') => {
    const carros = GRUPOS_FILTRO.find(x => x.id === 'carros')!;
    if (rarosAtivo && refino === qual) { limparMapa(); return; }
    const teste = qual === 'raros-secreto' ? (m: MapMarker) => raridadeDoPin(m) === 'secreto' : qual === 'raros-variante' ? (m: MapMarker) => raridadeDoPin(m) === 'raro' : (m: MapMarker) => !!raridadeDoPin(m);
    if (grupoAtivo?.id === 'carros') setRefino(qual);
    else { refinoPendente.current = qual; const set = new Set(carros.subs.filter(subTemConteudo)); setHiddenSubs(new Set(ALL_SUBS.filter(x => !set.has(x)))); }
    setTab('leonida'); mostrar(); setFoco([]); closeDrawer();
    const ms = markersData.filter(m => teste(m) && (region === 'todas' || m.region === region));
    if (ms.length > 1) fitPontos(ms.map(m => m.coordinates)); else if (ms.length === 1) mapRef.current?.flyTo(ms[0], { perto: true });
    showToast(`Carros raros e escondidos: ${ms.length} no mapa`);
  };
  const escolherGrupo = (g: { subs: SubcategoryId[]; label: string }, somar: boolean) => {
    const subs = g.subs.filter(subTemConteudo), set = new Set(subs);
    setTab('leonida');
    if (somar) { const on = subs.every(x => !hiddenSubs.has(x)); setSubsVisible(subs, !on); mostrar(); return; }
    if (ALL_SUBS.every(x => hiddenSubs.has(x) !== set.has(x))) { limparMapa(); return; }
    solo(subs, g.label);
  };
  const abrirFerramenta = (f: Ferramenta | null) => { setFerramenta(f); if (!f) setToque(null); else { setSidebarOpen(false); setConvite(false); } };
  const alternarPainel = () => { const abrir = !sidebarOpen; setSidebarOpen(abrir); if (abrir) setFerramenta(null); };
  /** Trocar de aba: abre a lista da aba e deixa no mapa só o daquela aba (Mapa não mexe no que está ligado). */
  const mudarAba = (t: SidebarTab) => {
    if (isMobile && t === tab && sidebarOpen && t !== 'leonida') { setSidebarOpen(false); return; } // celular: tocar de novo na aba fecha a lista
    setTab(t); setConvite(false);
    if (t === 'leonida') return;
    setFerramenta(null); setSidebarOpen(true); closeDrawer();
    if (t !== 'veiculos') solo(SUBS_DA_ABA(t), TABS.find(x => x.id === t)?.label ?? ''); // Veículos é o catálogo: o mapa fica como está
  };
  const toggleStress = (v: boolean) => { setStress(v); if (v) showToast(`${STRESS_COUNT} pins de teste adicionados ao mapa`); };
  /** Mostra só estas subcategorias (Destaques, Meus atalhos, "Só esta"). */
  const solo = (ids: SubcategoryId[], label: string) => {
    const set = new Set(ids);
    setHiddenSubs(new Set(ALL_SUBS.filter(s => !set.has(s)))); mostrar();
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

  // voltou do link do e-mail (ou do Google): avisa se entrou ou o que deu errado
  useEffect(() => {
    if (!RETORNO_LOGIN) return;
    const r = RETORNO_LOGIN; RETORNO_LOGIN = null;
    const t = setTimeout(() => showToast(r.ok ? `Pronto! Seu progresso agora fica salvo na conta ${r.email}` : r.msg), 600);
    return () => clearTimeout(t);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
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
        if (ferramenta && !toque) { setFerramenta(null); return; }
        if (sidebarOpen) { setSidebarOpen(false); return; }
      }
      const tag = (document.activeElement as HTMLElement | null)?.tagName;
      if (modal || customEdit || reportFor || editorTarget || tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === '/') { e.preventDefault(); searchRef.current?.focus(); }
      else if (e.key === '?') { e.preventDefault(); setModal('ajuda'); }
      else if ((e.key === 'n' || e.key === 'N') && selectedRef.current && proximoRef.current) { e.preventDefault(); openMarker(proximoRef.current.id); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [modal, customEdit, reportFor, editorTarget, moving, closeDrawer, isMobile, sidebarOpen, ferramenta, toque, openMarker]);

  const selected = findMarker(selectedId) ?? null;
  // ficha: o que falta perto daqui e o próximo da mesma camada (botão Próximo e atalho N)
  const pertoDaqui = useMemo(() => (selected ? faltandoPerto(selected, completed) : undefined), [selected, completed, dataVersion]); // eslint-disable-line react-hooks/exhaustive-deps
  const proximoRef = useRef<MapMarker | null>(null);
  proximoRef.current = pertoDaqui?.proximo ?? null;
  const progAll = useMemo(() => progressoDe(ALL_SUBS, completed), [completed, dataVersion]); // eslint-disable-line react-hooks/exhaustive-deps
  const done = progAll.done;
  const editing = customEdit?.id ? customMarkers.find(c => c.id === customEdit.id) : undefined;
  const pctAll = progAll.pct;
  const editingMarker = editorTarget?.id ? MARKER[editorTarget.id] ?? VEICULO[editorTarget.id] : undefined;
  const movingMarker = moving ? MARKER[moving] : undefined;
  const painelAberto = sidebarOpen || (!!ferramenta && !editor && !placing && !moving);
  const esquerda = isMobile ? 12 : painelAberto ? 84 + 372 : 84, direita = !isMobile && selected ? 504 : 12;
  const bannerLeft = isMobile ? 0 : esquerda - direita;
  const DOCK_BAIXO = 84; // celular: espaço do dock no rodapé
  const banner = movingMarker ? { icon: Move, text: <>Clique no novo local de <b className="text-[#00F0FF]">{movingMarker.title}</b></>, actions: null, cancel: () => setMoving(null) }
    : placing ? { icon: MapPinPlus, text: 'Clique no mapa para posicionar seu marcador', actions: null, cancel: () => setPlacing(false) }
    : toque ? { icon: toque === 'aqui' ? LocateFixed : MapPinPlus, text: toque === 'aqui' ? 'Toque no mapa onde você está no jogo' : 'Toque no mapa onde você achou o item', actions: null, cancel: () => setToque(null) }
    : editor ? { icon: PencilLine, text: isMobile ? 'Editor: toque no mapa para criar' : 'Modo editor · clique no mapa para criar uma marcação', cancel: null,
        actions: <>
          <button onClick={() => setModal('dados')} className={cx('inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border border-[#272B4D] px-3 text-[13px] hover:bg-white/10', FOCUS)}><Database size={15} className="text-[#00F0FF]" /><span className="hidden sm:inline">Dados e mapa-base</span><span className="sm:hidden">Dados</span></button>
          <button onClick={() => toggleEditor(false)} className={cx('inline-flex h-9 shrink-0 items-center rounded-xl border border-[#272B4D] px-3 text-[13px] hover:bg-white/10', FOCUS)}>Sair</button>
        </> }
    : null;
  const navBtn = `inline-flex h-11 shrink-0 items-center gap-2 rounded-xl border border-[#272B4D] bg-white/[.04] px-2.5 text-sm sm:px-3 font-semibold transition hover:border-[#3A3F6A] hover:bg-white/10 ${FOCUS}`;
  const dockItens: (DockItem | 'sep')[] = [
    { id: 'camadas', label: 'Camadas e listas', curto: 'Camadas', icon: Layers, on: sidebarOpen, run: alternarPainel },
    ...FERRAMENTAS.map(([f, label, icon]): DockItem => ({ id: f, ferramenta: f, label, curto: FERRAMENTA_CURTA[f], icon, on: ferramenta === f,
      marca: f === 'rota' ? !!rota : f === 'aqui' ? !!aqui : f === 'comparar' ? !!amigo : false, run: () => abrirFerramenta(ferramenta === f ? null : f) })),
    { id: 'calor', label: calor ? 'Esconder o mapa de calor' : 'Mapa de calor: onde falta mais coisa', curto: 'Calor', icon: Flame, on: calor,
      run: () => { const v = !calor; setCalor(v); setConvite(false); if (v) showToast(algumaLigada ? 'Mapa de calor: quanto mais quente, mais coisa faltando nas camadas ligadas' : 'Mapa de calor: quanto mais quente, mais coisa faltando para os 100%'); } },
    'sep',
    ...(isMobile ? [] : [{ id: 'marcador', label: placing ? 'Cancelar marcador pessoal' : 'Criar marcador pessoal', curto: 'Marcador', icon: Star, on: placing, run: () => (placing ? setPlacing(false) : startPlacing()) }]),
    { id: 'segunda', label: 'Segunda tela', curto: 'Segunda tela', icon: MonitorSmartphone, on: segundaTela, run: toggleSegundaTela },
    ...(isMobile ? [] : [
      { id: 'pins', label: pinsHidden ? 'Mostrar os pins' : 'Esconder os pins', curto: 'Pins', icon: pinsHidden ? EyeOff : Eye, on: pinsHidden, run: () => setPinsHidden(h => !h) },
      { id: 'ajuda', label: 'Dúvidas e atalhos', curto: 'Ajuda', icon: CircleHelp, run: () => setModal('ajuda') },
    ]),
  ];
  // mapa de calor: o que falta nas camadas ligadas (com o mapa limpo, tudo o que conta para os 100%)
  const pontosCalor = useMemo(() => {
    if (!calor) return null;
    const base = algumaLigada || query.trim() ? visibleMarkers : markersData;
    return base.filter(m => contaNoProgresso(m) && !completed.has(m.id) && !m.pendente && !m.semLocal).map(m => m.coordinates);
  }, [calor, algumaLigada, query, visibleMarkers, completed, dataVersion]); // eslint-disable-line react-hooks/exhaustive-deps
  const mapaVazio = convite && !pinsHidden && !algumaLigada && !query.trim() && !foco.length;

  return (
    <SpoilerCtx.Provider value={spoilerValor}>
    <div className="ff-body no-scroll fixed inset-0 h-[100dvh] w-screen bg-[#070913] text-[#F4F2FF] antialiased" data-segunda={segundaTela || undefined}>
      <style>{GLOBAL_CSS}</style>

      {/* ---------- Mapa em tela cheia, com o HUD flutuando por cima ---------- */}
      <main className="no-scroll absolute inset-0">
        <MapViewport ref={mapRef} markers={visibleMarkers} completed={completed} selectedId={selectedId ?? (foco.length === 1 ? foco[0] : null)} destaques={focoSet} layer={layer} onLayer={setLayer}
          hud={{ top: hud.filtros, left: esquerda, bottom: isMobile ? DOCK_BAIXO : 24 }} drawerOpen={!!selected} pinsHidden={pinsHidden} isMobile={isMobile} clustering={clustering} onSelect={openMarker} onReady={onReady}
          customMarkers={meusOcultos ? [] : customMarkers} noteIds={noteIds} placing={placing} onMapClick={onMapClick} onCustomSelect={openCustom}
          crosshair={placing || editor || !!moving || !!toque} baseImage={baseImage} tiles={tiles} tilesDown={!officialBase || tilesStatus === 'falhou'}
          waitTiles={officialBase && layer !== 'poster' && tilesStatus === 'testando'} canvasMode={!pinsHidden && !clustering && visibleMarkers.length > 300}
          rota={rota ? [rota.inicio, ...rota.ids.map(id => MARKER[id]?.coordinates).filter((c): c is Coords => !!c)] : null} aqui={aqui} calor={pontosCalor}
          empty={(pinsHidden || mapaVazio || (visibleMarkers.length === 0 && algumaLigada)) && !placing && !editor && !toque && (
            // centralizado no espaço livre entre os filtros e o dock; em tela baixa, encolhe e rola por dentro
            <div className="pointer-events-none absolute inset-x-0 z-10 flex items-center justify-center px-3"
              style={isMobile ? { top: hud.filtros + 8, bottom: DOCK_BAIXO + 8 } : { top: hud.filtros + 8, bottom: 24, paddingLeft: esquerda, paddingRight: direita }}>
            <div data-ui data-convite={mapaVazio || undefined} className={cx('sem-barra pointer-events-auto relative flex max-h-full w-[min(420px,100%)] flex-col items-center gap-3 overflow-y-auto rounded-[22px] px-6 py-6 text-center [@media(max-height:700px)]:gap-2 [@media(max-height:700px)]:py-4', PANEL)}>
              {pinsHidden ? <>
                <b>Todos os pins estão ocultos.</b>
                <button className={navBtn} onClick={() => setPinsHidden(false)}>Mostrar pins</button>
              </> : mapaVazio ? <>
                <button onClick={() => setConvite(false)} aria-label="Fechar e ver só o mapa" className={cx('absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-lg text-[#C4C2E0] hover:bg-white/10 hover:text-[#F4F2FF]', FOCUS)}><X size={18} /></button>
                <span className="[@media(max-height:700px)]:hidden"><LogoCorre size={54} /></span>
                <h2 className="ff-display m-0 text-[30px] leading-none tracking-[.04em] [@media(max-height:700px)]:pr-8 [@media(max-height:700px)]:text-[26px]">O QUE VOCÊ QUER VER?</h2>
                <p className="m-0 max-w-[330px] text-[14px] leading-snug text-[#C4C2E0] [@media(max-height:700px)]:hidden">O mapa começa limpo. Ligue só o que interessa agora: pela barra de cima, pela busca ou pelas ferramentas{isMobile ? ' de baixo' : ' do lado'}.</p>
                <div className="mt-1 grid w-full gap-2">
                  <button className={cx(PRIMARY, 'h-12 w-full text-[15px]')} onClick={mostrarImportantes} data-convite-acao="importantes"><Star size={18} />Só os importantes</button>
                  {ultimaSelecao && <button className={cx(navBtn, 'h-12 w-full justify-center')} onClick={continuarDeOndeParei} data-convite-acao="continuar"><RotateCcw size={17} className="text-[#00F0FF]" />Continuar de onde parei <span className="font-medium text-[#9A98BE]">· {ultimaSelecao.filter(subTemConteudo).length} camadas</span></button>}
                  <button className={cx(navBtn, 'h-12 w-full justify-center')} onClick={mostrarTudo} data-convite-acao="tudo"><Layers size={17} className="text-[#00F0FF]" />Mostrar tudo</button>
                  <button className={cx('h-10 w-full rounded-xl text-sm font-semibold text-[#C4C2E0] underline-offset-4 hover:text-[#F4F2FF] hover:underline', FOCUS)} onClick={() => setConvite(false)} data-convite-acao="so-mapa">Só o mapa, sem nenhum pin</button>
                </div>
                <Apoio onPix={copiarPix} onQr={() => setModal('pix')} />
              </> : <>
                <b>Nenhuma marcação com esses filtros.</b>
                <button className={navBtn} onClick={() => clearFilters()}>Limpar filtros</button>
              </>}
            </div>
            </div>
          )} />

        {/* ---------- HUD: barra do topo ---------- */}
        <header ref={topoRef} data-ui className={cx('vidro absolute z-50 flex items-center rounded-[18px]', isMobile ? 'left-2 right-2 top-2 gap-1.5 p-1.5' : 'left-3 right-3 top-3 gap-3 py-2 pl-2.5 pr-2.5')}>
          <a href="#" onClick={e => { e.preventDefault(); clearFilters(true); closeDrawer(); }} className={cx('flex shrink-0 items-center gap-1 rounded-lg', FOCUS)} aria-label="O Corre, mapa 100% do GTA VI — voltar à visão geral">
            <LogoCorre size={isMobile ? 36 : 44} />
            <span className={cx('leading-none', isMobile ? 'sr-only' : 'hidden xl:block')}>
              <span className="ff-display block -skew-x-[8deg] text-[28px] italic tracking-[.02em]">CORRE</span>
              <span className="mt-0.5 block whitespace-nowrap text-[10.5px] font-bold tracking-[.14em] text-[#FFB84D]">MAPA 100% · GTA VI</span>
            </span>
          </a>
          {!isMobile && <nav role="tablist" aria-label="Partes do mapa" className="flex shrink-0 gap-1 rounded-xl bg-white/[.05] p-1">
            {TABS.map(t => (
              <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => mudarAba(t.id)} data-aba={t.id}
                className={cx('h-9 shrink-0 whitespace-nowrap rounded-[9px] font-bold transition', FOCUS, isMobile ? 'px-2.5 text-[12.5px]' : 'px-3 text-[14px] xl:px-3.5',
                  tab === t.id ? 'bg-[#F4F2FF] text-[#0B0B18]' : 'text-[#C4C2E0] hover:bg-white/5 hover:text-[#F4F2FF]')}>
                {t.curto && !largo ? <><span className="sr-only">{t.label}</span><span aria-hidden="true">{t.curto}</span></> : t.label}
              </button>
            ))}
          </nav>}
          <div className={isMobile ? 'flex min-w-0 flex-1 gap-1.5' : 'min-w-0 flex-1'}>
            <div className="min-w-0 flex-1">
              <SearchBox query={query} setQuery={setQuery} completed={completed} customMarkers={customMarkers} inputRef={searchRef} isMobile={isMobile} dataVersion={dataVersion}
                onPick={h => (h.kind === 'marker' ? openMarker(h.m.id) : openCustom(h.c.id))} />
            </div>
            {isMobile && cloud.enabled && <BotaoConta cloud={cloud} compacto onClick={() => setModal('conta')} />}
          </div>
          <button onClick={() => setModal('progresso')} title="Seu progresso rumo aos 100%" aria-label={`Progresso: ${pctAll}% de Leonida`} data-progresso
            className={cx('flex shrink-0 items-center rounded-xl px-1 py-0.5 transition hover:bg-white/5', FOCUS)}>
            <AnelProgresso pct={pctAll} compacto={isMobile || !largo} />
          </button>
          {!isMobile && (
            <button className={ICON_BTN} onClick={() => setModal('save')} title="Exportar ou importar progresso (JSON)" aria-label="Exportar ou importar progresso">
              <FileJson size={18} className="text-[#00F0FF]" />
            </button>
          )}
          {!isMobile && cloud.enabled && <BotaoConta cloud={cloud} compacto={!largo} onClick={() => setModal('conta')} />}
        </header>

        {/* ---------- HUD: barra de filtros ---------- */}
        <BarraFiltros barRef={filtrosRef} hiddenSubs={hiddenSubs} status={status} onStatus={setStatus} onGrupo={escolherGrupo}
          grupoAtivo={grupoAtivo} opcoes={opcoesRefinoAtivas} refino={refinoAtual?.id ?? null} onRefino={escolherRefino}
          region={region} onRegion={changeRegion} soComFoto={soComFoto} onSoComFoto={setSoComFoto} soUltimate={soUltimate} onSoUltimate={setSoUltimate}
          onImportantes={mostrarImportantes} onTudo={mostrarTudo} onLimpar={limparMapa}
          novos={novos.ids.length} novosAtivo={novosAtivo} onNovos={verNovos}
          raros={totalRaros} rarosAtivo={rarosAtivo} onRaros={() => verRaros()}
          style={{ top: hud.topo + 8, left: isMobile ? 8 : 12, right: isMobile ? 8 : direita }} />

        {banner && (
          <div role="status" style={{ left: `calc(50% + ${bannerLeft / 2}px)`, top: hud.filtros + 8 }}
            className={cx('absolute z-[46] flex max-w-[calc(100%_-_24px)] -translate-x-1/2 items-center gap-2.5 rounded-2xl py-2 pl-4 pr-2 text-sm font-semibold transition-[left] duration-300', PANEL)}>
            <banner.icon size={18} className="shrink-0 text-[#FF2A85]" />
            <span className="min-w-0">{banner.text}</span>
            {banner.actions}
            {banner.cancel && <button onClick={banner.cancel} className={cx('h-9 shrink-0 rounded-xl border border-[#272B4D] px-3 text-[13px] hover:bg-white/10', FOCUS)}>Cancelar</button>}
          </div>
        )}

        {novaVersao && !banner && !modal && !selected && (
          <div data-ui data-aviso-versao style={{ left: `calc(50% + ${bannerLeft / 2}px)`, top: hud.filtros + 8 + (calor && isMobile ? 46 : 0) }}
            className={cx('absolute z-[46] flex max-w-[calc(100%_-_24px)] -translate-x-1/2 items-center gap-1 rounded-2xl py-1.5 pl-1.5 pr-1.5 text-sm font-semibold', PANEL)}>
            <button onClick={abrirNovidades} className={cx('flex min-w-0 items-center gap-2 rounded-xl py-1 pl-2 pr-3 hover:bg-white/5', FOCUS)}>
              <Megaphone size={17} className="shrink-0 text-[#FFB84D]" />
              <span className="min-w-0 truncate">O Corre {VERSAO}: <span className="text-[#FFB84D]">veja as novidades</span></span>
            </button>
            <button onClick={versaoVista} className={cx('grid h-8 w-8 shrink-0 place-items-center rounded-xl text-[#C4C2E0] hover:bg-white/10 hover:text-[#F4F2FF]', FOCUS)} aria-label="Dispensar o aviso de novidades"><X size={15} /></button>
          </div>
        )}

        {/* ---------- HUD: dock, painel da ferramenta, painel de camadas e legenda ---------- */}
        {isMobile ? (
          <>
            <BarraCelular itens={[
              { id: 'camadas', label: 'Camadas e listas', curto: 'Camadas', icon: Layers, on: sidebarOpen && tab === 'leonida', run: () => { setMais(false); if (sidebarOpen && tab === 'leonida') setSidebarOpen(false); else { setTab('leonida'); setFerramenta(null); setSidebarOpen(true); } } },
              { id: 'veiculos', aba: 'veiculos', label: 'Veículos', curto: 'Veículos', icon: Car, on: sidebarOpen && tab === 'veiculos', run: () => { setMais(false); mudarAba('veiculos'); } },
              { id: 'colecionaveis', aba: 'colecionaveis', label: 'Colecionáveis', curto: 'Coleção', icon: Gem, on: sidebarOpen && tab === 'colecionaveis', run: () => { setMais(false); mudarAba('colecionaveis'); } },
              { id: 'easter', aba: 'easter', label: 'Easter eggs (segredos)', curto: 'Segredos', icon: Egg, on: sidebarOpen && tab === 'easter', run: () => { setMais(false); mudarAba('easter'); } },
              { id: 'roubos', aba: 'roubos', label: 'Roubos', curto: 'Roubos', icon: Vault, on: sidebarOpen && tab === 'roubos', run: () => { setMais(false); mudarAba('roubos'); } },
              { id: 'mais', label: mais ? 'Fechar o menu Mais' : 'Mais ferramentas', curto: 'Mais', icon: LayoutGrid, on: mais || !!ferramenta || calor, run: () => setMais(v => !v) },
            ]} />
            {mais && <FolhaMais baixo={DOCK_BAIXO} onClose={() => setMais(false)} itens={[
              ...dockItens.filter((it): it is DockItem => it !== 'sep' && it.id !== 'camadas'),
              { id: 'ajuda', label: 'Dúvidas e atalhos', curto: 'Ajuda', icon: CircleHelp, run: () => setModal('ajuda') },
              { id: 'novidades', label: 'Novidades', curto: 'Novidades', icon: Megaphone, marca: novaVersao, run: abrirNovidades },
              { id: 'salvar', label: 'Exportar ou importar progresso', curto: 'Salvar progresso', icon: FileJson, run: () => setModal('save') },
              ...(onInstalar ? [{ id: 'instalar', label: 'Instalar o app', curto: 'Instalar app', icon: Smartphone, run: onInstalar }] : []),
              { id: 'pix', label: 'Apoiar com Pix', curto: 'Apoiar', icon: Heart, run: () => setModal('pix') },
            ]} />}
          </>
        ) : <Dock itens={dockItens} isMobile={isMobile} top={hud.filtros + 8} />}
        {!editor && !placing && !moving && ferramenta && (
          <PainelFerramentas ativa={ferramenta} onAtiva={abrirFerramenta} isMobile={isMobile} topo={hud.filtros + 8} baixo={DOCK_BAIXO}
            base={baseFerramentas} baseImportantes={!algumaLigada} onLigar={ids => setSubsVisible(ids, true)} completed={completed} aqui={aqui} toque={toque} onToque={pedirToque}
            rota={rota} onRota={setRota} centro={() => mapRef.current?.center() ?? [500, 698]} onOpen={id => openMarker(id)} onFit={fitPontos}
            acheiSub={acheiSub} onAcheiSub={s => { setAcheiSub(s); setAcheiPonto(null); }} acheiPonto={acheiPonto} onConfirmarAchei={confirmarAchei}
            amigo={amigo} soDoAmigo={soDoAmigo} onPararAmigo={() => { setAmigo(null); setSoDoAmigo(false); }} onMeuLink={meuLink}
            onSoDoAmigo={v => {
              setSoDoAmigo(v);
              if (v && amigo) setSubsVisible([...new Set([...amigo.ids].map(id => MARKER[id]?.subcategory).filter((x): x is SubcategoryId => !!x))], true);
            }} />
        )}
        {isMobile && sidebarOpen && <div className="absolute inset-x-0 top-0 z-[44] bg-[#05020A]/55" style={{ bottom: DOCK_BAIXO }} onClick={() => setSidebarOpen(false)} />}
        <Sidebar open={sidebarOpen} tab={tab} onTab={mudarAba} completed={completed} hiddenSubs={hiddenSubs} region={region} status={status} noteIds={noteIds}
          isMobile={isMobile} topo={hud.filtros + 8} baixo={DOCK_BAIXO} onClose={() => setSidebarOpen(false)} onSave={() => setModal('save')} conta={conta}
          onRegion={changeRegion} onStatus={setStatus} onToggleSub={toggleSub} onToggleGroup={toggleGroup} onSetSubsVisible={setSubsVisible}
          onToggleDone={toggleDone} onOpenMarker={id => { closeSidebarOnMobile(); openMarker(id); }} onClearFound={clearFound}
          customMarkers={customMarkers} onOpenCustom={openCustom} onAddCustom={startPlacing}
          manualTrophies={manualTrophies} onToggleTrophy={toggleTrophy} onShowTrophy={showTrophy} onHelp={() => setModal('ajuda')} onNovidades={abrirNovidades} onPix={copiarPix} onQr={() => setModal('pix')} onInstalar={onInstalar}
          activeFilters={activeFilters} onClearFilters={() => clearFilters()} clustering={clustering} onClustering={setClustering} stress={stress} onStress={toggleStress}
          favSubs={favSubs} onToggleFav={toggleFav} onSolo={solo} chapter={chapter} onChapter={setChapter} editor={editor} onEditor={toggleEditor}
          onAddVeiculo={() => setEditorTarget({ coordinates: [0, 0], catalogo: true })} selectedId={selectedId} onIrNoMapa={irNoMapa}
          onIrNoMapaVarios={irNoMapaVarios} onRaros={q => verRaros(q)} />
        {!isMobile && !painelAberto && <div data-ui className="absolute bottom-4 z-30" style={{ left: 84 }}><Legenda /></div>}

        <PinDrawer marker={selected && escondido(selected, capitulo) ? missaoSemSpoiler(selected) : selected} onRevelar={selected && escondido(selected, capitulo) ? () => revelar(selected.id) : undefined} done={!!selected && completed.has(selected.id)} isMobile={isMobile} topo={hud.topo + 8} tiles={tiles} note={selected ? notes[selected.id] ?? '' : ''}
          onNote={t => selected && setNote(selected.id, t)} onReport={() => selected && setReportFor(selected.id)} onCopyLink={standalone ? copyLink : undefined}
          onToggleDone={() => selected && toggleDone(selected.id)} onClose={closeDrawer} onCenter={() => selected && mapRef.current?.flyTo(selected)} onOpen={openMarker}
          onIrNoMapa={irNoMapa} onIrNoMapaVarios={irNoMapaVarios} perto={pertoDaqui}
          onRotaAte={() => {
            if (!selected) return;
            const inicio = aqui ?? mapRef.current?.center() ?? [500, 698];
            setRota({ inicio, ids: [selected.id] }); fitPontos([inicio, selected.coordinates]);
            showToast(aqui ? `Rota de onde você está até ${selected.title} (em linha reta)` : `Rota do centro do mapa até ${selected.title}. Marque "Estou aqui" para sair de onde você está.`);
          }}
          editor={editor && selected && MARKER[selected.id] ? {
            onEdit: () => setEditorTarget({ coordinates: selected.coordinates, id: selected.id }),
            onMove: () => setMoving(selected.id),
            onDelete: () => deleteMarker(selected.id),
          } : editor && selected && VEICULO[selected.id] ? {
            onEdit: () => setEditorTarget({ coordinates: [0, 0], id: selected.id, catalogo: true }),
            onDelete: () => deleteVeiculo(selected.id),
          } : undefined} />
      </main>

      {modal === 'progresso' && <ProgressModal completed={completed} conta={conta} toast={showToast} onClose={() => setModal(null)} onOpen={id => { setModal(null); openMarker(id); }} />}
      {modal === 'save' && (
        <SaveModal exportText={exportText} completedCount={done} downloads={downloads} toast={showToast} onClose={() => setModal(null)}
          onImport={importSave} onReset={resetProgress} conta={conta} />
      )}
      {modal === 'ajuda' && <HelpModal onClose={() => setModal(null)} onNovidades={abrirNovidades} onPix={copiarPix} onQr={() => setModal('pix')} onInstalar={onInstalar} />}
      {modal === 'pix' && <PixModal onClose={() => setModal(null)} toast={showToast} />}
      {modal === 'instalar' && <InstalarIphoneModal onClose={() => setModal(null)} />}
      {modal === 'novidades' && <NovidadesModal onClose={() => setModal(null)} />}
      {modal === 'dados' && (
        <DatasetModal count={soProprios(markersData).length} baseImage={baseImage} downloads={downloads} toast={showToast} getExport={exportDataset}
          veiculos={{ count: veiculosData.length, getExport: () => JSON.stringify(veiculosFile(veiculosData), null, 2), onImport: t => { importVeiculos(t); setModal(null); }, onRestore: () => { void restoreVeiculos(); setModal(null); } }}
          onImport={t => { importDataset(t); setModal(null); }} onRestore={() => { void restoreDataset(); setModal(null); }}
          onImage={f => { void uploadBaseImage(f); }} onRemoveImage={removeBaseImage} onClose={() => setModal(null)} />
      )}
      {modal === 'conta' && <CloudModal cloud={cloud} toast={showToast} onClose={() => setModal(null)} />}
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
        className={cx('pointer-events-none fixed left-1/2 z-[70] w-max max-w-[min(560px,calc(100%_-_32px))] -translate-x-1/2 rounded-xl border border-[#FF2A85]/50 bg-[#12142B] px-4 py-3 font-semibold shadow-[0_12px_30px_rgba(0,0,0,.5)] transition-all duration-200',
          modal || customEdit || reportFor || editorTarget || (isMobile && (selected || sidebarOpen || ferramenta)) ? 'top-6' : isMobile ? 'bottom-[96px]' : 'bottom-6',
          toast ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0')}>
        {toast?.msg}
      </div>
    </div>
    </SpoilerCtx.Provider>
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
