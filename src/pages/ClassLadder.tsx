import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import GamesLayout from '../components/GamesLayout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import AccountPanel from '@/games/AccountPanel';
import NameDialog, { type Subject } from '@/games/NameDialog';
import PersonName from '@/games/PersonName';
import RulesTick from '@/games/RulesTick';
import { useHidden } from '@/games/hidden';
import { ApiError, api, useAccount, type Player } from '@/games/account';
import { MAX_CLASS, MIN_CLASS } from '@/games/word-ladder/classDraw';
import { CLASS_PAR } from '@/games/word-ladder/classPool';
import { checkGuess, starsForLadder } from '@/games/word-ladder/engine';
import QrCode from '@/games/word-ladder/QrCode';
import Tiles from '@/games/word-ladder/Tiles';

// The server side is worker/ladder.js.

interface Summary {
  code: string;
  title: string;
  size: number;
  joined: number;
  drawn: number | null;
}
interface Joined extends Summary {
  name: string;
  expires: number | null;
  solved: number | null;
}
interface Member {
  id: number;
  name: string;
  guest: boolean;
  from: string | null;
  number: number | null;
  steps: number;
  hints: number;
  opened: boolean;
  seconds: number | null;
  place: number | null;
}
interface Ranked {
  id: number;
  name: string;
  place: number;
  steps: number;
  hints: number;
  seconds: number;
  me: boolean;
}
interface Puzzle {
  from: string;
  to: string;
  number: number;
  par: number;
  path: string[];
  hints: number;
  solved: boolean;
}
type Me = { name: string; expires: number | null };
type View = Summary &
  (
    | { role: 'visitor' }
    | { role: 'teacher'; board: string[] | null; members: Member[]; blocked: number }
    | { role: 'student'; me: Me; board?: string[]; ranking?: Ranked[]; puzzle?: Puzzle }
  );

const upper = (s: string) => s.toUpperCase();
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;
const clock = (s: number) =>
  s >= 3600 ? `${Math.floor(s / 3600)} h ${Math.floor((s % 3600) / 60)} min` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
const niceDate = (at: number) => new Date(at).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
const daysLeft = (at: number) => Math.max(1, Math.ceil((at - Date.now()) / 86_400_000));
const message = (e: unknown) => (e instanceof ApiError ? e.message : 'Something went wrong. Please try again.');

const Problem = ({ text }: { text: string }) =>
  text ? <p role="alert" className="mt-3 rounded-md border border-red-700 bg-red-50 p-3 font-medium text-red-800">{text}</p> : null;

/** The numbered words of the class, with the student's own word and target marked. */
const Board = ({ words, from, to }: { words: string[]; from?: string; to?: string }) => (
  <ol className="grid grid-cols-3 gap-1.5 sm:grid-cols-5" aria-label="Numbered words">
    {words.map((word, i) => (
      <li
        key={word}
        className={`flex items-center gap-2 rounded border px-2 py-1 text-sm font-bold ${
          word === to ? 'border-primary bg-primary text-primary-foreground' : word === from ? 'border-2 border-primary' : 'bg-background'
        }`}
      >
        <span className="w-6 shrink-0 text-right font-normal opacity-80">{i + 1}</span>
        {upper(word)}
      </li>
    ))}
  </ol>
);

/** A button that asks once more before doing something that cannot be undone. */
const Confirm = ({ label, question, yes, busy, onYes }: { label: string; question: string; yes: string; busy: boolean; onYes: () => void }) => {
  const [asking, setAsking] = useState(false);
  if (!asking) return <Button type="button" size="sm" variant="outline" disabled={busy} onClick={() => setAsking(true)}>{label}</Button>;
  return (
    <div className="w-full rounded-md border p-3">
      <p className="text-sm">{question}</p>
      <div className="mt-2 flex flex-wrap gap-2">
        <Button type="button" size="sm" variant="destructive" disabled={busy} onClick={() => { setAsking(false); onYes(); }}>{yes}</Button>
        <Button type="button" size="sm" variant="outline" onClick={() => setAsking(false)}>Cancel</Button>
      </div>
    </div>
  );
};

