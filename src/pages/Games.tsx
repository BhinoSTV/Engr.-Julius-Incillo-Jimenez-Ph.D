import React from 'react';
import { Link } from 'react-router-dom';
import { Trophy } from 'lucide-react';
import GamesLayout from '../components/GamesLayout';
import { inApp } from '@/lib/app';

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

const MatchPreview = () => (
  <div className="grid w-fit grid-cols-2 gap-1.5 text-sm">
    {['runoff', 'rain that flows over land', '', ''].map((text, i) => (
      <span
        key={i}
        className={`flex h-12 w-28 items-center justify-center rounded border px-1 text-center leading-tight ${
          i === 0 ? 'bg-background font-bold' : i === 1 ? 'bg-background text-xs' : 'border-primary bg-primary'
        }`}
      >
        {text}
      </span>
    ))}
  </div>
);

const TrailPreview = () => (
  <div className="flex h-[6.375rem] w-fit flex-col justify-center gap-1.5">
    {['delta', 'infer', 'concise'].map((word, i) => (
      <span key={word} className="flex items-center gap-2 text-sm font-bold" style={{ marginLeft: `${i * 1.75}rem` }}>
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-primary-foreground">{i + 1}</span>
        {word}
      </span>
    ))}
  </div>
);

const MissingPreview = () => (
  <div className="flex h-[6.375rem] flex-col justify-center gap-3">
    <span className="text-sm">The dam holds back a large</span>
    <span className="flex gap-1">
      {Array.from('RESERVOIR').map((letter, i) => (
        <span
          key={i}
          className={`flex h-7 w-6 items-center justify-center rounded border text-sm font-bold ${
            i < 3 ? 'border-primary bg-primary text-primary-foreground' : 'border-dashed border-foreground/50'
          }`}
        >
          {i < 3 ? letter : ''}
        </span>
      ))}
    </span>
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
  {
    path: '/games/meaning-match',
    name: 'Meaning Match',
    description: 'Turn over cards and remember where they are, to pair each word with its meaning. New words every day.',
    Preview: MatchPreview,
  },
  {
    path: '/games/word-trail',
    name: 'Word Trail',
    description: 'Remember a trail of words in order. It grows by one word each time you get it right.',
    Preview: TrailPreview,
  },
  {
    path: '/games/missing-word',
    name: 'Missing Word',
    description: 'Read the meaning and the sentence, then spell the word that is missing from mixed letters.',
    Preview: MissingPreview,
  },
];

const Games = () => (
  <GamesLayout title="Games" backTo={inApp() ? '/app' : '/'} backLabel="Home">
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
