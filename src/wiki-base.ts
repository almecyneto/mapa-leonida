/*
 * GERADO por scripts/importar-wiki.mjs. Não edite à mão: rode o script (o GitHub Action roda todo dia).
 * Fonte: GTA Wiki (https://gta.wiki), texto sob CC BY-NC-SA 3.0. Só fatos: nome do troféu, grau,
 * gamerscore e requisito curto. Este arquivo segue a mesma licença.
 * Zero spoiler (3.23): nada da história (missões, capítulos e os troféus ligados a eles) entra aqui.
 */
export interface WikiFonte { nome: string; url: string; licenca: string; credito: string; geradoEm: string; paginas: string[] }
export const WIKI_FONTE: WikiFonte = {"nome":"GTA Wiki","url":"https://gta.wiki","licenca":"CC BY-NC-SA 3.0","credito":"GTA Wiki e colaboradores (CC BY-NC-SA 3.0)","geradoEm":"2026-12-22","paginas":["https://gta.wiki/w/Missions_in_GTA_VI","https://gta.wiki/w/Achievements_and_Trophies_in_GTA_VI"]};
/** [nome oficial, grau (platinum | gold | silver | bronze), gamerscore, requisito (inglês), página no wiki ('' = o próprio nome)]; sem os da história */
export type WikiTrofeu = [nome: string, grau: string, gamerscore: number, requisito: string, pagina: string];
export const TROFEUS_WIKI: WikiTrofeu[] = [
  ["Vice Got a Price!", "platinum", 0, "Congratulations! You're a Leonida Legend. |No", ""],
  ["A Long Road", "gold", 100, "Attain 100% Completion. |No", ""],
  ["Cunning Stunts", "silver", 40, "Complete 250 Stunts. |No", "Cunning Stunts (achievement)"],
  ["Master of None", "bronze", 20, "Try each type of activity once. |No", ""],
  ["The Shootist", "silver", 40, "Earn a gold medal in all Shooting Range challenges. |No", "The Shootist (achievement)"],
  ["Top Fun", "bronze", 15, "Win a Top Fun Drone Race at every location. |No", "Top Fun (achievement)"],
  ["Earn Cash, Not Kudos", "bronze", 20, "Win 20 different races. |No", ""],
  ["Baited My Tackle", "bronze", 10, "Beat Cal in a fishing challenge. |No", ""],
  ["Stick Fiddler", "bronze", 10, "Complete an arcade game. |No", ""],
  ["Positive Mental Attitude", "bronze", 10, "Meditate at every spot across Leonida. |No", ""],
  ["Fair Game", "bronze", 15, "Hunt a unique animal for Bret. |Yes", "Fair Game (achievement)"],
  ["Don't Touch My Deck", "silver", 30, "Complete 3 Collectible Card Sets. |No", ""],
  ["You WAiNKer!", "silver", 30, "WAiNK It at 100 locations. |No", ""],
  ["One Last Thing", "bronze", 5, "Complete 50 Challenges. |No", "One Last Thing (achievement)"],
  ["Hot Together", "bronze", 20, "Lose a 4 star Wanted Level with your partner and escape the heat. |No", ""],
  ["Retail Therapy", "bronze", 20, "Rob 3 shops back-to-back with your partner without losing your Wanted Level. |No", "Retail Therapy (GTA VI)"],
  ["Whip It Good", "bronze", 20, "Discover 100 vehicles. |No", ""],
  ["Gunslinger", "bronze", 10, "Take down 5 enemies in a single use of Combat Focus. |No", ""],
  ["Catch Me If You Can", "bronze", 10, "Make an unscheduled departure at VCIA. |Yes", ""],
  ["Challenging Tank", "bronze", 10, "Kinda hot in these Rhinos. |Yes", ""],
  ["Sneakthief", "bronze", 10, "Rob a jewelry store without being detected. |No", ""],
  ["Maximum Withdrawal", "silver", 40, "Rob 5 Bank Vaults and escape. |No", ""],
  ["A Classic Blitz Play", "bronze", 10, "Rob an Armored Truck and escape. |No", ""],
  ["The Goodtime State", "bronze", 20, "Explore all of Leonida. |No", "The Goodtime State (achievement)"],
  ["Pest Control", "bronze", 20, "Rob an Illegal Operation belonging to each gang. |No", "Pest Control (GTA VI achievement)"],
  ["In The Beginning...", "bronze", 5, "Enjoy a cocktail with a view on Ocean Beach. |Yes", "In The Beginning... (achievement)"],
  ["Capital Offense", "bronze", 5, "Smash your way out of a vehicle showroom in classic style. |Yes", ""],
  ["Let's Go Bowling", "bronze", 5, "Follow-through at the Kolt & Associates' bowling alley. |Yes", ""],
  ["Personal Best", "bronze", 5, "A partnership with mass appeal. |Yes", ""],
  ["Actions Speak Louder", "bronze", 5, "Choices made (for better or worse). |Yes", ""],
  ["Bad Luck, I Guess", "bronze", 5, "Second time's the charm. |Yes", ""],
  ["The Truth Is Out There", "bronze", 5, "What the hell just happened? |Yes", "The Truth Is Out There (achievement)"],
  ["Ten Pin", "bronze", 5, "Bowl 'em over with a melee drive-by. |Yes", ""],
  ["Dime on the Dollar", "bronze", 20, "Earn $250,000 laundering Marked Bills through your contacts. |No", ""],
  ["Treat Yo Self", "bronze", 15, "Spend $100,000 across all shops. |No", ""],
  ["Little Boxes", "bronze", 15, "Purchase all garage properties. |No", ""],
  ["On the Spot", "bronze", 15, "Register 10 vehicles to the Scooter Bros app. |No", ""],
];
/** Totais dos colecionáveis publicados no wiki: [página, total, quantos contam para os 100% (0 = todos), itens a procurar (0 = o total)] */
export type WikiTotal = [pagina: string, total: number, para100: number, itens: number];
export const TOTAIS_WIKI: WikiTotal[] = [
  ["1010 Murals", 5, 0, 0],
  ["Ahol Street Art", 112, 0, 0],
  ["Book Swaps", 7, 0, 0],
  ["Cocaine Flamingos", 125, 100, 0],
  ["Collectible Card Sets", 480, 0, 0],
  ["Jason's Magazine Styles", 13, 0, 0],
  ["Knife Flights in GTA VI", 40, 0, 0],
  ["Lucia's Magazine Styles", 15, 0, 0],
  ["Luxury Watches", 34, 0, 0],
  ["Magazine Tattoos", 17, 0, 0],
  ["Magazines, Books & Comics", 27, 0, 0],
  ["No Flusher Tags", 15, 0, 0],
  ["Peewees Scavenger Hunt", 4, 0, 0],
  ["SCOOP Containers", 173, 0, 0],
  ["Standard Issue Weapons", 66, 0, 0],
  ["Standout Vehicles", 281, 0, 0],
  ["Stunt Jumps in GTA VI", 130, 0, 0],
  ["Under the Bridge in GTA VI", 202, 0, 0],
  ["Underwater Discoveries", 33, 0, 0],
  ["Unique Playlists", 2, 0, 5],
  ["WAiNK Scans", 108, 0, 0],
];
