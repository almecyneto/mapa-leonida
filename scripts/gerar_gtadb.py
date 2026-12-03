#!/usr/bin/env python3
"""
Gera src/gtadb-base.ts a partir do landmarks.json do gtadb.org.

  npm run gerar-gtadb -- caminho/landmarks.json   (ou: python3 scripts/gerar_gtadb.py caminho/landmarks.json [saida.ts])
  Rode na pasta do projeto. Depois, para o site publicado, gere de novo o public/data/markers.json
  (Modo editor › Dados e mapa-base › Baixar markers.json, com a cópia de trabalho limpa).

Fonte: gtadb.org e colaboradores, CC BY 4.0 (https://gtadb.org). O arquivo
vem do repositório no GitHub (não do site). Cada entrada é
[nome no jogo, [x, y] do jogo, ..., endereço real, [lat, lng], ..., tags, cor, datas].

O que sai daqui:
  - um pin por lugar útil: serviços (posto, oficina, ônibus, lojas, bares…)
    ou, se não for serviço, um prédio da camada "Prédios e endereços";
  - um pin a mais em "Roubos rápidos" para cada lugar que dá para assaltar
    (penhor, joalheria, banco, bebidas, conveniência, lanchonete);
  - a inspiração na vida real só com o NOME do lugar e a cidade: o número da
    rua fica de fora (casas particulares nunca aparecem com endereço);
  - se o gtadb tem a captura do lugar no jogo, a marca 64 nas flags: o site mostra a foto
    direto do repositório do gtadb no GitHub (só a do jogo; a foto da vida real fica de fora).
"""
import json, os, re, sys
from collections import Counter

ENTRADA = sys.argv[1] if len(sys.argv) > 1 else 'landmarks.json'
SAIDA = sys.argv[2] if len(sys.argv) > 2 else 'src/gtadb-base.ts'

# Conversão: coordenadas do jogo -> unidades do mapa (pôster 1000 x 1396),
# a mesma afinidade usada pelos blocos do gtadb no App.tsx.
AX, BX, AY, BY = 0.447038, 175.4749, 0.446994, 174.9066
def mundo(g):
    p0x = (g[0] + 16384) / 32
    p0y = (16384 - g[1]) / 32
    return round((p0x - BX) / AX, 1), round((p0y - BY) / AY, 1)

d = json.load(open(ENTRADA, encoding='utf-8'))

# Títulos já presentes no mapa (110 lugares do mapa oficial): não duplica,
# só acrescenta a inspiração real ao pin existente.
PL = set()
try:
    for m in re.finditer(r"pl\('[a-z]+', '((?:[^'\\]|\\.)+)'", open('src/App.tsx', encoding='utf-8').read()):
        PL.add(m.group(1).replace("\\'", "'").lower())
except FileNotFoundError:
    pass

