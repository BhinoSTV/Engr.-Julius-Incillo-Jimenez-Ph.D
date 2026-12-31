export type Item = 'water' | 'seed' | 'sun';
export type Goal = Partial<Record<Item | 'score', number>>;

export interface Level {
  goal: Goal;
  /** Most pieces allowed for three stars and for two stars. Finishing always earns one. */
  stars: [number, number];
  /** 8 rows: . empty, # block, R rock (takes two clears), w water, s seed, u sun */
  map: string[];
}

export interface Region {
  name: string;
  fact: string;
  levels: Level[];
}

const rows = (map: string) => map.trim().split(/\s+/);

/** The river's journey from the mountains to the sea. Levels are numbered straight through. */
export const REGIONS: Region[] = [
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
];

export const LEVELS = REGIONS.flatMap((r) => r.levels);
