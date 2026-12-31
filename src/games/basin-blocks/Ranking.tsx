import React, { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { ApiError, api } from '../account';

export type Board = 'week' | 'all' | 'levels';

interface Table {
  total: number;
  rows: { place: number; name: string; score: number; pieces: number; me: boolean }[];
}

const BOARDS: [Board, string, string][] = [
  ['levels', 'Levels', 'Most stars in the levels. Ties go to whoever used fewer pieces.'],
  ['week', 'Endless: week', 'Best endless score since Monday, Philippine time.'],
  ['all', 'Endless: all', 'Best endless score ever.'],
];

/** `version` changes when a new score has been sent, so the table reloads. */
const Ranking = ({ board, onBoard, version, signedIn, onRegister, notice }: {
  board: Board;
  onBoard: (board: Board) => void;
  version: number;
  signedIn: boolean;
  onRegister: () => void;
  notice: React.ReactNode;
}) => {
  const [table, setTable] = useState<Table | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let current = true;
    setTable(null);
    setError('');
    api<Table>(`ranking?board=${board}`)
      .then((data) => current && setTable(data))
      .catch((e: ApiError) => current && setError(e.message));
    return () => {
      current = false;
    };
  }, [board, version, signedIn]);

  return (
    <div className="flex h-full flex-col gap-2">
      <div role="group" aria-label="Ranking" className="flex gap-2">
        {BOARDS.map(([key, label]) => (
          <Button key={key} type="button" size="sm" variant={board === key ? 'default' : 'outline'} aria-pressed={board === key} onClick={() => onBoard(key)}>
            {label}
          </Button>
        ))}
      </div>
      <p className="text-sm text-muted-foreground">{BOARDS.find(([key]) => key === board)![2]}</p>
      <div data-scroll className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
        {notice}
        {error && <p role="alert">{error}</p>}
        {!error && !table && <p className="text-muted-foreground">Loading</p>}
        {table && table.rows.length === 0 && <p>No scores yet. The first place is open.</p>}
        {table && table.rows.length > 0 && (
          <table className="w-full tabular-nums">
            <thead className="sticky top-0 bg-card text-left text-sm text-muted-foreground">
              <tr>
                <th className="w-12 py-1 font-medium">Place</th>
                <th className="px-2 py-1 font-medium">Player</th>
                <th className="py-1 text-right font-medium">{board === 'levels' ? 'Stars' : 'Score'}</th>
                {board === 'levels' && <th className="py-1 pl-3 text-right font-medium">Pieces</th>}
              </tr>
            </thead>
            <tbody>
              {table.rows.map((row) => (
                <tr key={row.place} className={`border-t ${row.me ? 'bg-secondary font-bold' : ''}`}>
                  <td className="py-2 pl-1">{row.place}</td>
                  <td className="break-words px-2 py-2">{row.name}{row.me && ' (you)'}</td>
                  <td className="py-2 pr-1 text-right">{row.score.toLocaleString('en-US')}</td>
                  {board === 'levels' && <td className="py-2 pl-3 pr-1 text-right">{row.pieces.toLocaleString('en-US')}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      {!signedIn && !error && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-2">
          <p className="text-sm">Register to add your scores.</p>
          <Button type="button" size="sm" onClick={onRegister}>Register</Button>
        </div>
      )}
    </div>
  );
};

export default Ranking;