GENERICO = {  # nomes genéricos em inglês -> PT-BR
    'bus stop': 'Ponto de ônibus', 'gas station': 'Posto de gasolina', 'train station': 'Estação de trem',
    'metro station': 'Estação de metrô', 'metro mover station': 'Estação do Metromover', 'pawn shop': 'Casa de penhor',
    'liquor store': 'Loja de bebidas', 'airfield': 'Campo de pouso', 'marina': 'Marina', 'hospital': 'Hospital',
    'tennis court': 'Quadra de tênis', 'tennis courts': 'Quadras de tênis', 'car wash': 'Lava-rápido',
    'beach volleyball': 'Vôlei de praia', 'blimp': 'Dirigível', 'bingo hall': 'Salão de bingo', 'church': 'Igreja',
    'casino': 'Cassino', 'lighthouse': 'Farol', 'pier': 'Píer', 'park': 'Parque', 'warehouse': 'Galpão',
    'sculpture': 'Escultura', 'underwater ruins': 'Ruínas submersas', 'motorcycle customs shop': 'Oficina de motos',
    'prison': 'Presídio', 'main gate': 'Portão principal', 'airport': 'Aeroporto',
}
SEM_NOME = {  # título para entradas sem nome ("?") por subcategoria
    'penhor': 'Casa de penhor', 'conveniencia': 'Loja de conveniência', 'onibus': 'Ponto de ônibus', 'trem': 'Estação',
    'aeroporto': 'Campo de pouso', 'marina': 'Marina', 'beleza': 'Salão de beleza', 'casual': 'Loja de roupas', 'calcado': 'Loja de calçados',
    'tatuagem': 'Estúdio de tatuagem', 'eletronico': 'Loja de eletrônicos', 'tuning': 'Oficina', 'repintura': "Pay 'n' Spray",
    'loja-armas': 'Loja de armas', 'policia': 'Delegacia', 'comida-rua': 'Barraca de comida', 'cafe': 'Café e lanches',
    'restaurante': 'Restaurante', 'bar': 'Bar', 'ponto': 'Marco', 'lanchonete': 'Lanchonete', 'posto': 'Posto de gasolina',
    'boate': 'Boate', 'hospital': 'Hospital', 'academia': 'Academia', 'lavajato': 'Lava-rápido', 'garagem': 'Garagem',
    'curiosidade': 'Curiosidade', 'escultura': 'Escultura', 'golfe': 'Golfe', 'autodromo': 'Pista', 'esconderijo': 'Esconderijo',
}
INFRA = {  # nomes genéricos de infraestrutura que não entram na camada de prédios
    'bridge', 'train bridge', 'parking lot', 'parking garage', 'prison building', 'lake', 'water tower', 'train tunnel',
    'tunnel', 'construction site', 'tank', 'cell tower', 'radio tower', 'radio mast', 'guard booth', 'footbridge', 'lock',
    'public restrooms', 'turn', 'transformer station', 'water tank', 'electric substation', 'interchange', 'runway',
    'boat ramp', 'pool', 'cabin', 'grandstands', 'lifeguard tower', 'river', 'canal', 'billboard', 'sign', 'fence',
    'gate', 'shed', 'barn', 'silo', 'dock', 'jetty', 'overpass', 'underpass', 'ramp', 'road', 'track', 'tower',
}
# prédio sem nome entra só com foto e uma destas tags (3.21): dá para entrar ou é um lugar que o jogador procura
INTERESSA_SEM_NOME = {'enterable', 'retail', 'hotel', 'leisure', 'landmark', 'restaurant', 'government', 'office', 'public'}

TIPO_TAG = [  # tag do gtadb -> "Tipo" (o primeiro que bater)
    ('hotel', 'Hotel'), ('government', 'Prédio público'), ('residential', 'Residencial'), ('office', 'Escritórios'),
    ('restaurant', 'Restaurante'), ('retail', 'Comércio'), ('industrial', 'Industrial'), ('leisure', 'Lazer'),
    ('transportation', 'Transporte'), ('natural', 'Natureza'), ('landmark', 'Marco'), ('church', 'Igreja'),
    ('agriculture', 'Rural'), ('public', 'Espaço público'), ('construction', 'Em obras'),
]
TIPOS = [t for _, t in TIPO_TAG]

