import React from 'react';
import { Link } from 'react-router-dom';
import { Trophy } from 'lucide-react';
import GamesLayout from '../components/GamesLayout';

const LADDER = ['FIND', 'FINE', 'LINE'];
const LadderPreview = () => (
  <div className="space-y-1">
    {LADDER.map((word, row) => (
      <div key={word} className="flex gap-1">
        {Array.from(word, (letter, i) => {
          const changed = row > 0 && LADDER[row - 1][i] !== letter;
          return (
            <span
              key={i}
              className={`flex h-8 w-8 items-center justify-center rounded border text-sm font-bold ${
                changed ? 'border-primary bg-primary text-primary-foreground' : 'bg-background'
              }`}
            >
              {letter}
            </span>
          );
        })}
      </div>
    ))}
  </div>
);

const ClassPreview = () => (
  <div className="grid w-fit grid-cols-2 gap-1.5">
    {['BASH', 'LIME', 'KING', 'YARN', 'DOVE', 'HILL'].map((word, i) => (
      <span
        key={word}
        className={`flex h-8 w-24 items-center gap-2 rounded border px-2 text-sm font-bold ${
          i === 3 ? 'border-primary bg-primary text-primary-foreground' : 'bg-background'
        }`}
      >
        <span className="font-normal opacity-70">{i + 1}</span>
        {word}
      </span>
    ))}
  </div>
);

const BLOCKS = ['...tt...', 'g..tt..o', 'ggooobbb'];
const BLOCK_COLORS: Record<string, string> = { t: 'bg-[#14b8a6]', g: 'bg-[#65a30d]', o: 'bg-[#f0a92e]', b: 'bg-[#38a8ea]' };
const BlocksPreview = () => (
  <div className="inline-grid grid-cols-8 gap-0.5 rounded bg-primary p-1">
    {Array.from(BLOCKS.join(''), (ch, i) => (
      <span key={i} className={`h-[1.875rem] w-[1.875rem] rounded-sm ${BLOCK_COLORS[ch] ?? 'bg-white/10'}`} />
    ))}
  </div>
);

// To add a game: create its page, add its route in App.tsx, and list it here.
// If it earns stars, also add it to the rankings in worker/games.js (board) and GameRanking.tsx.
const GAMES = [
  {
    path: '/games/word-ladder',
    name: 'Word Ladder',
    description: 'Change one letter at a time to turn one word into another. A new puzzle every day.',
    Preview: LadderPreview,
  },
  {
    path: '/games/class-ladder',
    name: 'Class Ladder',
    description: 'A word ladder for a whole class. Each student draws a word and a number, and every ladder takes the same 5 steps.',
    Preview: ClassPreview,
  },
  {
    path: '/games/basin-blocks',
    name: 'Basin Blocks',
    description: 'Fit blocks and clear lines to follow water from the mountains to the sea and back. 200 levels, endless play and a ranking.',
    Preview: BlocksPreview,
  },
];

const Games = () => (
  <GamesLayout title="Games" backTo="/" backLabel="Home">
    <Link
      to="/games/ranking"
      className="mx-auto mb-6 flex max-w-5xl items-center gap-4 rounded-lg border bg-card p-4 text-card-foreground shadow-lg transition-shadow hover:shadow-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
    >
      <Trophy size={28} className="shrink-0 text-primary" aria-hidden="true" />
      <span>
        <span className="block text-lg font-bold">Ranking</span>
        <span className="block text-muted-foreground">Stars from every game, together and game by game.</span>
      </span>
    </Link>
    <ul className="mx-auto grid max-w-5xl gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {GAMES.map((game) => (
        <li key={game.path}>
          <Link
            to={game.path}
            className="block h-full rounded-lg border bg-card p-6 text-card-foreground shadow-lg transition-shadow hover:shadow-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <div className="mb-5" aria-hidden="true">
              <game.Preview />
            </div>
            <h2 className="text-xl font-bold">{game.name}</h2>
            <p className="mt-2 text-muted-foreground">{game.description}</p>
          </Link>
        </li>
      ))}
    </ul>
  </GamesLayout>
);

export default Games;
