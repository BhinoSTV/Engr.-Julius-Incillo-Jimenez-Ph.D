import React from 'react';
import { Link } from 'react-router-dom';
import GamesLayout from '../components/GamesLayout';

// To add a game: create its page, add its route in App.tsx, and list it here.
const GAMES = [
  {
    path: '/games/word-ladder',
    name: 'Word Ladder',
    description: 'Change one letter at a time to turn one word into another. A new puzzle every day.',
    example: ['FIND', 'FINE', 'LINE'],
  },
];

const Games = () => (
  <GamesLayout title="Games" backTo="/" backLabel="Home">
    <ul className="mx-auto grid max-w-5xl gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {GAMES.map((game) => (
        <li key={game.path}>
          <Link
            to={game.path}
            className="block h-full rounded-lg border bg-card p-6 text-card-foreground shadow-lg transition-shadow hover:shadow-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <div className="mb-5 space-y-1" aria-hidden="true">
              {game.example.map((word, row) => (
                <div key={word} className="flex gap-1">
                  {Array.from(word, (letter, i) => {
                    const changed = row > 0 && game.example[row - 1][i] !== letter;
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
            <h2 className="text-xl font-bold">{game.name}</h2>
            <p className="mt-2 text-muted-foreground">{game.description}</p>
          </Link>
        </li>
      ))}
    </ul>
  </GamesLayout>
);

export default Games;