SERVICO = [  # (teste, categoria, subcategoria), na ordem
    (lambda n, t: '#gas' in t or re.search(r'\bgas station\b|\bgas\b', n), 'servicos-auto', 'posto'),
    (lambda n, t: '#modshop' in t or '#bikeshop' in t, 'servicos-auto', 'tuning'),
    (lambda n, t: "#pay'n'spray" in t, 'servicos-auto', 'repintura'),
    (lambda n, t: '#carwash' in t or n == 'car wash', 'servicos-auto', 'lavajato'),
    (lambda n, t: '#garage' in t, 'servicos-auto', 'garagem'),
    (lambda n, t: '#bus' in t or n == 'bus stop', 'transporte', 'onibus'),
    (lambda n, t: {'#train', '#metro', '#metromover'} & t or re.search(r'train station|metro station|metro mover', n), 'transporte', 'trem'),
    (lambda n, t: '#marina' in t or n == 'marina', 'transporte', 'marina'),
    (lambda n, t: ({'#airport', '#airbase'} & t or re.search(r'\bairfield\b|\bairport\b', n)) and not re.search(r'tower|hangar|terminal', n), 'lugares', 'aeroporto'),
    (lambda n, t: '#guns' in t or 'ammu-nation' in n, 'servicos', 'loja-armas'),
    (lambda n, t: '#gym' in t, 'servicos', 'academia'),
    (lambda n, t: {'#nightclub', '#stripclub'} & t, 'servicos', 'boate'),
    (lambda n, t: '#safehouse' in t, 'servicos', 'esconderijo'),
    (lambda n, t: '#hospital' in t or re.search(r'\bhospital\b|medical center', n), 'servicos', 'hospital'),
    (lambda n, t: {'#police', '#jail'} & t or re.search(r'\bpolice\b|sheriff', n), 'servicos', 'policia'),
    (lambda n, t: '#clothes' in t or re.search(r'\bbinco\b|ponsonbys', n), 'estilo', 'casual'),
    (lambda n, t: '#shoes' in t, 'estilo', 'calcado'),
    (lambda n, t: '#hair' in t or re.search(r'barber|salon', n), 'estilo', 'beleza'),
    (lambda n, t: '#tattoos' in t or 'tattoo' in n, 'estilo', 'tatuagem'),
    (lambda n, t: '#electronics' in t, 'estilo', 'eletronico'),
    (lambda n, t: {'#bar', '#drinks'} & t, 'comida', 'bar'),
    (lambda n, t: '#vendor' in t, 'comida', 'comida-rua'),
    (lambda n, t: {'#food', '#fastfood'} & t or 'fastfood' in t, 'comida', 'cafe'),
    (lambda n, t: 'restaurant' in t, 'comida', 'restaurante'),
    (lambda n, t: '#golf' in t, 'esportes', 'golfe'),
    (lambda n, t: '#racetrack' in t, 'corridas', 'autodromo'),
    (lambda n, t: '#curiosity' in t, 'turismo', 'curiosidade'),
    (lambda n, t: '#sculpture' in t or n == 'sculpture', 'turismo', 'escultura'),
    (lambda n, t: {'#landmark', '#ferriswheel', '#blimp'} & t, 'turismo', 'ponto'),
]
ROUBO = [  # (teste, subcategoria de "roubos")
    (lambda n, t: '#fence' in t or re.search(r'\bpawn\b', n), 'penhor'),
    (lambda n, t: {'#jewelry', '#diamonds'} & t or re.search(r'jewel|\bgems\b|diamond', n), 'joalheria'),
    (lambda n, t: re.search(r'\b(fleeca|lombank|bank|credit union|savings)\b', n) and not re.search(r'field|metro|car park|parking', n)
        and 'office' not in t, 'agencia'),
    (lambda n, t: re.search(r'payday|\bloans?\b|cash advance|check cashing', n), 'agiota'),
    (lambda n, t: '#liquor' in t or re.search(r'liquor|wine warehouse|\bspirits\b', n), 'bebidas'),
    (lambda n, t: {'#food', '#fastfood'} & t or 'fastfood' in t or re.search(
        r'burger shot|cluckin|taco bomb|waffle|\bdiner\b|peewees|bean machine|pizza|donut|up-n-atom', n), 'lanchonete'),
    (lambda n, t: {'#supermarket', '#gas'} & t or 'supermarket' in t or re.search(
        r'\bgas station\b|\bgas\b|24/7|\bltd\b|minimarket|mini ?mart|grocer|food (store|depot|market)|general store|variety store|'
        r'groceries|convenience|\bbodega\b|corner store|(?<!flea )\bmarket\b', n), 'conveniencia'),
]
# Agências com valor próprio publicado nos guias (as que mais rendem).
ESPECIAL = {'lombank|ocean beach': 'top', 'druthers state bank|belville': 'top'}

PAIS = {'USA': 'EUA', 'United Kingdom': 'Reino Unido', 'Germany': 'Alemanha', 'Cuba': 'Cuba', 'Bahamas': 'Bahamas'}

