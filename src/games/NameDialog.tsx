import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ApiError, api } from './account';
import { setHidden } from './hidden';

/** What can be reported. Classes are known by their code, people by the server's number for them. */
export type Subject = { kind: 'player' | 'member'; id: number; name: string } | { kind: 'class'; id: string; name: string };

const REASONS = [
  ['offensive', 'It is rude, hateful, sexual or threatening'],
  ['personal', 'It shows private information about someone'],
  ['pretending', 'It pretends to be someone else'],
  ['other', 'Something else'],
];

/** Reports a name, or hides it on this device. */
const NameDialog = ({ subject, onClose }: { subject: Subject; onClose: () => void }) => {
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api('report', { kind: subject.kind, id: subject.id, reason });
      setSent(true);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : 'Something went wrong. Please try again.');
    }
    setBusy(false);
  };

  const hide = subject.kind !== 'class' && (
    <Button
      type="button"
      variant="outline"
      onClick={() => {
        setHidden(`${subject.kind}:${subject.id}`, true);
        onClose();
      }}
    >
      Hide this name
    </Button>
  );

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent data-scroll className="max-h-[90dvh] max-w-md overflow-y-auto text-foreground">
        <DialogHeader>
          <DialogTitle className="break-words pr-6 leading-snug">{subject.kind === 'class' ? 'Report the class name' : subject.name}</DialogTitle>
          <DialogDescription>
            {subject.kind === 'class' ? `“${subject.name}”` : 'Hiding replaces this name with “Hidden player” on this device only. The player is not told.'}
          </DialogDescription>
        </DialogHeader>
        {sent ? (
          <div className="space-y-4">
            <p role="status" className="rounded-md border bg-secondary p-3 font-medium">Thank you. Your report was sent to Dr. Jimenez.</p>
            <div className="flex flex-wrap gap-2">
              <Button type="button" onClick={onClose}>Close</Button>
              {hide}
            </div>
          </div>
        ) : (
          <>
            {hide && <div>{hide}</div>}
            <form onSubmit={submit} className="space-y-3 border-t pt-4">
              <fieldset className="space-y-2">
                <legend className="font-semibold">{subject.kind === 'class' ? 'What is wrong with it?' : 'Report this name'}</legend>
                {REASONS.map(([value, label]) => (
                  <label key={value} className="flex items-start gap-2 text-sm">
                    <input type="radio" name="reason" required className="mt-0.5 h-4 w-4 shrink-0" checked={reason === value} onChange={() => setReason(value)} />
                    <span>{label}</span>
                  </label>
                ))}
              </fieldset>
              <p className="text-sm text-muted-foreground">Who sent a report is not saved.</p>
              {error && <p role="alert" className="text-sm font-medium text-red-700">{error}</p>}
              <Button type="submit" disabled={busy}>{busy ? 'Sending' : 'Send report'}</Button>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default NameDialog;