/** Like Confirm, with a choice: someone removed by mistake can join again, someone blocked cannot. */
const Remove = ({ member, busy, onRemove }: { member: Member; busy: boolean; onRemove: (block: boolean) => void }) => {
  const [asking, setAsking] = useState(false);
  if (!asking) return <Button type="button" size="sm" variant="outline" disabled={busy} aria-label={`Remove ${member.name}`} onClick={() => setAsking(true)}>Remove</Button>;
  const choose = (block: boolean) => {
    setAsking(false);
    onRemove(block);
  };
  return (
    <div className="min-w-44 rounded-md border p-3 text-left">
      <p className="text-sm">
        Remove {member.name}? Their result is deleted. Block them if they should not join again.
        {member.guest && ' A guest who uses another browser can still get back in.'}
      </p>
      <div className="mt-2 flex flex-wrap gap-2">
        <Button type="button" size="sm" variant="destructive" disabled={busy} onClick={() => choose(false)}>Remove</Button>
        <Button type="button" size="sm" variant="destructive" disabled={busy} onClick={() => choose(true)}>Remove and block</Button>
        <Button type="button" size="sm" variant="outline" onClick={() => setAsking(false)}>Cancel</Button>
      </div>
    </div>
  );
};

const ClassLadder = () => {
  const [params, setParams] = useSearchParams();
  const code = (params.get('code') ?? '').toUpperCase();
  const userAccount = useAccount();
  const { state, player, accept, refresh } = userAccount;
  // Back from signing in to ADAL (see takeReturn in account.ts).
  const [fromAdal] = useState(() => window.location.hash === '#adal');
  const [showAccount, setShowAccount] = useState(fromAdal);
  const [view, setView] = useState<View | null>(null);
  const [mine, setMine] = useState<{ teaching: Summary[]; joined: Joined[] } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [note, setNote] = useState('');
  const [codeText, setCodeText] = useState('');
  const [name, setName] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [chosen, setChosen] = useState<Subject | null>(null);
  const isHidden = useHidden();
  const [title, setTitle] = useState('');
  const [size, setSize] = useState('50');
  const [guess, setGuess] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  // Counts changes, so that an answer asked for before a change does not replace what came after it.
  const changes = useRef(0);
  const account = player?.name;

  useEffect(() => {
    if (window.location.hash) window.history.replaceState(window.history.state, '', window.location.pathname + window.location.search);
  }, []);

  const load = useCallback(async () => {
    const asked = ++changes.current;
    try {
      const next = code ? await api<View>(`ladder/class?code=${encodeURIComponent(code)}`) : await api<{ teaching: Summary[]; joined: Joined[] }>('ladder/mine');
      if (asked !== changes.current) return;
      if (code) setView(next as View);
      else setMine(next as { teaching: Summary[]; joined: Joined[] });
      setError((old) => (old.startsWith('No connection') ? '' : old));
    } catch (e) {
      if (asked === changes.current) setError(message(e));
    }
  }, [code]);

  useEffect(() => {
    setView(null);
    setError('');
    setNote('');
    setGuess('');
  }, [code]);

  // Again after signing in or out, which can change who this is.
  useEffect(() => {
    if (state !== 'loading') load();
  }, [load, state, account]);

  // Keeps the page current while it is looked at. A student in the middle of a ladder has nothing to wait for but a new draw.
  const wait = !view || view.role === 'visitor' ? 0 : view.role === 'teacher' ? 5000 : !view.puzzle ? 8000 : 30000;
  useEffect(() => {
    if (!wait) return;
    const check = () => {
      if (!document.hidden && !busy) load();
    };
    const timer = setInterval(check, wait);
    document.addEventListener('visibilitychange', check);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', check);
    };
  }, [wait, busy, load]);

  /** Sends a change. Returns the answer, or null after showing what went wrong. */
  const send = async <T,>(action: string, body: object): Promise<T | null> => {
    if (busy) return null;
    setBusy(true);
    setError('');
    setNote('');
    const asked = ++changes.current;
    try {
      const data = await api<T>(`ladder/${action}`, body);
      if (asked === changes.current) changes.current++;
      return data;
    } catch (e) {
      // The server knows better which step the game is at.
      if (e instanceof ApiError && (e.status === 409 || e.status === 403)) await load();
      setError(message(e));
      return null;
    } finally {
      setBusy(false);
    }
  };
  const change = async (action: string, body: object) => {
    const next = await send<View>(action, { code, ...body });
    if (next) setView(next);
    return next;
  };

  const open = (next: string) => {
    setShowAccount(false);
    setParams(next ? { code: next } : {});
  };

  const feedback = (
    <>
      <Problem text={error} />
      <div role="status">{note && <p className="mt-3 rounded-md border bg-secondary p-3 font-medium">{note}</p>}</div>
    </>
  );

  const accountPanel = (intro: string) => (
    <div className="mt-4 rounded-md border p-4">
      <AccountPanel
        state={state}
        player={player}
        guestScores={false}
        onChange={(next: Player | null) => {
          // Stays open after registering, because it then shows the recovery code, once.
          setShowAccount(!!next);
          accept(next);
        }}
        onDelete={load}
        onRetry={refresh}
        fromAdal={fromAdal}
        intro={intro}
      />
      {player && <button type="button" className="mt-3 text-sm underline" onClick={() => setShowAccount(false)}>Hide this</button>}
    </div>
  );

  const home = () => (
    <>
      <p>Each student gets a word and a number. The number points to the target word, and every ladder can be solved in {CLASS_PAR} steps.</p>
      <section className="mt-6">
        <h2 className="text-lg font-bold">Join your class</h2>
        <form className="mt-2 flex flex-wrap gap-3" onSubmit={(e) => { e.preventDefault(); if (codeText.length === 6) open(codeText); else setError('A class code has 6 letters or numbers.'); }}>
          <Input
            value={codeText}
            onChange={(e) => setCodeText(upper(e.target.value.replace(/[^A-Za-z0-9]/g, '')))}
            maxLength={6}
            placeholder="CODE"
            aria-label="Class code"
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            className="h-11 w-40 text-xl font-bold uppercase tracking-[0.2em] md:text-xl"
          />
          <Button type="submit" className="h-11">Continue</Button>
        </form>
      </section>
      {!!mine?.joined.length && (
        <section className="mt-6">
          <h2 className="text-lg font-bold">Classes you joined</h2>
          <ul className="mt-2 divide-y">
            {mine.joined.map((c) => (
              <li key={c.code} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <Link className="font-semibold underline" to={`?code=${c.code}`}>{c.title}</Link>
                <span className="text-sm text-muted-foreground">
                  {c.solved ? 'Solved' : c.drawn ? 'Ready to play' : 'Waiting for the draw'}
                  {c.expires && ` | Deleted in ${plural(daysLeft(c.expires), 'day')}`}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
      <section className="mt-6 border-t pt-6">
        <h2 className="text-lg font-bold">For teachers</h2>
        {!!mine?.teaching.length && (
          <ul className="mb-4 mt-2 divide-y">
            {mine.teaching.map((c) => (
              <li key={c.code} className="flex flex-wrap items-center justify-between gap-2 py-2">
                <Link className="font-semibold underline" to={`?code=${c.code}`}>{c.title}</Link>
                <span className="text-sm text-muted-foreground">{c.joined} of {c.size} joined | {c.drawn ? 'Drawn' : 'Not drawn yet'}</span>
              </li>
            ))}
          </ul>
        )}
        {player ? (
          <form
            className="mt-3 space-y-3"
            onSubmit={async (e) => {
              e.preventDefault();
              const made = await send<View>('create', { title, size: Number(size), agreed });
              if (made) open(made.code);
            }}
          >
            <label className="block text-sm font-semibold">
              Class name
              <Input className="mt-1 text-base" required minLength={2} maxLength={60} placeholder="e.g. Hydrology 3A" value={title} onChange={(e) => setTitle(e.target.value)} />
            </label>
            <label className="block text-sm font-semibold">
              Class size
              <Input className="mt-1 w-28 text-base" type="number" required min={MIN_CLASS} max={MAX_CLASS} value={size} onChange={(e) => setSize(e.target.value)} />
              <span className="mt-1 block font-normal text-muted-foreground">
                {MIN_CLASS} to {MAX_CLASS}. Use your expected enrollment, so late students still have a word. It cannot be changed later.
              </span>
            </label>
            {!player.rules && <RulesTick checked={agreed} onChange={setAgreed} />}
            <Button type="submit" disabled={busy}>Create class</Button>
          </form>
        ) : (
          <p className="mt-1">Sign in to create a class.</p>
        )}
        {(!player || showAccount) && accountPanel('An account is free and lets you make classes. No email needed.')}
        {player && !showAccount && (
          <p className="mt-4 text-sm text-muted-foreground">
            Signed in as {player.name}. <button type="button" className="underline" onClick={() => setShowAccount(true)}>Account</button>
          </p>
        )}
      </section>
    </>
  );

  const joinForm = (v: View) => (
    <>
      {v.joined >= v.size ? (
        <p className="mt-4 rounded-md border bg-secondary p-3 font-medium">This class is full ({v.size}). Please tell your teacher.</p>
      ) : (
        <form className="mt-4 space-y-3" onSubmit={(e) => { e.preventDefault(); change('join', { name, agreed }); }}>
          <label className="block text-sm font-semibold">
            Your name
            <Input className="mt-1 text-base" required minLength={2} maxLength={40} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} />
            <span className="mt-1 block font-normal text-muted-foreground">Your teacher sees this name. Classmates see it in the results once you solve your ladder.</span>
          </label>
          {!player && (
            <div className="rounded-md border border-amber-600 bg-amber-50 p-3 text-sm text-amber-950">
              <p className="font-semibold">Guest entry lasts 30 days</p>
              <p className="mt-1">
                Your name and result will be deleted on {niceDate(Date.now() + 30 * 86_400_000)}. They also stay tied to this browser. Sign in first if you want to keep them.
              </p>
            </div>
          )}
          {!player?.rules && <RulesTick checked={agreed} onChange={setAgreed} />}
          <Button type="submit" disabled={busy || state === 'loading'}>{player ? `Join as ${player.name}'s account` : 'Join as guest'}</Button>
        </form>
      )}
      {!player && !showAccount && (
        <Button type="button" variant="outline" className="mt-3" onClick={() => setShowAccount(true)}>Sign in or register</Button>
      )}
    </>
  );

  const teacher = (v: Extract<View, { role: 'teacher' }>) => {
    const link = `${window.location.origin}${window.location.pathname}?code=${v.code}`;
    const solved = v.members.filter((m) => m.place).length;
    return (
      <>
        <div className="mt-4 flex flex-wrap items-center gap-5">
          <QrCode text={link} label={`QR code to join ${v.title}`} />
          <div>
            <p className="text-sm text-muted-foreground">Class code</p>
            <p className="select-all font-mono text-4xl font-bold tracking-widest">{v.code}</p>
            <p className="mt-2 text-sm">Students scan the code, or open Games, then Class Ladder.</p>
            <Button type="button" size="sm" variant="outline" className="mt-2" onClick={() => navigator.clipboard.writeText(link).then(() => setNote('Link copied.'), () => setNote(link))}>
              Copy link
            </Button>
          </div>
        </div>
        <p className="mt-5 font-semibold">
          {v.joined} of {v.size} joined{v.drawn ? ` | ${solved} solved` : ''}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {v.drawn ? (
            <Confirm label="Draw again" question="This gives everyone a new word and number, and clears the results of this round. Stars already earned stay in the ranking." yes="Clear and draw again" busy={busy} onYes={() => change('draw', { drawn: v.drawn })} />
          ) : (
            <Button type="button" disabled={busy} onClick={() => change('draw', { drawn: v.drawn })}>Draw words and numbers</Button>
          )}
          <Confirm label="Delete class" question="This permanently removes the class and everyone's results. Stars already earned stay in the ranking." yes="Delete class" busy={busy} onYes={async () => { if (await send('delete', { code })) open(''); }} />
        </div>
        {!v.drawn && <p className="mt-2 text-sm text-muted-foreground">Draw when most students are in. Anyone who joins later gets one of the words left.</p>}
        {v.members.length > 0 && (
          <div className="mt-5 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b">
                  <th className="py-2 pr-3">Place</th><th className="pr-3">Name</th>
                  {v.drawn && <><th className="pr-3">Word</th><th className="pr-3">Number</th><th className="pr-3">Progress</th></>}
                  <th><span className="sr-only">Remove</span></th>
                </tr>
              </thead>
              <tbody>
                {v.members.map((m) => (
                  <tr key={m.id} className="border-b">
                    <td className="py-2 pr-3 font-bold">{m.place ?? ''}</td>
                    <td className="pr-3">{m.name}{m.guest && <span className="text-muted-foreground"> (guest)</span>}</td>
                    {v.drawn && (
                      <>
                        <td className="pr-3 font-semibold">{upper(m.from ?? '')}</td>
                        <td className="whitespace-nowrap pr-3">{m.number} <span className="text-muted-foreground">{upper(v.board?.[(m.number ?? 1) - 1] ?? '')}</span></td>
                        <td className="pr-3">
                          {m.seconds !== null
                            ? `Solved: ${plural(m.steps, 'step')}, ${plural(m.hints, 'hint')}, ${clock(m.seconds)}`
                            : m.opened ? `Playing: ${plural(m.steps, 'step')}, ${plural(m.hints, 'hint')}` : 'Not opened'}
                        </td>
                      </>
                    )}
                    <td className="text-right">
                      <Remove member={m} busy={busy} onRemove={(block) => change('remove', { member: m.id, block })} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {v.blocked > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-3 text-sm">
            <span>{plural(v.blocked, 'student')} blocked from joining.</span>
            <Confirm label="Unblock all" question="They can join this class again with its code." yes="Unblock all" busy={busy} onYes={() => change('unblock', {})} />
          </div>
        )}
        {v.board && (
          <details className="mt-5">
            <summary className="cursor-pointer font-semibold">Numbered words</summary>
            <div className="mt-3"><Board words={v.board} /></div>
          </details>
        )}
      </>
    );
  };

  const play = async (e: React.FormEvent, v: View, p: Puzzle) => {
    e.preventDefault();
    const word = guess.toLowerCase();
    const problem = checkGuess(p, word);
    setNote('');
    setError(problem ?? '');
    if (!problem && (await change('play', { drawn: v.drawn, at: p.path.length, word }))) setGuess('');
    setTimeout(() => inputRef.current?.focus(), 0);
  };

  const puzzle = (v: Extract<View, { role: 'student' }>, p: Puzzle) => {
    const last = p.path[p.path.length - 1];
    const steps = p.path.length - 1;
    const turn = { drawn: v.drawn, at: p.path.length };
    const own = v.ranking?.find((r) => r.me);
    return (
      <>
        <div className="mt-4 grid grid-cols-2 gap-3 text-center">
          <div className="rounded-md border p-3">
            <p className="text-sm text-muted-foreground">Your word</p>
            <p className="text-2xl font-bold">{upper(p.from)}</p>
          </div>
          <div className="rounded-md border border-primary bg-primary p-3 text-primary-foreground">
            <p className="text-sm">Your number: {p.number}</p>
            <p className="text-2xl font-bold">{upper(p.to)}</p>
          </div>
        </div>
        <p className="mt-3 text-sm">Turn {upper(p.from)} into {upper(p.to)}, word {p.number} on the class board. Change one letter at a time, and make a real word each step.</p>
        <div className="mt-5 space-y-2">
          {p.path.map((word, i) => (
            <Tiles key={word} word={word} previous={i ? p.path[i - 1] : undefined} label={i ? String(i) : 'From'} kind={word === p.to ? 'win' : 'step'} />
          ))}
          {!p.solved && (
            <>
              <form onSubmit={(e) => play(e, v, p)} className="flex items-center gap-3">
                <span className="w-10 shrink-0 text-right text-sm text-muted-foreground">{p.path.length}</span>
                <Input
                  ref={inputRef}
                  value={guess}
                  onChange={(e) => setGuess(upper(e.target.value.replace(/[^A-Za-z]/g, '')))}
                  maxLength={4}
                  placeholder="????"
                  aria-label={`Next word, 4 letters. Change one letter of ${upper(last)}`}
                  autoComplete="off"
                  autoCapitalize="characters"
                  autoCorrect="off"
                  spellCheck={false}
                  className="h-11 w-36 text-xl font-bold uppercase tracking-[0.25em] md:text-xl"
                />
                <Button type="submit" className="h-11" disabled={busy}>Enter</Button>
              </form>
              <Tiles word={p.to} label="To" kind="target" />
            </>
          )}
        </div>
        {feedback}
        <p className="mt-4 text-sm text-muted-foreground">Steps: {steps} | Fewest possible: {p.par} | Hints: {p.hints}</p>
        {p.solved ? (
          <p role="status" className="mt-4 rounded-md border bg-secondary p-3 font-medium">
            Solved in {plural(steps, 'step')}{steps === p.par ? ', the fewest possible' : ''}, with {p.hints ? plural(p.hints, 'hint') : 'no hints'}.
            {own && ` You are number ${own.place} of ${v.ranking!.length} solved so far.`}
            <span className="mt-1 block text-sm font-normal">
              {plural(starsForLadder(steps, p.par, p.hints), 'star')}.{' '}
              {v.me.expires
                ? 'Guest stars are not ranked. Sign in and keep this result to count them.'
                : <>Your best class ladder of the day counts in the <Link className="underline" to="/games/ranking?game=class">ranking</Link>.</>}
            </span>
          </p>
        ) : (
          <div className="mt-3 flex flex-wrap gap-2">
            <Button type="button" size="sm" variant="outline" disabled={busy || !steps} onClick={() => { setGuess(''); change('undo', turn); }}>Undo</Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={busy}
              onClick={async () => {
                const next = (await change('hint', turn)) as (View & { hint: { word: string; left: number } }) | null;
                if (!next) return;
                const { word, left } = next.hint;
                const used = p.path.includes(word);
                setGuess(used ? '' : upper(word));
                setNote(used
                  ? `The shortest route goes back through ${upper(word)}. Use Undo to return to it.`
                  : `Hint: try ${upper(word)}. The target is ${plural(left, 'step')} away.`);
              }}
            >
              Hint
            </Button>
          </div>
        )}
      </>
    );
  };

  const student = (v: Extract<View, { role: 'student' }>) => (
    <>
      <p className="text-sm text-muted-foreground">Playing as {v.me.name}</p>
      {v.me.expires && (
        <div className="mt-3 rounded-md border border-amber-600 bg-amber-50 p-3 text-sm text-amber-950">
          <p>
            <span className="font-semibold">Guest: {plural(daysLeft(v.me.expires), 'day')} left.</span> Your name and result will be deleted on {niceDate(v.me.expires)}.
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {player ? (
              <Button type="button" size="sm" disabled={busy} onClick={async () => { if (await send('keep', {})) load(); }}>Keep it in {player.name}'s account</Button>
            ) : (
              <Button type="button" size="sm" variant="outline" onClick={() => setShowAccount((s) => !s)}>Sign in to keep it</Button>
            )}
            <Confirm
              label={`Not ${v.me.name}?`}
              question={`This lets someone else join on this device. ${v.me.name} will not be able to come back to this game as a guest.`}
              yes="Switch person"
              busy={busy}
              onYes={async () => { if (await send('forget', {})) load(); }}
            />
          </div>
        </div>
      )}
      {!v.puzzle ? (
        <p role="status" className="mt-5 rounded-md border bg-secondary p-4 text-lg font-medium">
          You are in. Wait for your teacher to draw the words. This page updates by itself.
        </p>
      ) : puzzle(v, v.puzzle)}
      {!!v.ranking?.length && (
        <section className="mt-6">
          <h2 className="text-lg font-bold">Solved</h2>
          <p className="text-sm text-muted-foreground">Fewest steps first, then fewest hints, then least time.</p>
          <ol className="mt-2 divide-y">
            {v.ranking.map((r) => (
              <li key={r.id} className={`flex flex-wrap justify-between gap-x-4 px-2 py-2 ${r.me ? 'bg-secondary font-semibold' : ''}`}>
                <span>
                  {r.place}.{' '}
                  <PersonName
                    name={r.name}
                    me={r.me}
                    hiddenKey={`member:${r.id}`}
                    hidden={isHidden(`member:${r.id}`)}
                    onReport={() => setChosen({ kind: 'member', id: r.id, name: r.name })}
                  />
                </span>
                <span className="text-sm">{plural(r.steps, 'step')}, {plural(r.hints, 'hint')}, {clock(r.seconds)}</span>
              </li>
            ))}
          </ol>
        </section>
      )}
      {v.board && v.puzzle && (
        <details className="mt-6 border-t pt-4">
          <summary className="cursor-pointer font-semibold">Class board</summary>
          <div className="mt-3"><Board words={v.board} from={v.puzzle.from} to={v.puzzle.to} /></div>
        </details>
      )}
    </>
  );

  return (
    <GamesLayout title="Class Ladder" backTo="/games" backLabel="Games" account={userAccount}>
      {chosen && <NameDialog subject={chosen} onClose={() => setChosen(null)} />}
      <div className="mx-auto max-w-2xl rounded-lg border bg-card p-5 text-card-foreground shadow-lg sm:p-8">
        {state === 'unavailable' ? (
          <p>
            Class ladders are on the main site:{' '}
            <a className="font-semibold underline" href={`https://drjuliusjimenez.com/games/class-ladder${code ? `?code=${encodeURIComponent(code)}` : ''}`}>drjuliusjimenez.com</a>.
          </p>
        ) : !code ? home() : (
          <>
            <Link to="/games/class-ladder" className="text-sm underline">All classes</Link>
            {view ? <h2 className="mt-2 text-xl font-bold">{view.title}</h2> : !error && <p className="mt-2">Loading</p>}
            {view && showAccount && accountPanel('With a free account, your class results are kept. No email needed.')}
            {view && view.role !== 'teacher' && (
              <button type="button" className="mt-1 text-sm text-muted-foreground underline" onClick={() => setChosen({ kind: 'class', id: view.code, name: view.title })}>
                Report this class name
              </button>
            )}
            {view?.role === 'visitor' && joinForm(view)}
            {view?.role === 'teacher' && teacher(view)}
            {view?.role === 'student' && student(view)}
          </>
        )}
        {/* During a puzzle this sits beside the word box instead, where a phone shows it. */}
        {!(view?.role === 'student' && view.puzzle) && feedback}
      </div>
    </GamesLayout>
  );
};

export default ClassLadder;
