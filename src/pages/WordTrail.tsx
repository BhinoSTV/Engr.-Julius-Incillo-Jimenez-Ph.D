import React, { useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { DAILY_WORTH } from '@/games/word-ladder/worth';
import { TRAIL_CHANCES, TRAIL_START, shuffle, trailGoals } from '@/games/words/engine';
import WordGamePage, { type BoardProps } from '@/games/words/WordGamePage';

const SHOW_MS = 2200;

const Board = ({ round, progress, moves, onMove }: BoardProps) => {
  const { length, at, misses, slipped: missed } = progress;
  const attempt = `${length}-${misses}`;
  /** The trail position being shown, or null while the player taps. */
  const [showing, setShowing] = useState<number | null>(null);
  /** The attempt whose words were shown already. */
  const [ready, setReady] = useState('');

  const all = useMemo(() => [...round.words, ...round.extra], [round]);
  // Mixed again for every attempt, so the words must be remembered and not their places.
  const grid = useMemo(() => shuffle(all.map((_, i) => i), `${round.seed}-grid-${attempt}`), [all, round.seed, attempt]);

  // Each new trail shows only the word it gained. The first trail, and one that went wrong, are shown whole.
  const first = length === TRAIL_START || missed ? 0 : length - 1;
  const start = () => setShowing(first);

  useEffect(() => {
    if (showing === null) return;
    const timer = setTimeout(() => {
      if (showing + 1 < length) setShowing(showing + 1);
      else {
        setShowing(null);
        setReady(attempt);
      }
    }, SHOW_MS);
    return () => clearTimeout(timer);
  }, [showing, length, attempt]);

  const status = `Trail: ${length} of ${round.words.length} words | Chances left: ${TRAIL_CHANCES - misses}`;

  if (showing !== null) {
    const entry = round.words[showing];
    return (
      <section className="mt-4" aria-label="Trail">
        <p className="text-sm text-muted-foreground">{status}</p>
        <div role="status" className="mt-3 flex h-56 flex-col items-center justify-center rounded-md border bg-background p-4 text-center">
          <span className="text-sm text-muted-foreground">Word {showing + 1}</span>
          <span className="my-2 text-3xl font-bold">{entry.word}</span>
          <span>{entry.meaning}</span>
        </div>
      </section>
    );
  }

  if (ready !== attempt) {
    return (
      <section className="mt-4" aria-label="Trail">
        <p className="text-sm text-muted-foreground">{status}</p>
        <div className="mt-3 flex h-56 flex-col items-center justify-center gap-4 rounded-md border bg-background p-4 text-center">
          <p role="status" className="font-medium">
            {missed
              ? 'That was not the next word. Look at the whole trail again.'
              : length === TRAIL_START
                ? `The trail starts with ${TRAIL_START} words. Remember them in order.`
                : 'Correct. One more word joins the end of the trail.'}
          </p>
          <Button type="button" autoFocus={moves.length > 0} onClick={start}>
            {missed ? 'Show the trail' : length === TRAIL_START ? 'Start' : 'Show the new word'}
          </Button>
        </div>
      </section>
    );
  }

  return (
    <section className="mt-4" aria-label="Trail">
      <p className="text-sm text-muted-foreground">{status}</p>
      <p role="status" className="my-3 font-medium">Tap the trail from the first word. {at} of {length} done.</p>
      <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
        {grid.map((i) => {
          const tapped = i < at;
          return (
            <button
              key={i}
              type="button"
              disabled={tapped}
              onClick={() => onMove(i)}
              className={`h-14 rounded-md border px-1 text-[0.8125rem] font-bold [overflow-wrap:anywhere] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground sm:text-base ${
                tapped ? 'border-primary/40 bg-secondary text-secondary-foreground' : 'border-primary/40 bg-background'
              }`}
            >
              {all[i].word}
            </button>
          );
        })}
      </div>
    </section>
  );
};

const [three, two, one] = trailGoals(12);

const WordTrail = () => (
  <WordGamePage
    game="trail"
    title="Word Trail"
    intro="Remember a trail of words in order. It grows by one word each time."
    howTo={`Watch the words, then tap them in the same order. Each time you get the whole trail right, one word joins the end, and only that new word is shown. The words change places in the grid every time. A wrong tap uses one of your ${TRAIL_CHANCES} chances and shows the trail again. In the daily round, a trail of ${three} words earns ${3 * DAILY_WORTH} stars, ${two} or more earns ${2 * DAILY_WORTH}, and ${one} or more earns ${DAILY_WORTH}.`}
    sizeLabel="Longest trail"
    sizes={[8, 12]}
    Board={Board}
    result={(round, p) => (p.score === round.words.length ? `You walked the whole trail of ${p.score} words.` : p.score ? `Your longest trail was ${p.score} words.` : 'No trail finished this time.')}
  />
);

export default WordTrail;