def inspiracao(rl):
    """Nome do lugar real + cidade, sem número de rua (nunca o endereço de uma casa)."""
    rl = (rl or '').strip()
    if not rl or rl == '?':
        return ''
    p = [x.strip() for x in rl.split(',') if x.strip()]
    if p and p[-1] in PAIS:
        p[-1] = PAIS[p[-1]]
    loc, i_loc = '', None
    for i, x in enumerate(p):
        if re.match(r'^[A-Z]{2} \d{5}', x):
            i_loc = i
    p = [re.sub(r'^[23456789CFGHJMPQRVWX]{4,8}\+[23456789CFGHJMPQRVWX]{2,3}\s*', '', x).strip() for x in p]  # plus codes
    p = [x for x in p if x]
    if not p:
        return ''
    for i, x in enumerate(p):
        if re.match(r'^[A-Z]{2} \d{5}', x):
            i_loc = i
    if i_loc is not None and i_loc >= 1:
        loc = f'{p[i_loc - 1]}, {p[i_loc][:2]}'
    else:
        q = [re.sub(r'\s*\b\d{4,5}\b\s*', ' ', x).strip() for x in p[1:]]
        q = [x for x in q if x and not re.search(r'\d', x)]
        loc = ', '.join(q[-2:])
    nome = p[0]
    tem_nome = (not re.search(r'\d', nome) and '+' not in nome and len(p) > 2
                and (i_loc is None or nome != p[i_loc - 1]))
    if tem_nome and loc:
        return f'{nome} ({loc})'
    return loc

NATURAL_RX = re.compile(r'\b(creek|bayou|bay|river|lake|island|islands|hill|swamp|inlet|canal|cove|springs?|marsh|lagoon|slough)$')
REGIOES_GRANDES = {'Vice City', 'Vice Beach', 'Leonida'}

def bairro(partes):
    if len(partes) < 2:
        return ''
    if partes[-1] in REGIOES_GRANDES and len(partes) >= 3:
        return partes[-2]
    return partes[-1]

def titulo(primeira, sub):
    incerto = '?' in primeira
    t = primeira.replace('?', '').strip()
    apelido = t.startswith('"') and t.endswith('"')
    t = t.strip('"').strip()
    if not t:
        return SEM_NOME.get(sub, 'Lugar sem nome'), incerto, apelido, True
    return GENERICO.get(t.lower(), t), incerto, apelido, False

linhas, contagem, enriquece = [], Counter(), {}
vistos_predio = set()
for chave, v in d.items():
    nome_jogo, g, ig, rl, _, _, tags, *_ = v
    foto = isinstance(ig, list) and len(ig) == 2  # o gtadb tem captura do lugar no jogo (map/photos/6/<chave>,ig.jpg)
    if not (isinstance(g, list) and len(g) == 2):
        continue
    partes = [x.strip() for x in nome_jogo.split(',')]
    primeira = partes[0]
    n = primeira.replace('?', '').strip().strip('"').lower()
    t = set(tags)
    x, y = mundo(g)
    if not (0 <= x <= 1000 and 0 <= y <= 1396):
        continue
    endereco = ', '.join(partes[1:])
    insp = inspiracao(rl)
    tipo = next((i for i, (tg, _) in enumerate(TIPO_TAG) if tg in t), -1)
    entra = 'enterable' in t
    sem_conf = 'unconfirmed' in t

    if n and n in PL:  # já existe no mapa oficial
        if insp:
            enriquece.setdefault(primeira.replace('?', '').strip(), insp)
        continue

    principal = next(((c, s) for f, c, s in SERVICO if f(n, t)), None)
    roubo = None if 'natural' in t else next((s for f, s in ROUBO if f(n, t)), None)
    sem_nome_com_foto = False
    if principal is None and roubo is None and not n and foto and not ({'demolished', 'utilities'} & t) and (INTERESSA_SEM_NOME & t):
        # prédio sem nome, mas com captura no jogo e algo que interessa (dá para entrar, loja, hotel, lazer…): entra (3.21)
        principal, sem_nome_com_foto = ('lugares', 'predio'), True
    if principal is None and roubo is None:
        if not n or 'utilities' in t:
            continue  # sem nome e sem tipo: não interessa
        if n in INFRA or re.match(r'^(lake|park|bridge|turn)\b', n) or re.search(r'\(\d+\)$|\bcrane\b', n):
            continue
        if nome_jogo in vistos_predio and not sem_nome_com_foto:
            continue  # mesmo prédio em vários pedaços (ex.: Vice City Oceanarium)
        vistos_predio.add(nome_jogo)
        principal = ('lugares', 'natural' if 'natural' in t or NATURAL_RX.search(n) else 'predio')

    def linha(cat, sub, extra=''):
        tit, incerto, apelido, generico = titulo(primeira, sub)
        if sem_nome_com_foto:
            tit = 'Prédio com interior' if entra else (f'{TIPO_TAG[tipo][1]} sem nome' if tipo >= 0 else 'Prédio sem nome')
        if (generico or tit in GENERICO.values()) and bairro(partes):
            tit = f'{tit} · {bairro(partes)}'
        flags = (1 if entra else 0) | (2 if sem_conf else 0) | (4 if incerto else 0) | (8 if generico else 0) | (16 if apelido else 0)
        if '#fence' in t:
            flags |= 32
        if foto:
            flags |= 64
        for r in linhas:  # o gtadb às vezes tem o mesmo lugar duas vezes (loja e bombas, por ex.)
            if r[1] == sub and abs(r[3] - x) < 3.5 and abs(r[4] - y) < 3.5 and (r[2] == tit or generico or r[7] & 8):
                if (r[7] & 8) and not generico:
                    # o que já estava não tinha nome (ex.: prédio sem nome com foto) e este tem: fica o com nome
                    r[:] = [chave, sub, tit, x, y, endereco, insp or r[6], flags, tipo, extra]
                    return
                if not r[6] and insp:
                    r[6] = insp
                return
        linhas.append([chave, sub, tit, x, y, endereco, insp, flags, tipo, extra])
        contagem[(cat, sub)] += 1

    if principal:
        linha(*principal)
    if roubo:
        extra = next((val for k, val in ESPECIAL.items() if all(p in nome_jogo.lower() for p in k.split('|'))), '')
        linha('roubos', roubo, extra)

