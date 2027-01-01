import React, { useEffect, useState } from 'react';
import { ApiError, api } from './account';
import { useHidden } from './hidden';
import NameDialog, { type Subject } from './NameDialog';
import PersonName from './PersonName';

/** The rankings the server keeps (see board in worker/games.js). */
export type Board = 'global' | 'levels' | 'word' | 'class' | 'match' | 'trail' | 'missing' | 'week' | 'all';

interface Table {
  total: number;
  rows: {
    place: number;
    id: number;
    name: string;
    score: number;
    pieces: number;
    me: boolean;
    /** Global only: the stars from each game. */
    games?: Record<string, number>;
  }[];
}

const GAME_NAMES: [string, string][] = [
  ['basin', 'Basin Blocks'],
  ['word', 'Word Ladder'],
  ['class', 'Class Ladder'],
  ['match', 'Meaning Match'],
  ['trail', 'Word Trail'],
  ['missing', 'Missing Word'],
];

const number = (n: number) => n.toLocaleString('en-US');

/** `version` changes when a new score has been sent, so the table reloads. */
const RankingTable = ({ board, version, signedIn }: { board: Board; version?: number; signedIn: boolean }) => {
  const [table, setTable] = useState<Table | null>(null);
  const [error, setError] = useState('');
  const [chosen, setChosen] = useState<Subject | null>(null);
  const isHidden = useHidden();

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

  if (error) return <p role="alert">{error}</p>;
  if (!table) return <p className="text-muted-foreground">Loading</p>;
  if (table.rows.length === 0) return <p>No scores yet. The first place is open.</p>;
  return (
    <>
    {chosen && <NameDialog subject={chosen} onClose={() => setChosen(null)} />}
    <table className="w-full tabular-nums">
      <thead className="sticky top-0 bg-card text-left text-sm text-muted-foreground">
        <tr>
          <th className="w-12 py-1 font-medium">Place</th>
          <th className="px-2 py-1 font-medium">Player</th>
          <th className="py-1 text-right font-medium">{board === 'week' || board === 'all' ? 'Score' : 'Stars'}</th>
          {board === 'levels' && <th className="py-1 pl-3 text-right font-medium">Pieces</th>}
        </tr>
      </thead>
      <tbody>
        {table.rows.map((row) => (
          <tr key={row.place} className={`border-t ${row.me ? 'bg-secondary font-bold' : ''}`}>
            <td className="py-2 pl-1">{row.place}</td>
            <td className="break-words px-2 py-2">
              <PersonName
                name={row.name}
                me={row.me}
                hiddenKey={`player:${row.id}`}
                hidden={isHidden(`player:${row.id}`)}
                onReport={() => setChosen({ kind: 'player', id: row.id, name: row.name })}
              />
              {row.games && (
                <span className="block text-sm font-normal text-muted-foreground">
                  {GAME_NAMES.filter(([key]) => row.games![key] > 0).map(([key, name]) => `${name} ${number(row.games![key])}`).join(' | ')}
                </span>
              )}
            </td>
            <td className="py-2 pr-1 text-right">{number(row.score)}</td>
            {board === 'levels' && <td className="py-2 pl-3 pr-1 text-right">{number(row.pieces)}</td>}
          </tr>
        ))}
      </tbody>
    </table>
    </>
  );
};

export default RankingTable;
