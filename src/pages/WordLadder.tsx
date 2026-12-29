import React, { useEffect, useRef, useState } from 'react';
import GamesLayout from '../components/GamesLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  PAR_RANGE,
  checkGuess,
  dailyGame,
  generateGame,
  isWord,
  lastWord,
  newGame,
  shortestPath,
  today,
  type Game,
  type Level,
  type Mode,
  type WordLength,
} from '@/games/word-ladder/engine';
import { addResult, loadGames, loadResults, saveGames, streak, type Games } from '@/games/word-ladder/storage';

type Tab = Mode | 'stats';
type Message = { text: string; error: boolean } | null;

const TABS: [Tab, string][] = [
  ['daily', 'Daily'],
  ['practice', 'Practice'],
  ['custom', 'Your own'],
  ['stats', 'Stats'],
];
const MODE_NAMES: Record<Mode, string> = { daily: 'Daily', practice: 'Practice', custom: 'Your own' };
const LENGTHS: [WordLength, string][] = [[3, '3'], [4, '4'], [5, '5']];
const LEVELS: [Level, string][] = [['easy', 'Easy'], ['medium', 'Medium'], ['hard', 'Hard']];

const upper = (s: string) => s.toUpperCase();
const lettersOnly = (s: string) => upper(s.replace(/[^A-Za-z]/g, ''));
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;
const niceDay = (day: string) =>
  new Date(`${day}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });

function withDaily(games: Games): Games {
  const day = today();
  return games.daily?.day === day ? games : { ...games, daily: dailyGame(day) };
}

function Pills<T extends string | number>({ label, items, value, onChange }: {
  label: string;
  items: [T, string][];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2">
      {items.map(([key, name]) => (
        <Button
          key={key}
          type="button"
          size="sm"
          variant={key === value ? 'default' : 'outline'}
          aria-pressed={key === value}
          onClick={() => onChange(key)}
        >
          {name}
        </Button>
      ))}
    </div>
  );
}

function Tiles({ word, previous, label, kind = 'step' }: {
  word: string;
  previous?: string;
  label: string;
  kind?: 'step' | 'target' | 'win';
}) {
  return (
    <div className="flex items-center gap-3">
      <span className="w-10 shrink-0 text-right text-sm text-muted-foreground">{label}</span>
      <span className="sr-only">{upper(word)}</span>
      <div className="flex gap-1.5" aria-hidden="true">
        {Array.from(word, (letter, i) => {
          const changed = previous !== undefined && previous[i] !== letter;
          const look =
            kind === 'win'
              ? 'border-green-700 bg-green-700 text-white'
              : changed
                ? 'border-primary bg-primary text-primary-foreground'
                : kind === 'target'
                  ? 'border-dashed border-foreground/50 bg-transparent'
                  : 'bg-background';
          return (
            <span
              key={i}
              className={`flex h-10 w-10 items-center justify-center rounded-md border text-xl font-bold ${look}`}
            >
              {upper(letter)}
            </span>
          );
        })}
      </div>
    </div>
  );
}

const WordLadder = () => {
  const [tab, setTab] = useState<Tab>('daily');
  const [games, setGames] = useState<Games>(() => withDaily(loadGames()));
  const [results, setResults] = useState(loadResults);
  const [guess, setGuess] = useState('');
  const [message, setMessage] = useState<Message>(null);
  const [showBest, setShowBest] = useState(false);
  const [length, setLength] = useState<WordLength>(4);
  const [level, setLevel] = useState<Level>('medium');
  const [customFrom, setCustomFrom] = useState('');
  const [customTo, setCustomTo] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => saveGames(games), [games]);

  // Load the new daily puzzle when a tab left open overnight is used again.
  useEffect(() => {
    const refresh = () => {
      if (!document.hidden) setGames(withDaily);
    };
    document.addEventListener('visibilitychange', refresh);
    return () => document.removeEventListener('visibilitychange', refresh);
  }, []);

  const mode: Mode | null = tab === 'stats' ? null : tab;
  const game = mode ? games[mode] : null;
  const days = streak(results);

  const clearTurn = () => {
    setGuess('');
    setMessage(null);
  };
  const say = (text: string, error = false) => setMessage({ text, error });
  const focusInput = () => setTimeout(() => inputRef.current?.focus(), 0);

  const openTab = (next: Tab) => {
    setTab(next);
    setShowBest(false);
    clearTurn();
  };

  const update = (next: Game) => {
    if (!mode) return;
    setGames((all) => ({ ...all, [mode]: next }));
    if (next.done) {
      setResults(
        addResult({
          mode,
          day: next.day ?? today(),
          from: next.from,
          to: next.to,
          par: next.par,
          steps: next.path.length - 1,
          hints: next.hints,
          solved: !next.gaveUp,
        }),
      );
    }
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!game || game.done) return;
    const word = guess.toLowerCase();
    const problem = checkGuess(game, word);
    focusInput();
    if (problem) return say(problem, true);
    clearTurn();
    update({ ...game, path: [...game.path, word], done: word === game.to });
  };

  const undo = () => {
    if (!game || game.path.length < 2) return;
    clearTurn();
    update({ ...game, path: game.path.slice(0, -1) });
    focusInput();
  };

  const hint = () => {
    if (!game) return;
    const last = lastWord(game);
    const route = shortestPath(last, game.to);
    if (!route || route.length < 2) return;
    const next = route[1];
    const position = Array.from(next).findIndex((c, i) => c !== last[i]) + 1;
    const left = route.length - 1;
    update({ ...game, hints: game.hints + 1 });
    if (game.path.includes(next)) {
      setGuess('');
      say(`The shortest route goes back through ${upper(next)}. Use Undo to return to it.`);
    } else {
      setGuess(upper(next));
      say(
        `Hint: change letter ${position} to make ${upper(next)}. Press Enter to use it. The target is ${plural(left, 'step')} away.`,
      );
    }
    focusInput();
  };

  const giveUp = () => {
    if (!game) return;
    clearTurn();
    update({ ...game, done: true, gaveUp: true });
  };

  const startPractice = () => {
    const next = generateGame(length, level);
    setTab('practice');
    setShowBest(false);
    clearTurn();
    if (!next) return say('Could not build a puzzle at this level. Try another level.', true);
    setGames((all) => ({ ...all, practice: next }));
    focusInput();
  };

  const startCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const from = customFrom.toLowerCase();
    const to = customTo.toLowerCase();
    if (from.length < 3 || to.length < 3) return say('Enter two words of 3 to 5 letters.', true);
    if (from.length !== to.length) return say('Both words need the same number of letters.', true);
    if (from === to) return say('Choose two different words.', true);
    const unknown = [from, to].find((w) => !isWord(w));
    if (unknown) return say(`${upper(unknown)} is not in the word list.`, true);
    const next = newGame(from, to);
    if (!next) {
      return say(`No ladder connects ${upper(from)} and ${upper(to)} with this word list. Try another pair.`, true);
    }
    setShowBest(false);
    setGuess('');
    setGames((all) => ({ ...all, custom: next }));
    say(`Ladder ready: ${upper(from)} to ${upper(to)}. The shortest route takes ${plural(next.par, 'step')}.`);
    focusInput();
  };

  const resultText = (g: Game) => {
    const steps = g.path.length - 1;
    if (g.gaveUp) {
      return `Puzzle ended. The shortest ladder from ${upper(g.from)} to ${upper(g.to)} takes ${plural(g.par, 'step')}.`;
    }
    const score = steps === g.par ? 'matching par' : steps < g.par ? 'under par' : `${steps - g.par} over par`;
    return `Solved in ${plural(steps, 'step')}, ${score}. ${g.hints ? plural(g.hints, 'hint') : 'No hints'} used.`;
  };

  const board = (g: Game) => {
    const steps = g.path.length - 1;
    const solved = g.done && !g.gaveUp;
    const revealBest = g.done && (g.gaveUp || steps > g.par || showBest);
    return (
      <section className="mt-6" aria-label="Puzzle">
        <h2 className="mb-4 text-xl font-bold">
          {g.day ? `${niceDay(g.day)}: ` : ''}
          {upper(g.from)} to {upper(g.to)}
        </h2>
        <div className="space-y-2">
          {g.path.map((word, i) => (
            <Tiles
              key={word}
              word={word}
              previous={i ? g.path[i - 1] : undefined}
              label={i ? String(i) : 'From'}
              kind={word === g.to ? 'win' : 'step'}
            />
          ))}
          {!g.done && (
            <form onSubmit={submit} className="flex items-center gap-3">
              <span className="w-10 shrink-0 text-right text-sm text-muted-foreground">{g.path.length}</span>
              <Input
                ref={inputRef}
                value={guess}
                onChange={(e) => setGuess(lettersOnly(e.target.value))}
                maxLength={g.from.length}
                placeholder={'?'.repeat(g.from.length)}
                aria-label={`Next word, ${g.from.length} letters. Change one letter of ${upper(lastWord(g))}`}
                autoComplete="off"
                autoCapitalize="characters"
                autoCorrect="off"
                spellCheck={false}
                className="h-11 w-36 text-xl font-bold uppercase tracking-[0.25em] md:text-xl"
              />
              <Button type="submit" className="h-11">Enter</Button>
            </form>
          )}
          {!solved && <Tiles word={g.to} label="To" kind="target" />}
        </div>
        <p className="mt-4 text-sm text-muted-foreground">
          Steps: {steps} | Par: {g.par} | Hints: {g.hints}
        </p>
        {!g.done ? (
          <div className="mt-3 flex flex-wrap gap-2">
            <Button type="button" variant="outline" size="sm" onClick={undo} disabled={steps === 0}>Undo</Button>
            <Button type="button" variant="outline" size="sm" onClick={hint}>Hint</Button>
            <Button type="button" variant="outline" size="sm" onClick={giveUp}>Give up</Button>
          </div>
        ) : (
          <>
            <p role="status" className="mt-4 rounded-md border bg-secondary p-3 font-medium">{resultText(g)}</p>
            {revealBest && (
              <p className="mt-3">
                <span className="font-semibold">One shortest ladder: </span>
                {g.best.map(upper).join(' > ')}
              </p>
            )}
            <div className="mt-4 flex flex-wrap gap-2">
              {mode !== 'custom' && (
                <Button type="button" onClick={startPractice}>
                  {mode === 'daily' ? 'Play a practice puzzle' : 'Next puzzle'}
                </Button>
              )}
              {!revealBest && (
                <Button type="button" variant="outline" onClick={() => setShowBest(true)}>
                  Show a shortest ladder
                </Button>
              )}
            </div>
            {mode === 'daily' && <p className="mt-3 text-sm text-muted-foreground">A new ladder arrives at midnight, Philippine time.</p>}
          </>
        )}
      </section>
    );
  };

  const stats = () => {
    const solved = results.filter((r) => r.solved);
    const figures: [string, string | number][] = [
      ['Played', results.length],
      ['Solved', results.length ? `${solved.length} (${Math.round((solved.length / results.length) * 100)}%)` : 0],
      ['At or under par', solved.filter((r) => r.steps <= r.par).length],
      ['Daily streak', days.current],
      ['Best streak', days.best],
      ['Hints used', results.reduce((sum, r) => sum + r.hints, 0)],
    ];
    return (
      <section className="mt-6" aria-label="Stats">
        <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {figures.map(([name, value]) => (
            <div key={name} className="rounded-md border bg-background p-3">
              <dt className="text-sm text-muted-foreground">{name}</dt>
              <dd className="text-xl font-bold">{value}</dd>
            </div>
          ))}
        </dl>
        <h2 className="mb-2 mt-6 text-lg font-bold">Recent games</h2>
        {results.length === 0 && <p className="text-muted-foreground">No games finished yet.</p>}
        <ul className="divide-y">
          {results.slice(0, 30).map((r, i) => (
            <li key={results.length - i} className="flex flex-wrap justify-between gap-x-4 py-2">
              <span className="font-medium">{upper(r.from)} to {upper(r.to)}</span>
              <span className="text-sm text-muted-foreground">
                {MODE_NAMES[r.mode]} | {niceDay(r.day)} | {r.solved ? `${plural(r.steps, 'step')}, par ${r.par}` : 'gave up'}
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-muted-foreground">Your results are kept in this browser only.</p>
      </section>
    );
  };

  const [low, high] = PAR_RANGE[length][level];

  return (
    <GamesLayout title="Word Ladder" backTo="/games" backLabel="Games">
      <div className="mx-auto max-w-2xl rounded-lg border bg-card p-5 text-card-foreground shadow-lg sm:p-8">
        <p className="mb-4">Change one letter at a time to turn one word into another.</p>
        <Pills label="Game mode" items={TABS} value={tab} onChange={openTab} />
        <p className="mt-3 text-sm text-muted-foreground">
          Daily streak: {plural(days.current, 'day')} | Best: {days.best}
        </p>

        {tab === 'practice' && (
          <div className="mt-5 space-y-4">
            <div className="flex flex-wrap gap-x-8 gap-y-4">
              <div>
                <p className="mb-2 text-sm font-semibold">Letters</p>
                <Pills label="Letters" items={LENGTHS} value={length} onChange={(v) => setLength(v)} />
              </div>
              <div>
                <p className="mb-2 text-sm font-semibold">Level</p>
                <Pills label="Level" items={LEVELS} value={level} onChange={(v) => setLevel(v)} />
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Button type="button" variant={game && !game.done ? 'outline' : 'default'} onClick={startPractice}>
                New puzzle
              </Button>
              <span className="text-sm text-muted-foreground">
                Par {low === high ? low : `${low} to ${high}`} steps
              </span>
            </div>
          </div>
        )}

        {tab === 'custom' && (
          <form onSubmit={startCustom} className="mt-5">
            <div className="flex flex-wrap gap-3">
              <Input
                value={customFrom}
                onChange={(e) => setCustomFrom(lettersOnly(e.target.value))}
                maxLength={5}
                placeholder="From, e.g. FIND"
                aria-label="From word"
                autoComplete="off"
                spellCheck={false}
                className="w-40"
              />
              <Input
                value={customTo}
                onChange={(e) => setCustomTo(lettersOnly(e.target.value))}
                maxLength={5}
                placeholder="To, e.g. LOST"
                aria-label="To word"
                autoComplete="off"
                spellCheck={false}
                className="w-40"
              />
              <Button type="submit">Start</Button>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              Choose two words with the same number of letters, 3 to 5.
            </p>
          </form>
        )}

        <div role="status">
          {message && (
            <p
              className={`mt-5 rounded-md border p-3 font-medium ${
                message.error ? 'border-red-700 bg-red-50 text-red-800' : 'bg-secondary'
              }`}
            >
              {message.text}
            </p>
          )}
        </div>

        {tab === 'stats' ? stats() : game && board(game)}

        {tab !== 'stats' && (
          <details className="mt-6 border-t pt-4">
            <summary className="cursor-pointer font-semibold">How to play</summary>
            <p className="mt-2 text-muted-foreground">
              Get from the first word to the target word. Each step changes exactly one letter, keeps the other
              letters in place, and must make a real word. FIND &gt; FINE &gt; LINE is two steps. Par is the fewest
              steps possible with common words. Hint fills in the next word of a shortest route from where you are.
            </p>
          </details>
        )}
      </div>
    </GamesLayout>
  );
};

export default WordLadder;
