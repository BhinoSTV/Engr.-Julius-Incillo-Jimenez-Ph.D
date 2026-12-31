export type Item = 'water' | 'seed' | 'sun';
export type Goal = Partial<Record<Item | 'score', number>>;

export interface Level {
  goal: Goal;
  /** Most pieces allowed for three stars and for two stars. Finishing always earns one. */
  stars: [number, number];
  /**
   * 8 rows: . empty, # block, w water, s seed, u sun, R rock (takes two clears), B boulder (takes three),
   * L levee (never clears, but counts as filled),
   * C storm cloud (clears the squares around it too),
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
  {
    name: 'Hidden rivers',
    ending: 'The underground river sees daylight!',
    regions: [
      {
        name: 'Cave river',
        fact: 'Some rivers run underground through caves that water has dissolved in limestone.',
        levels: [
          { goal: { water: 16 }, stars: [28, 38], map: rows('..w.wR.. ........ R..C...w w....C.. ..C....w w...C..R ........ ..Rw.w..') },
          { goal: { water: 14, seed: 14 }, stars: [39, 49], map: rows('..s..s.. RC....CR ........ ........ .R....R. ...ss... .WW..WW. ..C..C..') },
          { goal: { water: 10, sun: 10, seed: 10 }, stars: [37, 52], map: rows('w.RwwR.w ...CC... ..R..R.. U......U U......U .s....s. sR....Rs RL....LR') },
          { goal: { sun: 12, water: 14 }, stars: [40, 59], map: rows('W..u...W ........ ..B..B.. .......u u....... ..B..B.. ........ W...u..W') },
        ],
      },
      {
        name: 'Sinkhole',
        fact: 'A sinkhole can form when water dissolves the rock below and the ground falls in.',
        levels: [
          { goal: { sun: 18 }, stars: [34, 46], map: rows('R....UCR C.U..... U.....U. ........ ........ .U.....U .....U.C RCU....R') },
          { goal: { seed: 16, sun: 14 }, stars: [42, 52], map: rows('.......L C.s...sC ...u..Bu ......B. .B...... uB..u... Cs...s.C L.......') },
          { goal: { score: 2100 }, stars: [84, 94], map: rows('.C..B... .......C ........ B....... .......B ........ C....... ...B..C.') },
          { goal: { score: 1900 }, stars: [88, 96], map: rows('........ ...R.... ........ ......R. .R...... ........ ....R... ........') },
        ],
      },
      {
        name: 'Dripstone',
        fact: 'Stalactites grow as dripping water leaves tiny amounts of mineral behind.',
        levels: [
          { goal: { sun: 22 }, stars: [31, 40], map: rows('uC....Cu ........ .B....B. ..u..u.. ..u..u.. .B....B. ........ uC....Cu') },
          { goal: { water: 12, seed: 12 }, stars: [34, 44], map: rows('........ .SL..LS. ..C..C.. .RW..WR. .RW..WR. ..C..C.. .SL..LS. ........') },
          { goal: { sun: 14, seed: 12, water: 14 }, stars: [51, 64], map: rows('R...W.LR L..CS... ....R... WSRuu.C. .C.uuRSW ...R.... ...SC..L RL.W...R') },
          { goal: { seed: 14, water: 16 }, stars: [44, 56], map: rows('R..CC..R ........ ..S..S.. w......w w......w ..S..S.. ........ R..CC..R') },
        ],
      },
      {
        name: 'Aquifer',
        fact: 'An aquifer is rock or sediment that holds water and lets it flow to wells and springs.',
        levels: [
          { goal: { sun: 24 }, stars: [29, 40], map: rows('...UU... .C.BB.C. ........ .L.UU.L. .L.UU.L. ........ .C.BB.C. ...UU...') },
          { goal: { water: 16, seed: 16 }, stars: [47, 61], map: rows('C.....SC S...W... ....B... .WB..... .....BW. ...B.... ...W...S CS.....C') },
          { goal: { score: 2800 }, stars: [106, 113], map: rows('...LL... ........ C......C ...RR... ...RR... C......C ........ ...LL...') },
          { goal: { score: 2500 }, stars: [100, 108], map: rows('......L. L.RR.... ...C..R. .....CR. .RC..... .R..C... ....RR.L .L......') },
        ],
      },
      {
        name: 'Palawan cave',
        fact: 'The Puerto Princesa Subterranean River in Palawan flows underground to the sea.',
        levels: [
          { goal: { sun: 26 }, stars: [39, 46], map: rows('........ ...UL... ..UBCU.. .LC..BU. .UB..CL. ..UCBU.. ...LU... ........') },
          { goal: { seed: 18, water: 18 }, stars: [52, 65], map: rows('..L..L.. WRC..CRW ........ .B.ss.B. .B.ss.B. ........ WRC..CRW ..L..L..') },
          { goal: { sun: 16, seed: 16, water: 16 }, stars: [64, 73], map: rows('.C....C. L......L ...SS... RuW..WuR RuW..WuR ...SS... L......L .C....C.') },
          { goal: { water: 18, seed: 18, sun: 16 }, stars: [70, 83], map: rows('.UR..RU. L......L L.W..W.L W......W S..RR..S ...CC... .CRUURC. .SR..RS.') },
        ],
      },
    ],
  },
  {
    name: 'Storm makers',
    ending: 'You calmed the storm!',
    regions: [
      {
        name: 'Thundercloud',
        fact: 'Thunderclouds can grow taller than the highest mountains.',
        levels: [
          { goal: { score: 1600 }, stars: [70, 76], map: rows('........ ...CC... ...CC... R......R ........ ........ R......R L......L') },
          { goal: { seed: 18 }, stars: [23, 32], map: rows('.....C.. .s..R.s. C...s... .RsLL... ...LLsR. ...s...C .s.R..s. ..C.....') },
          { goal: { water: 10, sun: 10 }, stars: [32, 44], map: rows('w....Rw. ..UC.... ........ .CU.R... ...R.UC. ........ ....CU.. .wR....w') },
          { goal: { seed: 8, sun: 8, water: 8 }, stars: [38, 58], map: rows('...R.Su. RW.R.... SC...uC. ......RW WR...... .Cu...CS ....R.WR .uS.R...') },
        ],
      },
      {
        name: 'Lightning',
        fact: 'Lightning can heat the air to several times the temperature of the Sun’s surface.',
        levels: [
          { goal: { sun: 12, water: 16 }, stars: [43, 59], map: rows('....U... ..C.RW.. .W....C. UR...... ......RU .C....W. ..WR.C.. ...U....') },
          { goal: { seed: 18 }, stars: [24, 32], map: rows('.C....C. ..s..s.. ........ R..ss..R s.CLLC.s ........ ...ss... ..R..R..') },
          { goal: { seed: 14, water: 16 }, stars: [49, 76], map: rows('..RWWR.. .RC..CR. ........ S......S ..CSSC.. ........ ........ .W....W.') },
          { goal: { score: 2300 }, stars: [90, 104], map: rows('........ .B..C.B. ........ .C...... ......C. ........ .B.C..B. ........') },
        ],
      },
      {
        name: 'Hailstone',
        fact: 'Hail grows as strong updrafts carry ice through very cold water droplets in a storm.',
        levels: [
          { goal: { score: 2000 }, stars: [79, 88], map: rows('.C.C...L R......L ...R.... ........ ........ ....R... L......R L...C.C.') },
          { goal: { sun: 24 }, stars: [33, 46], map: rows('.U.BB.U. LU....UL ........ .C....C. .C....C. ........ LU....UL .U.BB.U.') },
          { goal: { water: 16, sun: 16 }, stars: [44, 58], map: rows('..R..WL. L..C.u.. Wu.....R ......C. .C...... R.....uW ..u.C..L .LW..R..') },
          { goal: { seed: 12, water: 12, sun: 12 }, stars: [61, 81], map: rows('..U.B.W. W....... ..Cs.C.U B....s.. ..s....B U.C.sC.. .......W .W.B.U..') },
        ],
      },
      {
        name: 'Eye of the storm',
        fact: 'The eye of a typhoon is usually calm; the strongest winds are in the wall around it.',
        levels: [
          { goal: { sun: 18, seed: 18 }, stars: [55, 64], map: rows('..SUUS.. .L.CC.L. C..RR..C R......R ........ .S....S. U......U L......L') },
          { goal: { water: 22 }, stars: [26, 35], map: rows('R....w.R ....CL.. wL..w... .Cw..... .....wC. ...w..Lw ..LC.... R.w....R') },
          { goal: { sun: 14, water: 14 }, stars: [40, 52], map: rows('...R.u.. ....W.CR ..C..... .u..LLW. .WLL..u. .....C.. RC.W.... ..u.R...') },
          { goal: { score: 2700 }, stars: [95, 103], map: rows('........ C......C ...BB... L......L L......L ...BB... C......C ........') },
        ],
      },
      {
        name: 'Spinning winds',
        fact: 'Typhoons spin counterclockwise in the Northern Hemisphere.',
        levels: [
          { goal: { score: 2700 }, stars: [107, 115], map: rows('LR....RL .C....C. ........ ........ ........ ........ .C....C. LR....RL') },
          { goal: { seed: 28 }, stars: [43, 57], map: rows('..BBBB.. C..SS..C ..S..S.. S..SS..S ........ ..C..C.. ........ ...LL...') },
          { goal: { sun: 18, water: 18 }, stars: [52, 61], map: rows('........ U......U R......R .W.RR.W. .L.WW.L. R..RR..R R.C..C.R ..URRU..') },
          { goal: { sun: 18, water: 16, seed: 16 }, stars: [64, 82], map: rows('.L...... ....RS.L .S.wu... .Ru..w.. ..w..uR. ...uw.S. L.SR.... ......L.') },
        ],
      },
    ],
  },
  {
    name: 'Frozen world',
    ending: 'The ice gives up its secrets!',
    regions: [
      {
        name: 'Snow crystal',
        fact: 'Snow crystals usually have six sides or six arms.',
        levels: [
          { goal: { score: 1500 }, stars: [64, 73], map: rows('....CR.. ........ R....... C....... .......C .......R ........ ..RC....') },
          { goal: { score: 1700 }, stars: [75, 83], map: rows('.C..R... ........ ......R. .......C C....... .R...... ........ ...R..C.') },
          { goal: { sun: 18 }, stars: [25, 38], map: rows('...UU... ........ C..UU..C B......B B......B C..UU..C ........ ...UU...') },
          { goal: { seed: 12, sun: 10 }, stars: [43, 52], map: rows('.LUS.... .......L ....C..U ..CRR..S S..RRC.. U..C.... L....... ....SUL.') },
        ],
      },
      {
        name: 'Glacier',
        fact: 'Glaciers flow slowly downhill under their own weight.',
        levels: [
          { goal: { sun: 12, seed: 12, water: 10 }, stars: [42, 55], map: rows('..B..B.. .WS..SW. .BL..LB. ........ ........ WUC..CUW US....SU C......C') },
          { goal: { seed: 12, sun: 12 }, stars: [40, 58], map: rows('......U. U....... ...RS... ..SCCR.. ..RCCS.. ...SR... .......U .U......') },
          { goal: { sun: 26 }, stars: [49, 70], map: rows('.U...B.. ...C...U B...U... ..U...C. .C...U.. ...U...B U...C... ..B...U.') },
          { goal: { water: 14, sun: 12 }, stars: [46, 59], map: rows('.C....C. B......B W......W .U....U. .U....U. W......W B......B .C....C.') },
        ],
      },
      {
        name: 'Iceberg',
        fact: 'About nine tenths of an iceberg is hidden below the water.',
        levels: [
          { goal: { score: 2000 }, stars: [74, 83], map: rows('........ ........ BC....CB L.B..B.L L.B..B.L BC....CB ........ ........') },
          { goal: { score: 2100 }, stars: [90, 97], map: rows('.CB..BC. ........ ........ ...CC... ..B..B.. ........ ........ ........') },
          { goal: { sun: 28 }, stars: [40, 52], map: rows('........ .UB..BU. UR....RU .C....C. .C....C. UR....RU .UB..BU. ........') },
          { goal: { water: 18, sun: 18 }, stars: [53, 67], map: rows('uCW..WCu ........ .B....B. .L....L. .L....L. .B....B. ........ uCW..WCu') },
        ],
      },
      {
        name: 'Permafrost',
        fact: 'Permafrost is ground that stays frozen for at least two years in a row.',
        levels: [
          { goal: { water: 14, sun: 14, seed: 14 }, stars: [57, 69], map: rows('....CRWL S....W.. L..S...R U......U U......U R...S..L ..W....S LWRC....') },
          { goal: { sun: 18, seed: 14 }, stars: [44, 55], map: rows('B..s..B. .u.u.... .L....RL CR..s..C C..s..RC LR....L. ....u.u. .B..s..B') },
          { goal: { water: 28 }, stars: [36, 45], map: rows('.w....w. .B.LL.B. .Cw..wC. ..B..B.. ..B..B.. .Cw..wC. .B.LL.B. .w....w.') },
          { goal: { sun: 14, water: 14 }, stars: [45, 67], map: rows('.WBUUBW. ..BUUB.. ........ ...CC... ........ CW....WC .B....B. ..B..B..') },
        ],
      },
      {
        name: 'Ice core',
        fact: 'Air bubbles trapped in ice cores record what the atmosphere was like long ago.',
        levels: [
          { goal: { score: 2800 }, stars: [109, 115], map: rows('...BB... ........ ........ ..BCCB.. ..BCCB.. ........ ........ ...BB...') },
          { goal: { score: 2900 }, stars: [107, 117], map: rows('........ ..C..C.. ...RR... .L.RR.L. .L.RR.L. ...RR... ..C..C.. ........') },
          { goal: { water: 32 }, stars: [43, 50], map: rows('.R.WW... ...L...R ..C..C.. W.....LW WL.....W ..C..C.. R...L... ...WW.R.') },
          { goal: { water: 18, sun: 18, seed: 16 }, stars: [70, 82], map: rows('L......L B......B CuW..WuC ...SS... ...SS... CuW..WuC B......B L......L') },
        ],
      },
    ],
  },
  {
    name: 'Deep ocean',
    ending: 'You reached the ocean floor!',
    regions: [
      {
        name: 'Twilight zone',
        fact: 'Sunlight fades with depth, and little of it reaches below 200 metres.',
        levels: [
          { goal: { sun: 10, water: 10 }, stars: [34, 49], map: rows('........ U..BB..U ...CC... ...WW... ...WW... ...CC... U..BB..U ........') },
          { goal: { score: 2000 }, stars: [75, 90], map: rows('..BLLB.. ........ ........ ........ C......C ........ ........ ...BB...') },
          { goal: { score: 1800 }, stars: [70, 82], map: rows('.R.CC.R. ........ ........ L......L ...CC... ........ ........ .R....R.') },
          { goal: { seed: 18 }, stars: [25, 41], map: rows('.L....L. SS....SS ........ B......B B......B ........ SS....SS .L....L.') },
        ],
      },
      {
        name: 'Deep trench',
        fact: 'The Mariana Trench is the deepest known part of the ocean.',
        levels: [
          { goal: { seed: 12, sun: 12 }, stars: [37, 50], map: rows('......B. BCS.U.C. ......S. .U...... ......U. .S...... .C.U.SCB .B......') },
          { goal: { sun: 10, water: 10, seed: 12 }, stars: [38, 53], map: rows('LBW..WBL ........ ...UU... ..sCCs.. ..sCCs.. ...UU... ........ LBW..WBL') },
          { goal: { sun: 16, water: 14 }, stars: [40, 52], map: rows('........ .u.RR.u. W......W LC....CL LC....CL W......W .u.RR.u. ........') },
          { goal: { seed: 24 }, stars: [31, 40], map: rows('........ ...RLs.. .sCs.C.. .L...sR. .Rs...L. ..C.sCs. ..sLR... ........') },
        ],
      },
      {
        name: 'Hot vent',
        fact: 'Life around deep-sea vents gets its energy from chemicals, not from sunlight.',
        levels: [
          { goal: { sun: 14, seed: 16 }, stars: [42, 52], map: rows('.R.RR.R. Ls....sL ..u..u.. ........ ........ ........ LC.ss.CL u......u') },
          { goal: { score: 2400 }, stars: [97, 103], map: rows('........ LR....RL .C....C. ........ ........ .C....C. LR....RL ........') },
          { goal: { score: 2100 }, stars: [90, 100], map: rows('........ ...C.... ..B..... ..B..... .....B.. .....B.. ....C... ........') },
          { goal: { water: 28 }, stars: [40, 50], map: rows('.W....W. WL....LW .R....R. ........ ........ .R....R. WL....LW .W....W.') },
        ],
      },
      {
        name: 'Ocean current',
        fact: 'Ocean currents carry heat from the tropics toward the poles.',
        levels: [
          { goal: { seed: 14, sun: 16 }, stars: [41, 49], map: rows('...RR... .C.SS.C. R......R L.u..u.L L.u..u.L R......R .C.SS.C. ...RR...') },
          { goal: { seed: 14, sun: 12, water: 12 }, stars: [50, 58], map: rows('.U.R..s. sW.B..WU ........ ...CC.BR RB.CC... ........ UW..B.Ws .s..R.U.') },
          { goal: { seed: 14, water: 16 }, stars: [40, 52], map: rows('........ ..BWWB.. s.C..C.s ..L..L.. ..L..L.. s.C..C.s ..BWWB.. ........') },
          { goal: { water: 26 }, stars: [34, 43], map: rows('........ ..C.R... ..WWLWC. .RL..W.. ..W..LR. .CWLWW.. ...R.C.. ........') },
        ],
      },
      {
        name: 'Tide',
        fact: 'The pull of the Moon and the Sun causes the ocean tides.',
        levels: [
          { goal: { water: 20, sun: 20 }, stars: [58, 71], map: rows('...U.B.. ...W.... B.C..C.. ......WU UW...... ..C..C.B ....W... ..B.U...') },
          { goal: { score: 2300 }, stars: [85, 94], map: rows('.C....L. B....BL. ...B.... .......B B....... ....B... .LB....B .L....C.') },
          { goal: { score: 2600 }, stars: [99, 109], map: rows('.L....L. ...RR... ........ C......C C......C ........ ...RR... .L....L.') },
          { goal: { sun: 16, seed: 18, water: 18 }, stars: [67, 77], map: rows('L..C...L .uw..su. .s....w. ...RR..C C..RR... .w....s. .us..wu. L...C..L') },
        ],
      },
    ],
  },
  {
    name: 'River builders',
    ending: 'The river carved its own path!',
    regions: [
      {
        name: 'Meander',
        fact: 'Rivers wear away the outside of a bend and drop sediment on the inside.',
        levels: [
          { goal: { sun: 18 }, stars: [24, 35], map: rows('..LUUL.. ..C..C.. ..U..U.. R......R R......R ..U..U.. ..C..C.. ..LUUL..') },
          { goal: { sun: 14, water: 10 }, stars: [33, 46], map: rows('wU....Uw ..C..C.. ........ ...RR... ...RR... ........ ..C..C.. wU....Uw') },
          { goal: { score: 1700 }, stars: [70, 79], map: rows('....R... ......CR C......R .......R R....... R......C RC...... ...R....') },
          { goal: { score: 2100 }, stars: [88, 99], map: rows('........ ........ ........ ..R..R.. ..R..R.. ........ ........ ........') },
        ],
      },
      {
        name: 'Waterfall',
        fact: 'Many waterfalls form where a river flows from hard rock onto softer rock.',
        levels: [
          { goal: { sun: 24 }, stars: [32, 43], map: rows('u..CC..u R......R ...LL... u......u u......u ...LL... R......R u..CC..u') },
          { goal: { water: 14, sun: 16 }, stars: [49, 58], map: rows('L....RUL UW..C.W. R....... .C...... ......C. .......R .W.C..WU LUR....L') },
          { goal: { water: 12, seed: 12, sun: 12 }, stars: [46, 53], map: rows('wLw..wLw .R....R. ..S..S.. R.uSSu.R ........ ........ C..uu..C ........') },
          { goal: { water: 12, seed: 12 }, stars: [37, 48], map: rows('....Rs.. ...WC... s....... RC....W. .W....CR .......s ...CW... ..sR....') },
        ],
      },
      {
        name: 'Canyon',
        fact: 'Over millions of years, a river can carve a deep canyon through rock.',
        levels: [
          { goal: { seed: 26 }, stars: [40, 47], map: rows('.B...S.. .....C.B SC.S.... .....S.. ..S..... ....S.CS B.C..... ..S...B.') },
          { goal: { sun: 16, water: 12 }, stars: [41, 50], map: rows('...R.w.. .U...RU. ..CR.w.. R....... .......R ..w.RC.. .UR...U. ..w.R...') },
          { goal: { score: 2400 }, stars: [96, 112], map: rows('....R.L. L...C... ........ RC...... ......CR ........ ...C...L .L.R....') },
          { goal: { score: 2700 }, stars: [97, 110], map: rows('.....BL. L....... B....... ........ ........ .......B .......L .LB.....') },
        ],
      },
      {
        name: 'Alluvial fan',
        fact: 'An alluvial fan forms where a steep stream slows down and spreads out its sediment.',
        levels: [
          { goal: { seed: 22 }, stars: [29, 40], map: rows('L......L .L....L. ........ ..C..C.. CB....BC B.s..s.B s..ss..s ...ss...') },
          { goal: { seed: 16, sun: 14 }, stars: [41, 49], map: rows('........ Su....uS R..LL..R ..C..C.. ..C..C.. R..LL..R Su....uS ........') },
          { goal: { water: 14, seed: 14, sun: 12 }, stars: [51, 58], map: rows('.u.C.... .R....Ru ...WR... ..RSSW.C C.WSSR.. ...RW... uR....R. ....C.u.') },
          { goal: { water: 16, seed: 16 }, stars: [44, 58], map: rows('.C....C. .S....S. RL....LR w......w w......w RL....LR .S....S. .C....C.') },
        ],
      },
      {
        name: 'Braided river',
        fact: 'Braided rivers split into many channels around shifting bars of sand and gravel.',
        levels: [
          { goal: { sun: 28 }, stars: [40, 50], map: rows('.LUUUUL. .R....R. B..CC..B ........ ........ B..CC..B .R....R. .LUUUUL.') },
          { goal: { seed: 18, sun: 16 }, stars: [47, 58], map: rows('........ s......s ..U..U.. U..CC..U C......C ..LssL.. .R.RR.R. ........') },
          { goal: { score: 2900 }, stars: [109, 121], map: rows('.L....L. ...RR... .C....C. ...RR... ...RR... .C....C. ...RR... .L....L.') },
          { goal: { seed: 18, water: 16, sun: 18 }, stars: [70, 80], map: rows('s..U..ws w..RB... ........ .B....RU UR....B. ........ ...BR..w sw..U..s') },
        ],
      },
    ],
  },
  {
    name: 'Eyes in orbit',
    ending: 'Nothing escapes your satellites!',
    regions: [
      {
        name: 'Green index',
        fact: 'NDVI compares red and near-infrared light to show how green the land is.',
        levels: [
          { goal: { sun: 14, water: 10 }, stars: [32, 44], map: rows('.......w ...CR..R ...CL... ..w.u..u u..u.w.. ...LC... R..RC... w.......') },
          { goal: { sun: 18 }, stars: [25, 34], map: rows('LB.CC.BL u......u .u....u. ........ ........ .u....u. u......u LB.CC.BL') },
          { goal: { water: 10, seed: 12 }, stars: [29, 37], map: rows('.R....C. Csw...sR ..L..Lw. ........ ........ .wL..L.. Rs...wsC .C....R.') },
          { goal: { score: 1800 }, stars: [70, 79], map: rows('B......B ........ .B....B. ...BB... ........ ...CC... C......C .B....B.') },
        ],
      },
      {
        name: 'Dark water',
        fact: 'Water absorbs most near-infrared light, so it looks dark in those images.',
        levels: [
          { goal: { score: 2200 }, stars: [95, 106], map: rows('........ .B....B. C......C ........ ........ ........ C......C ...BB...') },
          { goal: { water: 24 }, stars: [31, 43], map: rows('...ww... R..LL..R ...ww... .C....C. .C....C. ...ww... R..LL..R ...ww...') },
          { goal: { seed: 16, sun: 14 }, stars: [44, 56], map: rows('.....C.. ...s.... .U.B...s ......UB BU...... s...B.U. ....s... ..C.....') },
          { goal: { water: 12, seed: 10, sun: 12 }, stars: [40, 50], map: rows('..wLLw.. ..C..C.. u......u S..BB..S S..BB..S u......u ..C..C.. ..wLLw..') },
        ],
      },
      {
        name: 'Gravity twins',
        fact: 'The GRACE satellites tracked changes in water storage by measuring gravity.',
        levels: [
          { goal: { water: 14, seed: 14 }, stars: [46, 67], map: rows('.S.WW.S. L..RR..L .C....C. ........ ........ .C....C. L..RR..L .S.WW.S.') },
          { goal: { water: 22 }, stars: [35, 52], map: rows('.CW..WC. BC....CB ........ ........ L......L .W.LL.W. .W.BB.W. ...WW...') },
          { goal: { sun: 16, water: 14 }, stars: [40, 49], map: rows('........ RU....UR R..RR..R UWW..WWU .C....C. ........ ........ C..RR..C') },
          { goal: { score: 2300 }, stars: [89, 100], map: rows('...CC... ...LL... ........ .R....R. .R....R. ........ ...LL... ...CC...') },
        ],
      },
      {
        name: 'Rain from space',
        fact: 'The Global Precipitation Measurement mission maps rain and snow from space.',
        levels: [
          { goal: { score: 2500 }, stars: [100, 114], map: rows('.R.C..L. L......R ........ .......C C....... ........ R......L .L..C.R.') },
          { goal: { sun: 28 }, stars: [38, 47], map: rows('uuR..... .CL.uL.. ....u... ..CR.... ....RC.. ...u.... ..Lu.LC. .....Ruu') },
          { goal: { water: 14, sun: 18 }, stars: [43, 53], map: rows('...CC... ..U..U.. ...BB... W..LL..W W..LL..W ...BB... ..U..U.. ...CC...') },
          { goal: { seed: 14, sun: 12, water: 12 }, stars: [52, 70], map: rows('........ CU....UC B......B ..U..U.. .SCWWCS. ........ S..WW..S ..BLLB..') },
        ],
      },
      {
        name: 'Laser height',
        fact: 'Lidar measures the height of the ground with pulses of laser light.',
        levels: [
          { goal: { water: 16, sun: 18 }, stars: [55, 72], map: rows('B.W..W.B .C....C. ........ B.C..C.B B......B ..uuuu.. .B....B. W......W') },
          { goal: { seed: 24 }, stars: [37, 49], map: rows('SC....CS ...BB... .L....L. S......S S......S .L....L. ...BB... SC....CS') },
          { goal: { water: 20, seed: 20 }, stars: [59, 67], map: rows('..L..... RR...S.. .WS..... ..W....C C....W.. .....SW. ..S...RR .....L..') },
          { goal: { water: 18, sun: 16, seed: 18 }, stars: [70, 81], map: rows('...RSu.. .R..uS.w ........ w..R.R.. ..R.R..w ........ w.Su..R. ..uSR...') },
        ],
      },
    ],
  },
  {
    name: 'Map makers',
    ending: 'The map is complete!',
    regions: [
      {
        name: 'Contour',
        fact: 'A contour line joins points of equal elevation.',
        levels: [
          { goal: { water: 8, seed: 10, sun: 8 }, stars: [35, 52], map: rows('u......u ...SS... .W....W. .CR..RC. .CR..RC. .W....W. ...SS... u......u') },
          { goal: { water: 14, sun: 12 }, stars: [34, 44], map: rows('.RR..RR. ..w..w.. C......C ........ .u.uu.u. ...LL... C......C .w....w.') },
          { goal: { seed: 22 }, stars: [27, 38], map: rows('...LL... ..C..C.. SBS..SBS ........ ........ SBS..SBS ..C..C.. ...LL...') },
          { goal: { sun: 14, water: 14 }, stars: [40, 49], map: rows('B......B .C.w..C. ........ ...UU.w. .w.UU... ........ .C..w.C. B......B') },
        ],
      },
      {
        name: 'Divide',
        fact: 'A drainage divide separates the land that drains to one river from the land beside it.',
        levels: [
          { goal: { score: 1800 }, stars: [79, 91], map: rows('....C.B. B....... ........ C....... .......C ........ .......B .B.C....') },
          { goal: { score: 1800 }, stars: [71, 79], map: rows('L......L ........ R..CC..R ........ ........ R..CC..R ........ L......L') },
          { goal: { sun: 20 }, stars: [25, 34], map: rows('......C. C..u.R.. .RuR.u.. .....Ru. .uR..... ..u.RuR. ..R.u..C .C......') },
          { goal: { seed: 14, water: 16 }, stars: [43, 61], map: rows('.S.ww.S. .w....w. R......R S......S .R....R. ........ ........ ........') },
        ],
      },
      {
        name: 'Map layers',
        fact: 'A GIS stacks layers such as rivers, soil and land use to study a place.',
        levels: [
          { goal: { water: 10, seed: 10, sun: 12 }, stars: [43, 60], map: rows('.R.uu.R. WC....CW ..R..R.. S......S S......S ..R..R.. WC....CW .R.uu.R.') },
          { goal: { water: 12, sun: 12 }, stars: [31, 41], map: rows('LC.WW.CL ........ ........ ..BUUB.. ..BUUB.. ........ ........ LC.WW.CL') },
          { goal: { seed: 24 }, stars: [35, 45], map: rows('.C.B.... .....S.C .SS..S.. .......B B....... ..S..SS. C.S..... ....B.C.') },
          { goal: { water: 18, seed: 14 }, stars: [44, 58], map: rows('........ Ls.BB.sL ........ .C.WW.C. .C.WW.C. ........ Ls.BB.sL ........') },
        ],
      },
      {
        name: 'Latitude',
        fact: 'Latitude measures how far north or south of the equator a place is.',
        levels: [
          { goal: { score: 2400 }, stars: [94, 112], map: rows('...B..B. B....... ...C.... .....C.B B.C..... ....C... .......B .B..B...') },
          { goal: { score: 2700 }, stars: [104, 115], map: rows('...CC... L......L ........ ..B..B.. B.C..C.B ........ ........ ........') },
          { goal: { seed: 24 }, stars: [37, 49], map: rows('...BB... .B....B. ........ .RR..RR. ...SS... ..SSSS.. C......C .S.CC.S.') },
          { goal: { water: 14, sun: 16 }, stars: [40, 50], map: rows('......L. Lu.RB.u. ....W... .BW...R. .R...WB. ...W.... .u.BR.uL .L......') },
        ],
      },
      {
        name: 'Stream order',
        fact: 'In Strahler’s method, two first-order streams meet to form a second-order stream.',
        levels: [
          { goal: { water: 14, seed: 14, sun: 16 }, stars: [60, 70], map: rows('.....B.. ........ B.WsCW.. ..CUUs.. ..sUUC.. ..WCsW.B ........ ..B.....') },
          { goal: { sun: 20, seed: 18 }, stars: [54, 64], map: rows('.CURRL.. R......U .C.S.S.R .......L L....... R.S.S.C. U......R ..LRRUC.') },
          { goal: { sun: 26 }, stars: [34, 44], map: rows('........ u..uu..u .B....B. C.B..B.C C.B..B.C .B....B. u..uu..u ........') },
          { goal: { water: 16, seed: 16, sun: 18 }, stars: [64, 75], map: rows('LL....LL SW.CC.WS R.RuuR.R ........ ...SS... ..C..C.. .uW..Wu. .RR..RR.') },
        ],
      },
    ],
  },
  {
    name: 'City waters',
    ending: 'The city runs with the rain!',
    regions: [
      {
        name: 'Storm drain',
        fact: 'In many cities, storm drains carry street runoff to rivers without treatment.',
        levels: [
          { goal: { seed: 12, sun: 10 }, stars: [37, 52], map: rows('.CL..LC. ........ ........ RS....SR uuC..Cuu ........ ........ S.R..R.S') },
          { goal: { seed: 10, water: 8, sun: 10 }, stars: [40, 50], map: rows('....SUC. C...B... U....... SB.WW... ...WW.BS .......U ...B...C .CUS....') },
          { goal: { sun: 14, seed: 10 }, stars: [37, 52], map: rows('..SC..R. R....... ....u..S ..u....C C....u.. S..u.... .......R .R..CS..') },
          { goal: { water: 24 }, stars: [35, 46], map: rows('.WWBBWW. ........ ........ L......L L......L ........ ........ .WWBBWW.') },
        ],
      },
      {
        name: 'Green roof',
        fact: 'Plants and soil on a green roof hold back part of the rain that falls on it.',
        levels: [
          { goal: { seed: 12, water: 16 }, stars: [40, 49], map: rows('..W..W.. ..RssR.. R......R .C....C. .C....C. R......R ..RssR.. ..W..W..') },
          { goal: { score: 2200 }, stars: [88, 95], map: rows('.L...... ...R...L ...C.... ...RRCR. .RCRR... ....C... L...R... ......L.') },
          { goal: { score: 2400 }, stars: [95, 109], map: rows('.R....R. ........ ........ ..R..R.. ...CC... ........ C......C L......L') },
          { goal: { seed: 26 }, stars: [36, 49], map: rows('s......s .s....s. BC....CB ...LL... ...LL... BC....CB .s....s. s......s') },
        ],
      },
      {
        name: 'Leaky pipe',
        fact: 'Water that is lost or not billed before it reaches customers is non-revenue water.',
        levels: [
          { goal: { sun: 14, seed: 12 }, stars: [37, 46], map: rows('L....R.. SRS..... .C..L... U..CU... ...UC..U ...L..C. .....SRS ..R....L') },
          { goal: { seed: 10, water: 10, sun: 10 }, stars: [38, 50], map: rows('..R.wC.R .sL.Uw.. ........ .C..U..s s..U..C. ........ ..wU.Ls. R.Cw.R..') },
          { goal: { sun: 16, water: 18 }, stars: [47, 59], map: rows('........ U.w..w.U RC....CR ...LL... ...LL... RC....CR U.w..w.U ........') },
          { goal: { water: 22 }, stars: [28, 38], map: rows('..w...L. LC..R.C. ..w..w.w .R...... ......R. w.w..w.. .C.R..CL .L...w..') },
        ],
      },
      {
        name: 'Rain barrel',
        fact: 'Rainwater harvesting collects rain, often from roofs, for later use.',
        levels: [
          { goal: { sun: 18, water: 16 }, stars: [47, 62], map: rows('...RR... W......W u..CC..u ........ .RCuuCR. L..WW..L ...LL... ........') },
          { goal: { score: 2500 }, stars: [111, 120], map: rows('........ ....C... ........ .C.RR... ...RR.C. ........ ...C.... ........') },
          { goal: { score: 2500 }, stars: [101, 110], map: rows('..C.B... ........ .......C B....... .......B C....... ........ ...B.C..') },
          { goal: { water: 28 }, stars: [37, 46], map: rows('.WB..BW. .W....W. .L.CC.L. ........ ........ .L.CC.L. .W....W. .WB..BW.') },
        ],
      },
      {
        name: 'Porous street',
        fact: 'Permeable pavement lets rain soak through it into the ground.',
        levels: [
          { goal: { seed: 18, sun: 18 }, stars: [52, 65], map: rows('U.....LU L..CB... ...RS... .BS..RC. .CR..SB. ...SR... ...BC..L UL.....U') },
          { goal: { sun: 16, seed: 16, water: 14 }, stars: [58, 68], map: rows('.W....W. .URRRRU. ...SS... R.C..C.R ..S..S.. .R.WW.R. ...UU... ........') },
          { goal: { seed: 20, water: 20 }, stars: [55, 70], map: rows('........ C......C ..WBBW.. ..B..B.. ...ss... C.W..W.C ..BBBB.. ..s..s..') },
          { goal: { water: 16, seed: 16, sun: 16 }, stars: [64, 76], map: rows('........ ..SBBS.. .wB..Bw. ..U..U.. ..U..U.. .wB..Bw. ..SBBS.. ........') },
        ],
      },
    ],
  },
  {
    name: 'Water lab',
    ending: 'Every sample passed the test!',
    regions: [
      {
        name: 'Sea salt',
        fact: 'Each kilogram of seawater holds about 35 grams of dissolved salts on average.',
        levels: [
          { goal: { sun: 18 }, stars: [25, 34], map: rows('BuC....B .....u.u .u.L...C .....L.. ..L..... C...L.u. u.u..... B....CuB') },
          { goal: { sun: 10, water: 14 }, stars: [34, 46], map: rows('...CC... .R....R. .Wu..uW. ........ ........ .Wu..uW. .R....R. ...CC...') },
          { goal: { seed: 8, sun: 8, water: 8 }, stars: [28, 39], map: rows('.L...... .R...CRL .C.Su... ..uWWS.. ..SWWu.. ...uS.C. LRC...R. ......L.') },
          { goal: { water: 10, seed: 10 }, stars: [28, 40], map: rows('L.R.CW.L .....s.. Ws.....R C....... .......C R.....sW ..s..... L.WC.R.L') },
        ],
      },
      {
        name: 'Acid or base',
        fact: 'A pH of 7 is neutral; lower values are acidic and higher values are basic.',
        levels: [
          { goal: { seed: 20 }, stars: [28, 37], map: rows('R......R sL....Ls s..CC..s ........ ........ C.R..R.C .s....s. ...ss...') },
          { goal: { sun: 14, water: 12 }, stars: [37, 46], map: rows('.R....R. .U....U. ..C..C.. ..W..W.. ..W..W.. ..C..C.. .U....U. .R....R.') },
          { goal: { score: 1900 }, stars: [84, 97], map: rows('...R.... ........ ....C..R R..R..C. .C..R..R R..C.... ........ ....R...') },
          { goal: { score: 2400 }, stars: [97, 112], map: rows('...BB... ...BB... ..C..C.. ........ ........ ..C..C.. ...BB... ...BB...') },
        ],
      },
      {
        name: 'Oxygen',
        fact: 'Cold water can hold more dissolved oxygen than warm water.',
        levels: [
          { goal: { sun: 22 }, stars: [34, 49], map: rows('..U..U.. .R....R. ........ ..CUUC.. ..CUUC.. ........ .R....R. ..U..U..') },
          { goal: { seed: 12, water: 12 }, stars: [46, 62], map: rows('..C..C.. .S....S. ........ ........ ..R..R.. W.W..W.W .R....R. .S....S.') },
          { goal: { water: 14, seed: 12, sun: 12 }, stars: [47, 61], map: rows('R.RLLR.R U......U U......U ........ ..W..W.. ..SLLS.. CRW..WRC R.SCCS.R') },
          { goal: { water: 18, sun: 18 }, stars: [49, 64], map: rows('UBL..LBU ........ ..C..C.. .w....w. .w....w. ..C..C.. ........ UBL..LBU') },
        ],
      },
      {
        name: 'Algal bloom',
        fact: 'Too many nutrients can feed algal blooms, which use up oxygen as they decay.',
        levels: [
          { goal: { water: 22 }, stars: [34, 47], map: rows('...C.... .RB...R. ..W..WB. ...WW..C C..WW... .BW..W.. .R...BR. ....C...') },
          { goal: { water: 18, sun: 16 }, stars: [46, 57], map: rows('........ BCU..UCB ........ w..LL..w w..LL..w ........ BCU..UCB ........') },
          { goal: { score: 2700 }, stars: [91, 100], map: rows('........ ...CC... B......B ...LL... ...LL... B......B ...CC... ........') },
          { goal: { score: 2400 }, stars: [99, 109], map: rows('..L..L.. ........ ........ ...CC... ........ ...BB... .B....B. C......C') },
        ],
      },
      {
        name: 'Muddy water',
        fact: 'Turbidity describes how cloudy water is.',
        levels: [
          { goal: { water: 24 }, stars: [43, 60], map: rows('..W..W.. W..WW..W ........ .W....W. ........ ........ B......B C..BB..C') },
          { goal: { water: 20, sun: 16 }, stars: [52, 63], map: rows('..LwwL.. ...UU... B......B C......C C......C B......B ...UU... ..LwwL..') },
          { goal: { sun: 16, seed: 16, water: 14 }, stars: [60, 71], map: rows('SB.C..uS u....W.B .W...... ...BB..C C..BB... ......W. B.W....u Su..C.BS') },
          { goal: { water: 16, sun: 16, seed: 16 }, stars: [64, 76], map: rows('.SRLLRS. Cu....uC ........ .W.BB.W. .W.BB.W. ........ Cu....uC .SRLLRS.') },
        ],
      },
    ],
  },
  {
    name: 'Living basin',
    ending: 'The whole basin is alive!',
    regions: [
      {
        name: 'Tree canopy',
        fact: 'Leaves catch some of the rain before it reaches the ground; this is interception.',
        levels: [
          { goal: { score: 1700 }, stars: [67, 73], map: rows('.RRLLRR. ........ ........ ..C..C.. ..C..C.. ........ ........ .RRLLRR.') },
          { goal: { water: 16 }, stars: [22, 31], map: rows('........ .w....w. ..w..w.. w......w .w....w. C......C ...LL... .RR..RR.') },
          { goal: { seed: 14, sun: 10 }, stars: [41, 52], map: rows('C..SS..C ........ R......R .U....U. .U....U. R......R ........ C..SS..C') },
          { goal: { sun: 10, water: 8, seed: 8 }, stars: [33, 44], map: rows('...uu... ..R..R.. W.s..s.W L......L L......L W.s..s.W ..R..R.. ...uu...') },
        ],
      },
      {
        name: 'Mussel bed',
        fact: 'Mussels feed by filtering tiny particles out of the water.',
        levels: [
          { goal: { seed: 12, sun: 16 }, stars: [42, 54], map: rows('....C.R. R..u.... ...S.... C....Su. .uS....C ....S... ....u..R .R.C....') },
          { goal: { sun: 22 }, stars: [28, 40], map: rows('.R....R. .uC..Cu. L......L ...uu... ...uu... L......L .uC..Cu. .R....R.') },
          { goal: { sun: 16, seed: 14 }, stars: [40, 52], map: rows('.u.LL.u. .s....s. ........ .B.CC.B. .B.CC.B. ........ .s....s. .u.LL.u.') },
          { goal: { score: 1900 }, stars: [71, 82], map: rows('.R...... ....C..R ........ .C.LL... ...LL.C. ........ R..C.... ......R.') },
        ],
      },
      {
        name: 'Dragonfly pond',
        fact: 'Young dragonflies live underwater before they grow wings.',
        levels: [
          { goal: { score: 2000 }, stars: [73, 83], map: rows('.C....C. ........ ...RR... ...LL... ...LL... ...RR... ........ .C....C.') },
          { goal: { water: 26 }, stars: [34, 44], map: rows('........ ..WBBW.. .C....C. LW....WL LW....WL .C....C. ..WBBW.. ........') },
          { goal: { seed: 14, sun: 14 }, stars: [37, 52], map: rows('......B. Bu..s.u. ..RC.R.. .s...C.. ..C...s. ..R.CR.. .u.s..uB .B......') },
          { goal: { sun: 14, seed: 12, water: 12 }, stars: [52, 63], map: rows('SRR..BUU ..BC.WC. ........ ....SW.. ..WS.... ........ .CW.CB.. UUB..RRS') },
        ],
      },
      {
        name: 'Frog song',
        fact: 'Frogs can absorb water and some oxygen through their skin.',
        levels: [
          { goal: { water: 16, sun: 16 }, stars: [44, 52], map: rows('........ ..L..L.. u......u WCR..RCW WCR..RCW u......u ..L..L.. ........') },
          { goal: { water: 26 }, stars: [34, 43], map: rows('....w... ....CL.. .L.w.... wC.RRw.. ..wRR.Cw ....w.L. ..LC.... ...w....') },
          { goal: { water: 16, sun: 16 }, stars: [43, 55], map: rows('.C....C. .BBLLBB. .u....u. ...ww... ...ww... .u....u. .BBLLBB. .C....C.') },
          { goal: { score: 2400 }, stars: [90, 97], map: rows('...CC... ........ ...LL... ...RR... ...RR... ...LL... ........ ...CC...') },
        ],
      },
      {
        name: 'Bird stopover',
        fact: 'Many migrating birds stop at wetlands to rest and feed.',
        levels: [
          { goal: { score: 2500 }, stars: [93, 103], map: rows('L....C.L ..R..... C.R..RR. ........ ........ .RR..R.C .....R.. L.C....L') },
          { goal: { seed: 30 }, stars: [40, 51], map: rows('B.s..s.B ........ .L....L. s..CC..s s..CC..s .L....L. ........ B.s..s.B') },
          { goal: { water: 20, seed: 16 }, stars: [55, 70], map: rows('......S. SB.C..B. ....B... ..BWW.C. .C.WWB.. ...B.... .B..C.BS .S......') },
          { goal: { sun: 18, seed: 16, water: 16 }, stars: [67, 79], map: rows('........ .R....R. ........ u.WRRW.u Ru.WW.uR ...RR... .S....S. ..S..S..') },
        ],
      },
    ],
  },
  {
    name: 'Engineers at work',
    ending: 'Your works will last for ages!',
    regions: [
      {
        name: 'Aqueduct',
        fact: 'Roman aqueducts used gravity to carry water over long distances.',
        levels: [
          { goal: { score: 1600 }, stars: [61, 68], map: rows('R..CC..R ........ ........ ...LL... ...LL... ........ ........ R..CC..R') },
          { goal: { score: 1600 }, stars: [71, 79], map: rows('........ ........ .C....C. ..R..R.. ..R..R.. .C....C. ........ ........') },
          { goal: { seed: 18 }, stars: [28, 39], map: rows('.RL..... ...S...R ...CS..L ..S..CS. .SC..S.. L..SC... R...S... .....LR.') },
          { goal: { water: 14, seed: 14 }, stars: [37, 50], map: rows('.B...sL. ........ ..w..... .sB..w.. ..w..Bs. .....w.. ........ .Ls...B.') },
        ],
      },
      {
        name: 'Pump station',
        fact: 'Pumps add energy to water so that it can move uphill.',
        levels: [
          { goal: { water: 10, sun: 10, seed: 10 }, stars: [37, 46], map: rows('...ss... ........ .RU..UR. .LwCCwL. .LwCCwL. .RU..UR. ........ ...ss...') },
          { goal: { water: 16, seed: 14 }, stars: [43, 53], map: rows('.C...... .Rw...RC ..S..Sw. ........ ........ .wS..S.. CR...wR. ......C.') },
          { goal: { sun: 24 }, stars: [31, 41], map: rows('........ ..LuuL.. ..u..u.. ..CBBC.. ..CBBC.. ..u..u.. ..LuuL.. ........') },
          { goal: { sun: 16, water: 16 }, stars: [46, 56], map: rows('L......L .B.UU.B. ...CC... ..W..W.. ..W..W.. ...CC... .B.UU.B. L......L') },
        ],
      },
      {
        name: 'Weir',
        fact: 'The depth of water flowing over a weir can be used to work out the flow.',
        levels: [
          { goal: { score: 2200 }, stars: [92, 104], map: rows('........ .R....R. ..C..C.. ........ ........ ..C..C.. .R....R. ........') },
          { goal: { score: 2400 }, stars: [102, 121], map: rows('........ ..C..C.. ..R..R.. ........ ........ ..R..R.. ..C..C.. ........') },
          { goal: { water: 24 }, stars: [34, 44], map: rows('..WWWW.. ........ .L.BB.L. C......C C......C .L.BB.L. ........ ..WWWW..') },
          { goal: { seed: 18, water: 14 }, stars: [46, 56], map: rows('......s. s.R.W... ...C..R. .W.LLC.. ..CLL.W. .R..C... ...W.R.s .s......') },
        ],
      },
      {
        name: 'Turbine hall',
        fact: 'A turbine’s power depends on the flow and on the height the water falls.',
        levels: [
          { goal: { water: 12, sun: 14, seed: 14 }, stars: [50, 64], map: rows('R.sCCs.R B.R..R.B w..BB..w .wC..Cw. ...ss... ........ U......U ...UU...') },
          { goal: { water: 16, seed: 16 }, stars: [46, 55], map: rows('.C...... .L..w.LC ...s.... .w.BBs.. ..sBB.w. ....s... CL.w..L. ......C.') },
          { goal: { seed: 24 }, stars: [31, 43], map: rows('C..sB.sC s....... ....B... B.B....s s....B.B ...B.... .......s Cs.Bs..C') },
          { goal: { seed: 14, sun: 18 }, stars: [47, 58], map: rows('.C....C. ........ .U.BB.U. ..S..S.. ..S..S.. .U.BB.U. ........ .C....C.') },
        ],
      },
      {
        name: 'Smooth channel',
        fact: 'Water flows faster in a smooth channel than in a rough one of the same shape and slope.',
        levels: [
          { goal: { score: 2600 }, stars: [106, 124], map: rows('........ .B...CB. .C..B... ..B..... .....B.. ...B..C. .BC...B. ........') },
          { goal: { score: 2800 }, stars: [98, 110], map: rows('........ ..R.C... ....R.R. .CRLL... ...LLRC. .R.R.... ...C.R.. ........') },
          { goal: { seed: 26 }, stars: [41, 55], map: rows('C......C ..S..S.. ...SS... B.SSSS.B .C....C. ..B..B.. ........ ..L..L..') },
          { goal: { seed: 16, water: 16, sun: 16 }, stars: [61, 74], map: rows('.C.LL.C. ...RR... W......W U.S..S.U U.S..S.U W......W ...RR... .C.LL.C.') },
        ],
      },
    ],
  },
  {
    name: 'Drylands',
    ending: 'You found water in the desert!',
    regions: [
      {
        name: 'Desert',
        fact: 'Deserts are defined by how little rain they get, not by heat.',
        levels: [
          { goal: { sun: 12, water: 10 }, stars: [29, 38], map: rows('B.....L. B...Cw.. u...C... ....Lu.w w.uL.... ...C...u ..wC...B .L.....B') },
          { goal: { score: 1800 }, stars: [74, 86], map: rows('B.B....C ........ ........ C....... .......C ........ ........ C....B.B') },
          { goal: { score: 1700 }, stars: [68, 76], map: rows('.L...... .....R.L .R...... ...CC... ...CC... ......R. L.R..... ......L.') },
          { goal: { water: 24 }, stars: [33, 43], map: rows('Rw.ww.wR ........ ........ ..R..R.. .R....R. ........ w......w R..ww..R') },
        ],
      },
      {
        name: 'Flash flood',
        fact: 'A flash flood can fill a dry riverbed within minutes.',
        levels: [
          { goal: { seed: 14, sun: 16 }, stars: [40, 49], map: rows('........ ..CSSC.. .RS..SR. ........ ...UU... UC.LL.CU .R.LL.R. ........') },
          { goal: { seed: 10, sun: 12, water: 10 }, stars: [40, 52], map: rows('..B..... ....S... ...CU..B .SUwwC.. ..CwwUS. B..UC... ...S.... .....B..') },
          { goal: { seed: 16, water: 16 }, stars: [46, 55], map: rows('....CS.. .....W.. SWBB.B.. C....B.. ..B....C ..B.BBWS ..W..... ..SC....') },
          { goal: { seed: 22 }, stars: [37, 49], map: rows('....R..R ...SS... R......S ..S..R.. ..R..S.. S......R ...SS... R..R....') },
        ],
      },
      {
        name: 'Oasis',
        fact: 'An oasis forms where groundwater comes near or reaches the surface in a desert.',
        levels: [
          { goal: { seed: 12, water: 12 }, stars: [43, 55], map: rows('..W..... .R...RR. .R.C...W ...ssC.. ..Css... W...C.R. .RR...R. .....W..') },
          { goal: { score: 2500 }, stars: [98, 105], map: rows('.C....C. ........ ........ ........ ..R..R.. .C....C. RL....LR .L....L.') },
          { goal: { score: 2500 }, stars: [100, 112], map: rows('........ .B....B. ..B..B.. ........ C......C ........ ........ ........') },
          { goal: { seed: 28 }, stars: [40, 50], map: rows('S.....SS S..RL... ........ .L....R. .R....L. ........ ...LR..S SS.....S') },
        ],
      },
      {
        name: 'Salt flat',
        fact: 'Salt flats are left behind when shallow lakes evaporate.',
        levels: [
          { goal: { sun: 14, water: 16 }, stars: [43, 55], map: rows('.L...... .U.R..UL ...CW... ..W..CR. .RC..W.. ...WC... LU..R.U. ......L.') },
          { goal: { sun: 12, seed: 14, water: 12 }, stars: [49, 58], map: rows('..WUUW.. ..CLLC.. ...BB... ..S..S.. ..S..S.. ...BB... ..CLLC.. ..WUUW..') },
          { goal: { sun: 16, seed: 14 }, stars: [43, 52], map: rows('...UU... ........ LCR..RCL s......s s......s LCR..RCL ........ ...UU...') },
          { goal: { seed: 30 }, stars: [47, 61], map: rows('.CR..SS. SL....LC S......R ...RR... ...RR... R......S CL....LS .SS..RC.') },
        ],
      },
      {
        name: 'Cactus',
        fact: 'Cacti store water in their thick stems.',
        levels: [
          { goal: { sun: 18, water: 16 }, stars: [44, 58], map: rows('........ CLR..RLC ...ww... .u....u. .u....u. ...ww... CLR..RLC ........') },
          { goal: { score: 2200 }, stars: [83, 94], map: rows('........ C......C L......L ...BB... ...BB... L......L C......C ........') },
          { goal: { score: 2700 }, stars: [106, 110], map: rows('.C....L. L......C ...R.... .....R.. ..R..... ....R... C......L .L....C.') },
          { goal: { seed: 16, sun: 18, water: 18 }, stars: [70, 87], map: rows('wLC..CLw .S....S. .B....B. ...uu... ...uu... .B....B. .S....S. wLC..CLw') },
        ],
      },
    ],
  },
  {
    name: 'Fire and water',
    ending: 'The volcano sleeps again!',
    regions: [
      {
        name: 'Volcano lake',
        fact: 'Taal Volcano in Batangas stands inside a lake.',
        levels: [
          { goal: { seed: 18 }, stars: [30, 43], map: rows('..SSSS.. ........ ........ CBL..LBC CBL..LBC ........ ........ ..SSSS..') },
          { goal: { water: 10, sun: 10 }, stars: [30, 40], map: rows('.w....w. ...RR... ........ .w.LL.w. ...CC... ...uu... ........ L.uRRu.L') },
          { goal: { score: 1700 }, stars: [61, 70], map: rows('LC....CL ........ B......B ...LL... ........ ........ B......B ........') },
          { goal: { score: 1800 }, stars: [74, 83], map: rows('R..R...R ........ ........ .......R R....... ........ ........ R...R..R') },
        ],
      },
      {
        name: 'Geyser',
        fact: 'A geyser erupts when heated underground water turns to steam and pushes upward.',
        levels: [
          { goal: { sun: 24 }, stars: [38, 47], map: rows('.....UU. .....R.. .C.C.... .UU....R R....UU. ....C.C. ..R..... .UU.....') },
          { goal: { sun: 16, seed: 12 }, stars: [40, 55], map: rows('...S..UC ....C... S...RRU. ........ ........ .URR...S ...C.... CU..S...') },
          { goal: { seed: 12, water: 12, sun: 12 }, stars: [43, 55], map: rows('..C..C.. ........ ..SuuS.. .BLwwLB. .BLwwLB. ..SuuS.. ........ ..C..C..') },
          { goal: { water: 16, seed: 12 }, stars: [44, 59], map: rows('.W....W. RC....CR ........ ........ ..ssss.. ........ CRL..LRC L..WW..L') },
        ],
      },
      {
        name: 'Lahar',
        fact: 'A lahar is a fast flow of volcanic ash, rock and water.',
        levels: [
          { goal: { seed: 22 }, stars: [32, 46], map: rows('SB....BS ...CC... ........ ........ SSC..CSS ..SLLS.. .B.LL.B. ........') },
          { goal: { sun: 16, water: 12 }, stars: [41, 52], map: rows('...CC... .BU..UB. ..W..W.. ........ ........ ..W..W.. .BU..UB. ...CC...') },
          { goal: { score: 2500 }, stars: [103, 110], map: rows('...R.R.. C....... ........ ........ ........ ........ .......C ..R.R...') },
          { goal: { score: 2300 }, stars: [82, 97], map: rows('RC....CR ........ ........ L......L L......L ........ ........ RC....CR') },
        ],
      },
      {
        name: 'Hot spring',
        fact: 'Many hot springs are groundwater warmed by heat inside the Earth.',
        levels: [
          { goal: { sun: 24 }, stars: [37, 48], map: rows('u..R...u .uC..Ru. .R....C. ...RR..R R..RR... .C....R. .uR..Cu. u...R..u') },
          { goal: { sun: 14, water: 16 }, stars: [41, 52], map: rows('L.UC.R.L ...R.... R..W...U .....WRC CRW..... U...W..R ....R... L.R.CU.L') },
          { goal: { seed: 12, water: 12, sun: 12 }, stars: [46, 60], map: rows('RSC..CSR ..U..U.. WCW..WCW ..U..U.. BL....LB B......B LR....RL ..S..S..') },
          { goal: { sun: 16, water: 14 }, stars: [40, 48], map: rows('..w...B. B.L.u... ...C..Lw .u...C.. ..C...u. wL..C... ...u.L.B .B...w..') },
        ],
      },
      {
        name: 'Ash soil',
        fact: 'Weathered volcanic ash can form very fertile soil.',
        levels: [
          { goal: { water: 24 }, stars: [38, 53], map: rows('WCR....W .......C ..B..B.R ...WW... ...WW... R.B..B.. C....... W....RCW') },
          { goal: { sun: 16, seed: 16 }, stars: [43, 58], map: rows('..C..C.. ..s..s.. .R....R. BuR..RuB BuR..RuB .R....R. ..s..s.. ..C..C..') },
          { goal: { score: 2600 }, stars: [92, 104], map: rows('........ LB....BL ........ CB....BC CB....BC ........ LB....BL ........') },
          { goal: { sun: 16, water: 18, seed: 16 }, stars: [68, 78], map: rows('.sL..Ls. R.sWWs.R ...BB... UC....CU .C....C. ........ ...WW... UBR..RBU') },
        ],
      },
    ],
  },
  {
    name: 'Future water',
    ending: 'The future has enough for everyone!',
    regions: [
      {
        name: 'Desalination',
        fact: 'Desalination turns seawater into fresh water, but it takes a lot of energy.',
        levels: [
          { goal: { seed: 12, sun: 14 }, stars: [36, 53], map: rows('LCu..uCL ........ S......S B......B B......B S......S ........ LCu..uCL') },
          { goal: { water: 20 }, stars: [34, 55], map: rows('W......W ...LL... C......C R.W..W.R R.W..W.R C......C ...LL... W......W') },
          { goal: { seed: 12, water: 12 }, stars: [37, 51], map: rows('.....S.. ..C.RW.. SW....C. .R...... ......R. .C....WS ..WR.C.. ..S.....') },
          { goal: { score: 2000 }, stars: [85, 96], map: rows('......C. R....C.. ........ ....R... ...R.... ........ ..C....R .C......') },
        ],
      },
      {
        name: 'Water reuse',
        fact: 'Treated wastewater can be used again for irrigation and industry.',
        levels: [
          { goal: { score: 2100 }, stars: [81, 94], map: rows('.L....L. ..CRRC.. ........ ........ ........ ........ ..CRRC.. .L....L.') },
          { goal: { sun: 18 }, stars: [25, 34], map: rows('...B.... ........ ..C.UC.. ..UUU..B B..UUU.. ..CU.C.. ........ ....B...') },
          { goal: { sun: 16, seed: 12 }, stars: [51, 68], map: rows('U......U RR....RR .C....C. ..RRRR.. U..SS..U ...CC... ........ .S....S.') },
          { goal: { sun: 10, seed: 10, water: 12 }, stars: [46, 58], map: rows('..W...s. s....... ...R...W ...uuR.. ..Ruu... W...R... .......s .s...W..') },
        ],
      },
      {
        name: 'Smart field',
        fact: 'Soil sensors can help farmers decide when their crops need water.',
        levels: [
          { goal: { sun: 14, seed: 12 }, stars: [42, 53], map: rows('.UC..... .B...... ...U.BC. ..S....S S....S.. .CB.U... ......B. .....CU.') },
          { goal: { seed: 22 }, stars: [40, 52], map: rows('...C.S.. .B.S.... ......SS ....C.B. .B.C.... SS...... ....S.B. ..S.C...') },
          { goal: { sun: 16, water: 14 }, stars: [42, 58], map: rows('....R.L. LU....U. ..w..w.. R..CC... ...CC..R ..w..w.. .U....UL .L.R....') },
          { goal: { score: 2600 }, stars: [101, 116], map: rows('...CR... .L....L. ........ R......C C......R ........ .L....L. ...RC...') },
        ],
      },
      {
        name: 'Nature first',
        fact: 'Restoring wetlands and forests can help lower flood risk.',
        levels: [
          { goal: { score: 2400 }, stars: [94, 106], map: rows('RC....CR L......L ........ ........ ........ ........ L......L RC....CR') },
          { goal: { seed: 24 }, stars: [32, 40], map: rows('..s..s.. C......C s.B..B.s .L....L. .L....L. s.B..B.s C......C ..s..s..') },
          { goal: { sun: 18, seed: 18 }, stars: [52, 58], map: rows('....L.C. C.S..... ..u.RuS. L.R..... .....R.L .SuR.u.. .....S.C .C.L....') },
          { goal: { seed: 12, water: 12, sun: 12 }, stars: [49, 80], map: rows('U.W..W.U ..CBBC.. ...SS... ...LL... ...LL... ...SS... ..CBBC.. U.W..W.U') },
        ],
      },
      {
        name: 'Climate model',
        fact: 'Climate models divide the air, land and ocean into a grid of boxes.',
        levels: [
          { goal: { water: 20, sun: 16 }, stars: [50, 61], map: rows('W.B..B.W L......L ...CC... ...uu... ...uu... ...CC... L......L W.B..B.W') },
          { goal: { water: 28 }, stars: [43, 57], map: rows('..B..C.. .WW...W. C...R.WB ..R..... .....R.. BW.R...C .W...WW. ..C..B..') },
          { goal: { sun: 16, seed: 20 }, stars: [53, 61], map: rows('.S....S. ........ Bu.CC.uB .B....B. .B....B. Bu.CC.uB ........ .S....S.') },
          { goal: { sun: 18, water: 18, seed: 18 }, stars: [73, 85], map: rows('s..W...s .C.R..C. ....U... ..U...RW WR...U.. ...U.... .C..R.C. s...W..s') },
        ],
      },
    ],
  },
  {
    name: 'Beyond Earth',
    ending: 'All 500 levels finished. You are a legend!',
    regions: [
      {
        name: 'Mars',
        fact: 'Mars has water ice at its poles.',
        levels: [
          { goal: { sun: 8, water: 8, seed: 10 }, stars: [34, 58], map: rows('WUC.R..W ..s....U ......sC R....... .......R Cs...... U....s.. W..R.CUW') },
          { goal: { seed: 10, water: 12 }, stars: [34, 47], map: rows('s......s .R....R. ........ CW....WC CW....WC ........ .R....R. s......s') },
          { goal: { seed: 18 }, stars: [40, 55], map: rows('SR....RS ..C..C.. ........ ..S..S.. ..S..S.. ........ ..C..C.. SR....RS') },
          { goal: { seed: 14, water: 10 }, stars: [32, 43], map: rows('..wRRw.. ........ .L....L. .s....s. ........ .L.ss.L. w......w ...RR...') },
        ],
      },
      {
        name: 'Europa',
        fact: 'Jupiter’s moon Europa probably has an ocean under its icy crust.',
        levels: [
          { goal: { score: 1800 }, stars: [70, 82], map: rows('........ ........ ........ .C.RR.C. C......C L......L ...RR... ........') },
          { goal: { score: 2200 }, stars: [86, 100], map: rows('........ B..BB..B C......C ........ ........ C......C B..BB..B ........') },
          { goal: { sun: 22 }, stars: [35, 52], map: rows('.u....R. R.R....u ....u.R. ..uCC... ...CCu.. .R.u.... u....R.R .R....u.') },
          { goal: { seed: 12, sun: 14 }, stars: [34, 49], map: rows('.....u.. ...S.... ....C..R ..SR..uC Cu..RS.. R..C.... ....S... ..u.....') },
        ],
      },
      {
        name: 'Enceladus',
        fact: 'Saturn’s moon Enceladus sprays water vapour and ice into space.',
        levels: [
          { goal: { water: 12, seed: 10, sun: 10 }, stars: [41, 49], map: rows('u..CB..u ..w..... ......w. B..SS..C C..SS..B .w...... .....w.. u..BC..u') },
          { goal: { sun: 12, water: 12 }, stars: [37, 52], map: rows('u......u ..u..u.. ........ ...CC... ..W..W.. ..BBBB.. .W....W. ..C..C..') },
          { goal: { water: 28 }, stars: [37, 49], map: rows('..LBBL.. .wC..Cw. ........ wBB..BBw ..L..L.. w......w ...BB... w......w') },
          { goal: { seed: 14, sun: 16 }, stars: [44, 55], map: rows('B....S.B ....R... S...U... .RU..... .....UR. ...U...S ...R.... B.S....B') },
        ],
      },
      {
        name: 'Comet',
        fact: 'Comets are made of ice, dust and rock.',
        levels: [
          { goal: { score: 2500 }, stars: [105, 120], map: rows('........ .C....C. ...B.... ...RRB.. ..BRR... ....B... .C....C. ........') },
          { goal: { score: 2800 }, stars: [109, 121], map: rows('B.CC..B. ........ B....... B....... .......B .......B ........ .B..CC.B') },
          { goal: { water: 26 }, stars: [40, 46], map: rows('..R..R.. .B....B. C..WW..C .W....W. .W....W. C..WW..C .B....B. ..R..R..') },
          { goal: { seed: 18, sun: 14 }, stars: [45, 55], map: rows('...s.... ...LBU.. .U...... .B....Ls sL....B. ......U. ..UBL... ....s...') },
        ],
      },
      {
        name: 'Home planet',
        fact: 'Earth is the only world we know with rivers, lakes and seas of water on its surface.',
        levels: [
          { goal: { seed: 14, sun: 16, water: 16 }, stars: [61, 72], map: rows('..L..L.. ........ Sw.SS.wS u......u wB....Bw C......C ........ C.uBBu.C') },
          { goal: { seed: 16, sun: 20 }, stars: [49, 56], map: rows('........ L......L C.USSU.C .B....B. .B....B. C.USSU.C L......L ........') },
          { goal: { seed: 26 }, stars: [41, 58], map: rows('.SSBC... ...BL... .B..CB.. S....S.L L.S....S ..BC..B. ...LB... ...CBSS.') },
          { goal: { water: 18, seed: 16, sun: 16 }, stars: [67, 77], map: rows('........ ........ .uB..Bu. W..ss..W W..ss..W .uB..Bu. ........ ........') },
        ],
      },
    ],
  },
];

/** Levels from this index on stay secret until the one before them is finished. */
export const SECRET_START = 200;

export const REGIONS = CHAPTERS.flatMap((c) => c.regions);
export const LEVELS = REGIONS.flatMap((r) => r.levels);
