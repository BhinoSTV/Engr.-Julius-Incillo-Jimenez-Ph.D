import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { ApiError, api, stretch, type Player } from './account';
import RulesTick from './RulesTick';

const LATER = 'games-notice-later';
const waiting = () => {
  try {
    return sessionStorage.getItem(LATER);
  } catch {
    return null;
  }
};

/**
 * Asks a signed-in player for what is missing: agreeing to the rules (players from before there were any), or a new
 * name after the administrator replaced the old one. It can wait until the next visit, and scores count either way.
 */
const AccountNotice = ({ player, onChange }: { player: Player; onChange: (player: Player) => void }) => {
  const need = player.suspended ? 'suspended' : player.rename ? 'rename' : !player.rules ? 'rules' : null;
  const [later, setLater] = useState(waiting);
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [agreed, setAgreed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (!need || later === `${player.id}:${need}`) return null;

  const close = () => {
    const value = `${player.id}:${need}`;
    try {
      sessionStorage.setItem(LATER, value);
    } catch {
      // Without storage it is asked again on the next page.
    }
    setLater(value);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const body = need === 'rules'
        ? { agreed }
        : {
            agreed: agreed || undefined,
            name,
            ...(player.password && { password: await stretch(player.signIn, password), newPassword: await stretch(name, password) }),
          };
      const data = await api<{ player: Player }>(need === 'rules' ? 'agree' : 'rename', body);
      setPassword('');
      onChange(data.player);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Something went wrong. Please try again.');
    }
    setBusy(false);
  };

  const text = {
    suspended: ['Your player account is suspended', 'Your name and scores are not shown, and new scores do not count. You can still play as a guest after signing out. To ask about this, write to juliusijimenez053@yahoo.com. You can delete the account in Basin Blocks, under Account.'],
    rename: ['Please choose a new player name', `Your old name was replaced because it did not follow the rules. You are shown as ${player.name} for now. Your stars and scores are safe.`],
    rules: ['Rules for names and classes', 'Your player name can be seen by everyone, so there are now a few short rules. Your name, stars and scores stay as they are.'],
  }[need];

  return (
    <Dialog open onOpenChange={(open) => !open && close()}>
      <DialogContent data-scroll className="max-h-[90dvh] max-w-md overflow-y-auto text-foreground">
        <DialogHeader>
          <DialogTitle className="pr-6 leading-snug">{text[0]}</DialogTitle>
          <DialogDescription className="text-base text-foreground">{text[1]}</DialogDescription>
        </DialogHeader>
        {need === 'suspended' ? (
          <div><Button type="button" onClick={close}>Close</Button></div>
        ) : (
          <form onSubmit={submit} className="space-y-3">
            {need === 'rename' && (
              <>
                <label className="block text-sm font-semibold">
                  New player name
                  <Input className="mt-1 text-base" autoComplete="off" autoCapitalize="none" spellCheck={false} required minLength={3} maxLength={20} value={name} onChange={(e) => setName(e.target.value)} />
                  <span className="mt-1 block font-normal text-muted-foreground">Everyone can see this. Use a nickname, not your full name or email.{player.password && ' You will sign in with it from now on.'}</span>
                </label>
                {player.password && (
                  <label className="block text-sm font-semibold">
                    Your password
                    <Input className="mt-1 text-base" type="password" autoComplete="current-password" required maxLength={100} value={password} onChange={(e) => setPassword(e.target.value)} />
                  </label>
                )}
              </>
            )}
            {!player.rules && <RulesTick checked={agreed} onChange={setAgreed} />}
            {error && <p role="alert" className="text-sm font-medium text-red-700">{error}</p>}
            <div className="flex flex-wrap gap-2">
              <Button type="submit" disabled={busy}>{busy ? 'Please wait' : need === 'rules' ? 'Agree and continue' : 'Save new name'}</Button>
              <Button type="button" variant="outline" onClick={close}>Later</Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default AccountNotice;
