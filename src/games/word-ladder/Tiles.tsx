import React from 'react';

const upper = (s: string) => s.toUpperCase();

/** One word of a ladder, a tile per letter. */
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

export default Tiles;
