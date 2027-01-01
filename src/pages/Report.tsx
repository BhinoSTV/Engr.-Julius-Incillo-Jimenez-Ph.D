import React, { useState } from 'react';
import GamesLayout from '../components/GamesLayout';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ApiError, api } from '@/games/account';

const PLACES = [
  ['lesson', 'A lesson or subject in ADAL'],
  ['whiteboard', 'The whiteboard'],
  ['games', 'The games'],
  ['other', 'Somewhere else'],
];

/** For anything that has no flag of its own beside it. */
const Report = () => {
  const [place, setPlace] = useState('');
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api('report', { kind: 'general', place, text });
      setSent(true);
      setText('');
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Something went wrong. Please try again.');
    }
    setBusy(false);
  };

  return (
    <GamesLayout title="Report a problem" backTo="/app" backLabel="Home">
      <div className="mx-auto max-w-2xl rounded-lg border bg-card p-5 text-card-foreground shadow-lg sm:p-8">
        {sent ? (
          <div className="space-y-4">
            <p role="status" className="rounded-md border bg-secondary p-3 font-medium">Thank you. Your report was sent to Dr. Jimenez.</p>
            <Button type="button" variant="outline" onClick={() => setSent(false)}>Report something else</Button>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-4">
            <p>Tell us about anything offensive, unsafe or wrong in the app. To report a name in the games, you can also press the flag beside it.</p>
            <fieldset className="space-y-2">
              <legend className="font-semibold">Where is it?</legend>
              {PLACES.map(([value, label]) => (
                <label key={value} className="flex items-start gap-2">
                  <input type="radio" name="place" required className="mt-1 h-4 w-4 shrink-0" checked={place === value} onChange={() => setPlace(value)} />
                  <span>{label}</span>
                </label>
              ))}
            </fieldset>
            <label className="block font-semibold">
              What is the problem?
              <Textarea className="mt-1 text-base font-normal" required minLength={5} maxLength={500} rows={4} value={text} onChange={(e) => setText(e.target.value)} />
              <span className="mt-1 block text-sm font-normal text-muted-foreground">Say which page or class it is. Do not add your name or other private details. Who sent a report is not saved, so we cannot reply.</span>
            </label>
            {error && <p role="alert" className="font-medium text-red-700">{error}</p>}
            <Button type="submit" disabled={busy}>{busy ? 'Sending' : 'Send report'}</Button>
          </form>
        )}
      </div>
    </GamesLayout>
  );
};

export default Report;
