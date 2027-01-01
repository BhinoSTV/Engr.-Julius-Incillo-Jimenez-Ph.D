import React from 'react';
import { Flag } from 'lucide-react';
import { setHidden, type HiddenKey } from './hidden';

interface Props {
  name: string;
  me: boolean;
  hiddenKey: HiddenKey;
  hidden: boolean;
  onReport: () => void;
}

/** Someone's name with a button to report or hide it, or a way back when it is hidden. Nobody needs one for their own. */
const PersonName = ({ name, me, hiddenKey, hidden, onReport }: Props) => {
  if (me) return <>{name} (you)</>;
  if (hidden) {
    return (
      <span className="text-muted-foreground">
        Hidden player{' '}
        <button type="button" className="text-sm underline" onClick={() => setHidden(hiddenKey, false)}>Show</button>
      </span>
    );
  }
  return (
    <>
      {name}
      <button
        type="button"
        aria-label={`Report or hide ${name}`}
        title="Report or hide"
        className="-my-1 ml-1 inline-flex h-8 w-8 items-center justify-center rounded align-middle text-muted-foreground hover:bg-secondary hover:text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
        onClick={onReport}
      >
        <Flag size={14} aria-hidden="true" />
      </button>
    </>
  );
};

export default PersonName;
