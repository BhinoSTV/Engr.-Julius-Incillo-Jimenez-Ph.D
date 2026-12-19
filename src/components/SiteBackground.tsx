import React from 'react';

/**
 * Fixed full-page backdrop: hand holding a glowing globe over a network of nodes.
 * Sits behind all content; a dark overlay keeps foreground text legible.
 */
const SiteBackground = () => (
  <div className="fixed inset-0 -z-10 bg-slate-950" aria-hidden="true">
    <img
      src={`${import.meta.env.BASE_URL}images/hand-globe-bg.webp`}
      alt=""
      className="w-full h-full object-cover"
    />
    <div className="absolute inset-0 bg-gradient-to-b from-slate-950/50 via-slate-950/40 to-slate-950/60"></div>
  </div>
);

export default SiteBackground;
