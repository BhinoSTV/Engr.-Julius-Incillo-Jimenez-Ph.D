import React from 'react';
import { Button } from '@/components/ui/button';
import RankingTable, { type Board } from '../RankingTable';

const BOARDS: [Board, string, string][] = [
  ['levels', 'Levels', 'Most stars in the levels. Ties go to whoever used fewer pieces.'],
  ['week', 'Endless: week', 'Best endless score since Monday, Philippine time.'],
  ['all', 'Endless: all', 'Best endless score ever.'],
  ['global', 'All games', 'Stars from every game added together. Endless scores earn no stars.'],
];

const Ranking = ({ board, onBoard, version, signedIn, onRegister, notice }: {
  board: Board;
  onBoard: (board: Board) => void;
  version: number;
  signedIn: boolean;
  onRegister: () => void;
  notice: React.ReactNode;
}) => (
  <div className="flex h-full flex-col gap-2">
    <div role="group" aria-label="Ranking" className="flex flex-wrap gap-2">
      {BOARDS.map(([key, label]) => (
        <Button key={key} type="button" size="sm" variant={board === key ? 'default' : 'outline'} aria-pressed={board === key} onClick={() => onBoard(key)}>
          {label}
        </Button>
      ))}
    </div>
    <p className="text-sm text-muted-foreground">{BOARDS.find(([key]) => key === board)![2]}</p>
    <div data-scroll className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
      {notice}
      <RankingTable board={board} version={version} signedIn={signedIn} />
    </div>
    {!signedIn && (
      <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-2">
        <p className="text-sm">Register to add your scores.</p>
        <Button type="button" size="sm" onClick={onRegister}>Register</Button>
      </div>
    )}
  </div>
);

export default Ranking;
