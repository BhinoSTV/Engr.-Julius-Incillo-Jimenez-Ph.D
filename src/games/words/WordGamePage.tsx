import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import GamesLayout from '@/components/GamesLayout';
import { Button } from '@/components/ui/button';
import { ApiError, api, useAccount } from '../account';
import { DAILY_WORTH } from '../word-ladder/worth';
import type { Topic } from './bank';
import { dailyRound, play, practiceRound, type Move, type Progress, type Round, type WordGame } from './engine';
import { loadDaily, saveDaily } from './storage';

export interface BoardProps {
  round: Round;
  progress: Progress;
  moves: Move[];
  onMove: (move: Move) => void;
}

interface Props {
  game: WordGame;
  title: string;
  intro: string;
  howTo: string;
  /** What the practice sizes are called, and the sizes. Practice starts with the first. */
  sizeLabel: string;
  sizes: number[];
  Board: React.ComponentType<BoardProps>;
  /** How the finished round went, in one sentence. */
  result: (round: Round, progress: Progress) => string;
}

type Tab = 'daily' | 'practice';
type TopicChoice = Topic | 'all';

const TABS: [Tab, string][] = [['daily', 'Daily'], ['practice', 'Practice']];
const TOPICS: [TopicChoice, string][] = [['all', 'All words'], ['study', 'Study words'], ['earth', 'Earth and water']];

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

function Pills<T extends string | number>({ label, items, value, onChange }: {
  label: string;
  items: [T, string][];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {items.map(([key, name]) => (
        <Button key={key} type="button" size="sm" variant={key === value ? 'default' : 'outline'} aria-pressed={key === value} onClick={() => onChange(key)}>
          {name}
        </Button>
      ))}
    </div>
  );
}

/** The page around each word game: daily and practice rounds, the stars, and the words to review at the end. */
const WordGamePage = ({ game, title, intro, howTo, sizeLabel, sizes, Board, result }: Props) => {
  const [tab, setTab] = useState<Tab>('daily');
  const [daily, setDaily] = useState(() => loadDaily(game));
  const [size, setSize] = useState(sizes[0]);
  const [topic, setTopic] = useState<TopicChoice>('all');
  const [practice, setPractice] = useState(() => ({ round: practiceRound(game, sizes[0], 'all'), moves: [] as Move[] }));
  const [rankError, setRankError] = useState('');
  const account = useAccount();
  const { state, player } = account;
  const name = player?.name;

  const dailyGame = useMemo(() => dailyRound(game, daily.day), [game, daily.day]);
  const round = tab === 'daily' ? dailyGame : practice.round;
  const saved = tab === 'daily' ? daily.moves : practice.moves;
  // Null when the words changed since these moves were saved. The round then starts over.
  const played = useMemo(() => play(round, saved), [round, saved]);
  const moves = played ? saved : [];
  const progress = played ?? play(round, [])!;

  useEffect(() => saveDaily(game, daily), [game, daily]);

  // Load the new daily round when a tab left open overnight is used again.
  useEffect(() => {
    const refresh = () => {
      if (!document.hidden) setDaily((d) => (loadDaily(game).day === d.day ? d : loadDaily(game)));
    };
    document.addEventListener('visibilitychange', refresh);
    return () => document.removeEventListener('visibilitychange', refresh);
  }, [game]);

  // Send a finished daily round to the ranking. One that could not be sent goes with the next visit that day.
  useEffect(() => {
    if (!name || daily.ranked || !play(dailyGame, daily.moves)?.done) return;
    setRankError('');
    api<{ stars: number }>('words', { game, day: daily.day, moves: daily.moves })
      .then(({ stars }) => setDaily((d) => (d.day === daily.day ? { ...d, ranked: { name, stars } } : d)))
      .catch((e: ApiError) => setRankError(e.message));
  }, [name, game, daily, dailyGame]);

  const onMove = (move: Move) => {
    const next = [...moves, move];
    if (!play(round, next)) return;
    if (tab === 'daily') setDaily((d) => ({ ...d, moves: next }));
    else setPractice({ round, moves: next });
  };

  const startPractice = (nextSize = size, nextTopic = topic) => {
    setSize(nextSize);
    setTopic(nextTopic);
    setPractice({ round: practiceRound(game, nextSize, nextTopic), moves: [] });
    setTab('practice');
  };

  const rankText = () => {
    if (daily.ranked) {
      return daily.ranked.name === name || !name
        ? `${plural(daily.ranked.stars * DAILY_WORTH, 'star')} added to the ranking.`
        : `These stars count for ${daily.ranked.name}, who played on this device.`;
    }
    if (name) return rankError ? `Not in the ranking yet. ${rankError}` : 'Sending to the ranking';
    return state === 'guest' ? <>To count these stars, <Link className="underline" to="/games/basin-blocks#account">sign in or register</Link>, then come back here today.</> : '';
  };

  return (
    <GamesLayout title={title} backTo="/games" backLabel="Games" account={account}>
      <div className="mx-auto max-w-2xl rounded-lg border bg-card p-4 text-card-foreground shadow-lg sm:p-8">
        <p className="mb-4">{intro}</p>
        <Pills label="Game mode" items={TABS} value={tab} onChange={(t) => setTab(t)} />

        {tab === 'practice' && (
          <div className="mt-4 space-y-3 border-b pb-4">
            <Pills label="Words" items={TOPICS} value={topic} onChange={(t) => startPractice(size, t)} />
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-semibold">{sizeLabel}</span>
              <Pills label={sizeLabel} items={sizes.map((n): [number, string] => [n, String(n)])} value={size} onChange={(n) => startPractice(n)} />
            </div>
          </div>
        )}

        {!progress.done ? (
          <Board key={round.seed} round={round} progress={progress} moves={moves} onMove={onMove} />
        ) : (
          <section className="mt-5" aria-label="Result">
            <p role="status" className="rounded-md border bg-secondary p-3 font-medium">
              {result(round, progress)}
              {tab === 'daily' && (
                <span className="mt-1 block text-sm font-normal">
                  {plural(progress.stars * DAILY_WORTH, 'star')} earned. {rankText()}{' '}
                  {state !== 'unavailable' && <Link className="underline" to={`/games/ranking?game=${game}`}>See the ranking</Link>}
                </span>
              )}
            </p>
            <Button type="button" className="mt-4" onClick={() => startPractice()}>
              {tab === 'daily' ? 'Play a practice round' : 'Next round'}
            </Button>
            {tab === 'daily' && <p className="mt-3 text-sm text-muted-foreground">New words arrive at midnight, Philippine time.</p>}
            <h2 className="mb-1 mt-6 text-lg font-bold">Words in this round</h2>
            <dl className="divide-y">
              {round.words.map((entry) => (
                <div key={entry.word} className="py-2">
                  <dt className="inline font-bold">{entry.word}</dt>
                  <dd className="inline">: {entry.meaning}</dd>
                  <dd className="text-sm text-muted-foreground">{entry.sentence.replace('_', entry.word)}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}

        <details className="mt-6 border-t pt-4">
          <summary className="cursor-pointer font-semibold">How to play</summary>
          <p className="mt-2 text-muted-foreground">{howTo}</p>
        </details>
      </div>
    </GamesLayout>
  );
};

export default WordGamePage;
