import React from 'react';

/** Agreeing to the rules before typing a name that others can see. The server checks it too (agree in worker/moderation.js). */
const RulesTick = ({ checked, onChange }: { checked: boolean; onChange: (checked: boolean) => void }) => (
  <label className="flex items-start gap-2 text-sm">
    <input type="checkbox" required className="mt-0.5 h-4 w-4 shrink-0" checked={checked} onChange={(e) => onChange(e.target.checked)} />
    <span>
      I agree to the <a className="font-semibold underline" href={`${import.meta.env.BASE_URL}games/rules`} target="_blank" rel="noopener">rules for names and classes</a>.
    </span>
  </label>
);

export default RulesTick;