# 3.25: as camadas que só enchem o mapa (src/dados/fora-do-mapa.js) nem entram no site
_fora_js = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src', 'dados', 'fora-do-mapa.js'), encoding='utf-8').read()
FORA = set(re.findall(r"^\s*'([a-z0-9-]+)',", _fora_js, re.M))
_antes = len(linhas)
linhas = [r for r in linhas if r[1] not in FORA]
print('fora do mapa (limpeza):', _antes - len(linhas))
linhas.sort(key=lambda r: (r[1], r[2]))
for (c, s), q in sorted(contagem.items()):
    print(f'{c:14s} {s:14s} {q}')
print('total', len(linhas), '| enriquece', len(enriquece))

def js(s):
    return json.dumps(s, ensure_ascii=False)

with open(SAIDA, 'w', encoding='utf-8') as f:
    f.write('/* Gerado por tools/gerar_gtadb.py a partir do landmarks.json do gtadb.org. Não edite à mão.\n')
    f.write('   Fonte: gtadb.org e colaboradores, CC BY 4.0 (https://gtadb.org). Inspiração real só com nome e cidade. */\n')
    f.write("export const GTADB_FONTE = { nome: 'gtadb.org e colaboradores', licenca: 'CC BY 4.0', url: 'https://gtadb.org' } as const;\n")
    f.write(f'export const GTADB_TIPOS = {js(TIPOS)} as const;\n')
    f.write('/** flags: 1 dá para entrar · 2 não confirmado no gtadb · 4 nome incerto · 8 sem nome · 16 apelido da comunidade · 32 marcado como receptador · 64 tem captura do lugar no jogo (gtadb: map/photos/6/<chave>,ig.jpg) */\n')
    f.write('export type GtadbLinha = [chave: string, sub: string, titulo: string, x: number, y: number, endereco: string, inspirado: string, flags: number, tipo: number, extra: string];\n')
    f.write('export const GTADB_BASE: GtadbLinha[] = [\n')
    for r in linhas:
        f.write('  [' + ','.join(js(c) for c in r) + '],\n')
    f.write('];\n')
    f.write('/** Lugares do mapa oficial que já existem: só ganham a inspiração real. */\n')
    f.write('export const GTADB_INSPIRA: Record<string, string> = {\n')
    for k, val in sorted(enriquece.items()):
        f.write(f'  {js(k)}: {js(val)},\n')
    f.write('};\n')
