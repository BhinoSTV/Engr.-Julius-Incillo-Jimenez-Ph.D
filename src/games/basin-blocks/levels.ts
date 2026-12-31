export type Item = 'water' | 'seed' | 'sun';
export type Goal = Partial<Record<Item | 'score', number>>;

export interface Level {
  goal: Goal;
  /** Most pieces allowed for three stars and for two stars. Finishing always earns one. */
  stars: [number, number];
  /**
   * 8 rows: . empty, # block, w water, s seed, u sun, R rock (takes two clears), B boulder (takes three),
   * W S U the same items buried in a rock, which must be cracked before the item can be collected
   */
  map: string[];
}

export interface Chapter {
  name: string;
  regions: Region[];
  /** Shown for finishing its last level. */
  ending: string;
}

export interface Region {
  name: string;
  fact: string;
  levels: Level[];
}

const rows = (map: string) => map.trim().split(/\s+/);

/**
 * The water cycle: down the river, up into the clouds and back to the mountains. Levels are numbered straight
 * through. Players' stars and rankings are stored by level number, so add new levels only at the end.
 */
export const CHAPTERS: Chapter[] = [
  {
    name: 'River to sea',
    ending: 'You reached the sea!',
    regions: [
      {
        name: 'Headwaters',
        fact: 'Small headwater streams make up most of the total length of a river network.',
        levels: [
          { goal: { score: 200 }, stars: [14, 19], map: rows('........ ........ ........ ........ ........ ........ ........ ........') },
          { goal: { water: 6 }, stars: [7, 13], map: rows('........ ........ ........ ........ ........ ........ ###..### w#w..w#w') },
          { goal: { water: 10 }, stars: [19, 26], map: rows('w......w ##....## ........ ........ ........ ........ ##....## w......w') },
          { goal: { score: 600 }, stars: [30, 37], map: rows('........ ........ ..#..#.. ...##... ...##... ..#..#.. ........ ........') },
        ],
      },
      {
        name: 'Upland forest',
        fact: 'Forest soils soak up rain and release it slowly, which helps soften smaller floods.',
        levels: [
          { goal: { seed: 8 }, stars: [16, 22], map: rows('........ ...ss... ..####.. ........ ........ ........ ........ ........') },
          { goal: { seed: 8, water: 6 }, stars: [22, 31], map: rows('........ ........ ........ w......w #......# #s....s# ##s..s## ........') },
          { goal: { seed: 12 }, stars: [20, 31], map: rows('s......s .#....#. ........ ...##... ...##... ........ .#....#. s......s') },
          { goal: { seed: 10, water: 10 }, stars: [28, 40], map: rows('........ ........ s.w.s.w. ........ ........ .w.s.w.s ........ ........') },
        ],
      },
      {
        name: 'Farm valley',
        fact: 'Agriculture accounts for about 70% of the freshwater people withdraw worldwide.',
        levels: [
          { goal: { sun: 8, water: 6 }, stars: [22, 31], map: rows('........ ........ ........ ........ u#....#u ........ w#....#w ........') },
          { goal: { score: 1000 }, stars: [44, 53], map: rows('#......# ........ ..R..R.. ........ ........ ..R..R.. ........ #......#') },
          { goal: { sun: 8, seed: 8 }, stars: [26, 35], map: rows('........ .s#..#s. ........ ...RR... ...RR... ........ .u#..#u. ........') },
          { goal: { sun: 8, seed: 8, water: 8 }, stars: [35, 50], map: rows('........ s......s ........ w......w ........ u......u ........ ##....##') },
        ],
      },
      {
        name: 'City reach',
        fact: 'Roofs and roads stop rain from soaking in, so city streams rise faster after a storm.',
        levels: [
          { goal: { water: 14 }, stars: [24, 33], map: rows('........ ........ ........ ........ R......R R..RR..R Rw.RR.wR ........') },
          { goal: { score: 1500 }, stars: [60, 73], map: rows('R......R ........ ........ ...RR... ...RR... ........ ........ R......R') },
          { goal: { sun: 14, water: 8 }, stars: [37, 47], map: rows('........ .RR..RR. .u....u. ........ ........ .w....w. .RR..RR. ........') },
          { goal: { seed: 16 }, stars: [28, 40], map: rows('R.R..R.R ........ s......s ........ ........ s......s ........ R.R..R.R') },
        ],
      },
      {
        name: 'Delta and sea',
        fact: 'A delta is built from sediment the river drops as it slows down near the coast.',
        levels: [
          { goal: { water: 20 }, stars: [32, 43], map: rows('...ww... ........ ..R..R.. ........ .R....R. ........ R......R w......w') },
          { goal: { seed: 12, sun: 12 }, stars: [41, 50], map: rows('R......R .s....u. ........ ..R..R.. ..R..R.. ........ .u....s. R......R') },
          { goal: { score: 2000 }, stars: [84, 98], map: rows('........ .R.RR.R. ........ .R....R. .R....R. ........ .R.RR.R. ........') },
          { goal: { water: 14, seed: 14, sun: 14 }, stars: [60, 72], map: rows('R..ww..R ........ ..R..R.. s......s u......u ..R..R.. ........ R..ww..R') },
        ],
      },
    ],
  },
  {
    name: 'Sea to sky',
    ending: 'You reached the clouds!',
    regions: [
      {
        name: 'Mangrove coast',
        fact: 'Mangrove roots slow waves and trap sediment, which helps protect the coast.',
        levels: [
          { goal: { water: 10, seed: 8 }, stars: [34, 46], map: rows('........ ........ .S....S. ........ ........ .W....W. ........ ##....##') },
          { goal: { seed: 14 }, stars: [25, 40], map: rows('s..SS..s ........ ........ .#....#. .#....#. ........ ........ s..SS..s') },
          { goal: { score: 1600 }, stars: [68, 77], map: rows('R......R .#....#. ........ ........ ........ ........ .#....#. R......R') },
        ],
      },
      {
        name: 'Coral reef',
        fact: 'Coral reefs cover less than 1% of the ocean floor but support about a quarter of all marine species.',
        levels: [
          { goal: { sun: 12, seed: 8 }, stars: [39, 58], map: rows('........ .U.SS.U. ........ ........ ........ ........ .U.SS.U. ........') },
          { goal: { water: 18 }, stars: [40, 55], map: rows('W......W ........ ..W..W.. ........ ........ ..W..W.. ........ W......W') },
          { goal: { water: 10, seed: 10, sun: 8 }, stars: [43, 58], map: rows('........ W.S..S.W ........ ...UU... ...UU... ........ W.S..S.W ........') },
        ],
      },
      {
        name: 'Open ocean',
        fact: 'The ocean holds about 97% of all the water on Earth.',
        levels: [
          { goal: { score: 1900 }, stars: [76, 83], map: rows('........ ..RRRR.. ........ .R....R. .R....R. ........ ..RRRR.. ........') },
          { goal: { water: 22 }, stars: [35, 47], map: rows('...WW... ........ ........ W......W W......W ........ ........ ...WW...') },
          { goal: { water: 14, sun: 12 }, stars: [44, 63], map: rows('W.R..R.W ........ ........ ..U..U.. ..U..U.. ........ ........ W.R..R.W') },
        ],
      },
      {
        name: 'Rising vapour',
        fact: 'About 86% of the world’s evaporation comes from the ocean.',
        levels: [
          { goal: { sun: 20 }, stars: [27, 39], map: rows('........ UU....UU ........ ........ ........ ........ UU....UU ........') },
          { goal: { sun: 12, water: 14 }, stars: [49, 62], map: rows('U..RR..U ........ .W....W. ........ ........ .W....W. ........ U..RR..U') },
          { goal: { score: 2200 }, stars: [88, 98], map: rows('R..RR..R ........ ........ R......R R......R ........ ........ R..RR..R') },
        ],
      },
      {
        name: 'Cloud tops',
        fact: 'Cloud droplets form when water vapour condenses on tiny particles such as dust or sea salt.',
        levels: [
          { goal: { water: 24 }, stars: [39, 52], map: rows('........ .WW..WW. ........ ...RR... ...RR... ........ .WW..WW. ........') },
          { goal: { seed: 12, sun: 12, water: 10 }, stars: [51, 69], map: rows('S..WW..S ........ .U....U. ........ ........ .U....U. ........ S..WW..S') },
          { goal: { water: 16, sun: 16 }, stars: [49, 61], map: rows('WR....RU ........ ..W..U.. ........ ........ ..U..W.. ........ UR....RW') },
        ],
      },
    ],
  },
  {
    name: 'Rain returns',
    ending: 'The water cycle is complete!',
    regions: [
      {
        name: 'Monsoon front',
        fact: 'The southwest monsoon, or habagat, brings heavy rain to the western Philippines from about June to October.',
        levels: [
          { goal: { water: 14 }, stars: [25, 43], map: rows('........ ........ ..B..B.. ........ ........ ..B..B.. ........ W.w..w.W') },
          { goal: { score: 1800 }, stars: [75, 85], map: rows('B......B ........ ........ ...##... ...##... ........ ........ B......B') },
          { goal: { water: 14, seed: 10 }, stars: [46, 67], map: rows('S......S ........ ..W..W.. ...BB... ...BB... ..W..W.. ........ S......S') },
        ],
      },
      {
        name: 'Typhoon path',
        fact: 'Typhoons draw their energy from warm ocean water, and they weaken over land.',
        levels: [
          { goal: { water: 20 }, stars: [41, 52], map: rows('..WB.... ......W. W....... B......B B......B .......W .W...... ....BW..') },
          { goal: { score: 2200 }, stars: [81, 98], map: rows('..RB.... ......R. R....... B..##..B B..##..B .......R .R...... ....BR..') },
          { goal: { water: 14, sun: 14 }, stars: [49, 66], map: rows('U..B...W ........ ........ B..WU..B ........ ........ ........ W...B..U') },
        ],
      },
      {
        name: 'Flood plain',
        fact: 'Flood plains store water that overflows the river, which lowers the peak downstream.',
        levels: [
          { goal: { water: 24 }, stars: [37, 57], map: rows('........ ........ ........ ........ W......W B.W..W.B WB.WW.BW ........') },
          { goal: { seed: 16, water: 12 }, stars: [46, 61], map: rows('S.B..B.S ........ ........ ..W..W.. ........ ........ ........ S.B..B.S') },
          { goal: { score: 2500 }, stars: [97, 112], map: rows('........ BR....RB ........ ........ ........ ........ BR....RB ........') },
        ],
      },
      {
        name: 'Groundwater',
        fact: 'Groundwater is the largest store of liquid fresh water on Earth.',
        levels: [
          { goal: { water: 26 }, stars: [46, 63], map: rows('........ ........ ........ ........ B.W..W.B ........ WB.BB.BW .W.WW.W.') },
          { goal: { water: 16, seed: 16 }, stars: [48, 61], map: rows('........ S.S..S.S ........ B......B B......B ........ W.W..W.W ........') },
          { goal: { water: 12, seed: 12, sun: 12 }, stars: [49, 65], map: rows('B..SS..B ........ ........ W..UU..W ........ ........ ........ B..SS..B') },
        ],
      },
      {
        name: 'Summit springs',
        fact: 'Springs appear where groundwater reaches the surface, and many feed the headwaters of rivers.',
        levels: [
          { goal: { sun: 18, seed: 14 }, stars: [50, 74], map: rows('U......U .B....B. ........ ...SS... ...SS... ........ .B....B. U......U') },
          { goal: { score: 3000 }, stars: [118, 131], map: rows('B..RR..B ........ ........ R......R R......R ........ ........ B..RR..B') },
          { goal: { water: 18, seed: 18, sun: 18 }, stars: [77, 90], map: rows('B.W..S.B ........ U......U ...BB... ...BB... U......U ........ B.S..W.B') },
        ],
      },
    ],
  },
];

export const REGIONS = CHAPTERS.flatMap((c) => c.regions);
export const LEVELS = REGIONS.flatMap((r) => r.levels);
