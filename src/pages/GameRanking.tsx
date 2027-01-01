import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import GamesLayout from '../components/GamesLayout';
import { Button } from '@/components/ui/button';
import { useAccount } from '@/games/account';
import RankingTable, { type Board } from '@/games/RankingTable';
import { DAILY_WORTH } from '@/games/word-ladder/worth';

const ladderStars = (worth: number) =>
  `${3 * worth} stars for the fewest steps without hints, ${2 * worth} for up to two extra steps or hints, and ${worth} for any other solution.`;

const wordStars = (three: string, two: string, one: string) =>
  `${3 * DAILY_WORTH} stars for ${three}, ${2 * DAILY_WORTH} for ${two}, and ${DAILY_WORTH} for ${one}. Practice does not count.`;

/** `game` is the name in the address, ?game=. */
const BOARDS: { game: string; board: Board; label: string; about: string; path?: string }[] = [
  { game: 'global', board: 'global', label: 'Global', about: 'Stars from every game added together. Ties go to whoever got there first.' },
  { game: 'basin', board: 'levels', label: 'Basin Blocks', path: '/games/basin-blocks', about: 'Up to three stars for each level. Ties go to whoever used fewer pieces. Endless scores earn no stars and have their own ranking in the game.' },
  { game: 'word', board: 'word', label: 'Word Ladder', path: '/games/word-ladder', about: `Stars from the daily puzzles. ${ladderStars(DAILY_WORTH)} Practice puzzles and your own do not count.` },
  { game: 'class', board: 'class', label: 'Class Ladder', path: '/games/class-ladder', about: `Stars from class ladders. ${ladderStars(1)} Your best ladder of each day counts.` },
  { game: 'match', board: 'match', label: 'Meaning Match', path: '/games/meaning-match', about: `Stars from the daily round. ${wordStars('up to 18 turns', 'up to 27', 'finishing')}` },
  { game: 'trail', board: 'trail', label: 'Word Trail', path: '/games/word-trail', about: `Stars from the daily round. ${wordStars('a trail of 12 words', '9 or more', '6 or more')}` },
  { game: 'missing', board: 'missing', label: 'Missing Word', path: '/games/missing-word', about: `Stars from the daily round. ${wordStars('no hints or wrong tries', 'one or two', 'finishing')}` },
];

const GameRanking = () => {
  const [params, setParams] = useSearchParams();
  const account = useAccount();
  const { state } = account;
  const shown = BOARDS.find((b) => b.game === params.get('game')) ?? BOARDS[0];
  return (
    <GamesLayout title="Ranking" backTo="/games" backLabel="Games" account={account}>
      <div className="mx-auto max-w-2xl rounded-lg border bg-card p-5 text-card-foreground shadow-lg sm:p-8">
        <div role="group" aria-label="Ranking" className="flex flex-wrap gap-2">
          {BOARDS.map((b) => (
            <Button key={b.game} type="button" size="sm" variant={b === shown ? 'default' : 'outline'} aria-pressed={b === shown} onClick={() => setParams({ game: b.game }, { replace: true })}>
              {b.label}
            </Button>
          ))}
        </div>
        <p className="my-4 text-sm text-muted-foreground">
          {shown.about}{' '}
          {shown.path && <Link className="underline" to={shown.path}>Play {shown.label}</Link>}
        </p>
        <RankingTable board={shown.board} signedIn={state === 'player'} />
        <p className="mt-4 text-sm text-muted-foreground">
          Press the flag beside a name to report or hide it. <Link className="underline" to="/games/rules">Rules</Link>
        </p>
        {state === 'guest' && (
          <p className="mt-4 border-t pt-4 text-sm">
            Only signed-in players are ranked. <Link className="font-semibold underline" to="/games/basin-blocks#account">Sign in or register</Link>
          </p>
        )}
      </div>
    </GamesLayout>
  );
};

export default GameRanking;
