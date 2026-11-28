"""Gera src/veiculos-base.ts a partir da lista "Vehicles in Grand Theft Auto VI"
do GTA Wiki (gta.wiki), licença CC BY-NC-SA 3.0. Transcrita em 27/11/2026."""
import json, re, unicodedata

CLASSES = ['Esportivos e supercarros', 'Musculosos e de luxo', 'Compactos e hatches', 'Sedãs e peruas', 'SUVs', 'Picapes e off-road',
           'Vans', 'Caminhões', 'Reboques', 'Industriais, obras e serviço público', 'Emergência, resgate e governo', 'Motos',
           'Bicicletas e mobilidade', 'Barcos', 'Aviões e dirigíveis', 'Helicópteros', 'Trens']
NOVOS = {
 0: 'Kit Car; Lasso (1990); Mamba GT (1964); Schutzen; Vitello',
 1: 'Arcturus (1993); Devanity (1959); Dominator (1965); Dominator Buggy; Ganado (1970); Transgressor (1967)',
 2: 'Akane; Sungrazer (1961)',
 3: 'Animus; Bogan; Chavos XS; Greta; Grouse (1992); Impaler (2020); Lowline; Parkland (1971); PMP 700; Schafter S; Stanier (1955); Stanier G2; Stanier G2 (taxi); Transient; Woodland (1985)',
 4: 'Allander; Allander (taxi); Granger (taxi); Montagne; Montagne XL; Riata Classic (1970); Gresley XT',
 5: 'Bison 900 (1995); Bison 900 (monster truck) (1995); Bison 1800; Bison 3800; Blast; Bobcat 500 (1955); Crawler (1982); Golfer (1932); Montagne Pickup; Reclaimer; Reclaimer (1970); Sandking XT; Swamp Blaster',
 6: 'Moocher (1983); Shifter; Shuttle; Sojourn; Sojourn (taxi); Spritz; Trotter (1995); Vivanite (taxi); Youga XL (1979)',
 7: 'D7700; Guardian TX2; Iota; MB2-10',
 8: 'Baggage trailer; Bike trailer; Boat trailer; Car trailer; Jet ski trailer; Passenger stair trailer; Rally trailer; Utility trailer',
 9: 'B3000 Excavator; CR5013; Furrow TC2350; TH42 Telehandler',
 10: 'Airboat 09 (police); Ambulance (truck); Bison 900 (police); Bison 1800 (police); Blast (police); Brigade; Buzzard (police); Crake (police); Garda; Granger (police); L35P (police); Landstalker XL (police); Maverick (air ambulance); Police Montagne; Police Stanier G2; Pumper; Rhode (police); Ridgway; Tempesta (police); Verus (lifeguard); Montagne Pickup (lifeguard)',
 11: 'Alvino V1; Aphid; Nimbe; Ragno; SFB 1000',
 12: 'Boomazoom; Crusher; Erode; Fan-E; LomBike',
 13: '500; 700 GT; Airboat 09; Azure; CB69; Clarion; Cretacean; Dibnah; Flatdeck; Fortune; Hemming; Kayak; L20S; L35P; Nepa; Pontoon; Rhode; S23 CCS; Seacab; Sea Enchantress; Sedna; Shasa; Tao; Torlan; Yakuruna',
 14: '015A',
 15: 'Crake; Police Maverick (civilian)',
 16: 'GE Genesis-inspired locomotive; VCMM train; Vice-Dale train; Viewliner-inspired railroad car',
}
RETORNO = {
 0: '8F Drafter; APOC; Banshee; Carbonizzare; Cheetah (1995); Comet (1988); Comet S2; Coquette; Coquette (1964); Coquette D10; Elegy (1990); Emerus; FR36; Furia; Growler; Infernus (1996); Itali RSX; Paragon; Tempesta; Thrax; Vectre; Zorrusso',
 1: 'Buccaneer (1965); Chino (1965); Deviant (1972); Dominator; Dominator ASP; Dominator GT; Gauntlet Classic Custom (1969); Gauntlet Hellfire; Hermes (1950); Hustler (1932); Manana (1977); Phoenix (1977); Picador (1972); Ruiner (1982); Stallion (1968); Tulip (1972); Tulip M-100 (1978); Vamos (1974); Vigero ZX Convertible',
 2: 'Blista (1985); Cypher; Futo (1985); Penumbra; Penumbra FF (1997); Sentinel (1985); Sugoi; Tailgater S',
 3: 'Asterope GZ; Buffalo (2007); Buffalo (2019); Emperor (1985); Feroci (1998); Fortune; Impaler (1980); Impaler SZ (1995); Intruder; Jugular; Neon; Primo; Raiden; Schafter V12; Stanier (1998); Sultan; V-STR; Windsor Drop',
 4: 'Aleutian; Astron; Baller (second generation); Baller ST-D; Cavalcade XL; Dorado; Dubsta; Granger; Granger 3600LX; Hellion (1995); Jubilee; Landstalker XL; Marshall; Mesa; Rebla GTS; Toros; XLS',
 5: 'Bandito (1977); Bison; Bobcat XL (1984); Caddy; Caddy (1982); Caracara 4x4; Contender; Injection (1973); Kamacho; Outlaw; Patriot (1992); Rancher (1986); Rebel (1984); Riata; Sandking XL; Slamvan (1956); Street Blazer; Verus; Walton (1981); Wastelander; Yosemite (1967); Yosemite 1500',
 6: 'Burrito (1998); Journey (1978); Rumpo; Speedo; Taco Van; Vivanite; Youga Classic (1974)',
 7: 'Benson (1997); Biff; Boxville; Hauler; Mule; Packer; Phantom Custom (1981); Stockade (1999); Yankee (1980)',
 8: 'Boat Trailer; Dock Trailer; Freight Trailer; Trailer (box); Trailer (container); Trailer (flatbed); Trailer (tanker)',
 9: 'Airport Bus; Airtug; Bulldozer; Bus; Dashound; Dump; Fieldmaster (1999); Lifta; Rental Bus; Ripley',
 10: 'Ambulance; APC; Enforcer Coquette D10; Gauntlet Interceptor; Police Buffalo (2019); Police Lowline; Police Riot; Police Sovereign 107; Rhino Tank',
 11: 'Avarus; Carbon RS; Cliffhanger (1972); Double T; Enduro (1972); Esskey; FCR 1000; Lectro; Manchez; Nightblade; Sanchez; Sovereign 107; Zombie Bobber',
 12: 'Aerobike; BMX; Cruiser; Scorcher',
 13: 'Como; Hydroblast; Marquis; Squalo',
 14: '020; 300-H; Dodo; Duster; Luxor; Mallard; Mammatus; Nimbus; P-996 LAZER; Shamal; Streamer216',
 15: 'Buzzard; Cargobob; Maverick; Police Maverick; Sea Sparrow; SuperVolito; Swift; Valkyrie; Volatus',
 16: 'Freight Train; Freight Train (boxcar); Freight Train (tanker); Freight Train (well car)',
}
# nomes descritivos do wiki (veículos sem nome oficial) em português
DESCRITIVOS = {
 'Baggage trailer': 'Reboque de bagagem', 'Bike trailer': 'Reboque de bicicletas', 'Boat trailer': 'Reboque de barco',
 'Car trailer': 'Reboque de carro', 'Jet ski trailer': 'Reboque de jet ski', 'Passenger stair trailer': 'Escada de embarque (reboque)',
 'Rally trailer': 'Reboque de rali', 'Utility trailer': 'Reboque utilitário',
 'GE Genesis-inspired locomotive': 'Locomotiva (inspirada na GE Genesis)', 'VCMM train': 'Trem VCMM', 'Vice-Dale train': 'Trem de Vice-Dale',
 'Viewliner-inspired railroad car': 'Vagão de passageiros (inspirado no Viewliner)',
}
VARIANTES = {'taxi': 'táxi', 'police': 'polícia', 'monster truck': 'monster truck', 'truck': 'caminhão', 'air ambulance': 'ambulância aérea',
             'lifeguard': 'salva-vidas', 'civilian': 'civil', 'second generation': '2ª geração', 'box': 'baú', 'container': 'contêiner',
             'flatbed': 'prancha', 'tanker': 'tanque', 'boxcar': 'vagão fechado', 'well car': 'vagão porta-contêiner'}

