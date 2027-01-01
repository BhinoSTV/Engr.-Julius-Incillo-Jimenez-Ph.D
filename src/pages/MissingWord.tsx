import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { DAILY_WORTH } from '@/games/word-ladder/worth';
import { HINT, letters } from '@/games/words/engine';
import WordGamePage, { type BoardProps } from '@/games/words/WordGamePage';

const Board = ({ round, progress, onMove }: BoardProps) => {
  const index = progress.found.length;
  const { word, meaning, sentence } = round.words[index];
  const { given } = progress;
  const tiles = useMemo(() => letters(round, index), [round, index]);
  /** The tiles placed after the given letters, in order. */
  const [placed, setPlaced] = useState<number[]>([]);
  const [message, setMessage] = useState('');

  // The tiles that the hints used.
  const fixed = useMemo(() => {
    const used: number[] = [];
    for (const letter of word.slice(0, given)) used.push(tiles.findIndex((t, i) => t === letter && !used.includes(i)));
    return used;
  }, [word, given, tiles]);
  const used = [...fixed, ...placed];

  const place = (tile: number) => {
    if (used.includes(tile) || used.length >= word.length) return;
    const next = [...placed, tile];
    setMessage('');
    if (fixed.length + next.length < word.length) return setPlaced(next);
    const tried = [...fixed, ...next].map((i) => tiles[i]).join('');
    onMove(tried);
    if (tried === word) {
      setPlaced([]);
      setMessage(`Correct: ${word}.`);
    } else {
      setPlaced(next);
      setMessage('Not quite. Take letters back and try again.');
    }
  };
  const back = () => {
    setPlaced((p) => p.slice(0, -1));
    setMessage('');
  };
  const hint = () => {
    setPlaced([]);
    setMessage(given + 1 === word.length ? `The word was ${word}.` : '');
    onMove(HINT);
  };

  // Typing works too.
  const keys = useRef<(e: KeyboardEvent) => void>(() => {});
  keys.current = (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Backspace') return back();
    const tile = tiles.findIndex((t, i) => t === e.key.toLowerCase() && !used.includes(i));
    if (tile >= 0) place(tile);
  };
  useEffect(() => {
    const listen = (e: KeyboardEvent) => keys.current(e);
    window.addEventListener('keydown', listen);
    return () => window.removeEventListener('keydown', listen);
  }, []);

  const [before, after] = sentence.split('_');
  return (
    <section className="mt-4" aria-label="Missing word">
      <p className="text-sm text-muted-foreground">
        Word {index + 1} of {round.words.length} | Hints and wrong tries: {progress.score}
      </p>
      <p className="mt-3 text-lg font-bold">{meaning}</p>
      <p className="mt-1">
        {before}<span className="inline-block w-16 border-b-2 border-foreground" role="img" aria-label="blank" />{after}
      </p>
      <div className="my-5 flex gap-1" role="img" aria-label={`Your letters: ${used.map((i) => tiles[i]).join(' ') || 'none'}. The word has ${word.length} letters.`}>
        {Array.from(word, (_, i) => (
          <span
            key={i}
            className={`flex h-11 min-w-0 max-w-10 flex-1 items-center justify-center rounded border text-lg font-bold uppercase ${
              i < given ? 'border-primary bg-primary text-primary-foreground' : i < used.length ? 'border-primary bg-background' : 'border-dashed border-foreground/50'
            }`}
          >
            {i < used.length ? tiles[used[i]] : ''}
          </span>
        ))}
      </div>
      <div className="flex flex-wrap gap-1.5">
        {tiles.map((letter, i) => (
          <Button key={i} type="button" variant="secondary" className="h-12 w-12 border text-xl font-bold uppercase" disabled={used.includes(i)} onClick={() => place(i)}>
            {letter}
          </Button>
        ))}
      </div>
      <p role="status" className="mt-3 min-h-6 font-medium">{message}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        <Button type="button" variant="outline" size="sm" disabled={!placed.length} onClick={back}>Take back</Button>
        <Button type="button" variant="outline" size="sm" disabled={!placed.length} onClick={() => { setPlaced([]); setMessage(''); }}>Clear</Button>
        <Button type="button" variant="outline" size="sm" onClick={hint}>Hint</Button>
      </div>
    </section>
  );
};

const MissingWord = () => (
  <WordGamePage
    game="missing"
    title="Missing Word"
    intro="Read the meaning and the sentence, then spell the word that is missing."
    howTo={`Tap the letters in order, or type them. All the letters are used. Hint gives the next letter from the start of the word. The daily round has 5 words from today's Meaning Match. No hints and no wrong tries earns ${3 * DAILY_WORTH} stars, one or two in all earns ${2 * DAILY_WORTH}, and finishing earns ${DAILY_WORTH}.`}
    sizeLabel="Words"
    sizes={[5, 10]}
    Board={Board}
    result={(round, p) => `All ${round.words.length} words spelled with ${p.score === 0 ? 'no hints or wrong tries' : p.score === 1 ? '1 hint or wrong try' : `${p.score} hints and wrong tries`}.`}
  />
);

export default MissingWord;
