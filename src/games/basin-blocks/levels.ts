export type Item = 'water' | 'seed' | 'sun';
export type Goal = Partial<Record<Item | 'score', number>>;

export interface Level {
  goal: Goal;
  /** Most pieces allowed for three stars and for two stars. Finishing always earns one. */
  stars: [number, number];
  /**
   * 8 rows: . empty, # block, w water, s seed, u sun, R rock (takes two clears), B boulder (takes three),
   * L levee (never clears, but counts as filled),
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
 * use water, how the climate is changing it, and how basins are protected. Levels are numbered straight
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
  {
    name: 'River defences',
    ending: 'The river towns are safe!',
    regions: [
      {
        name: 'Levee line',
        fact: 'Levees keep high water off the land beside a river, but can raise water levels elsewhere.',
        levels: [
          { goal: { sun: 22 }, stars: [29, 40], map: rows('........ Lu.RR.uL ........ ..u..u.. ..u..u.. ........ Lu.RR.uL ........') },
          { goal: { seed: 10, water: 12 }, stars: [28, 38], map: rows('B......B ....sw.. .w...... .s.LL... ...LL.s. ......w. ..ws.... B......B') },
          { goal: { water: 10, sun: 10, seed: 8 }, stars: [32, 43], map: rows('.RL..LR. .wU..Uw. .s....s. ........ ........ .s....s. .wU..Uw. .RL..LR.') },
          { goal: { sun: 12, seed: 10 }, stars: [30, 41], map: rows('BL....LB .u....u. s......s ........ ........ s......s .u....u. BL....LB') },
        ],
      },
      {
        name: 'Detention basin',
        fact: 'A detention basin holds storm runoff for a while and releases it slowly.',
        levels: [
          { goal: { water: 22 }, stars: [28, 39], map: rows('..w..w.. ........ .R....R. .Rw..wR. .Rw..wR. .R....R. ........ ..w..w..') },
          { goal: { sun: 12, seed: 16 }, stars: [37, 49], map: rows('.L....L. RS....SR .u....u. ........ ........ .u....u. RS....SR .L....L.') },
          { goal: { score: 2120 }, stars: [79, 88], map: rows('..L..L.. ..L..L.. ........ ........ ........ ...BB... ...BB... ........') },
          { goal: { score: 2260 }, stars: [81, 91], map: rows('........ ........ ........ LB....BL LB....BL ........ ........ ........') },
        ],
      },
      {
        name: 'Rain garden',
        fact: 'Rain gardens let runoff from roofs and streets soak into the ground.',
        levels: [
          { goal: { water: 24 }, stars: [32, 44], map: rows('...w.R.. .L....L. R....... ...ww..w w..ww... .......R .L....L. ..R.w...') },
          { goal: { sun: 14, seed: 12 }, stars: [41, 55], map: rows('........ ..U..U.. ..SBBS.. ........ ........ ..SBBS.. ..U..U.. ........') },
          { goal: { seed: 12, sun: 14, water: 12 }, stars: [47, 59], map: rows('Rw.s..LR L......w ........ ...UU..s s..UU... ........ w......L RL..s.wR') },
          { goal: { seed: 18, water: 14 }, stars: [44, 52], map: rows('...L.Bw. w....... B...s... ..s....L L....s.. ...s...B .......w .wB.L...') },
        ],
      },
      {
        name: 'Early warning',
        fact: 'Flood warnings give people time to move to higher ground.',
        levels: [
          { goal: { seed: 24 }, stars: [34, 46], map: rows('B..LL..B ........ ........ ..SSSS.. ..SSSS.. ........ ........ B..LL..B') },
          { goal: { water: 14, sun: 18 }, stars: [46, 56], map: rows('........ WR....RW L......L ...uu... ...uu... L......L WR....RW ........') },
          { goal: { score: 2480 }, stars: [96, 109], map: rows('.R.BB.R. ........ ........ ........ ........ ........ ........ .R.BB.R.') },
          { goal: { score: 2720 }, stars: [106, 119], map: rows('RL....LR ........ ........ ........ ........ ........ ........ RL....LR') },
        ],
      },
      {
        name: 'Spillway',
        fact: 'A spillway lets extra water pass a dam safely during a flood.',
        levels: [
          { goal: { sun: 24 }, stars: [30, 38], map: rows('B....L.B ........ L..uu... ..uLLu.. ..uLLu.. ...uu..L ........ B.L....B') },
          { goal: { seed: 18, sun: 16 }, stars: [47, 57], map: rows('........ .s.RR.s. .u....u. .L....L. ..u..u.. ..LRRL.. ........ s......s') },
          { goal: { seed: 14, sun: 14, water: 14 }, stars: [56, 68], map: rows('s...w..s .LR...L. ......R. w..UU... ...UU..w .R...... .L...RL. s..w...s') },
          { goal: { water: 18, sun: 18, seed: 18 }, stars: [71, 88], map: rows('..RssR.. u......u L......L .w....w. .w....w. L......L u......u ..RssR..') },
        ],
      },
    ],
  },
  {
    name: 'Soil and crops',
    ending: 'The harvest is in!',
    regions: [
      {
        name: 'Root zone',
        fact: 'Most crops take up much of their water from the upper part of the soil.',
        levels: [
          { goal: { score: 1600 }, stars: [64, 70], map: rows('.L...... .......L ........ ...BB... ...BB... ........ L....... ......L.') },
          { goal: { water: 20 }, stars: [25, 37], map: rows('.L....R. R..ww..L ........ .w....w. .w....w. ........ L..ww..R .R....L.') },
          { goal: { sun: 14, seed: 14 }, stars: [37, 49], map: rows('...LL... ...BB... s......s U......U U......U s......s ...BB... ...LL...') },
        ],
      },
      {
        name: 'Drip irrigation',
        fact: 'Drip irrigation delivers water slowly, close to the roots of each plant.',
        levels: [
          { goal: { water: 12, sun: 12, seed: 10 }, stars: [42, 54], map: rows('..sLLs.. ..w..w.. ........ .UR..RU. .UR..RU. ........ ..w..w.. ..sLLs..') },
          { goal: { sun: 12, water: 14 }, stars: [37, 49], map: rows('...WW... .u....u. ........ ..B..B.. ..B..B.. ........ .u....u. ...WW...') },
          { goal: { water: 22 }, stars: [30, 40], map: rows('........ .ww..ww. R......R ...LL... ...LL... R......R .ww..ww. ........') },
        ],
      },
      {
        name: 'Soil moisture',
        fact: 'NASA’s SMAP satellite, launched in 2015, senses water in the top 5 cm of soil.',
        levels: [
          { goal: { water: 16, seed: 14 }, stars: [43, 52], map: rows('...ww... s......s ...ww... ..L..L.. ........ .s.RR.s. RL....LR ........') },
          { goal: { score: 2400 }, stars: [84, 94], map: rows('........ ........ ...RR... ...LL... ...LL... ...RR... ........ ........') },
          { goal: { score: 2440 }, stars: [83, 94], map: rows('..B..B.. ..R..R.. ........ ...LL... ...LL... ........ ..R..R.. ..B..B..') },
        ],
      },
      {
        name: 'Thirsty air',
        fact: 'Evapotranspiration is water evaporating from the soil plus water given off by plants.',
        levels: [
          { goal: { water: 28 }, stars: [38, 51], map: rows('.B....B. R......R ..W..W.. ..RWWR.. ..RWWR.. ..W..W.. R......R .B....B.') },
          { goal: { water: 16, sun: 14 }, stars: [40, 52], map: rows('...RR... .L....L. .Lu..uL. .w....w. .w....w. .Lu..uL. .L....L. ...RR...') },
          { goal: { water: 12, seed: 14, sun: 12 }, stars: [49, 61], map: rows('.L.UU.L. S......S ..S..S.. ........ ........ .LW..WL. WUR..RUW R......R') },
        ],
      },
      {
        name: 'Rice paddy',
        fact: 'Letting rice fields dry between waterings can save irrigation water.',
        levels: [
          { goal: { sun: 18, water: 18 }, stars: [49, 61], map: rows('L.UBBU.L .L.ww.L. ........ ........ ........ ........ .L.ww.L. L.UBBU.L') },
          { goal: { water: 28 }, stars: [37, 49], map: rows('.wR..Rw. w......w ..B..B.. L......L L......L ..B..B.. w......w .wR..Rw.') },
          { goal: { water: 18, seed: 18, sun: 18 }, stars: [71, 82], map: rows('.U....U. .S....S. ...WW... R..LL..R R..LL..R ...WW... .S....S. .U....U.') },
        ],
      },
    ],
  },
  {
    name: 'Living waters',
    ending: 'The wetlands are full of life!',
    regions: [
      {
        name: 'Marsh',
        fact: 'Wetlands trap sediment and take up nutrients from the water passing through them.',
        levels: [
          { goal: { sun: 12, water: 10 }, stars: [31, 42], map: rows('...BB... .u....u. ...ww... ...LL... ...LL... ...ww... .u....u. ...BB...') },
          { goal: { water: 8, seed: 10, sun: 8 }, stars: [40, 60], map: rows('LW...B.L .....s.W Bs...... ...uu... ...uu... ......sB W.s..... L.B...WL') },
          { goal: { sun: 14, seed: 12 }, stars: [34, 46], map: rows('..s..s.. ...LL... ........ ..RuuR.. ..RuuR.. ........ ...LL... ..s..s..') },
        ],
      },
      {
        name: 'Peatland',
        fact: 'Peatlands cover about 3% of the land but hold more carbon than all the world’s forests.',
        levels: [
          { goal: { seed: 20 }, stars: [25, 39], map: rows('s..BB..s sL....Ls ........ ........ ........ ........ sL....Ls s..BB..s') },
          { goal: { water: 16, seed: 14 }, stars: [46, 58], map: rows('...R.W.. ...S.... W....... ......SR RS...... .......W ....S... ..W.R...') },
          { goal: { score: 1960 }, stars: [70, 80], map: rows('........ ........ ...R.... ...LLR.. ..RLL... ....R... ........ ........') },
        ],
      },
      {
        name: 'Oxbow lake',
        fact: 'An oxbow lake forms when a river cuts off one of its own bends.',
        levels: [
          { goal: { score: 2360 }, stars: [86, 98], map: rows('...LL... ........ ........ ........ ........ ........ L.BBBB.L ........') },
          { goal: { water: 24 }, stars: [34, 46], map: rows('..L..L.. R......R WR....RW W......W W......W WR....RW R......R ..L..L..') },
          { goal: { seed: 14, sun: 16 }, stars: [43, 52], map: rows('..LBBL.. ........ ........ U..SS..U U..SS..U ........ ........ ..LBBL..') },
        ],
      },
      {
        name: 'Great lake',
        fact: 'Laguna de Bay is the largest lake in the Philippines.',
        levels: [
          { goal: { water: 14, seed: 14, sun: 12 }, stars: [49, 58], map: rows('..w.BB.. .....u.. Bus..s.w B....... .......B w.s..suB ..u..... ..BB.w..') },
          { goal: { seed: 18, sun: 14 }, stars: [50, 67], map: rows('...LRUS. S..B.... U....... R.....BL LB.....R .......U ....B..S .SURL...') },
          { goal: { water: 30 }, stars: [38, 50], map: rows('........ ........ L..ww..L Lww..wwL ........ LRw..wRL .R.LL.R. ........') },
        ],
      },
      {
        name: 'Fish run',
        fact: 'Fish ladders can help fish swim past dams to reach their spawning grounds.',
        levels: [
          { goal: { water: 18, sun: 20 }, stars: [52, 62], map: rows('...WW... ........ .R....R. .RLUULR. .RLUULR. .R....R. ........ ...WW...') },
          { goal: { score: 3060 }, stars: [112, 123], map: rows('........ LR....RL ........ ...RR... ...RR... ........ LR....RL ........') },
          { goal: { sun: 18, seed: 16, water: 16 }, stars: [64, 73], map: rows('...LL... B......B .u.WW.u. .S....S. .S....S. .u.WW.u. B......B ...LL...') },
        ],
      },
    ],
  },
  {
    name: 'Data and models',
    ending: 'Your model matches the river!',
    regions: [
      {
        name: 'Rain gauge',
        fact: 'One millimetre of rain on one square metre of ground is one litre of water.',
        levels: [
          { goal: { sun: 14, seed: 12 }, stars: [38, 49], map: rows('..SRRS.. ........ u......u .L....L. .L....L. u......u ........ ..SRRS..') },
          { goal: { seed: 18 }, stars: [25, 37], map: rows('..LBBL.. ........ .s....s. .s....s. L......L ........ sB....Bs ..s..s..') },
          { goal: { seed: 14, water: 10 }, stars: [31, 41], map: rows('L..WW..L ........ ........ .B.ss.B. .B.ss.B. ........ ........ L..WW..L') },
          { goal: { score: 1680 }, stars: [64, 74], map: rows('......L. L....... ........ ...BB... ...BB... ........ .......L .L......') },
        ],
      },
      {
        name: 'Water balance',
        fact: 'Rain on a basin leaves as river flow or evapotranspiration, or stays in storage.',
        levels: [
          { goal: { score: 1880 }, stars: [75, 88], map: rows('..R..... ........ ...R...R .....R.. ..R..... R...R... ........ .....R..') },
          { goal: { seed: 22 }, stars: [28, 39], map: rows('.....s.. .....s.. ss.R.... ...LLR.. ..RLL... ....R.ss ..s..... ..s.....') },
          { goal: { water: 14, sun: 12 }, stars: [35, 43], map: rows('L......L .B.LL.B. ...UU... wUw..wUw ........ ........ ...BB... ........') },
          { goal: { water: 10, seed: 12, sun: 10 }, stars: [36, 46], map: rows('...LL... R......R ...RR... Ws.UU.sW Ws.UU.sW ...RR... R......R ...LL...') },
        ],
      },
      {
        name: 'Runoff model',
        fact: 'Rain falling on soil that is already wet usually produces more runoff.',
        levels: [
          { goal: { seed: 14, water: 12 }, stars: [37, 47], map: rows('R..WW..R ........ ...SS... ...LL... ...LL... ...SS... ........ R..WW..R') },
          { goal: { sun: 26 }, stars: [47, 67], map: rows('.U....U. U......U ...BB... ........ ........ ...BB... U......U .U....U.') },
          { goal: { water: 18, sun: 16 }, stars: [49, 61], map: rows('R...U.LR L....... ...w.... U....w.. ..w....U ....w... .......L RL.U...R') },
          { goal: { score: 1900 }, stars: [71, 80], map: rows('.L...L.. .....R.L LR...... ........ ........ ......RL L.R..... ..L...L.') },
        ],
      },
      {
        name: 'Calibration',
        fact: 'Calibration adjusts a model until its results closely match what was measured.',
        levels: [
          { goal: { score: 2340 }, stars: [87, 93], map: rows('.B....B. ........ ........ ...BB... ........ LL....LL ........ ........') },
          { goal: { water: 28 }, stars: [37, 49], map: rows('w......w .R....R. ........ wL....Lw wL....Lw ........ .R....R. w......w') },
          { goal: { sun: 14, seed: 18 }, stars: [45, 55], map: rows('........ R......R .R....R. .S.UU.S. .S.UU.S. .R....R. R......R ........') },
          { goal: { sun: 14, seed: 12, water: 14 }, stars: [51, 59], map: rows('R...s..R ..L.W... ..u.RuL. sWR..... .....RWs .LuR.u.. ...W.L.. R..s...R') },
        ],
      },
      {
        name: 'Forecast',
        fact: 'An ensemble forecast runs a model many times to show the range of likely outcomes.',
        levels: [
          { goal: { water: 16, seed: 20 }, stars: [49, 59], map: rows('..wL.... ...s.... ..R..R.w ......sL Ls...... w.R..R.. ....s... ....Lw..') },
          { goal: { water: 28 }, stars: [37, 46], map: rows('..w..w.. ..w..w.. ...BB... ..L..L.. ..L..L.. ...BB... ..w..w.. ..w..w..') },
          { goal: { water: 16, seed: 16 }, stars: [43, 55], map: rows('........ R.LWWL.R ........ ...SS... ...SS... ........ R.LWWL.R ........') },
          { goal: { seed: 18, sun: 18, water: 16 }, stars: [68, 79], map: rows('wR....Rw ........ US....SU .B.LL.B. .B.LL.B. US....SU ........ wR....Rw') },
        ],
      },
    ],
  },
  {
    name: 'Islands and coasts',
    ending: 'Every island is protected!',
    regions: [
      {
        name: 'Ridge to reef',
        fact: 'Soil washed off eroding slopes can smother coral reefs downstream.',
        levels: [
          { goal: { seed: 10, water: 10, sun: 10 }, stars: [39, 49], map: rows('LuS....L ..W....u ......WS ...RR... ...RR... SW...... u....W.. L....SuL') },
          { goal: { sun: 10, water: 12 }, stars: [31, 43], map: rows('........ ........ RU....UR W.UWWU.W ........ L......L ...RR... L......L') },
          { goal: { sun: 18 }, stars: [23, 35], map: rows('...uu... B......B u..LL..u ........ ........ u..LL..u B......B ...uu...') },
        ],
      },
      {
        name: 'Storm surge',
        fact: 'A storm surge is seawater pushed ashore mainly by a storm’s strong winds.',
        levels: [
          { goal: { sun: 12, water: 14 }, stars: [36, 52], map: rows('.U.LL.U. .w.BB.w. ........ ........ ........ ........ .w.BB.w. .U.LL.U.') },
          { goal: { score: 1820 }, stars: [78, 91], map: rows('..B..B.. ........ ........ ........ ........ ........ ........ ..B..B..') },
          { goal: { score: 1960 }, stars: [73, 82], map: rows('.BL..LB. ........ ........ ........ ........ ........ ........ .BL..LB.') },
        ],
      },
      {
        name: 'Salty wells',
        fact: 'Pumping too much groundwater near the coast can draw seawater into wells.',
        levels: [
          { goal: { seed: 26 }, stars: [35, 46], map: rows('...ss... .R....R. ........ ..L..L.. ........ ........ .sL..Ls. .RssssR.') },
          { goal: { water: 18, sun: 18 }, stars: [50, 60], map: rows('........ L..RR..L ...uu... ..R..R.. ........ .W....W. .u....u. LW....WL') },
          { goal: { sun: 12, water: 12, seed: 12 }, stars: [46, 60], map: rows('........ u......u ..LWWL.. s.B..B.s s.B..B.s ..LWWL.. u......u ........') },
        ],
      },
      {
        name: 'Many islands',
        fact: 'The Philippines has more than 7,600 islands.',
        levels: [
          { goal: { sun: 16, seed: 18 }, stars: [52, 61], map: rows('R......R ....S... ..U..U.. .S...... ......S. ..U..U.. ...S.... R......R') },
          { goal: { seed: 30 }, stars: [40, 52], map: rows('L.....sL s....B.. .B..s... ..s..... .....s.. ...s..B. ..B....s Ls.....L') },
          { goal: { water: 14, sun: 18 }, stars: [46, 60], map: rows('...BB... BW....WB W......W .ULBBLU. ..U..U.. ........ ........ .L.BB.L.') },
        ],
      },
      {
        name: 'Seagrass bed',
        fact: 'Seagrasses are flowering plants that live under the sea.',
        levels: [
          { goal: { score: 2860 }, stars: [88, 100], map: rows('........ ........ L.R..R.L L......L L......L L.R..R.L ........ ........') },
          { goal: { score: 2760 }, stars: [86, 97], map: rows('LL....LL ........ ...BB... ........ ........ ...BB... ........ LL....LL') },
          { goal: { water: 16, seed: 18, sun: 16 }, stars: [68, 77], map: rows('.ULSSLU. ........ ...WW... ...BB... ...BB... ...WW... ........ .ULSSLU.') },
        ],
      },
    ],
  },
  {
    name: 'One water planet',
    ending: 'You are a master of the water cycle!',
    regions: [
      {
        name: 'Shared rivers',
        fact: 'More than 150 countries share a river, lake or aquifer with a neighbour.',
        levels: [
          { goal: { sun: 22 }, stars: [28, 38], map: rows('........ L.u..u.L ..u..u.. ..B..B.. ..B..B.. ..u..u.. L.u..u.L ........') },
          { goal: { water: 14, seed: 10 }, stars: [32, 43], map: rows('...BB... w......w ..s..s.. B......B L......L sL....Ls ...ww... ........') },
          { goal: { score: 1640 }, stars: [67, 74], map: rows('........ ........ R..RR..R ........ ........ ........ L......L .L....L.') },
        ],
      },
      {
        name: 'Clean water',
        fact: 'Clean water and sanitation for everyone is Sustainable Development Goal 6.',
        levels: [
          { goal: { score: 2080 }, stars: [72, 85], map: rows('........ ........ ........ R..LL..R R..LL..R ........ ........ ........') },
          { goal: { water: 24 }, stars: [33, 44], map: rows('..w..w.. ........ w...R..w ..R..... .....R.. w..R...w ........ ..w..w..') },
          { goal: { seed: 12, sun: 12 }, stars: [35, 48], map: rows('..s..s.. ........ .U....U. RL....LR RL....LR .U....U. ........ ..s..s..') },
        ],
      },
      {
        name: 'Water footprint',
        fact: 'A water footprint counts the water used to make the things we eat, wear and buy.',
        levels: [
          { goal: { water: 12, sun: 10, seed: 10 }, stars: [41, 55], map: rows('...ss... .Lu..uL. .W....W. ...RR... .u....u. ........ s.R..R.s ..WLLW..') },
          { goal: { sun: 18, seed: 14 }, stars: [46, 58], map: rows('L.s..s.L U.R..R.U L......L ........ ........ ..R..R.. ........ Us....sU') },
          { goal: { water: 24 }, stars: [31, 40], map: rows('...ww... .Bw..wB. .L....L. ........ ........ .L....L. .Bw..wB. ...ww...') },
        ],
      },
      {
        name: 'Fog harvest',
        fact: 'In some dry places, people collect drinking water from fog with nets.',
        levels: [
          { goal: { water: 16, seed: 18 }, stars: [52, 65], map: rows('.W.s..R. R..R...W ........ ......Rs sR...... ........ W...R..R .R..s.W.') },
          { goal: { score: 2480 }, stars: [92, 103], map: rows('L......L ...BB... ........ ........ ........ ........ ...BB... L......L') },
          { goal: { score: 2820 }, stars: [101, 114], map: rows('.R....L. LBR...BR ......R. ........ ........ .R...... RB...RBL .L....R.') },
        ],
      },
      {
        name: 'Blue planet',
        fact: 'Water covers about 71% of Earth’s surface.',
        levels: [
          { goal: { seed: 26 }, stars: [32, 41], map: rows('........ s..ss..s L......L ..LBBL.. ..LBBL.. L......L s..ss..s ........') },
          { goal: { sun: 16, seed: 16 }, stars: [51, 68], map: rows('.R....R. U......U ...SS... .L....L. .L....L. ...SS... U......U .R....R.') },
          { goal: { sun: 18, water: 16, seed: 18 }, stars: [67, 80], map: rows('USWL..RU R......S .......W ...RR..L L..RR... W....... S......R UR..LWSU') },
        ],
      },
    ],
  },
];

export const REGIONS = CHAPTERS.flatMap((c) => c.regions);
export const LEVELS = REGIONS.flatMap((r) => r.levels);
