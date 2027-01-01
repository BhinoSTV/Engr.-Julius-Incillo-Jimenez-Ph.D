import React, { useState } from 'react';
import { DAILY_WORTH } from '@/games/word-ladder/worth';
import { STRIDE, matchLimits } from '@/games/words/engine';
import WordGamePage, { type BoardProps } from '@/games/words/WordGamePage';

type Side = 'word' | 'meaning';

const Board = ({ round, progress, moves, onMove }: BoardProps) => {
  /** The first card of a turn. */
  const [open, setOpen] = useState<{ side: Side; index: number } | null>(null);
  // The last two cards stay open until the next turn starts, so there is time to read them.
  const last = !open && moves.length ? (moves[moves.length - 1] as number) : null;
  const lastWord = last === null ? -1 : Math.floor(last / STRIDE);
  const lastMeaning = last === null ? -1 : last % STRIDE;
  const matched = last !== null && round.meanings[lastMeaning] === lastWord;

  const turn = (side: Side, index: number) => {
    if (!open || open.side === side) {
      // A card of the same kind cannot be a pair, and swapping it would be a free look.
      if (!open) setOpen({ side, index });
      return;
    }
    onMove(side === 'word' ? index * STRIDE + open.index : open.index * STRIDE + index);
    setOpen(null);
  };

  const card = (side: Side, index: number) => {
    const owner = side === 'word' ? index : round.meanings[index];
    const found = progress.found.includes(owner);
    const chosen = open?.side === side && open.index === index;
    const shown = found || chosen || index === (side === 'word' ? lastWord : lastMeaning);
    const waiting = open?.side === side && !chosen;
    const text = side === 'word' ? round.words[owner].word : round.words[owner].meaning;
    const kind = side === 'word' ? 'Word' : 'Meaning';
    return (
      <button
        key={index}
        type="button"
        disabled={found || chosen || waiting}
        aria-label={shown ? `${kind} card ${index + 1}: ${text}${found ? ', matched' : ''}` : `${kind} card ${index + 1}, face down`}
        onClick={() => turn(side, index)}
        className={`flex items-center justify-center rounded-md border px-1 text-center leading-tight [overflow-wrap:anywhere] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground ${
          side === 'word' ? 'h-11 text-[0.8125rem] font-bold sm:text-base' : 'h-[4.75rem] text-xs sm:text-sm'
        } ${
          found
            ? 'border-primary/40 bg-secondary text-secondary-foreground'
            : shown
              ? 'border-2 border-primary bg-background'
              : `border-primary bg-primary text-primary-foreground ${waiting ? 'opacity-60' : ''}`
        }`}
      >
        {shown ? text : <span className="text-lg font-bold opacity-70" aria-hidden="true">{index + 1}</span>}
      </button>
    );
  };

  const message = open
    ? `Now turn over a ${open.side === 'word' ? 'meaning' : 'word'}.`
    : last === null
      ? 'Turn over any card to start.'
      : matched
        ? `Yes, ${round.words[lastWord].word} is a match.`
        : 'Not a pair. Remember these two, then turn over another card.';

  return (
    <section className="mt-4" aria-label="Cards">
      <p role="status" className="min-h-12 font-medium">{message}</p>
      <p className="mb-2 text-sm text-muted-foreground">Turns: {progress.score} | Pairs: {progress.found.length} of {round.words.length}</p>
      <h2 className="mb-1 text-sm font-semibold">Words</h2>
      <div className="grid grid-cols-3 gap-1.5 sm:gap-2">{round.words.map((_, i) => card('word', i))}</div>
      <h2 className="mb-1 mt-3 text-sm font-semibold">Meanings</h2>
      <div className="grid grid-cols-3 gap-1.5 sm:gap-2">{round.meanings.map((_, i) => card('meaning', i))}</div>
    </section>
  );
};

const [three, two] = matchLimits(9);

const MeaningMatch = () => (
  <WordGamePage
    game="match"
    title="Meaning Match"
    intro="Pair each word with its meaning, and remember where the cards are."
    howTo={`Each turn, turn over one word and one meaning. If they belong together they stay open. If not, they close when you start the next turn, so remember them. The daily round has 9 pairs: ${three} turns or fewer earns ${3 * DAILY_WORTH} stars, ${two} or fewer earns ${2 * DAILY_WORTH}, and finishing earns ${DAILY_WORTH}. The same words come back in today's Missing Word.`}
    sizeLabel="Pairs"
    sizes={[6, 9, 12]}
    Board={Board}
    result={(round, p) => `All ${round.words.length} pairs found in ${p.score} turns.`}
  />
);

export default MeaningMatch;