def slug(t):
    t = unicodedata.normalize('NFD', t).encode('ascii', 'ignore').decode().lower()
    return re.sub(r'[^a-z0-9]+', '-', t).strip('-')

SUFIXO = {13: 'barco', 3: 'sedan'}  # para nomes repetidos em classes diferentes (ex.: Fortune)
itens, ids = [], set()
for estreia, grupo in ((1, NOVOS), (0, RETORNO)):
    for ci, txt in grupo.items():
        for raw in [x.strip() for x in txt.split(';')]:
            partes = re.findall(r'\(([^)]*)\)', raw)
            nome = re.sub(r'\s*\([^)]*\)', '', raw).strip()
            nome = DESCRITIVOS.get(nome, nome)
            extra = []
            for p in partes:
                extra.append(p if re.fullmatch(r'\d{4}', p) else VARIANTES[p])
            titulo = nome + (f" ({', '.join(extra)})" if extra else '')
            vid = 'v-' + slug(titulo)
            if titulo == 'Fortune':
                vid += '-' + SUFIXO[ci]
            assert vid not in ids, vid
            ids.add(vid)
            itens.append([vid, titulo, ci, estreia])

print(len(itens), 'veículos;', sum(i[3] for i in itens), 'novos')
ts = '''/*
 * Veículos de Grand Theft Auto VI: nome, variante/ano, classe e se é novo na série.
 * Fonte: GTA Wiki, página "Vehicles in Grand Theft Auto VI" (https://gta.wiki/w/Vehicles_in_GTA_VI),
 * licença Creative Commons BY-NC-SA 3.0. Transcrito em 27/11/2026; nomes descritivos de veículos
 * sem nome oficial e as classes foram traduzidos. Esta lista segue sob a mesma licença (CC BY-NC-SA 3.0).
 * Gerado por tools/gerar_veiculos.py. Não traz preços, desempenho nem fotos: isso entra pela ficha.
 */
export const VEICULOS_FONTE = {
  titulo: 'GTA Wiki: Vehicles in Grand Theft Auto VI',
  url: 'https://gta.wiki/w/Vehicles_in_GTA_VI',
  licenca: 'CC BY-NC-SA 3.0',
  licencaUrl: 'https://creativecommons.org/licenses/by-nc-sa/3.0/deed.pt_BR',
  data: '2026-11-27',
};
export const CLASSES_VEICULO = ''' + json.dumps(CLASSES, ensure_ascii=False) + ''' as const;
/** [id, nome, índice da classe, 1 = novo no GTA VI / 0 = volta da série] */
export const VEICULOS_BASE: [string, string, number, 0 | 1][] = [
''' + ''.join(f'  {json.dumps(i, ensure_ascii=False)},\n' for i in itens) + '];\n'
open(__import__('os').path.join(__import__('os').path.dirname(__file__), '..', 'src', 'veiculos-base.ts'), 'w').write(ts)
