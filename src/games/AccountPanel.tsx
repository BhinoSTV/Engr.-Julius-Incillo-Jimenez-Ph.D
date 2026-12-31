import React, { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ApiError, adalPass, api, goToAdal, stretch, type AccountState, type Player } from './account';

type Form = 'register' | 'login' | 'recover' | 'adal';

const FORMS: Record<Form, { title: string; submit: string }> = {
  register: { title: 'Create an account', submit: 'Register' },
  login: { title: 'Sign in', submit: 'Sign in' },
  recover: { title: 'Set a new password', submit: 'Set new password' },
  adal: { title: 'Choose your player name', submit: 'Join the ranking' },
};

interface Props {
  state: AccountState;
  player: Player | null;
  /** Whether this device holds guest scores that could be added to the account. */
  guestScores: boolean;
  onChange: (player: Player | null, addGuestScores: boolean) => void;
  onDelete: () => void;
  onRetry: () => void;
  /** Arrived from ADAL to sign in with that account. */
  fromAdal: boolean;
  /** Why to register, for pages that are not about the ranking. */
  intro?: string;
}

const AccountPanel = ({ state, player, guestScores, onChange, onDelete, onRetry, fromAdal, intro }: Props) => {
  const [form, setForm] = useState<Form>('register');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [addScores, setAddScores] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [newCode, setNewCode] = useState('');
  const [deleting, setDeleting] = useState(false);

  const open = (next: Form) => {
    setForm(next);
    setError('');
    setPassword('');
  };

  const attempt = async (work: () => Promise<void>) => {
    setBusy(true);
    setError('');
    try {
      await work();
      setPassword('');
      setCode('');
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Something went wrong. Please try again.');
    }
    setBusy(false);
  };

  const withAdal = (chosen?: string, mayLeave = true) =>
    attempt(async () => {
      const pass = await adalPass();
      if (!pass) {
        if (mayLeave) goToAdal();
        else setError('You are not signed in to ADAL yet. Tap Continue with ADAL.');
        return;
      }
      const data = await api<{ player: Player | null }>('adal', { pass, name: chosen });
      if (data.player) onChange(data.player, guestScores && addScores);
      else open('adal');
    });

  // Coming back from ADAL, carry on without another tap. Never sends the person there again by itself.
  const arrived = useRef(fromAdal);
  useEffect(() => {
    if (!arrived.current || state !== 'guest') return;
    arrived.current = false;
    withAdal(undefined, false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (form === 'adal') return withAdal(name);
    if (form !== 'login' && password.length < 8) return setError('Use a password of at least 8 characters.');
    attempt(async () => {
      const data = await api<{ player: Player; recovery?: string }>(form, {
        name,
        password: await stretch(name, password),
        recovery: form === 'recover' ? code : undefined,
      });
      setNewCode(data.recovery ?? '');
      onChange(data.player, guestScores && addScores);
    });
  };

  const message = error && <p role="alert" className="text-sm font-medium text-red-700">{error}</p>;

  if (state === 'unavailable') {
    return (
      <p>
        Accounts and the ranking are on the main site:{' '}
        <a className="font-semibold underline" href="https://drjuliusjimenez.com/games/basin-blocks">drjuliusjimenez.com</a>.
        You can still play here as a guest.
      </p>
    );
  }

  if (player) {
    return (
      <div className="space-y-4">
        <div>
          <h2 className="text-lg font-bold">Signed in as {player.name}</h2>
          <p className="text-sm text-muted-foreground">Your finished games count in the ranking.{player.adal && ' You sign in with ADAL.'}</p>
        </div>
        {newCode && (
          <div className="rounded-md border bg-secondary p-3">
            <p className="font-semibold">Save your recovery code</p>
            <p className="my-2 select-text font-mono text-lg font-bold">{newCode}</p>
            <p className="text-sm">
              Write it down or take a screenshot. It is the only way back in if you forget your password, and it is not shown again.
            </p>
            <Button type="button" size="sm" className="mt-3" onClick={() => setNewCode('')}>I saved it</Button>
          </div>
        )}
        {!deleting ? (
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={() => attempt(async () => {
                await api('logout', {});
                setNewCode('');
                onChange(null, false);
              })}
            >
              Sign out
            </Button>
            <Button type="button" variant="ghost" onClick={() => setDeleting(true)}>Delete account</Button>
          </div>
        ) : (
          <form
            className="space-y-3 rounded-md border p-3"
            onSubmit={(e) => {
              e.preventDefault();
              attempt(async () => {
                if (player.adal) {
                  const pass = await adalPass();
                  if (!pass) throw new ApiError(401, 'Sign in to ADAL first, then come back here to delete.');
                  await api('delete', { pass });
                } else await api('delete', { password: await stretch(player.name, password) });
                setDeleting(false);
                onDelete();
                onChange(null, false);
              });
            }}
          >
            <p>
              This permanently removes your account, your scores in the rankings and any class ladders you made or joined.
              {player.adal && ' Your ADAL account and coursework are not affected.'}
            </p>
            {!player.adal && <label className="block text-sm font-semibold">
              Password
              <Input className="mt-1 text-base" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
            </label>}
            <div className="flex gap-2">
              <Button type="submit" variant="destructive" disabled={busy}>Delete permanently</Button>
              <Button type="button" variant="outline" onClick={() => { setDeleting(false); setError(''); setPassword(''); }}>Keep account</Button>
            </div>
          </form>
        )}
        {message}
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      <div>
        <h2 className="text-lg font-bold">{FORMS[form].title}</h2>
        <p className="text-sm text-muted-foreground">
          {form === 'register' && (intro ?? 'Join the ranking. No email needed. As a guest, your scores stay on this device only.')}
          {form === 'adal' && 'Your ADAL account is confirmed. Your real name, email and student number are not shared with the game.'}
          {form === 'login' && 'Play under your name on any device.'}
          {form === 'recover' && 'Use the recovery code you were given when you registered.'}
        </p>
      </div>
      {state === 'offline' && (
        <p className="text-sm">
          The ranking can't be reached. You can keep playing.{' '}
          <button type="button" className="font-semibold underline" onClick={onRetry}>Try again</button>
        </p>
      )}
      {(form === 'register' || form === 'login') && (
        <div className="rounded-md border bg-secondary p-3">
          <p className="text-sm">
            <span className="font-semibold">In one of Dr. Jimenez's classes?</span> Use your ADAL account, with no new password.
          </p>
          <Button type="button" size="sm" className="mt-2" disabled={busy || state !== 'guest'} onClick={() => withAdal()}>
            Continue with ADAL
          </Button>
        </div>
      )}
      <label className="block text-sm font-semibold">
        Player name
        <Input className="mt-1 text-base" autoComplete="username" autoCapitalize="none" spellCheck={false} required minLength={3} maxLength={20} value={name} onChange={(e) => setName(e.target.value)} />
        {(form === 'register' || form === 'adal') && <span className="mt-1 block font-normal text-muted-foreground">Everyone can see this. Use a nickname, not your full name.</span>}
      </label>
      {form === 'recover' && (
        <label className="block text-sm font-semibold">
          Recovery code
          <Input className="mt-1 text-base" autoComplete="off" autoCapitalize="characters" spellCheck={false} required value={code} onChange={(e) => setCode(e.target.value)} />
        </label>
      )}
      {form !== 'adal' && <label className="block text-sm font-semibold">
        {form === 'recover' ? 'New password' : 'Password'}
        <Input className="mt-1 text-base" type="password" autoComplete={form === 'login' ? 'current-password' : 'new-password'} required maxLength={100} value={password} onChange={(e) => setPassword(e.target.value)} />
        {form !== 'login' && <span className="mt-1 block font-normal text-muted-foreground">At least 8 characters.</span>}
      </label>}
      {guestScores && (
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" className="mt-0.5 h-4 w-4" checked={addScores} onChange={(e) => setAddScores(e.target.checked)} />
          <span>Add the guest scores on this device to my account. Untick this if someone else played them.</span>
        </label>
      )}
      {message}
      <Button type="submit" disabled={busy || state === 'loading'}>{busy ? 'Please wait' : FORMS[form].submit}</Button>
      <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
        {form !== 'register' && <button type="button" className="underline" onClick={() => open('register')}>Create an account</button>}
        {form !== 'login' && <button type="button" className="underline" onClick={() => open('login')}>I have an account</button>}
        {form !== 'recover' && <button type="button" className="underline" onClick={() => open('recover')}>Forgot password</button>}
      </p>
    </form>
  );
};

export default AccountPanel;
