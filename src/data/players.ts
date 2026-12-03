export type PlayerPosition =
  "GK" | "CB" | "LB" | "RB" | "CDM" | "CM" | "CAM" | "LW" | "RW" | "ST" | "LWB" | "RWB";

export interface Player {
  id: string;
  name: string;
  nationality: string;
  primaryPosition: PlayerPosition;
  otherPositions: PlayerPosition[];
  // Clubs as of November 2026; club affiliations change with transfers.
  clubs: string[];
  sourceUrl: string;
}

export const players: Player[] = [
  // Goalkeepers
  {
    id: "p1",
    name: "Manuel Neuer",
    nationality: "Germany",
    primaryPosition: "GK",
    otherPositions: [],
    clubs: ["Bayern Munich"],
    sourceUrl: "https://en.wikipedia.org/wiki/Manuel_Neuer",
  },
  {
    id: "p2",
    name: "Thibaut Courtois",
    nationality: "Belgium",
    primaryPosition: "GK",
    otherPositions: [],
    clubs: ["Real Madrid"],
    sourceUrl: "https://en.wikipedia.org/wiki/Thibaut_Courtois",
  },
  {
    id: "p3",
    name: "Alisson Becker",
    nationality: "Brazil",
    primaryPosition: "GK",
    otherPositions: [],
    clubs: ["Liverpool"],
    sourceUrl: "https://en.wikipedia.org/wiki/Alisson_Becker",
  },
  {
    id: "p4",
    name: "Ederson",
    nationality: "Brazil",
    primaryPosition: "GK",
    otherPositions: [],
    clubs: ["Manchester City"],
    sourceUrl: "https://en.wikipedia.org/wiki/Ederson_(footballer,_born_1993)",
  },
  {
    id: "p5",
    name: "Gianluigi Donnarumma",
    nationality: "Italy",
    primaryPosition: "GK",
    otherPositions: [],
    clubs: ["Paris Saint-Germain"],
    sourceUrl: "https://en.wikipedia.org/wiki/Gianluigi_Donnarumma",
  },

  // Centre-backs
  {
    id: "p6",
    name: "Virgil van Dijk",
    nationality: "Netherlands",
    primaryPosition: "CB",
    otherPositions: [],
    clubs: ["Liverpool"],
    sourceUrl: "https://en.wikipedia.org/wiki/Virgil_van_Dijk",
  },
  {
    id: "p7",
    name: "R\u00fab\u00e9n Dias",
    nationality: "Portugal",
    primaryPosition: "CB",
    otherPositions: [],
    clubs: ["Manchester City"],
    sourceUrl: "https://en.wikipedia.org/wiki/R%C3%Bben_Dias",
  },
  {
    id: "p8",
    name: "Antonio R\u00fcdiger",
    nationality: "Germany",
    primaryPosition: "CB",
    otherPositions: [],
    clubs: ["Real Madrid"],
    sourceUrl: "https://en.wikipedia.org/wiki/Antonio_R%C3%BCdiger",
  },
  {
    id: "p9",
    name: "William Saliba",
    nationality: "France",
    primaryPosition: "CB",
    otherPositions: [],
    clubs: ["Arsenal"],
    sourceUrl: "https://en.wikipedia.org/wiki/William_Saliba",
  },
  {
    id: "p10",
    name: "Joško Gvardiol",
    nationality: "Croatia",
    primaryPosition: "CB",
    otherPositions: ["LB"],
    clubs: ["Manchester City"],
    sourceUrl: "https://en.wikipedia.org/wiki/Josko_Gvardiol",
  },
  {
    id: "p11",
    name: "Cristian Romero",
    nationality: "Argentina",
    primaryPosition: "CB",
    otherPositions: [],
    clubs: ["Tottenham Hotspur"],
    sourceUrl: "https://en.wikipedia.org/wiki/Cristian_Romero",
  },
  {
    id: "p12",
    name: "Joshua Kimmich",
    nationality: "Germany",
    primaryPosition: "CB",
    otherPositions: ["CDM", "CM", "RB"],
    clubs: ["Bayern Munich"],
    sourceUrl: "https://en.wikipedia.org/wiki/Joshua_Kimmich",
  },

  // Left-backs
  {
    id: "p13",
    name: "Andrew Robertson",
    nationality: "Scotland",
    primaryPosition: "LB",
    otherPositions: [],
    clubs: ["Liverpool"],
    sourceUrl: "https://en.wikipedia.org/wiki/Andrew_Robertson_(footballer)",
  },
  {
    id: "p14",
    name: "Levi Colwill",
    nationality: "England",
    primaryPosition: "LB",
    otherPositions: ["CB"],
    clubs: ["Chelsea"],
    sourceUrl: "https://en.wikipedia.org/wiki/Levi_Colwill",
  },

  // Right-backs
  {
    id: "p15",
    name: "Trent Alexander-Arnold",
    nationality: "England",
    primaryPosition: "RB",
    otherPositions: ["CM"],
    clubs: ["Real Madrid"],
    sourceUrl: "https://en.wikipedia.org/wiki/Trent_Alexander-Arnold",
  },
  {
    id: "p16",
    name: "Achraf Hakimi",
    nationality: "Morocco",
    primaryPosition: "RB",
    otherPositions: ["RWB"],
    clubs: ["Paris Saint-Germain"],
    sourceUrl: "https://en.wikipedia.org/wiki/Achraf_Hakimi",
  },

  // Defensive midfielders
  {
    id: "p17",
    name: "Rodri",
    nationality: "Spain",
    primaryPosition: "CDM",
    otherPositions: ["CM"],
    clubs: ["Manchester City"],
    sourceUrl: "https://en.wikipedia.org/wiki/Rodri_(footballer)",
  },
  {
    id: "p18",
    name: "Declan Rice",
    nationality: "England",
    primaryPosition: "CDM",
    otherPositions: ["CM"],
    clubs: ["Arsenal"],
    sourceUrl: "https://en.wikipedia.org/wiki/Declan_Rice",
  },
  {
    id: "p19",
    name: "Aur\u00e9lien Tchouam\u00e9ni",
    nationality: "France",
    primaryPosition: "CDM",
    otherPositions: ["CB"],
    clubs: ["Real Madrid"],
    sourceUrl: "https://en.wikipedia.org/wiki/Aur%C3%A9lien_Tchouam%C3%A9ni",
  },
  {
    id: "p20",
    name: "Martin Zubimendi",
    nationality: "Spain",
    primaryPosition: "CDM",
    otherPositions: ["CM"],
    clubs: ["Real Sociedad"],
    sourceUrl: "https://en.wikipedia.org/wiki/Martin_Zubimendi",
  },
  {
    id: "p21",
    name: "Ilkay G\u00fcndo\u011fan",
    nationality: "Germany",
    primaryPosition: "CDM",
    otherPositions: ["CM"],
    clubs: ["Manchester City"],
    sourceUrl: "https://en.wikipedia.org/wiki/%C4%B0lkay_G%C3%BCndo%C4%9Fan",
  },
  {
    id: "p22",
    name: "Rúben Neves",
    nationality: "Portugal",
    primaryPosition: "CDM",
    otherPositions: ["CM"],
    clubs: ["Al-Hilal"],
    sourceUrl: "https://en.wikipedia.org/wiki/Ruben_Neves",
  },

  // Central midfielders
  {
    id: "p23",
    name: "Kevin De Bruyne",
    nationality: "Belgium",
    primaryPosition: "CM",
    otherPositions: ["CAM"],
    clubs: ["Manchester City"],
    sourceUrl: "https://en.wikipedia.org/wiki/Kevin_De_Bruyne",
  },
  {
    id: "p24",
    name: "Jude Bellingham",
    nationality: "England",
    primaryPosition: "CM",
    otherPositions: ["CAM", "CDM"],
    clubs: ["Real Madrid"],
    sourceUrl: "https://en.wikipedia.org/wiki/Jude_Bellingham",
  },
  {
    id: "p25",
    name: "Federico Valverde",
    nationality: "Uruguay",
    primaryPosition: "CM",
    otherPositions: ["CDM", "RB"],
    clubs: ["Real Madrid"],
    sourceUrl: "https://en.wikipedia.org/wiki/Federico_Valverde",
  },
  {
    id: "p26",
    name: "Martin Ødegaard",
    nationality: "Norway",
    primaryPosition: "CM",
    otherPositions: ["CAM"],
    clubs: ["Arsenal"],
    sourceUrl: "https://en.wikipedia.org/wiki/Martin_%C3%86degaard",
  },
  {
    id: "p27",
    name: "Bernardo Silva",
    nationality: "Portugal",
    primaryPosition: "CM",
    otherPositions: ["CAM", "RW", "LB"],
    clubs: ["Manchester City"],
    sourceUrl: "https://en.wikipedia.org/wiki/Bernardo_Silva",
  },
  {
    id: "p28",
    name: "Fabian Ruiz",
    nationality: "Spain",
    primaryPosition: "CM",
    otherPositions: ["CAM"],
    clubs: ["Paris Saint-Germain"],
    sourceUrl: "https://en.wikipedia.org/wiki/Fabi%C3%A1n_Ruiz",
  },

  // Attacking midfielders
  {
    id: "p29",
    name: "Jamal Musiala",
    nationality: "Germany",
    primaryPosition: "CAM",
    otherPositions: ["CM", "LW", "RW"],
    clubs: ["Bayern Munich"],
    sourceUrl: "https://en.wikipedia.org/wiki/Jamal_Musiala",
  },
  {
    id: "p30",
    name: "Phil Foden",
    nationality: "England",
    primaryPosition: "CAM",
    otherPositions: ["CM", "LW", "RW", "ST"],
    clubs: ["Manchester City"],
    sourceUrl: "https://en.wikipedia.org/wiki/Phil_Foden",
  },
  {
    id: "p31",
    name: "Dani Olmo",
    nationality: "Spain",
    primaryPosition: "CAM",
    otherPositions: ["CM", "LW", "RW"],
    clubs: ["Barcelona"],
    sourceUrl: "https://en.wikipedia.org/wiki/Dani_Olmo",
  },

  // Left wingers
  {
    id: "p32",
    name: "Vin\u00edcius J\u00fanior",
    nationality: "Brazil",
    primaryPosition: "LW",
    otherPositions: ["RW", "ST"],
    clubs: ["Real Madrid"],
    sourceUrl: "https://en.wikipedia.org/wiki/Vin%C3%ADcius_J%C3%BAnior",
  },
  {
    id: "p33",
    name: "Mohamed Salah",
    nationality: "Egypt",
    primaryPosition: "LW",
    otherPositions: ["RW"],
    clubs: ["Liverpool"],
    sourceUrl: "https://en.wikipedia.org/wiki/Mohamed_Salah",
  },
  {
    id: "p34",
    name: "Lamine Yamal",
    nationality: "Spain",
    primaryPosition: "LW",
    otherPositions: ["RW"],
    clubs: ["Barcelona"],
    sourceUrl: "https://en.wikipedia.org/wiki/Lamine_Yamal",
  },
  {
    id: "p35",
    name: "Pedro Neto",
    nationality: "Portugal",
    primaryPosition: "LW",
    otherPositions: ["RW"],
    clubs: ["Chelsea"],
    sourceUrl: "https://en.wikipedia.org/wiki/Pedro_Neto",
  },

  // Right wingers
  {
    id: "p36",
    name: "Kylian Mbapp\u00e9",
    nationality: "France",
    primaryPosition: "RW",
    otherPositions: ["ST", "LW"],
    clubs: ["Real Madrid"],
    sourceUrl: "https://en.wikipedia.org/wiki/Kylian_Mbapp%C3%A9",
  },
  {
    id: "p37",
    name: "Bukayo Saka",
    nationality: "England",
    primaryPosition: "RW",
    otherPositions: ["LW"],
    clubs: ["Arsenal"],
    sourceUrl: "https://en.wikipedia.org/wiki/Bukayo_Saka",
  },

  // Strikers
  {
    id: "p38",
    name: "Erling Haaland",
    nationality: "Norway",
    primaryPosition: "ST",
    otherPositions: [],
    clubs: ["Manchester City"],
    sourceUrl: "https://en.wikipedia.org/wiki/Erling_Haaland",
  },
  {
    id: "p39",
    name: "Harry Kane",
    nationality: "England",
    primaryPosition: "ST",
    otherPositions: [],
    clubs: ["Bayern Munich"],
    sourceUrl: "https://en.wikipedia.org/wiki/Harry_Kane",
  },
  {
    id: "p40",
    name: "Robert Lewandowski",
    nationality: "Poland",
    primaryPosition: "ST",
    otherPositions: [],
    clubs: ["Barcelona"],
    sourceUrl: "https://en.wikipedia.org/wiki/Robert_Lewandowski",
  },
  {
    id: "p41",
    name: "Mike Maignan",
    nationality: "France",
    primaryPosition: "GK",
    otherPositions: [],
    clubs: ["AC Milan"],
    sourceUrl: "https://en.wikipedia.org/wiki/Mike_Maignan",
  },
  {
    id: "p42",
    name: "David Raya",
    nationality: "Spain",
    primaryPosition: "GK",
    otherPositions: [],
    clubs: ["Arsenal"],
    sourceUrl: "https://en.wikipedia.org/wiki/David_Raya",
  },
  {
    id: "p43",
    name: "Alessandro Bastoni",
    nationality: "Italy",
    primaryPosition: "CB",
    otherPositions: ["LB"],
    clubs: ["Inter Milan"],
    sourceUrl: "https://en.wikipedia.org/wiki/Alessandro_Bastoni",
  },
  {
    id: "p44",
    name: "Theo Hernández",
    nationality: "France",
    primaryPosition: "LB",
    otherPositions: [],
    clubs: ["Al-Hilal"],
    sourceUrl: "https://en.wikipedia.org/wiki/Theo_Hernandez",
  },
  {
    id: "p45",
    name: "Nuno Mendes",
    nationality: "Portugal",
    primaryPosition: "LB",
    otherPositions: ["LWB"],
    clubs: ["Paris Saint-Germain"],
    sourceUrl: "https://en.wikipedia.org/wiki/Nuno_Mendes",
  },
  {
    id: "p46",
    name: "Jules Koundé",
    nationality: "France",
    primaryPosition: "RB",
    otherPositions: ["CB"],
    clubs: ["Barcelona"],
    sourceUrl: "https://en.wikipedia.org/wiki/Jules_Kounde",
  },
  {
    id: "p47",
    name: "Nicolò Barella",
    nationality: "Italy",
    primaryPosition: "CM",
    otherPositions: ["CDM"],
    clubs: ["Inter Milan"],
    sourceUrl: "https://en.wikipedia.org/wiki/Nicol%C3%B2_Barella",
  },
  {
    id: "p48",
    name: "Bruno Fernandes",
    nationality: "Portugal",
    primaryPosition: "CM",
    otherPositions: ["CAM"],
    clubs: ["Manchester United"],
    sourceUrl: "https://en.wikipedia.org/wiki/Bruno_Fernandes_(footballer)",
  },
  {
    id: "p49",
    name: "Pedri",
    nationality: "Spain",
    primaryPosition: "CAM",
    otherPositions: ["CM"],
    clubs: ["Barcelona"],
    sourceUrl: "https://en.wikipedia.org/wiki/Pedri",
  },
  {
    id: "p50",
    name: "Rafael Leão",
    nationality: "Portugal",
    primaryPosition: "LW",
    otherPositions: ["ST", "RW"],
    clubs: ["AC Milan"],
    sourceUrl: "https://en.wikipedia.org/wiki/Rafael_Le%C3%A3o",
  },
  {
    id: "p51",
    name: "Lautaro Martínez",
    nationality: "Argentina",
    primaryPosition: "ST",
    otherPositions: [],
    clubs: ["Inter Milan"],
    sourceUrl: "https://en.wikipedia.org/wiki/Lautaro_Mart%C3%ADnez",
  },
];

export const playersById = new Map(players.map((p) => [p.id, p]));

export const positions: PlayerPosition[] = [
  "GK",
  "CB",
  "LB",
  "RB",
  "CDM",
  "CM",
  "CAM",
  "LW",
  "RW",
  "ST",
];

export function getPlayerById(id: string): Player | undefined {
  return playersById.get(id);
}

export function getPlayersByPosition(position: PlayerPosition): Player[] {
  return players.filter(
    (p) => p.primaryPosition === position || p.otherPositions.includes(position),
  );
}

export function canPlayPosition(player: Player, position: PlayerPosition): boolean {
  return player.primaryPosition === position || player.otherPositions.includes(position);
}
