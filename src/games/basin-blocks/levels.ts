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
 * The water cycle, down the river, up into the clouds and back to the mountains, then how people measure and
 * use water and how the climate is changing it. Levels are numbered straight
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
  {
    name: 'Mapping water',
    ending: 'The whole basin is on the map!',
    regions: [
      {
        name: 'Satellite pass',
        fact: 'Landsat satellites have recorded images of Earth’s land and coasts since 1972.',
        levels: [
          { goal: { score: 1200 }, stars: [52, 61], map: rows('#....... .R...... ..#..... ...R.... ....R... .....#.. ......R. .......#') },
          { goal: { water: 16 }, stars: [38, 58], map: rows('W......W .#....#. ........ ........ ........ ........ .#....#. W.w..w.W') },
          { goal: { sun: 16 }, stars: [37, 50], map: rows('..U..U.. ........ U......U ........ ........ U......U ........ ..U..U..') },
          { goal: { water: 12, sun: 12 }, stars: [43, 59], map: rows('W..BB..U ........ ........ ........ ........ ........ ........ U..BB..W') },
        ],
      },
      {
        name: 'Radar view',
        fact: 'Satellite radar can map floods through clouds and at night.',
        levels: [
          { goal: { water: 18 }, stars: [31, 44], map: rows('...WW... ..R..R.. ........ W......W W......W ........ ..R..R.. ...WW...') },
          { goal: { seed: 14, water: 10 }, stars: [46, 70], map: rows('S..R..S. ........ .W....W. ........ ........ .W....W. ........ .S..R..S') },
          { goal: { score: 2000 }, stars: [79, 91], map: rows('B......B ..R..R.. ........ ........ ........ ........ ..R..R.. B......B') },
          { goal: { water: 22 }, stars: [40, 57], map: rows('........ W.W..W.W ........ ...BB... ...BB... ........ W.W..W.W ........') },
        ],
      },
      {
        name: 'Elevation model',
        fact: 'A digital elevation model shows which way water will flow across the land.',
        levels: [
          { goal: { seed: 18 }, stars: [34, 52], map: rows('S....... SR...... ..R..... ........ ........ .....R.. ......RS .......S') },
          { goal: { sun: 14, seed: 12 }, stars: [43, 56], map: rows('...UU... ........ ..S..S.. B......B B......B ..S..S.. ........ ...UU...') },
          { goal: { score: 2300 }, stars: [89, 100], map: rows('........ ..BRRB.. ........ .R....R. .R....R. ........ ..BRRB.. ........') },
          { goal: { water: 14, seed: 14 }, stars: [46, 65], map: rows('W.B..B.S ........ ........ ..S..W.. ..W..S.. ........ ........ S.B..B.W') },
        ],
      },
      {
        name: 'River gauge',
        fact: 'A rating curve turns a river’s measured water level into an estimate of its flow.',
        levels: [
          { goal: { water: 24 }, stars: [34, 46], map: rows('B......B W......W ........ W......W W......W ........ W......W B......B') },
          { goal: { sun: 18 }, stars: [38, 55], map: rows('U.B..B.U ........ ........ ..U..U.. ........ ........ ........ U.B..B.U') },
          { goal: { score: 2600 }, stars: [100, 112], map: rows('R.B..B.R ........ ........ B......B ........ ........ ........ R.B..B.R') },
          { goal: { water: 12, seed: 12, sun: 10 }, stars: [55, 73], map: rows('W.S..U.W ........ ........ B......B B......B ........ ........ U.S..W.U') },
        ],
      },
      {
        name: 'Flood map',
        fact: 'A 100-year flood has a 1% chance of being reached or exceeded in any year.',
        levels: [
          { goal: { water: 28 }, stars: [45, 60], map: rows('........ ........ ........ W......W ........ W.B..B.W BW.WW.WB ........') },
          { goal: { water: 16, sun: 16 }, stars: [46, 59], map: rows('WU....UW ........ ........ ..BBBB.. ........ ........ ........ UW....WU') },
          { goal: { score: 2800 }, stars: [109, 119], map: rows('RB....BR ........ ........ ...RR... ...RR... ........ ........ RB....BR') },
          { goal: { water: 14, seed: 14, sun: 12 }, stars: [59, 76], map: rows('W.S..S.W ........ U......U ...BB... ........ U......U ........ S.W..W.S') },
        ],
      },
    ],
  },
  {
    name: 'Working water',
    ending: 'Every drop did its work!',
    regions: [
      {
        name: 'Reservoir',
        fact: 'Reservoirs can store wet-season water for use in the dry season.',
        levels: [
          { goal: { water: 20 }, stars: [29, 39], map: rows('B......B B......B ........ ........ ........ ........ .WWWWWW. ........') },
          { goal: { seed: 16, water: 12 }, stars: [48, 64], map: rows('........ S.B..B.S ........ W......W W......W ........ S.B..B.S ........') },
          { goal: { score: 2400 }, stars: [97, 109], map: rows('........ B.R..R.B ........ ........ ........ ........ B.R..R.B ........') },
        ],
      },
      {
        name: 'Irrigation canal',
        fact: 'Lining a canal reduces the water that seeps out of it on the way to the fields.',
        levels: [
          { goal: { water: 26 }, stars: [55, 79], map: rows('.W.W.W.W ........ ........ B......B ........ ........ ........ W.W.W.W.') },
          { goal: { seed: 20 }, stars: [39, 61], map: rows('S.S..S.S ........ ........ ..BBBB.. ........ ........ ........ S.S..S.S') },
          { goal: { water: 14, sun: 16 }, stars: [50, 64], map: rows('U......U ..W..W.. ........ B......B B......B ........ ..W..W.. U......U') },
        ],
      },
      {
        name: 'Rice terraces',
        fact: 'The Rice Terraces of the Philippine Cordilleras are a UNESCO World Heritage Site.',
        levels: [
          { goal: { seed: 22 }, stars: [40, 54], map: rows('......SS ....B... ..SS.... ........ ........ ....SS.. ...B.... SS......') },
          { goal: { score: 2700 }, stars: [106, 117], map: rows('RR....BB ........ ........ ..R..B.. ..B..R.. ........ ........ BB....RR') },
          { goal: { seed: 16, sun: 16 }, stars: [49, 65], map: rows('S..BB..U ........ ........ .U....S. .S....U. ........ ........ U..BB..S') },
        ],
      },
      {
        name: 'Hydropower',
        fact: 'Hydropower plants turn the energy of falling water into electricity.',
        levels: [
          { goal: { sun: 24 }, stars: [39, 61], map: rows('U..UU..U ........ .B....B. ........ ........ .B....B. ........ U..UU..U') },
          { goal: { water: 18, sun: 14 }, stars: [46, 56], map: rows('..WBBW.. ........ ........ U......U U......U ........ ........ ..WBBW..') },
          { goal: { score: 3000 }, stars: [117, 131], map: rows('B.B..B.B ........ ........ ........ ........ ........ ........ B.B..B.B') },
        ],
      },
      {
        name: 'Treatment plant',
        fact: 'Many treatment plants filter water through sand and then disinfect it.',
        levels: [
          { goal: { water: 30 }, stars: [46, 64], map: rows('W..WW..W ........ ........ B......B B......B ........ ........ W..WW..W') },
          { goal: { water: 14, seed: 14, sun: 14 }, stars: [61, 70], map: rows('B.S..S.B ........ U......U ........ ........ U......U ........ B.W..W.B') },
          { goal: { water: 20, seed: 20 }, stars: [58, 71], map: rows('W.S..S.W ........ ........ B..BB..B ........ ........ ........ S.W..W.S') },
        ],
      },
    ],
  },
  {
    name: 'Changing climate',
    ending: 'You guided the whole basin through!',
    regions: [
      {
        name: 'Dry season',
        fact: 'El Niño often brings drier than normal conditions to the Philippines.',
        levels: [
          { goal: { sun: 20 }, stars: [46, 64], map: rows('U.B..B.U ........ ........ .U....U. ........ ........ ........ U.B..B.U') },
          { goal: { score: 2600 }, stars: [101, 113], map: rows('B..BB..B ........ ........ ........ ........ ........ ........ B..BB..B') },
          { goal: { sun: 18, seed: 14 }, stars: [48, 64], map: rows('U.S..S.U ........ .B....B. ........ ........ .B....B. ........ U.S..S.U') },
        ],
      },
      {
        name: 'Heavier rain',
        fact: 'Air can hold about 7% more water vapour for each 1 °C of warming.',
        levels: [
          { goal: { water: 28 }, stars: [49, 67], map: rows('W......W ..W..W.. ........ B......B B......B ........ ..W..W.. W......W') },
          { goal: { water: 16, sun: 16 }, stars: [46, 58], map: rows('UB....BW ........ ........ ..U..W.. ..W..U.. ........ ........ WB....BU') },
          { goal: { score: 3000 }, stars: [116, 128], map: rows('BR....RB ........ ........ .B....B. ........ ........ ........ BR....RB') },
        ],
      },
      {
        name: 'Melting ice',
        fact: 'Glaciers and ice sheets hold more than two thirds of Earth’s fresh water.',
        levels: [
          { goal: { water: 32 }, stars: [46, 59], map: rows('WW....WW ........ ........ ..B..B.. ..B..B.. ........ ........ WW....WW') },
          { goal: { water: 18, seed: 18 }, stars: [57, 72], map: rows('W.B..B.S ........ S......W ........ ........ W......S ........ S.B..B.W') },
          { goal: { score: 3200 }, stars: [125, 140], map: rows('B......B ........ ..B..B.. ........ ........ ..B..B.. ........ B......B') },
        ],
      },
      {
        name: 'Rising sea',
        fact: 'Global mean sea level rose by about 20 cm between 1901 and 2018.',
        levels: [
          { goal: { water: 26, sun: 14 }, stars: [58, 70], map: rows('W..UU..W ........ ........ B.B..B.B ........ ........ ........ W..UU..W') },
          { goal: { water: 34 }, stars: [52, 65], map: rows('W.W..W.W ........ ........ B......B B......B ........ ........ W.W..W.W') },
          { goal: { water: 12, seed: 16, sun: 16 }, stars: [67, 79], map: rows('U.B..B.S ........ ........ W......W ........ ........ ........ S.B..B.U') },
        ],
      },
      {
        name: 'Restored river',
        fact: 'Trees along a riverbank help hold the soil and shade the water.',
        levels: [
          { goal: { seed: 28 }, stars: [46, 61], map: rows('S.S..S.S ........ .B....B. ........ ........ .B....B. ........ S.S..S.S') },
          { goal: { score: 3500 }, stars: [135, 154], map: rows('B..RR..B ........ ........ B......B ........ ........ ........ B..RR..B') },
          { goal: { water: 24, seed: 24, sun: 24 }, stars: [103, 116], map: rows('B.W..S.B ........ U......U ........ ........ U......U ........ B.S..W.B') },
        ],
      },
    ],
  },
];

export const REGIONS = CHAPTERS.flatMap((c) => c.regions);
export const LEVELS = REGIONS.flatMap((r) => r.levels);
